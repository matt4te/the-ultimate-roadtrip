// npm run sim (or npm run sim 60 grocery, for fewer raids at one site): bots play many raids, for balancing. "careful" avoids what's watched, "reckless" just runs for the loot, and "clumsy" is a careful one that slips up.
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';
import { DIRS, STEP, type Dir, type Spot } from '../src/rules/camp.ts';
import { dice } from '../src/rules/dice.ts';
import { act, behindGlass, canThrow, COLS, HEAR_BOTTLE, comer, fits, fitsAll, flood, HEARTS, idx, newRaid, pouring, rain, SAW_TURNS, same, searchable, spot, tileAt, watched, wayTo, type Act, type Loot, type Raid, type Setup } from '../src/rules/raid.ts';
import { baits, canToss, lionAt, touchy } from '../src/rules/lions.ts';
import { figureAt, grabs, WHISTLE_TESTS } from '../src/rules/figures.ts';
import { dancing } from '../src/rules/dance.ts';
import { afterwards } from '../src/rules/farm.ts';
import { beside, quietWay } from '../src/rules/line.ts';
import { foamy, tapUsed } from '../src/rules/foam.ts';
import { EXTRA_CASTS, MAX_GADGETS } from '../src/rules/bench.ts';
import { canPull, cantSpread, inviting, LEASHED } from '../src/rules/foil.ts';
import { canDrive, canFlash, canLaunch, canSling, cantUse, clipOn, GADGETS, HEAR_ALARM, HEAR_BANG, HEAR_JINGLE, HEAR_RATTLE, toyWay, USE, wouldCome, wouldFollow } from '../src/rules/gadgets.ts';
import { canCharge, canRun, lane } from '../src/rules/hound.ts';
import { canReachPast, inEarshot, inFront, waiting } from '../src/rules/lessons.ts';
import { canFetch } from '../src/rules/pal.ts';
import { canCast, CASTS } from '../src/rules/rod.ts';
import { pushing, wayRolling } from '../src/rules/rolling.ts';
import { armed, guardOf, rollOnto, trapAt, type Springer } from '../src/rules/traps.ts';
import { beam, before, seated, tvAt, watching, wouldWatch } from '../src/rules/tvs.ts';
import { LOOT, MAX_HEADS } from '../src/rules/trip.ts';
import { canHand, inHerWay, isDue, KEEP_OFF, lineLeft, LIST } from '../src/rules/wren.ts';
import { SITES, type Site } from '../src/rules/sites.ts';

// MOOSE=1 npm run sim: he comes along, and is sent into the stock room. MOOSE=grab: they only do that, then leave.
const MOOSE = process.env.MOOSE;
// CUMIN=0, 1 or 2 as well: he's at the docks, that far along. CUMIN=along, without MOOSE: he comes along, and charges at whatever is after them.
const CUMIN = process.env.CUMIN;
// WREN=0, 1 or 2: she's at the workshop, that far along, and they bring her parts and see her step through before they loot.
const WREN = process.env.WREN;

// GEAR=rod,heads,lamp: what they bring. They cast at the boat adrift, at high shelves, at the vending machine even on their last heart, and at what they can't safely walk up to (reckless ones at whatever they see).
// And what Wren makes: quiet (the wrapped bat), rod4 (one more cast), and two each of alarm, marbles, soup, foam, rocket, toy, cans, yoyo and fire, and of the shops' bell and flash (the sample tile). foil: the foil blanket, and foil2 with its leash. tied: the drawstring. As packed from Bend on: poles (in place of the bat), coat, bottles. HAND=none: bare hands, to compare with. They eat when hurt with nobody near, drop marbles for whoever is after them, set a clock when every safe way is shut, and open the foam then too, or with someone after them. Rockets go far from them and from what they want, at whoever is after them or when every safe way is shut, and the toy car too. The bell goes on anyone they're about to hit from behind, if others would follow. At the brewery careful ones open a tap for the same reasons (TAPS=none: they never do). At the solar farm they work the control that opens the way to the most (TILT=none: they never do).
const GEAR = (process.env.GEAR ?? '').split(',');
const BATLESS = GEAR.includes('poles') || process.env.HAND === 'none';
const kit = { bottles: GEAR.includes('bottles') ? 3 : 0, hits: process.env.HAND === 'none' ? -10 : 0, room: 0, hearts: 0, ...(GEAR.includes('lamp') ? { light: 2 } : GEAR.includes('light') ? { light: 1 } : {}), ...(GEAR.includes('rod4') ? { rod: CASTS + EXTRA_CASTS } : GEAR.includes('rod') ? { rod: CASTS } : {}), ...(GEAR.includes('heads') ? { heads: MAX_HEADS } : {}), ...(GEAR.includes('quiet') ? { quiet: 1 } : {}), ...(GEAR.includes('poles') ? { poles: 1 } : {}), ...(GEAR.includes('coat') ? { coat: 1 } : {}), ...(GEAR.includes('tied') ? { tied: 1 } : {}), ...(GEAR.includes('foil2') ? { foil: LEASHED } : GEAR.includes('foil') ? { foil: 1 } : {}), ...Object.fromEntries(GADGETS.filter((g) => GEAR.includes(g)).map((g) => [g, MAX_GADGETS])) };

const setupOf = (seed: number, night: boolean, tier: number, site: Site): Setup => ({ seed, night, hungry: false, tier, site, ...(process.env.GEAR ? { kit } : {}), ...(MOOSE ? { withMoose: true } : {}), ...(CUMIN === 'along' ? { withCumin: true } : CUMIN && site === 'docks' ? { cumin: Number(CUMIN) } : {}), ...(site === 'brewery' ? { kettle: true } : {}), ...(site === 'dance' && process.env.KEY !== 'none' ? { carkey: true } : {}), ...(site === 'farm' && process.env.PANEL !== 'none' ? { panel: true } : {}), ...(WREN && site === 'workshop' ? withWren(Number(WREN), night) : {}) });
export const withWren = (wren: number, night: boolean) => ({ wren, ...(isDue(wren, night) ? { parcel: LIST } : {}) });

const step = (s: Spot, d: Dir) => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });

const apart = (a: Spot, b: Spot) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
/** Towards somewhere: round what's watched if there's a way, then through it. */
function towards(r: Raid, to: Spot, careful: boolean, shut: (s: Spot) => boolean = () => false): Act | null {
  const bad = new Set(r.zombies.flatMap((z) => watched(r, z)));
  const taken = (s: Spot) => shut(s) || r.zombies.some((z) => same(z.at, s));
  const live = armed(r);
  return (careful ? wayTo(r, r.at, to, (s) => taken(s) || bad.has(idx(s)) || live.has(idx(s))) : null) ?? wayTo(r, r.at, to, (s) => taken(s) || live.has(idx(s))) ?? wayTo(r, r.at, to, taken) ?? wayTo(r, r.at, to);
}
/** Wren's visits: to her bench with the parts, then keeping zombies off it by hand, or clearing her line one thing at a time. Null once she needs nothing. */
function forWren(r: Raid, careful: boolean): Act | null {
  const m = r.maker;
  if (!m) return null;
  if (canHand(r)) return 'hand';
  if (m.mood === 'hidden' || (m.mood === 'bench' && isDue(r.wren!, r.night))) return towards(r, m.bench, careful);
  if (m.mood === 'working') {
    const near = r.zombies.filter((z) => apart(z.at, m.bench) <= KEEP_OFF).sort((a, b) => apart(a.at, r.at) - apart(b.at, r.at))[0];
    return near ? (r.bat ? towards(r, near.at, false) : '.') : '.';
  }
  if (m.mood !== 'riding') return null;
  const left = lineLeft(r);
  const next = left.find((s) => inHerWay(r, s));
  if (!next) return '.';
  if (inHerWay(r, next) === 'trap') return towards(r, next, careful) ?? '.';
  const way = wayRolling({ ...r, rollers: r.rollers.filter((o) => same(o.at, next)) }, (_, it) => !left.some((s) => same(s, it)));
  return way?.[0] ? (way[0].length === 1 && pushing(r, way[0] as Dir) === 'zombie' ? '.' : way[0]) : '.';
}

/** Where not to be while a tape plays: between them and the screen, and once it's nearly over, anywhere they'd see from their seats, or right beside them. */
function onScreen(r: Raid) {
  return r.zombies.filter(watching).flatMap((z) => {
    const over = r.tvs[z.tv!].left <= 4 ? r.tiles.flatMap((_, i) => (apart(spot(i), z.at) <= 1 ? [i] : [])).concat(watched(r, { ...z, mood: 'calm', lured: false })) : [];
    return [...beam(r, z).map(idx), ...over];
  });
}

function choose(r: Raid, careful: boolean): Act {
  if (canFetch(r)) return 'fetch';
  const grab = MOOSE === 'grab' && !!r.pal;
  if (r.turn > 220) careful = false; // enough waiting
  // Cumin: at whatever is after them, and careful ones also at whatever stands in the way
  const runs = canCharge(r) ? DIRS.filter((d) => canRun(r, d)).map((d) => ({ d, hits: r.zombies.filter((z) => z.mood !== 'asleep' && !z.flat && lane(r, d).some((s) => same(s, z.at))) })) : [];
  const save = runs.find((o) => o.hits.some((z) => z.mood === 'chase'));
  if (save) return `c${save.d}`;
  const zAt = new Map(r.zombies.map((z) => [idx(z.at), z]));
  const foe = DIRS.map((d) => [d, r.zombies.find((z) => same(z.at, step(r.at, d)))] as const).find(([, z]) => z && z.mood !== 'asleep' && !(careful && dancing(r, z))); // a hit in the line is noticed all round
  if (foe && clipOn(r, foe[0]) && waiting(r)?.item !== 'bell' && !cantUse(r, 'bell') && wouldCome(r, foe[1]!.at, HEAR_JINGLE, foe[1]!).length) return `j${foe[0]}`;
  const his = r.cupboard && !r.cupboard.up && !r.cupboard.past ? r.cupboard : null;
  if (foe && his?.item === 'bell' && r.gadgets.bell && clipOn(r, foe[0]) && inEarshot(his, foe[1]!.at)) return `j${foe[0]}`;
  // Not whoever wears the bell: then there'd be nobody to hear
  const belled = !!foe?.[1]!.bell && foe[1]!.mood !== 'chase' && !!his;
  if (foe && !belled && r.bat && (foe[1]!.mood === 'chase' || careful)) return foe[0];
  // With the bat left home they shove whoever is after them, for as long as it falls for that
  if (foe && BATLESS && foe[1]!.mood === 'chase' && !foe[1]!.stun && !foe[1]!.held && r.turn >= foe[1]!.braced) return foe[0];
  const lent = waiting(r)?.item; // it's for the cupboard, and for nothing else
  const after = r.zombies.filter((z) => z.mood === 'chase' && !z.stun).map((z) => apart(z.at, r.at));
  if (r.hp <= Math.max(1, r.hearts - 2) && !after.some((n) => n < 4) && !cantUse(r, 'soup')) return USE.soup;
  // The sample tile, at whoever is after them and close
  const glare = (lent === 'flash' ? [] : r.zombies).filter((z) => z.mood === 'chase' && !z.stun && apart(z.at, r.at) < 5 && canFlash(r, z.at)).sort((a, b) => apart(a.at, r.at) - apart(b.at, r.at))[0];
  if (glare) return `l${idx(glare.at)}`;
  if (after.some((n) => n === 2 || n === 3) && !cantUse(r, 'marbles')) return USE.marbles;
  if (after.some((n) => n > 1 && n < 5) && lent !== 'foam' && !cantUse(r, 'foam')) return USE.foam;
  // The cans on a string, once they're a way off, and the bottle on a string, to a spot like the rocket's. Nobody is drawn off twice
  const rattles = (least: number) => lent !== 'cans' && !!r.cans && apart(r.cans.at, r.at) >= 4 && !r.zombies.some((z) => z.lured) && wouldCome(r, r.cans.at, HEAR_RATTLE).length >= least;
  const sling = (least: number, off: number[]): Act | null => {
    if (lent === 'yoyo' || cantUse(r, 'yoyo') || r.zombies.some((z) => z.lured)) return null;
    const [best] = r.tiles.flatMap((_, i) => (canSling(r, spot(i)) && apart(spot(i), r.at) >= 3 && off.every((o) => apart(spot(i), spot(o)) >= 4) ? [{ i, n: wouldCome(r, spot(i), HEAR_BOTTLE).length }] : [])).filter((o) => o.n >= least).sort((a, b) => b.n - a.n);
    return best ? `y${best.i}` : null;
  };
  // Away from here: the spot, or the end of the line, that draws the most of them, at least 5 steps from them and from `off`
  const lure = (least: number, off: number[]): Act | null => {
    const far = (s: Spot) => apart(s, r.at) >= 5 && off.every((i) => apart(s, spot(i)) >= 4);
    const best = <T>(all: T[], n: (o: T) => number) => all.map((o) => ({ o, n: n(o) })).filter((o) => o.n >= least).sort((a, b) => b.n - a.n)[0]?.o;
    if (lent !== 'toy' && !cantUse(r, 'toy') && !r.toys.length) {
      const d = best(DIRS.filter((d) => canDrive(r, d) && far(toyWay(r, d).at(-1)!)), (d) => wouldFollow(r, d).length);
      if (d) return `v${d}`;
    }
    const i = lent === 'rocket' || cantUse(r, 'rocket') || r.zombies.some((z) => z.lured) ? undefined : best(r.tiles.flatMap((_, i) => (canLaunch(r, spot(i)) && far(spot(i)) ? [i] : [])), (i) => wouldCome(r, spot(i), HEAR_BANG).length);
    return i === undefined ? null : `b${i}`;
  };
  if (after.some((n) => n > 1 && n < 5)) {
    const away = lure(1, []);
    if (away) return away;
    const thrown = sling(1, []);
    if (thrown) return thrown;
    if (rattles(1)) return 'gr';
  }
  const hers = forWren(r, careful);
  if (hers) return hers;
  const bad = new Set(careful ? [...r.zombies.flatMap((z) => watched(r, z)), ...r.tiles.flatMap((t, i) => (t === 'x' ? [i] : [])), ...touchy(r), ...grabs(r).might, ...grabs(r).will, ...armed(r), ...onScreen(r), ...r.clocks.flatMap((c) => r.tiles.flatMap((_, i) => (apart(spot(i), c.at) <= 2 ? [i] : []))), ...(r.coming && r.coming.left <= 2 ? [idx(r.coming.at), ...watched(r, comer(r)!)] : [])] : []);
  const done = r.turn > 160 || (grab && r.pal!.sent && !r.pal!.has) || (!LOOT.some((l) => fits(r, l)) && !(r.racks.length && r.panel && !r.gotPanel) && !(r.dance && r.carkey && !r.gotCarKey)) || (careful && r.hp === 1);
  const goals = new Set<number>();
  // A lesson's cupboard: the clock goes down where the sleeper hears it, a few steps off. Once he's gone it's a shelf like any other
  const waits = !done && !grab ? waiting(r) : null;
  if (waits && !after.length) {
    const { item, at } = waits;
    const near = (s: Spot) => inEarshot(waits, s);
    if (item === 'alarm') {
      if (near(r.at) && apart(at, r.at) >= 4 && !cantUse(r, 'alarm')) return USE.alarm;
    } else if (item === 'fire') {
      if (near(r.at) && apart(at, r.at) >= 3 && !cantUse(r, 'fire')) return USE.fire;
    } else if (item === 'foil') {
      if (near(r.at) && apart(at, r.at) >= 3 && !cantSpread(r)) return 'gb';
    } else if (item === 'cans') {
      if (r.cans ? near(r.cans.at) && apart(r.cans.at, r.at) >= 2 : false) return 'gr';
      if (near(r.at) && apart(at, r.at) >= 4 && !cantUse(r, 'cans')) return USE.cans;
    } else if (item === 'yoyo') {
      const to = r.tiles.findIndex((_, i) => canSling(r, spot(i)) && near(spot(i)) && apart(spot(i), at) >= 4 && apart(spot(i), r.at) >= 3);
      if (to >= 0) return `y${to}`;
    } else if (item === 'flash') {
      if (apart(inFront(waits), r.at) <= 1 && canFlash(r, at)) return `l${idx(at)}`;
    } else if (item === 'foam') {
      if (foamy(r, r.at) && same(r.at, inFront(waits))) return 'N';
      if (same(r.at, inFront(waits)) && !cantUse(r, 'foam')) return USE.foam;
    } else if (item === 'rocket') {
      const far = r.tiles.flatMap((_, i) => (canLaunch(r, spot(i)) && near(spot(i)) && apart(spot(i), at) >= 5 && apart(spot(i), r.at) >= 4 ? [i] : []));
      if (far.length) return `b${far[0]}`;
    } else if (item === 'toy') {
      const d = DIRS.find((d) => canDrive(r, d) && toyWay(r, d).some(near) && apart(toyWay(r, d).at(-1)!, at) >= 3);
      if (d) return `v${d}`;
    } else {
      const d = DIRS.find((d) => { const z = clipOn(r, d); return z && near(z.at); });
      if (d) return `j${d}`;
    }
    if (item !== 'bell') goals.add(idx(inFront(waits)));
  }
  // Nose to nose with one who can't see you, and on the way there while he sees spots
  if (canReachPast(r)) return 'N';
  if (r.cupboard?.dazed && !r.cupboard.past) goals.add(idx(inFront(r.cupboard)));
  if (!done && r.pal && !r.pal.sent) r.tiles.forEach((t, i) => (t === 'D' || t === 'K' || ((t === 'B' || t === 'A') && r.finds[i]?.length)) && goals.add(i));
  if (!done && !grab) r.tiles.forEach((t, i) => (searchable(t) && r.finds[i]?.length && !(LOOT.includes(r.finds[i][0] as Loot) && !fits(r, r.finds[i][0] as Loot)) && !(r.finds[i][0] === 'bandage' && r.hp >= HEARTS) && !(r.finds[i][0] === 'bottle' && r.bottles >= 3) || (t === 'G' && r.fuse && !r.power) || (t === 'K' && r.key) || (t === 'B' && fits(r, 'parts'))) && goals.add(i));
  // What a bite knocked loose, and the vending machine for as long as they have a heart to spare after it: careful ones keep two
  if (!done && !grab) {
    for (const o of r.drops) if (fits(r, o.what) && o.at !== idx(r.at)) goals.add(o.at);
    r.tiles.forEach((_, i) => { const all = behindGlass(r, spot(i)); if (all && fitsAll(r, all) && r.hp > (careful ? 2 : 1)) goals.add(i); });
  }
  // With a bell to clip on, they stalk whoever the man with the camera would hear, before they see to the rest
  if (waits?.item === 'bell' && r.turn < 90) {
    const calm = r.zombies.filter((z) => z.mood !== 'asleep' && z.mood !== 'chase' && inEarshot(waits, z.at));
    if (calm.length) goals.clear();
    for (const z of calm) goals.add(idx(z.at));
  }
  // Careful ones go for the workshop's lockers first: roll a cart onto the trap in front, then out of the way. Reckless ones step in it
  if (careful && !done && !grab && r.traps.length && !r.zombies.some((z) => z.mood === 'chase')) {
    const live = armed(r);
    if (goals.has(idx(step(r.at, 'N'))) && tileAt(r, step(r.at, 'N')) === 'P') return 'N';
    const ways = [...goals].filter((i) => r.tiles[i] === 'P').map((i) => {
      const guard = guardOf(r, i);
      return guard ? rollOnto(r, guard) : wayRolling(r, (at) => same(step(at, 'N'), spot(i)), (k) => live.has(k));
    }).filter((w) => w !== null && w.length > 0) as (Dir | `p${Dir}`)[][];
    const [a] = ways.sort((a, b) => a.length - b.length)[0] ?? [];
    if (a) {
      const to = idx(step(r.at, a.at(-1) as Dir));
      if (a.length === 1 && pushing(r, a as Dir) === 'zombie') return '.';
      if (!zAt.has(to) && (!bad.has(to) || dice(r.seed, `w${r.turn}`).next() < 0.25)) return a;
      if (!zAt.has(to)) return '.';
    }
  }
  // What the rod could get from here, that they want and would have room for
  const hooks = done || grab ? [] : r.tiles.flatMap((_, i) => (canCast(r, spot(i)) && r.finds[i]?.length && ((r.tiles[i] === 'J' || r.tiles[i] === 'T' ? fitsAll(r, r.finds[i] as Loot[]) : goals.has(i)) || (r.tiles[i] === 'A' && fits(r, r.finds[i][0] as Loot))) ? [i] : []));
  const hook = hooks.find((i) => !careful || r.tiles[i] === 'A' || r.tiles[i] === 'J' || r.tiles[i] === 'T');
  if (hook !== undefined) return `r${hook}`;
  // The saw, once it can be heard for most of its run. Whoever is careful waits for that at the lever
  if (careful && !done && !grab && r.loads && !r.saw && r.tiles.includes('L') && r.zombies.length > 1 && goals.size) {
    goals.clear();
    goals.add(r.tiles.indexOf('L'));
  }
  // With zombies in the way of everything, a TV that would hold two or more, from beside or behind it. Careful ones only rewind a tape once every one has run out (TAPES=once: never. TAPES=eager: they turn one on whenever they can. TAPES=none: they leave them off. TAPES=peace: they don't hit whoever is watching)
  const tapes = r.tvs.filter((t) => !t.ended);
  const safe = () => [...goals].some((i) => wayTo(r, r.at, spot(i), (s) => bad.has(idx(s)) || zAt.has(idx(s))));
  if (careful && !done && !grab && goals.size && r.tvs.length && process.env.TAPES !== 'none' && (process.env.TAPES === 'eager' || !safe()) && !r.tvs.some((t) => t.left)) {
    const best = (tapes.length || process.env.TAPES === 'once' ? tapes : r.tvs).map((t) => ({ t, n: wouldWatch(r, t).length })).filter((o) => o.n > 1).sort((a, b) => b.n - a.n || apart(a.t.at, r.at) - apart(b.t.at, r.at))[0];
    if (best) {
      goals.clear();
      goals.add(idx(best.t.at));
    }
  }
  if (careful && !done && !grab && goals.size && !r.clocks.length && lent !== 'alarm' && !cantUse(r, 'alarm') && !safe() && r.zombies.filter((z) => z.mood !== 'asleep' && apart(z.at, r.at) <= HEAR_ALARM).length > 1) return USE.alarm;
  if (careful && !done && !grab && goals.size && !safe()) {
    const away = lure(2, [...goals].sort((a, b) => apart(spot(a), r.at) - apart(spot(b), r.at)).slice(0, 1));
    if (away) return away;
    if (rattles(1)) return 'gr';
    const thrown = sling(1, [...goals].sort((a, b) => apart(spot(a), r.at) - apart(spot(b), r.at)).slice(0, 1));
    if (thrown) return thrown;
  }
  // The foil blanket, with somebody about and every safe way shut. In Burns they come by themselves, and elsewhere a bottle on top of it brings one, from a few steps off. With the leash it's pulled back as soon as somebody naps
  if (careful && !done && !grab && canPull(r) && r.foil!.by !== undefined) return 'gp';
  const empty = r.foil && inviting(r, r.foil.at) ? r.foil.at : null;
  if (careful && empty && apart(empty, r.at) >= 3 && canThrow(r, empty) && !r.zombies.some((z) => z.lured) && wouldCome(r, empty, HEAR_BOTTLE).length) return `t${idx(empty)}`;
  const desert = !!SITES[r.site ?? 'gas'].desert;
  if (careful && !done && !grab && goals.size && lent !== 'foil' && !cantSpread(r) && !after.length && (desert || r.bottles) && r.zombies.some((z) => z.mood === 'calm' && apart(z.at, r.at) <= 6 && apart(z.at, r.at) > 1) && !safe()) return 'gb';
  // By night a fire can, where somebody is near enough to see it, and the cans as soon as there's room for them
  if (careful && !done && !grab && lent !== 'fire' && !cantUse(r, 'fire') && !r.fires.some((f) => apart(f, r.at) < 6) && r.zombies.some((z) => z.mood === 'calm' && apart(z.at, r.at) <= 6)) return USE.fire;
  if (careful && !done && !grab && lent !== 'cans' && !cantUse(r, 'cans') && r.turn > 3 && r.zombies.some((z) => z.mood === 'calm' && apart(z.at, r.at) <= 6)) return USE.cans;
  // With zombies in the way of everything, the nearest tap they can get to, unless there's foam out
  if (careful && !done && !grab && goals.size && r.tiles.includes('X') && process.env.TAPS !== 'none' && !r.foams.length && !safe()) {
    const near = r.tiles.flatMap((t, i) => (t === 'X' && !tapUsed(r, spot(i)) && wayTo(r, r.at, spot(i), (s) => bad.has(idx(s)) || zAt.has(idx(s))) ? [i] : [])).sort((a, b) => apart(spot(a), r.at) - apart(spot(b), r.at));
    if (near.length) {
      goals.clear();
      goals.add(near[0]);
    }
  }
  // With zombies in the way of everything, the control that would open the way to the most once they've moved
  if (careful && !done && !grab && goals.size && r.racks.length && process.env.TILT !== 'none' && !safe()) {
    const opens = (c: Raid) => {
      const red = new Set(c.zombies.flatMap((z) => watched(c, z)));
      return [...goals].filter((i) => wayTo(c, c.at, spot(i), (s) => red.has(idx(s)) || c.zombies.some((z) => same(z.at, s)))).length;
    };
    const best = r.racks.filter((k) => wayTo(r, r.at, k.at, (s) => bad.has(idx(s)) || zAt.has(idx(s)))).map((k) => ({ k, n: opens(afterwards(r, k)) })).filter((o) => o.n > 0).sort((a, b) => b.n - a.n || apart(a.k.at, r.at) - apart(b.k.at, r.at))[0];
    if (best && r.zombies.every((z) => !z.bed || z.mood !== 'calm' || same(z.at, z.bed))) {
      goals.clear();
      goals.add(idx(best.k.at));
    }
  }
  if (careful && !done && !grab && goals.size && !r.foams.length && lent !== 'foam' && !cantUse(r, 'foam') && !safe()) return USE.foam;
  // Whoever is sitting there hasn't heard a thing
  if (careful && !done && !grab && r.bat > 2 && process.env.TAPES !== 'peace') for (const z of r.zombies) if (seated(z) && r.tvs[z.tv!].left > 3) goals.add(idx(z.at));
  // Then the manager, for his key: careful ones come at him from behind, since they keep out of his sight
  const boss = r.zombies.find((z) => z.rounds);
  if (!done && !grab && !goals.size && boss && r.bat > 1) goals.add(idx(boss.at));
  // Once there's nothing left that they can walk to, they roll a shelf out of the way: of a crate, or of the road if they've shut themselves in
  if (r.rollers.length) {
    const walk = flood(r.tiles, [idx(r.at)], () => false);
    const by = (at: Spot, i: number) => DIRS.some((d) => same(step(at, d), spot(i)) && (d === 'N' || r.tiles[i] !== 'P'));
    const near = [...goals].filter((i) => walk.has(i) || [...walk].some((w) => by(spot(w), i)));
    const want = [...goals].filter((i) => !near.includes(i));
    const out = ![...walk].some((i) => r.tiles[i] === 'E');
    const way = out && (done || !near.length) ? wayRolling(r, (at) => tileAt(r, at) === 'E') : !near.length && want.length ? wayRolling(r, (at) => want.some((i) => by(at, i))) : null;
    if (way?.length) {
      const [a] = way;
      const to = idx(step(r.at, a.at(-1) as Dir));
      if (a.length === 1 && pushing(r, a as Dir) === 'zombie') return '.'; // it won't go until they've moved on, and trying takes no turn
      if (!zAt.has(to) && !(bad.has(to) && dice(r.seed, `w${r.turn}`).next() < 0.75)) return a;
      if (!zAt.has(to)) return '.';
    }
    for (const i of want) goals.delete(i);
  }
  // At the dance hall careful ones look ahead: in line, on the claps or past them all, whichever nobody notices (LINE=none: they never dance)
  if (careful && r.dance && process.env.LINE !== 'none' && !r.zombies.some((z) => z.mood === 'chase' && !z.stun && apart(z.at, r.at) <= 1)) {
    const out = done || !goals.size;
    if (out && tileAt(r, r.at) === 'E') return 'leave';
    const ways = out ? [quietWay(r, (s) => tileAt(r, s) === 'E')] : [...goals].map((i) => quietWay(r, r.drops.some((o) => o.at === i) ? (s) => idx(s) === i : beside(r, i)));
    const way = ways.filter((w) => w !== null).sort((a, b) => a.length - b.length)[0];
    if (way?.length) return way[0];
    if (way) {
      // Right beside it, which is no place to be out of step: in step until it is, if need be
      const d = DIRS.find((d) => goals.has(idx(step(r.at, d))))!;
      return !r.zombies.some((z) => watched(r, z).includes(idx(r.at))) || tileAt(r, r.at) !== '=' ? d : 's';
    }
    if (tileAt(r, r.at) === '=') return 's';
  }
  for (const [avoid, through] of careful ? [[true, false], [false, false], [false, true]] : [[false, false], [false, true]]) {
    const seen = new Set([idx(r.at)]);
    let line: { s: Spot; first: Dir | null }[] = [{ s: r.at, first: null }];
    let exit: Dir | null = null;
    while (line.length) {
      const next: typeof line = [];
      for (const { s, first } of line)
        for (const d of DIRS) {
          const n = step(s, d);
          const t = tileAt(r, n);
          if (n.x < 0 || n.x >= COLS) continue; // or its number would be a tile on the next row
          // At a sealed crate, careful ones wait for the downpour
          if (t === 'L' && goals.has(idx(n)) && !first && (pouring(r) || rain(r)!.left < SAW_TURNS - 2)) return '.';
          if (t === 'P' && d !== 'N') continue; // they open from the front
          if (t === 'I' && before(tvAt(r, n)!, s)) continue; // or they'd be in the way at once
          if (goals.has(idx(n))) return careful && !grab && !first && t === 'B' && !pouring(r) ? '.' : (first ?? d);
          if (!['.', ',', 'E', 'c', 'H', 'x', '='].includes(t) || seen.has(idx(n)) || (!through && zAt.has(idx(n))) || lionAt(r, n) || figureAt(r, n) || (avoid && bad.has(idx(n)))) continue;
          seen.add(idx(n));
          if (t === 'E') exit ??= first ?? d;
          next.push({ s: n, first: first ?? d });
        }
      line = next;
    }
    if (tileAt(r, r.at) === 'E' && (done || (!goals.size && !r.pal?.away))) return 'leave';
    if (exit && (done || !goals.size || !avoid)) return exit;
    if (avoid && !done && hooks.length) return `r${hooks[0]}`;
    // Only past a sea lion: toss it something, if that draws it away from there
    if (avoid && !done && goals.size && baits(r) && r.lions.every((l) => l.mood === 'asleep')) {
      const s = r.tiles.map((_, i) => spot(i)).find((s) => canToss(r, s) && [...goals].every((g) => Math.abs(spot(g).x - s.x) + Math.abs(spot(g).y - s.y) > 2));
      if (s) return `f${idx(s)}`;
    }
    // Only past figures: careful ones whistle once one they haven't tested is near enough, and walk up to it until then
    if (avoid && !done && goals.size && r.figures.some((f) => !f.known)) {
      if (r.figures.some((f) => !f.known && Math.abs(f.at.x - r.at.x) + Math.abs(f.at.y - r.at.y) <= WHISTLE_TESTS)) return 'whistle';
      const near = DIRS.map((d) => [d, step(r.at, d)] as const).find(([d, s]) => d === 'N' && ['.', 'E'].includes(tileAt(r, s)) && !bad.has(idx(s)) && !zAt.has(idx(s)) && !figureAt(r, s));
      if (near) return near[0];
    }
    const clear = avoid && runs.find((o) => o.hits.length);
    if (clear) return `c${clear.d}`;
    if (avoid && dice(r.seed, `w${r.turn}`).next() < (r.tvs.some((t) => t.left) ? 0.95 : 0.75)) return '.';
  }
  return foe ? foe[0] : '.';
}

export type Bot = 'careful' | 'reckless' | 'clumsy';
/** Clumsy is the one to go by: careful, but it slips up on one turn in five, as a person might. None of them hide or throw. */
export function play(seed: number, night: boolean, bot: Bot, tier = 1, site: Site = 'gas', more: Partial<Setup> = {}) {
  const r = newRaid({ ...setupOf(seed, night, tier, site), ...more });
  const acts: Act[] = [];
  const sprung: Springer[] = [];
  let tilts = 0; // controls worked at the solar farm
  let inLine = 0; // turns in step at the dance hall
  let noticed = 0; // and how often somebody spotted them, at any site
  while (!r.over && acts.length < 400) {
    const slip = bot === 'clumsy' ? dice(seed, `slip${acts.length}`) : null;
    let a = slip && slip.next() < 0.2 ? slip.pick([...DIRS, '.'] as Act[]) : null;
    if (a && a !== '.' && (behindGlass(r, step(r.at, a as Dir)) || trapAt(r, step(r.at, a as Dir)))) a = '.'; // the game asks first, so nobody does that by accident
    a ??= choose(r, bot !== 'reckless');
    acts.push(a);
    const ev = act(r, a);
    if (r.dance?.inStep) inLine++;
    noticed += ev.filter((e) => e.t === 'spotted').length;
    for (const e of ev) if (e.t === 'sprung') sprung.push(e.by);
      else if (e.t === 'tilted' || e.t === 'boxon' || e.t === 'boxoff') tilts++;
  }
  return { r, acts, sprung, tilts, inLine, noticed };
}

/** Whether zombies have every way to the road shut. Sleepers don't count: one hit moves them. */
export function trapped(r: Raid) {
  if (tileAt(r, r.at) === 'E') return false;
  const taken = new Set(r.zombies.filter((z) => z.mood !== 'asleep').map((z) => idx(z.at)).concat(r.lions.map((l) => idx(l.at)), r.figures.map((f) => idx(f.at))));
  return !r.tiles.some((t, i) => t === 'E' && !taken.has(i) && wayTo(r, r.at, spot(i), (s) => taken.has(idx(s))));
}

/** Whether something it could get at wouldn't fit. */
const leftBehind = (r: Raid) => r.tiles.some((t, i) => searchable(t) && LOOT.includes(r.finds[i]?.[0] as Loot) && !fits(r, r.finds[i][0] as Loot));

type Case = { site: Site; tier: number; night: boolean };
function measure({ site, tier, night }: Case, N: number) {
  for (const bot of ['careful', 'clumsy', 'reckless'] as const) {
    let shut = 0;
    const by: Springer[] = [];
    const worked = new Map<Raid, number>();
    const steps = { in: 0, seen: 0 };
    const all = Array.from({ length: N }, (_, i) => {
      const { r, acts, sprung, tilts, inLine, noticed } = play(i, night, bot, tier, site);
      by.push(...sprung);
      worked.set(r, tilts);
      steps.in += inLine / N;
      steps.seen += noticed / N;
      const again = newRaid(setupOf(i, night, tier, site));
      if (acts.some((a) => (act(again, a), !again.over && trapped(again)))) shut++;
      return r;
    });
    const won = all.filter((r) => r.over === 'left');
    const mean = (f: (r: Raid) => number, l = won) => (l.reduce((s, r) => s + f(r), 0) / (l.length || 1)).toFixed(1);
    const share = (n: number) => String(Math.round((100 * n) / N)).padStart(3);
    console.log(`${site.padEnd(7)} tier ${tier} ${night ? 'night' : 'day  '} ${bot.padEnd(8)} home ${share(won.length)}%  ever trapped ${share(shut)}%  stock room ${share(all.filter((r) => r.power || (r.key && !r.tiles.includes('K'))).length)}%  stuck ${all.filter((r) => !r.over).length}  turns ${mean((r) => r.turn, all)}  hearts ${mean((r) => r.hp)}  parts ${mean((r) => r.bag.filter((b) => b === 'parts').length)}  food ${mean((r) => r.bag.filter((b) => b === 'food').length)}  scrap ${mean((r) => r.bag.filter((b) => b === 'scrap').length)}${site === 'brewery' ? `  taps ${mean((r) => r.opened.length, all)}  kettle ${share(won.filter((r) => r.gotKettle).length)}%` : ''}${site === 'farm' ? `  worked ${mean((r) => worked.get(r)!, all)}  panel ${share(won.filter((r) => r.gotPanel).length)}%` : ''}${site === 'dance' ? `  in step ${steps.in.toFixed(1)}  spotted ${steps.seen.toFixed(1)}  key ${share(won.filter((r) => r.gotCarKey).length)}%` : ''}${WREN ? `  her step ${share(all.filter((r) => (r.wren ?? 0) > Number(WREN)).length)}%` : ''}  left behind ${share(all.filter(leftBehind).length)}%${by.length ? `  traps by ${(['you', 'zombie', 'roller', 'wheel', 'cumin'] as const).map((w) => `${w} ${(by.filter((o) => o === w).length / N).toFixed(1)}`).join(', ')}` : ''}`);
  }
}

// Each case runs in a process of its own, a few at a time, and they're printed in order
if (process.argv[1]?.endsWith('bot.ts')) {
  const N = Number(process.argv[2]) || 200;
  const sites = (Object.keys(SITES) as Site[]).filter((s) => !(process.argv[3] in SITES) || s === process.argv[3]);
  const cases = sites.flatMap((site) => [0, 1, 2].flatMap((tier) => [false, true].map((night): Case => ({ site, tier, night }))));
  if (process.argv[4]) measure(cases[Number(process.argv[4])], N);
  else {
    const said: Promise<string>[] = [];
    const queue = cases.map((_, i) => i);
    const run = promisify(execFile);
    const worker = async () => {
      for (let i = queue.shift(); i !== undefined; i = queue.shift()) await (said[i] = run(process.execPath, [process.argv[1], String(N), process.argv[3] ?? 'all', String(i)]).then((o) => o.stdout));
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, worker));
    for (const s of said) process.stdout.write(await s);
  }
}
