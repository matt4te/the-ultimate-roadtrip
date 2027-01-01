// What gadgets do on a raid. Each takes a turn, and is gone. Six are used right where you stand, and the cans on a string are then rattled from anywhere. The bottle on a string is thrown three times. The bottle rocket goes to a tile, the toy car drives off one way, and the bear bell goes on a zombie. The sample tile is flashed at one across the room.
// How Wren makes them is in src/rules/bench.ts, the bell is from Bend's shop, and the tile from Burns'. Rules only, no visuals.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { dazeFigure, standing } from './figures.ts';
import { foamy, squirt } from './foam.ts';
import { gather } from './farm.ts';
import { FLAT } from './hound.ts';
import { clearLine, flatten, heading, hideout, hiding, idx, lit, noise, open, pouring, same, tileAt, throwable, HEAR_BOTTLE, type Event, type Raid, type Zombie } from './raid.ts';

/** Used where you stand. */
export type Placed = 'alarm' | 'marbles' | 'soup' | 'foam' | 'cans' | 'fire';
/** You say where first. `toy` is the toy car: `car` is the real one, in the save and on practice links. `yoyo` is the bottle on a string, and `flash` the sample tile. */
export type Aimed = 'rocket' | 'toy' | 'bell' | 'yoyo' | 'flash';
export type Gadget = Placed | Aimed;
export const GADGETS: readonly Gadget[] = ['alarm', 'marbles', 'soup', 'foam', 'rocket', 'toy', 'bell', 'cans', 'yoyo', 'fire', 'flash'];
/** How using one is written down in a raid's list of acts. The others are `b75`, a rocket to tile 75, `vN`, the toy car going up, `jN`, the bell on the zombie above you, `y75`, the bottle on a string thrown at tile 75, `l75`, a flash at the zombie on tile 75, and `gr`, a rattle of the cans. */
export const USE = { alarm: 'ga', marbles: 'gm', soup: 'gs', foam: 'gf', cans: 'gc', fire: 'gl' } as const satisfies Record<Placed, string>;
export const isAimed = (id: Gadget): id is Aimed => !(id in USE);

export const TICKS = 3; // turns before an alarm clock rings
export const RINGS = 6; // turns it rings for
export const HEAR_ALARM = 9; // steps, as far as a bottle
export const HEAR_BANG = 12; // steps, the bottle rocket
export const HEAR_TOY = 6; // steps, from wherever the toy car is by then
export const BUZZ = 3; // turns it goes on for, once something has stopped it
export const HEAR_JINGLE = 6; // steps, from whoever wears the bell
export const JINGLES = 12; // turns it rings for

export const RATTLES = 3; // before the string breaks
export const HEAR_RATTLE = 7; // steps, from the cans
export const THROWS = 3; // of one bottle on a string
export const FLASH_RANGE = 6; // steps, in a straight line, with nothing tall in between
export const BLIND = 3; // turns it can't see for, after this one
export const FIRE_LIGHT = 3.6; // steps the fire can lights up, as far as nothing tall is in the way

/** The cans on a string. `left`: how often you can still rattle them. */
export type Cans = { at: Spot; left: number };
/** `left`: turns until it rings. `rings`: turns it still will. */
export type Clock = { at: Spot; left: number; rings: number };
/** The toy car. `left`: turns it still buzzes for, once it can't go on. */
export type Toy = { at: Spot; way: Dir; left: number };

export const noGadgets = (): Record<Gadget, number> => ({ alarm: 0, marbles: 0, soup: 0, foam: 0, rocket: 0, toy: 0, bell: 0, cans: 0, yoyo: 0, fire: 0, flash: 0 });
export const clockAt = (r: Pick<Raid, 'clocks'>, s: Spot) => r.clocks.find((c) => same(c.at, s));

/** Why you can't use one right now: none left, not hurt, no place for it here, nobody to clip it on or to flash it at, it's day, there's no light to bounce, or the other cans are still out. Null if you can. */
export function cantUse(r: Raid, id: Gadget): 'none' | 'well' | 'here' | 'nobody' | 'day' | 'dark' | 'out' | null {
  if (id === 'yoyo') return r.over || (!r.gadgets.yoyo && !r.yoyo) ? 'none' : null; // one that's started has throws left
  if (r.over || !r.gadgets[id]) return 'none';
  if (id === 'cans' && r.cans) return 'out';
  if (id === 'fire' && !r.night) return 'day';
  if (id === 'rocket') return hiding(r) ? 'here' : null;
  if (id === 'toy') return hiding(r) || !DIRS.some((d) => canDrive(r, d)) ? 'here' : null;
  if (id === 'bell') return hiding(r) ? 'here' : DIRS.some((d) => clipOn(r, d)) ? null : 'nobody';
  if (id === 'flash') return hiding(r) ? 'here' : r.night && r.kit?.dark ? 'dark' : r.zombies.some((z) => canFlash(r, z.at)) || (r.cupboard && canFlash(r, r.cupboard.at)) ? null : 'nobody';
  if (id === 'soup') return r.hp >= r.hearts ? 'well' : null;
  if (id === 'foam') return hiding(r) || foamy(r, r.at) ? 'here' : null;
  return hiding(r) || !open(tileAt(r, r.at)) || clockAt(r, r.at) || r.marbles.includes(idx(r.at)) || stands(r, r.at) ? 'here' : null;
}
/** The cans or a fire can stand there, or the foil blanket lies there. */
export const stands = (r: Pick<Raid, 'cans' | 'fires' | 'foil'>, s: Spot) => (!!r.foil && same(r.foil.at, s)) || (!!r.cans && same(r.cans.at, s)) || r.fires.some((f) => same(f, s));
/** Uses it, and says whether that took a turn. */
export function use(r: Raid, id: Placed, ev: Event[]) {
  if (cantUse(r, id)) return false;
  r.gadgets[id]--;
  if (id === 'soup') {
    r.hp++;
    ev.push({ t: 'slurped', at: r.at });
  } else if (id === 'foam') squirt(r, ev);
  else if (id === 'marbles') {
    r.marbles.push(idx(r.at));
    ev.push({ t: 'spilled', at: r.at });
  } else if (id === 'cans') {
    r.cans = { at: r.at, left: RATTLES };
    ev.push({ t: 'strung', at: r.at });
  } else if (id === 'fire') {
    r.fires.push(r.at);
    ev.push({ t: 'lit', at: r.at });
  } else {
    r.clocks.push({ at: r.at, left: TICKS + 1, rings: RINGS }); // this turn counts too
    ev.push({ t: 'wound', at: r.at });
  }
  return true;
}

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });

// ---- The cans on a string ----
/** From anywhere, through any wall: the string is long enough. They hurry to it like to a bottle. */
export function rattle(r: Raid, ev: Event[]) {
  if (!r.cans || r.over) return false;
  noise(r, r.cans.at, HEAR_RATTLE, 'rattle', ev);
  if (!--r.cans.left) {
    ev.push({ t: 'frayed', at: r.cans.at });
    r.cans = null;
  }
  return true;
}

// ---- The bottle on a string ----
/** Thrown like any bottle, and then it comes back. */
export const canSling = (r: Raid, s: Spot) => !cantUse(r, 'yoyo') && throwable(r, s);
export function sling(r: Raid, s: Spot, ev: Event[]) {
  if (!canSling(r, s)) return false;
  if (r.yoyo) r.yoyo--;
  else {
    r.gadgets.yoyo--;
    r.yoyo = THROWS - 1;
  }
  const z = r.zombies.find((z) => same(z.at, s));
  if (z) z.stun = Math.max(z.stun, 4);
  dazeFigure(r, s);
  noise(r, s, HEAR_BOTTLE, 'clonk', ev);
  ev.push({ t: 'slung', at: s });
  return true;
}

// ---- The fire can ----
/** By night, whether one lights this up. */
export const firelit = (r: Pick<Raid, 'fires' | 'tiles'>, s: Spot) => r.fires.some((f) => Math.hypot(s.x - f.x, s.y - f.y) <= FIRE_LIGHT && clearLine(r, f, s));
/** Before the zombies move: in the desert, those with nothing better to do come and lie down around it. */
export function firesTurn(r: Raid, ev: Event[]) {
  if (!r.fires.length) return;
  const ids = gather(r);
  if (ids.length) ev.push({ t: 'gathers', at: r.fires.at(-1)!, ids });
}

// ---- The bottle rocket ----
/** Over walls and into the dark, onto any floor but your own tile. */
export const canLaunch = (r: Raid, s: Spot) => !cantUse(r, 'rocket') && open(tileAt(r, s)) && !hideout(tileAt(r, s)) && !same(s, r.at);
/** It works like a bottle, but louder: they hurry, hardly look around, and even one that's after you goes, unless it's right beside you. */
export function launch(r: Raid, s: Spot, ev: Event[]) {
  if (!canLaunch(r, s)) return false;
  r.gadgets.rocket--;
  ev.push({ t: 'rocket', at: s });
  const z = r.zombies.find((z) => same(z.at, s));
  if (z) z.stun = Math.max(z.stun, 4);
  dazeFigure(r, s);
  noise(r, s, HEAR_BANG, 'bang', ev);
  return true;
}

// ---- The toy car ----
/** It goes around nothing, and between anybody's legs. */
const rolls = (r: Raid, s: Spot) => open(tileAt(r, s)) && !hideout(tileAt(r, s)) && !standing(r, s);
/** Every tile it would drive over, from the one next to you. */
export function toyWay(r: Raid, d: Dir) {
  const all: Spot[] = [];
  for (let s = go(r.at, d); rolls(r, s); s = go(s, d)) all.push(s);
  return all;
}
/** One tile is no drive. */
export const canDrive = (r: Raid, d: Dir) => toyWay(r, d).length > 1;
export function letGo(r: Raid, d: Dir, ev: Event[]) {
  if (cantUse(r, 'toy') || !canDrive(r, d)) return false;
  r.gadgets.toy--;
  r.toys.push({ at: r.at, way: d, left: BUZZ });
  ev.push({ t: 'letgo', at: r.at });
  return true;
}

// ---- The sample tile ----
/** At anybody awake that you can see from where you are. By night it's your own light that bounces off it. */
export const canFlash = (r: Raid, s: Spot) => !!r.gadgets.flash && !r.over && !hiding(r) && !(r.night && r.kit?.dark) && lit(r, s) && Math.hypot(s.x - r.at.x, s.y - r.at.y) <= FLASH_RANGE && clearLine(r, r.at, s) && (r.zombies.some((z) => same(z.at, s) && z.mood !== 'asleep' && !z.blind) || poses(r, s));
/** Whoever is waiting to have his picture taken, in front of a lesson's cupboard. */
export const poses = (r: Raid, s: Spot) => r.cupboard?.item === 'flash' && !r.cupboard.past && !r.cupboard.dazed && same(r.cupboard.at, s);
/** It can't see a thing, and doesn't know why. One that was after you has lost you. */
export function flash(r: Raid, s: Spot, ev: Event[]) {
  if (!canFlash(r, s)) return false;
  r.gadgets.flash--;
  if (poses(r, s)) return ev.push({ t: 'dazzled', at: s }), true;
  const z = r.zombies.find((z) => same(z.at, s))!;
  z.blind = BLIND + 1; // this turn counts too
  z.knows = false;
  const lost = z.mood === 'chase';
  if (lost) Object.assign(z, { mood: 'search', timer: BLIND, goal: null, lured: false });
  ev.push({ t: 'flashed', id: z.id, at: s, ...(lost ? { lost } : {}) });
  return true;
}
/** Last thing in a turn. */
export function blindTurn(r: Raid) {
  for (const z of r.zombies) if (z.blind && !--z.blind) delete z.blind;
}

// ---- The bear bell ----
/** Who you could clip it on, on that side: awake, and with no idea you're there. */
export const clipOn = (r: Raid, d: Dir) => r.zombies.find((z) => same(z.at, go(r.at, d)) && z.mood !== 'asleep' && z.mood !== 'chase' && !z.bell) ?? null;
export function clip(r: Raid, d: Dir, ev: Event[]) {
  const z = clipOn(r, d);
  if (!z || cantUse(r, 'bell')) return false;
  r.gadgets.bell--;
  z.bell = JINGLES + 1; // it starts once he moves, next turn
  ev.push({ t: 'clipped', id: z.id, at: z.at });
  return true;
}

/** Who would come, as things are now. */
export const wouldCome = (r: Raid, at: Spot, size: number, not?: Zombie) => (pouring(r) ? [] : r.zombies.filter((z) => z !== not && heading(r, z, at, size, true)));
/** The same for the toy car, from anywhere along its way. */
export const wouldFollow = (r: Raid, d: Dir) => r.zombies.filter((z) => toyWay(r, d).some((s) => wouldCome(r, s, HEAR_TOY).includes(z)));

/** Before the zombies move: the bells ring, and then the toy cars drive a tile, or buzz against whatever stopped them. Both are heard again every turn, from where they are by then. */
export function lureTurn(r: Raid, ev: Event[]) {
  for (const z of r.zombies) {
    if (!z.bell) continue;
    if (z.bell > JINGLES) {
      z.bell = JINGLES;
      continue;
    }
    noise(r, z.at, HEAR_JINGLE, 'jingle', ev, z);
    if (--z.bell) continue;
    delete z.bell;
    ev.push({ t: 'unclipped', id: z.id, at: z.at });
  }
  for (const t of r.toys) {
    const next = go(t.at, t.way);
    if (rolls(r, next)) t.at = next;
    else if (t.left-- === BUZZ) ev.push({ t: 'bumped', at: t.at });
    noise(r, t.at, HEAR_TOY, 'toy', ev);
    if (!t.left) ev.push({ t: 'spent', at: t.at });
  }
  r.toys = r.toys.filter((t) => t.left);
}

/** Before the zombies move: the clocks tick, or ring. It's heard again every turn, so whoever comes stays with it. */
export function clocksTurn(r: Raid, ev: Event[]) {
  for (const c of r.clocks) {
    if (c.left && --c.left) continue;
    if (c.rings === RINGS) ev.push({ t: 'ringing', at: c.at });
    noise(r, c.at, HEAR_ALARM, 'alarm', ev);
    if (!--c.rings) ev.push({ t: 'stopped', at: c.at });
  }
  r.clocks = r.clocks.filter((c) => c.rings);
}

/** A zombie has just got to where it is. On marbles it falls flat, whatever it was up to, and forgets about it. They're all over the place afterwards. */
export function slip(r: Raid, z: Zombie, ev: Event[]) {
  if (!r.marbles.includes(idx(z.at))) return;
  r.marbles = r.marbles.filter((i) => i !== idx(z.at));
  flatten(z, FLAT);
  ev.push({ t: 'slipped', id: z.id, at: z.at });
}
/** Last thing in a turn: nobody is down for longer than that because of when in the turn it fell. */
export function marblesTurn(r: Raid) {
  if (r.kit?.marbles) for (const z of r.zombies) if (z.flat) z.stun = Math.min(z.stun, FLAT);
}
