// The bike, and the cars after it: what the mechanic in each town does to them, in what order, and what it costs.
import { LIST, RIDDEN } from './wren.ts';
import { isNight } from './camp.ts';
import { builtYou, headStart, HEATER_PUSH, HELMET_PUSH } from './friends.ts';
import { TOWNS } from './journey.ts';
import { STILL_PARTS } from './still.ts';
import { SOLAR_PARTS, SOLAR_SCRAP, SUV_PARTS } from './suv.ts';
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

/** What's added to a car that runs already, in any order. `trip.fitted` lists what you have. The helmet isn't on the car but on Cumin, and works the same. */
export type Fitting = 'heater' | 'rack' | 'seat' | 'sidecar' | 'helmet' | 'solar';
export const FITTINGS: Record<Fitting, { name: string; parts: number; scrap?: number }> = {
  heater: { name: "Moose's heater", parts: 2 },
  rack: { name: 'Roof rack', parts: 3 },
  seat: { name: 'Bed in the back', parts: 4 }, // Cumin's. It doesn't say so, since you can get it before you've met him
  sidecar: { name: 'Sidecar', parts: 3 }, // Wren's tall bike, bolted on
  helmet: { name: "Cumin's helmet", parts: 2 },
  solar: { name: 'Solar sidecar', parts: SOLAR_PARTS, scrap: SOLAR_SCRAP }, // the panel from Burns' solar farm, on the sidecar. Then the SUV runs
};
/** Which the mechanic in each town does (from Portland on that's Wren, at camp), in the order of TOWNS. */
const FITS: readonly (readonly Fitting[])[] = [[], [], ['heater', 'rack', 'seat'], ['sidecar', 'helmet', 'rack'], ['helmet', 'rack'], ['solar', 'helmet', 'rack'], ['helmet', 'rack']];

/** Each is also the name of its count in the trip. */
export type Vehicle = 'bike' | 'car';
export const JOBS: Record<Vehicle, readonly { name: string; parts: number }[]> = { bike: REPAIRS, car: CAR_JOBS };

// All of these are about the vehicle being worked on in the town you're in
export const vehicleOf = (t: Trip): Vehicle => TOWNS[t.town].vehicle;
export const jobsOf = (t: Trip) => JOBS[vehicleOf(t)];
export const jobsDone = (t: Trip) => t[vehicleOf(t)];
export const nextRepair = (t: Trip) => jobsOf(t).at(jobsDone(t)) ?? null;
/** The solar sidecar isn't among them until the panel is home: before that it would give away what's wrong with the car. */
export const fittingsOf = (t: Trip) => (FITS[t.town] ?? []).filter((id) => id !== 'solar' || t.panel);
/** The parts it takes to finish it from here, with everything that can be added to it, even later on. In Wren's town, her tall bike counts too: LIST on each of two visits. In Bend, the still, and in Burns, the SUV, and once that won't start, the solar sidecar. */
export const partsToGo = (t: Trip) => (TOWNS[t.town].goals.includes('mechanic') ? LIST * (Math.max(0, RIDDEN - Math.max(1, t.wren)) - (t.handed ? 1 : 0)) : 0) + (TOWNS[t.town].goals.includes('fuel') && !t.still ? STILL_PARTS : 0) + (TOWNS[t.town].goals.includes('newcar') && !t.suv ? SUV_PARTS : 0) + (TOWNS[t.town].goals.includes('power') && t.dead && !t.panel ? SOLAR_PARTS : 0) + [...jobsOf(t).slice(jobsDone(t)), ...fittingsOf(t).filter((id) => !t.fitted.includes(id)).map((id) => FITTINGS[id])].reduce((sum, r) => sum + r.parts, 0);
export const mechanicIn = (half: number) => !isNight(half);
/** Somebody can add things to the car now: a garage by day, or Wren, day and night, once she's at your camp. */
export const fitterIn = (t: Trip) => t.wren >= RIDDEN || (!TOWNS[t.town].goals.includes('mechanic') && mechanicIn(t.half));
/** Cumin has his helmet, and wears it wherever he's drawn. */
export const helmetOn = (t: Trip | null) => !!t?.fitted.includes('helmet');

/** Where a repair stands: done, ready to buy, short of parts, or waiting for the ones before it. */
export const repairState = (t: Trip, i: number) => (i < jobsDone(t) ? 'done' : i > jobsDone(t) ? 'later' : t.stash.parts < jobsOf(t)[i].parts ? 'short' : 'ready');

/** Does the next repair, or null if the garage is shut, you're short of parts, or there's nothing left to fix. */
export function repair(t: Trip): Trip | null {
  const next = nextRepair(t);
  if (!next || !mechanicIn(t.half) || t.stash.parts < next.parts) return null;
  return { ...t, [vehicleOf(t)]: jobsDone(t) + 1, stash: { ...t.stash, parts: t.stash.parts - next.parts } };
}

export const fittingState = (t: Trip, id: Fitting) => (t.fitted.includes(id) ? 'done' : t.stash.parts < FITTINGS[id].parts || t.stash.scrap < (FITTINGS[id].scrap ?? 0) ? 'short' : 'ready');

/** Adds it to the car, or null if you can't right now. The heater brings you closer to Moose, and the helmet to Cumin. At camp it's Wren who does it, so that brings you closer to her. */
export function fit(t: Trip, id: Fitting): Trip | null {
  if (!fittingsOf(t).includes(id) || (id === 'solar' && !t.fitted.includes('sidecar')) || !fitterIn(t) || nextRepair(t) || fittingState(t, id) !== 'ready') return null;
  const done: Trip = { ...t, fitted: [...t.fitted, id], stash: { ...t.stash, parts: t.stash.parts - FITTINGS[id].parts, scrap: t.stash.scrap - (FITTINGS[id].scrap ?? 0) } };
  const got = t.place === 'camp' ? builtYou(done) : done; // a garage in town is somebody else's work
  return id === 'heater' ? headStart(got, 'moose', HEATER_PUSH) : id === 'helmet' ? headStart(got, 'cumin', HELMET_PUSH) : got;
}
