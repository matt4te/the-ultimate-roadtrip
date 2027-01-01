// The last roundabout out of Bend: zombies going round and round, and a toy car they all follow out of it. The scene is src/scenes/Round.ts.
// Places are how far along someone is, in radians from where you drive in, counterclockwise as everybody drives there. At `OUT` is the exit, the second time the car gets there, and at `GONE` they're over the hill.
const TAU = Math.PI * 2;
export const OUT = TAU * 1.25;
export const GONE = OUT + 1.7;
const [WALK, DRIVE, RUN] = [0.26, 1.4, 1.75]; // a second
/** They keep this far apart, in line. */
export const GAP = 0.42;
const ROOM = 0.34; // free on both sides, before the car goes in
const LOOKS = 3.4; // seconds the last one spends at the sign

/** `who`: the same one, wherever he is in line. */
export type Walker = { who: number; s: number; follows: boolean };
/** `car`: null until it's let go. `look`: seconds the last one still has at the sign. `them`: from the last in line to the first, once the car is off. */
export type Round = { car: number | null; look: number; them: Walker[] };

/** Not quite evenly spread: some are catching up. */
export const goingRound = (many: number): Round => ({ car: null, look: LOOKS, them: Array.from({ length: many }, (_, i) => ({ who: i, s: ((i + 0.5 + (i % 2) * 0.28) / many) * TAU, follows: false })) });
const lap = (s: number) => ((s % TAU) + TAU) % TAU;
/** Nobody is in the way where you drive in. */
export const hasRoom = (r: Round) => r.them.every((z) => lap(z.s) > ROOM && lap(z.s) < TAU - ROOM);

/** The car is off. From here they're in the order it passes them. */
export function letGo(r: Round) {
  for (const z of r.them) z.s = lap(z.s);
  r.them.sort((a, b) => a.s - b.s);
  r.car = 0;
}

/** `secs` later. Whoever the car passes runs after it, behind the one ahead of him. Nobody pushes. */
export function goOn(r: Round, secs: number) {
  if (r.car === null) return void r.them.forEach((z) => (z.s += WALK * secs));
  r.car += DRIVE * secs;
  for (let i = r.them.length - 1; i >= 0; i--) {
    const z = r.them[i];
    if (r.car >= z.s) z.follows = true;
    if (!z.follows) {
      z.s += WALK * secs;
      continue;
    }
    const ahead = r.them[i + 1];
    const upTo = Math.min(Math.min(ahead?.s ?? Infinity, r.car) - GAP, i === 0 && r.look > 0 ? OUT - 0.1 : Infinity);
    z.s = Math.max(z.s, Math.min(z.s + RUN * secs, upTo));
  }
  if (atSign(r)) r.look = Math.max(0, r.look - secs);
}
/** The last one has stopped to read it. */
export const atSign = (r: Round) => r.look > 0 && r.car !== null && r.them[0].s >= OUT - 0.11;
export const allGone = (r: Round) => r.them.every((z) => z.s >= GONE);
