// What Wren's gadgets do on a raid. Each is used right where you stand, takes a turn, and is gone. How they're made is in src/rules/bench.ts. Rules only, no visuals.
import type { Spot } from './camp.ts';
import { foamy, squirt } from './foam.ts';
import { FLAT } from './hound.ts';
import { flatten, hiding, idx, noise, open, same, tileAt, type Event, type Raid, type Zombie } from './raid.ts';

export type Gadget = 'alarm' | 'marbles' | 'soup' | 'foam';
export const GADGETS: readonly Gadget[] = ['alarm', 'marbles', 'soup', 'foam'];
/** How using one is written down in a raid's list of acts. */
export const USE = { alarm: 'ga', marbles: 'gm', soup: 'gs', foam: 'gf' } as const satisfies Record<Gadget, string>;

export const TICKS = 3; // turns before an alarm clock rings
export const RINGS = 6; // turns it rings for
export const HEAR_ALARM = 9; // steps, as far as a bottle

/** `left`: turns until it rings. `rings`: turns it still will. */
export type Clock = { at: Spot; left: number; rings: number };

export const noGadgets = (): Record<Gadget, number> => ({ alarm: 0, marbles: 0, soup: 0, foam: 0 });
export const clockAt = (r: Pick<Raid, 'clocks'>, s: Spot) => r.clocks.find((c) => same(c.at, s));

/** Why you can't use one right now: none left, not hurt, or no place for it here. Null if you can. */
export function cantUse(r: Raid, id: Gadget): 'none' | 'well' | 'here' | null {
  if (r.over || !r.gadgets[id]) return 'none';
  if (id === 'soup') return r.hp >= r.hearts ? 'well' : null;
  if (id === 'foam') return hiding(r) || foamy(r, r.at) ? 'here' : null;
  return hiding(r) || !open(tileAt(r, r.at)) || clockAt(r, r.at) || r.marbles.includes(idx(r.at)) ? 'here' : null;
}
/** Uses it, and says whether that took a turn. */
export function use(r: Raid, id: Gadget, ev: Event[]) {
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
