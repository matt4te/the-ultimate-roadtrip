// The friendship with a companion: what brings you closer, how close you can get by now, and what they leave you. Rules only, no visuals.
// The same for every companion. Their words are in src/talks/, and the panel in src/friends.ts.
import { hasBench, MAX_GADGETS } from './bench.ts';
import type { Fitting } from './bike.ts';
import { YOURS } from './cumin.ts';
import { dice } from './dice.ts';
import { WON_OVER } from './moose.ts';
import type { Loot } from './raid.ts';
import type { Trip } from './trip.ts';
import { RIDDEN } from './wren.ts';

export type Companion = 'moose' | 'cumin' | 'wren';
export const COMPANIONS: readonly Companion[] = ['moose', 'cumin', 'wren'];

/** It only ever grows. `level` is 1 to 5. */
export type Friend = {
  level: number;
  points: number; // towards the next level. Only a head start goes past what it takes
  talked: number | null; // the half-day of your last conversation
  fed: number | null; // and of the last snack
  built: number | null; // and of the last thing they built you that brought you closer. Only Wren does
  heard: string[]; // the conversations you've had, by id, the longest ago first
};
export const newFriend = (): Friend => ({ level: 1, points: 0, talked: null, fed: null, built: null, heard: [] });

export const TOP = 5;
const NEED = [8, 14, 18, 22]; // points to get from each level to the next
export const LIKED = 2; // for a reply they like
export const SNACK_FOOD = 1;
export const HEATER_PUSH = 9; // Moose's heater in the car: half of what his fourth level takes
export const HELMET_PUSH = 7; // Cumin's helmet: half of what his third takes. Never more than the heater's, which is as far past a level as a save may be
const GIFTS_FROM = 2; // the level they start leaving you things

/** What Wren was “only testing”. */
export type Tested = 'alarm' | 'marbles';
const TESTED: readonly Tested[] = ['alarm', 'marbles'];
export const isTested = (g: Gift): g is Tested => (TESTED as readonly Gift[]).includes(g);
/** `silly`: a stick, say. It's only words, and nothing goes in the stash. */
export type Gift = Loot | Tested | 'silly';

const BONDS: Record<Companion, {
  joined: (t: Trip) => boolean;
  /** The town, by its place in TOWNS, that opens each level. Null: not written yet. A level needs its story in src/talks/ too. */
  opens: readonly (number | null)[];
  /** How often they leave you something as you sleep, at that level, and what it's picked from. */
  gives: (level: number) => { odds: number; from: readonly Gift[] };
}> = {
  moose: { joined: (t) => t.moose >= WON_OVER, opens: [0, 0, 1, 2, null], gives: (level) => ({ odds: level < 4 ? 1 / 3 : 1 / 2, from: level < 3 ? ['food', 'scrap'] : ['food', 'scrap', 'parts'] }) },
  cumin: { joined: (t) => t.cumin >= YOURS, opens: [2, 2, null, null, null], gives: () => ({ odds: 1 / 4, from: ['silly', 'silly', 'silly', 'silly', 'food', 'scrap'] }) }, // useful one time in three
  wren: { joined: (t) => t.wren >= RIDDEN, opens: [3, 3, 4, null, null], gives: (level) => ({ odds: 1 / 4, from: level < 3 ? ['scrap'] : ['scrap', 'scrap', 'scrap', 'scrap', ...TESTED] }) },
};

/** A conversation. They say `line`, you pick a reply, and they answer. They like one of the replies. */
export type Talk = { id: string; when?: 'day' | 'night'; town?: number; /** The last town where it still makes sense. */ until?: number; /** Only with this in the car. */ fitted?: Fitting; /** Only where Wren's workbench is up. */ bench?: true; /** Only once she has built the still. */ still?: true; /** Only until this level. */ below?: number; /** Only from this level on. */ from?: number; line: string; replies: readonly Reply[] };
export type Reply = { say: string; back: string; liked?: true };
/** What they tell you when you get closer: line by line. Any of your replies leads to the next one. */
export type Story = readonly { line: string; replies: readonly string[] }[];

export const joined = (t: Trip, who: Companion) => BONDS[who].joined(t);
export const needed = (level: number) => NEED[level - 1] ?? 0;

/** Whether you can get any closer, as far as you've come. */
export function canGrow(t: Trip, who: Companion) {
  const town = BONDS[who].opens[t.friends[who].level] ?? null; // counted from 0, so this is the next level's
  return joined(t, who) && town !== null && t.reached >= town;
}
/** They have something to tell you, and then you're a level closer. */
export const isReady = (t: Trip, who: Companion) => canGrow(t, who) && t.friends[who].points >= needed(t.friends[who].level);

const set = (t: Trip, who: Companion, part: Partial<Friend>): Trip => ({ ...t, friends: { ...t.friends, [who]: { ...t.friends[who], ...part } } });

/** A bit closer. What doesn't fit in this level is lost. */
export function closer(t: Trip, who: Companion, points: number): Trip {
  if (!canGrow(t, who)) return t;
  const f = t.friends[who];
  return set(t, who, { points: Math.max(f.points, Math.min(needed(f.level), f.points + points)) });
}

/** A big push, of which nothing is lost: what doesn't fit in this level counts for the next, and if that isn't open yet, it waits. */
export function headStart(t: Trip, who: Companion, points: number): Trip {
  const f = t.friends[who];
  return joined(t, who) && f.level < TOP ? set(t, who, { points: f.points + points }) : t;
}

/** You've heard their story. What a head start had left over comes along. */
export function levelUp(t: Trip, who: Companion): Trip | null {
  if (!isReady(t, who)) return null;
  const { level, points } = t.friends[who];
  return set(t, who, { level: level + 1, points: level + 1 < TOP ? points - needed(level) : 0 });
}

// ---- Once each half-day ----
export const canTalk = (t: Trip, who: Companion) => joined(t, who) && t.friends[who].talked !== t.half;

/** What they want to talk about now, or null if you've talked already. What's new in the car or on the workbench first, then what a new level brought, then this town's, then new ones, then the one from longest ago. */
export function nextTalk(t: Trip, who: Companion, talks: readonly Talk[]): Talk | null {
  if (!canTalk(t, who)) return null;
  const { heard, level } = t.friends[who];
  const now = talks.filter((k) => (!k.when || (k.when === 'night') === (t.half % 2 === 1)) && (k.town === undefined || k.town === t.town) && t.town <= (k.until ?? Infinity) && (!k.fitted || t.fitted.includes(k.fitted)) && (!k.bench || hasBench(t)) && (!k.still || t.still) && level < (k.below ?? Infinity) && level >= (k.from ?? 1));
  const fresh = now.filter((k) => !heard.includes(k.id));
  return fresh.find((k) => k.fitted || k.bench || k.still) ?? fresh.find((k) => k.from) ?? fresh.find((k) => k.town !== undefined) ?? fresh[0] ?? now.sort((a, b) => heard.indexOf(a.id) - heard.indexOf(b.id))[0] ?? null;
}

export function talked(t: Trip, who: Companion, id: string, liked: boolean): Trip {
  if (!canTalk(t, who)) return t;
  const heard = [...t.friends[who].heard.filter((h) => h !== id), id];
  return closer(set(t, who, { talked: t.half, heard }), who, liked ? LIKED : 1);
}

/** Only when it brings you closer: food is too dear to waste. */
export const canFeed = (t: Trip, who: Companion) => canGrow(t, who) && !isReady(t, who) && t.friends[who].fed !== t.half && t.stash.food >= SNACK_FOOD;
export function feed(t: Trip, who: Companion): Trip | null {
  if (!canFeed(t, who)) return null;
  return closer(set({ ...t, stash: { ...t.stash, food: t.stash.food - SNACK_FOOD } }, who, { fed: t.half }), who, 1);
}

/** Wren has just built you something, at her workbench or on the car: that brings you closer, once a half-day. She can't come on raids. */
export const builtYou = (t: Trip): Trip => (joined(t, 'wren') && t.friends.wren.built !== t.half ? closer(set(t, 'wren', { built: t.half }), 'wren', 1) : t);

/** What they left by your bed while you slept, if anything. `t` has what you went to sleep with, but `t.half` is when you wake up: leftTonight() sees to that. The same however often you try.
 *  Scrap instead of a gadget, if you have all you can keep of that one. */
export function leftFor(t: Trip, who: Companion): Gift | null {
  const { level } = t.friends[who];
  if (!joined(t, who) || level < GIFTS_FROM) return null;
  const d = dice(t.seed, `gift ${who} ${t.half}`);
  const { odds, from } = BONDS[who].gives(level);
  const gift = d.next() < odds ? d.pick(from) : null;
  return gift && isTested(gift) && t.gadgets[gift] >= MAX_GADGETS ? 'scrap' : gift;
}
/** What everybody leaves if you go to sleep now. Ask before sleep(), which puts it with your things. */
export function leftTonight(t: Trip): Record<Companion, Gift | null> {
  const up = { ...t, half: t.half + 1 };
  return { moose: leftFor(up, 'moose'), cumin: leftFor(up, 'cumin'), wren: leftFor(up, 'wren') };
}

// ---- Saves ----
/** From whatever was saved. Missing from saves before friendships: you start at the first level. */
export function readFriend(raw: unknown, half: number): Friend {
  const f = newFriend();
  if (!raw || typeof raw !== 'object') return f;
  const r = raw as Partial<Record<keyof Friend, unknown>>;
  const whole = (n: unknown, from: number, to: number): n is number => Number.isInteger(n) && (n as number) >= from && (n as number) <= to;
  if (whole(r.level, 1, TOP)) f.level = r.level;
  if (whole(r.points, 0, f.level < TOP ? needed(f.level) + HEATER_PUSH : 0)) f.points = r.points;
  if (whole(r.talked, 0, half)) f.talked = r.talked;
  if (whole(r.fed, 0, half)) f.fed = r.fed;
  if (whole(r.built, 0, half)) f.built = r.built; // missing from saves before Wren's friendship
  if (Array.isArray(r.heard)) f.heard = [...new Set(r.heard.filter((h): h is string => typeof h === 'string'))];
  return f;
}
