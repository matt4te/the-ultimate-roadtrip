// The SUV in Burns: the key out of the coat check, what Wren builds with it, and that it won't start. Rules only, no visuals.
// How it looks is in src/suv-art.ts, the words are in src/talks/suv.ts, and the panels and the scene in src/suv.ts.
// Four steps, each kept for good: `carkey`, `suv`, `dead` and `gate` in the trip. That it won't start is a surprise until `dead`: nothing before it may hint at that.
import { builtYou } from './friends.ts';
import { TOWNS } from './journey.ts';
import type { Site } from './sites.ts';
import type { Trip } from './trip.ts';
import { RIDDEN } from './wren.ts';

/** On top of the key. The rest comes out of the hatchback. As many as there are in the coat check, beside the key. */
export const SUV_PARTS = 2;

/** You're where it stands under its sheet, and she hasn't built it yet. */
const waits = (t: Trip) => TOWNS[t.town].goals.includes('newcar') && !t.suv;
/** The key is home, and that's all she needs to hear. */
export const keyHome = (t: Trip) => waits(t) && t.carkey;
export const canBuildSuv = (t: Trip) => keyHome(t) && t.wren >= RIDDEN && t.stash.parts >= SUV_PARTS;
/** Everything on the old car moves over, so `fitted`, the still and the rest stay as they are. It brings you closer to Wren, like everything she builds. */
export const buildSuv = (t: Trip): Trip | null => (canBuildSuv(t) ? { ...builtYou(t), suv: true, stash: { ...t.stash, parts: t.stash.parts - SUV_PARTS } } : null);

/** It's built, and nobody has tried to start it. */
export const canGetIn = (t: Trip) => t.suv && !t.dead;
/** Wren turns the key, and it clicks. */
export const turnKey = (t: Trip): Trip | null => (canGetIn(t) ? { ...t, dead: true } : null);

/** The radio ran off the car, so it went with it. Whoever brings power home ends this here, and everything that asks follows. */
export const isQuiet = (t: Trip) => t.dead;

/** The shopkeeper has something to tell you: where there's power. */
export const pitchWaits = (t: Trip) => t.dead && !t.gate;
export const hearPitch = (t: Trip): Trip | null => (pitchWaits(t) ? { ...t, gate: true } : null);
/** Whether you can go on a raid there yet. The farm is behind a gate, until you need it and have been told what it is. */
export const siteOpen = (t: Trip, site: Site) => site !== 'farm' || t.gate;
