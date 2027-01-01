// Wren's workbench, at every camp from Bend on: put two things together. What a gadget does on a raid is in src/rules/gadgets.ts, and the words are in src/talks/bench.ts.
// To add a pair: a line in RECIPES. A new material needs its id in Stuff and STUFF, and how many you have in haveOf(), and what make() takes. Then its picture in src/bench.ts, and a line for each new pair in src/talks/bench.ts.
import { builtYou } from './friends.ts';
import type { Gadget } from './gadgets.ts';
import { TOWNS } from './journey.ts';
import type { Loot } from './raid.ts';
import type { Site } from './sites.ts';
import type { Trip } from './trip.ts';
import { RIDDEN } from './wren.ts';

/** `fuel`: a jar of it, from the still (src/rules/still.ts). `string`: from the porch in Burns, and then from raids. */
export type Supply = Loot | 'bottle' | 'fuel' | 'string';
/** Gear she can make a better version of. It takes the old one's place: you own one bat, one rod, one bag and one blanket. Everybody has a bat, bought or not. */
export type Better = 'bat' | 'rod' | 'bag' | 'foil';
export type Stuff = Supply | Better;
export const STUFF: readonly Stuff[] = ['food', 'scrap', 'parts', 'bottle', 'fuel', 'string', 'bat', 'rod', 'bag', 'foil'];
export const BETTER: readonly Better[] = ['bat', 'rod', 'bag', 'foil'];
export const isBetter = (id: Stuff): id is Better => (BETTER as readonly Stuff[]).includes(id);

/** Burns: where the ball of string is. */
export const STRING_TOWN = TOWNS.findIndex((t) => t.name === 'Burns');
export const MAX_GADGETS = 2; // how many of each you can keep
export const EXTRA_CASTS = 1; // a raid, with the better rod

/** What two things make. The bear bell and the sample tile are gadgets too, but they come from Bend's and Burns' shops. Gadgets take one of each. Better gear takes more, and lasts. */
export type Recipe = { of: readonly [Stuff, Stuff]; cost: Partial<Record<Supply, number>>; /** She only works it out once you've made it out of there with something. */ after?: Site; /** Or once you've got to this town. */ from?: number } & ({ gadget: Exclude<Gadget, 'bell' | 'flash'> } | { better: Better });
export const RECIPES: readonly Recipe[] = [
  { of: ['scrap', 'parts'], cost: { scrap: 1, parts: 1 }, gadget: 'alarm' },
  { of: ['scrap', 'bottle'], cost: { scrap: 1, bottle: 1 }, gadget: 'marbles' },
  { of: ['food', 'bottle'], cost: { food: 1, bottle: 1 }, gadget: 'soup' },
  { of: ['parts', 'bottle'], cost: { parts: 1, bottle: 1 }, gadget: 'foam', after: 'brewery' },
  // Fuel is only on the bench once you've brewed
  { of: ['bottle', 'fuel'], cost: { bottle: 1, fuel: 1 }, gadget: 'rocket' },
  { of: ['parts', 'fuel'], cost: { parts: 1, fuel: 1 }, gadget: 'toy' },
  // String is only on the bench once you've taken your first piece
  { of: ['scrap', 'string'], cost: { scrap: 1, string: 1 }, gadget: 'cans' },
  { of: ['bottle', 'string'], cost: { bottle: 1, string: 1 }, gadget: 'yoyo' },
  { of: ['scrap', 'fuel'], cost: { scrap: 1, fuel: 1 }, gadget: 'fire', from: STRING_TOWN },
  { of: ['bat', 'scrap'], cost: { scrap: 6 }, better: 'bat' },
  { of: ['rod', 'parts'], cost: { parts: 2 }, better: 'rod' },
  { of: ['bag', 'string'], cost: { string: 3 }, better: 'bag' },
  { of: ['foil', 'string'], cost: { string: 2 }, better: 'foil' },
];
/** What these two make, in either order, or null if she can't make anything of them yet. */
export const recipeFor = (t: Pick<Trip, 'won' | 'reached'>, a: Stuff, b: Stuff) => RECIPES.find((r) => a !== b && r.of.includes(a) && r.of.includes(b) && workedOut(t, r)) ?? null;
export const workedOut = (t: Pick<Trip, 'won' | 'reached'>, { after, from = 0 }: Recipe) => (!after || !!t.won[after]) && t.reached >= from;
/** Two things as one name, the same in either order. */
export const pairOf = (a: Stuff, b: Stuff) => STUFF.filter((s) => s === a || s === b).join('+');

/** It's up wherever she works out of the trailer, from Bend on. */
export const hasBench = (t: Pick<Trip, 'wren' | 'town'>) => t.wren >= RIDDEN && !!TOWNS[t.town].trailer;
/** How many you have. Bottles are the bought ones: those every raid starts with aren't at camp. */
export const haveOf = (t: Trip, id: Stuff) => (id === 'bottle' ? t.bottles : id === 'fuel' ? t.jars : id === 'string' ? t.string : id === 'bat' ? 1 : id === 'rod' || id === 'bag' || id === 'foil' ? Number(t.gear.includes(id)) : t.stash[id]);
/** What lies on the bench to pick from. You only see the rod once you have one, fuel once you've brewed, and string, with the bag and the blanket it's for, once you've taken some. */
export const onBench = (t: Trip) => STUFF.filter((id) => (id === 'rod' ? haveOf(t, id) : id === 'bag' || id === 'foil' ? t.strung && haveOf(t, id) : id === 'string' ? t.strung : id !== 'fuel' || t.fueled));

/** What's missing for it: how many of the first thing you're short of. */
export function shortOf(t: Trip, r: Recipe) {
  for (const [id, n] of Object.entries(r.cost) as [Supply, number][]) if (haveOf(t, id) < n) return { id, n: n - haveOf(t, id) };
  return null;
}
/** Better already, all you can keep, short of something, or ready to be made. */
export function recipeState(t: Trip, r: Recipe): 'done' | 'full' | 'short' | 'ready' {
  if ('better' in r) {
    if (t.better.includes(r.better)) return 'done';
    if (!haveOf(t, r.better)) return 'short';
  } else if (t.gadgets[r.gadget] >= MAX_GADGETS) return 'full';
  return shortOf(t, r) ? 'short' : 'ready';
}

/** Makes it, there and then, or null if you can't right now. Having her build something brings you closer to Wren. */
export function make(t: Trip, r: Recipe): Trip | null {
  if (!hasBench(t) || !workedOut(t, r) || recipeState(t, r) !== 'ready') return null;
  const { food = 0, scrap = 0, parts = 0, bottle = 0, fuel = 0, string = 0 } = r.cost;
  const spent: Trip = { ...builtYou(t), bottles: t.bottles - bottle, jars: t.jars - fuel, string: t.string - string, stash: { food: t.stash.food - food, scrap: t.stash.scrap - scrap, parts: t.stash.parts - parts } };
  if ('better' in r) return { ...spent, better: BETTER.filter((b) => b === r.better || t.better.includes(b)) };
  return { ...spent, gadgets: { ...t.gadgets, [r.gadget]: t.gadgets[r.gadget] + 1 } };
}

/** She has just worked out the foam bottle, and you haven't got one. */
export const foamNews = (t: Trip) => hasBench(t) && !!t.won.brewery && !t.gadgets.foam;

/** She has something for you: what the first alarm clock takes, once, so everybody can make something. */
export const giftWaits = (t: Trip) => hasBench(t) && !t.gifted;
export const takeGift = (t: Trip): Trip => (giftWaits(t) ? { ...t, gifted: true, stash: { ...t.stash, scrap: t.stash.scrap + 1, parts: t.stash.parts + 1 } } : t);

// ---- String ----
/** The ball of string is on its porch, and you haven't taken any yet. */
export const stringWaits = (t: Pick<Trip, 'town' | 'strung'>) => t.town === STRING_TOWN && !t.strung;
/** Your first piece. After that you find it on raids. */
export const takeString = (t: Trip): Trip => (stringWaits(t) ? { ...t, strung: true, string: t.string + 1 } : t);
/** How much there is to find on a raid from here: nothing until you've taken your first piece, and nothing in the towns before Burns. */
export const stringHere = (t: Pick<Trip, 'town' | 'strung' | 'half'>) => (!t.strung || t.town < STRING_TOWN ? 0 : t.half % 2 ? 2 : 1);
/** You have some, and she hasn't made anything of it yet. */
export const stringNews = (t: Trip) => hasBench(t) && t.string > 0 && !t.gadgets.cans && !t.gadgets.yoyo && !t.better.includes('bag') && !t.better.includes('foil');
