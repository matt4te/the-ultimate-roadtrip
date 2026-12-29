// The sea lions at the docks: they lie across the best ways, bark when someone comes close, and follow food.
// Nothing hurts them, they hurt nobody, and nobody gets past one. Rules only, no visuals (src/scenes/Raid.ts has those).
import { DIRS, STEP, type Spot } from './camp.ts';
import { callsDog, DOG } from './cumin.ts';
import { dice } from './dice.ts';
import { canReach, chokes, clearLine, hiding, idx, noise, open, same, spot, steps, takeOut, THROW_RANGE, tileAt, wayTo, type Event, type Raid } from './raid.ts';

export const BARK_NEAR = 2; // by day, one barks at whoever comes this close
export const HEAR_BARK = 8;
const BARK_REST = 3; // turns before the same one barks again
export const MEAL = 8; // turns it's busy with your food
export const ASIDE = 8; // turns it stays out of the way once Cumin has come through
const GIVES_UP = 8; // turns it waits when something's in its way to the food
/** By night they're hard to shift: only one comes, from close by, and slowly. */
const SMELL = { day: 6, night: 3 }; // how far off they notice food, in steps along the planks
const COMERS = { day: 2, night: 1 };

export type Lion = {
  id: number; at: Spot;
  home: Spot; // it always goes back there. That way they can never shut you in for good: fairRaid() checks their homes
  mood: 'asleep' | 'going' | 'eating' | 'back' | 'aside'; // aside: out of Cumin's way, mostly in the water
  goal: Spot | null; // the food it's after
  timer: number; // turns left of eating, of staying aside, or of waiting for its way to clear
  near: number[]; // who's close by already, by number, 0 being you and DOG Cumin: it barks only when someone comes
  rest: number; // turns until it can bark again
};

export const lionAt = (r: Pick<Raid, 'lions'>, s: Spot) => r.lions.find((l) => same(l.at, s));
const time = (r: Raid) => (r.night ? 'night' : 'day');

/** Whoever is close enough for it to bark at, by day. */
const closeTo = (r: Raid, l: Lion) => [
  ...(!hiding(r) && steps(r.at, l.at) <= BARK_NEAR ? [0] : []),
  ...r.zombies.filter((z) => steps(z.at, l.at) <= BARK_NEAR).map((z) => z.id),
  ...(callsDog(r, l.at) ? [DOG] : []),
];
/** Every tile where one would bark at you. By night there are none: you'd have to walk right into it. */
export const touchy = (r: Raid) =>
  r.night ? [] : r.tiles.flatMap((t, i) => (open(t) && r.lions.some((l) => l.mood === 'asleep' && steps(spot(i), l.at) <= BARK_NEAR) && !lionAt(r, spot(i)) ? [i] : []));

/** Whether everything is still in reach with them lying where they do, and no zombie could cut you off. */
export function lionsFair(r: Raid) {
  if (!r.lions.length) return true;
  const tiles = r.tiles.map((t, i) => (r.lions.some((l) => idx(l.home) === i) ? ('~' as const) : t));
  return canReach({ tiles, at: r.at }) && !chokes(tiles).length;
}

/** Lays them across the planks, on tiles with a way on at two opposite sides: first where the way round is longest. */
export function addLions(r: Raid, n: number, attempt: number) {
  const d = dice(r.seed, `sea lions${attempt}`);
  const from = (skip: number) => {
    const far = new Map([[idx(r.at), 0]]);
    for (const [i, n] of far)
      for (const s of DIRS.map((d) => ({ x: spot(i).x + STEP[d].x, y: spot(i).y + STEP[d].y })))
        if (open(tileAt(r, s)) && idx(s) !== skip && !far.has(idx(s))) far.set(idx(s), n + 1);
    return [...far.values()].reduce((a, b) => a + b, 0);
  };
  const free = from(-1);
  const across = r.tiles.flatMap((t, i) => {
    if (t !== ',' || spot(i).y > 8) return [];
    const [N, E, S, W] = DIRS.map((d) => open(tileAt(r, { x: spot(i).x + STEP[d].x, y: spot(i).y + STEP[d].y })));
    return (N && S && !E && !W) || (E && W && !N && !S) ? [i] : [];
  });
  const worth = new Map(across.map((i) => [i, from(i) - free + d.next() * 25]));
  for (const i of across.sort((a, b) => worth.get(b)! - worth.get(a)!)) {
    if (r.lions.length >= n) return;
    const at = spot(i);
    if (r.lions.some((l) => steps(l.at, at) < 4)) continue;
    r.lions.push({ id: r.lions.length + 1, at, home: at, mood: 'asleep', goal: null, timer: 0, near: [], rest: 0 });
    if (!lionsFair(r)) r.lions.pop();
  }
}

// ---- Tossing food ----
/** How many times you could toss something: the fish heads you brought, which go first, then real food. */
export const baits = (r: Raid) => r.heads + r.bag.filter((l) => l === 'food').length;

/** Who'd come for food on this tile: the nearest ones that aren't busy with some already. */
export function comers(r: Raid, s: Spot) {
  const far = new Map([[idx(s), 0]]);
  for (const [i, n] of far)
    if (n < SMELL[time(r)])
      for (const d of DIRS) {
        const o = { x: spot(i).x + STEP[d].x, y: spot(i).y + STEP[d].y };
        if (open(tileAt(r, o)) && !far.has(idx(o))) far.set(idx(o), n + 1);
      }
  return r.lions
    .filter((l) => (l.mood === 'asleep' || l.mood === 'back') && far.has(idx(l.at)))
    .sort((a, b) => far.get(idx(a.at))! - far.get(idx(b.at))! || a.id - b.id)
    .slice(0, COMERS[time(r)]);
}
/** Whether food would reach this tile, and bring one: so none is ever wasted. */
export const canToss = (r: Raid, s: Spot) =>
  baits(r) > 0 && !r.over && [',', '.'].includes(tileAt(r, s)) && !same(s, r.at) && !r.zombies.some((z) => same(z.at, s)) &&
  Math.hypot(s.x - r.at.x, s.y - r.at.y) <= THROW_RANGE && clearLine(r, r.at, s) && comers(r, s).length > 0;

export function toss(r: Raid, s: Spot, ev: Event[]) {
  if (!canToss(r, s)) return false;
  const who = comers(r, s);
  const fish = r.heads > 0;
  if (fish) r.heads--;
  else takeOut(r, 'food');
  for (const l of who) Object.assign(l, { mood: 'going', goal: s, timer: GIVES_UP });
  ev.push({ t: 'tossed', at: s, n: who.length, ...(fish ? { fish: true as const } : {}) });
  return true;
}

// ---- Their part of a turn ----
function bark(r: Raid, l: Lion, by: Spot, you: boolean, ev: Event[], dog = false) {
  l.rest = BARK_REST;
  ev.push({ t: 'bark', at: l.at, by, you, ...(dog ? { dog: true as const } : {}) });
  noise(r, l.at, HEAR_BARK, 'bark', ev);
}

/** You walked into one. By day it has barked already, and just lies there. By night, that's what wakes it. Says whether it took a turn. */
export function bump(r: Raid, l: Lion, ev: Event[]) {
  if (!r.night || l.mood !== 'asleep' || l.rest) return ev.push({ t: 'budge', at: l.at }), false;
  bark(r, l, r.at, true, ev);
  return true;
}

/** Cumin comes through. It rolls into the water beside it, or failing that to the nearest free tile off his way, and goes home later. */
export function rollOff(r: Raid, l: Lion, sides: Spot[], way: Spot[], ev: Event[]) {
  const free = (s: Spot) => (tileAt(r, s) === '~' || [',', '.'].includes(tileAt(r, s))) && !same(s, r.at) && !lionAt(r, s) && !r.zombies.some((z) => same(z.at, s)) && !way.some((w) => same(w, s));
  const rest = r.tiles.map((_, i) => spot(i)).sort((a, b) => steps(a, l.at) - steps(b, l.at) || idx(a) - idx(b));
  const to = [...sides.filter((s) => tileAt(r, s) === '~'), ...sides, ...rest].find(free);
  if (!to) return;
  ev.push({ t: 'aside', at: l.at });
  Object.assign(l, { at: to, mood: 'aside', goal: null, timer: ASIDE + 1 }); // this turn counts too
}

function shuffle(r: Raid, l: Lion, to: Spot) {
  const solid = (s: Spot) => same(s, r.at) || r.zombies.some((z) => same(z.at, s));
  const d = wayTo(r, l.at, to, (s) => solid(s) || !!lionAt(r, s)) ?? wayTo(r, l.at, to, solid);
  if (!d) return false;
  const next = { x: l.at.x + STEP[d].x, y: l.at.y + STEP[d].y };
  if (solid(next)) return false;
  const other = lionAt(r, next);
  if (other) {
    // Two on their way home squeeze past each other, or they'd wait for ever
    if (l.mood !== 'back' || other.mood !== 'back') return false;
    other.at = l.at;
  }
  l.at = next;
  return true;
}

export function lionsTurn(r: Raid, ev: Event[]) {
  for (const l of r.lions) {
    const slow = r.night && r.turn % 2 === 1;
    if (l.mood === 'eating' && !--l.timer) {
      Object.assign(l, { mood: 'back', goal: null });
      ev.push({ t: 'fed', at: l.at });
    } else if (l.mood === 'aside' && !--l.timer) l.mood = 'back';
    else if (l.mood === 'going' && !slow) {
      const goal = l.goal!;
      const moved = !same(l.at, goal) && shuffle(r, l, goal);
      const other = lionAt(r, goal);
      if (same(l.at, goal) || (steps(l.at, goal) === 1 && other)) {
        // On the food, or beside the one that got there first: they share
        Object.assign(l, { mood: 'eating', timer: MEAL });
        ev.push({ t: 'munch', at: l.at });
      } else if (!moved && !--l.timer) Object.assign(l, { mood: 'back', goal: null });
    } else if (l.mood === 'back' && !slow) {
      if (!same(l.at, l.home)) shuffle(r, l, l.home);
      if (same(l.at, l.home)) Object.assign(l, { mood: 'asleep', near: closeTo(r, l) }); // it knows who's there
    }
  }
  // One that's busy with food is quiet, all the way until it's home
  for (const l of r.lions) {
    if (l.rest) l.rest--;
    if (l.mood !== 'asleep') continue;
    const near = closeTo(r, l);
    const came = near.filter((id) => !l.near.includes(id));
    l.near = near;
    if (r.night || l.rest || !came.length) continue;
    const dog = came[0] === DOG; // it calls him back
    const who = came.includes(0) ? r.at : dog ? r.dog!.at : r.zombies.find((z) => z.id === came[0])!.at;
    bark(r, l, who, came.includes(0), ev, dog);
  }
}
