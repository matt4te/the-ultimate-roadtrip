// Who lies about in a street, such as Astoria's sea lions. It hangs on the trip's seed and the time, so nothing needs saving.
import { dice } from './dice.ts';

/** Which of `spots` places are taken this half-day: `n` of them, at most half. Nobody is ever where someone lay the half-day before. */
export function lying(seed: number, half: number, spots: number, n: number): number[] {
  const round = dice(seed, 'lying').shuffle(Array.from({ length: spots }, (_, i) => i));
  return Array.from({ length: n }, (_, i) => round[(half * n + i) % spots]);
}
