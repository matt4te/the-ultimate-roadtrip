// A way across the dance floor that nobody notices: some of it in line, some of it on the claps, and some of it past them. The bots use it, and the tests. Rules only, no visuals.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { beatAt, dancing, onFloor } from './dance.ts';
import { COLS, idx, open, same, spot, tileAt, watched, type Act, type Raid } from './raid.ts';

const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });

/** The acts that get you to where `there` is true, as things are now: dancers keep dancing, and everybody else stays put. Null if there's no such way within `most` turns. */
export function quietWay(r: Raid, there: (s: Spot) => boolean, most = 30): Act[] | null {
  const line = r.zombies.filter((z) => dancing(r, z));
  const others = r.zombies.filter((z) => !line.includes(z));
  const red = new Set(others.flatMap((z) => watched(r, z)));
  const solid = new Set(others.map((z) => idx(z.at)));
  // Where the line is, and every tile beside it, after each turn. Nothing stops a dancer but you, or one who stands on the floor
  const at = [new Set(line.map((z) => idx(z.at)))];
  for (let t = 0, now = line.map((z) => z.at); t < most; t++) {
    const b = beatAt(r, t);
    if (b !== '*') now = now.map((s) => go(s, b));
    at.push(new Set(now.map(idx)));
  }
  const close = (t: number, s: Spot) => at[t].has(idx(s)) || DIRS.some((d) => at[t].has(idx(go(s, d))));
  const free = (s: Spot) => s.x >= 0 && s.x < COLS && open(tileAt(r, s)) && !solid.has(idx(s));
  if (there(r.at)) return [];
  const seen = new Set([`${idx(r.at)}`]);
  let front: { s: Spot; way: Act[] }[] = [{ s: r.at, way: [] }];
  for (let t = 0; t < most && front.length; t++) {
    const b = beatAt(r, t);
    const next: typeof front = [];
    seen.clear();
    for (const { s, way } of front) {
      const tries: [Act, Spot][] = [];
      if (b !== '*') {
        // In step, from the floor or onto it. Up against a wall you stamp
        const to = go(s, b);
        if (onFloor(r, s)) free(to) ? tries.push([b, to]) : !open(tileAt(r, to)) && tries.push(['s', s]);
        else if (onFloor(r, to) && free(to)) tries.push([b, to]);
      }
      for (const [a, to] of [...DIRS.map((d) => [d, go(s, d)] as [Act, Spot]), ['.', s] as [Act, Spot]]) {
        if (a === b || !free(to) || at[t].has(idx(to))) continue;
        const clap = b === '*';
        if (!clap && close(t + 1, to)) continue;
        if (red.has(idx(to)) && !(clap && (onFloor(r, s) || onFloor(r, to)))) continue;
        tries.push([a === '.' && clap && onFloor(r, s) ? 's' : a, to]);
      }
      for (const [a, to] of tries) {
        if (seen.has(`${idx(to)}`)) continue;
        seen.add(`${idx(to)}`);
        if (there(to)) return [...way, a];
        next.push({ s: to, way: [...way, a] });
      }
    }
    front = next;
  }
  return null;
}
/** For standing next to something, and being able to. */
export const beside = (r: Raid, i: number) => (s: Spot) => DIRS.some((d) => same(go(s, d), spot(i))) && open(tileAt(r, s));
