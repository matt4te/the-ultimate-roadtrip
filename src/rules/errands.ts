// Wren's own scenes with Cumin and Moose at camp: when one waits, and where everybody stands for it. Rules only, no visuals. The scenes are in src/talks/errands.ts.
// They're like Moose and Cumin's (together.ts), with a count of their own (`trip.errands`).
import { isNight, thingAt, type Camp, type Spot } from './camp.ts';
import { joined } from './friends.ts';
import { holds } from './calls.ts';
import { SCENE_EVERY, sceneDue } from './together.ts';
import type { Trip } from './trip.ts';

/** How close you have to be to Wren for each, in order. */
export const ERRAND_LEVELS: readonly number[] = [2, 3];

/** The place in the list of the scene that's waiting, by day only, or null. Moose and Cumin's own go first (`scenes`: how many there are of those), and never on the same day. */
export function errandDue(t: Trip, scenes: number): number | null {
  const n = t.errands.length;
  const last = t.errands.at(-1);
  if (n >= ERRAND_LEVELS.length || isNight(t.half) || !joined(t, 'moose') || !joined(t, 'cumin') || !joined(t, 'wren') || !t.grade || holds(t, 'moose')) return null;
  if (t.friends.wren.level < ERRAND_LEVELS[n] || (last !== undefined && t.half - last < SCENE_EVERY)) return null;
  return sceneDue(t, scenes) !== null || t.scenes.at(-1) === t.half ? null : n;
}
/** You've seen it. */
export const ranErrand = (t: Trip): Trip => ({ ...t, errands: [...t.errands, t.half] });

/** Two free tiles by Wren, side by side: `front` for whoever brings her something, and `back`, one farther off, for when he brings somebody. Only for as long as the scene plays. `taken`: where everybody and everything else is. */
export function byWren(c: Camp, wren: Spot, taken: readonly Spot[]): { front: Spot; back: Spot } {
  const free = c.cells.map((_, i) => ({ x: i % c.w, y: Math.floor(i / c.w) })).filter((s) => !thingAt(c, s) && ![wren, ...taken].some((o) => o.x === s.x && o.y === s.y));
  const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.2);
  const pairs = free.flatMap((front) => free.filter((s) => Math.abs(s.x - front.x) + Math.abs(s.y - front.y) === 1).map((back) => ({ front, back })));
  const off = ({ front, back }: { front: Spot; back: Spot }) => far(front, wren) * 4 + (front.y < wren.y ? 1 : 0) + far(back, front) - far(back, wren) * 0.5;
  return pairs.sort((a, b) => off(a) - off(b))[0] ?? { front: wren, back: wren };
}
