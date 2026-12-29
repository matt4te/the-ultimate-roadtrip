// Moose and Cumin at camp: when they have a scene for you, and how near Moose sits. Rules only, no visuals. The scenes are in src/talks/together.ts.
import { holds } from './calls.ts';
import { fair, isNight, thingAt, type Camp, type Spot } from './camp.ts';
import { joined } from './friends.ts';
import type { Trip } from './trip.ts';

export const SCENE_EVERY = 4; // half-days from one to the next: every other day

/** The place in the list of the scene that's waiting, by day only, or null. `of`: how many there are. */
export function sceneDue(t: Trip, of: number): number | null {
  const last = t.scenes.at(-1);
  const wait = last !== undefined && t.half - last < SCENE_EVERY;
  return !joined(t, 'moose') || !joined(t, 'cumin') || holds(t, 'moose') || isNight(t.half) || wait || t.scenes.length >= of ? null : t.scenes.length;
}
/** You've seen it. */
export const sawScene = (t: Trip): Trip => ({ ...t, scenes: [...t.scenes, t.half] });

/** How near Moose sits to Cumin, from 0 (wherever he likes) to 3 (right beside him). Every other scene, from the next half-day on, and Cumin's story bring him nearer. No line in the game may mention it. */
export const nearness = (t: Trip) => (joined(t, 'moose') && joined(t, 'cumin') ? Math.min(3, Math.ceil(t.scenes.filter((h) => h < t.half).length / 2) + (t.friends.cumin.level > 1 ? 1 : 0)) : 0);

const steps = (a: Spot, b: Spot) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
/** Where Moose sits then: 3, 2 or 1 steps from Cumin, but never farther than he'd be anyway (`usual`), and in nobody's way. */
export function sitBy(c: Camp, you: Spot, dog: Spot, usual: Spot, near: number): Spot {
  const want = Math.min(4 - near, steps(usual, dog));
  const off = (s: Spot) => Math.abs(steps(s, dog) - want) * 10 + (s.y === dog.y ? 0 : 4 + Math.abs(s.y - dog.y)) + steps(s, usual) * 0.1; // side by side if there's room
  const free = c.cells.map((_, i) => ({ x: i % c.w, y: Math.floor(i / c.w) })).filter((s) => steps(s, you) && steps(s, dog) && !thingAt(c, s)).sort((a, b) => off(a) - off(b));
  const taken = (s: Spot) => c.cells.map((t, i) => (i === s.y * c.w + s.x || i === dog.y * c.w + dog.x ? 'stump' : t));
  return free.find((s) => fair({ ...c, cells: taken(s) })) ?? usual;
}
