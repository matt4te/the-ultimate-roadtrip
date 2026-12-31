// Driving to the next town: what's on the road, what a bump costs, and what you arrive with. src/scenes/Drive.ts shows it.
// Nothing here goes by the clock. The road, the zombies on it and the wind all go by how far you've driven, so while the car stands still, so does everything else.
import { dice } from './dice.ts';
import type { Trip } from './trip.ts';

export type Found = 'food' | 'scrap';
export type Kind = 'hole' | 'wreck' | 'zombie' | Found;
/** `at`: how far down the road, in meters. `x`: from -1, the left edge, to 1. `drift`: how far a zombie shuffles sideways for each meter you drive. It's at `x` just as you get there. */
export type Thing = { kind: Kind; at: number; x: number; drift: number };
/** Wind from the side, between two points on the bridge. `push` is where it ends up holding you, off from where you steer. */
export type Gust = { from: number; to: number; push: number };
/** Each line of the talk gets a stretch of road of its own: `talks` of them, with the bridge from line `bridge` on (or none). */
export type Course = { talks: number; bridge: number | null; food: number; scrap: number };
export type Road = Course & { long: number; things: Thing[]; gusts: Gust[] };

/** The rides you can drive, by the town they go to, as its place in TOWNS. */
export const COURSES: Partial<Record<number, Course>> = {
  2: { talks: 8, bridge: 5, food: 4, scrap: 4 },
};

export const SPEED = 30; // meters a second, at full speed
export const START = 40; // the road before the first line
export const STRETCH = 150; // and for each line
/** How far after a line starts the road stays clear, so you can read it. */
export const CLEAR = 50;
const ROWS = [57, 82, 107, 132]; // where things are, in a stretch: a little under a second apart
const LANES = [-0.62, 0, 0.62];
const ROLL = 25; // from the last thing to where it ends

/** How close is too close, counting half of the car. Loot is easy to get, and trouble is a little smaller than it looks. */
export const REACH: Record<Kind, number> = { hole: 0.3, wreck: 0.4, zombie: 0.27, food: 0.4, scrap: 0.4 };
/** As far to the side as the car goes. */
export const EDGE = 0.8;
/** Slower than this part of full speed, a bump costs nothing. */
export const GENTLE = 0.45;
/** After a bump, this many meters before the next one counts. */
export const MERCY = 38;
export const PUSH = 0.5;
const EASE = 27; // the meters a gust takes to build up, and to drop

export const isLoot = (k: Kind): k is Found => k === 'food' || k === 'scrap';
/** Where a line starts. */
export const lineAt = (n: number) => START + n * STRETCH;
/** The line you're on, or -1 before the first. */
export const talkAt = (road: Road, at: number) => Math.min(road.talks - 1, Math.floor((at - START) / STRETCH));
/** Where the bridge starts, or past the end if there's none. */
export const bridgeAt = (road: Road) => (road.bridge === null ? Infinity : lineAt(road.bridge));

/** The same seed always gives the same road. There's always a way through, never more than a lane over from one row to the next. */
export function layRoad(seed: number, course: Course): Road {
  const d = dice(seed, 'the road');
  const things: Thing[] = [];
  const gusts: Gust[] = [];
  // One find in each stretch, and the rest in stretches of their own choosing
  const finds: Found[] = d.shuffle([...Array<Found>(course.food).fill('food'), ...Array<Found>(course.scrap).fill('scrap')]);
  const extra = new Set(d.shuffle([...Array(course.talks).keys()]).slice(0, finds.length - course.talks));
  let way = 1; // the lane that's free
  for (let n = 0; n < course.talks; n++) {
    const start = lineAt(n);
    const bridge = course.bridge !== null && n >= course.bridge;
    if (bridge) gusts.push({ from: start + 52, to: start + 138, push: d.next() < 0.5 ? -PUSH : PUSH });
    const loot = d.shuffle([...ROWS.keys()]).slice(0, extra.has(n) ? 2 : 1);
    const calm = d.below(ROWS.length - 1) + 1; // one row with no trouble
    ROWS.forEach((off, row) => {
      way = Math.max(0, Math.min(2, way + d.below(3) - 1));
      const at = start + off + d.next() * 4 - 2;
      const put = (kind: Kind, lane: number, drift = 0) => things.push({ kind, at, x: LANES[lane] + (d.next() - 0.5) * 0.08, drift });
      const others = d.shuffle([0, 1, 2].filter((l) => l !== way));
      // The first stretch is for getting the hang of it, and the wind gets a moment to itself
      const trouble = row === calm || (bridge && row === 0) || (n === 0 && row % 2 === 0) ? 0 : n > 1 && !bridge && d.next() < 0.4 ? 2 : 1;
      for (let i = 0; i < trouble; i++) {
        const roll = d.next();
        if (roll < 0.45 || n === 0) put('hole', others[i]);
        else if (roll < 0.72) put('wreck', others[i]);
        else {
          // It keeps to its own side of the free lane until you're past
          const away = Math.sign(others[i] - way);
          put('zombie', others[i], -away * (0.003 + d.next() * 0.004));
        }
      }
      if (loot.includes(row)) put(finds.pop()!, trouble < 2 && d.next() < 0.4 ? others[1] : way);
    });
  }
  return { ...course, long: lineAt(course.talks) + ROLL, things, gusts };
}

/** Where a thing is across the road while you're at `at`. Zombies come in from the side. */
export const where = (t: Thing, at: number) => Math.max(-1.25, Math.min(1.25, t.x - t.drift * (t.at - at)));

/** How far the wind holds you off, at this point of the road. */
export function windAt(road: Road, at: number) {
  for (const g of road.gusts) if (at > g.from && at < g.to) return g.push * Math.min(1, (at - g.from) / EASE, (g.to - at) / EASE);
  return 0;
}

/** `aim`: where you steer. `speed`: a part of full speed. `met`: how many of the road's things are behind you. */
export type Drive = { at: number; x: number; aim: number; speed: number; met: number; safe: number; bumps: number; haul: Record<Found, number>; over: boolean };
export const setOff = (): Drive => ({ at: 0, x: 0, aim: 0, speed: 0, met: 0, safe: 0, bumps: 0, haul: { food: 0, scrap: 0 }, over: false });

/** `lost`: what fell out, if you had anything. `gentle`: you were going too slowly for it to count. */
export type DriveEvent = { t: 'got'; n: number; what: Found } | { t: 'bump'; n: number; lost: Found | null } | { t: 'gentle'; n: number } | { t: 'over' };

const TICK = 1 / 60;
/** Drives on for `ms`. `hold`: a thumb is down. `slide`: how far it went to the side since the last time, in halves of the road. */
export function drive(d: Drive, road: Road, ms: number, hold: boolean, slide = 0): DriveEvent[] {
  const ev: DriveEvent[] = [];
  if (hold) d.aim += slide;
  for (let left = Math.min(ms, 250) / 1000; left > 1e-6 && !d.over; left -= TICK) {
    const s = Math.min(TICK, left);
    d.speed = hold ? Math.min(1, d.speed + s * 1.3) : Math.max(0, d.speed - s * 2.2);
    if (!d.speed) break;
    d.at += d.speed * SPEED * s;
    const wind = windAt(road, d.at);
    d.aim = Math.max(-EDGE - wind, Math.min(EDGE - wind, d.aim)); // so sliding back always counts right away
    const off = d.aim + wind - d.x;
    d.x += Math.max(-1, Math.min(1, off * 5)) * Math.min(1, d.speed * 1.6) * 2.8 * s;
    if (Math.sign(d.aim + wind - d.x) !== Math.sign(off)) d.x = d.aim + wind;
    for (; d.met < road.things.length && road.things[d.met].at <= d.at; d.met++) {
      const t = road.things[d.met];
      if (Math.abs(where(t, d.at) - d.x) > REACH[t.kind]) continue;
      if (isLoot(t.kind)) {
        d.haul[t.kind]++;
        ev.push({ t: 'got', n: d.met, what: t.kind });
      } else if (d.speed < GENTLE || d.at < d.safe) ev.push({ t: 'gentle', n: d.met });
      else {
        const lost: Found | null = !(d.haul.food + d.haul.scrap) ? null : d.haul.scrap > d.haul.food ? 'scrap' : 'food';
        if (lost) d.haul[lost]--;
        d.bumps++;
        d.safe = d.at + MERCY;
        d.speed = GENTLE;
        ev.push({ t: 'bump', n: d.met, lost });
      }
    }
    if (d.at >= road.long) {
      d.over = true;
      d.speed = 0;
      ev.push({ t: 'over' });
    }
  }
  return ev;
}

/** The trip with what you found on the way. Do this once, as you get there: the trip doesn't know you drove. */
export const unload = (t: Trip, { haul }: Drive): Pick<Trip, 'stash' | 'foundFood'> => ({
  stash: { ...t.stash, food: t.stash.food + haul.food, scrap: t.stash.scrap + haul.scrap },
  foundFood: t.foundFood || haul.food > 0,
});

/** How it went, for what Moose says about it. */
export const rideMood = (d: Drive) => (!d.bumps ? 'clean' : d.bumps < 4 ? 'some' : 'many');
