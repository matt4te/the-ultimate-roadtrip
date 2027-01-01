// The shops: what each town sells, by day and by night, what it costs in scrap, and swapping bike parts for scrap.
import { isNight } from './camp.ts';
import { dice } from './dice.ts';
import type { Loot } from './raid.ts';
import { MAX_GADGETS } from './bench.ts';
import { TOWNS } from './journey.ts';
import { GEAR, MAX_HEADS, MAX_SETS, MAX_SPARE, winsAt, type Gear, type Trip } from './trip.ts';

export type Ware = 'food' | 'bottle' | 'heads' | Gear | 'crate' | 'swap' | 'batteries' | 'bell' | 'flash';
/** `night`: only sold after dark, wherever it's sold. The swap is paid with a bike part, and gives scrap. */
export const WARES: Record<Ware, { scrap: number; night?: true }> = {
  food: { scrap: 1 },
  bottle: { scrap: 1 },
  heads: { scrap: 1 },
  bat: { scrap: 5 },
  bag: { scrap: 6 },
  light: { scrap: 5, night: true },
  coat: { scrap: 10 },
  rod: { scrap: 10 },
  lamp: { scrap: 8, night: true },
  poles: { scrap: 8 },
  bell: { scrap: 2 },
  foil: { scrap: 10 },
  flash: { scrap: 2 },
  crate: { scrap: 3, night: true },
  swap: { scrap: 0 },
  batteries: { scrap: 2, night: true },
};
export const SWAP_SCRAP = 2; // for one bike part
export const HEADS = 2; // fish heads are sold by the pair

/** What each town has that the ones before it didn't, in the order of TOWNS. Every shop has food, bottles and the swap besides, and Portland's nothing else. */
export const OWN: readonly (readonly Ware[])[] = [['bat', 'bag', 'light'], ['coat', 'crate'], ['heads', 'rod', 'lamp'], [], ['poles', 'bell'], ['foil', 'flash']];
/** What somebody in the street sells there, instead of the shop: the battery seller, in Portland. Not sold in later towns. */
export const STALL: Readonly<Record<number, readonly Ware[]>> = { 3: ['batteries'] };
export const stallOf = (t: Trip): readonly Ware[] => STALL[t.town] ?? [];
/** Everything that's marked as new until you've heard about it. */
export const SPECIAL: readonly Ware[] = [...OWN.flat(), ...Object.values(STALL).flat()];
/** An upgrade that makes an older one pointless: where it's sold, or once you have it, the older one isn't for sale. */
const BETTER: Partial<Record<Ware, Gear>> = { light: 'lamp' };

/** Upgrades: each is bought once, and lasts. */
export const isGear = (id: Ware): id is Gear => (GEAR as Ware[]).includes(id);
/** Gadgets that come ready-made: you keep as many as of Wren's. */
const isSold = (id: Ware) => id === 'bell' || id === 'flash';

/** What's on the shelves where you are: the ordinary goods, the upgrades you skipped in earlier towns, and what's new here. */
export function stockOf(t: Trip): Ware[] {
  const known = OWN.slice(0, t.town + 1).flat();
  const outdone = (id: Ware) => BETTER[id] !== undefined && (known.includes(BETTER[id]) || t.gear.includes(BETTER[id]));
  const skipped = OWN.slice(0, t.town).flat().filter((id) => isGear(id) && !t.gear.includes(id));
  return ['food', 'bottle', ...[...skipped, ...(OWN[t.town] ?? [])].filter((id) => !outdone(id)), 'swap'];
}

/** You've heard about it in a shop, or have had some. */
export const knows = (t: Trip, id: Ware) => t.looked.includes(id) || (isGear(id) && t.gear.includes(id)) || (id === 'heads' && t.heads > 0) || (id === 'crate' && t.crates > 0) || (id === 'batteries' && t.batteries > 0) || (isSold(id) && t.gadgets[id] > 0);
/** The shop's own goods that you haven't heard about yet. */
export const newGoods = (t: Trip): Ware[] => (OWN[t.town] ?? []).filter((id) => !knows(t, id));
/** From Bend on, the shop sells what goes on your belt: whether to remind you of it. Not if you already know any of its goods, as in trips from before this was kept. */
export const shopWaits = (t: Trip) => !!TOWNS[t.town].trailer && !t.shops.includes(t.town) && !!OWN[t.town]?.length && newGoods(t).length === OWN[t.town].length;
/** And once you've come home from a raid there with something, whoever is with you says so. */
export const remindsOfShop = (t: Trip) => shopWaits(t) && TOWNS[t.town].raids.some((site) => winsAt(t, site) > 0);
export const enterShop = (t: Trip): Trip => (t.shops.includes(t.town) ? t : { ...t, shops: [...t.shops, t.town] });
/** `trip.looked` once you have. */
export const hearOf = (t: Trip, id: Ware): Ware[] => SPECIAL.filter((o) => o === id || t.looked.includes(o));

/** Where a thing stands: yours already, not out until dark, all you can carry, too dear, or ready to buy. */
export function wareState(t: Trip, id: Ware): 'owned' | 'dark' | 'full' | 'short' | 'ready' {
  const w = WARES[id];
  if (isGear(id) && t.gear.includes(id)) return 'owned';
  if (w.night && !isNight(t.half)) return 'dark';
  if ((id === 'bottle' && t.bottles >= MAX_SPARE) || (id === 'heads' && t.heads + HEADS > MAX_HEADS) || (id === 'batteries' && t.batteries >= MAX_SETS) || (isSold(id) && t.gadgets[id] >= MAX_GADGETS)) return 'full';
  return t.stash.scrap < w.scrap || (id === 'swap' && !t.stash.parts) ? 'short' : 'ready';
}

// ---- The unmarked crate ----
export type Prize = { what: Loot; n: number } | null; // null: a dud
const [DUD, FOOD, PART, PARTS, SCRAP]: Prize[] = [null, { what: 'food', n: 3 }, { what: 'parts', n: 1 }, { what: 'parts', n: 2 }, { what: 'scrap', n: 6 }];
/** Every ten crates hold exactly these, in an order of their own, so bad luck never lasts. Worth less than they cost, on the whole, or you could live off them. */
export const CRATES: readonly Prize[] = [DUD, DUD, DUD, FOOD, FOOD, FOOD, PART, PART, PARTS, SCRAP];
/** What's in the next one. It hangs on how many you've opened, so neither closing the game nor waiting changes it. */
export const inCrate = (t: Pick<Trip, 'seed' | 'crates'>): Prize =>
  dice(t.seed, `crates${Math.floor(t.crates / CRATES.length)}`).shuffle(CRATES)[t.crates % CRATES.length];

/** Buys one, or null if you can't right now. */
export function buy(t: Trip, id: Ware): Trip | null {
  if (![...stockOf(t), ...stallOf(t)].includes(id) || wareState(t, id) !== 'ready') return null;
  const stash = { ...t.stash, scrap: t.stash.scrap - WARES[id].scrap };
  if (isGear(id)) return { ...t, stash, gear: GEAR.filter((g) => g === id || (t.gear.includes(g) && BETTER[g] !== id)) };
  if (id === 'bottle') return { ...t, stash, bottles: t.bottles + 1 };
  if (id === 'heads') return { ...t, stash, heads: t.heads + HEADS };
  if (id === 'batteries') return { ...t, stash, batteries: t.batteries + 1 };
  if (isSold(id)) return { ...t, stash, gadgets: { ...t.gadgets, [id]: t.gadgets[id] + 1 } };
  if (id === 'swap') {
    stash.parts--;
    stash.scrap += SWAP_SCRAP;
    return { ...t, stash };
  }
  const got: Prize = id === 'crate' ? inCrate(t) : { what: 'food', n: 1 };
  if (got) stash[got.what] += got.n;
  return { ...t, stash, crates: t.crates + (id === 'crate' ? 1 : 0), foundFood: t.foundFood || got?.what === 'food' };
}
