// The camp outside each town: a clearing to walk around. Rules only, no visuals: a town may paint a tree as something else.
import { dice } from './dice.ts';
import { TOWNS } from './journey.ts';

export type Dir = 'N' | 'E' | 'S' | 'W';
export type Spot = { x: number; y: number };
export type Thing = 'tree' | 'rock' | 'stump' | 'water' | 'tent' | 'bike' | 'radio' | 'sign';
/** What you use by walking into it. */
export type Usable = 'tent' | 'bike' | 'radio' | 'sign';
export type Camp = { w: number; h: number; cells: (Thing | null)[]; start: Spot };

export const STEP: Record<Dir, Spot> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };
export const DIRS: Dir[] = ['N', 'E', 'S', 'W'];
export const USABLES: Usable[] = ['tent', 'bike', 'radio', 'sign'];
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
  return c;
}

/** Every open cell can be reached, and so can everything there is to use. */
export function fair(c: Camp) {
  const can = reachable(c);
  if (thingAt(c, c.start) || c.cells.some((t, i) => !t && !can.has(i))) return false;
  return c.cells.every((t, i) => !isUsable(t) || DIRS.some((d) => can.has((Math.floor(i / c.w) + STEP[d].y) * c.w + (i % c.w) + STEP[d].x)));
}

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
    return c;
  }
}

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
