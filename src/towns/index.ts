// What each town looks like, and what's said there: one file for each, in the order of TOWNS (src/rules/journey.ts).
import type { Ctx, Palette } from '../art.ts';
import type { Item } from '../item-card.ts';
import type { Person } from '../people.ts';
import type { Camp, Thing } from '../rules/camp.ts';
import type { Scrounged } from '../rules/scavenge.ts';
import type { Ware } from '../rules/shop.ts';
import type { Site } from '../rules/sites.ts';
import type { Trip } from '../rules/trip.ts';
import { ABERDEEN } from './aberdeen.ts';
import { ASTORIA } from './astoria.ts';
import { FORKS } from './forks.ts';

/** Every street has these places, in the same spots: two to raid at the far end, the garage and the shop, then the camp and the free scavenging spot. */
export type Slot = 'road' | 'raid1' | 'raid2' | 'garage' | 'shop' | 'camp' | 'wreck';
/** `paint`: standing on (0, 0), up to about 200 wide and 165 tall. `open`: whether the road out is, for the road. */
export type Building = {
  name: string; tall: number; wide: number;
  paint: (g: Ctx, p: Palette, night: boolean, open: boolean) => void;
  /** For the first two: which raid it is, or what to say while there's none. */
  raid?: Site; shut?: string;
};

/** What changes on a ride: it starts raining, it stops, or you come to the long bridge. */
export type Cue = 'rain' | 'dry' | 'bridge';

export type TownLook = {
  state: string;
  palette: (night: boolean) => Palette;
  /** It rains here, day and night. */
  rain: boolean;
  /** What's at the end of the street, down to `horizon`. */
  vista: (g: Ctx, w: number, h: number, horizon: number, p: Palette, night: boolean) => void;
  /** Behind the houses. `at`: how far down a part of the street is. */
  around: (g: Ctx, p: Palette, w: number, at: (part: number) => number, span: number) => void;
  /** What the card says when you walk in. */
  hello: { day: string; night: string; open: string; openNight: string };
  street: Record<Slot, Building>;
  camp: {
    title: string;
    thing: (g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number) => void;
    /** What you look out over from the top of the board, which goes up behind the header. Painted from (0, 0) down to where the ground starts at `h`, in tiles of 50. The header covers it down to `clear`. Only for a camp with a `shore`. */
    view?: (g: Ctx, w: number, h: number, p: Palette, night: boolean, clear: number) => void;
    /** Painted over the plain floor, in tiles of 50. */
    floor?: (g: Ctx, c: Camp, p: Palette, seed: number) => void;
    bike: (t: Trip) => string;
    /** The car you find here, on two tiles of its own: painted as `parked` is, by how many of its jobs are done. */
    car?: { paint: (g: Ctx, p: Palette, done: number) => void; /** Moose in it, painted over that, where he stays dry if it rains here: on the first of its tiles. */ moose?: (g: Ctx, p: Palette, done: number) => void; about: (t: Trip) => string };
    /** The scene of finding where to camp (src/settle.ts): two lines on the card at most, so there's room to say how to go on. `hidden` and `found` are for a car you find. If you come in one, there are `look`, as you walk up to the view, and `seen`, for what's there. */
    settle: { enter: string; hidden?: string; found?: string; look?: string; seen?: string; camp: string };
    /** Dad, when there's no call you have to hear (those are in src/talks/dad.ts). He can't hear you, so he never answers you. */
    radio: (t: Trip) => string;
    /** What Moose says here, instead of his usual lines (src/moose.ts). */
    moose?: { day: string[]; night: string[]; basket: string[]; /** Also said by day in the car, before and after it has doors. */ car?: { open: string[]; shut: string[] }; /** Also said under the tarp, at night. */ tarp?: string[] };
  };
  /** The lists for each job are in the order of its JOBS (src/rules/bike.ts). */
  mechanic: {
    who: Person;
    vehicle: string;
    offer: string[];
    fixed: string[];
    about: string[]; // on the item card
    later: string[]; // when it has to wait for the ones before it. The first never does
    already: string;
    short: string[]; // taken in turn, like the next
    done: string[]; // when there's nothing left to fix
    shut: string;
    shutDone: string;
    cards: ((g: Ctx, p: Palette) => void)[];
    /** It stands outside the garage, `x`, `y` from its foot. `foot`: how far down its picture the ground is. */
    parked: { x: number; y: number; w: number; h: number; foot: number; scale: number; paint: (g: Ctx, p: Palette, done: number) => void };
  };
  shop: {
    who: Person;
    hello: { day: string[]; night: string[] };
    pitch: Record<Ware, { name: string; line: string }>;
    swapNeeded: string; // the swap, when you could still use the part
    sold: Partial<Record<Ware, string>>; // an upgrade shows its item card instead
    notNow: { dark: string; full: string; short: string; noParts: string; owned: string };
    about: Record<'bat' | 'bag', { about: string; note: string }>;
  };
  wreck: { title: string; about: string; finds: Record<Scrounged, string[]> };
  road: { blocked: string; packed: string; opened: Item };
  /** On the map, before you've been. */
  pitch?: string;
  /** What's said on the way here, the first time. A `cue` changes the scenery from that line on: src/rides/ has what each one does. */
  ride?: { who: 'Moose' | 'Dad' | 'You'; text: (name: string) => string; cue?: Cue }[];
  /** The first thing the camp's card says when you get here. */
  arrive: string;
};

/** All a town needs while it's `closed` (src/rules/journey.ts): the way there and its camp. */
export type CampLook = Pick<TownLook, 'state' | 'palette' | 'rain' | 'camp' | 'pitch' | 'ride' | 'arrive'>;
// Astoria has no street yet, and nobody gets to one while it's closed
export const LOOKS: readonly TownLook[] = [FORKS, ABERDEEN, ASTORIA as TownLook];
/** The town you're in. */
export const lookOf = (t: Trip) => LOOKS[t.town];
