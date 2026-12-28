// What Forks asks of you before the road out opens: a cat, a bike and supplies. In any order, and each is done for good.
import { REPAIRS } from './bike.ts';
import { WON_OVER } from './moose.ts';
import type { Trip } from './trip.ts';

/** What the road takes. It's spent when you pack it. */
export const SUPPLIES = { food: 8, scrap: 4 } as const;

export type Goal = 'moose' | 'bike' | 'supplies';
/** In the order they're listed. `n` of `of`: how far along each one is. */
export function milestones(t: Trip): { id: Goal; n: number; of: number; done: boolean }[] {
  const goal = (id: Goal, n: number, of: number) => ({ id, n, of, done: n >= of });
  return [goal('moose', t.moose, WON_OVER), goal('bike', t.bike, REPAIRS.length), goal('supplies', t.packed ? 1 : 0, 1)];
}
export const goalsDone = (t: Trip) => milestones(t).filter((m) => m.done).length;
export const roadOpen = (t: Trip) => milestones(t).every((m) => m.done);

export const canPack = (t: Trip) => !t.packed && t.stash.food >= SUPPLIES.food && t.stash.scrap >= SUPPLIES.scrap;
/** Packs the supplies, or null if you're short of something or it's done already. */
export function pack(t: Trip): Trip | null {
  if (!canPack(t)) return null;
  return { ...t, packed: true, stash: { ...t.stash, food: t.stash.food - SUPPLIES.food, scrap: t.stash.scrap - SUPPLIES.scrap } };
}
