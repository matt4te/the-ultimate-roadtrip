// The bike, and the mechanic in Forks who fixes it: which repairs, in what order, and what they cost.
import { isNight } from './camp.ts';
import type { Trip } from './trip.ts';

/** In the order they're done. `trip.bike` counts how many are. Costs are bike parts only: scrap is for the shop. */
export const REPAIRS = [
  { name: 'Front wheel', parts: 1 },
  { name: 'Chain and brakes', parts: 1 },
  { name: 'Rack and basket', parts: 2 },
] as const;

export const nextRepair = (t: Trip) => REPAIRS.at(t.bike) ?? null;
/** The parts it takes to finish the bike from here. */
export const partsToGo = (t: Trip) => REPAIRS.slice(t.bike).reduce((sum, r) => sum + r.parts, 0);
export const mechanicIn = (half: number) => !isNight(half);

/** Where a repair stands: done, ready to buy, short of parts, or waiting for the ones before it. */
export const repairState = (t: Trip, i: number) => (i < t.bike ? 'done' : i > t.bike ? 'later' : t.stash.parts < REPAIRS[i].parts ? 'short' : 'ready');

/** Does the next repair, or null if he's shut, you're short of parts, or there's nothing left to fix. */
export function repair(t: Trip): Trip | null {
  const next = nextRepair(t);
  if (!next || !mechanicIn(t.half) || t.stash.parts < next.parts) return null;
  return { ...t, bike: t.bike + 1, stash: { ...t.stash, parts: t.stash.parts - next.parts } };
}
