// The traps in the school's bike workshop, made of bike parts: a bell on a tripwire, a chain, and a wheel. Each works once. Rules only, no visuals.
// You can see them all. You set one off by stepping in it, or by rolling something onto it, and so does a zombie that's after something. Calm ones know their way round them.
// None ever takes a heart, and none can keep you: a chain lets go, and whatever a wheel does to you, you end up somewhere you can walk from.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { dice } from './dice.ts';
import { lieDown } from './foil.ts';
import { slip } from './gadgets.ts';
import { FLAT } from './hound.ts';
import { canReach, flatten, idx, noise, open, pickUp, same, spot, steps, tileAt, type Event, type Raid, type Zombie } from './raid.ts';
import { rollerAt, wayRolling } from './rolling.ts';

export type TrapKind = 'bell' | 'chain' | 'wheel';
/** `face`: which way a wheel goes. The tile underneath is plain floor, so everything else on a raid works as if it weren't there. `by`: who set it off, which Wren wants to know. */
export type Trap = { id: number; at: Spot; kind: TrapKind; face: Dir; sprung: boolean; by?: Springer };
export type Springer = 'you' | 'zombie' | 'roller' | 'cumin' | 'wheel';

export const HEAR_BELL = 6; // steps
export const HEAR_CRASH = 5; // you, going down among the bike parts
export const HELD = { you: 2, zombie: 5 }; // turns in a chain
const TRAPS = 6;

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
/** The one that's there and still works. */
export const trapAt = (r: Pick<Raid, 'traps'>, s: Spot) => r.traps.find((t) => !t.sprung && same(t.at, s));
/** The tiles of all that still work. */
export const armed = (r: Pick<Raid, 'traps'>) => new Set(r.traps.filter((t) => !t.sprung).map((t) => idx(t.at)));

/** Where a wheel rolls: from its own tile on, up to anything solid or a hiding place. */
export function track(r: Pick<Raid, 'tiles'>, t: Pick<Trap, 'at' | 'face'>) {
  const way: Spot[] = [];
  for (let s = t.at; same(s, t.at) || (open(tileAt(r, s)) && !['c', 'H'].includes(tileAt(r, s))); s = go(s, t.face)) way.push(s);
  return way;
}
/** Who would come to a bell. */
export const wouldHear = (r: Raid, t: Trap) => r.zombies.filter((z) => z.mood !== 'chase' && !z.stun && steps(z.at, t.at) <= HEAR_BELL);

// ---- Going off ----
/** `z`: the zombie that's in it. `was`: where you came from, if it's you. */
export function spring(r: Raid, t: Trap, by: Springer, ev: Event[], z?: Zombie, was?: Spot) {
  if (t.sprung) return;
  t.sprung = true;
  t.by = by;
  ev.push({ t: 'sprung', at: t.at, kind: t.kind, by, ...(z ? { id: z.id } : {}) });
  if (t.kind === 'bell') return noise(r, t.at, HEAR_BELL, 'bell', ev);
  if (t.kind === 'chain') {
    // This turn counts too
    if (by === 'you') r.held = HELD.you + 1;
    else if (z) z.held = HELD.zombie + 1;
    return;
  }
  const way = track(r, t);
  ev.push({ t: 'launched', at: t.at, way });
  let hit = false; // once is enough
  for (const s of way) {
    if (same(s, r.at) && !hit) {
      hit = true;
      // Back where you came from, or along with it if you were only in its way. If there's no room, you stay
      const to = by === 'you' && was ? was : go(s, t.face);
      const free = open(tileAt(r, to)) && !r.zombies.some((o) => same(o.at, to));
      ev.push({ t: 'knocked', at: s });
      noise(r, s, HEAR_CRASH, 'crash', ev); // before it gets to the others, who then have no idea
      if (free) {
        r.at = to;
        r.rest = 0;
        pickUp(r, ev);
        const next = trapAt(r, to);
        if (next) spring(r, next, 'you', ev);
      }
    }
    const o = r.zombies.find((o) => same(o.at, s));
    if (o) {
      flatten(o, FLAT);
      delete o.held;
      ev.push({ t: 'bowled', id: o.id, at: s });
    }
    const next = trapAt(r, s);
    if (next) spring(r, next, 'wheel', ev, r.zombies.find((o) => same(o.at, s)));
  }
}
/** A zombie has just got there, on its own feet or not. */
export function treads(r: Raid, z: Zombie, ev: Event[]) {
  const t = trapAt(r, z.at);
  if (t) spring(r, t, 'zombie', ev, z);
  slip(r, z, ev); // or on Wren's marbles
  lieDown(r, z, ev); // or the foil blanket
}
/** Last thing in a turn: nobody is held or down for longer than that because of when in the turn it happened. */
export function trapsTurn(r: Raid) {
  if (r.held) r.held--;
  if (!r.traps.length) return;
  for (const z of r.zombies) {
    if (z.held) z.held = Math.min(z.held, HELD.zombie);
    if (z.flat) z.stun = Math.min(z.stun, FLAT);
  }
}

// ---- Rigging the place ----
/** The lockers, in the walls, and what guards each: one of every kind. The other three are out on the floor, one of every kind too. */
export function addTraps(r: Raid, n: number) {
  const d = dice(r.seed, `traps${n}`);
  const add = (at: Spot, kind: TrapKind, face: Dir) => r.traps.push({ id: r.traps.length, at, kind, face, sprung: false });
  const plain = (s: Spot) => tileAt(r, s) === '.';
  // In a wall above a free tile, and never side by side
  const walls = d.shuffle(r.tiles.flatMap((t, i) => (t === '#' && spot(i).y < 7 && plain(go(spot(i), 'S')) ? [i] : [])));
  for (const kind of d.shuffle<TrapKind>(['bell', 'chain', 'wheel'])) {
    const i = walls.find((i) => {
      const at = go(spot(i), 'S');
      return r.tiles[i] === '#' && plain(go(at, 'S')) && ['J', 'P'].every((k) => tileAt(r, go(spot(i), 'W')) !== k && tileAt(r, go(spot(i), 'E')) !== k)
        && r.traps.every((t) => steps(t.at, at) > 1) && (kind !== 'wheel' || track(r, { at, face: 'S' }).length > 3) && around(r, idx(at));
    });
    if (i === undefined) return;
    r.tiles[i] = 'P';
    add(go(spot(i), 'S'), kind, 'S');
  }
  const kinds = d.shuffle<TrapKind>(['bell', 'chain', 'wheel']);
  for (const i of d.shuffle(r.tiles.flatMap((t, i) => (t === '.' && spot(i).y > 1 && spot(i).y < 9 ? [i] : [])))) {
    if (!kinds.length) return;
    const at = spot(i);
    if (r.traps.some((t) => steps(t.at, at) < 3) || tileAt(r, go(at, 'N')) === 'J') continue;
    const ways = DIRS.map((face) => ({ face, long: track(r, { at, face }).length })).filter((o) => o.long > 3);
    if (kinds[0] === 'wheel' && !ways.length) continue;
    if (around(r, i)) add(at, kinds.shift()!, ways.length ? d.pick(ways).face : 'S');
  }
}
const walled = (r: Raid, more = -1) => {
  const live = armed(r);
  return r.tiles.map((t, i) => (live.has(i) || i === more ? ('#' as const) : t === 'P' ? ('#' as const) : t));
};
/** Whether, with one more there, you can still get to everything but the lockers without stepping in any. A zombie could shut that way, but then there's still the one through a trap. */
const around = (r: Raid, i: number) => canReach({ tiles: walled(r, i), at: r.at });

/** How to roll something onto a trap, without stepping in another. Null if nothing gets there. */
export function rollOnto(r: Raid, t: Trap) {
  const live = armed(r);
  return wayRolling(r, (_, it) => same(it, t.at), (i) => live.has(i));
}
/** Which trap stands in front of a locker. */
export const guardOf = (r: Raid, i: number) => trapAt(r, go(spot(i), 'S'));

/** All of them are there, there's a way round to everything but the lockers, and something can be rolled onto each trap in front of one. */
export function trapsFair(r: Raid) {
  const lockers = r.tiles.flatMap((t, i) => (t === 'P' ? [i] : []));
  return r.traps.length === TRAPS && lockers.length === 3 && !r.zombies.some((z) => trapAt(r, z.at)) && !r.traps.some((t) => rollerAt(r, t.at))
    && canReach({ tiles: walled(r), at: r.at }) && lockers.every((i) => rollOnto(r, guardOf(r, i)!));
}
