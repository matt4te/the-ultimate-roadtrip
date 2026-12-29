// The fishing rod, from Astoria's shop: a few times a raid it hooks one thing from a few steps away, without a sound. Rules only, no visuals.
import type { Spot } from './camp.ts';
import { clearLine, idx, search, searchable, steps, tileAt, type Event, type Raid } from './raid.ts';

export const CASTS = 3; // a raid
export const REACH = 3; // steps

/** Whether there could be something to hook here: anywhere you could search, and the boat adrift, which you can't get at even from beside it. */
export const canCast = (r: Raid, s: Spot) => {
  const t = tileAt(r, s);
  const far = steps(r.at, s);
  return r.casts > 0 && !r.over && !r.bare.includes(idx(s)) && (t === 'A' ? far >= 1 : searchable(t) && far >= 2) && far <= REACH && clearLine(r, r.at, s);
};

/** Reels in the first thing from there, as if you'd searched it. With nothing in it, or no room for it, that takes no turn and no cast, as searching doesn't. */
export function cast(r: Raid, s: Spot, ev: Event[]) {
  if (!canCast(r, s)) return false;
  if (!search(r, idx(s), ev)) return false;
  r.casts--;
  ev.unshift({ t: 'hooked', at: s });
  return true;
}
