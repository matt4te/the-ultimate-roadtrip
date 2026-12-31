// The TVs in the last video store. Turn one on, and every zombie who hears it comes to watch, and sees nothing but the screen until the tape runs out.
// Whoever walks between one of them and the screen is noticed, and nobody else is. Rules only, no visuals.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { standing } from './figures.ts';
import { clearLine, idx, noise, open, same, spot, steps, tileAt, type Event, type Raid, type Zombie } from './raid.ts';

export const TAPE = 8; // turns you get while it plays
export const HEAR_TV = 8; // steps
export const REWIND = 3; // turns it takes, right beside it
export const HEAR_REWIND = 3;
export const HOPES = 6; // turns they stay in their seats once it's over, in case there's a sequel
const DEEP = 4; // how far in front of the screen they still see it
const NEAREST = 2; // they leave a tile free in front of it, so there's always one to walk into by mistake
const GLOW = 4.5; // how far a screen lights up the dark: every seat, so you see whoever is in one

/** `face`: which way the screen points. `left`: turns its tape still runs. `ended`: it has run out, and `wound` is how far you've rewound it. */
export type Tv = { id: number; at: Spot; face: Dir; left: number; ended: boolean; wound: number };

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
const BACK: Record<Dir, Dir> = { N: 'S', E: 'W', S: 'N', W: 'E' };

export const tvAt = (r: Pick<Raid, 'tvs'>, s: Spot) => r.tvs.find((t) => same(t.at, s));
/** Whether it's watching a tape, or on its way to one. */
export const watching = (z: Zombie) => z.tv !== undefined && z.mood === 'curious';

const ahead = (t: Tv, s: Spot) => (s.x - t.at.x) * STEP[t.face].x + (s.y - t.at.y) * STEP[t.face].y;
/** Whether you'd be on the screen's side of it there. */
export const before = (t: Tv, s: Spot) => ahead(t, s) >= 1;
const aside = (t: Tv, s: Spot) => Math.abs((s.x - t.at.x) * STEP[t.face].y) + Math.abs((s.y - t.at.y) * STEP[t.face].x);
/** Whether you can see what's on from there. */
const inView = (r: Raid, t: Tv, s: Spot) => ahead(t, s) >= 1 && ahead(t, s) <= DEEP && aside(t, s) <= Math.floor(ahead(t, s) / 2) && clearLine(r, s, t.at);
/** Every tile in front of it with a view of the screen. */
export const front = (r: Raid, t: Tv) => r.tiles.flatMap((k, i) => (open(k) && k !== 'E' && inView(r, t, spot(i)) ? [i] : []));
/** Where they can sit down to watch. */
export const seats = (r: Raid, t: Tv) => front(r, t).filter((i) => ahead(t, spot(i)) >= NEAREST && !['c', 'H'].includes(r.tiles[i]));

/** The tiles between its seat and the screen. Once it sits there, that's all it notices. The seat is settled as soon as it sets out, so you know them ahead of time. */
export function beam(r: Raid, z: Zombie): Spot[] {
  const [a, b] = [z.goal!, r.tvs[z.tv!].at];
  const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
  return Array.from({ length: n - 1 }, (_, k) => ({ x: Math.round(a.x + ((b.x - a.x) * (k + 1)) / n), y: Math.round(a.y + ((b.y - a.y) * (k + 1)) / n) }));
}
export const seated = (z: Zombie) => watching(z) && same(z.at, z.goal!);
/** Whether one that's watching notices you there. On the way to its seat it notices nobody. */
export const inTheWay = (r: Raid, z: Zombie, s: Spot) => seated(z) && beam(r, z).some((o) => same(o, s));

/** By night, what a screen that's on lights up. */
export const glows = (r: Raid, s: Spot) => r.tvs.some((t) => t.left > 0 && Math.hypot(s.x - t.at.x, s.y - t.at.y) <= GLOW && clearLine(r, t.at, s));

// ---- Watching ----
/** The nearest seat it can walk to that nobody has or is heading for. Between two, the one farther back. */
function seatFor(r: Raid, z: Zombie, t: Tv): Spot | null {
  const taken = (i: number) => same(spot(i), r.at) || standing(r, spot(i)) || r.zombies.some((o) => o !== z && (idx(o.at) === i || (watching(o) && idx(o.goal!) === i)));
  const free = new Set(seats(r, t).filter((i) => !taken(i)));
  const seen = new Set([idx(z.at)]);
  let line = [z.at];
  while (line.length) {
    const [best] = line.filter((s) => free.has(idx(s))).sort((a, b) => ahead(t, b) - ahead(t, a) || idx(a) - idx(b));
    if (best) return best;
    const next: Spot[] = [];
    for (const s of line)
      for (const d of DIRS) {
        const n = go(s, d);
        if (!open(tileAt(r, n)) || seen.has(idx(n)) || standing(r, n)) continue;
        seen.add(idx(n));
        next.push(n);
      }
    line = next;
  }
  return null;
}
/** Who would come if you turned it on now. One that's after you falls for it too, unless it's right beside you. */
export const wouldWatch = (r: Raid, t: Tv, start = true) =>
  r.zombies.filter((z) => z.mood !== 'asleep' && !z.stun && !watching(z) && steps(z.at, t.at) <= HEAR_TV && (z.mood !== 'chase' || (start && steps(z.at, r.at) > 1)));

function tune(r: Raid, t: Tv, start: boolean) {
  const came: number[] = [];
  // The nearest choose first
  for (const z of wouldWatch(r, t, start).sort((a, b) => steps(a.at, t.at) - steps(b.at, t.at) || a.id - b.id)) {
    const seat = seatFor(r, z, t);
    if (!seat) continue; // full house
    Object.assign(z, { mood: 'curious', goal: seat, timer: 0, lured: true, knows: false, tv: t.id });
    if (same(z.at, seat)) z.face = BACK[t.face];
    came.push(z.id);
  }
  return came;
}
/** While a tape plays, whoever comes within earshot stays for it, and whoever finds their seat taken picks another. */
export function tvsPlay(r: Raid) {
  for (const t of r.tvs) {
    if (!t.left) continue;
    tune(r, t, false);
    for (const z of r.zombies) if (watching(z) && z.tv === t.id && !same(z.at, z.goal!) && (same(z.goal!, r.at) || r.zombies.some((o) => o !== z && same(o.at, z.goal!)))) z.goal = seatFor(r, z, t) ?? z.goal;
  }
}
/** Its move: on to its seat, and then it doesn't. */
export function watch(r: Raid, z: Zombie, walk: (to: Spot) => boolean) {
  if (!same(z.at, z.goal!)) walk(z.goal!);
  if (z.goal && same(z.at, z.goal)) z.face = BACK[r.tvs[z.tv!].face]; // no goal: it slipped on the way
}
/** Last thing in a turn: the tape runs on. Once it's over they see again, but keep facing the screen for a while. */
export function tvsTurn(r: Raid, ev: Event[]) {
  for (const z of r.zombies) {
    if (z.tv !== undefined && !watching(z)) delete z.tv; // it noticed you, or was knocked down
    if (z.hopes && (z.mood !== 'calm' || !--z.hopes)) delete z.hopes;
  }
  for (const t of r.tvs) {
    if (!t.left || --t.left) continue;
    t.ended = true;
    for (const z of r.zombies) {
      if (z.tv !== t.id) continue;
      Object.assign(z, { mood: 'calm', goal: null, timer: 0, lured: false, ...(seated(z) && HOPES ? { hopes: HOPES } : {}) });
      delete z.tv;
    }
    ev.push({ t: 'credits', at: t.at });
  }
}

// ---- What you do with one ----
/** Walking into it, from any side: turns it on, or rewinds a tape that has run out, a turn at a time. Says whether that took a turn. */
export function press(r: Raid, t: Tv, ev: Event[]) {
  if (t.left) return ev.push({ t: 'onair', at: t.at }), false;
  if (t.ended) {
    const done = ++t.wound >= REWIND;
    if (done) Object.assign(t, { ended: false, wound: 0 });
    ev.push({ t: done ? 'rewound' : 'rewinding', at: t.at });
    noise(r, t.at, HEAR_REWIND, 'rewind', ev);
    return true;
  }
  t.left = TAPE + 1; // this turn counts too
  const heard = tune(r, t, true);
  ev.push({ t: 'playing', at: t.at, id: t.id }, { t: 'noise', at: t.at, size: HEAR_TV, from: 'tv', heard });
  return true;
}

// ---- Setting up shop ----
/** Two more racks, anywhere on the floor, or two shelves in the brewery's hall. tvsFair() and tapsFair() have the last word. */
export function moreRacks(tiles: Raid['tiles'], pick: (n: number) => number, from = 2) {
  for (let k = 0; k < 2; k++) {
    const free = tiles.flatMap((t, i) => (t === '.' && spot(i).y >= from && spot(i).y < 9 ? [i] : []));
    tiles[free[pick(free.length)]] = 's';
  }
}
/** Each has room for a crowd, and a side to turn it on from without standing in front of it. And you can get to the counter. */
export function tvsFair(r: Raid, walk: Set<number>) {
  const beside = (s: Spot) => DIRS.map((d) => go(s, d)).filter((o) => open(tileAt(r, o)) && walk.has(idx(o)));
  return r.tvs.length === 3 && r.tvs.every((t) => seats(r, t).length >= 5 && beside(t.at).some((s) => ahead(t, s) < 1)) && r.tiles.every((t, i) => t !== 'Y' || beside(spot(i)).length > 0);
}
