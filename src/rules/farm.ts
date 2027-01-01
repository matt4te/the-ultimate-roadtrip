// The solar farm. Zombies doze where it's comfortable: by day in the shade of the panels, by night around the power boxes that are on.
// Each rack of panels has one control at its end. By day it tilts the rack, and its shade falls on the other side. By night it switches the rack's box on or off.
// Dozing, one only notices you right beside it. Where it lies next is settled at once, so the screen can show it before you do it. Rules only, no visuals.
import { DIRS, STEP, type Spot } from './camp.ts';
import type { dice } from './dice.ts';
import { SITES } from './sites.ts';
import { COLS, flood, idx, open, ROWS, same, spot, steps, tileAt, type Event, type Raid, type Zombie } from './raid.ts';

/** `at`: its control. `panels`: tiles. `box`: its power box. `side`: by day, which side its shade is on: 0 is up or left, 1 is down or right. `on`: its box, by night. */
export type Rack = { id: number; at: Spot; panels: number[]; box: Spot; flat: boolean; side: 0 | 1; on: boolean };

const go = (s: Spot, d: (typeof DIRS)[number]): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
export const rackAt = (r: Pick<Raid, 'racks'>, s: Spot) => r.racks.find((k) => same(k.at, s));
export const boxAt = (r: Pick<Raid, 'racks'>, s: Spot) => r.racks.find((k) => same(k.box, s));
/** The tile beside one of its panels, on that side. */
const beside = (k: Rack, i: number, side: 0 | 1) => {
  const s = spot(i);
  const by = side ? 1 : -1;
  return k.flat ? { x: s.x, y: s.y + by } : { x: s.x + by, y: s.y };
};
/** Where a rack's shade is, or would be on the other side. */
export const shadeOf = (k: Rack, side = k.side) => k.panels.map((i) => idx(beside(k, i, side)));
/** The warm tiles around a box, on or not. */
export const warmOf = (r: Pick<Raid, 'tiles'>, k: Rack) => r.tiles.flatMap((t, i) => (open(t) && t !== 'E' && Math.max(Math.abs(spot(i).x - k.box.x), Math.abs(spot(i).y - k.box.y)) === 1 ? [i] : []));
/** By night, a box that's on has a lamp, and lights up whoever lies around it. */
export const lamps = (r: Pick<Raid, 'racks'>, s: Spot) => r.racks.some((k) => k.on && Math.max(Math.abs(s.x - k.box.x), Math.abs(s.y - k.box.y)) <= 1);

/** Half asleep, or on its way to where it can be. It's awake like any other while something is up, or while there's nowhere to lie. */
export const dozing = (z: Zombie) => !!z.bed && z.mood === 'calm';
export const inBed = (z: Zombie) => dozing(z) && same(z.at, z.bed!);

/** The tiles around a fire can, but not yours. */
const aroundFire = (r: Raid, f: Spot) => r.tiles.flatMap((t, i) => (open(t) && t !== 'E' && i !== idx(r.at) && Math.max(Math.abs(spot(i).x - f.x), Math.abs(spot(i).y - f.y)) === 1 ? [i] : []));
export const FIRE_CALLS = 6; // steps from which they come to a fire can
/** By night, where the desert gets cold: whoever is up and about with nowhere to lie comes to a fire can near it. Who has just set off. */
export function gather(r: Raid) {
  if (!SITES[r.site ?? 'gas'].desert) return [];
  const cold = r.zombies.filter((z) => z.mood === 'calm' && !z.bed && !z.stun && !z.held && !z.rounds && !z.bell && !(r.dance && z.dances) && r.fires.some((f) => steps(z.at, f) <= FIRE_CALLS));
  for (const z of cold) findBed(r, z);
  const off = cold.filter((z) => z.bed);
  for (const z of off) z.drowsy = true;
  return off.map((z) => z.id);
}

/** By night: the nearest warm tile it can walk to that nobody else has. */
export function findBed(r: Raid, z: Zombie) {
  const taken = (i: number) => r.zombies.some((o) => o !== z && (idx(o.at) === i || (o.bed && idx(o.bed) === i)));
  const free = new Map(r.racks.flatMap((k) => (k.on ? warmOf(r, k).filter((i) => !taken(i)).map((i) => [i, k.id] as const) : [])));
  for (const f of r.fires) for (const i of aroundFire(r, f)) if (!taken(i) && !free.has(i)) free.set(i, -1);
  const seen = new Set([idx(z.at)]);
  let line = [z.at];
  delete z.bed;
  while (line.length) {
    const [best] = line.map(idx).filter((i) => free.has(i)).sort((a, b) => a - b);
    if (best !== undefined) {
      const rack = free.get(best)!;
      z.bed = spot(best);
      if (rack < 0) delete z.rack;
      else z.rack = rack;
      return;
    }
    line = line.flatMap((s) => DIRS.map((d) => go(s, d)).filter((n) => open(tileAt(r, n)) && !seen.has(idx(n)) && !!seen.add(idx(n))));
  }
}
/** Works its control: who has to move is told where to. They take a turn to notice. */
function turn(r: Raid, k: Rack) {
  const was = r.zombies.map((z) => z.bed);
  if (!r.night) {
    k.side = k.side ? 0 : 1;
    for (const z of r.zombies) if (z.rack === k.id && z.bed) z.bed = beside(k, k.panels.find((i) => same(beside(k, i, k.side ? 0 : 1), z.bed!))!, k.side);
  } else {
    k.on = !k.on;
    const cold = r.zombies.filter((z) => z.rack !== undefined && (!z.bed || (!k.on && z.rack === k.id)));
    for (const z of cold) delete z.bed;
    for (const z of cold.sort((a, b) => steps(a.at, k.at) - steps(b.at, k.at) || a.id - b.id)) findBed(r, z);
  }
  const moved = r.zombies.filter((z, i) => z.bed !== was[i]);
  for (const z of moved) if (z.bed) z.drowsy = true;
  return moved;
}
const copy = (r: Raid): Raid => ({ ...r, racks: r.racks.map((o) => ({ ...o })), zombies: r.zombies.map((z) => ({ ...z })) });
/** Who would move if you did it now, and where to. Without a `to`, it would be up and about. */
export function wouldMove(r: Raid, k: Rack): { id: number; from: Spot; to?: Spot }[] {
  const c = copy(r);
  return turn(c, c.racks[k.id]).map((z) => ({ id: z.id, from: z.at, ...(z.bed ? { to: z.bed } : {}) }));
}
/** The farm as it would be once they've all settled. */
export function afterwards(r: Raid, k: Rack) {
  const c = copy(r);
  turn(c, c.racks[k.id]);
  for (const z of c.zombies) if (dozing(z)) z.at = z.bed!;
  return c;
}
/** Walking into a control. It always takes a turn. */
export function work(r: Raid, k: Rack, ev: Event[]) {
  const moved = turn(r, k).map((z) => z.id);
  ev.push({ t: r.night ? (k.on ? 'boxon' : 'boxoff') : 'tilted', at: k.at, id: k.id, moved });
  if (r.night && !r.racks.some((o) => o.on)) ev.push({ t: 'allcold', at: k.at });
  return true;
}

/** Its move: to its place, straight under the panels if they're all that's between. */
export function settle(r: Raid, z: Zombie, walk: (to: Spot) => boolean, free: (s: Spot) => boolean) {
  if (z.drowsy) return void delete z.drowsy;
  if (same(z.at, z.bed!)) return;
  // Somebody else has lain down there
  if (r.night && r.zombies.some((o) => o !== z && inBed(o) && same(o.at, z.bed!))) return findBed(r, z);
  const k = z.rack === undefined ? null : r.racks[z.rack]; // none for a fire can, or the foil blanket
  const across = !r.night && k?.panels.find((i) => same(beside(k, i, k.side), z.bed!));
  if (k && typeof across === 'number' && (idx(z.at) === across || same(z.at, beside(k, across, k.side ? 0 : 1)))) {
    const to = idx(z.at) === across ? z.bed! : spot(across);
    z.face = DIRS.find((d) => same(go(z.at, d), to))!;
    const clear = idx(to) === across ? !r.zombies.some((o) => same(o.at, to)) : free(to);
    if (clear) z.at = to;
    return;
  }
  walk(z.bed!);
}

// ---- Setting up ----
/** Reads the racks off the plan, and swaps one panel of each for a crate, but never the one that shades the shed's door. */
export function addRacks(r: Raid, d: ReturnType<typeof dice>) {
  const door = spot(r.tiles.indexOf('d'));
  r.racks = r.tiles.flatMap((t, i) => (t === 'w' ? [spot(i)] : [])).map((at, id) => {
    const way = DIRS.find((w) => tileAt(r, go(at, w)) === 'a')!;
    const panels: number[] = [];
    let s = go(at, way);
    for (; tileAt(r, s) === 'a'; s = go(s, way)) panels.push(idx(s));
    return { id, at, panels, box: s, flat: way === 'E' || way === 'W', side: 0 as const, on: false };
  });
  for (const k of r.racks) {
    const i = d.pick(k.panels.filter((i) => ([0, 1] as const).every((side) => steps(beside(k, i, side), door) > 1)));
    r.tiles[i] = 's';
    k.panels = k.panels.filter((o) => o !== i);
  }
}
/** Which racks keep a crowd at the shed's door, and on which side. */
const guards = (r: Raid) => {
  const door = spot(r.tiles.indexOf('d'));
  return r.racks.flatMap((k) => ([0, 1] as const).flatMap((side) => (shadeOf(k, side).some((i) => steps(spot(i), door) === 1) ? [{ k, side }] : [])));
};
/** A crowd by the shed, and `others` more at the other racks. By night one of those has its box off, if there are two. */
export function addDozers(r: Raid, d: ReturnType<typeof dice>, crowd: number, others: number, add: (at: number, more: Partial<Zombie>) => void) {
  const door = spot(r.tiles.indexOf('d'));
  const front = guards(r);
  const rest = d.shuffle(r.racks.filter((k) => !front.some((g) => g.k === k)));
  for (const { k, side } of front) Object.assign(k, { side, on: r.night });
  rest.forEach((k, n) => Object.assign(k, { side: d.pick([0, 1] as const), on: r.night && !n }));
  const used = new Set<number>();
  const lie = (k: Rack, near: boolean) => {
    const all = d.shuffle((r.night ? warmOf(r, k) : shadeOf(k)).filter((i) => !used.has(i)));
    if (near) all.sort((a, b) => steps(spot(a), door) - steps(spot(b), door));
    if (!all.length) return;
    used.add(all[0]);
    add(all[0], { pace: true, bed: spot(all[0]), rack: k.id });
  };
  for (let n = 0; n < crowd; n++) lie(front[n % front.length].k, true);
  const live = rest.filter((k) => !r.night || k.on);
  for (let n = 0; n < others; n++) lie(live[n % live.length], false);
}
/** You can work every control and get to the shed. By day nothing is in the way of any shade, on either side. By night every box has room for a crowd. */
export function farmFair(r: Raid) {
  const walk = flood(r.tiles, [idx(r.at)], () => false);
  const near = (s: Spot) => DIRS.map((d) => go(s, d)).some((s) => s.x >= 0 && s.x < COLS && s.y >= 0 && s.y < ROWS && walk.has(idx(s)));
  return r.racks.length === 3 && guards(r).length > 0 && r.racks.every((k) => near(k.at) && k.panels.length >= 2 && ([0, 1] as const).every((side) => shadeOf(k, side).every((i) => walk.has(i))) && warmOf(r, k).length >= 6);
}
