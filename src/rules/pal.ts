// Moose the cat, once he's yours and comes along on a raid: he follows you, sees in the dark, and slips into the locked stock room, once.
// How he's won over is in src/rules/moose.ts. Rules only, no visuals.
import { DIRS, STEP, type Spot } from './camp.ts';
import { dice } from './dice.ts';
import { standing } from './figures.ts';
import { clearLine, fits, idx, lit, open, same, shutDoor, spot, steps, tileAt, type Event, type Loot, type Raid } from './raid.ts';
import { SITES } from './sites.ts';
import { trapAt } from './traps.ts';

export const FETCH = 6; // turns he's in the stock room
export const BOLT = 4; // turns he hides after a noise, or takes longer if he's in there
const DARK_SIGHT = 7; // how far he sees at night

/** He's in nobody's way: zombies take no notice of him, and nothing hurts him. */
export type Pal = {
  at: Spot;
  gone: number; // turns until he's back from hiding
  away: number; // turns until he's back from the stock room
  sent: boolean; // he only goes in once
  has: Loot | null; // what he's bringing you
  busy?: 'post' | 'dog'; // with Cumin, at the docks: up a post, or sitting with him (src/rules/cumin.ts)
};

/** He's at your side, not hiding, in the stock room or busy with Cumin. */
export const palHere = (r: Raid) => !!r.pal && !r.pal.gone && !r.pal.away && !r.pal.busy;
/** Whether you know what's here: you see it yourself, or he sees it in the dark. */
export const senses = (r: Raid, s: Spot) => lit(r, s) || (palHere(r) && Math.hypot(s.x - r.at.x, s.y - r.at.y) <= DARK_SIGHT && clearLine(r, r.at, s));

/** On a rainy raid he rides in your backpack until you're both under a roof. Only a picture: `pal.at` stays a step behind you. */
export const inPack = (r: Raid) => {
  const { inside, rain } = SITES[r.site ?? 'gas'];
  return !!rain && palHere(r) && (r.at.y >= inside || r.pal!.at.y >= inside);
};

const inCrates = (r: Raid) =>
  r.tiles.flatMap((t, i) => (t === 'b' ? (r.finds[i] ?? []).flatMap((what, k) => (what === 'food' || what === 'scrap' || what === 'parts' ? [{ i, k, what }] : [])) : []));
const beside = (r: Raid) => DIRS.map((d) => ({ x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y }));
/** What he could bring from here: anything in the stock room, from its shut door, or what's in the sealed crate, or the boat adrift, beside you. */
function within(r: Raid) {
  if (beside(r).some((s) => shutDoor(tileAt(r, s)))) return inCrates(r);
  return beside(r).filter((s) => tileAt(r, s) === 'B' || tileAt(r, s) === 'A').flatMap((s) => (r.finds[idx(s)] ?? []).map((what, k) => ({ i: idx(s), k, what: what as Loot })));
}
/** Whether there's a gap here that he fits through and you don't. */
export const hasGap = (r: Raid, s: Spot) => shutDoor(tileAt(r, s)) || tileAt(r, s) === 'B' || tileAt(r, s) === 'A';
/** Whether you can send him in. */
export const canFetch = (r: Raid) => palHere(r) && !r.pal!.sent && !r.over && within(r).length > 0;

export function addPal(r: Raid) {
  if (!r.withMoose) return;
  r.pal = { at: r.at, gone: 0, away: 0, sent: false, has: null };
  r.pal.at = nearYou(r);
}

/** The free tile nearest to you, rather not a hiding place. */
export function nearYou(r: Raid): Spot {
  const seen = new Set([idx(r.at)]);
  const line = [r.at];
  const free: Spot[] = [];
  for (const s of line) {
    if (!same(s, r.at) && !r.zombies.some((z) => same(z.at, s)) && !standing(r, s)) free.push(s);
    for (const d of DIRS) {
      const n = { x: s.x + STEP[d].x, y: s.y + STEP[d].y };
      if (!open(tileAt(r, n)) || seen.has(idx(n))) continue;
      seen.add(idx(n));
      line.push(n);
    }
  }
  return free.find((s) => !['c', 'H'].includes(tileAt(r, s)) && !trapAt(r, s)) ?? free[0] ?? r.at;
}
/** Where whoever follows you goes, from `at`: a step behind you, or wherever there's room if that's taken. `was`: where you stood before this turn. */
export function heel(r: Raid, at: Spot, was: Spot): Spot {
  const taken = (s: Spot) => same(s, r.at) || !open(tileAt(r, s)) || /* a shelf rolled there */ r.zombies.some((z) => same(z.at, s)) || standing(r, s);
  if (!same(was, r.at) && !taken(was)) return was;
  return taken(at) || steps(at, r.at) > 2 ? nearYou(r) : at;
}

/** Sends him in. What he'll bring is out of its crate at once, so it can't be found twice. */
export function fetch(r: Raid, ev: Event[]) {
  if (!canFetch(r)) return false;
  const { i, k, what } = dice(r.seed, 'fetch').pick(within(r));
  r.finds[i].splice(k, 1);
  if (tileAt(r, spot(i)) === 'B') {
    // He leaves by the lid, so you don't pry it open for nothing
    r.tiles = r.tiles.map((t, n) => (n === i ? 'b' : t));
    if (!r.finds[i].length) r.bare.push(i);
    r.loose = r.loose.filter((n) => n !== i);
  }
  if (tileAt(r, spot(i)) === 'A') r.bare.push(i);
  Object.assign(r.pal!, { sent: true, has: what, away: FETCH + 1 }); // this turn counts too
  ev.push({ t: 'sent', at: r.pal!.at });
  return true;
}

/** Hands over what he has, once he's beside you and there's room for it. */
export function handOver(r: Raid, ev: Event[]) {
  const { pal } = r;
  if (!pal?.has || !palHere(r) || !fits(r, pal.has)) return false;
  r.bag.push(pal.has);
  ev.push({ t: 'fetched', what: pal.has, at: pal.at });
  pal.has = null;
  return true;
}

/** His part of a turn, after everyone else's. `was`: where you stood before it. */
export function palTurn(r: Raid, was: Spot, ev: Event[]) {
  const { pal } = r;
  if (!pal || pal.busy) return; // cuminTurn() lets him go
  const noisy = ev.some((e) => e.t === 'noise' && e.from !== 'saw' && e.from !== 'bark' && e.from !== 'roll' && e.from !== 'tv' && e.from !== 'rewind' && e.from !== 'alarm' && e.from !== 'toy' && e.from !== 'jingle'); // the saw is far off, and only drones. A shelf he sees coming. A TV he approves of. An alarm clock he has never once got up for. A toy car is beneath him, and so is a bell. Sea lions he ignores, on principle
  if (pal.away) {
    if (noisy) {
      pal.away += BOLT;
      ev.push({ t: 'delayed', at: r.at });
    }
    if (--pal.away) return;
    pal.at = nearYou(r);
    if (!handOver(r, ev)) ev.push({ t: 'holding', at: pal.at });
    return;
  }
  if (noisy) {
    if (!pal.gone) ev.push({ t: 'bolted', at: pal.at });
    pal.gone = BOLT;
    return;
  }
  if (pal.gone) {
    if (--pal.gone) return;
    pal.at = nearYou(r);
    ev.push({ t: 'back', at: pal.at });
  } else pal.at = heel(r, pal.at, was);
  handOver(r, ev);
}
