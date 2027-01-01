// The still: food into fuel. Wren builds it at camp from Bend's copper kettle, and from then on it comes along on its trailer, behind the car. Rules only, no visuals.
// The words and the panel are in src/still.ts and src/talks/still.ts, and how it looks is in src/still-art.ts.
import { hasBench } from './bench.ts';
import { builtYou } from './friends.ts';
import type { Trip } from './trip.ts';

export const STILL_PARTS = 3;
export const FIRST_FOOD = 6; // the first brew fills the car, for good
export const BREW_FOOD = 2; // and every one after it
export const BREW_JARS = 2; // makes this many jars, for the workbench
export const MAX_JARS = 4;

/** What stands behind the car. `kettle`: she hasn't built it yet. `idle`: with nothing in it. `ready`: it's done, and waits for you to come and see. */
export type StillState = 'kettle' | 'idle' | 'brewing' | 'ready';
export const stillState = (t: Trip): StillState | null => (!t.still ? (t.kettle ? 'kettle' : null) : t.brewing === null ? 'idle' : t.half > t.brewing ? 'ready' : 'brewing');

/** What the car pulls wherever it goes, or null before she has built it: a kettle on its own stays at camp, and says nothing about what it's for.
 *  Once the car runs there's always a fire under it. `full`: the jar, as at camp. */
export const towed = (t: Trip) => (t.still ? { fire: t.fueled || stillState(t) === 'brewing', full: { kettle: 0, idle: 0, brewing: 0.35, ready: 0.9 }[stillState(t)!] } : null);

export const canBuildStill = (t: Trip) => stillState(t) === 'kettle' && hasBench(t) && t.stash.parts >= STILL_PARTS;
/** It brings you closer to Wren, like everything she builds. */
export const buildStill = (t: Trip): Trip | null => (canBuildStill(t) ? { ...builtYou(t), still: true, stash: { ...t.stash, parts: t.stash.parts - STILL_PARTS } } : null);

export const brewFood = (t: Trip) => (t.fueled ? BREW_FOOD : FIRST_FOOD);
/** No room for what it would make. */
export const shelfFull = (t: Trip) => t.fueled && t.jars + BREW_JARS > MAX_JARS;
export const canBrew = (t: Trip) => stillState(t) === 'idle' && !shelfFull(t) && t.stash.food >= brewFood(t);
/** It takes until the next half-day, whatever you do meanwhile. */
export const brew = (t: Trip): Trip | null => (canBrew(t) ? { ...t, brewing: t.half, stash: { ...t.stash, food: t.stash.food - brewFood(t) } } : null);

/** What's ready goes into the car the first time, and into jars after that. */
export function pour(t: Trip): Trip | null {
  if (stillState(t) !== 'ready') return null;
  return t.fueled ? { ...t, brewing: null, jars: Math.min(t.jars + BREW_JARS, MAX_JARS) } : { ...t, brewing: null, fueled: true };
}
