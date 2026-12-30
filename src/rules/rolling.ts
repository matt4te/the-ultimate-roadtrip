// Things on wheels that you can move, such as the bookstore's shelves. Walk into one to push it a step, or hold it and back up to pull it. Rules only, no visuals.
// Nothing here knows what it is that rolls. A trap is on plain floor, so anything can roll onto it, and sets it off (src/rules/traps.ts).
// Every push can be undone by a pull, and every pull by a push. That's why no arrangement can trap you: whatever you add, keep that true.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { standing } from './figures.ts';
import { spring, trapAt, treads } from './traps.ts';
import { idx, noise, open, same, spot, stepOnto, tileAt, type Event, type Raid, type Tile, type Zombie } from './raid.ts';

export const HEAR_ROLL = 3; // steps

/** `on`: the tile underneath, which comes back when it moves on. Where it stands, `r.tiles` says 'U'. */
export type Roller = { id: number; at: Spot; on: Tile };
/** What moving one would do: where it ends up, where you do, and whom it pushes back. */
export type Roll = { roller: Roller; to: Spot; you: Spot; back: { z: Zombie; to: Spot } | null };
/** Or why it won't: something solid is in the way, or a zombie with nowhere to go. */
export type Stuck = 'wall' | 'zombie';

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
export const OPPOSITE: Record<Dir, Dir> = { N: 'S', E: 'W', S: 'N', W: 'E' };
const zombieAt = (r: Raid, s: Spot) => r.zombies.find((z) => same(z.at, s));

export const rollerAt = (r: Pick<Raid, 'rollers'>, s: Spot) => r.rollers.find((o) => same(o.at, s));
/** Plain floor or ground. Never the road, a hiding place or anything noisy. */
const rollsOnto = (t: Tile) => t === '.' || t === ',';

/** Whether there's no way left to the road, unless you move something. */
function shutIn(r: Raid) {
  const seen = new Set([idx(r.at)]);
  for (const i of seen) {
    if (r.tiles[i] === 'E') return false;
    for (const d of DIRS) if (open(tileAt(r, go(spot(i), d)))) seen.add(idx(go(spot(i), d)));
  }
  return true;
}
/** Where a zombie ends up that something rolls into: a step back. With a wall behind it, it's pinned and nothing moves.
 *  Only when that's what keeps you from the road does it squeeze out to the nearest free tile, so you can always get out. */
function backOff(r: Raid, z: Zombie, d: Dir): Spot | null {
  const free = (s: Spot) => open(tileAt(r, s)) && !zombieAt(r, s) && !standing(r, s) && !same(s, r.at);
  if (!z.held && free(go(z.at, d))) return go(z.at, d);
  if (!shutIn(r)) return null;
  const seen = new Set([idx(z.at)]);
  for (const i of seen)
    for (const w of DIRS) {
      const s = go(spot(i), w);
      if (free(s)) return s;
      if (open(tileAt(r, s)) && !same(s, r.at)) seen.add(idx(s));
    }
  return null;
}

/** Walking into the one that way. Null if there's none. */
export function pushing(r: Raid, d: Dir): Roll | Stuck | null {
  const roller = rollerAt(r, go(r.at, d));
  if (!roller) return null;
  const to = go(roller.at, d);
  if (!rollsOnto(tileAt(r, to)) || standing(r, to)) return 'wall';
  const z = zombieAt(r, to);
  const back = z && backOff(r, z, d);
  if (z && !back) return 'zombie';
  return { roller, to, you: roller.at, back: z ? { z, to: back! } : null };
}
/** Stepping away that way, with the one behind you coming along. Null if there's none. */
export function pulling(r: Raid, d: Dir): Roll | Stuck | null {
  const roller = rollerAt(r, go(r.at, OPPOSITE[d]));
  if (!roller) return null;
  const you = go(r.at, d);
  if (zombieAt(r, you)) return 'zombie';
  if (!open(tileAt(r, you)) || standing(r, you) || !rollsOnto(tileAt(r, r.at))) return 'wall';
  return { roller, to: r.at, you, back: null };
}

/** Does it: you, the shelf, and whoever it bumps into. */
export function roll(r: Raid, { roller, to, you, back }: Roll, ev: Event[]) {
  const from = roller.at;
  if (back) {
    ev.push({ t: 'nudged', id: back.z.id, at: back.to });
    back.z.at = back.to;
    delete back.z.held;
  }
  const under = r.tiles[idx(to)];
  r.tiles = r.tiles.map((t, i) => (i === idx(from) ? roller.on : i === idx(to) ? 'U' : t));
  roller.on = under;
  roller.at = to;
  // What a bite knocked loose is never lost underneath: it ends up at your feet
  for (const o of r.drops) if (o.at === idx(to)) o.at = idx(you);
  ev.push({ t: 'rolled', id: roller.id, at: to, from });
  stepOnto(r, you, ev);
  noise(r, to, HEAR_ROLL, 'roll', ev);
  if (back) treads(r, back.z, ev);
  const trap = trapAt(r, to);
  if (trap) spring(r, trap, 'roller', ev);
}

/** Finds the fewest steps to somewhere, moving one shelf at most, as if nobody else were there. Null if there's no way.
 *  Checks a new site, and tells the bots how. `there`: whether that will do, with you and the shelf where they are. `shut`: tiles you won't step on. */
export function wayRolling(r: Raid, there: (at: Spot, it: Spot) => boolean, shut: (i: number) => boolean = () => false): (Dir | `p${Dir}`)[] | null {
  let best: (Dir | `p${Dir}`)[] | null = null;
  for (const { at: start, on } of r.rollers) {
    const bare = r.tiles.map((t, i) => (i === idx(start) ? on : t));
    const N = bare.length;
    type State = { you: number; it: number; was: number; by: Dir | `p${Dir}` | null };
    const line: State[] = [{ you: idx(r.at), it: idx(start), was: -1, by: null }];
    const seen = new Set([idx(r.at) * N + idx(start)]);
    const tile = (s: Spot, it: number) => (idx(s) === it && tileAt({ tiles: bare }, s) !== '#' ? 'U' : tileAt({ tiles: bare }, s));
    const add = (you: Spot, it: Spot, was: number, by: Dir | `p${Dir}`) => {
      if (shut(idx(you))) return;
      const key = idx(you) * N + idx(it);
      if (!seen.has(key)) seen.add(key), line.push({ you: idx(you), it: idx(it), was, by });
    };
    for (let k = 0; k < line.length; k++) {
      const { you, it } = line[k];
      const [at, its] = [spot(you), spot(it)];
      if (there(at, its)) {
        const way: (Dir | `p${Dir}`)[] = [];
        for (let s = line[k]; s.by; s = line[s.was]) way.unshift(s.by);
        if (!best || way.length < best.length) best = way;
        break;
      }
      for (const d of DIRS) {
        const n = go(at, d);
        if (same(n, its)) {
          if (rollsOnto(tile(go(n, d), it))) add(n, go(n, d), k, d);
        } else if (open(tile(n, it))) {
          add(n, its, k, d);
          if (same(go(at, OPPOSITE[d]), its) && rollsOnto(tile(at, it))) add(n, at, k, `p${d}`);
        }
      }
    }
  }
  return best;
}
