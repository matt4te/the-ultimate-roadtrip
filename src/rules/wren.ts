// Wren, the teen mechanic, and her tall bike: three visits to the school's workshop, at most one step on each raid. Rules only, no visuals.
// How far you've got is trip.wren: 0 not met, 1 she gave you the list, 2 she got her overtime done, 3 she rode it out. Every step is kept, won or lost.
// From then on she's at your camp, with her tools (benchAt()), and works on the car there: what she adds is in src/rules/bike.ts.
// Nothing can happen to her. She works at her bench, up on the bike and out of anyone's reach, and rides over everybody's heads. She's in nobody's way.
import { DIRS, fair, STEP, thingAt, type Camp, type Spot } from './camp.ts';
import { idx, noise, open, same, spot, steps, summon, takeOut, tileAt, type Event, type Raid } from './raid.ts';
import { wayRolling } from './rolling.ts';
import { trapAt } from './traps.ts';

export const RIDDEN = 3;
export const LIST = 2; // parts she wants on the second visit, and again on the third
export const WORK = 12; // turns her overtime takes
export const KEEP_OFF = 2; // steps around her bench that zombies have to be kept out of meanwhile
export const HEAR_CLANG = 6;
export const HEAR_RING = 6;
export const OVERTIME_TIER = 1; // the night of her overtime is never at its hardest, however often you've raided there
const CLANGS = 4; // she hammers on every fourth turn of work
const RINGS = 4; // and rings her bell on every fourth she's kept waiting
const CROWD = 1; // another zombie is on its way once she has worked this long
const HUMS = 4; // how near you hear her, before you've met

export type Grade = 'A' | 'A-' | 'see';
export const GRADES: readonly Grade[] = ['A', 'A-', 'see'];
/** What she wants to say when you walk up, or into her bench: it's day, or night, when it shouldn't be, she's short of parts, you have them, or she isn't there: out on her ride, or moved to your camp for good. */
export type Chat = 'tonight' | 'daylight' | 'short' | 'ready' | 'working' | 'riding' | 'gone' | 'moved';
export type Maker = {
  at: Spot; // the tile with her bench, or where she's riding
  bench: Spot;
  /** out: by night, before you've met. hidden: behind that sheet, by day. gone: off round the block, for the rest of the raid. moved: to your camp. */
  mood: 'out' | 'hidden' | 'bench' | 'working' | 'riding' | 'gone' | 'moved';
  told: boolean; // you've heard her humming, or she has said hello
  parcel: number; // parts you brought from camp for her
  handed: boolean; // she has all she needs for this visit
  n: number; // turns of work done, or tiles ridden
  way: Spot[]; // her line to the road, from in front of the bench
  waits: 'zombie' | 'cart' | 'trap' | null; // what's keeping her
  stuck: number; // and for how many turns
};

/** The night for her overtime, and the day for the test ride. */
export const isDue = (wren: number, night: boolean) => (wren === 1 && night) || (wren === 2 && !night);
const beside = (r: Raid) => !!r.maker && steps(r.at, r.maker.bench) === 1;
/** How many more it takes, out of your bag. */
export const owed = (r: Raid) => (r.maker?.handed ? 0 : Math.max(0, LIST - (r.maker?.parcel ?? 0)));
const enough = (r: Raid) => r.bag.filter((l) => l === 'parts').length >= owed(r);
/** She can get going: you're at the bench at the right time, with all she needs, or she has it from last time. */
export const canHand = (r: Raid) => r.maker?.mood === 'bench' && isDue(r.wren!, r.night) && beside(r) && enough(r);

/** The tiles around her bench that have to be free of zombies while she works. */
export const elbowRoom = (r: Raid): number[] => (r.maker?.mood === 'working' ? r.tiles.flatMap((t, i) => (open(t) && steps(spot(i), r.maker!.bench) <= KEEP_OFF ? [i] : [])) : []);
export const undisturbed = (r: Raid) => !r.zombies.some((z) => steps(z.at, r.maker!.bench) <= KEEP_OFF);
/** What she still has to ride, from where she is. */
export const lineLeft = (r: Raid): Spot[] => (r.maker?.mood === 'riding' ? r.maker.way.slice(r.maker.n) : []);
/** What stands on a tile of it. */
export const inHerWay = (r: Raid, s: Spot): 'cart' | 'trap' | null => (tileAt(r, s) === 'U' ? 'cart' : trapAt(r, s) ? 'trap' : null);

// ---- Before you get there ----
/** Puts her in a workshop that's fair already, and changes nothing about where anything is. False if there's no good line for her test ride: then another is laid out. */
export function addWren(r: Raid): boolean {
  if (r.wren === undefined) return true;
  const bench = spot(r.tiles.indexOf('Z'));
  const { wren, night } = r;
  const way = wren === 2 && !night ? lineOut(r, bench) : [];
  if (!way) return false;
  // By then the ones in front of the lockers have gone off. The three out on the floor still work
  if (wren === 1 && night) for (const t of r.traps.slice(0, 3)) t.sprung = true;
  r.maker = { at: bench, bench, mood: wren === RIDDEN ? 'moved' : wren ? 'bench' : night ? 'out' : 'hidden', told: false, parcel: r.parcel ?? 0, handed: !!r.handed, n: 0, way, waits: null, stuck: 0 };
  return true;
}

const around = (s: Spot) => DIRS.map((d) => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y }));
/** Her line: past one cart and one trap at least, never the same tile twice, and as short as that allows. You can always clear it: a cart in it can be rolled off, and a trap you can step in yourself. */
function lineOut(r: Raid, bench: Spot): Spot[] | null {
  const start = { x: bench.x, y: bench.y + 1 };
  const rides = (s: Spot) => ['.', 'U', 'E'].includes(tileAt(r, s));
  /** Shortest, from the last tile of `sofar` on. */
  const on = (sofar: Spot[], there: (s: Spot) => boolean): Spot[] | null => {
    const from = sofar[sofar.length - 1];
    if (there(from)) return sofar;
    const back = new Map<number, Spot | null>([...sofar.map((s) => [idx(s), null] as const)]);
    const line = [from];
    for (const s of line)
      for (const n of around(s)) {
        if (!rides(n) || back.has(idx(n))) continue;
        back.set(idx(n), s);
        if (there(n)) {
          const way = [n];
          for (let b = back.get(idx(n)); b && !same(b, from); b = back.get(idx(b))) way.unshift(b);
          return [...sofar, ...way];
        }
        if (tileAt(r, n) !== 'E') line.push(n);
      }
    return null;
  };
  let best: Spot[] | null = null;
  const goesOff = (way: Spot[]) => r.rollers.every((o) => !way.some((s) => same(s, o.at)) || wayRolling({ ...r, rollers: [o] }, (_, it) => !way.some((s) => same(s, it))));
  for (const cart of r.rollers)
    for (const trap of r.traps)
      for (const [a, b] of [[cart, trap], [trap, cart]]) {
        const first = on([start], (s) => same(s, a.at));
        const then = first && on(first, (s) => same(s, b.at));
        const way = then && on(then, (s) => tileAt(r, s) === 'E');
        if (way && (!best || way.length < best.length) && goesOff(way)) best = way;
      }
  return best;
}

// ---- What you do ----
/** You put the parts on her bench, those from camp first, and she gets going. */
export function hand(r: Raid, ev: Event[]): boolean {
  if (!canHand(r)) return false;
  const m = r.maker!;
  for (let i = owed(r); i > 0; i--) takeOut(r, 'parts');
  Object.assign(m, { parcel: 0, handed: true, told: true, mood: r.wren === 1 ? 'working' : 'riding', n: 0 });
  ev.push({ t: 'handed', at: m.bench });
  return true;
}
/** Walking into the bench once there's nothing on it to take. It costs no turn. */
export function chat(r: Raid, ev: Event[]) {
  const m = r.maker;
  if (!m) return;
  if (m.mood === 'out' || m.mood === 'hidden') return void ev.push({ t: 'warm', at: m.bench });
  const why: Chat = m.mood !== 'bench' ? m.mood : !isDue(r.wren!, r.night) ? (r.wren === 1 ? 'tonight' : 'daylight') : enough(r) ? 'ready' : 'short';
  ev.push({ t: 'chat', at: m.bench, why });
}

// ---- Her part of a turn, after everyone else's ----
function done(r: Raid, t: 'met' | 'overtime' | 'ridden', ev: Event[]) {
  const m = r.maker!;
  r.wren = r.wren! + 1;
  Object.assign(m, { handed: false, n: 0, waits: null, stuck: 0, told: true, mood: t === 'ridden' ? 'gone' : 'bench' });
  ev.push({ t, at: m.at });
}
/** Whose fault it is that traps went off: yours, or only a zombie's. */
export function blame(r: Raid): 'you' | 'cumin' | 'zombie' | 'none' {
  const by = r.traps.flatMap((t) => (t.sprung && t.by ? [t.by] : []));
  return by.some((b) => b === 'you' || b === 'roller') ? 'you' : by.includes('cumin') ? 'cumin' : by.length ? 'zombie' : 'none';
}
export function wrenTurn(r: Raid, ev: Event[]) {
  const m = r.maker;
  if (!m) return;
  if (m.mood === 'out') {
    if (m.told || !beside(r)) return;
    m.told = true;
    ev.push({ t: 'warm', at: m.bench });
  } else if (m.mood === 'hidden') {
    if (beside(r)) return done(r, 'met', ev);
    if (m.told || steps(r.at, m.bench) > HUMS) return;
    m.told = true;
    ev.push({ t: 'clink', at: m.bench });
  } else if (m.mood === 'bench') {
    if (m.told || !beside(r)) return;
    m.told = true;
    chat(r, ev);
  } else if (m.mood === 'working') {
    if (!undisturbed(r)) {
      if (m.waits) return;
      m.waits = 'zombie';
      return void ev.push({ t: 'paused', at: m.bench });
    }
    m.waits = null;
    m.n++;
    if (m.n >= WORK) return done(r, 'overtime', ev);
    ev.push({ t: 'worked', at: m.bench, n: m.n });
    if (m.n % CLANGS === 1) noise(r, m.bench, HEAR_CLANG, 'clang', ev);
    if (m.n === CROWD && !r.coming) summon(r, 'crowd', ev);
  } else if (m.mood === 'riding') {
    const next = m.way[m.n];
    const why = inHerWay(r, next);
    if (why) {
      if (m.waits !== why) m.stuck = 0, ev.push({ t: 'blocked', at: next, why });
      m.waits = why;
      if (m.stuck++ % RINGS === 0) noise(r, m.at, HEAR_RING, 'ring', ev);
      return;
    }
    Object.assign(m, { at: next, n: m.n + 1, waits: null, stuck: 0 });
    if (r.zombies.some((z) => same(z.at, next))) ev.push({ t: 'ducked', at: next });
    if (m.n >= m.way.length) done(r, 'ridden', ev);
  }
}

// ---- At camp ----
/** Where she stands with her toolbox, once she has moved in: by the car, beside it or in front, and in nobody's way. `others`: where everyone else sits. */
export function benchAt(c: Camp, you: Spot, others: readonly Spot[]): Spot {
  const all = c.cells.map((_, i) => ({ x: i % c.w, y: Math.floor(i / c.w) }));
  const by = all.filter((s) => thingAt(c, s) === (c.cells.includes('car') ? 'car' : 'tent'));
  const near = (s: Spot, list: readonly Spot[]) => Math.min(9, ...list.map((o) => steps(s, o)));
  // Behind the car you'd hardly see her, and she likes some elbow room
  const off = (s: Spot) => near(s, by) + (s.y < by[0].y ? 2.5 : 0) + (near(s, others) < 2 ? 0.7 : 0);
  const free = all.filter((s) => !same(s, you) && !thingAt(c, s) && !others.some((o) => same(o, s))).sort((a, b) => off(a) - off(b));
  const fits = (s: Spot) => roomFor(c, [s, ...others]);
  // From Bend on, with a free tile next to her for a workbench
  return (c.back && free.find((s) => fits(s) && besideHer(c, you, s, others))) || free.find((s) => fits(s)) || free[0]; // you can't finish the town without her, so she's always somewhere
}
/** Whether everything at camp is still in reach with things standing there. */
const roomFor = (c: Camp, all: readonly Spot[]) => fair({ ...c, cells: c.cells.map((t, i) => (!t && all.some((o) => i === o.y * c.w + o.x) ? 'stump' : t)) });
/** A free tile right next to her, rather to one side, where you see them both. */
const besideHer = (c: Camp, you: Spot, her: Spot, others: readonly Spot[]) =>
  (['E', 'W', 'S', 'N'] as const).map((d) => ({ x: her.x + STEP[d].x, y: her.y + STEP[d].y })).find((s) => !same(s, you) && !thingAt(c, s) && !others.some((o) => same(o, s)) && roomFor(c, [her, s, ...others]));
/** Where her workbench stands: next to her, or on the rare camp without room for that, as near as it goes. */
export function workbenchAt(c: Camp, you: Spot, her: Spot, others: readonly Spot[]): Spot | null {
  const near = c.cells.map((_, i) => ({ x: i % c.w, y: Math.floor(i / c.w) })).filter((s) => !same(s, you) && !same(s, her) && !thingAt(c, s) && !others.some((o) => same(o, s))).sort((a, b) => steps(a, her) - steps(b, her));
  return besideHer(c, you, her, others) ?? near.find((s) => roomFor(c, [her, s, ...others])) ?? null;
}
