// Cumin the dog, once he's yours and comes along on a raid. By day he charges down a straight line and knocks zombies flat. By night he whines when one is near,
// and only charges for a snack. How he's won over is in src/rules/cumin.ts. Rules only, no visuals.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { dancing } from './dance.ts';
import { bowlOver, figureAt, standing } from './figures.ts';
import { HEAR_BARK, lionAt, rollOff } from './lions.ts';
import { heel, nearYou } from './pal.ts';
import { spring, trapAt } from './traps.ts';
import { flatten, noise, open, same, steps, takeOut, tileAt, wayTo, type Event, type Raid } from './raid.ts';

export const CHARGES = { day: 2, night: 1 }; // a raid
export const FLAT = 5; // turns a zombie stays down
export const UNEASY = 5; // by night, he whines when one is this close, walls or not
export const AFRAID = 3; // and shakes at this
const BOUND = 4; // tiles a turn, on his way back to you

/** He's in nobody's way: zombies take no notice of him, and nothing hurts him. */
export type Hound = {
  at: Spot;
  runs: number; // charges left
  out: boolean; // on his way back from one
  nerves: 0 | 1 | 2; // by night: none, a zombie within UNEASY, one within AFRAID
};

/** He's at your side, not on his way back. */
export const houndHere = (r: Raid) => !!r.hound && !r.hound.out;

export function addHound(r: Raid) {
  if (r.withCumin) r.hound = { at: nearYou(r), runs: CHARGES[r.night ? 'night' : 'day'], out: false, nerves: 0 };
}

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });

/** Where he'd run: straight on from you, until something solid. Whoever stands there is no obstacle. */
export function lane(r: Raid, d: Dir) {
  const all: Spot[] = [];
  for (let s = go(r.at, d); open(tileAt(r, s)) && !['c', 'H'].includes(tileAt(r, s)); s = go(s, d)) all.push(s);
  return all;
}
const someone = (r: Raid, s: Spot) => r.zombies.some((z) => same(z.at, s)) || standing(r, s);
/** Whether there's any point: room to run, or somebody to run into. */
export const canRun = (r: Raid, d: Dir) => {
  const way = lane(r, d);
  return way.length > 1 || way.some((s) => someone(r, s) || trapAt(r, s));
};
/** Whether he's here, has one left, and by night has a snack to be brave on. */
export const canCharge = (r: Raid) => houndHere(r) && !r.over && r.hound!.runs > 0 && (!r.night || r.bag.includes('food'));

export function charge(r: Raid, d: Dir, ev: Event[]) {
  if (!canCharge(r) || !canRun(r, d)) return false;
  const hound = r.hound!;
  if (r.night) takeOut(r, 'food');
  hound.runs--;
  hound.out = true;
  const way = lane(r, d);
  ev.push({ t: 'charge', at: r.at, way });
  noise(r, r.at, HEAR_BARK, 'charge', ev); // first, so that whoever he's about to flatten has no time to follow it
  const sides = DIRS.filter((o) => !STEP[o].x === !!STEP[d].x);
  for (const s of way) {
    const lion = lionAt(r, s);
    if (lion) rollOff(r, lion, sides.map((o) => go(s, o)), way, ev);
    if (figureAt(r, s)) bowlOver(r, s, ev);
    const trap = trapAt(r, s);
    if (trap) spring(r, trap, 'cumin', ev); // every one of them. He thinks they're toys
    const z = r.zombies.find((z) => same(z.at, s));
    if (!z) continue;
    flatten(z, FLAT);
    delete z.held;
    ev.push({ t: 'flattened', id: z.id, at: s });
    // Off to one side if there's room, so the way is clear
    const free = sides.map((o) => go(s, o)).find((n) => open(tileAt(r, n)) && !['c', 'H'].includes(tileAt(r, n)) && !someone(r, n) && !trapAt(r, n));
    if (free) z.at = free;
  }
  hound.at = way.filter((s) => !someone(r, s)).pop() ?? r.at;
  return true;
}

/** How scared he is: he hears the ones that are up and about, through any wall. Those who dance are his friends. */
function nervesNow(r: Raid): Hound['nerves'] {
  if (!r.night || !houndHere(r)) return 0;
  const near = Math.min(...r.zombies.filter((z) => z.mood !== 'asleep' && !z.flat && !dancing(r, z)).map((z) => steps(z.at, r.at)));
  return near <= AFRAID ? 2 : near <= UNEASY ? 1 : 0;
}

/** His part of a turn, after everyone else's. `was`: where you stood before it. */
export function houndTurn(r: Raid, was: Spot, ev: Event[]) {
  const { hound } = r;
  if (!hound) return;
  if (hound.out) {
    if (ev.some((e) => e.t === 'charge')) return void (hound.nerves = 0);
    for (let i = 0; i < BOUND && steps(hound.at, r.at) > 1; i++) {
      const d = wayTo(r, hound.at, r.at);
      if (!d) break;
      hound.at = go(hound.at, d);
    }
    if (steps(hound.at, r.at) <= 1 || !wayTo(r, hound.at, r.at)) hound.out = false;
  }
  if (!hound.out) hound.at = heel(r, hound.at, was);
  const nerves = nervesNow(r);
  if (nerves && nerves > hound.nerves) ev.push({ t: 'nervous', at: hound.at, n: nerves });
  else if (!nerves && hound.nerves && !hound.out) ev.push({ t: 'eased', at: hound.at });
  hound.nerves = nerves;
}
