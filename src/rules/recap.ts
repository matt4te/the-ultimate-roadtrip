// How a raid went, for the panel at its end. It's worked out by playing the acts again, so nothing more is saved, and closing the game halfway changes nothing.
// Read it from the raid's log before comeBack() clears that. The words are in src/recap.ts.
import { act, newRaid } from './raid.ts';
import type { RaidLog } from './trip.ts';

/** `spotted`: the times one or more of them came after you. Two at once is one time, and so is a figure that lunges, or one you hit that hadn't seen you yet. */
export type Recap = { turns: number; bites: number; spotted: number };

export function recap(log: RaidLog): Recap {
  const r = newRaid(log);
  let [bites, spotted] = [0, 0];
  for (const a of log.acts) {
    const after = new Set(r.zombies.filter((z) => z.mood === 'chase').map((z) => z.id));
    const ev = act(r, a);
    bites += ev.filter((e) => e.t === 'bitten').length;
    if (ev.some((e) => e.t === 'spotted' || e.t === 'lunged') || r.zombies.some((z) => z.mood === 'chase' && !after.has(z.id))) spotted++;
  }
  return { turns: r.turn, bites, spotted };
}

/** What stands out about it, for whoever has something to say. */
export type Mood = 'unseen' | 'ghost' | 'empty' | 'chewed' | 'chased' | 'nipped' | 'long' | 'short' | 'fine' | 'errand' | 'lost' | 'lostSoon';
// Bots mostly take 50 to 130 turns, are spotted 2 to 5 times, and are bitten once or not at all
export const SHORT = 25;
export const LONG = 130;
const CHEWED = 2; // bites
const CHASED = 5; // times spotted

/** `carried`: whether you brought anything home. `helped`: you got somewhere with Wren, which is never nothing, even with an empty bag. Never being spotted always comes first, or `ghost` with nothing to show for it. */
export function moodOf({ turns, bites, spotted }: Recap, won: boolean, carried: boolean, helped = false): Mood {
  if (!won) return turns <= SHORT ? 'lostSoon' : 'lost';
  if (!spotted) return carried || helped ? 'unseen' : 'ghost';
  if (!carried && !helped) return 'empty';
  if (bites >= CHEWED) return 'chewed';
  if (spotted >= CHASED) return 'chased';
  if (turns >= LONG) return 'long';
  if (turns <= SHORT) return 'short';
  return bites ? 'nipped' : carried ? 'fine' : 'errand';
}

/** One of these, in turn: with two or more, never the same on two raids in a row. */
export const inTurn = (lines: readonly string[], raids: number) => lines[raids % lines.length];
