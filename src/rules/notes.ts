// Notes from a playtest: what you typed, and where you were. They belong to this phone and not to the trip, so src/notes.ts keeps them apart from it.
// Everything in a note is words already, so nothing in a later version can make an old one unreadable.
import { dayNumber, isNight } from './camp.ts';
import { TOWNS } from './journey.ts';
import type { Act } from './raid.ts';
import { openRaid, type RaidLog, type Trip } from './trip.ts';

/** `where` is for reading. `more` is what it takes to see it happen again. */
export type Note = { text: string; where: string; more: string };

/** What was kept, without anything that isn't a note. */
export const readNotes = (kept: unknown): Note[] =>
  Array.isArray(kept) ? kept.filter((n) => typeof n?.text === 'string' && n.text).map(({ text, where, more }) => ({ text, where: String(where ?? ''), more: String(more ?? '') })) : [];

/** `spot`: the camp, the street, the map or the raid, by name. */
export function whereLine(t: Trip, spot: string, practice = false) {
  const raid = t.raid && `, turn ${openRaid(t.raid).turn}, ${t.raid.withMoose ? 'with Moose' : t.raid.withCumin ? 'with Cumin' : 'alone'}`;
  const town = TOWNS[t.town].name;
  return `${spot.includes(town) ? spot : `${town}, ${spot}`}, day ${dayNumber(t.half)}, ${isNight(t.half) ? 'night' : 'daytime'}${raid ?? ''}${practice ? ' (practice)' : ''}`;
}

/** A raid up to this turn, in letters that give nothing away to whoever pastes it. `openRaid(readReplay(code))` is that very moment, in the build it's from. */
export const replayCode = (log: RaidLog) => btoa(JSON.stringify({ ...log, acts: log.acts.join(' ') }));
export function readReplay(code: string): RaidLog {
  const log = JSON.parse(atob(code));
  return { ...log, acts: log.acts ? (log.acts.split(' ') as Act[]) : [] };
}

/** `link`: what a practice link asked for. */
export const moreLine = (t: Trip, build: string, link = '') =>
  [`build ${build}`, t.raid ? `raid ${replayCode(t.raid)}` : `seed ${t.seed}, standing at ${t.at.x},${t.at.y}`, ...(link ? [`link ${link}`] : [])].join(', ');

/** All of them as plain text: what you wrote first, and what's only for looking into it at the end. */
export const notesText = (notes: Note[]) =>
  [`Roadtrip notes: ${notes.length}`, ...notes.map((n, i) => `${i + 1}. ${n.where}\n${n.text}`), `For Claude, to look into them:\n${notes.map((n, i) => `${i + 1}: ${n.more}`).join('\n')}`].join('\n\n');
