// Moose the cat, before he's yours: three steps to win him over, at most one on each raid, at any site. And where he sits at camp.
// How far you've got is trip.moose: 0 not met, 1 glimpsed, 2 took your gift, 3 won over. Rules only, no visuals.
import { REPAIRS } from './bike.ts';
import { DIRS, fair, isNight, STEP, thingAt, type Camp, type Spot } from './camp.ts';
import { dice } from './dice.ts';
import { standing } from './figures.ts';
import { clearLine, idx, lit, same, spot, steps, takeOut, tileAt, wayTo, type Act, type Event, type Raid } from './raid.ts';

export const WON_OVER = 3;
export const BLINK = 3; // quiet turns of waiting near him
export const NEAR = 2; // how near that is, in steps
const SIGHT = 4; // how close you have to be to make him out
const START = 6.5; // how far off he is, at least, when a night raid starts
const HIDES = 6; // turns he stays away after a noise
const RUNS = 4; // about how many tiles of his run you see, when he's scared off

/** Him, in a raid. He's in nobody's way: zombies take no notice, and he slips aside for whoever steps on his tile. */
export type Cat = {
  at: Spot;
  den: Spot; // his spot in the stock room, where he sleeps by day
  haunts: number[]; // where he prowls by night
  goal: Spot | null; // where he's prowling to
  gone: number; // turns until he comes back from hiding
  still: number; // quiet turns you've waited near him
  seen: boolean; // you've had a look at him since he last hid
};

const walkable = (r: Raid, s: Spot) => ['.', ',', 'E', 'c', 'H'].includes(tileAt(r, s)); // not the cans: he knows better
const taken = (r: Raid, s: Spot) => same(s, r.at) || r.zombies.some((z) => same(z.at, s)) || standing(r, s);

const near = (r: Raid, s: Spot, reach = SIGHT) => Math.hypot(s.x - r.at.x, s.y - r.at.y) <= reach;

/** Whether you can make him out. */
export const seesMoose = (r: Raid) => !!r.cat && !r.cat.gone && near(r, r.cat.at) && lit(r, r.cat.at) && clearLine(r, r.at, r.cat.at);
/** Whether his eyes show, from any distance. */
export const seesEyes = (r: Raid) => !!r.cat && !r.cat.gone && clearLine(r, r.at, r.cat.at);
/** Whether you could leave him one food from your bag: he's right beside you, and hasn't had one yet. */
export const canGift = (r: Raid) => r.moose === 1 && r.bag.includes('food') && seesMoose(r) && steps(r.cat!.at, r.at) === 1;

/** Puts him in a new raid, unless he's won over already. It changes nothing else about the raid. `stock`: the tiles behind its locked doors. */
export function addMoose(r: Raid, den: Spot, stock: Set<number>) {
  if (r.moose === undefined || r.moose >= WON_OVER) return;
  const haunts = r.tiles.flatMap((t, i) => ((t === '.' || t === ',') && !stock.has(i) && spot(i).y < 10 && !near(r, spot(i)) ? [i] : []));
  r.cat = { at: den, den, haunts, goal: null, gone: 0, still: 0, seen: false };
  settle(r);
}

function settle(r: Raid) {
  const c = r.cat!;
  c.seen = false;
  c.goal = null;
  c.at = c.den;
  if (!r.night) return taken(r, c.at) ? slipAside(r) : undefined;
  const far = c.haunts.filter((i) => !taken(r, spot(i)) && !near(r, spot(i), r.turn ? SIGHT : START));
  if (far.length) c.at = spot(dice(r.seed, `moose${r.turn}`).pick(far));
  else if (taken(r, c.at)) slipAside(r);
}

function prowl(r: Raid) {
  const c = r.cat!;
  if (!c.goal || same(c.at, c.goal)) c.goal = spot(dice(r.seed, `prowl${r.turn}`).pick(c.haunts));
  const d = wayTo(r, c.at, c.goal, (s) => !walkable(r, s) || taken(r, s));
  const to = d && { x: c.at.x + STEP[d].x, y: c.at.y + STEP[d].y };
  if (to && !taken(r, to)) c.at = to; // his goal itself may be taken by now
  else c.goal = null;
}

/** Out from under whoever stepped on his tile, to the nearest free one. */
function slipAside(r: Raid) {
  const seen = new Set([idx(r.cat!.at)]);
  const line = [r.cat!.at];
  for (const s of line) {
    if (!taken(r, s)) return void (r.cat!.at = s);
    for (const d of DIRS) {
      const n = { x: s.x + STEP[d].x, y: s.y + STEP[d].y };
      if (!walkable(r, n) || seen.has(idx(n))) continue;
      seen.add(idx(n));
      line.push(n);
    }
  }
}

/** One step further with him. That's all for this raid. */
function closer(r: Raid, t: 'glimpse' | 'gift' | 'blink', ev: Event[]) {
  ev.push({ t, at: r.cat!.at });
  r.moose = r.moose! + 1;
  r.cat = null;
}

export function gift(r: Raid, ev: Event[]) {
  if (!canGift(r)) return false;
  takeOut(r, 'food');
  closer(r, 'gift', ev);
  return true;
}

// ---- The scare ----
// Zombies end his first two visits. It's only a scene: these say how it looks, and change nothing about the raid.
/** Whose groan he hears: the nearest one that's up, or else the nearest sleeper, muttering. Null once there's nobody left. */
export const groaner = (r: Raid, from: Spot) =>
  [...r.zombies].sort((a, b) => Number(a.mood === 'asleep') - Number(b.mood === 'asleep') || steps(a.at, from) - steps(b.at, from))[0] ?? null;

/** The way he runs, a tile at a time: away from `scare`, or for the road, without one or when he's cornered. He goes round
 *  zombies, but past you. Empty if they have him shut in. */
export function flees(r: Raid, from: Spot, scare: Spot | null): Spot[] {
  const to = (goal: Spot, solid: (s: Spot) => boolean) => {
    const way: Spot[] = [];
    for (let at = from; !same(at, goal); ) {
      const d = wayTo(r, at, goal, solid);
      if (!d) return [];
      at = { x: at.x + STEP[d].x, y: at.y + STEP[d].y };
      way.push(at);
    }
    return way;
  };
  const zombie = (s: Spot) => r.zombies.some((z) => same(z.at, s));
  const off = (s: Spot) => (scare ? steps(s, scare) : 0);
  const ways = r.tiles
    .flatMap((_, i) => (walkable(r, spot(i)) && !zombie(spot(i)) && steps(spot(i), from) <= RUNS ? [spot(i)] : []))
    .sort((a, b) => off(b) - off(a))
    .map((s) => ({ s, way: to(s, zombie) }))
    .filter(({ way }) => way.length && way.length <= RUNS + 2);
  if (scare && ways.length && off(ways[0].s) > off(from)) return ways[0].way;
  const road = to(spot(r.tiles.length - 5), zombie).slice(0, RUNS + 2);
  return road.length ? road : (ways[0]?.way ?? []);
}

/** His part of a turn, after everyone else's. `ev`: what has happened in it so far. */
export function mooseTurn(r: Raid, a: Act, ev: Event[]) {
  const c = r.cat;
  if (!c) return;
  const noisy = ev.some((e) => e.t === 'noise');
  if (noisy && r.moose! < 2) {
    if (seesMoose(r)) ev.push({ t: 'startled', at: c.at });
    c.gone = HIDES;
    return;
  }
  if (c.gone) {
    if (--c.gone) return;
    settle(r);
  }
  if (taken(r, c.at)) slipAside(r);
  // By night he wanders, until he notices you: then he sits and watches
  else if (r.night && r.turn % 2 && !seesMoose(r)) prowl(r);
  const waited = c.still;
  c.still = 0;
  if (!seesMoose(r)) return;
  if (r.moose === 0) return closer(r, 'glimpse', ev);
  if (r.moose === 2 && noisy && waited) ev.push({ t: 'flinch', at: c.at });
  if (r.moose === 2 && !noisy && a === '.' && steps(c.at, r.at) <= NEAR) {
    c.still = waited + 1;
    c.seen = true;
    if (c.still >= BLINK) return closer(r, 'blink', ev);
    ev.push({ t: 'still', at: c.at });
  } else if (!c.seen) {
    c.seen = true;
    ev.push({ t: 'watching', at: c.at });
  }
}

// ---- At camp ----
/** By day he naps in the bike's basket, once it has one. */
export const inBasket = (t: { bike: number; half: number }) => t.bike >= REPAIRS.length && !isNight(t.half);

/** In the rain he stays under cover: in the car you found, or, once he likes you, under a tarp by your tent at night.
 *  `open`: on a tile of his own, as `tarp` is (`seat()`). `level`: how close you are. `near`: he has given up his basket for a place by Cumin (src/rules/together.ts). */
export type Rest = 'basket' | 'car' | 'tarp' | 'open';
export function restsAt(t: { bike: number; half: number }, level: number, rains: boolean, car: boolean, near = 0): Rest {
  if (rains) return car && !(isNight(t.half) && level >= 3) ? 'car' : 'tarp';
  return inBasket(t) && !near ? 'basket' : 'open';
}

/** Otherwise he sits by Dad's radio, and nearer to your tent the closer you are (`level`, src/rules/friends.ts):
 *  as near as he can without being in the way, however far that is, or where you stand. */
export function seat(c: Camp, you: Spot, level = 1): Spot | null {
  const [radio, tent] = (['radio', 'tent'] as const).map((t) => c.cells.indexOf(t)).map((i) => ({ x: i % c.w, y: Math.floor(i / c.w) }));
  const way = Math.min(level - 1, 2) / 2; // halfway at level 2, and right by it from level 3
  const [x, y] = [radio.x + (tent.x - radio.x) * way, radio.y + (tent.y - radio.y) * way];
  const off = (s: Spot) => Math.hypot(s.x - x, s.y - y) + (s.y < y ? 0.2 : 0); // rather beside it or in front than behind
  const free = c.cells.map((_, i) => ({ x: i % c.w, y: Math.floor(i / c.w) })).filter((s) => !same(s, you) && !thingAt(c, s)).sort((a, b) => off(a) - off(b));
  // As if he were a stump: everything else must still be in reach
  return free.find((s) => fair({ ...c, cells: c.cells.map((t, i) => (i === s.y * c.w + s.x ? 'stump' : t)) })) ?? null;
}
