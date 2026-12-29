// The bike, and the cars after it: what the mechanic in each town does to them, in what order, and what it costs.
import { isNight } from './camp.ts';
import { TOWNS } from './journey.ts';
import type { Trip } from './trip.ts';

/** In the order they're done. `trip.bike` counts how many are. Costs are parts only: scrap is for the shop. */
export const REPAIRS = [
  { name: 'Front wheel', parts: 1 },
  { name: 'Chain and brakes', parts: 1 },
  { name: 'Rack and basket', parts: 2 },
] as const;
/** The rusty hatchback, in Aberdeen. `trip.car` counts these. */
export const CAR_JOBS = [
  { name: 'Four tires', parts: 2 },
  { name: 'Battery', parts: 1 },
  { name: 'Engine', parts: 3 },
  { name: 'Doors and seats', parts: 2 },
] as const;

/** Each is also the name of its count in the trip. */
export type Vehicle = 'bike' | 'car';
export const JOBS: Record<Vehicle, readonly { name: string; parts: number }[]> = { bike: REPAIRS, car: CAR_JOBS };

// All of these are about the vehicle being worked on in the town you're in
export const vehicleOf = (t: Trip): Vehicle => TOWNS[t.town].vehicle;
export const jobsOf = (t: Trip) => JOBS[vehicleOf(t)];
export const jobsDone = (t: Trip) => t[vehicleOf(t)];
export const nextRepair = (t: Trip) => jobsOf(t).at(jobsDone(t)) ?? null;
/** The parts it takes to finish it from here. */
export const partsToGo = (t: Trip) => jobsOf(t).slice(jobsDone(t)).reduce((sum, r) => sum + r.parts, 0);
export const mechanicIn = (half: number) => !isNight(half);

/** Where a repair stands: done, ready to buy, short of parts, or waiting for the ones before it. */
export const repairState = (t: Trip, i: number) => (i < jobsDone(t) ? 'done' : i > jobsDone(t) ? 'later' : t.stash.parts < jobsOf(t)[i].parts ? 'short' : 'ready');

/** Does the next repair, or null if the garage is shut, you're short of parts, or there's nothing left to fix. */
export function repair(t: Trip): Trip | null {
  const next = nextRepair(t);
  if (!next || !mechanicIn(t.half) || t.stash.parts < next.parts) return null;
  return { ...t, [vehicleOf(t)]: jobsDone(t) + 1, stash: { ...t.stash, parts: t.stash.parts - next.parts } };
}
