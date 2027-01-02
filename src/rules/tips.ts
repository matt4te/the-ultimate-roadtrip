// The tutorial cards a new trip shows, each once, and when. The words are in src/tips.ts.
import { HEARD, goalsCall } from './calls.ts';
import { movedOn } from './milestones.ts';
import type { Loot } from './raid.ts';
import type { Trip } from './trip.ts';

/** `camp`: when you've just found it. `raid`: before your first move. `spotted`: the first time one sees you. `town`: once the whole street is open.
 *  And one for each resource, the first time you're at camp with some you've found. A new resource goes here too. */
export const TIPS = ['camp', 'raid', 'spotted', 'town', 'food', 'scrap', 'parts'] as const;
/** Cards for something new further on. A trip from before the cards still gets these. `hitchhiker`: on the ride to Burns, once you've passed him twice (`tip` in the town's `ride`). */
export const LATER_TIPS = ['hitchhiker'] as const;
/** The other things that happen once, kept in the same list. `queue`: you've stood in line at Portland's food cart. A trip that doesn't say so hasn't. `favors`: Moose has warned you about what's unfinished in Portland (`favorWarning()` in favors.ts). */
export const ONCE = ['queue', 'favors'] as const;
export type CardId = (typeof TIPS)[number] | (typeof LATER_TIPS)[number];
export type TipId = CardId | (typeof ONCE)[number];
const ALL: readonly TipId[] = [...TIPS, ...LATER_TIPS, ...ONCE];

/** Whether to show it, at the moment it's for. The first town's street opens when you've heard Dad's call with its goals. */
export function wantsTip(t: Trip, id: CardId) {
  if (t.tips.includes(id)) return false;
  if (id === 'town') return t.town === 0 && !movedOn(t) && t.calls[goalsCall(0)] === HEARD;
  if (id === 'food') return t.stash.food > 0 && t.foundFood; // you set out with some, and that isn't news
  if (id === 'scrap' || id === 'parts') return t.stash[id] > 0;
  return true;
}
/** The resources to explain at camp now, all on one card. */
export const newLoot = (t: Trip): Loot[] => (['food', 'scrap', 'parts'] as const).filter((l) => wantsTip(t, l));
export const sawTips = (t: Trip, ids: readonly TipId[]): TipId[] => ALL.filter((id) => ids.includes(id) || t.tips.includes(id));

/** A trip from before these cards was already under way, so it has nothing to learn from them. */
export const readTips = (raw: unknown): TipId[] => ALL.filter((id) => (Array.isArray(raw) ? raw.includes(id) : (TIPS as readonly TipId[]).includes(id)));

export const hasQueued = (t: Trip) => t.tips.includes('queue');
