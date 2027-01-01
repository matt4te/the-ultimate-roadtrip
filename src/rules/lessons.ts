// Learning a new item by using it: the first raid after you unlock one has a cupboard in a wall, with somebody in front of it whom only that item moves.
// You get one of them for that raid, on loan, so it takes no loop. All you can miss is what's in the cupboard. It's in a wall, so it changes nothing about who sees or gets where.
// To add one: its id in LESSONS, when it's unlocked in ready(), where it can't be taught in teaches(), and what he goes after in calls(), unless he stays (STAYS_PUT). The words and pictures are in src/lessons.ts. Rules only, no visuals.
import { hasBench, STRING_TOWN } from './bench.ts';
import { DIRS, STEP, type Spot } from './camp.ts';
import { dice } from './dice.ts';
import { standing } from './figures.ts';
import { foamy } from './foam.ts';
import { FIRE_CALLS } from './farm.ts';
import { BLIND, HEAR_ALARM, HEAR_BANG, HEAR_RATTLE, HEAR_TOY, THROWS, type Gadget } from './gadgets.ts';
import { COLS, flood, idx, open, same, spot, steps, tileAt, HEAR_BOTTLE, type Event, type Loot, type Raid, type Zombie } from './raid.ts';
import type { Site } from './sites.ts';
import { treads } from './traps.ts';
import type { Trip } from './trip.ts';

/** Those with a lesson, in the order you usually get them. */
export const LESSONS = ['alarm', 'foam', 'bell', 'rocket', 'toy', 'fire', 'cans', 'yoyo', 'foil', 'flash'] as const satisfies readonly (Gadget | 'foil')[];
export type Lesson = (typeof LESSONS)[number];
/** The cupboard. `up`: whoever was in front of it has heard what he was waiting for, and leaves as soon as there's room. `past`: it's yours to search. `knocks`: how often the doorman has heard the bottle on a string. `dazed`: turns he still sees spots for. */
export type Cupboard = { item: Lesson; at: Spot; up: Spot | null; past: boolean; knocks?: number; dazed?: number };

// ---- Which one is next ----
/** You could have one of your own by now. What a shop sells, only once you've bought it. */
const ready = (t: Trip, id: Lesson) => ({ alarm: hasBench(t) && t.gifted, foam: hasBench(t) && !!t.won.brewery, bell: t.gadgets.bell > 0, rocket: hasBench(t) && t.fueled, toy: hasBench(t) && t.fueled,
  fire: hasBench(t) && t.fueled && t.reached >= STRING_TOWN, cans: hasBench(t) && t.strung, yoyo: hasBench(t) && t.strung, foil: t.gear.includes('foil'), flash: t.gadgets.flash > 0 })[id];
/** Whether it can be used there at all. If not, it waits for a raid where it can, and another may go first. */
const teaches = (id: Lesson, site: Site, night: boolean) => (id === 'foam' ? site !== 'brewery' : id !== 'fire' || night); // the taps there would do it too, and a fire can is for the night
/** All you've had a chance to have, in the order it came. `trip.unlocked` is this as of your last raid. */
export const unlocked = (t: Trip): Lesson[] => [...t.unlocked, ...LESSONS.filter((id) => !t.unlocked.includes(id) && ready(t, id))];
/** The one for the next raid there, if any: the newest goes first, and the rest wait for later raids. Never two at once. */
export const lessonFor = (t: Trip, site: Site): Lesson | null => unlocked(t).filter((id) => !t.learned.includes(id) && teaches(id, site, t.half % 2 === 1)).at(-1) ?? null;

// ---- On a raid ----
/** The tile in front of it, where he sits. */
export const inFront = (c: Cupboard): Spot => ({ x: c.at.x, y: c.at.y + 1 });
/** Puts it in a wall, once everything else is settled, so the raid is the same as without it. */
export function addLesson(r: Raid) {
  const item = r.lesson;
  if (!item) return;
  const d = dice(r.seed, 'lesson');
  const near = flood(r.tiles, [idx(r.at)], () => false);
  // Never on a dance floor, where a step into him would be a step of the dance
  const fits = (i: number) => r.tiles[i] === '#' && spot(i).y < 8 && near.has(i + COLS) && !['c', 'H', 'E', '='].includes(r.tiles[i + COLS]);
  const all = r.tiles.flatMap((_, i) => (fits(i) ? [i] : []));
  // Not right beside the vending machine, or they'd look like a pair
  const apart = all.filter((i) => !DIRS.some((d) => tileAt(r, { x: spot(i).x + STEP[d].x, y: spot(i).y + STEP[d].y }) === 'J'));
  const at = d.pick(apart.length ? apart : all);
  const prize: Loot = d.pick(['food', 'scrap'] as const);
  r.tiles[at] = 'z';
  r.finds[at] = [prize, prize];
  r.cupboard = { item, at: spot(at), up: null, past: false };
  if (item === 'foil') r.spreads = Math.max(r.spreads, 1); // it's your own, and this time it needs no loop
  else r.gadgets[item]++;
}
/** What each of them goes after, and from how many steps. `times`: how often he has to hear it. Looked up when it's needed, since raid.ts and this file import each other. He hears the bell farther than zombies do: he's been listening for one. */
const calls = (): Partial<Record<Lesson, { from: Extract<Event, { t: 'noise' }>['from'] | 'lit' | 'spread'; far: number; times?: number }>> => ({ alarm: { from: 'alarm', far: HEAR_ALARM }, rocket: { from: 'bang', far: HEAR_BANG }, toy: { from: 'toy', far: HEAR_TOY }, bell: { from: 'jingle', far: 9 },
  cans: { from: 'rattle', far: HEAR_RATTLE }, yoyo: { from: 'clonk', far: HEAR_BOTTLE, times: THROWS }, fire: { from: 'lit', far: FIRE_CALLS }, foil: { from: 'spread', far: FIRE_CALLS } });
/** These are for getting past somebody who stays. */
export const STAYS_PUT: readonly Lesson[] = ['foam', 'flash'];
/** Whether what he's waiting for would reach him from there. */
export const inEarshot = (c: Cupboard, s: Spot) => steps(c.at, s) <= (calls()[c.item]?.far ?? 0);
/** Whether he's still in the way, and you still have what moves him. */
export const waiting = (r: Raid) => (r.cupboard && !r.cupboard.up && !r.cupboard.past && left(r, r.cupboard.item) ? r.cupboard : null);
/** Also what's out already, and can be used again. */
const left = (r: Raid, id: Lesson) => (id === 'foil' ? r.spreads > 0 : r.gadgets[id] > 0 || (id === 'cans' && !!r.cans) || (id === 'yoyo' && r.yoyo > 0));
/** Right in front of him, in the foam or while he sees spots: you reach past. */
export const canReachPast = (r: Raid) => !!r.cupboard && !r.cupboard.past && same(r.at, inFront(r.cupboard)) && (r.cupboard.item === 'foam' ? foamy(r, r.at) : !!r.cupboard.dazed);

const opens = (r: Raid, c: Cupboard) => {
  r.tiles = r.tiles.map((t, i) => (i === idx(c.at) ? 'i' : t));
  c.past = true;
};
/** You walk into him. Says whether that took a turn. */
export function guarded(r: Raid, ev: Event[]) {
  const c = r.cupboard!;
  if (!canReachPast(r)) return ev.push({ t: 'guarded', at: c.at }), false;
  opens(r, c);
  ev.push({ t: 'reachedpast', at: c.at });
  return true;
}
/** After the noises of a turn, and before the zombies move. Nothing else you do moves him, and it's never undone. */
export function lessonTurn(r: Raid, ev: Event[]) {
  const c = r.cupboard;
  if (!c || c.past) return;
  if (ev.some((e) => e.t === 'dazzled')) c.dazed = BLIND; // the next turns are yours
  else if (c.dazed) c.dazed--;
  const call = calls()[c.item];
  const heard = call && ev.flatMap((e) => ((e.t === 'noise' ? e.from : e.t) === call.from && 'at' in e && inEarshot(c, e.at) ? [e.at] : []))[0];
  if (heard && !c.up && call.times) ev.push({ t: 'counted', at: c.at, n: (c.knocks = (c.knocks ?? 0) + 1) });
  if (!c.up && heard && (c.knocks ?? 1) >= (call.times ?? 1)) {
    c.up = heard;
    ev.push({ t: 'overslept', at: c.at });
  }
  const to = inFront(c);
  if (!c.up || same(r.at, to) || !open(tileAt(r, to)) || standing(r, to) || r.zombies.some((z) => same(z.at, to))) return; // he waits for room to get out
  const z: Zombie = { id: r.nextId++, at: to, face: 'S', hp: 2, mood: 'curious', pace: true, goal: c.up, timer: 3, stun: 0, lured: true, braced: 0, knows: false, late: true };
  r.zombies.push(z);
  opens(r, c);
  ev.push({ t: 'offtowork', id: z.id, at: to });
  treads(r, z, ev);
}
