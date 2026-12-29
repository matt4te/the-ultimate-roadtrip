// The free scavenging spot in Forks: half a day for one small thing, every time, with no danger. Always worse than a raid.
import { dice } from './dice.ts';
import type { Trip } from './trip.ts';

export type Scrounged = 'scrap' | 'food'; // never bike parts: those take a raid
const FOOD_ODDS = 1 / 3;

/** What you'd find right now. It hangs on the time alone, so trying again after closing the game changes nothing. */
export const underTheSeats = (t: Trip): Scrounged => (dice(t.seed, `scavenge${t.half}`).next() < FOOD_ODDS ? 'food' : 'scrap');

export function scavenge(t: Trip): Trip {
  const found = underTheSeats(t);
  return { ...t, foundFood: t.foundFood || found === 'food', half: t.half + 1, stash: { ...t.stash, [found]: t.stash[found] + 1 } };
}
