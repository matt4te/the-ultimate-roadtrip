// Learning a new item by using it: the first raid after you unlock one has a cupboard in a wall, with somebody in front of it whom only that item moves.
// You get one of them for that raid, on loan, so it takes no loop. All you can miss is what's in the cupboard. It's in a wall, so it changes nothing about who sees or gets where.
// To add one: its id in LESSONS, when it's unlocked in ready(), where it can't be taught in teaches(), and what he goes after in CALLS. The words and pictures are in src/lessons.ts. Rules only, no visuals.
import { hasBench } from './bench.ts';
import { DIRS, STEP, type Spot } from './camp.ts';
import { dice } from './dice.ts';
import { standing } from './figures.ts';
import { foamy } from './foam.ts';
import { HEAR_ALARM, HEAR_BANG, HEAR_TOY, type Gadget } from './gadgets.ts';
import { COLS, flood, idx, open, same, spot, steps, tileAt, type Event, type Loot, type Raid, type Zombie } from './raid.ts';
import type { Site } from './sites.ts';
import { treads } from './traps.ts';
import type { Trip } from './trip.ts';

/** Those with a lesson, in the order you usually get them. */
export const LESSONS = ['alarm', 'foam', 'bell', 'rocket', 'toy'] as const satisfies readonly Gadget[];
export type Lesson = (typeof LESSONS)[number];
/** The cupboard. `up`: whoever was in front of it has heard what he was waiting for, and leaves as soon as there's room. `past`: it's yours to search. */
export type Cupboard = { item: Lesson; at: Spot; up: Spot | null; past: boolean };

// ---- Which one is next ----
/** You could have one of your own by now. What a shop sells, only once you've bought it. */
const ready = (t: Trip, id: Lesson) => ({ alarm: hasBench(t) && t.gifted, foam: hasBench(t) && !!t.won.brewery, bell: t.gadgets.bell > 0, rocket: hasBench(t) && t.fueled, toy: hasBench(t) && t.fueled })[id];
/** Whether it can be used there at all. If not, it waits for a raid where it can, and another may go first. */
const teaches = (id: Lesson, site: Site, _night: boolean) => id !== 'foam' || site !== 'brewery'; // the taps there would do it too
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
  r.gadgets[item]++;
}
/** What each of them goes after, and from how many steps. The foam is for getting past somebody who stays. He hears the bell farther than zombies do: he's been listening for one. */
const CALLS: Partial<Record<Lesson, { from: Extract<Event, { t: 'noise' }>['from']; far: number }>> = { alarm: { from: 'alarm', far: HEAR_ALARM }, rocket: { from: 'bang', far: HEAR_BANG }, toy: { from: 'toy', far: HEAR_TOY }, bell: { from: 'jingle', far: 9 } };
/** Whether what he's waiting for would reach him from there. */
export const inEarshot = (c: Cupboard, s: Spot) => steps(c.at, s) <= (CALLS[c.item]?.far ?? 0);
/** Whether he's still in the way, and you still have what moves him. */
export const waiting = (r: Raid) => (r.cupboard && !r.cupboard.up && !r.cupboard.past && r.gadgets[r.cupboard.item] ? r.cupboard : null);
/** In the foam, right in front of him: he sees nothing, and you reach past. */
export const canReachPast = (r: Raid) => r.cupboard?.item === 'foam' && !r.cupboard.past && same(r.at, inFront(r.cupboard)) && foamy(r, r.at);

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
  const call = ev.find((e) => e.t === 'noise' && e.from === CALLS[c.item]?.from && inEarshot(c, e.at));
  if (!c.up && call) {
    c.up = call.at;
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
