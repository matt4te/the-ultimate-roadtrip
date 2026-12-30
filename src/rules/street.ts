// Who lies about in a street, such as Astoria's sea lions, and whose line is next. It hangs on the trip's seed and the time, so nothing needs saving.
import { dice } from './dice.ts';

/** Whose line is next: each call counts on for that person only, so nobody repeats themselves when you talk to others in between. */
export function turns() {
  const said = new Map<string, number>();
  return (who: string, lines: readonly string[]) => {
    const n = said.get(who) ?? 0;
    said.set(who, n + 1);
    return lines[n % lines.length];
  };
}

/** Which of `spots` places are taken this half-day: `n` of them, at most half. Nobody is ever where someone lay the half-day before. */
export function lying(seed: number, half: number, spots: number, n: number): number[] {
  const round = dice(seed, 'lying').shuffle(Array.from({ length: spots }, (_, i) => i));
  return Array.from({ length: n }, (_, i) => round[(half * n + i) % spots]);
}
