// What everybody left by your bed while you slept, in words, for the strip at the top of the camp. It's in the stash already.
import { COMPANIONS, isTested, type Companion, type Gift } from '../rules/friends.ts';
import * as cumin from './cumin.ts';
import * as moose from './moose.ts';
import { SOLAR_WORDS } from './suv.ts';
import * as wren from './wren.ts';

export const STRIP = 190; // letters that fit up there
const WHAT: Record<Gift, string> = { food: 'some food', scrap: 'a bit of scrap', parts: 'a part', alarm: 'an alarm clock', marbles: 'a bag of marbles', silly: '' };

/** `half` picks their lines, so they take turns. `charged`: and the solar panel has done its work. When it's too much to read at once, it only says who left what. `first`: what you see as you wake up, before any of that. */
export function morning(left: Partial<Record<Companion, Gift | null>>, half: number, charged = false, first = ''): string {
  const lines = COMPANIONS.flatMap((who) => {
    const got = left[who];
    if (!got) return [];
    const from = got === 'silly' ? cumin.LEFT_SILLY : isTested(got) ? wren.LEFT_TESTED[got] : { moose, cumin, wren }[who].LEFT;
    return [from[half % from.length].replace('{}', WHAT[got])];
  });
  const last = charged ? [SOLAR_WORDS.CHARGED] : [];
  const wake = first ? [first] : [];
  const all = [...wake, ...lines, ...last].join(' ');
  return all.length > STRIP ? [...wake, ...lines.map((l) => l.split(' “')[0]), ...last].join(' ') : all;
}
