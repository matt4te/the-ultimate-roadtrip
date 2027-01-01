// Plays the written music (src/tunes.ts) on a guitar made in code (src/guitar.ts), a second or two ahead. src/sound.ts says what and when.
import { GLASS, pluck, RATE, STEEL } from './guitar.ts';
import { perform, type Note, type Pass, type Tune } from './tunes.ts';

const AHEAD = 1.8; // seconds of notes that are already lined up
const TAKES = 2; // of each note, so the same one twice in a row isn't a copy

/** Where each tune was when it stopped, so popping into town and back doesn't start it over every time. */
const left = new Map<Tune, { pass: Pass; at: number }>();

/** Somebody with a guitar. `sound()` plays one note, at `t` on the audio clock. Also for rendering a tune to listen to (docs/code/sound.md). */
export function player(ctx: BaseAudioContext, dest: AudioNode, tune: Tune) {
  const out = ctx.createGain();
  out.gain.value = tune.vol;
  out.connect(dest);
  let far: AudioNode | null = null;
  if (tune.echo) {
    // Off a cliff somewhere: once, then fainter, and duller each time
    const [secs, loud] = tune.echo;
    const late = ctx.createDelay(1);
    late.delayTime.value = secs;
    const dull = ctx.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = 1800;
    const again = ctx.createGain();
    again.gain.value = 0.35;
    const back = ctx.createGain();
    back.gain.value = loud;
    out.connect(late).connect(dull).connect(back).connect(dest);
    dull.connect(again).connect(late);
    far = back;
  }
  const takes = new Map<string, AudioBuffer>();
  const strings = new Map<number, { src: AudioBufferSourceNode; g: GainNode }>(); // what each string is sounding

  function sound({ string, f, vol, how }: Note, t: number) {
    const glass = how.includes('=');
    const key = `${f.toFixed(1)}${glass ? '=' : ''} ${Math.floor(Math.random() * TAKES)}`;
    let buffer = takes.get(key);
    if (!buffer) {
      const d = pluck(f, glass ? GLASS : STEEL);
      buffer = ctx.createBuffer(1, d.length, RATE);
      buffer.copyToChannel(d, 0);
      takes.set(key, buffer);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const bend = src.playbackRate;
    const tuned = 2 ** ((Math.random() * 6 - 3) / 1200);
    bend.setValueAtTime(glass || how.includes('/') ? tuned * 2 ** (-2 / 12) : tuned, t);
    if (how.includes('/')) {
      bend.setValueAtTime(tuned * 2 ** (-2 / 12), t + 0.05);
      bend.exponentialRampToValueAtTime(tuned, t + 0.16);
    }
    if (glass) {
      bend.setValueAtTime(tuned * 2 ** (-2 / 12), t + 0.04);
      bend.exponentialRampToValueAtTime(tuned, t + 0.3);
      for (let i = 1; i < 16; i++) bend.linearRampToValueAtTime(tuned * (i % 2 ? 1.005 : 0.995), t + 0.45 + i * 0.1);
    }
    if (how.includes('~')) for (let i = 1; i < 12; i++) bend.linearRampToValueAtTime(tuned * (i % 2 ? 1.008 : 0.994), t + 0.18 + i * 0.095);
    // Played softly, a string is also duller
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.Q.value = 0.4;
    soft.frequency.value = (900 + vol * 5200) * (how.includes('h') ? 0.6 : 1);
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(soft).connect(g).connect(out);
    // A string can only sound one note at a time
    const before = strings.get(string);
    if (before) {
      before.g.gain.setTargetAtTime(0, t, 0.018);
      before.src.stop(t + 0.15);
    }
    strings.set(string, { src, g });
    src.start(t);
  }

  return { out, sound, strings, hush: () => (out.disconnect(), far?.disconnect()) };
}

/** Plays a tune over and over, with quiet in between, until you stop it. `wait`: seconds before it starts. */
export function perpetual(ctx: AudioContext, dest: AudioNode, tune: Tune, wait: number) {
  const { out, sound, strings, hush } = player(ctx, dest, tune);
  let pass: Pass;
  let start: number; // when this time through began, on the audio clock
  const was = left.get(tune);
  if (was && was.at < was.pass.len) {
    // From the start of the part it was in
    pass = was.pass;
    start = ctx.currentTime + wait - Math.max(...pass.parts.filter((p) => p <= Math.max(0, was.at)));
  } else {
    pass = perform(tune, was?.pass.way);
    start = ctx.currentTime + wait;
  }
  let next = pass.notes.findIndex((n) => start + n.at >= ctx.currentTime + wait);

  /** Lines up what's due soon. */
  function fill() {
    const now = ctx.currentTime;
    for (;;) {
      if (next < 0 || next >= pass.notes.length) {
        if (now < start + pass.len - 1) return;
        const [a, b] = tune.rest;
        start += pass.len + a + Math.random() * (b - a);
        pass = perform(tune, pass.way);
        next = 0;
      }
      const n = pass.notes[next];
      if (start + n.at > now + AHEAD) return;
      if (start + n.at < now) start = now - n.at + 0.05; // the phone was busy: wait for it, or the late ones would all come at once
      sound(n, start + n.at);
      next++;
    }
  }
  const safely = () => {
    try {
      fill();
    } catch {
      // no music, then
    }
  };
  safely();
  const timer = setInterval(safely, 500);

  return {
    tune,
    stop(fade = 1.4) {
      clearInterval(timer);
      const now = ctx.currentTime;
      left.set(tune, { pass, at: now - start });
      if (!fade) return;
      out.gain.setTargetAtTime(0, now, fade / 4);
      setTimeout(() => hush(), fade * 1500);
      for (const { src } of strings.values()) src.stop(now + fade * 1.4);
    },
  };
}
