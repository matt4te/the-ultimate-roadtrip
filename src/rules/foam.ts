// Foam, from the brewery's taps and from Wren's foam bottle. In it, a zombie only sees what's right in front of its nose, and so does one looking in from outside.
// It spreads a step further each turn, stays for a while, and sinks away all at once. Rules only, no visuals.
import { DIRS, STEP, type Spot } from './camp.ts';
import { COLS, idx, open, ROWS, same, spot, steps, tileAt, type Event, type Raid } from './raid.ts';

export const TAPS = 3; // at the brewery, each good for one time
export const SPREAD = 4; // turns a tap's foam spreads for: a step each
export const STAYS = 8; // turns it stays after that
export const SQUIRT = 6; // turns a foam bottle's stays: all of it comes at once
const LEAST = 10; // tiles a tap has to cover, or it's no use opening it

/** `rings`: the tiles it takes, a turn at a time. `age`: how many turns it has been there, this one not counted. `tap`: from one of the brewery's. */
export type Foam = { at: Spot; rings: number[][]; age: number; stays: number; tap: boolean };

const go = (s: Spot, d: (typeof DIRS)[number]): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
const out = (f: Foam) => f.rings.slice(0, Math.max(1, f.age));
/** Every tile that's under it now. */
export const covered = (f: Foam) => out(f).flat();
/** Where it gets to next turn. */
export const next = (f: Foam) => f.rings[Math.max(1, f.age)] ?? [];
/** Whether it's done spreading, and then how many turns are left. */
export const spreading = (f: Foam) => Math.max(1, f.age) < f.rings.length;
export const leftOf = (f: Foam) => f.rings.length + f.stays - Math.max(1, f.age);
export const foamy = (r: Pick<Raid, 'foams'>, s: Spot) => r.foams.some((f) => covered(f).includes(idx(s)));
/** Whether foam is in the way of one seeing the other: that's only so when they aren't right beside each other. */
export const veiled = (r: Pick<Raid, 'foams'>, a: Spot, b: Spot) => r.foams.length > 0 && steps(a, b) > 1 && (foamy(r, a) || foamy(r, b));

const soaks = (r: Pick<Raid, 'tiles'>, s: Spot) => open(tileAt(r, s)) && !['c', 'H'].includes(tileAt(r, s));
/** Where a tap's foam would go: from the tiles beside it, a step further each turn, round anything that stands there. It stops at the road. */
export function flows(r: Pick<Raid, 'tiles'>, tap: Spot) {
  const seen = new Set<number>();
  const rings: number[][] = [];
  let line = [tap];
  for (let n = 0; n < SPREAD; n++) {
    const ring: Spot[] = [];
    for (const s of line)
      for (const d of DIRS) {
        const to = go(s, d);
        if (!soaks(r, to) || tileAt(r, to) === 'E' || seen.has(idx(to))) continue;
        seen.add(idx(to));
        ring.push(to);
      }
    rings.push(ring.map(idx));
    line = ring;
  }
  return rings;
}
/** Where a foam bottle's would go: your tile and the eight around it, but not through a wall. */
export function squirts(r: Pick<Raid, 'tiles'>, at: Spot) {
  const near = (s: Spot) => s.x >= 0 && s.y >= 0 && s.x < COLS && s.y < ROWS && Math.max(Math.abs(s.x - at.x), Math.abs(s.y - at.y)) <= 1;
  const all = [idx(at)];
  for (const i of all)
    for (const d of DIRS) {
      const to = go(spot(i), d);
      if (near(to) && soaks(r, to) && !all.includes(idx(to))) all.push(idx(to));
    }
  return all;
}

export const tapUsed = (r: Pick<Raid, 'opened'>, s: Spot) => r.opened.includes(idx(s));
/** Walking into a tap opens it, once. Says whether that took a turn. */
export function openTap(r: Raid, s: Spot, ev: Event[]) {
  if (tapUsed(r, s)) return ev.push({ t: r.foams.some((f) => f.tap && same(f.at, s)) ? 'foaming' : 'drained', at: s }), false;
  r.opened.push(idx(s));
  r.foams.push({ at: s, rings: flows(r, s), age: 0, stays: STAYS, tap: true });
  ev.push({ t: 'tapped', at: s });
  return true;
}
/** Wren's bottle, right where you stand. */
export function squirt(r: Raid, ev: Event[]) {
  r.foams.push({ at: r.at, rings: [squirts(r, r.at)], age: 0, stays: SQUIRT, tap: false });
  ev.push({ t: 'squirted', at: r.at });
}
/** Last thing in a turn: it spreads, or has a turn less to go. So what you see now is what counts for your next step. */
export function foamTurn(r: Raid, ev: Event[]) {
  for (const f of r.foams) {
    f.age++;
    if (!leftOf(f)) ev.push({ t: 'sunk', at: f.at });
  }
  r.foams = r.foams.filter((f) => leftOf(f) > 0);
}

/** Each tap covers enough floor that you can get to, and the kettle's stand is there. */
export function tapsFair(r: Raid, walk: Set<number>) {
  const taps = r.tiles.flatMap((t, i) => (t === 'X' ? [spot(i)] : []));
  return taps.length === TAPS && r.tiles.includes('k') && taps.every((s) => flows(r, s).flat().filter((i) => walk.has(i)).length >= LEAST);
}
