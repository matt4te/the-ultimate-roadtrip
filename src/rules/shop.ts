// The shop in Forks: what's for sale, what it costs in scrap, and swapping bike parts for scrap.
import { isNight } from './camp.ts';
import { MAX_SPARE, type Trip } from './trip.ts';

export type Ware = 'food' | 'bottle' | 'bat' | 'bag' | 'swap';
/** `night`: only sold after dark. Those are upgrades, and last. The swap is paid with a bike part, and gives scrap. */
export const WARES: { id: Ware; scrap: number; night?: true }[] = [
  { id: 'food', scrap: 1 },
  { id: 'bottle', scrap: 1 },
  { id: 'bat', scrap: 5, night: true },
  { id: 'bag', scrap: 6, night: true },
  { id: 'swap', scrap: 0 },
];
export const SWAP_SCRAP = 2; // for one bike part
const ware = (id: Ware) => WARES.find((w) => w.id === id)!;

/** Where a thing stands: yours already, not out until dark, all you can carry, too dear, or ready to buy. */
export function wareState(t: Trip, id: Ware): 'owned' | 'dark' | 'full' | 'short' | 'ready' {
  const w = ware(id);
  if ((id === 'bat' || id === 'bag') && t.gear.includes(id)) return 'owned';
  if (w.night && !isNight(t.half)) return 'dark';
  if (id === 'bottle' && t.bottles >= MAX_SPARE) return 'full';
  return t.stash.scrap < w.scrap || (id === 'swap' && !t.stash.parts) ? 'short' : 'ready';
}

/** Buys one, or null if you can't right now. */
export function buy(t: Trip, id: Ware): Trip | null {
  if (wareState(t, id) !== 'ready') return null;
  const stash = { ...t.stash, scrap: t.stash.scrap - ware(id).scrap };
  if (id === 'food') stash.food++;
  else if (id === 'bottle') return { ...t, stash, bottles: t.bottles + 1 };
  else if (id === 'swap') {
    stash.parts--;
    stash.scrap += SWAP_SCRAP;
  } else return { ...t, stash, gear: [...t.gear, id] };
  return { ...t, stash, foundFood: t.foundFood || id === 'food' };
}
