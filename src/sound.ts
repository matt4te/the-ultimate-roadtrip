// Plays the game's sounds: one at a time with `play()`, and what goes on around you with `ambience()`. What they're made of is in src/sounds.ts.
// The music, `music()`, goes out the same way, with a switch of its own. src/music.ts plays it.
// Nothing here may ever stop the game: without audio, or before the first touch, it all does nothing.
import type Phaser from 'phaser';
import { perpetual } from './music.ts';
import { musicOn, setMusic, setSound, soundOn, theTrip } from './save.ts';
import { whenTapped } from './ui.ts';
import { tuneFor, type Mood, type Tune } from './tunes.ts';
import { desk, LOOPS, SOUNDS, type Loop, type Sound } from './sounds.ts';

let ctx: AudioContext | null = null;
let into: AudioNode; // where everything on this connection plays
let stale = false; // the page has been hidden since this connection was made
let wokeAt = -Infinity;
let clock: { at: number; t: number } | null = null; // when the last touch came, and what the audio clock said then
let around: Loop[] = []; // what should be going on
const going = new Map<Loop, { src: AudioBufferSourceNode; g: GainNode }>();
const made = new Map<Loop, AudioBuffer>();
const last = new Map<Sound, number>();
let tune: Tune | null = null; // what should be playing
let band: ReturnType<typeof perpetual> | null = null;

function safely(f: () => void) {
  try {
    f();
  } catch {
    // no sound, then
  }
}

function hangUp() {
  band?.stop(0);
  band = null;
  going.clear();
  clock = null;
  ctx?.close().catch(() => {});
  ctx = null;
}

/** It says it's running, but its clock has stood still since the last touch. */
function stuck() {
  if (ctx?.state !== 'running') return void (clock = null);
  const was = clock;
  clock = { at: performance.now(), t: ctx.currentTime };
  return !!was && clock.at - was.at > 500 && clock.t - was.t < 0.05;
}

// Phones keep audio locked until a touch, and iPhones lock it again after a call or a spell in the background. They can also say
// it's running while nothing comes out. So every touch checks, and the first one back makes a new connection.
const wake = () => safely(() => {
  if (!(soundOn() || musicOn()) || typeof AudioContext === 'undefined') return;
  if (stale || stuck()) hangUp();
  stale = false;
  if (!ctx) {
    ctx = new AudioContext();
    // Lets a podcast play on, and obeys the iPhone's silent switch. Only Safari's engine has it
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    into = desk(ctx);
    settle();
    strike();
  }
  if (ctx.state === 'running') return;
  wokeAt = performance.now();
  ctx.resume().catch(() => {});
});

/** Called once, before the game starts, so the very first tap can make a sound. */
export function initSound() {
  whenTapped(() => play('tap'));
  for (const ev of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(ev, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    stale = true;
    ctx?.suspend().catch(() => {});
  });
}

/** True if something played now would be heard now, and not all at once later. */
const ready = () => !!ctx && !stale && (ctx.state === 'running' || performance.now() - wokeAt < 400);

/** One thing to play. `vol`: 1 is as loud as it gets. `at`: seconds from now. `gap`: only if that many seconds have passed since the last one of these. */
export type Cue = { sound: Sound; vol?: number; at?: number; gap?: number };

export const play = (sound: Sound, how: Omit<Cue, 'sound'> = {}) => playInto(() => into, sound, how);
function playInto(where: () => AudioNode, sound: Sound, { vol = 1, at = 0, gap = 0.06 }: Omit<Cue, 'sound'>) {
  if (!soundOn() || !ready()) return;
  safely(() => {
    const now = performance.now() / 1000 + at;
    if (now - (last.get(sound) ?? -Infinity) < gap) return;
    last.set(sound, now);
    const g = ctx!.createGain();
    g.gain.value = vol;
    g.connect(where());
    SOUNDS[sound]({ ctx: ctx!, dest: g, t: ctx!.currentTime + 0.01 + at });
  });
}
export const playAll = (cues: Cue[]) => cues.forEach(({ sound, ...how }) => play(sound, how));

/** For a scene you can tap away from: plays like `play()`, but `cut()` ends whatever is still sounding. */
export function cuttable() {
  let out: { ctx: AudioContext; g: GainNode } | null = null;
  return {
    play: (sound: Sound, how: Omit<Cue, 'sound'> = {}) => playInto(() => {
      if (out?.ctx !== ctx) {
        out = { ctx: ctx!, g: ctx!.createGain() };
        out.g.connect(into);
      }
      return out!.g;
    }, sound, how),
    cut() {
      const was = out;
      out = null;
      if (was) safely(() => {
        was.g.gain.setTargetAtTime(0, was.ctx.currentTime, 0.03);
        setTimeout(() => was.g.disconnect(), 400);
      });
    },
  };
}

/** Brings in what should be going on, and fades out the rest. */
function settle() {
  if (!ctx) return;
  const now = ctx.currentTime;
  const wanted = soundOn() ? around : [];
  for (const [name, { src, g }] of going)
    if (!wanted.includes(name)) {
      g.gain.setTargetAtTime(0, now, 0.15);
      src.stop(now + 1);
      going.delete(name);
    }
  for (const name of wanted) {
    if (going.has(name)) continue;
    const { vol, make } = LOOPS[name];
    if (!made.has(name)) made.set(name, make());
    const src = ctx.createBufferSource();
    src.buffer = made.get(name)!;
    src.loop = true;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(vol, now, 0.2);
    src.connect(g).connect(into);
    src.start(now);
    going.set(name, { src, g });
  }
}

/** What goes on from now on, such as rain. Whatever isn't in the list stops. */
export function goOn(loops: Loop[]) {
  around = loops;
  safely(settle);
}

/** The same for a scene, as it opens. It ends with the scene. */
export function ambience(scene: Phaser.Scene, loops: Loop[]) {
  goOn(loops);
  scene.events.once('shutdown', () => goOn([]));
}

/** Ends one of them early. */
export const hush = (name: Loop) => goOn(around.filter((l) => l !== name));

// ---- Music ----
/** Starts what should be playing, and fades out what shouldn't. */
function strike() {
  if (!ctx) return;
  const wanted = musicOn() ? tune : null;
  if (band?.tune === wanted) return;
  band?.stop();
  band = wanted && perpetual(ctx, into, wanted, band ? 2.2 : 1.2); // the last one gets to ring out first
}

/** What this scene plays, by day or by night, or nothing. Which tune it is goes by the town you're in, or on a ride the one you're going to. It goes on from scene to scene until one asks for something else. */
export function music(mood: Mood | null, night = false) {
  tune = mood && tuneFor(mood, night, theTrip()?.town);
  safely(strike);
}

// ---- The switches in the menu ----
export function switchSound() {
  setSound(!soundOn());
  if (!soundOn()) return musicOn() ? safely(settle) : hangUp();
  wake(); // the tap that turns it on is also what unlocks it
  safely(settle);
  play('tap');
}
export function switchMusic() {
  setMusic(!musicOn());
  if (!musicOn() && !soundOn()) return hangUp();
  wake();
  safely(strike);
}
