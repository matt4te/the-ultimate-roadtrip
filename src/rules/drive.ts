// Driving to the next town: what's on the road, what a bump costs, and what you arrive with. src/scenes/Drive.ts shows it.
// Nothing here goes by the clock. The road, the zombies on it and the wind all go by how far you've driven, so while the car stands still, so does everything else.
import { dice } from './dice.ts';
import type { Trip } from './trip.ts';

export type Found = 'food' | 'scrap';
export type Kind = 'hole' | 'wreck' | 'zombie' | 'weed' | Found;
/** `mirage`: it isn't there. It has no shadow, and you drive straight through it. `at`: how far down the road, in meters. `x`: from -1, the left edge, to 1. `drift`: how far it goes sideways for each meter you drive: a zombie shuffles, and a tumbleweed crosses the whole road. It's at `x` just as you get there. */
export type Thing = { kind: Kind; at: number; x: number; drift: number; mirage?: true };
/** Wind from the side, between two points on the bridge. `push` is where it ends up holding you, off from where you steer. */
export type Gust = { from: number; to: number; push: number };
/** Water all the way across. On two wheels you go straight on through it, whatever you do, so line up first. */
export type Puddle = { from: number; to: number };
/** Hedges that have grown over the road from both sides. `bends`: where the middle of the gap is, at even distances from one end to the other. */
export type Hedge = { from: number; to: number; bends: number[] };
/** What each ride has that no other does. */
export type Trick = 'wind' | 'puddles' | 'hedges' | 'weeds' | 'mirages';
/** Each line of the talk gets a stretch of road of its own: `talks` of them, with the trick from line `from` on.
 *  `stop`: on the stretch of line `line` somebody stands in the road, and you have to stop. The `says` lines after it are said there, so they have no road of their own. */
export type Course = { talks: number; trick: Trick; from: number; food: number; scrap: number; stop?: { line: number; says: number } };
/** `halt`: as far as you get before you've stopped for whoever stands in the road. */
export type Road = Course & { halt: number | null; long: number; things: Thing[]; gusts: Gust[]; puddles: Puddle[]; hedges: Hedge[] };

/** The rides you can drive, by the town they go to, as its place in TOWNS. */
export const COURSES: Partial<Record<number, Course>> = {
  1: { talks: 8, trick: 'puddles', from: 5, food: 2, scrap: 3 },
  2: { talks: 8, trick: 'wind', from: 5, food: 2, scrap: 3 },
  3: { talks: 8, trick: 'hedges', from: 5, food: 2, scrap: 3 },
  4: { talks: 9, trick: 'weeds', from: 6, food: 2, scrap: 3 },
  5: { talks: 14, trick: 'mirages', from: 10, food: 2, scrap: 3, stop: { line: 4, says: 3 } },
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
export const REACH: Record<Kind, number> = { hole: 0.3, wreck: 0.4, zombie: 0.27, weed: 0.36, food: 0.4, scrap: 0.4 };
/** As far to the side as the car goes. */
export const EDGE = 0.8;
/** Slower than this part of full speed, a bump costs nothing. */
export const GENTLE = 0.45;
/** After a bump, this many meters before the next one counts. */
export const MERCY = 38;
export const PUSH = 0.5;
const EASE = 27; // the meters a gust takes to build up, and to drop
/** How much of your steering is left in a puddle. */
export const GRIP = 0.05;
/** How far you can be from the middle of the gap before you're in the hedge, counting half of the car. */
export const GAP = 0.27;
/** How far a tumbleweed goes to the side for each meter you drive: ten times as fast as a zombie, and all the way across in under two seconds. */
export const ROLLS = 0.034;
/** Which rows of a stretch have one: more of them as you go on. */
const WEEDS = [[1, 3], [0, 1, 3], [0, 1, 2, 3]];
/** Which rows of a stretch are blocked all the way across, except that one of the three is a mirage: more of them as you go on. */
const WALLS = [[2], [1, 3], [0, 2], [0, 1, 3]];
/** How many of those stretches have food that isn't there. */
const BAITS = 3;
/** Where you halt, in its stretch, and how close to that counts as having stopped. */
const HALT = 112;
export const CLOSE = 16;
const TAPER = 22; // the meters over which the hedges close in, and open up again

export const isLoot = (k: Kind): k is Found => k === 'food' || k === 'scrap';
/** Where a stretch starts. */
export const lineAt = (n: number) => START + n * STRETCH;
/** How many stretches of road there are: one for each line, but for those said while you stand still. */
export const stretches = ({ talks, stop }: Course) => talks - (stop?.says ?? 0);
/** The stretch a line is said on, and the line a stretch starts with. */
export const stretchOf = ({ stop }: Course, line: number) => (!stop || line <= stop.line ? line : Math.max(stop.line, line - stop.says));
export const lineOn = ({ stop }: Course, n: number) => (!stop || n <= stop.line ? n : n + stop.says);
/** The stretch you're on, or -1 before the first. */
export const talkAt = (road: Course, at: number) => Math.min(stretches(road) - 1, Math.floor((at - START) / STRETCH));
/** Where the ride's trick starts. */
export const trickAt = (road: Course) => lineAt(stretchOf(road, road.from));
/** Whether the sun or the moon throws its shadow on the road. That's how you tell what's real. */
export const casts = (t: Thing) => !t.mirage;

/** The same seed always gives the same road. There's always a way through, never more than a lane over from one row to the next. */
export function layRoad(seed: number, course: Course): Road {
  const d = dice(seed, 'the road');
  const things: Thing[] = [];
  const [gusts, puddles, hedges]: [Gust[], Puddle[], Hedge[]] = [[], [], []];
  // Spread out: no stretch gets a second one before each has one
  const finds: Found[] = d.shuffle([...Array<Found>(course.food).fill('food'), ...Array<Found>(course.scrap).fill('scrap')]);
  const all = [...finds];
  const count = stretches(course);
  const first = stretchOf(course, course.from); // with the trick
  const turns = d.shuffle([...Array(count).keys()].filter((n) => n !== course.stop?.line));
  const findsIn = (n: number) => all.filter((_, i) => turns[i % turns.length] === n).length;
  let way = 1; // the lane that's free
  const rolled: number[] = []; // which way each tumbleweed went, so far
  for (let n = 0; n < count; n++) {
    const start = lineAt(n);
    if (n === course.stop?.line) continue; // nothing in the way but him
    const trick = n >= first ? course.trick : null;
    if (trick === 'wind') gusts.push({ from: start + 52, to: start + 138, push: d.next() < 0.5 ? -PUSH : PUSH });
    if (trick === 'puddles') for (const row of [1, 3]) puddles.push({ from: start + ROWS[row] - 14, to: start + ROWS[row] + 8 });
    if (trick === 'hedges') {
      const bends = [0];
      for (let i = 0; i < 4; i++) bends.push(bend(bends[i], d.next(), d.next()));
      hedges.push({ from: start + 50, to: start + 142, bends });
    }
    const walls = trick === 'mirages' ? WALLS[Math.min(n - first, WALLS.length - 1)] : [];
    const open = [...ROWS.keys()].filter((row) => !walls.includes(row)); // what you can pick up, or think you can, is never in a row that's blocked
    const loot = d.shuffle(open).slice(0, findsIn(n));
    const calm = d.below(ROWS.length - 1) + 1; // one row with no trouble
    const bait = trick === 'mirages' && n - first < BAITS ? open[d.below(open.length)] : -1;
    ROWS.forEach((off, row) => {
      if (trick === 'weeds') {
        const at = start + off + d.next() * 4 - 2;
        if (WEEDS[Math.min(n - first, WEEDS.length - 1)].includes(row)) {
          const weed = rollIn(d, way, rolled, n > first);
          rolled.push(weed.goes);
          way = weed.way;
          things.push({ kind: 'weed', at, x: weed.x, drift: weed.goes * (ROLLS + d.next() * 0.006) });
          if (weed.hole !== null) things.push({ kind: 'hole', at, x: LANES[weed.hole], drift: 0 });
        } else {
          way = Math.max(0, Math.min(2, way + d.below(3) - 1));
          things.push({ kind: 'hole', at, x: LANES[(way + 1 + d.below(2)) % 3], drift: 0 });
        }
        if (loot.includes(row)) things.push({ kind: finds.pop()!, at, x: LANES[way], drift: 0 });
        return;
      }
      // The lane through a puddle is the one from the row before it, so there's time to line up
      if (trick !== 'puddles' || row % 2 === 0) way = Math.max(0, Math.min(2, way + d.below(3) - 1));
      const at = start + off + d.next() * 4 - 2;
      const put = (kind: Kind, lane: number, drift = 0) => things.push({ kind, at, x: LANES[lane] + (d.next() - 0.5) * 0.08, drift });
      const others = d.shuffle([0, 1, 2].filter((l) => l !== way));
      if (trick === 'mirages') {
        const block = (lane: number, mirage: boolean) => {
          const roll = d.next();
          const kind = roll < 0.35 ? 'hole' : roll < 0.65 ? 'wreck' : 'zombie';
          put(kind, lane, kind === 'zombie' ? -(Math.sign(lane - way) || (d.next() < 0.5 ? -1 : 1)) * (0.003 + d.next() * 0.004) : 0);
          if (mirage) things[things.length - 1].mirage = true;
        };
        const find = loot.includes(row);
        if (row === bait) {
          // Food that isn't there never has trouble in its lane. Next to a real find, you can pick the wrong one
          const [lane, other] = find ? (Math.abs(others[0] - way) === 1 ? others : [others[1], others[0]]) : [way, others[0]];
          things.push({ kind: 'food', at, x: LANES[lane], drift: 0, mirage: true });
          block(other, d.next() < 0.3);
        } else if (walls.includes(row)) {
          block(way, true);
          for (const lane of others) block(lane, false);
        } else {
          block(others[0], false);
          block(others[1], true);
        }
        if (find) put(finds.pop()!, way);
        return;
      }
      if (trick === 'hedges') {
        if (loot.includes(row)) things.push({ kind: finds.pop()!, at, x: gapAt({ hedges }, at)!.x, drift: 0 });
        return; // they're trouble enough
      }
      // The first stretch is for getting the hang of it, and the wind gets a moment to itself
      const trouble = trick === 'puddles' ? (row % 2 ? 2 : 0) : row === calm || (trick && row === 0) || (n === 0 && row % 2 === 0) ? 0 : n > 1 && !trick && d.next() < 0.4 ? 2 : 1;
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
  return { ...course, halt: course.stop ? lineAt(course.stop.line) + HALT : null, long: lineAt(count) + ROLL, things, gusts, puddles, hedges };
}

/** A tumbleweed, for whoever comes from lane `way`. It's past the middle of the road when you get there, so where it came from is free. Some have a hole beside them, never in the lane that's left. */
function rollIn(d: ReturnType<typeof dice>, way: number, rolled: number[], holes: boolean) {
  const [a, b] = rolled.slice(-2);
  const goes = a && a === b ? -a : d.next() < 0.5 ? -1 : 1; // never three the same way
  const from = goes > 0 ? 0 : 2; // the lane it came in over
  // Some are only just past the middle. Not if you'd have to cross the whole road for it
  if (Math.abs(way - from) < 2 && d.next() < 0.45) return { goes, x: goes * (0.05 + d.next() * 0.15), way: from, hole: null };
  const free = Math.abs(way - from) < 2 && d.next() < 0.5 ? from : 1;
  return { goes, x: goes * (0.46 + d.next() * 0.16), way: free, hole: holes && d.next() < 0.5 ? (free === 1 ? from : 1) : null };
}

/** The next bend: to the other side, or on a little, and never so far that a car can't follow. */
function bend(from: number, a: number, b: number) {
  const way = from ? -Math.sign(from) : a < 0.5 ? -1 : 1;
  return Math.max(-0.45, Math.min(0.45, from + way * (0.35 + b * 0.25)));
}

/** The gap in the hedges at this point: its middle, and how far from it you can be. Null where there are none. */
export function gapAt({ hedges }: Pick<Road, 'hedges'>, at: number) {
  const g = hedges.find((o) => at > o.from && at < o.to);
  if (!g) return null;
  const k = ((at - g.from) / (g.to - g.from)) * (g.bends.length - 1);
  const i = Math.min(g.bends.length - 2, Math.floor(k));
  const x = g.bends[i] + (g.bends[i + 1] - g.bends[i]) * (0.5 - 0.5 * Math.cos((k - i) * Math.PI));
  return { x, half: GAP + 1.2 * (1 - Math.min(1, (at - g.from) / TAPER, (g.to - at) / TAPER)) };
}
export const inPuddle = (road: Road, at: number) => road.puddles.some((o) => at > o.from && at < o.to);

/** Where a thing is across the road while you're at `at`. Zombies come in from the side, and tumbleweeds from far out in the sagebrush. */
export const where = (t: Thing, at: number) => {
  const x = t.x - t.drift * (t.at - at);
  return t.kind === 'weed' ? x : Math.max(-1.25, Math.min(1.25, x));
};

/** How far the wind holds you off, at this point of the road. */
export function windAt(road: Road, at: number) {
  for (const g of road.gusts) if (at > g.from && at < g.to) return g.push * Math.min(1, (at - g.from) / EASE, (g.to - at) / EASE);
  return 0;
}

/** `aim`: where you steer. `speed`: a part of full speed. `met`: how many of the road's things are behind you. `fooled`: how much food wasn't there. `stop`: whether you've stopped for whoever stands in the road: not yet, you're standing there, or you've been let through. */
export type Drive = { at: number; x: number; aim: number; speed: number; met: number; safe: number; bumps: number; fooled: number; stop: 'ahead' | 'there' | 'done'; haul: Record<Found, number>; over: boolean };
export const setOff = (): Drive => ({ at: 0, x: 0, aim: 0, speed: 0, met: 0, safe: 0, bumps: 0, fooled: 0, stop: 'ahead', haul: { food: 0, scrap: 0 }, over: false });

/** `lost`: what fell out, if you had anything. `n` is null for a hedge. `gentle`: you were going too slowly for it to count. `through`: there was nothing there. `halt`: you've stopped for whoever stands in the road, and only `letThrough()` lets you drive on. */
export type DriveEvent = { t: 'got'; n: number; what: Found } | { t: 'bump'; n: number | null; lost: Found | null } | { t: 'gentle'; n: number } | { t: 'through'; n: number } | { t: 'halt' } | { t: 'over' };

const TICK = 1 / 60;
function bump(d: Drive, n: number | null): DriveEvent {
  const lost: Found | null = !(d.haul.food + d.haul.scrap) ? null : d.haul.scrap > d.haul.food ? 'scrap' : 'food';
  if (lost) d.haul[lost]--;
  d.bumps++;
  d.safe = d.at + MERCY;
  d.speed = GENTLE;
  return { t: 'bump', n, lost };
}
/** He has stepped aside. */
export const letThrough = (d: Drive) => void (d.stop = 'done');
/** Whether he's still in the way: you can get up to him, and no further. */
const blocked = (d: Drive, road: Road) => road.halt !== null && d.stop !== 'done' && d.at <= road.halt;
/** Drives on for `ms`. `hold`: a thumb is down. `slide`: how far it went to the side since the last time, in halves of the road. */
export function drive(d: Drive, road: Road, ms: number, hold: boolean, slide = 0): DriveEvent[] {
  const ev: DriveEvent[] = [];
  if (d.stop === 'there') return ev;
  if (hold) d.aim += slide;
  for (let left = Math.min(ms, 250) / 1000; left > 1e-6 && !d.over; left -= TICK) {
    const s = Math.min(TICK, left);
    d.speed = hold ? Math.min(1, d.speed + s * 1.3) : Math.max(0, d.speed - s * 2.2);
    const halt = blocked(d, road) ? road.halt! : null;
    // Nobody runs him over: with your thumb still down, it rolls right up to him and stops there
    if (halt !== null) d.speed = Math.min(d.speed, Math.max(0.1, (halt - d.at) / 20));
    d.at += d.speed * SPEED * s;
    if (halt !== null && d.at >= halt) [d.at, d.speed] = [halt, 0];
    if (halt !== null && !d.speed && d.at >= halt - CLOSE) {
      d.stop = 'there';
      ev.push({ t: 'halt' });
      break;
    }
    if (!d.speed) break;
    const wind = windAt(road, d.at);
    d.aim = Math.max(-EDGE - wind, Math.min(EDGE - wind, d.aim)); // so sliding back always counts right away
    const wet = inPuddle(road, d.at);
    if (wet) d.aim = Math.max(d.x - 0.25, Math.min(d.x + 0.25, d.aim)); // and you don't shoot off to the side on the far end
    const off = d.aim + wind - d.x;
    d.x += Math.max(-1, Math.min(1, off * 5)) * Math.min(1, d.speed * 1.6) * 2.8 * (wet ? GRIP : 1) * s;
    if (Math.sign(d.aim + wind - d.x) !== Math.sign(off)) d.x = d.aim + wind;
    const gap = gapAt(road, d.at);
    if (gap && Math.abs(d.x - gap.x) > gap.half) {
      // The hedge gives a little, and turns you back
      const side = Math.sign(d.x - gap.x);
      d.x = gap.x + side * gap.half;
      if (side * (d.aim - d.x) > 0.1) d.aim = d.x + side * 0.1;
      if (d.speed >= GENTLE && d.at >= d.safe) ev.push(bump(d, null));
    }
    for (; d.met < road.things.length && road.things[d.met].at <= d.at; d.met++) {
      const t = road.things[d.met];
      if (Math.abs(where(t, d.at) - d.x) > REACH[t.kind]) continue;
      if (t.mirage) {
        if (t.kind === 'food') d.fooled++;
        ev.push({ t: 'through', n: d.met });
        continue;
      }
      if (isLoot(t.kind)) {
        d.haul[t.kind]++;
        ev.push({ t: 'got', n: d.met, what: t.kind });
      } else if (d.speed < GENTLE || d.at < d.safe) ev.push({ t: 'gentle', n: d.met });
      else ev.push(bump(d, d.met));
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
