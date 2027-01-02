// What each town looks like, and what's said there: one file for each, in the order of TOWNS (src/rules/journey.ts).
import type { Favor } from '../rules/favors.ts';
import type { Ctx, Palette } from '../art.ts';
import type { Item } from '../item-card.ts';
import type { Person } from '../people.ts';
import type { Fitting } from '../rules/bike.ts';
import { isNight, type Camp, type Thing } from '../rules/camp.ts';
import type { Scrounged } from '../rules/scavenge.ts';
import type { Ware } from '../rules/shop.ts';
import { carGoes } from '../rules/suv.ts';
import type { Site } from '../rules/sites.ts';
import type { Gear, Trip } from '../rules/trip.ts';
import { ABERDEEN } from './aberdeen.ts';
import { ASTORIA } from './astoria.ts';
import { BEND } from './bend.ts';
import { BOISE } from './boise.ts';
import { BURNS } from './burns.ts';
import { FORKS } from './forks.ts';
import { PORTLAND } from './portland.ts';

/** Every street has these places, in the same spots: two to raid at the far end, the garage and the shop, then the camp and the free scavenging spot. */
export type Slot = 'road' | 'raid1' | 'raid2' | 'garage' | 'shop' | 'camp' | 'wreck';
/** `paint`: standing on (0, 0), up to about 200 wide and 165 tall. `open`: whether the road out is, for the road. */
export type Building = {
  name: string; tall: number; wide: number;
  paint: (g: Ctx, p: Palette, night: boolean, open: boolean) => void;
  /** For the first two: which raid it is, or what to say while there's none. */
  raid?: Site; shut?: string;
};

/** Someone in the street. `x`: 0 is the middle of the road and 1 its edge. `y`: how far down the street. Or `on` a building: from its foot, in its own units.
 *  Without `person` it's a sea lion. */
export type Lounger = {
  on?: Slot; x: number; y: number;
  /** Who it is, how tall, and what's said when you tap them, in turn. */
  person?: { name: string; tall: number; says: string[] };
  /** They have a favor to ask, and this is the one (src/rules/favors.ts). Until they've asked, and once that's done, they say what `person` has. */
  favor?: Favor;
  /** How wide, if it's more than 64. And music comes from it. */
  wide?: number; tunes?: true;
  /** Not somebody at all, but a sculpture: it doesn't breathe, and when you tap it, it's painted with `up` for a moment. */
  still?: true;
  /** On (0, 0), up to 64 wide and 34 tall, or `tall`. `up`: a sea lion's head is, to bark at you. */
  paint: (g: Ctx, up?: boolean) => void;
};

/** What changes on a ride: it starts raining, it stops, you come to the long bridge, into the city, or to the tall hedges, a big mountain goes by, or the trees run out. Then the hitchhiker: you stop for him (`hitcher`), drive on (`onward`), see him ahead again (`again`), everything melts (`melt`), and it's over (`sober`). And on the way to Boise: the fields begin (`idaho`), boxes come down (`boxes`), and the last one is for you (`roof`). */
export type Cue = 'rain' | 'dry' | 'bridge' | 'city' | 'hedges' | 'mountain' | 'desert' | 'hitcher' | 'onward' | 'again' | 'melt' | 'sober' | 'idaho' | 'boxes' | 'roof';

type Garage = {
  who: Person;
  shut: string;
  /** What stands outside the garage, `x`, `y` from its foot. `foot`: how far down its picture the ground is. */
  parked: { x: number; y: number; w: number; h: number; foot: number; scale: number; paint: (g: Ctx, p: Palette, done: number, fitted: readonly Fitting[]) => void };
};
/** The lists for each job are in the order of its JOBS (src/rules/bike.ts). */
export type Mechanic = Garage & {
  vehicle: string;
  offer: string[];
  /** What the job is, for when you're short of parts. One of `short` follows in the same breath, so no price and no promise. */
  wants: string[];
  fixed: string[];
  about: string[]; // on the item card
  later: string[]; // when it has to wait for the ones before it. The first never does
  already: string;
  short: string[]; // taken in turn, like the next
  done: string[]; // when there's nothing left to fix
  shutDone: string;
  cards: ((g: Ctx, p: Palette) => void)[];
};
/** One who adds things to a car that runs already (FITTINGS in src/rules/bike.ts), in any order. */
export type Fitter = Garage & {
  /** What's said as you walk in, in turn, and once there's nothing left to add. */
  talk: string[];
  finished: string[];
  already: string;
  short: string[]; // taken in turn
  /** What's said about each, which can depend on how far you are. */
  fits: Partial<Record<Fitting, Fit | ((t: Trip) => Fit)>>;
};
type Fit = { offer: string; paint: (g: Ctx, p: Palette) => void; done: { said: string; about: string; note: string } };

/** Nobody works here. Its lines are taken in turn. `found`: once you've found a mechanic somewhere else. */
/** `gives`: the card for your first piece of string, from Burns' porch (src/rules/bench.ts), and what the strip says after it. */
export type ShutGarage = { nobody: { day: string[]; night: string[] }; found: string[]; gives?: { name: string; about: string; note: string; said: string } };

export type TownLook = {
  state: string;
  palette: (night: boolean) => Palette;
  /** The street's own colors, where the camp is indoors. */
  outside?: (night: boolean) => Palette;
  /** It rains here, day and night. */
  rain: boolean;
  /** What's at the end of the street, down to `horizon`. */
  vista: (g: Ctx, w: number, h: number, horizon: number, p: Palette, night: boolean) => void;
  /** Behind the houses. `at`: how far down a part of the street is. */
  around: (g: Ctx, p: Palette, w: number, at: (part: number) => number, span: number, night: boolean) => void;
  /** Over the street and its houses, but behind whoever is in it. */
  over?: (g: Ctx, p: Palette, w: number, at: (part: number) => number, night: boolean) => void;
  /** What's said when you walk in. The last two are for once the road out is open, if it can be. */
  hello: { day: string; night: string; open?: string; openNight?: string };
  street: Record<Slot, Building>;
  /** Who lies about there right now. */
  loungers?: (t: Trip) => Lounger[];
  /** What's said when you tap one of them, in turn. */
  barks?: { day: string[]; night: string[] };
  camp: {
    title: string;
    /** `kind`: which of its `trees` it is, for a tree. */
    thing: (g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number, kind: number) => void;
    /** How many different trees there are, if more than one. */
    trees?: number;
    /** Where you sleep isn't a tent, and takes more than a tile: what it's called, how big its picture is, and where in that the middle of its door's tile is. `cards`: where the postcards hang on it (paintPegged() in src/postcard-art.ts). */
    home?: { name: string; w: number; h: number; x: number; y: number; cards: readonly [number, number, number] };
    /** What's all around the board, over the whole screen, in tiles of 50. The header covers it down to `clear`. Without it that's one plain color. */
    beyond?: (g: Ctx, w: number, h: number, p: Palette, clear: number, board: { x: number; y: number; w: number; h: number }) => void;
    /** What you look out over from the top of the board, which goes up behind the header. Painted from (0, 0) down to where the ground starts at `h`, in tiles of 50. The header covers it down to `clear`. Only for a camp with a `shore`. */
    view?: (g: Ctx, w: number, h: number, p: Palette, night: boolean, clear: number) => void;
    /** Painted over the plain floor, in tiles of 50. */
    floor?: (g: Ctx, c: Camp, p: Palette, seed: number) => void;
    bike: (t: Trip) => string;
    /** The car you find here, on two tiles of its own: painted as `parked` is, by how many of its jobs are done. */
    car?: { paint: (g: Ctx, p: Palette, done: number, fitted: readonly Fitting[], /** Wren is up on the sidecar. */ riding?: boolean, /** It's the SUV by now, with its lights on or off. */ suv?: 'lit' | 'dark') => void; /** Moose in it, painted over that, where he stays dry if it rains here: on the first of its tiles. */ moose?: (g: Ctx, p: Palette, done: number) => void; about: (t: Trip) => string };
    /** The scene of finding where to camp (src/settle.ts): two lines in the strip at most, so there's room to say how to go on. `hidden` and `found` are for a car you find. If you come in one, there are `look`, as you walk up to the view, and `seen`, for what's there up close: with `shouts` all over it, petals coming down in the colors of `petals`, or something floating by on the water (`adrift`, painted on (0, 0)). `dies`: the engine does, on the way in, and the car rolls the last stretch. */
    settle: { enter: string; hidden?: string; found?: string; look?: string; seen?: string; shouts?: string[]; petals?: number[]; adrift?: (g: Ctx) => void; dies?: true; /** Instead of the view, you walk up to the car under its sheet, and this is it with a corner lifted, painted around the middle of both its tiles. */ peek?: (g: Ctx, p: Palette, night: boolean) => void; /** Instead of the view, it's where you'll sleep that you look at, from where you got out, and with `seen` you run there. It's standing there already. */ runs?: true; /** Somebody who came along on the roof, and walks off once you've stopped: walking right, 70 by 64, standing on (36, 58). */ rider?: (g: Ctx, step: 0 | 1) => void; camp: string };
    /** What's said about the car under a sheet, in a `barn`. */
    covered?: (t: Trip) => string;
    /** Dad, when there's no call you have to hear (those are in src/talks/dad.ts). He can't hear you, so he never answers you. */
    radio: (t: Trip) => string;
    /** What Moose says here, instead of his usual lines (src/moose.ts). */
    moose?: { day: string[]; night: string[]; basket: string[]; /** Also said by day in the car, before and after it has doors. */ car?: { open: string[]; shut: string[] }; /** Also said under the tarp, at night. */ tarp?: string[] };
    /** What he says until your first morning here, and then that morning, with what you see as you wake up (`firstNight()` in src/rules/travel.ts). */
    fresh?: { day: string[]; night: string[]; basket: string[] };
    dawn?: { wake: string; moose: string[] };
    /** The same for Cumin (src/cumin.ts). */
    cumin?: { day: string[]; night: string[] };
    /** What he lies in, on his tile, painted under him, and then again over him with `front`. By day he naps in it. */
    dogBed?: (g: Ctx, night: boolean, front: boolean) => void;
    /** The same for Wren (AT_CAMP in src/wren.ts). `short`: when you're short of parts, in turn, and in the same breath as her offer. */
    wren?: { day: string[]; night: string[]; short: string[] };
    /** What they say here instead, once the car runs on what the still makes (`fueled` in the trip). */
    running?: Lately;
    /** And once Wren has built the new car, once that won't start, once the solar panel is home and the radio works, and once the car goes (src/rules/suv.ts). */
    built?: Lately;
    dead?: Lately;
    powered?: Lately;
    going?: Lately;
    /** What's left of the old one, in place of the car under its sheet: half of it on each of its tiles. */
    left?: (g: Ctx, half: 'coverL' | 'coverR', p: Palette, night: boolean) => void;
  };
  mechanic: Mechanic | Fitter | ShutGarage;
  shop: {
    who: Person;
    /** A line you have to stand in, the first time only (src/queue.ts). `waits`: said at the start and after each bend, and the last one at the front. `duck`: when you go under the rope, in turn. */
    queue?: { title: string; waits: string[]; duck: string[]; paint: (g: Ctx, w: number, h: number, night: boolean, half: number, lanes: readonly number[]) => void };
    hello: { day: string[]; night: string[] };
    /** Said instead, once the solar panel is home (`panel` in src/rules/suv.ts). */
    glad?: { day: string[]; night: string[] };
    /** Said instead, until you've asked about any of the goods that only this town has. */
    fresh?: { day: string; night: string };
    /** For everything sold here, and every upgrade from the towns before. Each says what the thing does, whether or not you can buy it now. `dark`: that, and why it isn't out by day, for what's only sold at night. `full`: when you can't carry more, instead of the usual line, which is about bottles. */
    pitch: Partial<Record<Ware, { name: string; line: string; dark?: string; full?: string }>>;
    swapNeeded: string; // the swap, when you could still use the part
    /** What came out of an unmarked crate, where they're sold. The duds are taken in turn. */
    crate?: { food: string; part: string; parts: string; scrap: string; duds: string[] };
    sold: Partial<Record<Ware, string>>; // an upgrade shows its item card instead
    notNow: { full: string; noParts: string };
    about: Partial<Record<Gear, { about: string; note: string }>>; // on the item card
  };
  wreck: { title: string; about: string; finds: Record<Scrounged, string[]> };
  /** `ready`: once all is done, where someone still has to clear the road. `clears` is who waits there, painted on (0, 0) in the street's units, and the scene that tapping it plays. `opened` comes up after that, not by itself. */
  road: { blocked: string; packed: string; ready?: string; clears?: { scene: 'clear' | 'heap' | 'round' | 'shade'; paint: (g: Ctx, p: Palette, night: boolean, t: Trip) => void }; /** Missing while nothing can open it. */ opened?: Item;
    /** A roundabout with this many zombies going around it, until the road is open. It's `up` from the foot of the place, and `middle` stands in the middle of it, on (0, 0). */ rounds?: { many: number; up: number; middle: (g: Ctx, p: Palette, night: boolean) => void } };
  /** On the map, before you've been. */
  pitch?: string;
  /** What's said on the way here, the first time. A `cue` changes the scenery from that line on: src/rides/ has what each one does. */
  ride?: { who: 'Moose' | 'Cumin' | 'Wren' | 'Dad' | 'You' | 'Hitchhiker'; text: (name: string, t: Trip) => string; cue?: Cue; /** A card that comes up as you go on from this line, the first time. */ tip?: 'hitchhiker' }[];
  /** The first thing said at camp when you get here. */
  arrive: string;
};

/** What everybody at camp says, instead, since something happened. */
type Lately = { moose: { day: string[]; night: string[]; basket: string[] }; cumin: { day: string[]; night: string[] }; wren: { day: string[]; night: string[] } };

/** All a town needs at first, while it's `closed` (src/rules/journey.ts): the way there and its camp. Cast it in LOOKS (`as TownLook`) until it has a street. */
export type CampLook = Pick<TownLook, 'state' | 'palette' | 'rain' | 'camp' | 'pitch' | 'ride' | 'arrive'>;
export const LOOKS: readonly TownLook[] = [FORKS, ABERDEEN, ASTORIA, PORTLAND, BEND, BURNS, BOISE as TownLook];
/** The town you're in. */
export const lookOf = (t: Trip) => LOOKS[t.town];
/** What they say there by now, if the latest thing that happened changed it. */
export const campNow = (t: Trip) => {
  const { running, built, dead, powered, going } = lookOf(t).camp;
  return (carGoes(t) ? going : undefined) ?? (t.panel ? powered : undefined) ?? (t.dead ? dead : undefined) ?? (t.suv ? built : undefined) ?? (t.fueled ? running : undefined);
};
/** What's said in the shop as you come in, in turn. */
export const shopHello = (t: Trip) => {
  const { hello, glad } = lookOf(t).shop;
  return ((t.panel && glad) || hello)[isNight(t.half) ? 'night' : 'day'];
};
