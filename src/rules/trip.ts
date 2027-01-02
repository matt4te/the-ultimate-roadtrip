// A trip: everything that's saved. Also how saves are read, and the backup code. No browser code here (src/save.ts has that).
import { BETTER, EXTRA_CASTS, MAX_GADGETS, stringHere, type Better } from './bench.ts';
import { CAR_JOBS, FITTINGS, REPAIRS, type Fitting } from './bike.ts';
import { goalsCall, readCalls, type Calls } from './calls.ts';
import { makeCamp, thingAt, withFire, type Camp, type Spot } from './camp.ts';
import { YOURS } from './cumin.ts';
import { closer, COMPANIONS, isTested, joined, leftTonight, newFriend, readFriend, type Companion, type Friend } from './friends.ts';
import { favorFor, openFavors, FAVORS, readFavors, type Favor, type Favors } from './favors.ts';
import { LEASHED } from './foil.ts';
import { GADGETS, noGadgets, type Gadget } from './gadgets.ts';
import { lessonFor, LESSONS, unlocked, type Lesson } from './lessons.ts';
import { LAST_OPEN, TOWNS } from './journey.ts';
import { readLook, type Look } from './look.ts';
import { WON_OVER } from './moose.ts';
import { brings, packs, pickOf, readPacks, type Packs } from './pack.ts';
import { readStops, type Stop } from './postcards.ts';
import { isAct, RAID_RULES, replay, type Act, type Kit, type Loot, type Raid } from './raid.ts';
import { CASTS } from './rod.ts';
import { SPECIAL, type Ware } from './shop.ts';
import { SITES, type Site } from './sites.ts';
import { MAX_JARS } from './still.ts';
import { readTips, type TipId } from './tips.ts';
import { GRADES, isDue, LIST, OVERTIME_TIER, RIDDEN, type Grade } from './wren.ts';

export const NAME_MAX = 12;
export const DEFAULT_NAME = 'Kiddo';

export type Trip = {
  v: 2;
  look: Look; // one of the ready-made ones, by number, in saves from v 1
  name: string;
  seed: number;
  half: number; // time, in half days (src/rules/camp.ts)
  town: number; // the one you're in, by its place in TOWNS (src/rules/journey.ts)
  reached: number; // the furthest one you've been to
  stops: (Stop | null)[]; // when you rode on from each town before the furthest, for its postcard (src/rules/postcards.ts). Null: from before those
  at: Spot; // where you stand in its camp
  place: Place; // where you are, when you're not on a raid
  stash: Stash; // what's at the camp
  bike: number; // how many of its repairs are done (src/rules/bike.ts)
  car: number; // the same, for the hatchback
  fitted: Fitting[]; // what's been added to it since (src/rules/bike.ts)
  crank: boolean; // you have the drawbridge's crank, from Aberdeen's sawmill
  kettle: boolean; // and the copper kettle, from Bend's brewery
  still: boolean; // which Wren has made into a still (src/rules/still.ts)
  brewing: number | null; // the half-day you last put food in it, until you've come for what it made
  fueled: boolean; // its first brew filled the car, which never needs any again
  jars: number; // of fuel, for the workbench
  strung: boolean; // you've taken your first piece from the ball of string in Burns, so you know to look for more
  string: number; // how many pieces you have, for the workbench (src/rules/bench.ts)
  carkey: boolean; // the SUV's, from Burns' coat check (src/rules/suv.ts)
  suv: boolean; // Wren has built it, and it's the car from then on
  dead: boolean; // and it wouldn't start, so the radio is silent
  gate: boolean; // Burns' shopkeeper has told you what's behind the gate
  panel: boolean; // and the solar panel from there is home. Once Wren has put it on her sidecar, that's `solar` in `fitted`, and this stays true
  packed: boolean; // supplies for the road out of the furthest town are packed (src/rules/milestones.ts)
  opened: boolean; // you've seen the card that says that road is open
  bottles: number; // bought ones, on top of those every raid starts with
  heads: number; // fish heads you own, from Astoria's shop
  batteries: number; // sets of them, from Portland's street. Each lasts one night raid, and goes in by itself
  gear: Gear[]; // upgrades that last
  better: Better[]; // which of your gear Wren has made a better version of (src/rules/bench.ts)
  gadgets: Record<Gadget, number>; // what she has made you to use up on raids (src/rules/gadgets.ts). From Bend on you pack them, or they stay home (src/rules/pack.ts)
  unlocked: Lesson[]; // the items you could have had by your last raid, in the order they came
  shops: number[]; // the towns whose shop you've been in, from Bend on
  favors: Favors; // how far each favor somebody asked you for is (src/rules/favors.ts)
  learned: Lesson[]; // the items whose cupboard you've got past on a raid (src/rules/lessons.ts)
  gifted: boolean; // she has given you what the first alarm clock takes
  pack: Packs | null; // your last picks of what comes along on raids, once Wren has made you the belt (src/rules/pack.ts)
  crates: number; // how many unmarked crates you've opened, which decides what's in the next (src/rules/shop.ts)
  looked: Ware[]; // the towns' own goods you've heard about in a shop, so they aren't marked as new any more (src/rules/shop.ts)
  rested: boolean; // you've slept since your last raid, which gives the next one an extra heart
  wins: number; // how many times you made it out of the gas station, which decides how hard it is
  won: Partial<Record<Site, number>>; // the same, for every other site
  raids: number; // how many you've set out on: each has its own layout
  raid: RaidLog | null; // the one you're on
  moose: number; // how far you've got with him: 0 not met, 1 glimpsed, 2 took your gift, 3 won over (src/rules/moose.ts)
  cumin: number; // the same with the dog: 0 to 3, and 3 is won over
  wren: number; // and with Wren: 0 not met, 1 she wants parts, 2 she wants more, 3 the tall bike is done, and she's at your camp (src/rules/wren.ts)
  handed: boolean; // she has the parts for the visit you're on, and hasn't got to the end of it
  grade: Grade | null; // what you gave her for it
  mate: Mate; // your last pick of who comes along on raids. mateOf() says who really can
  calls: Calls; // Dad's calls you've heard, or that hold nothing back (src/rules/calls.ts)
  tuned: number; // the half-day you last listened to the radio, plus one. 0: never
  tips: TipId[]; // the tutorial cards you've seen (src/rules/tips.ts)
  foundFood: boolean; // on top of what you set out with, for its card
  scenes: number[]; // the half-day of each scene of Moose and Cumin you've seen, in order (src/rules/together.ts)
  errands: number[]; // the same for Wren's own scenes with the two of them (src/rules/errands.ts)
  friends: Record<Companion, Friend>; // how close you are, once they've joined you (src/rules/friends.ts)
};
export type Mate = 'moose' | 'cumin' | 'nobody';
export type Place = 'camp' | 'town';
export type Gear = 'bat' | 'bag' | 'light' | 'coat' | 'rod' | 'lamp' | 'poles' | 'foil';
export type Stash = Record<Loot, number>;
/** A raid as it's saved: how it began and everything you did (src/rules/raid.ts). `paid` is the food it cost. */
export type RaidLog = { rules: number; seed: number; night: boolean; hungry: boolean; tier: number; site: Site; paid: number; kit?: Kit; moose?: number; crank?: boolean; kettle?: boolean; carkey?: boolean; panel?: boolean; string?: number; favor?: Favor; lesson?: Lesson; withMoose?: boolean; withCumin?: boolean; cumin?: number; wren?: number; parcel?: number; handed?: boolean; /** A set of batteries went in, and it's in the kit's `light` too. */ batteries?: boolean; acts: Act[] };

export const MATES: Mate[] = ['moose', 'cumin', 'nobody'];
export const LOOT: Loot[] = ['food', 'scrap', 'parts'];
export const GEAR: Gear[] = ['bat', 'bag', 'light', 'coat', 'rod', 'lamp', 'poles', 'foil'];
export const MAX_SPARE = 3; // how many bought bottles you can keep
export const MAX_HEADS = 4; // the same for fish heads
export const MAX_SETS = 3; // and for sets of batteries
const ELSEWHERE = (Object.keys(SITES) as Site[]).filter((s) => s !== 'gas');
export const RAID_FOOD = 1;
export const SLEEP_FOOD = 1;

export const cleanName = (text: unknown) => [...String(text ?? '').replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim() || DEFAULT_NAME;
const whole = (n: unknown, below = Number.MAX_SAFE_INTEGER) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) < below ? (n as number) : 0);

/** `look`: its parts, or the number of a ready-made one. */
export function newTrip(look: Look | number, name: string, seed: number): Trip {
  return { v: 2, look: readLook(look), name: cleanName(name), seed, half: 0, town: 0, reached: 0, stops: [], at: makeCamp(seed).start, place: 'camp', stash: { food: 3, scrap: 0, parts: 0 }, bike: 0, car: 0, fitted: [], crank: false, kettle: false, still: false, brewing: null, fueled: false, jars: 0, strung: false, string: 0, carkey: false, suv: false, dead: false, gate: false, panel: false, packed: false, opened: false, bottles: 0, heads: 0, batteries: 0, gear: [], better: [], gadgets: noGadgets(), unlocked: [], shops: [], favors: {}, learned: [], gifted: false, pack: null, crates: 0, looked: [], rested: false, wins: 0, won: {}, raids: 0, raid: null, moose: 0, cumin: 0, wren: 0, handed: false, grade: null, mate: 'moose', calls: {}, tuned: 0, tips: [], foundFood: false, scenes: [], errands: [], friends: { moose: newFriend(), cumin: newFriend(), wren: newFriend() } };
}

/** The camp you're at, or that belongs to the town you're in. */
export const campOf = (t: Pick<Trip, 'seed' | 'town'>): Camp => {
  const c = makeCamp(t.seed, t.town);
  return TOWNS[t.town].fire ? withFire(c) : c;
};

/** Turns whatever was saved into a trip that's safe to play, or null if it isn't one.
 *  When the shape changes: raise `v`, and convert the older ones here. Old saves and codes must always keep working. */
export function readTrip(raw: unknown): Trip | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Partial<Omit<Trip, 'v'>> & { v?: unknown };
  if (t.v !== 1 && t.v !== 2) return null;
  const trip = newTrip(readLook(t.look), cleanName(t.name), whole(t.seed));
  trip.half = whole(t.half);
  trip.town = whole(t.town, TOWNS.length); // missing from saves before you could leave Forks
  trip.reached = Math.max(trip.town, whole(t.reached, TOWNS.length));
  // A backup code from a practice link can be from a town that isn't open yet: you're put back where the road there starts. Only what comes from closed towns is reset
  const early = trip.reached > LAST_OPEN;
  if (early) trip.town = trip.reached = LAST_OPEN;
  trip.at = campOf(trip).start;
  const at = { x: whole(t.at?.x), y: whole(t.at?.y) };
  if (!thingAt(campOf(trip), at)) trip.at = at;
  if (t.place === 'town') trip.place = 'town'; // missing from saves before Forks had a street
  if (t.stash) for (const l of LOOT) trip.stash[l] = whole(t.stash[l]); // missing from the first saves, like the next two
  trip.bike = whole(t.bike, REPAIRS.length + 1); // missing from saves before the mechanic: nothing's fixed yet
  trip.car = whole(t.car, CAR_JOBS.length + 1); // missing from saves before Aberdeen
  if (Array.isArray(t.fitted)) trip.fitted = (Object.keys(FITTINGS) as Fitting[]).filter((f) => t.fitted!.includes(f)); // missing from saves before Astoria's mechanic had work
  trip.bottles = whole(t.bottles, MAX_SPARE + 1); // missing from saves before the shop, like the next one
  trip.heads = whole(t.heads, MAX_HEADS + 1); // missing from saves before Astoria's shop had goods of its own
  trip.batteries = whole(t.batteries, MAX_SETS + 1); // missing from saves before Portland's battery seller
  if (Array.isArray(t.gear)) trip.gear = GEAR.filter((g) => t.gear!.includes(g));
  // Missing from saves before Wren's workbench, like the next two
  if (Array.isArray(t.better)) trip.better = BETTER.filter((b) => t.better!.includes(b) && (b === 'bat' || trip.gear.includes(b)));
  for (const g of GADGETS) trip.gadgets[g] = whole(t.gadgets?.[g], MAX_GADGETS + 1);
  if (Array.isArray(t.unlocked)) trip.unlocked = [...new Set(t.unlocked)].filter((id) => LESSONS.includes(id));
  if (Array.isArray(t.shops)) trip.shops = TOWNS.flatMap((_, i) => (t.shops!.includes(i) ? [i] : []));
  if (Array.isArray(t.learned)) trip.learned = LESSONS.filter((id) => t.learned!.includes(id)); // missing from saves before the lessons: they're all still to come
  trip.gifted = t.gifted === true;
  trip.pack = readPacks(t.pack); // missing from saves before packing
  trip.crates = whole(t.crates); // missing from saves before Aberdeen sold them
  if (Array.isArray(t.looked)) trip.looked = SPECIAL.filter((id) => t.looked!.includes(id)); // missing from saves before goods were marked as new: they're pointed out once
  trip.rested = t.rested === true; // missing from saves before sleep gave a heart
  trip.raids = whole(t.raids);
  trip.stops = readStops(t.stops, trip); // missing from saves before the postcards: those have their cards, without the numbers
  trip.wins = whole(t.wins);
  for (const s of ELSEWHERE) if (whole(t.won?.[s])) trip.won[s] = whole(t.won![s]); // missing from saves before the grocery
  trip.favors = readFavors(t.favors, trip.won);
  // Missing from saves before the sawmill. If Aberdeen's road was open by then, it stays open
  trip.crank = t.crank === undefined ? trip.reached === 1 && t.opened === true : t.crank === true;
  trip.kettle = t.kettle === true; // missing from saves before the brewery
  // Missing from saves before the still, which takes the kettle
  trip.still = t.still === true && trip.kettle;
  trip.brewing = trip.still && Number.isInteger(t.brewing) && t.brewing! >= 0 && t.brewing! <= trip.half ? t.brewing! : null;
  trip.fueled = t.fueled === true && trip.still;
  trip.jars = trip.fueled ? whole(t.jars, MAX_JARS + 1) : 0;
  // Missing from saves before string, also from those in Burns already: it's waiting on its porch
  trip.strung = t.strung === true;
  trip.string = trip.strung ? whole(t.string) : 0;
  // Missing from saves before the SUV. Each takes the one before it
  trip.carkey = t.carkey === true;
  trip.suv = t.suv === true && trip.carkey;
  trip.dead = t.dead === true && trip.suv;
  trip.gate = t.gate === true && trip.dead;
  trip.panel = t.panel === true && trip.gate;
  if (!trip.panel || !trip.fitted.includes('sidecar')) trip.fitted = trip.fitted.filter((f) => f !== 'solar');
  trip.packed = t.packed === true; // missing from saves before the milestones
  trip.opened = t.opened === true; // missing from the first saves with milestones: they see the card once
  trip.moose = whole(t.moose, WON_OVER + 1); // missing from saves before he turned up
  trip.cumin = whole(t.cumin, 4); // missing from saves before the dog
  trip.wren = whole(t.wren, RIDDEN + 1); // missing from saves before Wren, like the next two
  trip.handed = t.handed === true && (trip.wren === 1 || trip.wren === 2);
  trip.grade = trip.wren === RIDDEN || t.raid ? (GRADES.find((g) => g === t.grade) ?? null) : null;
  // Missing from saves before Cumin came along: those have `bring`, whether Moose did, or are older still
  trip.mate = MATES.find((m) => m === t.mate) ?? ((t as { bring?: unknown }).bring === false ? 'nobody' : 'moose');
  trip.calls = readCalls(t.calls, trip); // missing from saves before the calls: nothing's held back then
  if (early) {
    trip.packed = trip.opened = true;
    for (let i = LAST_OPEN + 1; i < TOWNS.length; i++) delete trip.calls[goalsCall(i)]; // still to be heard, once you're really there
  }
  trip.tuned = whole(t.tuned, trip.half + 2);
  trip.foundFood = t.foundFood === true;
  trip.tips = readTips(t.tips); // missing from saves before the cards: none are shown then
  for (const who of COMPANIONS) trip.friends[who] = readFriend((t.friends as Partial<Trip['friends']> | undefined)?.[who], trip.half);
  if (Array.isArray(t.scenes)) trip.scenes = t.scenes.filter((h) => Number.isInteger(h) && h >= 0 && h <= trip.half); // missing from saves before Cumin's life at camp
  if (Array.isArray(t.errands)) trip.errands = t.errands.filter((h) => Number.isInteger(h) && h >= 0 && h <= trip.half); // missing from saves before Wren's scenes: none seen yet
  const log = t.raid as Partial<RaidLog> | null | undefined;
  if (log && Array.isArray(log.acts)) {
    // A raid begun under older rules would play out differently, so it's called off and its food given back
    if (log.rules !== RAID_RULES || !log.acts.every(isAct)) {
      trip.stash.food += whole(log.paid);
      trip.stash.parts += whole(log.parcel, LIST + 1); // and what you were bringing Wren
      trip.rested ||= whole(log.kit?.hearts) > 0; // and the night's rest
      if (log.batteries === true) trip.batteries = Math.min(trip.batteries + 1, MAX_SETS);
    }
    else {
      trip.raid = { rules: RAID_RULES, seed: whole(log.seed), night: !!log.night, hungry: !!log.hungry, tier: whole(log.tier, 3), site: ELSEWHERE.find((s) => s === log.site) ?? 'gas', paid: whole(log.paid), acts: log.acts };
      // Missing from raids begun before the shop: nothing extra was brought
      if (log.kit) {
        trip.raid.kit = { bottles: whole(log.kit.bottles), hits: whole(log.kit.hits), room: whole(log.kit.room), hearts: whole(log.kit.hearts) };
        // Only in raids you took them on
        for (const k of ['light', 'coat', 'rod', 'heads', 'quiet', 'poles', 'dark', 'tied', 'foil', ...GADGETS] as const) if (whole(log.kit[k])) trip.raid.kit[k] = whole(log.kit[k]);
      }
      // Missing from raids begun before Moose: he isn't in those, so they play out as they did
      if (log.moose !== undefined) trip.raid.moose = whole(log.moose, WON_OVER + 1);
      if (log.crank === true) trip.raid.crank = true;
      if (log.kettle === true) trip.raid.kettle = true;
      if (log.carkey === true) trip.raid.carkey = true;
      if (log.panel === true) trip.raid.panel = true;
      if (whole(log.string, 3)) trip.raid.string = whole(log.string, 3);
      const favor = (Object.keys(FAVORS) as Favor[]).find((id) => id === log.favor);
      if (favor) trip.raid.favor = favor; // missing from raids begun before those, and from most others
      const lesson = LESSONS.find((id) => id === log.lesson); // missing from raids begun before those, which go on as they were
      if (lesson) trip.raid.lesson = lesson;
      if (log.withMoose === true) trip.raid.withMoose = true;
      else if (log.withCumin === true) trip.raid.withCumin = true;
      if (log.cumin !== undefined) trip.raid.cumin = whole(log.cumin, YOURS + 1); // the same for Cumin
      if (log.wren !== undefined) trip.raid.wren = whole(log.wren, RIDDEN + 1); // and for Wren
      if (whole(log.parcel, LIST + 1)) trip.raid.parcel = whole(log.parcel, LIST + 1);
      if (log.handed === true) trip.raid.handed = true;
      if (log.batteries === true) trip.raid.batteries = true;
    }
  }
  return trip;
}

/** Sleeps until the next half-day, for an extra heart on the next raid (just the one, however long you sleep), or null without the food for it. A friend may leave you something (`leftTonight()` says what, if you ask before this). You can still raid hungry, so you're never stuck. */
export function sleep(t: Trip): Trip | null {
  if (t.stash.food < SLEEP_FOOD) return null;
  const up: Trip = { ...t, half: t.half + 1, rested: true, stash: { ...t.stash, food: t.stash.food - SLEEP_FOOD } };
  for (const left of Object.values(leftTonight(t))) {
    if (left && isTested(left)) up.gadgets = { ...up.gadgets, [left]: up.gadgets[left] + 1 };
    else if (left && left !== 'silly') up.stash[left]++;
    if (left === 'food') up.foundFood = true;
  }
  if (chargesTonight(t)) up.batteries = 1;
  return up;
}
/** The solar panel charges a set of batteries while you sleep through a day, if you have none. It works like a bought one. */
export const chargesTonight = (t: Trip) => t.panel && t.half % 2 === 0 && t.batteries === 0;

// ---- Raids ----
/** How often you've made it out of there with something. */
export const winsAt = (t: Trip, site: Site) => (site === 'gas' ? t.wins : (t.won[site] ?? 0));
/** Forks' sites stay gentle until you've made it out of them. Later towns' start a step harder, and are at their hardest after one win. */
export const tierFor = (wins: number, site: Site = 'gas') => (SITES[site].tough ? (wins < 1 ? 1 : 2) : wins < 1 ? 0 : wins < 3 ? 1 : 2);

/** A set of batteries goes into your light by itself, on any night raid you bring it on, for as long as you have some. */
export const usesBatteries = (t: Trip) => t.half % 2 === 1 && t.batteries > 0 && brings(t, 'light');
/** How many steps farther you see at night. The lamp replaces the flashlight: they don't add up. Batteries go in either, or in the light everybody starts with. */
const lightOf = (t: Trip) => (!brings(t, 'light') ? 0 : t.gear.includes('lamp') ? 2 : t.gear.includes('light') ? 1 : 0) + (usesBatteries(t) ? 1 : 0);

/** What your things add to a raid. The bat is as good as new every time. This is the only place that says what comes along: everything, or from Bend on what you've packed. */
export function kitOf(t: Trip): Kit {
  const poles = packs(t) && pickOf(t).hand === 'poles';
  const light = lightOf(t);
  return {
    bottles: brings(t, 'bottles') ? t.bottles : 0, hits: t.gear.includes('bat') && !poles ? 5 : 0, room: t.gear.includes('bag') ? 1 : 0, hearts: t.rested ? 1 : 0,
    ...(light ? { light } : {}),
    ...(t.gear.includes('coat') && brings(t, 'coat') ? { coat: 1 } : {}),
    ...(t.gear.includes('rod') && brings(t, 'rod') ? { rod: CASTS + (t.better.includes('rod') ? EXTRA_CASTS : 0) } : {}),
    ...(t.heads ? { heads: t.heads } : {}),
    ...(t.better.includes('bat') && !poles ? { quiet: 1 } : {}),
    ...(t.gear.includes('foil') && brings(t, 'foil') ? { foil: t.better.includes('foil') ? LEASHED : 1 } : {}),
    ...(t.better.includes('bag') ? { tied: 1 } : {}),
    ...(poles ? { poles: 1 } : {}),
    ...(t.half % 2 && !brings(t, 'light') ? { dark: 1 } : {}),
    ...Object.fromEntries(GADGETS.filter((g) => t.gadgets[g] && brings(t, g)).map((g) => [g, t.gadgets[g]])),
  };
}
/** How many you have after a raid: what stayed home, and what's left of those you brought. */
const leftOf = (had: number, brought: number, left: number) => had - brought + Math.min(brought, left);

/** Who could come along on a raid by now, and nobody last. Empty until Moose is won over: there's nothing to pick. */
export const matesOf = (t: Trip): Mate[] => (t.moose < WON_OVER ? [] : MATES.filter((m) => m !== 'cumin' || t.cumin >= YOURS));
/** Who does: your last pick, if they can. */
export const mateOf = (t: Trip): Mate => matesOf(t).find((m) => m === t.mate) ?? (t.moose < WON_OVER ? 'nobody' : 'moose');

/** The parts you take along for Wren, when it's the right time of day for them. Not in your bag, so nothing knocks them out of it. */
export const parcelFor = (t: Trip, site: Site) => (site === 'workshop' && isDue(t.wren, t.half % 2 === 1) && !t.handed ? Math.min(LIST, t.stash.parts) : 0);

/** Sets out: pays the food, or goes hungry with one heart less if there's none, so you can never be stuck. */
export function setOut(t: Trip, site: Site = 'gas'): Trip {
  const paid = Math.min(RAID_FOOD, t.stash.food);
  const raids = t.raids + 1;
  const mate = mateOf(t);
  const parcel = parcelFor(t, site);
  const string = stringHere(t);
  const lesson = lessonFor(t, site);
  const favor = favorFor(t, site);
  const raid: RaidLog = { rules: RAID_RULES, seed: (t.seed + Math.imul(raids, 7919)) >>> 0, night: t.half % 2 === 1, hungry: paid < RAID_FOOD, tier: site === 'workshop' && t.wren === 1 && isDue(t.wren, t.half % 2 === 1) ? OVERTIME_TIER : tierFor(winsAt(t, site), site), site, paid, kit: kitOf(t), ...(site === 'sawmill' && !t.crank ? { crank: true } : {}), ...(site === 'brewery' && !t.kettle ? { kettle: true } : {}), ...(site === 'dance' && !t.carkey ? { carkey: true } : {}), ...(site === 'farm' && !t.panel ? { panel: true } : {}), ...(string ? { string } : {}), ...(favor ? { favor } : {}), ...(lesson ? { lesson } : {}), ...(t.moose < WON_OVER ? { moose: t.moose } : mate === 'moose' ? { withMoose: true } : mate === 'cumin' ? { withCumin: true } : {}), ...(site === 'docks' && t.cumin < YOURS ? { cumin: t.cumin } : {}), ...(site === 'workshop' ? { wren: t.wren, ...(parcel ? { parcel } : {}), ...(t.handed ? { handed: true } : {}) } : {}), ...(usesBatteries(t) ? { batteries: true } : {}), acts: [] };
  return { ...t, raids, raid, unlocked: unlocked(t), rested: false, batteries: t.batteries - (usesBatteries(t) ? 1 : 0), stash: { ...t.stash, food: t.stash.food - paid, parts: t.stash.parts - parcel } };
}
export const openRaid = (log: RaidLog) => replay(log, log.acts);

/** Half a day later. If you left on your feet you're in town with the haul. If not, you wake up at camp without it.
 *  Either way you keep the bought bottles you didn't throw, the fish heads you didn't toss, and Wren's gadgets you didn't use. The free bottles go first.
 *  And however it went, Moose, Cumin and Wren remember, and going together brings you closer. Parts you didn't get to give her come home, and she keeps those you did. */
export function comeBack(t: Trip, r: Raid): Trip {
  const stash = { ...t.stash };
  if (r.over === 'left') for (const l of r.bag) stash[l]++;
  stash.parts += r.maker?.parcel ?? 0;
  const site = r.site ?? 'gas';
  const wins = winsAt(t, site) + (r.over === 'left' && (r.bag.length || r.gotKettle || r.gotCarKey || r.gotPanel || r.gotString) ? 1 : 0);
  const mate = t.raid?.withMoose ? 'moose' : t.raid?.withCumin ? 'cumin' : null;
  const kit = t.raid?.kit;
  const gadget = (g: Gadget) => leftOf(t.gadgets[g], kit ? Math.min(kit[g] ?? 0, t.gadgets[g]) : t.gadgets[g], r.gadgets[g]);
  const together = mate && joined(t, mate) ? closer(t, mate, 1) : t;
  // Once you've got past it you know, however the raid ended. If not, it's there again on the next one
  const learned = LESSONS.filter((id) => t.learned.includes(id) || (r.cupboard?.past && r.cupboard.item === id));
  // Brought home, it's yours to hand over. If not, it's there again next time. And after your first raid in a town, people start to ask
  const favors = openFavors(r.over === 'left' && r.favor && r.gotFavor ? { ...t.favors, [r.favor]: 'got' } : t.favors, site);
  return { ...together, learned, favors, ...(site === 'gas' ? { wins } : wins ? { won: { ...t.won, [site]: wins } } : {}), stash, foundFood: t.foundFood || stash.food > t.stash.food, crank: t.crank || (r.over === 'left' && !!r.gotCrank), kettle: t.kettle || (r.over === 'left' && !!r.gotKettle), carkey: t.carkey || (r.over === 'left' && !!r.gotCarKey), panel: t.panel || (r.over === 'left' && !!r.gotPanel), string: t.string + (r.over === 'left' ? r.gotString : 0), bottles: leftOf(t.bottles, kit ? Math.min(kit.bottles, t.bottles) : t.bottles, r.bottles), heads: Math.min(t.heads, r.heads), gadgets: Object.fromEntries(GADGETS.map((g) => [g, gadget(g)])) as Trip['gadgets'], moose: Math.max(t.moose, r.moose ?? 0), cumin: Math.max(t.cumin, r.cumin ?? 0), wren: Math.max(t.wren, r.wren ?? 0), handed: r.maker?.handed ?? t.handed, raid: null, place: r.over === 'left' ? 'town' : 'camp', half: t.half + 1 };
}

// ---- The backup code: the trip as text, with a checksum so half a code is refused ----
const HEAD = 'ROAD1';

function checksum(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}

export function makeCode(trip: Trip) {
  const body = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(trip))));
  return `${HEAD}.${checksum(body)}.${body}`;
}

export function readCode(text: string): Trip | null {
  const [head, sum, body] = text.replace(/\s/g, '').split('.');
  if (head !== HEAD || !body || checksum(body) !== sum) return null;
  try {
    return readTrip(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0)))));
  } catch {
    return null;
  }
}
