// The postcards: one for each town you've finished and ridden on from. Rules only, no visuals. What Moose says on them is in src/talks/postcards.ts, and their pictures are in src/postcard-art.ts.
import { dayNumber } from './camp.ts';
import type { Trip } from './trip.ts';

/** How far the trip was when you rode on from a town: the half-day, and the raids so far. */
export type Stop = { half: number; raids: number };
/** `town`: by its place in TOWNS. `days` and `raids` are what you spent there, and null when the trip doesn't know. */
export type Postcard = { town: number; days: number | null; raids: number | null };

/** The one for a town you've ridden on from. */
export function postcard(t: Pick<Trip, 'stops'>, town: number): Postcard {
  const end = t.stops[town];
  const before = town ? t.stops[town - 1] : null;
  if (!end || (town && !before)) return { town, days: null, raids: null };
  const came = before ? before.half + 1 : 0; // the ride took half a day
  return { town, days: dayNumber(end.half) - dayNumber(came) + 1, raids: end.raids - (before?.raids ?? 0) };
}
/** All you have, in the order of the journey. */
export const postcards = (t: Pick<Trip, 'stops'>): Postcard[] => t.stops.map((_, town) => postcard(t, town));

/** One for each town before the furthest. Null where nothing was kept, as in every trip from before the postcards, or where it can't be right: a card never shows a made-up number. */
export function readStops(raw: unknown, { reached, half, raids }: Pick<Trip, 'reached' | 'half' | 'raids'>): (Stop | null)[] {
  let last: Stop = { half: 0, raids: 0 };
  return Array.from({ length: reached }, (_, i) => {
    const s = (Array.isArray(raw) ? raw[i] : null) as Partial<Stop> | null | undefined;
    if (!s || !Number.isInteger(s.half) || !Number.isInteger(s.raids)) return null;
    const stop: Stop = { half: s.half!, raids: s.raids! };
    if (stop.half < last.half || stop.raids < last.raids || stop.half > half || stop.raids > raids) return null;
    return (last = stop);
  });
}
