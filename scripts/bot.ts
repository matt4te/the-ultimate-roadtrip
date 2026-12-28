// npm run sim: bots play many raids, for balancing. "careful" avoids what's watched and hides or fights when it must; "reckless" just runs for the loot.
import { DIRS, STEP, type Dir, type Spot } from '../src/rules/camp.ts';
import { dice } from '../src/rules/dice.ts';
import { act, BAG, COLS, HEARTS, idx, newRaid, same, searchable, spot, tileAt, watched, type Act, type Raid } from '../src/rules/raid.ts';

const step = (s: Spot, d: Dir) => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });

function choose(r: Raid, careful: boolean): Act {
  if (r.turn > 220) careful = false; // enough waiting
  const zAt = new Map(r.zombies.map((z) => [idx(z.at), z]));
  const foe = DIRS.map((d) => [d, r.zombies.find((z) => same(z.at, step(r.at, d)))] as const).find(([, z]) => z);
  if (foe && r.bat && (foe[1]!.mood === 'chase' || careful)) return foe[0];
  const bad = new Set(careful ? r.zombies.flatMap((z) => watched(r, z)) : []);
  const done = r.turn > 160 || r.bag.length >= BAG || (careful && r.hp === 1);
  const goals = new Set<number>();
  if (!done) r.tiles.forEach((t, i) => (searchable(t) && r.finds[i]?.length && !(r.finds[i][0] === 'bandage' && r.hp >= HEARTS) && !(r.finds[i][0] === 'bottle' && r.bottles >= 3) || (t === 'G' && r.fuse && !r.power)) && goals.add(i));
  for (const [avoid, through] of careful ? [[true, false], [false, false], [false, true]] : [[false, false], [false, true]]) {
    const seen = new Set([idx(r.at)]);
    let line: { s: Spot; first: Dir | null }[] = [{ s: r.at, first: null }];
    let exit: Dir | null = null;
    while (line.length) {
      const next: typeof line = [];
      for (const { s, first } of line)
        for (const d of DIRS) {
          const n = step(s, d);
          const t = tileAt(r, n);
          if (n.x < 0 || n.x >= COLS) continue; // or its number would be a tile on the next row
          if (goals.has(idx(n))) return first ?? d;
          if (!['.', ',', 'E', 'c', 'H'].includes(t) || seen.has(idx(n)) || (!through && zAt.has(idx(n))) || (avoid && bad.has(idx(n)))) continue;
          seen.add(idx(n));
          if (t === 'E') exit ??= first ?? d;
          next.push({ s: n, first: first ?? d });
        }
      line = next;
    }
    if (tileAt(r, r.at) === 'E' && (done || !goals.size)) return 'leave';
    if (exit && (done || !goals.size || !avoid)) return exit;
    if (avoid && dice(r.seed, `w${r.turn}`).next() < 0.75) return '.';
  }
  return foe ? foe[0] : '.';
}

export function play(seed: number, night: boolean, careful: boolean) {
  const r = newRaid({ seed, night, hungry: false });
  const acts: Act[] = [];
  while (!r.over && acts.length < 400) {
    const a = choose(r, careful);
    acts.push(a);
    act(r, a);
  }
  return { r, acts };
}

if (process.argv[1]?.endsWith('bot.ts')) {
  const N = Number(process.argv[2]) || 400;
  for (const night of [false, true])
    for (const careful of [true, false]) {
      const all = Array.from({ length: N }, (_, i) => play(i, night, careful).r);
      const won = all.filter((r) => r.over === 'left');
      const mean = (f: (r: typeof all[0]) => number, l = won) => (l.reduce((s, r) => s + f(r), 0) / (l.length || 1)).toFixed(1);
      console.log(`${night ? 'night' : 'day  '} ${careful ? 'careful ' : 'reckless'} home ${Math.round((100 * won.length) / N)}%  stuck ${all.filter((r) => !r.over).length}  turns ${mean((r) => r.turn, all)}  hearts left ${mean((r) => r.hp)}  loot ${mean((r) => r.bag.length)} (parts ${mean((r) => r.bag.filter((b) => b === 'parts').length)}, food ${mean((r) => r.bag.filter((b) => b === 'food').length)})  power on ${mean((r) => (r.power ? 100 : 0), all)}%  parts per try ${mean((r) => (r.over === 'left' ? r.bag.filter((b) => b === 'parts').length : 0), all)}`);
    }
}
export { same, spot };
