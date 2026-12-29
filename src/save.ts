// The one place that touches what the browser keeps. The trip saves itself after every step.
// On a practice link (?at=camp, ?at=town, ?at=raid or ?at=map) it's all held in memory: nothing real is read or changed.
import { REPAIRS } from './rules/bike.ts';
import { makeCamp, thingAt } from './rules/camp.ts';
import { HEROES, PARTS, readLook } from './rules/look.ts';
import { WON_OVER } from './rules/moose.ts';
import { GEAR, MAX_SPARE, newTrip, readTrip, setOut, type Trip } from './rules/trip.ts';

const KEY = 'rt.trip';
const BROKEN = 'rt.unreadable'; // a save that couldn't be read is kept here rather than lost

const q = new URLSearchParams(location.search);
export const practising = q.has('at');
export const onMap = q.get('at') === 'map';
let trip: Trip | null = null;
let failed = false;

export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

function practiceTrip() {
  const n = (name: string) => Math.max(0, Math.floor(Number(q.get(name))) || 0);
  const t = newTrip(n('look') % HEROES.length, q.get('name') ?? '', q.has('seed') ? n('seed') : newSeed());
  for (const p of PARTS) if (q.has(p)) t.look = readLook({ ...t.look, [p]: n(p) });
  t.half = q.get('time') === 'night' ? 1 : 0;
  if (q.has('food')) t.stash.food = n('food');
  if (q.has('parts')) t.stash.parts = n('parts');
  if (q.has('scrap')) t.stash.scrap = n('scrap');
  t.bottles = Math.min(n('bottles'), MAX_SPARE);
  t.gear = GEAR.filter((g) => q.get('gear')?.split(',').includes(g));
  t.rested = q.has('rested');
  t.bike = Math.min(n('bike'), REPAIRS.length);
  t.packed = q.has('packed');
  t.moose = Math.min(n('moose'), WON_OVER);
  t.bring = q.get('bring') !== '0';
  if (onMap) Object.assign(t, { bike: REPAIRS.length, moose: WON_OVER, packed: true, opened: true });
  t.wins = n('wins');
  const site = q.get('site') === 'grocery' ? 'grocery' : 'gas';
  if (site !== 'gas') t.won = { [site]: n('wins') };
  if (q.get('at') !== 'camp') t.place = 'town'; // raids start from town
  if (q.get('at') !== 'raid') return t;
  const out = setOut(t, site);
  if (q.has('seed')) out.raid!.seed = n('seed'); // the very raid asked for
  return out;
}

export function loadTrip() {
  if (practising) return (trip = practiceTrip());
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return null;
    try {
      trip = readTrip(JSON.parse(text));
    } catch {
      trip = null;
    }
    if (!trip) localStorage.setItem(BROKEN, text);
  } catch {
    failed = true; // the browser won't let us keep anything, as in some private windows
  }
  return trip;
}

export const theTrip = () => trip;
/** The scene you're in, by what's saved. */
export const whereYouAre = () => (trip?.raid ? 'raid' : (trip?.place ?? 'camp'));
export const savingFails = () => failed;

export function saveTrip(t: Trip) {
  trip = t;
  if (practising) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
    failed = false;
  } catch {
    failed = true;
  }
}

/** Changes part of the trip and saves it. */
export function change(part: Partial<Trip>) {
  if (!trip) return;
  const next = { ...trip, ...part };
  if (thingAt(makeCamp(next.seed), next.at)) throw new Error('standing in something');
  saveTrip(next);
}
