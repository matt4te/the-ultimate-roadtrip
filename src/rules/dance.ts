// The dance hall. A jukebox plays a line dance, and the zombies on the floor do its steps, all of them at once, one step every turn.
// Do the same step and nobody notices you, wherever they're looking. Out of step, whoever is right beside you once they've moved does.
// On a clap everybody stands still, and you can move any way you like. Every song ends where it began, so the line alone never gets you across. Rules only, no visuals.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import type { dice } from './dice.ts';
import { alert, flood, hiding, idx, open, same, searchable, spot, stepOnto, steps, takeOut, tileAt, type Act, type Event, type Raid, type Zombie } from './raid.ts';
import { treads } from './traps.ts';

/** One step of a song: which way, or a clap. */
export type Beat = Dir | '*';
/** What the jukebox has: one from side to side, one up and back, and one round in a square. Each ends where it began. */
export const SONGS: readonly (readonly Beat[])[] = [
  ['E', 'E', '*', 'W', 'W', '*'],
  ['N', 'N', '*', 'S', 'S', '*'],
  ['N', 'E', '*', 'S', 'W', '*'],
];
export const SHOWN = 4; // steps ahead that are always shown
export const HEAR_DANCING = 3; // steps: over the music, they hear nothing from farther off, however loud
export const COIN = 'scrap'; // what the jukebox takes

/** `beat`: the step that comes next. `inStep`: what you just did was in step, so nobody noticed you. */
export type Dance = { song: number; beat: number; inStep: boolean };

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
export const onFloor = (r: Pick<Raid, 'tiles'>, s: Spot) => tileAt(r, s) === '=';
/** The step that's `n` after the next one, and -1 is the last one. */
export const beatAt = (r: Pick<Raid, 'dance'>, n = 0): Beat => {
  const all = SONGS[r.dance!.song];
  return all[(r.dance!.beat + n + all.length) % all.length];
};
/** The song a scrap would put on. */
export const nextSong = (r: Pick<Raid, 'dance'>) => (r.dance!.song + 1) % SONGS.length;
/** How far a song has taken everyone by this step. */
const drift = (song: number, beat: number): Spot => SONGS[song].slice(0, beat % SONGS[song].length).reduce<Spot>((s, b) => (b === '*' ? s : go(s, b)), { x: 0, y: 0 });

// ---- Their places in the line ----
// A place (`slot`) is where its dancer stands as the song starts. Everyone moves alike, so two of them never meet.
const placeAt = (r: Raid, s: Spot, beat = r.dance!.beat): Spot => {
  const by = drift(r.dance!.song, beat);
  return { x: s.x - by.x, y: s.y - by.y };
};
const fitsFloor = (r: Raid, slot: Spot, song = r.dance!.song) => SONGS[song].every((_, n) => { const by = drift(song, n); return onFloor(r, { x: slot.x + by.x, y: slot.y + by.y }); });
/** In the line and doing the steps, so it only minds who's right beside it. */
export const dancing = (r: Pick<Raid, 'dance'>, z: Zombie) => !!r.dance && !!z.slot && z.mood === 'calm' && !z.stun && same(z.at, { x: z.slot.x + drift(r.dance.song, r.dance.beat).x, y: z.slot.y + drift(r.dance.song, r.dance.beat).y });
/** Falls in right where it stands, if the whole song fits on the floor from there. */
function fallIn(r: Raid, z: Zombie) {
  const slot = placeAt(r, z.at);
  if (!onFloor(r, z.at) || !fitsFloor(r, slot)) return void delete z.slot;
  z.slot = slot;
}

/** Who can't do this step, for a wall, or for somebody who isn't dancing. Whoever is right behind them can't either. They stamp on the spot. */
function stampers(r: Raid, d: Dir, line: Zombie[], you: 'dances' | 'stands' | 'away') {
  const still = new Set(r.zombies.filter((z) => !line.includes(z)).map((z) => idx(z.at)));
  if (you === 'stands') still.add(idx(r.at));
  const stay = new Set<Zombie | 'you'>();
  for (let more = true; more; ) {
    more = false;
    for (const z of line) if (!stay.has(z) && (!onFloor(r, go(z.at, d)) || still.has(idx(go(z.at, d))))) stay.add(z), still.add(idx(z.at)), (more = true);
    if (you === 'dances' && !stay.has('you') && (!open(tileAt(r, go(r.at, d))) || still.has(idx(go(r.at, d))))) stay.add('you'), still.add(idx(r.at)), (more = true);
  }
  return stay;
}
/** Where one will be once the next step is done. */
function nextSpot(r: Raid, z: Zombie): Spot {
  const b = beatAt(r);
  if (b === '*') return z.at;
  return stampers(r, b, r.zombies.filter((o) => dancing(r, o)), 'away').has(z) ? z.at : go(z.at, b);
}
/** Every tile where one of them would notice you after your next move, unless that move is in step. None on a clap. */
export function minds(r: Raid, z: Zombie): number[] {
  if (beatAt(r) === '*' || z.blind) return [];
  const s = nextSpot(r, z);
  return [s, ...DIRS.map((d) => go(s, d))].filter((n) => open(tileAt(r, n)) && !['c', 'H'].includes(tileAt(r, n))).map(idx);
}

// ---- You ----
/** Whether the Dance button does anything: you're on the floor. */
export const canDance = (r: Raid) => !!r.dance && !r.over && onFloor(r, r.at);
/** Whether going that way is doing the step: on the floor, or onto it. Something to search or somebody who isn't dancing comes first. */
export function isStep(r: Raid, d: Dir) {
  if (!r.dance || beatAt(r) !== d) return false;
  const to = go(r.at, d);
  const t = tileAt(r, to);
  if (!(onFloor(r, r.at) || t === '=') || searchable(t) || t === 'J' || t === 'j') return false;
  const z = r.zombies.find((z) => same(z.at, to));
  return !z || dancing(r, z);
}
/** Where the next step leaves you: one on, or where you are, stamping. */
const led = (r: Raid, d: Dir) => (isStep(r, d) && !stampers(r, d, r.zombies.filter((z) => dancing(r, z)), 'dances').has('you') ? go(r.at, d) : r.at);
/** Where you'd be after each of the next steps, if you did them all. */
export function wayAhead(r: Raid, n = SHOWN) {
  const all: Spot[] = [];
  let at = r.at;
  for (let i = 0; i < n && (i === 0 || onFloor(r, at)); i++) {
    const b = beatAt(r, i);
    if (!i && b !== '*') at = led(r, b);
    else if (b !== '*' && onFloor(r, at) && open(tileAt(r, go(at, b)))) at = go(at, b);
    all.push(at);
  }
  return all;
}

/** Where nobody would notice you after your next move, for being in step: where the step leads, or on a clap anywhere on the floor, or off it from there. Whoever is after you already still would. */
export function unminded(r: Raid): number[] {
  if (!r.dance || r.over) return [];
  const b = beatAt(r);
  const here = onFloor(r, r.at);
  if (b !== '*') return here || isStep(r, b) ? [idx(led(r, b))] : [];
  return [r.at, ...DIRS.map((d) => go(r.at, d))].filter((s) => open(tileAt(r, s)) && !r.zombies.some((z) => same(z.at, s)) && (here || onFloor(r, s))).map(idx);
}

/** Feeding the jukebox: the next song, from its first step. They all wait for it, so nobody minds you that turn. */
export function changeSong(r: Raid, at: Spot, ev: Event[]) {
  if (!r.bag.includes(COIN)) return ev.push({ t: 'nocoin', at }), false;
  takeOut(r, COIN);
  Object.assign(r.dance!, { song: nextSong(r), beat: 0 });
  for (const z of r.zombies) if (z.slot) fallIn(r, z);
  ev.push({ t: 'song', at });
  return true;
}

const HITS: Event['t'][] = ['killed', 'bashed', 'shoved', 'hat', 'tipped'];
/** The step itself, right after what you did. `was`: where you stood. Says who did it. */
export function danceTurn(r: Raid, was: Spot, ev: Event[]): Set<Zombie> {
  const { dance } = r;
  if (!dance || ev.some((e) => e.t === 'song')) return new Set();
  const b = beatAt(r);
  const hit = ev.some((e) => HITS.includes(e.t));
  const line = r.zombies.filter((z) => dancing(r, z));
  let missed = false;
  if (b === '*') {
    // Anything goes, but for a hit
    dance.inStep = !hit && (onFloor(r, was) || onFloor(r, r.at));
    missed = hit;
  } else {
    const stay = stampers(r, b, line, dance.inStep ? 'dances' : 'stands');
    for (const z of line) {
      z.face = b;
      if (!stay.has(z)) z.at = go(z.at, b);
    }
    if (dance.inStep && !stay.has('you')) stepOnto(r, go(r.at, b), ev);
    else if (dance.inStep) ev.push({ t: 'stamped', at: r.at });
    missed = !dance.inStep;
  }
  dance.beat = (dance.beat + 1) % SONGS[dance.song].length;
  if (missed && !hiding(r)) for (const z of line) if (!z.blind && steps(z.at, r.at) === 1) alert(r, z, ev);
  for (const z of line) {
    if (z.mood === 'calm' && !dancing(r, z)) fallIn(r, z); // it stamped, so it's a step behind the others
    treads(r, z, ev);
  }
  return new Set(line);
}

/** One who'd rather dance, and isn't: it heads for the nearest place where it can fall in by the time it gets there. False if there's none, and then it wanders. */
export function backInLine(r: Raid, z: Zombie, walk: (to: Spot) => boolean) {
  const taken = new Set(r.zombies.filter((o) => o !== z && dancing(r, o)).map((o) => `${o.slot!.x},${o.slot!.y}`));
  const beat = r.dance!.beat;
  const suits = (s: Spot, k: number) => {
    const slot = placeAt(r, s, beat + k);
    return onFloor(r, s) && fitsFloor(r, slot) && !taken.has(`${slot.x},${slot.y}`) && !same(s, r.at);
  };
  if (suits(z.at, 0)) return fallIn(r, z), true;
  const seen = new Set([idx(z.at)]);
  let line = [z.at];
  for (let k = 0; line.length; k++) {
    line = line.flatMap((s) => DIRS.map((d) => go(s, d)).filter((n) => open(tileAt(r, n)) && !seen.has(idx(n)) && !!seen.add(idx(n))));
    const to = line.find((s) => suits(s, k));
    if (!to) continue;
    walk(to);
    if (same(z.at, to) && !k) fallIn(r, z);
    return true;
  }
  return false;
}

// ---- Setting up ----
export function startDance(r: Raid, d: ReturnType<typeof dice>) {
  r.dance = { song: d.below(SONGS.length), beat: 0, inStep: false };
}
/** So many of them in the line, never so many that there's no room between them. */
export function addDancers(r: Raid, d: ReturnType<typeof dice>, n: number, add: (at: number, more: Partial<Zombie>) => void) {
  const places = d.shuffle(r.tiles.flatMap((_, i) => (fitsFloor(r, spot(i)) ? [i] : [])));
  for (const i of places.slice(0, Math.min(n, Math.floor(places.length * 0.6)))) add(i, { dances: true, slot: spot(i) });
}
/** You can get to the floor, the jukebox and the coat check, and whatever plays, there's room to fall in. */
export function hallFair(r: Raid) {
  const walk = flood(r.tiles, [idx(r.at)], () => false);
  const near = (t: string) => r.tiles.some((o, i) => o === t && DIRS.some((d) => { const s = go(spot(i), d); return open(tileAt(r, s)) && walk.has(idx(s)); }));
  return near('j') && near('q') && SONGS.every((_, song) => r.tiles.filter((_, i) => fitsFloor(r, spot(i), song)).length >= 10);
}
/** How the Dance button is written down in a raid's list of acts. */
export const DANCE = 's' satisfies Act;
