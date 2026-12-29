// The figures at the film museum: most are wax, and some are zombies standing just as still, which lunge when you come close.
// A noise makes the real ones turn to it, which gives them away. Rules only, no visuals (src/scenes/Raid.ts has those).
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { dice } from './dice.ts';
import { lionAt } from './lions.ts';
import { FLAT, houndHere } from './hound.ts';
import { palHere } from './pal.ts';
import { canReach, chokes, clearLine, flatten, flood, hiding, idx, noise, open, same, shutDoor, spot, steps, tileAt, type Event, type Raid } from './raid.ts';

export const HEAR_WHISTLE = 8; // zombies walking about come to it from this far
export const WHISTLE_TESTS = 4; // but only figures this close are given away by it
export const HEAR_TOPPLE = 5; // a wax one falling over
const MOOSE_TELLS = 4; // by night, how far off Moose knows a real one
const CUMIN_TELLS = 2; // day or night, how near one has to be before Cumin whines at it
const STUNNED = 4; // turns a bottle on the head keeps a real one from lunging

export type Figure = {
  id: number; // becomes the zombie's, once it lunges
  at: Spot; face: Dir;
  real: boolean;
  known: boolean; // you've found out which it is, and the screen shows it
  stun: number;
};

export const figureAt = (r: Pick<Raid, 'figures'>, s: Spot) => r.figures.find((f) => same(f.at, s));
/** Someone who isn't a zombie is in the way: a figure or a sea lion. */
export const standing = (r: Pick<Raid, 'figures' | 'lions'>, s: Spot) => !!figureAt(r, s) || !!lionAt(r, s);

const LEFT: Record<Dir, Dir> = { N: 'W', W: 'S', S: 'E', E: 'N' };
const RIGHT: Record<Dir, Dir> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
/** Where it could grab you: right in front of it, and on either side, but not behind its back. */
export const reach = (r: Raid, f: Figure) =>
  f.stun ? [] : [f.face, LEFT[f.face], RIGHT[f.face]].map((d) => go(f.at, d)).filter((s) => open(tileAt(r, s)) && !['c', 'H'].includes(tileAt(r, s))).map(idx);
/** Every tile where one you haven't tested might grab you, and every tile where one you know is real will. */
export function grabs(r: Raid) {
  const will = new Set(r.figures.filter((f) => f.known && f.real).flatMap((f) => reach(r, f)));
  const might = new Set(r.figures.filter((f) => !f.known).flatMap((f) => reach(r, f)).filter((i) => !will.has(i)));
  return { might, will };
}

// ---- Setting them up ----
const walled = (r: Raid, tiles = r.tiles) => tiles.map((t, i) => (r.figures.some((f) => idx(f.at) === i) ? ('#' as const) : t));
const unlocked = (r: Raid) => r.tiles.map((t) => (shutDoor(t) ? ('.' as const) : t));

/** Whether you can get beside everything, going round these tiles. */
function wayRound(r: Raid, bad: Set<number>) {
  const tiles = walled(r, unlocked(r));
  const walk = flood(tiles, [idx(r.at)], (i) => bad.has(i));
  return (t: Raid['tiles'][number], i: number) => !['b', 'C', 'F'].includes(t) || DIRS.some((d) => tileAt({ tiles }, go(spot(i), d)) !== '#' && walk.has(idx(go(spot(i), d))));
}
/** There's a way to everything round every real one. But none to the cells that is safe without finding out who's real. */
export function figuresFair(r: Raid) {
  const real = r.figures.filter((f) => f.real);
  if (!r.tiles.every(wayRound(r, new Set(real.flatMap((f) => reach(r, f)))))) return false;
  const safe = wayRound(r, new Set(r.figures.flatMap((f) => reach(r, f))));
  if (r.tiles.some((t, i) => t === 'b' && safe(t, i))) return false;
  return true;
}
/** Everything is in reach with all of them standing there, and no zombie could cut you off. */
export const roomy = (r: Raid) => canReach({ tiles: walled(r, unlocked(r)), at: r.at }) && !chokes(walled(r, unlocked(r))).length && !chokes(walled(r)).length;

/** Stands them about the rooms, never two side by side, and picks which are real. */
export function addFigures(r: Raid, n: number, real: number, attempt: number) {
  const d = dice(r.seed, `figures${attempt}`);
  for (const i of d.shuffle(r.tiles.flatMap((t, i) => (t === '.' && spot(i).y < 9 ? [i] : [])))) {
    if (r.figures.length >= n) break;
    const at = spot(i);
    if (r.figures.some((f) => steps(f.at, at) < 2)) continue;
    // Looking out into the room, not at a wall
    const ways = DIRS.filter((w) => open(tileAt(r, go(at, w))));
    if (!ways.length) continue;
    r.figures.push({ id: r.nextId, at, face: d.pick(ways), real: false, known: false, stun: 0 });
    if (roomy(r)) r.nextId++;
    else r.figures.pop();
  }
  // Placing them is the slow part, so a few choices of who's real are tried for each
  for (let tries = 0; tries < 12; tries++) {
    const who = d.shuffle(r.figures).slice(0, real);
    for (const f of r.figures) f.real = who.includes(f);
    if (figuresFair(r)) return;
  }
}

// ---- Finding out ----
/** You know which it is from now on. Whatever else can tell only has to call this. */
function tell(at: Spot, who: Figure[], ev: Event[], by: 'noise' | 'moose' | 'cumin') {
  const fresh = who.filter((f) => !f.known);
  for (const f of fresh) f.known = true;
  if (fresh.length) ev.push({ t: 'told', at, by, real: fresh.filter((f) => f.real).map((f) => f.at), wax: fresh.filter((f) => !f.real).map((f) => f.at) });
}
/** A noise: the real ones turn to it, every time, and wax doesn't. */
export function turnHeads(r: Raid, at: Spot, size: number, ev: Event[]) {
  const near = r.figures.filter((f) => steps(f.at, at) <= size);
  for (const f of near) {
    const [dx, dy] = [at.x - f.at.x, at.y - f.at.y];
    if (f.real && (dx || dy)) f.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : dy > 0 ? 'S' : 'N';
  }
  tell(at, near, ev, 'noise');
}

export function whistle(r: Raid, ev: Event[]) {
  if (!r.figures.length && r.site !== 'museum') return false;
  noise(r, r.at, HEAR_WHISTLE, 'whistle', ev);
  return true;
}

// ---- Close up ----
const wake = (r: Raid, f: Figure, ev: Event[]) => {
  r.figures = r.figures.filter((o) => o !== f);
  r.zombies.push({ id: f.id, at: f.at, face: DIRS.find((d) => same(go(f.at, d), r.at)) ?? f.face, hp: 2, mood: 'chase', pace: true, goal: r.at, timer: 3, stun: 0, lured: false, braced: 0, knows: false, figure: true, lunging: true });
  ev.push({ t: 'lunged', id: f.id, at: f.at });
};
/** Cumin runs into one. Wax goes over with a crash. A real one is a zombie now, and flat on its back: he sees to that. */
export function bowlOver(r: Raid, s: Spot, ev: Event[]) {
  const f = figureAt(r, s)!;
  r.figures = r.figures.filter((o) => o !== f);
  if (!f.real) return ev.push({ t: 'toppled', at: s }), noise(r, s, HEAR_TOPPLE, 'topple', ev);
  const z: Raid['zombies'][number] = { id: f.id, at: s, face: f.face, hp: 2, mood: 'search', pace: true, goal: null, timer: 4, stun: 0, lured: false, braced: 0, knows: false, figure: true };
  flatten(z, FLAT);
  r.zombies.push(z);
}
/** Any real one that can reach you comes alive. You get one move before it bites. */
export function lunges(r: Raid, ev: Event[]) {
  if (hiding(r)) return;
  for (const f of r.figures) if (f.real && reach(r, f).includes(idx(r.at))) wake(r, f, ev);
}

/** You hit one. A real one that can't see you goes down without a sound. Wax goes over with a crash, and leaves its tile free. */
export function hitFigure(r: Raid, f: Figure, ev: Event[]) {
  const armed = r.bat > 0;
  if (f.real && !armed) return wake(r, f, ev);
  if (armed) r.bat--;
  r.figures = r.figures.filter((o) => o !== f);
  ev.push(f.real ? { t: 'killed', id: f.id, at: f.at } : { t: 'toppled', at: f.at });
  if (armed && !r.bat) ev.push({ t: 'batbroke', at: r.at });
  if (!f.real) noise(r, f.at, HEAR_TOPPLE, 'topple', ev);
}
/** A bottle right on one: a real one is dazed for a while. */
export function dazeFigure(r: Raid, s: Spot) {
  const f = figureAt(r, s);
  if (f?.real) f.stun = STUNNED + 1; // this turn counts too
}

/** Their part of a turn, last of all. By night Moose knows a dead thing when he sees one. Cumin has to be close, but he smells it. */
export function figuresTurn(r: Raid, ev: Event[]) {
  for (const f of r.figures) if (f.stun) f.stun--;
  if (r.night && palHere(r)) tell(r.at, r.figures.filter((f) => Math.hypot(f.at.x - r.at.x, f.at.y - r.at.y) <= MOOSE_TELLS && clearLine(r, r.at, f.at)), ev, 'moose');
  if (houndHere(r)) tell(r.at, r.figures.filter((f) => steps(f.at, r.at) <= CUMIN_TELLS), ev, 'cumin');
}
