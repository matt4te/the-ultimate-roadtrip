// What gadgets do on a raid. Each takes a turn, and is gone. Four are used right where you stand. The bottle rocket goes to a tile, the toy car drives off one way, and the bear bell goes on a zombie.
// How Wren makes them is in src/rules/bench.ts, and the bell is from Bend's shop. Rules only, no visuals.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { dazeFigure, standing } from './figures.ts';
import { foamy, squirt } from './foam.ts';
import { FLAT } from './hound.ts';
import { flatten, heading, hideout, hiding, idx, noise, open, pouring, same, tileAt, type Event, type Raid, type Zombie } from './raid.ts';

/** Used where you stand. */
export type Placed = 'alarm' | 'marbles' | 'soup' | 'foam';
/** You say where first. `toy` is the toy car: `car` is the real one, in the save and on practice links. */
export type Aimed = 'rocket' | 'toy' | 'bell';
export type Gadget = Placed | Aimed;
export const GADGETS: readonly Gadget[] = ['alarm', 'marbles', 'soup', 'foam', 'rocket', 'toy', 'bell'];
/** How using one is written down in a raid's list of acts. The others are `b75`, a rocket to tile 75, `vN`, the toy car going up, and `jN`, the bell on the zombie above you. */
export const USE = { alarm: 'ga', marbles: 'gm', soup: 'gs', foam: 'gf' } as const satisfies Record<Placed, string>;
export const isAimed = (id: Gadget): id is Aimed => !(id in USE);

export const TICKS = 3; // turns before an alarm clock rings
export const RINGS = 6; // turns it rings for
export const HEAR_ALARM = 9; // steps, as far as a bottle
export const HEAR_BANG = 12; // steps, the bottle rocket
export const HEAR_TOY = 6; // steps, from wherever the toy car is by then
export const BUZZ = 3; // turns it goes on for, once something has stopped it
export const HEAR_JINGLE = 6; // steps, from whoever wears the bell
export const JINGLES = 12; // turns it rings for

/** `left`: turns until it rings. `rings`: turns it still will. */
export type Clock = { at: Spot; left: number; rings: number };
/** The toy car. `left`: turns it still buzzes for, once it can't go on. */
export type Toy = { at: Spot; way: Dir; left: number };

export const noGadgets = (): Record<Gadget, number> => ({ alarm: 0, marbles: 0, soup: 0, foam: 0, rocket: 0, toy: 0, bell: 0 });
export const clockAt = (r: Pick<Raid, 'clocks'>, s: Spot) => r.clocks.find((c) => same(c.at, s));

/** Why you can't use one right now: none left, not hurt, no place for it here, or nobody to clip it on. Null if you can. */
export function cantUse(r: Raid, id: Gadget): 'none' | 'well' | 'here' | 'nobody' | null {
  if (r.over || !r.gadgets[id]) return 'none';
  if (id === 'rocket') return hiding(r) ? 'here' : null;
  if (id === 'toy') return hiding(r) || !DIRS.some((d) => canDrive(r, d)) ? 'here' : null;
  if (id === 'bell') return hiding(r) ? 'here' : DIRS.some((d) => clipOn(r, d)) ? null : 'nobody';
  if (id === 'soup') return r.hp >= r.hearts ? 'well' : null;
  if (id === 'foam') return hiding(r) || foamy(r, r.at) ? 'here' : null;
  return hiding(r) || !open(tileAt(r, r.at)) || clockAt(r, r.at) || r.marbles.includes(idx(r.at)) ? 'here' : null;
}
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
  } else {
    r.clocks.push({ at: r.at, left: TICKS + 1, rings: RINGS }); // this turn counts too
    ev.push({ t: 'wound', at: r.at });
  }
  return true;
}

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });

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
