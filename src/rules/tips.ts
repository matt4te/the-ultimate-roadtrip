// The tutorial cards a new trip shows, each once, and when. The words are in src/tips.ts.
import { HEARD, goalsCall } from './calls.ts';
import { movedOn } from './milestones.ts';
import type { Loot } from './raid.ts';
import type { Trip } from './trip.ts';

/** `camp`: when you've just found it. `raid`: before your first move. `spotted`: the first time one sees you. `town`: once the whole street is open.
 *  And one for each resource, the first time you're at camp with some you've found. A new resource goes here too. */
export const TIPS = ['camp', 'raid', 'spotted', 'town', 'food', 'scrap', 'parts'] as const;
export type TipId = (typeof TIPS)[number];

/** Whether to show it, at the moment it's for. The first town's street opens when you've heard Dad's call with its goals. */
export function wantsTip(t: Trip, id: TipId) {
  if (t.tips.includes(id)) return false;
  if (id === 'town') return t.town === 0 && !movedOn(t) && t.calls[goalsCall(0)] === HEARD;
  if (id === 'food') return t.stash.food > 0 && t.foundFood; // you set out with some, and that isn't news
  if (id === 'scrap' || id === 'parts') return t.stash[id] > 0;
  return true;
}
/** The resources to explain at camp now, all on one card. */
export const newLoot = (t: Trip): Loot[] => (['food', 'scrap', 'parts'] as const).filter((l) => wantsTip(t, l));
export const sawTips = (t: Trip, ids: readonly TipId[]): TipId[] => TIPS.filter((id) => ids.includes(id) || t.tips.includes(id));

/** A trip from before these cards was already under way, so it has nothing to learn from them. */
export const readTips = (raw: unknown): TipId[] => TIPS.filter((id) => !Array.isArray(raw) || raw.includes(id));
