// The one place that touches what the browser keeps. The trip saves itself after every step.
// On a practice link (?at=camp) it's all held in memory: nothing real is read or changed.
import { makeCamp, thingAt } from './rules/camp.ts';
import { LOOKS, newTrip, readTrip, type Trip } from './rules/trip.ts';

const KEY = 'rt.trip';
const BROKEN = 'rt.unreadable'; // a save that couldn't be read is kept here rather than lost

const q = new URLSearchParams(location.search);
export const practising = q.has('at');
let trip: Trip | null = null;
let failed = false;

export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

function practiceTrip() {
  const n = (name: string) => Math.max(0, Math.floor(Number(q.get(name))) || 0);
  const t = newTrip(n('look') % LOOKS, q.get('name') ?? '', q.has('seed') ? n('seed') : newSeed());
  t.half = q.get('time') === 'night' ? 1 : 0;
  return t;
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
