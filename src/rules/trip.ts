// A trip: everything that's saved. Also how saves are read, and the backup code. No browser code here (src/save.ts has that).
import { makeCamp, thingAt, type Spot } from './camp.ts';

export const LOOKS = 6; // how many hero looks there are (src/heroes.ts)
export const NAME_MAX = 12;
export const DEFAULT_NAME = 'Kiddo';

export type Trip = {
  v: 1;
  look: number;
  name: string;
  seed: number;
  half: number; // time, in half days (src/rules/camp.ts)
  at: Spot;
};

export const cleanName = (text: unknown) => [...String(text ?? '').replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim() || DEFAULT_NAME;
const whole = (n: unknown, below = Number.MAX_SAFE_INTEGER) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) < below ? (n as number) : 0);

export function newTrip(look: number, name: string, seed: number): Trip {
  return { v: 1, look: whole(look, LOOKS), name: cleanName(name), seed, half: 0, at: makeCamp(seed).start };
}

/** Turns whatever was saved into a trip that's safe to play, or null if it isn't one.
 *  When the shape changes: raise `v`, and convert the older ones here. Old saves and codes must always keep working. */
export function readTrip(raw: unknown): Trip | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Partial<Trip>;
  if (t.v !== 1) return null;
  const trip = newTrip(whole(t.look), cleanName(t.name), whole(t.seed));
  trip.half = whole(t.half);
  const at = { x: whole(t.at?.x), y: whole(t.at?.y) };
  if (!thingAt(makeCamp(trip.seed), at)) trip.at = at;
  return trip;
}

// ---- The backup code: the trip as text, with a checksum so half a code is refused ----
const HEAD = 'ROAD1';

function checksum(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}

export function makeCode(trip: Trip) {
  const body = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(trip))));
  return `${HEAD}.${checksum(body)}.${body}`;
}

export function readCode(text: string): Trip | null {
  const [head, sum, body] = text.replace(/\s/g, '').split('.');
  if (head !== HEAD || !body || checksum(body) !== sum) return null;
  try {
    return readTrip(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (c) => c.charCodeAt(0)))));
  } catch {
    return null;
  }
}
