// How a raid went, on the panel at its end: turns, bites, times spotted, and a word from whoever came along. The counting is in src/rules/recap.ts and the words are in src/talks/recap.ts.
import { face } from './mates.ts';
import { inTurn, moodOf, recap } from './rules/recap.ts';
import type { Raid } from './rules/raid.ts';
import type { RaidLog, Trip } from './rules/trip.ts';
import { AFTER, ALONE } from './talks/recap.ts';
import { el } from './ui.ts';

const count = (n: number, one: string, many: string, good = false) => el('p', { class: good ? 'good' : '' }, el('strong', { text: `${n} ` }), el('span', { text: n === 1 ? one : many }));

/** `log` is the whole raid, its last act included, and `r` how that left it. */
export function recapParts(log: RaidLog, r: Raid, trip: Trip): (HTMLElement | null)[] {
  const all = recap(log);
  const loot = r.bag.length > 0 || !!r.gotCrank || !!r.gotKettle || !!r.gotPanel || !!r.gotCarKey || !!r.gotString || !!r.gotFavor;
  const helped = (r.wren ?? 0) > (log.wren ?? 0) || (!!r.maker?.handed && !log.handed); // a step with Wren, or she has her parts now
  const mood = moodOf(all, r.over === 'left', loot, helped);
  const who = log.withMoose ? 'moose' : log.withCumin ? 'cumin' : null;
  const lines = who ? AFTER[who][mood] : ALONE[mood];
  const text = lines ? inTurn(lines, trip.raids) : '';
  return [
    el('div', { class: 'tally' }, count(all.turns, 'turn', 'turns'), count(all.bites, 'bite', 'bites'), count(all.spotted, 'time spotted', 'times spotted', !all.spotted)),
    who && text ? el('div', { class: 'word' }, face(who, trip), el('p', { class: 'bubble', text })) : text ? el('p', { class: 'alone', text }) : null,
  ];
}
