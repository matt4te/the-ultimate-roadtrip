// Favors: somebody in the street asks for one thing from a raid. It's only there once they've asked, and on every raid there until you've brought it home.
// To give another town one: a line in FAVORS, its words and pictures in src/favors.ts, and who asks in the town's file (`favor` on a Lounger). Rules only, no visuals.
import { dice } from './dice.ts';
import { TOWNS } from './journey.ts';
import type { Loot, Raid } from './raid.ts';
import type { Site } from './sites.ts';
import type { Trip } from './trip.ts';

/** Where each one's thing is, and what you get for it. */
export const FAVORS = {
  mitten: { site: 'bookstore', pays: { what: 'scrap', n: 3 } },
  dynamo: { site: 'workshop', pays: { what: 'food', n: 2 } },
} as const satisfies Record<string, { site: Site; pays: { what: Loot; n: number } }>;
export type Favor = keyof typeof FAVORS;
export const FAVOR_IDS = Object.keys(FAVORS) as Favor[];
/** `open`: they'd like to ask. `asked`: it's on the next raids there. `got`: you have it. `done`: they have it. Nothing before your first raid in their town. */
export const FAVOR_STEPS = ['open', 'asked', 'got', 'done'] as const;
export type FavorStep = (typeof FAVOR_STEPS)[number];
export type Favors = Partial<Record<Favor, FavorStep>>;

/** After any raid, however it ended: everyone in that town with something to ask. */
export function openFavors(favors: Favors, site: Site): Favors {
  const town = TOWNS.find((t) => t.raids.includes(site));
  const fresh = FAVOR_IDS.filter((id) => !favors[id] && town?.raids.includes(FAVORS[id].site));
  return fresh.length ? { ...favors, ...Object.fromEntries(fresh.map((id) => [id, 'open'])) } : favors;
}
/** What was saved. Missing from saves before there were favors: those who have made it out of a raid in that town are asked right away. */
export function readFavors(raw: unknown, won: Trip['won']): Favors {
  if (!raw || typeof raw !== 'object') return (Object.keys(won) as Site[]).reduce(openFavors, {});
  return Object.fromEntries(FAVOR_IDS.flatMap((id) => { const step = FAVOR_STEPS.find((s) => s === (raw as Favors)[id]); return step ? [[id, step]] : []; }));
}
/** The one whose thing is there on the next raid at that site, if any. */
export const favorFor = (t: Trip, site: Site): Favor | null => FAVOR_IDS.find((id) => FAVORS[id].site === site && t.favors[id] === 'asked') ?? null;
/** They have something to ask, or you have their thing. */
export const favorWaits = (t: Trip, id: Favor) => t.favors[id] === 'open' || t.favors[id] === 'got';
export const hearFavor = (t: Trip, id: Favor): Trip => (t.favors[id] === 'open' ? { ...t, favors: { ...t.favors, [id]: 'asked' } } : t);
export function giveFavor(t: Trip, id: Favor): Trip {
  if (t.favors[id] !== 'got') return t;
  const { what, n } = FAVORS[id].pays;
  return { ...t, favors: { ...t.favors, [id]: 'done' }, stash: { ...t.stash, [what]: t.stash[what] + n }, foundFood: t.foundFood || what === 'food' };
}

/** What Moose says about as you're about to ride on for good: the one favor here that's unfinished, or both, and whether you already have something of theirs. */
export type Warning = `${Favor | 'both'}-${'asked' | 'got'}`;
/** Only about those you've been asked in the town you're in, and only until you've answered it once (`favors` in `trip.tips`). It never blocks the road. */
export function favorWarning(t: Trip): Warning | null {
  if (t.tips.includes('favors')) return null;
  const open = FAVOR_IDS.filter((id) => TOWNS[t.town].raids.includes(FAVORS[id].site) && (t.favors[id] === 'asked' || t.favors[id] === 'got'));
  if (!open.length) return null;
  return `${open.length > 1 ? 'both' : open[0]}-${open.some((id) => t.favors[id] === 'got') ? 'got' : 'asked'}`;
}

/** Puts it on top on one of the shelves away from the road. By a name of its own, so that it changes nothing else. */
export function addFavor(r: Pick<Raid, 'favor' | 'seed' | 'tiles' | 'finds'>, cols: number) {
  if (!r.favor) return;
  const shelves = r.tiles.flatMap((t, i) => (t === 's' ? [i] : []));
  const far = shelves.filter((i) => i < 7 * cols);
  r.finds[dice(r.seed, 'favor').pick(far.length ? far : shelves)].unshift('favor');
}
/** Where you can still see it. */
export const favorAt = (r: Raid) => { const at = Object.keys(r.finds).find((i) => r.finds[Number(i)].includes('favor')); return at === undefined ? null : Number(at); };
