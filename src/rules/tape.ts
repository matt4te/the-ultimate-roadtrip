// The overdue tape at Bend's camp, from its video store: when it's there, what the late fee is by now, and where it lies. Rules only, no visuals. It's only a joke: it gives nothing and costs nothing.
// The save has nothing for it. How it looks is in src/towns/bend-art.ts, and the words are in src/towns/bend.ts.
import { behindCar, dayNumber, roomFor, thingAt, type Camp, type Spot } from './camp.ts';
import { TOWNS } from './journey.ts';
import { winsAt, type Trip } from './trip.ts';

const TOWN = TOWNS.findIndex((t) => t.raids.includes('video'));
/** You made it out of the video store with something, once. It stays in Bend. */
export const hasTape = (t: Trip) => t.town === TOWN && winsAt(t, 'video') > 0;

/** It was due back the day you got to Bend, which is the only day the trip remembers. Without that, as in an old trip, the day the whole trip began. */
export function daysLate(t: Pick<Trip, 'half' | 'stops'>) {
  const left = t.stops[TOWN - 1];
  return dayNumber(t.half) - dayNumber(left ? left.half + 1 : 0);
}
const ALL_OF_IT = 40; // days, and by then it's over a trillion
/** A dollar, and it doubles every day. Null once there isn't that much money. */
export const lateFee = (days: number) => (days < ALL_OF_IT ? 2 ** days : null);

/** Where it lies: by the campfire, on a tile that's in nobody's way, and rather not right by Wren, whose scenes need some room. `others`: everybody and everything else that has come to camp. */
export function tapeAt(c: Camp, you: Spot, wren: Spot | null, others: readonly Spot[]): Spot | null {
  const i = Math.max(c.cells.indexOf('fire'), 0);
  const fire = { x: i % c.w, y: Math.floor(i / c.w) };
  const off = (s: Spot) => Math.hypot(s.x - fire.x, s.y - fire.y) + (behindCar(c, s) ? 3 : 0) + (wren && Math.abs(s.x - wren.x) + Math.abs(s.y - wren.y) < 3 ? 2 : 0);
  const taken = [you, ...(wren ? [wren] : []), ...others];
  return c.cells.map((_, k) => ({ x: k % c.w, y: Math.floor(k / c.w) }))
    .filter((s) => !thingAt(c, s) && !taken.some((o) => o.x === s.x && o.y === s.y))
    .sort((a, b) => off(a) - off(b))
    .find((s) => roomFor(c, [s, ...taken.slice(1)])) ?? null;
}
