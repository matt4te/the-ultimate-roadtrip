// The foil blanket, from Burns' shop: gear that lasts. Spread it where you stand, and the first zombie to step on it lies down for a nap, until there's a noise near it.
// One that's after you runs right over it. In Burns they come to it by themselves, for shade by day and for warmth by night. Anywhere else you lead one there: a noise right on it brings them all the way.
// It works once a raid. With Wren's leash you can pull it back from anywhere and spread it again, and whoever was napping sleeps on. Rules only, no visuals.
import type { Spot } from './camp.ts';
import { FIRE_CALLS, findBed, shadeOf } from './farm.ts';
import { clockAt, stands } from './gadgets.ts';
import { hiding, idx, open, same, steps, tileAt, wayTo, type Event, type Raid, type Zombie } from './raid.ts';
import { SITES } from './sites.ts';

/** `by`: who has lain down on it. It doesn't work twice from one place. `from`: whose own shade or warm spot he left for it, at the solar farm. */
export type Foil = { at: Spot; by?: number; from?: { id: number; bed: Spot; rack: number } };
export const LEASHED = 2; // how often you can spread it in a raid with the leash, and once without

/** Somebody can still lie down there. */
export const inviting = (r: Pick<Raid, 'foil'>, s: Spot) => !!r.foil && r.foil.by === undefined && same(r.foil.at, s);
/** Why you can't spread it right now: that was it for this raid, it's out already, or there's no place for it here. Null if you can. */
export function cantSpread(r: Raid): 'none' | 'out' | 'here' | null {
  if (r.foil) return 'out';
  if (r.over || !r.spreads) return 'none';
  return hiding(r) || !open(tileAt(r, r.at)) || tileAt(r, r.at) === 'E' || clockAt(r, r.at) || r.marbles.includes(idx(r.at)) || stands(r, r.at) ? 'here' : null;
}
export function spread(r: Raid, ev: Event[]) {
  if (cantSpread(r)) return false;
  r.spreads--;
  r.foil = { at: r.at };
  ev.push({ t: 'spread', at: r.at });
  return true;
}
/** By its leash, from anywhere, and only if you could still spread it again. */
export const canPull = (r: Raid) => !r.over && !!r.foil && r.spreads > 0;
export function pull(r: Raid, ev: Event[]) {
  if (!canPull(r)) return false;
  const { at, by } = r.foil!;
  forgetIt(r, r.foil!);
  r.foil = null;
  ev.push({ t: 'leashed', at, ...(by !== undefined && r.zombies.some((z) => z.id === by && z.mood === 'asleep' && same(z.at, at)) ? { id: by } : {}) });
  return true;
}
/** On the way there. */
const comes = (z: Zombie, at: Spot) => !!z.bed && z.rack === undefined && same(z.bed, at);
/** Whoever was on the way there goes back to where he was lying, if that's still in the shade and nobody has taken it, or by night to whatever is warm. Otherwise he's up and about. */
function forgetIt(r: Raid, { at, from }: Foil) {
  for (const z of r.zombies) {
    if (!comes(z, at)) continue;
    delete z.bed;
    if (r.night) findBed(r, z);
    else if (from?.id === z.id && shadeOf(r.racks[from.rack]).includes(idx(from.bed)) && !r.zombies.some((o) => o !== z && (same(o.at, from.bed) || (o.bed && same(o.bed, from.bed))))) Object.assign(z, { bed: from.bed, rack: from.rack });
  }
  delete r.foil?.from;
}
/** Nobody in his way all along: those who doze don't make room. */
const clearWay = (r: Raid, z: Zombie, at: Spot) => wayTo(r, z.at, at, (s) => r.zombies.some((o) => o !== z && same(o.at, s)));

/** Before the zombies move: in the desert, the nearest one with nothing on its mind comes to it, even out of some other shade. Never two at once. */
export function foilTurn(r: Raid, ev: Event[]) {
  const { foil } = r;
  if (!foil || !inviting(r, foil.at) || !SITES[r.site ?? 'gas'].desert) return;
  const going = r.zombies.find((z) => comes(z, foil.at));
  if (going && (going.mood !== 'calm' || clearWay(r, going, foil.at))) return;
  if (going) forgetIt(r, foil); // somebody has lain down in his way
  const [z] = r.zombies
    .filter((z) => z.mood === 'calm' && !z.stun && !z.held && !z.rounds && !z.bell && !(r.dance && z.dances) && steps(z.at, foil.at) <= FIRE_CALLS && z !== going && clearWay(r, z, foil.at))
    .sort((a, b) => steps(a.at, foil.at) - steps(b.at, foil.at) || a.id - b.id);
  if (!z) return;
  if (z.bed && z.rack !== undefined) foil.from = { id: z.id, bed: z.bed, rack: z.rack };
  delete z.rack;
  Object.assign(z, { bed: foil.at, drowsy: true });
  ev.push({ t: 'tempted', id: z.id, at: z.at });
}
/** A zombie has just got to where it is. */
export function lieDown(r: Raid, z: Zombie, ev: Event[]) {
  if (!inviting(r, z.at)) return;
  if (z.mood === 'chase') return void ev.push({ t: 'trampled', id: z.id, at: z.at });
  r.foil!.by = z.id;
  delete z.bed;
  delete z.rack;
  delete z.drowsy;
  Object.assign(z, { mood: 'asleep', goal: null, timer: 0, lured: false, knows: false });
  forgetIt(r, r.foil!);
  ev.push({ t: 'napped', id: z.id, at: z.at });
}
