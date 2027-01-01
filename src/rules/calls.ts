// Dad's radio calls you have to hear, and what waits until you have. The words are in src/talks/dad.ts.
// The radio only goes one way: he can't hear you. He sees where you and Moose are, from the trackers in your luggage and Moose's collar.
import { isNight } from './camp.ts';
import { YOURS } from './cumin.ts';
import { TOWNS } from './journey.ts';
import { movedOn, roadOpen } from './milestones.ts';
import { WON_OVER } from './moose.ts';
import { isQuiet } from './suv.ts';
import { RIDDEN } from './wren.ts';
import type { Site } from './sites.ts';
import type { Trip } from './trip.ts';

/** `hello`: who he is, first of all. `moose`: once Moose is back. `dog`: once Cumin has joined. `wren`: once she has. `fuel`: once the car runs on what the still makes. `canoe`: the end of the story that broke off when the new car died, once the radio is back. And each town has one with its goals, by its place in TOWNS. */
export type CallId = 'hello' | 'moose' | 'dog' | 'wren' | 'fuel' | 'canoe' | `town${number}`;
/** FREE: not heard yet, but nothing waits for it, for trips that were under way before the calls. A call that isn't here holds things back once it's due. */
export type Calls = Partial<Record<CallId, 1 | 2>>;
export const FREE = 1;
export const HEARD = 2;

export const goalsCall = (town: number): CallId => `town${town}`;
export const ALL_CALLS: readonly CallId[] = ['hello', 'canoe', ...TOWNS.map((_, i) => goalsCall(i)), 'moose', 'dog', 'wren', 'fuel'];

function isDue(t: Trip, id: CallId) {
  if (id === 'moose') return t.moose >= WON_OVER;
  if (id === 'dog') return t.cumin >= YOURS;
  if (id === 'wren') return t.wren >= RIDDEN;
  if (id === 'fuel') return t.fueled;
  if (id === 'canoe') return t.panel;
  if (movedOn(t)) return false;
  if (id === 'hello') return t.town === 0;
  // In the first town he gives the goals once you've been on a raid, so he knows you can hear him
  return id === goalsCall(t.town) && (t.town > 0 || t.raids > 0);
}

/** The call on the radio now, if there's one you haven't heard, and it works. */
export const nextCall = (t: Trip): CallId | null => isQuiet(t) ? null : ALL_CALLS.find((id) => isDue(t, id) && t.calls[id] !== HEARD) ?? null;
/** Things wait until you've heard this one. */
export const holds = (t: Trip, id: CallId) => isDue(t, id) && t.calls[id] === undefined;
/** You've been told what the town's goals are. */
export const knowsGoals = (t: Trip) => movedOn(t) || t.calls[goalsCall(t.town)] !== undefined;

/** The camp's road sign waits. Not in the first town once you've been out: its shops are open by then. */
export const signWaits = (t: Trip) => holds(t, 'hello') || (t.town > 0 && holds(t, goalsCall(t.town)));

/** What a place in town waits for: that you go to the gas station first, as Dad asked, or that you listen to the radio. */
export function townWaits(t: Trip, place: Site | 'road' | 'other'): 'gas' | 'radio' | 'moose' | 'dog' | 'wren' | 'fuel' | null {
  if (!knowsGoals(t)) {
    if (t.town === 0 && t.raids === 0) return place === 'gas' ? null : 'gas';
    return place === 'other' ? null : 'radio';
  }
  if (place !== 'road' || !roadOpen(t)) return null;
  return holds(t, 'moose') ? 'moose' : holds(t, 'dog') ? 'dog' : holds(t, 'wren') ? 'wren' : holds(t, 'fuel') ? 'fuel' : null; // or you'd ride off without hearing it
}

/** Listening counts for the rest of the half-day. */
export const tuneIn = (t: Trip): Trip => ({ ...t, tuned: t.half + 1 });
export const hear = (t: Trip, id: CallId): Trip => ({ ...tuneIn(t), calls: { ...t.calls, [id]: HEARD } });
/** What the radio shows: a call, something new to hear by night or by day, or nothing. */
export const onRadio = (t: Trip): 'call' | 'night' | 'day' | null => (isQuiet(t) ? null : nextCall(t) ? 'call' : t.tuned === t.half + 1 ? null : isNight(t.half) ? 'night' : 'day');

/** `t`: the rest of the trip, read already. Without calls it's from before them: the one for the furthest town can be heard, and nothing is held back. */
export function readCalls(raw: unknown, t: Trip): Calls {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    const calls: Calls = { hello: t.reached ? HEARD : FREE };
    for (let i = 0; i <= t.reached; i++) calls[goalsCall(i)] = i < t.reached ? HEARD : FREE;
    if (t.moose >= WON_OVER) calls.moose = HEARD;
    if (t.cumin >= YOURS) calls.dog = FREE;
    if (t.wren >= RIDDEN) calls.wren = FREE;
    return calls;
  }
  const calls: Calls = {};
  for (const id of ALL_CALLS) {
    const c = (raw as Calls)[id];
    if (c === FREE || c === HEARD) calls[id] = c;
  }
  return calls;
}
