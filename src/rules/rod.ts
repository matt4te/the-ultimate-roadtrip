// The fishing rod, from Astoria's shop: a few times a raid it hooks one thing from a few steps away, or all that's in a vending machine or on a high shelf, without a sound. Rules only, no visuals.
import type { Spot } from './camp.ts';
import { behindGlass, clearLine, emptyOut, idx, search, searchable, steps, tileAt, upHigh, type Event, type Raid } from './raid.ts';

export const CASTS = 3; // a raid
export const REACH = 3; // steps

/** Whether there could be something to hook here: anywhere you could search, and the boat adrift, a high shelf and the vending machine, even from beside them: the first two are out of your reach, and the other costs a heart by hand. Not the workshop's lockers, which have doors, nor the brewery's kettle, which is as big as a bathtub. */
export const canCast = (r: Raid, s: Spot) => {
  const t = tileAt(r, s);
  const far = steps(r.at, s);
  return r.casts > 0 && !r.over && !r.bare.includes(idx(s)) && (t === 'A' || behindGlass(r, s) || upHigh(r, s) ? far >= 1 : searchable(t) && t !== 'P' && t !== 'k' && t !== 'd' && t !== 'q' && far >= 2) && far <= REACH && clearLine(r, r.at, s);
};

/** Reels in the first thing from there, as if you'd searched it. With nothing in it, or no room for it, that takes no turn and no cast, as searching doesn't. Out of the vending machine, or off a high shelf, comes all of it, for no heart, even on your last one. */
export function cast(r: Raid, s: Spot, ev: Event[]) {
  if (!canCast(r, s)) return false;
  const pair = behindGlass(r, s) ?? upHigh(r, s);
  if (pair) {
    if (!emptyOut(r, s, pair, ev)) return false;
    ev.push({ t: 'pulled', what: pair[0], n: pair.length, at: s });
  } else if (!search(r, idx(s), ev)) return false;
  r.casts--;
  ev.unshift({ t: 'hooked', at: s });
  return true;
}
