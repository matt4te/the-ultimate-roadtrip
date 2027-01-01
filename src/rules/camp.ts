// The camp outside each town: a clearing to walk around. Rules only, no visuals: a town may paint a tree as something else.
import { dice } from './dice.ts';
import { TOWNS } from './journey.ts';

export type Dir = 'N' | 'E' | 'S' | 'W';
export type Spot = { x: number; y: number };
export type Thing = 'tree' | 'rock' | 'stump' | 'water' | 'tent' | 'bike' | 'radio' | 'sign' | 'car' | 'fire' | 'coverL' | 'coverR' | 'spud'; // the covers are the halves of a car under a sheet, in a `barn`. `spud`: either end of the potato you live in, with the 'tent', which is its door, between them. A car takes two tiles, side by side. The fire is only lit at night
/** What you use by walking into it. */
export type Usable = 'tent' | 'bike' | 'radio' | 'sign' | 'car' | 'coverL' | 'coverR';
export type Camp = { w: number; h: number; cells: (Thing | null)[]; start: Spot; /** Behind the car, where a town has a `trailer`: you can walk there, but nothing and nobody else may take it, and it can be filled without cutting anything off. */ back?: Spot; /** In a barn: the way out, in the middle of the top. Nothing stands in it, and the campfire is beside it. */ door?: Spot };

export const STEP: Record<Dir, Spot> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };
export const DIRS: Dir[] = ['N', 'E', 'S', 'W'];
export const USABLES: Usable[] = ['tent', 'bike', 'radio', 'sign', 'car', 'coverL', 'coverR'];
export const isUsable = (t: Thing | null): t is Usable => USABLES.includes(t as Usable);

const W = 9;
const H = 12;

export const inside = (c: Camp, { x, y }: Spot) => x >= 0 && y >= 0 && x < c.w && y < c.h;
export const thingAt = (c: Camp, s: Spot): Thing | null => (inside(c, s) ? c.cells[s.y * c.w + s.x] : 'tree');

/** Everywhere you can stand, walking from the start. */
export function reachable(c: Camp): Set<number> {
  const seen = new Set([c.start.y * c.w + c.start.x]);
  const todo = [c.start];
  for (let at = todo.pop(); at; at = todo.pop())
    for (const d of DIRS) {
      const to = { x: at.x + STEP[d].x, y: at.y + STEP[d].y };
      const i = to.y * c.w + to.x;
      if (thingAt(c, to) || seen.has(i)) continue;
      seen.add(i);
      todo.push(to);
    }
  return seen;
}

/** The shortest way on foot, without `from`, or null if there's none. */
export function pathTo(c: Camp, from: Spot, to: Spot): Spot[] | null {
  const ways = [[from]];
  const seen = new Set([from.y * c.w + from.x]);
  for (const way of ways) {
    const at = way[way.length - 1];
    if (at.x === to.x && at.y === to.y) return way.slice(1);
    for (const d of DIRS) {
      const next = { x: at.x + STEP[d].x, y: at.y + STEP[d].y };
      const i = next.y * c.w + next.x;
      if (thingAt(c, next) || seen.has(i)) continue;
      seen.add(i);
      ways.push([...way, next]);
    }
  }
  return null;
}

/** The free tiles right beside a thing. */
export const besideThing = (c: Camp, thing: Thing): Spot[] => c.cells.flatMap((t, i) => (t === thing ? DIRS.map((d) => ({ x: (i % c.w) + STEP[d].x, y: Math.floor(i / c.w) + STEP[d].y })).filter((s) => !thingAt(c, s)) : []));

/** What a camp's dice are called. The first town's had no number, and its camps have to stay as they are. */
const named = (what: string, town: number) => (town ? `town${town}-${what}` : what);

function attempt(seed: number, n: number, town: number): Camp {
  const d = dice(seed, named(`camp${n}`, town));
  const c: Camp = { w: W, h: H, cells: Array(W * H).fill(null), start: { x: 4, y: 7 } };
  const put = (x: number, y: number, t: Thing) => (c.cells[y * W + x] = t);
  // Woods around the edge, two trees deep in places
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (edge === 0 || (edge === 1 && d.next() < 0.3)) put(x, y, 'tree');
    }
  if (TOWNS[town].shore) for (let x = 0; x < W; x++) put(x, 0, 'water');
  // The three things to use, each in its own part of the clearing
  const [a, b, e] = d.shuffle([{ x: 2, y: 3 }, { x: 5, y: 2 }, { x: 5, y: 8 }]);
  put(a.x + d.below(2), a.y + d.below(2), 'tent');
  put(b.x + d.below(2), b.y + d.below(2), 'bike');
  put(e.x + d.below(2), e.y + d.below(2), 'radio');
  for (let i = 0; i < 9; i++) {
    const x = 1 + d.below(W - 2);
    const y = 1 + d.below(H - 2);
    if (!c.cells[y * W + x] && Math.abs(x - c.start.x) + Math.abs(y - c.start.y) > 1) put(x, y, d.pick(['tree', 'rock', 'stump'] as const));
  }
  if (TOWNS[town].potato) growSpud(c);
  return c;
}
/** The potato, around where the tent would be. A tree behind it, so that its door is always at the front. If there's no room, the camp isn't fair, and the next one is tried. */
function growSpud(c: Camp) {
  const tent = c.cells.indexOf('tent');
  const all = [tent - 1, tent + 1, tent - W];
  if (all.some((i) => isUsable(c.cells[i])) || all.some((i) => c.cells[i - W] === 'radio') || c.cells[tent + W]) return void (c.cells[c.start.y * W + c.start.x] = 'tree');
  for (const i of all) c.cells[i] = i === tent - W ? 'tree' : 'spud';
}
/** Part of the potato, or the tree behind it: nothing else may take its place. */
const isSpud = (c: Camp, i: number) => c.cells.includes('spud') && (c.cells[i] === 'spud' || c.cells[i + W] === 'tent');

/** Every open cell can be reached, and so can everything there is to use. */
export function fair(c: Camp, can = reachable(c)) {
  if (thingAt(c, c.start) || c.cells.some((t, i) => !t && !can.has(i))) return false;
  return c.cells.every((t, i) => !isUsable(t) || DIRS.some((d) => can.has((Math.floor(i / c.w) + STEP[d].y) * c.w + (i % c.w) + STEP[d].x)));
}

/** Whether everyone in `who` can stand there at once: everything is still in reach, and you can walk up to each of them, and to whatever comes to stand behind the car. Whoever gets a place at camp has to go by this, together with everyone who has one already. */
export function roomFor(c: Camp, who: readonly Spot[]) {
  const at = (s: Spot) => s.y * c.w + s.x;
  const them = who.filter((s) => !isUsable(thingAt(c, s))).map(at); // Moose in the car, or in his basket, is as easy to reach as those are
  const full = keepBack({ ...c, cells: c.cells.map((t, i) => (!t && them.includes(i) ? 'stump' : t)) });
  const can = reachable(full);
  return fair(full, can) && [...who.filter((s) => them.includes(at(s))), ...(c.back ? [c.back] : [])].every((s) => DIRS.some((d) => can.has(at({ x: s.x + STEP[d].x, y: s.y + STEP[d].y }))));
}

/** Right behind the car, the potato or what the car pulls, only a head shows. Nobody stands there if there's another place nearly as good. */
export const behindCar = (c: Camp, s: Spot) => ['car', 'spud'].includes(thingAt(c, { x: s.x, y: s.y + 1 }) ?? '') || (!!c.back && s.x === c.back.x && s.y + 1 === c.back.y);

export function makeCamp(seed: number, town = 0): Camp {
  for (let n = 0; ; n++) {
    const c = attempt(seed, n, town);
    if (!fair(c)) continue;
    // The road sign replaces a tree at the edge. It's chosen last, so camps from before it was added keep their layout
    const can = reachable(c);
    const edge = c.cells.flatMap((_, i) => {
      const [x, y] = [i % W, Math.floor(i / W)];
      const inward = y === H - 1 ? i - W : x === 0 ? i + 1 : x === W - 1 ? i - 1 : -1;
      return inward >= 0 && !(y === H - 1 && (x === 0 || x === W - 1)) && can.has(inward) ? [i] : [];
    });
    c.cells[dice(seed, named('sign', town)).pick(edge)] = 'sign';
    if (TOWNS[town].barn && !coverCar(c)) continue;
    if (TOWNS[town].trailer) {
      if (parkCar(c, true) > 2.3) continue; // with the trailer it takes three tiles, and this one had no room for those near the tent
    } else if (TOWNS[town].vehicle !== 'bike') parkCar(c);
    if (town) parkBike(c); // Forks' camps stay as they are: see seedForTrip()
    if (TOWNS[town].potato && !(!c.cells[c.cells.indexOf('tent') + W] && bikeOff(c) < 2.3 && byTheDoor(c))) continue;
    if (c.door && !(byDoor(c) && besideThing(c, 'coverL').length > 1)) continue; // you walk up to it as you get here
    return c;
  }
}

/** Puts something as near to the tent as there's room for, in place of a rock or two if need be. After everything else, so the rest of a camp stays as it was. `wide`: how many tiles it takes, side by side. `trailer`: and one more behind it, which is kept free. Gives back how far off it ended up. */
function byTent(c: Camp, thing: Thing, wide: number, trailer = false) {
  const tent = c.cells.indexOf('tent');
  const [tx, ty] = [tent % W, Math.floor(tent / W)];
  const tiles = (i: number) => Array.from({ length: wide }, (_, n) => i + n);
  const spots: { i: number; off: number }[] = [];
  for (let y = 1; y < H - 1; y++)
    for (let x = trailer ? 2 : 1; x < W - wide; x++) {
      const i = y * W + x;
      const free = [...tiles(i), ...(trailer ? [i - 1] : [])].every((k) => !isUsable(c.cells[k]) && !isSpud(c, k) && !(wide === 1 && c.cells[k + W] === 'spud') && k !== c.start.y * W + c.start.x && !(c.door && k > W && k < 2 * W && Math.abs((k % W) - c.door.x) < 2)) && !(c.back && tiles(i).includes(c.back.y * W + c.back.x));
      if (free) spots.push({ i, off: Math.min(...tiles(x).map((k) => Math.hypot(k - tx, y - ty))) + (y === ty ? 0 : 0.2) }); // rather in line with it
    }
  for (const { i, off } of spots.sort((a, b) => a.off - b.off)) {
    const cells = c.cells.map((t, k) => (tiles(i).includes(k) ? thing : t));
    if (trailer) {
      cells[i - 1] = null;
      const back = { x: (i % W) - 1, y: Math.floor(i / W) };
      if (fair({ ...c, cells }) && fair(keepBack({ ...c, cells, back }))) {
        Object.assign(c, { cells, back });
        return off;
      }
    } else if (fair({ ...c, cells }) && fair(keepBack({ ...c, cells }))) {
      c.cells = cells;
      return off;
    }
  }
  return Infinity;
}
/** A barn's: opens up the way out, and puts the car under its sheet as near to the middle as there's room for. Whether there was. */
function coverCar(c: Camp) {
  c.door = { x: 4, y: 1 };
  for (const x of [3, 4, 5]) if (!isUsable(c.cells[W + x])) c.cells[W + x] = null;
  const spots = c.cells.flatMap((_, i) => {
    const [x, y] = [i % W, Math.floor(i / W)];
    const free = x > 1 && x < W - 3 && y > 2 && y < H - 3 && [i, i + 1].every((k) => !isUsable(c.cells[k]) && k !== c.start.y * W + c.start.x);
    return free ? [{ i, off: Math.hypot(x - 3.5, y - 5) }] : [];
  });
  for (const { i, off } of spots.sort((a, b) => a.off - b.off)) {
    if (off > 1.6) return false;
    const cells = c.cells.map((t, k) => (k === i ? 'coverL' as const : k === i + 1 ? 'coverR' as const : t));
    if (!fair({ ...c, cells })) continue;
    c.cells = cells;
    return true;
  }
  return false;
}
/** The camp with that spot taken, for finding anything or anybody a place. */
export const keepBack = (c: Camp): Camp => (c.back ? { ...c, cells: c.cells.map((t, i) => (i === c.back!.y * c.w + c.back!.x ? 'stump' : t)) } : c);
/** The car you found, facing right. */
const parkCar = (c: Camp, trailer = false) => byTent(c, 'car', 2, trailer);
/** The bike, from wherever it was. Someone may have a save standing on its new tile: readTrip() puts them back at the start, and from there everything is in reach. */
function parkBike(c: Camp) {
  c.cells[c.cells.indexOf('bike')] = null;
  byTent(c, 'bike', 1);
}

/** Adds the campfire: by the tent, rather in front of it, on an open tile that blocks nothing. In a barn it's by the door instead. It lies on top of the camp's layout, which stays as it was, so it has a tile by day and by night.
 *  Someone may have a save standing there: readTrip() puts them back at the start, as with the bike. */
export function withFire(c: Camp): Camp {
  const tent = c.cells.indexOf('tent');
  const [tx, ty] = [tent % c.w, Math.floor(tent / c.w)];
  const spots = c.cells.flatMap((t, i) => {
    const [x, y] = [i % c.w, Math.floor(i / c.w)];
    if (t || c.cells[i + c.w] === 'spud' || (x === c.back?.x && y === c.back.y) || (x === c.start.x && y === c.start.y)) return [];
    const far = Math.hypot(x - tx, y - ty);
    if (c.door) return [{ i, off: Math.hypot(x - c.door.x - 1.2, y - c.door.y) }];
    // At a corner of the tent is best: right beside it is where you walk up to it
    return [{ i, off: Math.abs(far - 1.5) + (y < ty ? 0.8 : y === ty ? 0.3 : 0) }];
  });
  for (const { i } of spots.sort((a, b) => a.off - b.off)) {
    const lit = { ...c, cells: c.cells.map((t, k) => (k === i ? 'fire' as const : t)) };
    if (fair(lit) && fair(keepBack(lit))) return lit;
  }
  return c;
}

/** Whether a barn has room for its campfire near the way out. */
function byDoor(c: Camp) {
  const i = withFire(c).cells.indexOf('fire');
  return i >= 0 && Math.hypot((i % W) - c.door!.x, Math.floor(i / W) - c.door!.y) < 1.6;
}
/** Whether a potato's camp has its fire nearby, and its door still opens. */
function byTheDoor(c: Camp) {
  const [fire, tent] = [withFire(c).cells.indexOf('fire'), c.cells.indexOf('tent')];
  return fire >= 0 && fire !== tent + W && Math.hypot((fire % W) - (tent % W), Math.floor(fire / W) - Math.floor(tent / W)) <= 2.3;
}
/** How far the bike is from the tent, in a straight line. */
export function bikeOff(c: Camp) {
  const [tent, bike] = [c.cells.indexOf('tent'), c.cells.indexOf('bike')];
  return Math.hypot((tent % c.w) - (bike % c.w), Math.floor(tent / c.w) - Math.floor(bike / c.w));
}
/** A seed for a new trip. Forks' camps can't change, since trips under way are in them, so this picks one that has the bike near the tent already: about one in sixteen. `roll` gives any seed. */
export function seedForTrip(roll: () => number) {
  let seed = roll();
  for (let n = 0; n < 500 && bikeOff(makeCamp(seed)) > BIKE_NEAR; n++) seed = roll();
  return seed;
}
const BIKE_NEAR = 2.3; // with a tile between them, which is as near as they get in Forks

/** A step from `at`: where you end up, and what you walked into, if anything. */
export function step(c: Camp, at: Spot, d: Dir): { at: Spot; hit: Thing | null } {
  const to = { x: at.x + STEP[d].x, y: at.y + STEP[d].y };
  const hit = thingAt(c, to);
  return hit ? { at, hit } : { at: to, hit: null };
}

// ---- Time ----
// Counted in halves: 0 is the first day, 1 the first night, 2 the second day...
export const isNight = (half: number) => half % 2 === 1;
export const dayNumber = (half: number) => Math.floor(half / 2) + 1;
/** A different one of these each day, or each night. */
export const inTurn = <T>(t: { half: number }, list: readonly T[]) => list[Math.floor(t.half / 2) % list.length];
