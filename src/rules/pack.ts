// Packing for a raid, from Bend on: one thing in your hand, and a belt with 3 loops for the rest. Rules only. What it all does on a raid is in kitOf() in src/rules/trip.ts.
// To add something that takes a loop: its id in LOOPS, whether you have any in hasLoop(), what it does in kitOf(), and its name, line and picture in src/talks/pack.ts and src/pack.ts.
import { hasBench } from './bench.ts';
import { GADGETS, type Gadget } from './gadgets.ts';
import type { Trip } from './trip.ts';

export type Hand = 'bat' | 'poles';
export type LoopId = 'light' | 'coat' | 'rod' | 'foil' | 'bottles' | Gadget;
export const LOOPS: readonly LoopId[] = ['light', 'coat', 'rod', 'foil', 'bottles', ...GADGETS];
export const MAX_LOOPS = 3;
export type Pick = { hand: Hand; loops: LoopId[] };
/** Your last pick by day and by night. Null: you haven't packed for that yet. */
export type Packs = { day: Pick | null; night: Pick | null };

/** Whether you have any to bring. Everybody has a light, bought or not, as with the bat. */
export const hasLoop = (t: Trip, id: LoopId) => (id === 'light' ? true : id === 'coat' || id === 'rod' || id === 'foil' ? t.gear.includes(id) : id === 'bottles' ? t.bottles > 0 : t.gadgets[id] > 0);
export const handsOf = (t: Trip): Hand[] => (t.gear.includes('poles') ? ['bat', 'poles'] : ['bat']);
export const loopsOf = (t: Trip) => LOOPS.filter((id) => hasLoop(t, id));

/** Everything still comes along, and clanks: Wren makes the belt before your next raid here. */
export const needsBelt = (t: Trip) => hasBench(t) && !t.pack;
/** You pick what comes along. In earlier towns everything does. */
export const packs = (t: Trip) => hasBench(t) && !!t.pack;
const time = (t: Trip) => (t.half % 2 ? 'night' : 'day');
/** You've packed at this time of day before, so you can set out with that again. */
export const hasPick = (t: Trip) => !!t.pack?.[time(t)];

const saved = (t: Trip): Pick => t.pack?.[time(t)] ?? t.pack?.[t.half % 2 ? 'day' : 'night'] ?? { hand: 'bat', loops: [] };
/** What comes along now: your last pick at this time of day, or else at the other, without what you've run out of. */
export function pickOf(t: Trip): Pick {
  const { hand, loops } = saved(t);
  return { hand: handsOf(t).includes(hand) ? hand : 'bat', loops: loops.filter((id) => hasLoop(t, id)) };
}
/** Whether this comes along on the next raid. */
export const brings = (t: Trip, id: LoopId) => !packs(t) || pickOf(t).loops.includes(id);

export const keepPick = (t: Trip, pick: Pick): Packs => ({ day: null, night: null, ...t.pack, [time(t)]: pick });
export const holdThis = (t: Trip, hand: Hand): Packs => keepPick(t, { ...saved(t), hand });
/** On the belt, or off it again. Null if every loop is taken. What you've run out of keeps its loop until you need that for something else. */
export function toggleLoop(t: Trip, id: LoopId): Packs | null {
  const { loops } = saved(t);
  const now = pickOf(t).loops;
  if (now.includes(id)) return keepPick(t, { ...saved(t), loops: loops.filter((o) => o !== id) });
  if (now.length >= MAX_LOOPS) return null;
  const out = loops.filter((o) => !now.includes(o) && o !== id);
  return keepPick(t, { ...saved(t), loops: [...now, id, ...out].slice(0, MAX_LOOPS) });
}

/** Missing from saves before packing: the belt is still to come. */
export function readPacks(raw: unknown): Packs | null {
  if (!raw || typeof raw !== 'object') return null;
  const one = (p: Partial<Pick> | null | undefined): Pick | null =>
    p && typeof p === 'object' && Array.isArray(p.loops) ? { hand: p.hand === 'poles' ? 'poles' : 'bat', loops: [...new Set(p.loops)].filter((id) => LOOPS.includes(id)).slice(0, MAX_LOOPS) } : null;
  const { day, night } = raw as Partial<Packs>;
  return { day: one(day), night: one(night) };
}
