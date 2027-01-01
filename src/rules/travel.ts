// Riding from one town to the next.
import { isNight } from './camp.ts';
import { placeAfter, TOWNS } from './journey.ts';
import { roadOpen } from './milestones.ts';
import { SWAP_SCRAP } from './shop.ts';
import { campOf, type Trip } from './trip.ts';

/** Always forward is the rule. But a town without raids yet has no parts to find, so you can go back to the one before until it has some. */
export const canRideBack = (t: Trip) => t.town > 0 && !TOWNS[t.town].raids.length;
/** It's next, but it isn't finished, or isn't more than a place on the map yet. Whoever is in a closed town already is on a practice link, and can go on to the next closed one. */
export const waitsForTown = (t: Trip, to: number) => to === t.town + 1 && !!placeAfter(t.town) && (!TOWNS[to] || (!!TOWNS[to].closed && !TOWNS[t.town].closed));
/** `early`: even to a town that's closed, and out of one that can't be finished yet, for practice links. */
export const canRide = (t: Trip, to: number, early = false) => !t.raid && !!TOWNS[to] && (early || !waitsForTown(t, to)) && ((to === t.town + 1 && (early || roadOpen(t))) || (to === t.town - 1 && canRideBack(t)));

export const RACK_HOLDS = 3;
/** The parts that stay parts when you move on: only what fits on the roof rack. */
export const partsKept = (t: Trip) => (t.fitted.includes('rack') ? Math.min(RACK_HOLDS, t.stash.parts) : 0);
/** What the rest fetch: they don't fit the next vehicle, and piling them up would build it on the first day. */
export const partsFetch = (t: Trip) => (t.stash.parts - partsKept(t)) * SWAP_SCRAP;

/** Half a day later, at the next town's camp, or null if you can't go there. Everything else comes along. */
export function ride(t: Trip, to: number, early = false): Trip | null {
  if (!canRide(t, to, early)) return null;
  const there: Trip = { ...t, town: to, place: 'camp', half: t.half + 1 };
  there.at = campOf(there).start;
  if (to > t.town) there.stash = { ...t.stash, parts: partsKept(t), scrap: t.stash.scrap + partsFetch(t) };
  if (to > t.reached) Object.assign(there, { reached: to, packed: false, opened: false, stops: [...t.stops, { half: t.half, raids: t.raids }] });
  return there;
}

/** You haven't been through a whole night here yet: from the half-day you got here until the first morning. Only about the furthest town. Nothing is saved for it: the last stop says when you left the town before. Without its number, as on a practice link, you got here on the first day. */
export function firstNight(t: Pick<Trip, 'half' | 'stops' | 'town' | 'reached'>) {
  if (t.town < t.reached) return false;
  const left = t.stops.at(-1);
  const came = left ? left.half + 1 : 0;
  return t.half <= came + (isNight(came) ? 0 : 1);
}
/** The first morning here. */
export const firstMorning = (t: Parameters<typeof firstNight>[0]) => t.town === t.reached && !isNight(t.half) && !firstNight(t) && firstNight({ ...t, half: t.half - 1 });
