// What each sound is made of. Everything is made here in code (Web Audio), so there's nothing to download or license.
// Recipes only know where to play, not when: src/sound.ts plays them in the game, and they can be rendered offline to check them.

/** Where and when a recipe plays. */
export type Out = { ctx: BaseAudioContext; dest: AudioNode; t: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

// ---- What sounds are built from ----
// Phone speakers lose most of what's below 300 Hz, so anything low needs something higher in it too.

function envelope({ ctx, dest }: Out, start: number, len: number, vol: number, attack: number) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + attack);
  g.gain.exponentialRampToValueAtTime(Math.max(vol * 0.02, 1e-5), start + len);
  g.gain.linearRampToValueAtTime(0, start + len + 0.015); // no click at the end
  g.connect(dest);
  return g;
}

type Tone = { f: number; to?: number; type?: OscillatorType; at?: number; len: number; vol: number; attack?: number };
function tone(o: Out, { f, to = f, type = 'sine', at = 0, len, vol, attack = 0.003 }: Tone) {
  const start = o.t + at;
  const osc = o.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(f, start);
  if (to !== f) osc.frequency.exponentialRampToValueAtTime(to, start + len);
  osc.connect(envelope(o, start, len, vol, attack));
  osc.start(start);
  osc.stop(start + len + 0.02);
}

const RATE = 44100;
let white: AudioBuffer | undefined;
function hiss(ctx: BaseAudioContext) {
  if (!white) {
    white = new AudioBuffer({ length: RATE * 2, sampleRate: RATE });
    const d = white.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = white;
  src.loop = true;
  return src;
}

type Puff = { f: number; to?: number; type?: BiquadFilterType; q?: number; at?: number; len: number; vol: number; attack?: number };
function puff(o: Out, { f, to = f, type = 'bandpass', q = 1, at = 0, len, vol, attack = 0.002 }: Puff) {
  const start = o.t + at;
  const src = hiss(o.ctx);
  const filter = o.ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(f, start);
  if (to !== f) filter.frequency.exponentialRampToValueAtTime(to, start + len);
  src.connect(filter).connect(envelope(o, start, len, vol, attack));
  src.start(start, Math.random() * 1.9);
  src.stop(start + len + 0.02);
}

/** A curve through `points` (values spread evenly over its length) that shakes by up to `shake` of itself, `rate` times a second. */
function shaky(points: number[], len: number, shake: number, rate: number) {
  const n = Math.max(3, Math.round(len * rate));
  return Float32Array.from({ length: n }, (_, i) => {
    const p = (i / (n - 1)) * (points.length - 1);
    const a = points[Math.floor(p)];
    const b = points[Math.min(Math.floor(p) + 1, points.length - 1)];
    return (a + (b - a) * (p % 1)) * (1 + rnd(-shake, shake));
  });
}

/** A throat: a buzz and some breath, through the resonances that make a vowel. `pitch`, `loud` and each vowel move through their values over its length. */
type Voice = { at?: number; len: number; pitch: number[]; loud: number[]; vowel: [from: number, to: number, q: number, vol: number][]; buzz?: number; breath: number; rasp: number; raspRate?: number; vol: number };
function voice(o: Out, { at = 0, len, pitch, loud, vowel, buzz = 1, breath, rasp, raspRate = 40, vol }: Voice) {
  const start = o.t + at;
  const { ctx } = o;
  const throat = ctx.createGain();
  // The rasp is the voice cutting in and out, unevenly
  throat.gain.setValueCurveAtTime(shaky([1, 1], len, rasp, raspRate), start, len);
  const curve = shaky(pitch, len, 0.025, 45);
  for (const [times, level] of [[1, 0.5], [0.5, 0.3], [1.012, 0.25]]) { // the second an octave down, and the third a little out of tune
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueCurveAtTime(curve.map((f) => f * times), start, len);
    const g = ctx.createGain();
    g.gain.value = level * buzz;
    osc.connect(g).connect(throat);
    osc.start(start);
    osc.stop(start + len);
  }
  const air = hiss(ctx);
  const airy = ctx.createGain();
  airy.gain.value = breath;
  air.connect(airy).connect(throat);
  air.start(start, Math.random() * 1.9);
  air.stop(start + len);
  const mouth = ctx.createGain();
  mouth.gain.setValueCurveAtTime(Float32Array.from([0, ...loud, 0], (v) => v * vol), start, len);
  for (const [from, to, q, level] of vowel) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(from, start);
    f.frequency.linearRampToValueAtTime(to, start + len);
    const g = ctx.createGain();
    g.gain.value = level;
    throat.connect(f).connect(g).connect(mouth);
  }
  mouth.connect(o.dest);
}

// ---- The sounds ----

/** Heel, then toe, with grit under it. */
function step(o: Out, { thud, grit, vol }: { thud: number; grit: number; vol: number }) {
  const p = rnd(0.88, 1.12); // you hear a lot of these, so no two are the same
  for (const [at, v] of [[0, 1], [rnd(0.05, 0.07), 0.55]]) {
    tone(o, { f: 210 * p, to: 95 * p, type: 'triangle', at, len: 0.07, vol: vol * thud * v });
    puff(o, { f: 900 * p, to: 420, q: 0.7, at, len: 0.06, vol: vol * 0.8 * v });
  }
  for (let i = 0; i < grit; i++) puff(o, { f: rnd(2200, 5200), q: 2.5, at: rnd(0, 0.11), len: rnd(0.008, 0.02), vol: vol * rnd(0.3, 0.9) });
}

function groan(o: Out, raspy: boolean) {
  const p = rnd(0.86, 1.14);
  const len = rnd(1.1, 1.4);
  if (raspy) voice(o, { len, pitch: [70 * p, 88 * p, 74 * p, 60 * p], loud: [0.5, 1, 0.7, 0.9, 0.3], vowel: [[520, 700, 4, 1.2], [1250, 1050, 6, 0.9], [2500, 2700, 7, 0.6]], buzz: 0.7, breath: 0.45, rasp: 0.85, raspRate: 34, vol: 0.75 });
  else voice(o, { len, pitch: [92 * p, 112 * p, 100 * p, 72 * p], loud: [0.6, 1, 0.8, 0.35], vowel: [[380, 640, 5, 1.3], [820, 1080, 7, 0.8], [2400, 2300, 8, 0.25]], breath: 0.12, rasp: 0.4, raspRate: 26, vol: 0.75 });
}

/** The knock, the break, then pieces landing. */
function bottle(o: Out, { shards, spread, low }: { shards: number; spread: number; low: number }) {
  puff(o, { f: 3200, type: 'highpass', len: 0.09, vol: 1.1, attack: 0.001 });
  puff(o, { f: 1500, to: 700, q: 0.8, len: 0.07, vol: low });
  tone(o, { f: 1150, to: 880, type: 'triangle', len: 0.06, vol: low * 0.6 });
  for (let i = 0; i < shards; i++) {
    const at = 0.008 + Math.random() ** 2 * spread;
    const f = rnd(2100, 7600);
    const v = 0.36 * (1 - (at / spread) * 0.75) * rnd(0.4, 1);
    const len = rnd(0.04, 0.2);
    tone(o, { f, at, len, vol: v, attack: 0.001 });
    tone(o, { f: f * rnd(1.4, 1.7), at, len: len * 0.5, vol: v * 0.4, attack: 0.001 });
    puff(o, { f: 6500, type: 'highpass', at, len: 0.012, vol: v * 0.8, attack: 0.001 });
  }
}

function bark(o: Out, { times, gap, pitch, breath }: { times: number; gap: number; pitch: number; breath: number }) {
  const p = rnd(0.93, 1.07);
  for (let i = 0; i < times; i++) {
    const h = pitch * p * rnd(0.96, 1.04);
    voice(o, { at: i * gap + rnd(0, 0.02), len: gap * 0.68, pitch: [h * 0.72, h * 1.1, h, h * 0.62], loud: [0.9, 1, 0.8, 0.25], vowel: [[480, 760, 3, 1.3], [1250, 1500, 4, 1.1], [2600, 2500, 5, 0.6]], breath, rasp: 0.6, raspRate: 75, vol: i ? rnd(0.8, 1) : 0.9 });
  }
}

/** A bat on something that groans: the swing, then the thump. */
function hit(o: Out) {
  puff(o, { f: 700, to: 1900, len: 0.07, vol: 0.18, attack: 0.05 });
  tone(o, { f: 260 * rnd(0.9, 1.1), to: 85, type: 'triangle', at: 0.06, len: 0.13, vol: 0.55 });
  puff(o, { f: 1300, to: 380, q: 0.7, at: 0.06, len: 0.1, vol: 0.9 });
}

/** One that has seen you, short and angry. */
const snarl = (o: Out, at = 0) => voice(o, { at, len: 0.7, pitch: [95, 165, 150, 85].map((f) => f * rnd(0.94, 1.06)), loud: [0.8, 1, 0.9, 0.3], vowel: [[600, 900, 3, 1.3], [1400, 1250, 5, 1], [2700, 2600, 6, 0.6]], buzz: 0.9, breath: 0.4, rasp: 0.8, raspRate: 42, vol: 0.8 });

/** Tin cans underfoot, rolling off. */
function cans(o: Out) {
  puff(o, { f: 2400, to: 1200, q: 0.8, len: 0.07, vol: 0.7 });
  for (let i = 0; i < 9; i++) {
    const at = i ? rnd(0.03, 0.5) : 0;
    const f = rnd(780, 1500);
    const v = 0.24 * (1 - at) * rnd(0.6, 1);
    for (const [times, part] of [[1, 1], [2.32, 0.7], [3.87, 0.4]]) tone(o, { f: f * times, at, len: 0.09 / times ** 0.4, vol: v * part, attack: 0.001 });
  }
}

/** Nails giving way: wood that sticks and slips, faster and faster, then the crack. */
function creak(o: Out) {
  let at = 0;
  for (let gap = 0.034; at < 0.42; gap *= 0.965) {
    tone(o, { f: 420 + at * 700, to: 330 + at * 500, type: 'sawtooth', at, len: 0.022, vol: 0.2 + at * 0.3 });
    puff(o, { f: 1700 + at * 1800, q: 5, at, len: 0.02, vol: 0.9 });
    at += gap * rnd(0.85, 1.15);
  }
  puff(o, { f: 1900, to: 500, q: 0.6, at, len: 0.09, vol: 1.1 });
  tone(o, { f: 330, to: 130, type: 'triangle', at, len: 0.09, vol: 0.4 });
}

/** The generator: a cough, a cough, and it catches. */
function power(o: Out) {
  for (const at of [0, 0.24]) puff(o, { f: 420, to: 240, q: 0.8, at, len: 0.13, vol: 1 });
  const n = 34;
  for (let i = 0; i < n; i++) {
    const at = 0.46 + i * 0.036;
    const v = Math.min(1, (i + 1) / 7) * Math.min(1, (n - i) / 14);
    tone(o, { f: 190, to: 110, type: 'sawtooth', at, len: 0.032, vol: 0.34 * v });
    puff(o, { f: 850, q: 0.8, at, len: 0.028, vol: 0.6 * v });
  }
}

/** Two notes through your teeth. */
function whistle(o: Out) {
  for (const [f, to, at, len] of [[1500, 2300, 0, 0.16], [2350, 1650, 0.2, 0.3]]) {
    tone(o, { f, to, at, len, vol: 0.2, attack: 0.03 });
    puff(o, { f, to, q: 9, at, len, vol: 0.32, attack: 0.03 });
  }
}

/** A wax figure goes over: a heavy thud, then bits. */
function topple(o: Out) {
  tone(o, { f: 240, to: 70, type: 'triangle', len: 0.24, vol: 0.7 });
  puff(o, { f: 1100, to: 300, q: 0.6, len: 0.2, vol: 1.3 });
  for (let i = 0; i < 9; i++) puff(o, { f: rnd(900, 2600), q: 2.5, at: rnd(0.09, 0.5), len: rnd(0.02, 0.05), vol: rnd(0.2, 0.6) });
}

/** Between stations, with a whistle that slides about in it. */
function crackle(o: Out) {
  puff(o, { f: 2100, to: 1500, q: 0.9, len: 0.34, vol: 0.32, attack: 0.02 });
  tone(o, { f: rnd(900, 1300), to: rnd(1500, 2100), at: 0.03, len: 0.2, vol: 0.035, attack: 0.04 });
  for (let i = 0; i < 9; i++) puff(o, { f: rnd(1500, 4000), q: 1.5, at: rnd(0, 0.4), len: 0.012, vol: rnd(0.3, 0.8) });
}

/** Cumin: two woofs of a very big dog, and a third that comes out as a sea lion's. */
function woof(o: Out) {
  const p = rnd(0.95, 1.05);
  for (const at of [0, 0.27]) {
    puff(o, { f: 900, to: 400, q: 0.7, at, len: 0.06, vol: 0.5 });
    voice(o, { at, len: 0.19, pitch: [130, 205, 185, 105].map((f) => f * p), loud: [1, 1, 0.7, 0.2], vowel: [[520, 820, 3, 1.4], [1100, 1300, 4, 1], [2300, 2200, 5, 0.5]], breath: 0.3, rasp: 0.5, raspRate: 60, vol: 1.05 });
  }
  voice(o, { at: 0.56, len: 0.3, pitch: [190, 345, 325, 300, 190].map((f) => f * p), loud: [0.8, 1, 0.9, 0.7, 0.2], vowel: [[480, 760, 3, 1.3], [1250, 1550, 4, 1.1], [2600, 2500, 5, 0.6]], breath: 0.25, rasp: 0.6, raspRate: 75, vol: 0.95 });
}

/** Cumin, not so brave: up, and sadly down again. */
const whine = (o: Out) => voice(o, { len: 0.6, pitch: [560, 840, 800, 640, 470].map((f) => f * rnd(0.97, 1.03)), loud: [0.4, 1, 0.8, 0.5, 0.2], vowel: [[800, 700, 2, 1], [1700, 1500, 5, 0.5]], buzz: 0.5, breath: 0.05, rasp: 0.12, raspRate: 24, vol: 0.5 });

/** Cumin, delighted: tongue out, in and out. */
function pant(o: Out) {
  for (let i = 0; i < 6; i++) puff(o, { f: i % 2 ? 1900 : 1150, to: i % 2 ? 1500 : 800, q: 1.3, at: i * 0.145, len: 0.12, vol: 0.55 * (1 - i * 0.1), attack: 0.035 });
}

// ---- The intro, and the rides ----

/** Gulls, two or three of them: a cry that falls, over and over. */
function gulls(o: Out) {
  for (const [at, f, times] of [[0, 1450, 3], [0.55, 1750, 2]]) {
    const p = rnd(0.94, 1.06);
    for (let i = 0; i < times; i++) {
      const len = 0.24 - i * 0.03;
      tone(o, { f: f * p * 0.8, to: f * p * 1.12, at: at + i * 0.3, len: 0.05, vol: 0.05, attack: 0.02 });
      voice(o, { at: at + i * 0.3 + 0.03, len, pitch: [f * 0.5, f * 0.56, f * 0.48, f * 0.38].map((v) => v * p), loud: [0.7, 1, 0.7, 0.2], vowel: [[1700, 1350, 3, 1], [3000, 2600, 5, 0.5]], breath: 0.1, rasp: 0.25, raspRate: 60, vol: 0.42 });
    }
  }
}

/** A camera: up goes the mirror, and down again. */
function shutter(o: Out) {
  for (const [at, f, v] of [[0, 2600, 1], [0.075, 1900, 0.8]]) {
    puff(o, { f, q: 1.2, at, len: 0.022, vol: 0.9 * v, attack: 0.001 });
    tone(o, { f: f * 0.45, to: f * 0.3, type: 'triangle', at, len: 0.03, vol: 0.2 * v });
  }
}

/** Pulling up on gravel, and the engine shaking itself to a stop. */
function parks(o: Out) {
  puff(o, { f: 1300, to: 500, q: 0.6, len: 1.1, vol: 0.4, attack: 0.08 });
  for (let i = 0; i < 26; i++) puff(o, { f: rnd(1800, 4600), q: 2.5, at: Math.random() ** 0.7 * 1.05, len: rnd(0.01, 0.025), vol: rnd(0.15, 0.5) });
  for (let i = 0; i < 4; i++) tone(o, { f: 170 - i * 12, to: 100, type: 'sawtooth', at: 1.1 + i * 0.075, len: 0.05, vol: 0.16 - i * 0.03 });
}

/** An engine with nothing left to burn: a few coughs, farther and farther apart, and a sigh. */
function sputter(o: Out) {
  for (const [i, at] of [0, 0.13, 0.27, 0.46, 0.7, 1.02].entries()) {
    tone(o, { f: rnd(165, 185) - i * 11, to: 85, type: 'sawtooth', at, len: 0.07, vol: 0.2 - i * 0.02 });
    puff(o, { f: 950 - i * 70, to: 420, q: 0.8, at, len: 0.07, vol: 0.6 - i * 0.06 });
  }
  puff(o, { f: 1500, to: 380, q: 0.6, at: 1.24, len: 0.7, vol: 0.28, attack: 0.05 });
}

/** Food into the still: a lid, a few glugs, and the lid again. */
function glug(o: Out) {
  tone(o, { f: 520, to: 430, type: 'triangle', len: 0.12, vol: 0.22, attack: 0.002 });
  for (const [i, at] of [0.14, 0.3, 0.44, 0.62].entries()) tone(o, { f: rnd(230, 260) - i * 12, to: rnd(420, 480), at, len: 0.09, vol: 0.3 });
  tone(o, { f: 460, to: 380, type: 'triangle', at: 0.86, len: 0.2, vol: 0.28, attack: 0.002 });
}
/** An engine that hasn't run for a while: it turns over, thinks about it, and catches. */
function starts(o: Out) {
  for (let i = 0; i < 9; i++) {
    const at = i * 0.12 + (i > 4 ? 0.35 : 0);
    tone(o, { f: 190, to: 130, type: 'sawtooth', at, len: 0.07, vol: 0.13 });
    puff(o, { f: 1200, to: 600, q: 0.9, at, len: 0.07, vol: 0.4 });
  }
  puff(o, { f: 500, to: 1700, q: 0.6, at: 1.45, len: 0.5, vol: 0.9, attack: 0.03 });
  for (let i = 0; i < 26; i++) tone(o, { f: (i < 8 ? 150 + i * 14 : 262 - Math.min(i - 8, 10) * 9) * rnd(0.97, 1.03), to: 100, type: 'sawtooth', at: 1.45 + i * 0.062, len: 0.055, vol: 0.2 * (1 - i / 32) });
}
/** An engine that isn't sure, on the way to Bend. It goes on, for now: the last of it is `sputter`. */
function cough(o: Out) {
  for (const [i, at] of [0, 0.12, 0.29].entries()) {
    tone(o, { f: rnd(170, 190) - i * 8, to: 95, type: 'sawtooth', at, len: 0.07, vol: 0.2 });
    puff(o, { f: 1000, to: 450, q: 0.8, at, len: 0.07, vol: 0.55 });
  }
}

/** A car door. */
function door(o: Out) {
  tone(o, { f: 230, to: 90, type: 'triangle', len: 0.11, vol: 0.5 });
  puff(o, { f: 850, to: 350, q: 0.7, len: 0.09, vol: 0.8 });
  puff(o, { f: 2900, q: 2, at: 0.015, len: 0.02, vol: 0.4 });
}

/** The bell over a shop door. */
function shopbell(o: Out) {
  for (const [at, v] of [[0, 1], [0.13, 0.6], [0.3, 0.35]])
    for (const [f, part, len] of [[2093, 1, 0.7], [3322, 0.5, 0.4], [5480, 0.25, 0.2]]) tone(o, { f, at, len, vol: 0.13 * v * part, attack: 0.001 });
}

/** A till that has read something, and is pleased. */
const beep = (o: Out) => tone(o, { f: 1480, type: 'square', len: 0.09, vol: 0.15, attack: 0.004 });

/** A bite out of a card reader. It objects. */
function chomp(o: Out) {
  puff(o, { f: 1700, to: 600, q: 0.7, len: 0.07, vol: 1.1 });
  tone(o, { f: 280, to: 110, type: 'triangle', len: 0.08, vol: 0.4 });
  for (let i = 0; i < 10; i++) puff(o, { f: rnd(1400, 4200), q: 2, at: rnd(0.02, 0.32), len: rnd(0.012, 0.03), vol: rnd(0.3, 0.8) });
  for (const [i, f] of [1480, 1180, 1390, 760].entries()) tone(o, { f, to: f * (i === 3 ? 0.45 : 1), type: 'square', at: 0.3 + i * 0.11, len: i === 3 ? 0.35 : 0.07, vol: 0.1 });
}

/** Moose, twice his size. */
const catHiss = (o: Out) => {
  puff(o, { f: 3600, to: 5200, q: 0.7, len: 0.6, vol: 0.42, attack: 0.03 });
  puff(o, { f: 1900, to: 1500, q: 1.5, len: 0.35, vol: 0.3, attack: 0.01 });
};

/** Moose, leaving: a yowl that goes up, and trails off. */
const yowl = (o: Out) => voice(o, { len: 0.85, pitch: [430, 640, 760, 690, 480].map((f) => f * rnd(0.97, 1.03)), loud: [0.5, 1, 1, 0.7, 0.2], vowel: [[700, 1250, 3, 1.2], [1700, 1300, 4, 0.8], [3100, 2900, 5, 0.4]], buzz: 0.8, breath: 0.12, rasp: 0.35, raspRate: 50, vol: 0.62 });

/** A big truck's horn: two notes that don't quite get along. */
function horn(o: Out) {
  for (const f of [311, 370]) for (const [times, part] of [[1, 1], [2, 0.6], [3.01, 0.4]]) tone(o, { f: f * times, to: f * times * 0.985, type: 'sawtooth', len: 1.0, vol: 0.16 * part, attack: 0.03 });
}

/** The truck itself, going by. */
function truck(o: Out) {
  puff(o, { f: 380, to: 900, q: 0.5, len: 0.8, vol: 0.5, attack: 0.6 });
  puff(o, { f: 900, to: 280, q: 0.5, at: 0.75, len: 1.1, vol: 0.55, attack: 0.05 });
  for (let i = 0; i < 40; i++) tone(o, { f: i < 18 ? 190 : 165, to: 95, type: 'sawtooth', at: 0.1 + i * 0.042, len: 0.036, vol: 0.17 * Math.sin(((i + 1) / 41) * Math.PI) });
}

/** One log, landing on your car. */
function log(o: Out) {
  const p = rnd(0.85, 1.15);
  tone(o, { f: 340 * p, to: 190 * p, type: 'triangle', len: 0.12, vol: 0.5 });
  tone(o, { f: 760 * p, to: 610 * p, type: 'triangle', len: 0.05, vol: 0.2 });
  puff(o, { f: 1100 * p, to: 400, q: 0.8, len: 0.08, vol: 0.8 });
}

/** The car, under the first of them: the roof gives, and then the windows. */
function crush(o: Out) {
  puff(o, { f: 1500, to: 350, q: 0.5, len: 0.35, vol: 1.1 });
  tone(o, { f: 250, to: 70, type: 'triangle', len: 0.25, vol: 0.6 });
  for (const f of [523, 811, 1290]) tone(o, { f: f * rnd(0.97, 1.03), to: f * 0.8, at: 0.02, len: 0.3, vol: 0.1, attack: 0.002 });
  for (let i = 0; i < 16; i++) {
    const at = 0.06 + Math.random() ** 2 * 0.6;
    tone(o, { f: rnd(2300, 6800), at, len: rnd(0.04, 0.14), vol: 0.16 * (1 - at), attack: 0.001 });
  }
}

/** A bike nobody wants, as you pick it up: a rattle, and its bell. */
/** A shelf on wheels: a low rumble over floorboards, and one wheel that squeaks. */
function trundle(o: Out) {
  for (let i = 0; i < 7; i++) puff(o, { f: 520 * rnd(0.85, 1.15), to: 330, q: 0.8, at: i * 0.036, len: 0.045, vol: 0.55 * (1 - i * 0.08) });
  const f = 1500 * rnd(0.94, 1.06);
  tone(o, { f, to: f * 1.28, type: 'triangle', at: 0.05, len: 0.11, vol: 0.07, attack: 0.02 });
  tone(o, { f: 240, to: 150, type: 'triangle', at: 0.23, len: 0.06, vol: 0.2 });
}

/** A bicycle bell, twice: brring, brring. */
function bikeBell(o: Out) {
  for (const at of [0, 0.3])
    for (let i = 0; i < 6; i++) for (const [f, part] of [[2350, 1], [3870, 0.6], [5900, 0.3]]) tone(o, { f: f * rnd(0.995, 1.005), at: at + i * 0.028, len: 0.32, vol: 0.13 * part * (i < 5 ? 0.6 : 1), attack: 0.001 });
}
/** A chain snapping tight: a rattle, then the clack. */
function snap(o: Out) {
  for (let i = 0; i < 6; i++) puff(o, { f: rnd(2600, 4200), q: 3, at: i * 0.024, len: 0.018, vol: 0.5 });
  tone(o, { f: 980, to: 640, type: 'triangle', at: 0.16, len: 0.09, vol: 0.4, attack: 0.001 });
  puff(o, { f: 2400, to: 900, q: 0.8, at: 0.16, len: 0.06, vol: 1 });
}
/** The spring, then a freewheel ticking away. */
function spin(o: Out) {
  tone(o, { f: 300, to: 760, type: 'triangle', len: 0.12, vol: 0.3 });
  for (let i = 0; i < 16; i++) puff(o, { f: 3300 * rnd(0.95, 1.05), q: 4, at: 0.06 + i * 0.026 + i * i * 0.0006, len: 0.01, vol: 0.6 * (1 - i / 20) });
}

function clank(o: Out) {
  for (const [at, f] of [[0, 940], [0.07, 1270], [0.17, 820]]) {
    tone(o, { f: f * rnd(0.96, 1.04), at, len: 0.12, vol: 0.13, attack: 0.001 });
    puff(o, { f: f * 2.4, q: 2, at, len: 0.025, vol: 0.5 });
  }
  for (const [f, part] of [[2637, 1], [5320, 0.4]]) tone(o, { f, at: 0.24, len: 0.6, vol: 0.1 * part, attack: 0.001 });
}

/** Two bicycle bells and a hammer that means it. */
function alarm(o: Out) {
  for (let i = 0; i < 17; i++) {
    const at = i * 0.043;
    for (const [k, part] of [[1, 1], [2.41, 0.6], [3.9, 0.35]]) tone(o, { f: (i % 2 ? 1720 : 1460) * k * rnd(0.995, 1.005), at, len: i === 16 ? 0.4 : 0.09, vol: 0.2 * part, attack: 0.001 });
    puff(o, { f: 3100, q: 1.5, at, len: 0.012, vol: 0.35, attack: 0.001 });
  }
}
/** Glass on a hard floor, bouncing less and less. */
function marbles(o: Out) {
  for (let m = 0; m < 6; m++) {
    const f = rnd(2300, 3700);
    let at = m * rnd(0.01, 0.05);
    for (let gap = rnd(0.12, 0.17), v = 0.24; gap > 0.02; gap *= 0.66, v *= 0.72) {
      tone(o, { f, at, len: 0.035, vol: v, attack: 0.001 });
      tone(o, { f: f * 0.31, type: 'triangle', at, len: 0.02, vol: v * 0.7, attack: 0.001 });
      at += gap;
    }
  }
}
/** Soup, out of a bottle, without manners. */
function slurp(o: Out) {
  puff(o, { f: 700, to: 2400, q: 3, len: 0.42, vol: 0.9, attack: 0.05 });
  for (let i = 0; i < 9; i++) tone(o, { f: rnd(420, 700), to: rnd(800, 1200), at: 0.03 + i * 0.042, len: 0.035, vol: 0.12 });
  tone(o, { f: 420, to: 210, type: 'triangle', at: 0.56, len: 0.09, vol: 0.35 }); // and down it goes
}

/** A bottle rocket on its way up, whistling. */
function whee(o: Out) {
  puff(o, { f: 1800, to: 4200, q: 0.7, len: 0.5, vol: 0.5, attack: 0.02 });
  tone(o, { f: 620, to: 2300, type: 'triangle', len: 0.5, vol: 0.16, attack: 0.03 });
}
/** And coming down. */
function bang(o: Out) {
  puff(o, { f: 2600, to: 300, q: 0.4, len: 0.45, vol: 2.2, attack: 0.001 });
  tone(o, { f: 420, to: 90, type: 'triangle', len: 0.3, vol: 0.7, attack: 0.001 });
  for (let i = 0; i < 9; i++) puff(o, { f: rnd(3000, 5600), q: 3, at: 0.14 + i * rnd(0.03, 0.06), len: 0.02, vol: 0.5 * (1 - i / 11) }); // bits of bottle
}
/** A very small engine, giving it everything. */
function toyCar(o: Out) {
  for (let i = 0; i < 20; i++) {
    const f = 330 + Math.sin(i * 0.5) * 45 + rnd(-8, 8);
    tone(o, { f, type: 'sawtooth', at: i * 0.022, len: 0.03, vol: 0.23 });
    puff(o, { f: 2700, q: 2, at: i * 0.022, len: 0.012, vol: 0.4 });
  }
}
/** Two empty cans on a string, pulled along a floor. */
function rattle(o: Out) {
  for (let i = 0; i < 9; i++) {
    const at = i * 0.052 + rnd(0, 0.018);
    const f = (i % 2 ? 1180 : 860) * rnd(0.94, 1.06);
    for (const [k, part] of [[1, 1], [2.76, 0.5]]) tone(o, { f: f * k, at, len: 0.07, vol: 0.2 * part * (1 - i / 16), attack: 0.001 });
    puff(o, { f: f * 2.9, q: 1.6, at, len: 0.02, vol: 0.7 * (1 - i / 14), attack: 0.001 });
  }
}
/** A bottle that lands, and doesn't break. Then the string brings it back. */
function clonk(o: Out) {
  for (const [at, vol] of [[0, 1], [0.11, 0.5], [0.18, 0.28]]) {
    for (const [k, part] of [[1, 1], [2.3, 0.45]]) tone(o, { f: 720 * k * rnd(0.98, 1.02), to: 640 * k, at, len: 0.14, vol: 0.42 * part * vol, attack: 0.001 });
    puff(o, { f: 2100, q: 1.2, at, len: 0.025, vol: 1.1 * vol, attack: 0.001 });
  }
  puff(o, { f: 900, to: 2000, q: 2, at: 0.32, len: 0.3, vol: 0.35, attack: 0.06 });
}
/** A foil blanket, shaken out. */
function crinkle(o: Out) {
  for (let i = 0; i < 26; i++) {
    const at = i * 0.024 + rnd(0, 0.02);
    puff(o, { f: rnd(3200, 7600), q: 2.2, at, len: rnd(0.008, 0.026), vol: rnd(0.15, 0.8) * (1 - i / 34), attack: 0.001 });
  }
  puff(o, { f: 5200, to: 3000, q: 0.7, len: 0.5, vol: 0.18, attack: 0.08 });
}
/** Light off a shiny tile. In life it makes no sound, so it's only a small, clear one, and zombies don't hear it. */
function gleam(o: Out) {
  for (const [f, at] of [[1568, 0], [2349, 0.06], [3136, 0.12]]) tone(o, { f, at, len: 0.5, vol: 0.14, attack: 0.004 });
}
/** A can of fuel, lit from arm's length. */
function fwump(o: Out) {
  puff(o, { f: 3600, q: 2, len: 0.05, vol: 0.5, attack: 0.001 });
  puff(o, { f: 500, to: 1500, q: 0.5, at: 0.07, len: 0.5, vol: 1.2, attack: 0.05 });
  tone(o, { f: 340, to: 150, type: 'triangle', at: 0.07, len: 0.24, vol: 0.35, attack: 0.02 });
  for (let i = 0; i < 7; i++) puff(o, { f: rnd(2400, 4200), q: 3, at: 0.34 + i * rnd(0.05, 0.08), len: 0.014, vol: rnd(0.25, 0.5), attack: 0.001 });
}
/** A bear bell, on somebody with a bad walk. */
function jingle(o: Out) {
  for (const at of [0, 0.11, 0.3]) for (const [k, part] of [[1, 1], [1.47, 0.6], [2.09, 0.4]]) tone(o, { f: 2950 * k * rnd(0.985, 1.015), at: at + rnd(0, 0.015), len: 0.16, vol: 0.13 * part, attack: 0.001 });
}

/** A tap opened on far too much pressure: a clunk, a long hiss, and a glug or two. */
function fizz(o: Out) {
  tone(o, { f: 210, to: 120, type: 'triangle', len: 0.08, vol: 0.4, attack: 0.001 });
  puff(o, { f: 5200, to: 2400, q: 0.5, at: 0.04, len: 0.8, vol: 0.7, attack: 0.03 });
  for (let i = 0; i < 5; i++) tone(o, { f: rnd(170, 240), to: rnd(320, 420), at: 0.16 + i * 0.13, len: 0.08, vol: 0.16 });
}
/** A big copper kettle, bumped into. */
function bong(o: Out) {
  for (const [k, part] of [[1, 1], [2.32, 0.5], [3.9, 0.25], [5.6, 0.12]]) tone(o, { f: 147 * k, len: 1.3 / Math.sqrt(k), vol: 0.4 * part, attack: 0.002 });
  puff(o, { f: 900, q: 1, len: 0.03, vol: 0.4, attack: 0.001 });
}
/** Bubbles, one after another, going out. */
function pop(o: Out) {
  for (let i = 0; i < 12; i++) tone(o, { f: rnd(600, 1300), to: rnd(1400, 2200), at: i * 0.045 + rnd(0, 0.02), len: 0.018, vol: 0.2 * (1 - i / 15), attack: 0.001 });
}

/** A switch, the glass coming alive, and three notes of somebody's jingle. */
function tvOn(o: Out) {
  puff(o, { f: 2600, q: 2, len: 0.03, vol: 0.8, attack: 0.001 });
  tone(o, { f: 320, to: 1900, at: 0.04, len: 0.16, vol: 0.06, attack: 0.04 });
  puff(o, { f: 3800, q: 0.6, at: 0.08, len: 0.3, vol: 0.18, attack: 0.05 });
  for (const [i, f] of [523, 659, 988].entries()) for (const [k, part] of [[1, 1], [2.01, 0.3]]) tone(o, { f: f * k, type: 'triangle', at: 0.26 + i * 0.13, len: i === 2 ? 0.5 : 0.18, vol: 0.2 * part, attack: 0.006 });
}
/** The picture shrinks to a dot. */
function tvOff(o: Out) {
  puff(o, { f: 1900, q: 2, len: 0.03, vol: 0.7, attack: 0.001 });
  tone(o, { f: 1500, to: 260, at: 0.02, len: 0.32, vol: 0.12 });
}
/** The tape runs back, faster and faster. */
function rewind(o: Out) {
  const p = rnd(0.95, 1.05);
  tone(o, { f: 380 * p, to: 940 * p, type: 'sawtooth', len: 0.55, vol: 0.08, attack: 0.08 });
  for (let i = 0; i < 16; i++) puff(o, { f: 1700 + i * 60, q: 3, at: 0.02 + 0.54 * (i / 16) ** 0.8, len: 0.02, vol: 0.75, attack: 0.001 });
  puff(o, { f: 900, to: 500, at: 0.58, len: 0.05, vol: 0.9 });
}

/** To add one: a line here, then `play('its name')`. See docs/code/sound.md. */
export const SOUNDS = {
  tap: (o: Out) => {
    tone(o, { f: 620, to: 430, type: 'triangle', len: 0.045, vol: 0.22 });
    puff(o, { f: 2400, q: 1.5, len: 0.015, vol: 0.25 });
  },
  floor: (o: Out) => step(o, { thud: 0.45, grit: 3, vol: 0.42 }),
  /** Something large, into a river. */
  splash: (o: Out) => {
    tone(o, { f: 300, to: 90, type: 'triangle', len: 0.14, vol: 0.35 });
    puff(o, { f: 900, to: 2300, q: 0.6, len: 0.34, vol: 0.9, attack: 0.03 });
    puff(o, { f: 2600, to: 1500, q: 0.8, at: 0.2, len: 0.35, vol: 0.3, attack: 0.06 });
  },
  gravel: (o: Out) => step(o, { thud: 0.15, grit: 14, vol: 0.6 }),
  planks: (o: Out) => {
    step(o, { thud: 0.45, grit: 1, vol: 0.4 });
    tone(o, { f: 330 * rnd(0.9, 1.1), to: 270, type: 'triangle', len: 0.09, vol: 0.14 }); // hollow underneath
  },
  bump: (o: Out) => {
    tone(o, { f: 250 * rnd(0.92, 1.08), to: 110, type: 'triangle', len: 0.08, vol: 0.22 });
    puff(o, { f: 700, to: 350, len: 0.06, vol: 0.3 });
  },
  /** A hall full of heavy feet, coming down almost together. */
  stomp: (o: Out) => {
    for (const at of [0, 0.022, 0.05]) {
      tone(o, { f: 210 * rnd(0.9, 1.1), to: 95, type: 'triangle', at, len: 0.11, vol: 0.16 });
      puff(o, { f: 620 * rnd(0.9, 1.1), to: 300, at, len: 0.07, vol: 0.24 });
    }
  },
  /** And as many dead hands. */
  clap: (o: Out) => {
    for (const at of [0, 0.013, 0.03, 0.041]) puff(o, { f: 1350 * rnd(0.85, 1.15), q: 1.4, at: at + rnd(0, 0.006), len: 0.06, vol: 0.34, attack: 0.001 });
  },
  /** The fishing rod: the line runs in over a ratchet. */
  reel: (o: Out) => {
    for (let i = 0; i < 9; i++) puff(o, { f: 2700 * rnd(0.95, 1.05), q: 3, at: i * (0.034 + i * 0.0012), len: 0.018, vol: 0.55, attack: 0.001 });
    tone(o, { f: 520, to: 900, type: 'triangle', at: 0.02, len: 0.3, vol: 0.07, attack: 0.05 });
  },
  groan: (o: Out) => groan(o, Math.random() < 0.5),
  snarl: (o: Out) => snarl(o),
  bite: (o: Out) => {
    hit(o);
    snarl(o, 0.05);
  },
  hit,
  /** Wind from the side. */
  gust: (o: Out) => {
    puff(o, { f: 420, to: 1100, q: 0.6, len: 1.3, vol: 0.7, attack: 0.7 });
    puff(o, { f: 1000, to: 380, q: 0.6, at: 1.1, len: 1.7, vol: 0.55, attack: 0.15 });
  },
  /** Into a hedge, and out again. */
  rustle: (o: Out) => {
    for (let i = 0; i < 16; i++) puff(o, { f: rnd(1800, 5200), q: 1.4, at: Math.random() * 0.38, len: rnd(0.03, 0.08), vol: rnd(0.2, 0.55) });
    puff(o, { f: 900, to: 500, q: 0.7, len: 0.3, vol: 0.35, attack: 0.03 });
  },
  bottle: (o: Out) => bottle(o, { shards: 26, spread: 0.55, low: 0.9 }),
  bark: (o: Out) => bark(o, { times: 4, gap: 0.27, pitch: 330, breath: 0.25 }),
  /** A car key, turned all the way, and nothing. */
  click: (o: Out) => {
    for (const [at, vol] of [[0, 0.9], [0.055, 0.5]]) {
      puff(o, { f: 2300, to: 1200, q: 1.2, at, len: 0.025, vol, attack: 0.001 });
      tone(o, { f: 760, to: 420, type: 'triangle', at, len: 0.04, vol: vol * 0.35, attack: 0.001 });
    }
  },
  cans, creak, power, whistle, topple, crackle, woof, whine, pant,
  gulls, shutter, parks, sputter, glug, starts, door, shopbell, beep, chomp, hiss: catHiss, yowl, horn, truck, log, crush, clank, trundle, bikeBell, snap, spin, tvOn, tvOff, rewind, alarm, marbles, slurp, whee, bang, toyCar, jingle, rattle, clonk, fwump, crinkle, gleam, fizz, pop, bong, cough,
};
export type Sound = keyof typeof SOUNDS;

// ---- Sounds that go on ----
/** Some seconds of sound that can start over without a seam. */
function loop(secs: number, fill: (d: Float32Array, n: number) => void) {
  const n = Math.round(RATE * secs);
  const buffer = new AudioBuffer({ length: n, sampleRate: RATE });
  fill(buffer.getChannelData(0), n);
  return buffer;
}

/** Noise, with some of its low end brought up. */
function wash(d: Float32Array, high: number, low: number) {
  const w = Float32Array.from(d, () => Math.random() * 2 - 1);
  let l = 0;
  for (const v of w.subarray(-200)) l += (v - l) * 0.12; // it starts as it ends, so the seam doesn't click
  for (let i = 0; i < d.length; i++) {
    l += (w[i] - l) * 0.12;
    d[i] += w[i] * high + l * low;
  }
}

/** Little rings that die away, over the seam too: raindrops, or embers. Worked out without sines, or a phone would stall on thousands of them. */
function rings(d: Float32Array, n: number, count: number, [f1, f2]: number[], [fade1, fade2]: number[], vol: number) {
  for (let k = 0; k < count; k++) {
    let at = Math.floor(Math.random() * n);
    const w = (rnd(f1, f2) * Math.PI * 2) / RATE;
    const fade = rnd(fade1, fade2);
    const keep = Math.exp(-1 / fade);
    const [a, b] = [2 * Math.cos(w) * keep, keep * keep];
    let [y, before] = [Math.sin(w) * Math.random() ** 2 * vol, 0];
    for (let i = fade * 5; i > 0; i--) {
      d[at] += y;
      [y, before] = [a * y - b * before, y];
      if (++at === n) at = 0;
    }
  }
}

const rainfall = (drops: number, vol: number) => () => loop(4, (d, n) => {
  wash(d, vol * 0.35, vol * 1.3);
  rings(d, n, drops, [900, 5200], [60, 340], 0.3);
});

/** Each is made the first time it's needed. `vol` is how loud it is in the game. A downpour comes on top of the drizzle. */
export const LOOPS = {
  drizzle: { vol: 0.45, make: rainfall(420, 0.035) },
  pour: { vol: 0.75, make: rainfall(3200, 0.24) },
  // Whole numbers of waves, so it joins up
  saw: { vol: 0.4, make: () => loop(2, (d, n) => {
    for (let i = 0; i < n; i++) {
      const t = (i / RATE) * Math.PI * 2;
      const teeth = 0.65 + 0.35 * Math.sin(t * 43);
      const p = t * 610 + Math.sin(t * 1.5) * 6;
      d[i] = (Math.sin(p) * 0.3 + Math.sin(p * 2) * 0.22 + Math.sin(p * 3) * 0.16 + Math.sin(p * 5) * 0.07 + (Math.random() * 2 - 1) * 0.3) * teeth;
    }
  }) },
  fire: { vol: 0.5, make: () => loop(6, (d, n) => {
    wash(d, 0.006, 0.09);
    rings(d, n, 70, [1200, 4200], [15, 60], 0.5);
    rings(d, n, 14, [500, 1400], [60, 200], 0.5);
  }) },
  // The still at work: a slow bubble now and then, in a copper belly
  still: { vol: 0.3, make: () => loop(7, (d, n) => {
    wash(d, 0.004, 0.06);
    rings(d, n, 18, [260, 620], [350, 900], 0.4);
  }) },
  // A small engine, and the road under it. Mostly road, since it can go on for as long as you like
  engine: { vol: 0.11, make: () => loop(3, (d, n) => {
    wash(d, 0.05, 0.42);
    for (let i = 0; i < n; i++) {
      const t = (i / RATE) * Math.PI * 2;
      const p = t * 74 + Math.sin(t) * 1.6 + Math.sin(t * 5 / 3) * 0.5;
      d[i] += (Math.sin(p) * 0.2 + Math.sin(p * 2) * 0.14 + Math.sin(p * 4) * 0.09 + Math.sin(p * 6) * 0.05) * (0.85 + 0.15 * Math.sin(t * 37 / 3));
    }
  }) },
  // Two waves, one bigger than the other, that come in and draw back
  waves: { vol: 0.2, make: () => loop(9, (d, n) => {
    const at = (i: number, from: number, len: number) => {
      const k = ((((i / n - from) % 1) + 1) % 1) / len;
      return k < 1 ? (k < 0.35 ? Math.sin((k / 0.35) * (Math.PI / 2)) ** 2 : Math.cos(((k - 0.35) / 0.65) * (Math.PI / 2)) ** 2) : 0;
    };
    let l = 0;
    for (let i = 0; i < n; i++) {
      const v = 0.12 + at(i, 0.05, 0.6) * 0.88 + at(i, 0.55, 0.55) * 0.55;
      const w = Math.random() * 2 - 1;
      l += (w - l) * (0.06 + v * 0.16); // brighter as it breaks
      d[i] = (l * 0.75 + w * 0.05) * v;
    }
  }) },
  // Pedalling: the chain ticks faster and slower as your feet go round
  pedals: { vol: 0.6, make: () => loop(1.6, (d, n) => {
    for (let k = 0; k < 26; k++) {
      const push = 0.5 + 0.5 * Math.sin((k / 26) * Math.PI * 4);
      const start = Math.round(((k + 0.22 * Math.sin((k / 26) * Math.PI * 4)) / 26) * n + n) % n;
      const f = ((2300 + (k % 3) * 260) * Math.PI * 2) / RATE;
      for (let i = 0; i < 420; i++) d[(start + i) % n] += (Math.sin(i * f) * 0.5 + (Math.random() * 2 - 1) * 0.5) * Math.exp(-i / 70) * (0.12 + push * 0.3);
    }
  }) },
  // A long bridge: both axles, over one seam after another
  seams: { vol: 0.25, make: () => loop(2.4, (d, n) => {
    for (const at of [0.1, 0.24, 1.3, 1.44]) {
      const start = Math.round(at * RATE);
      for (let i = 0; i < 0.11 * RATE; i++) {
        const t = (i / RATE) * Math.PI * 2;
        d[(start + i) % n] += (Math.sin(t * 118) * 0.6 + Math.sin(t * 330) * 0.35 + (Math.random() * 2 - 1) * 0.3) * Math.exp(-i / 900) * Math.min(1, i / 40) * 0.6;
      }
    }
  }) },
  // Somebody talking on TV in the next room, and a tune under it. No words, only their ups and downs
  tv: { vol: 0.11, make: () => loop(4.8, (d, n) => {
    wash(d, 0.3, 0.12);
    const note = (at: number, len: number, f: number, v: number, talk: boolean) => {
      const start = Math.round(at * RATE);
      const size = Math.round(len * RATE);
      for (let i = 0; i < size; i++) {
        const t = (i / RATE) * Math.PI * 2;
        const shape = Math.sin((i / size) * Math.PI);
        const bend = f * (1 + (talk ? 0.12 * Math.sin((i / size) * Math.PI) : 0));
        d[(start + i) % n] += (Math.sin(t * bend) * 0.5 + Math.sin(t * bend * 3) * (talk ? 0.45 : 0.1) + Math.sin(t * bend * 5) * (talk ? 0.2 : 0)) * shape * v;
      }
    };
    for (const [k, f] of [190, 215, 180, 170, 0, 205, 240, 200, 165, 0, 185, 225, 210, 175, 160, 0].entries()) if (f) note(k * 0.3 + 0.03, 0.22, f, 0.6, true);
    for (const [k, f] of [523, 659, 784, 659, 587, 698, 880, 698].entries()) note(k * 0.6, 0.5, f, 0.16, false);
  }) },
  // Power boxes, out in the cold: one low note that wobbles a little
  hum: { vol: 0.09, make: () => loop(4, (d) => {
    for (let i = 0; i < d.length; i++) {
      const t = (i / RATE) * Math.PI * 2;
      d[i] = (Math.sin(t * 60) * 0.5 + Math.sin(t * 120) * 0.6 + Math.sin(t * 180) * 0.22 + Math.sin(t * 360) * 0.08) * (0.85 + 0.15 * Math.sin(t * 0.75));
    }
  }) },
  // A small fan, two feet away: air, and a blade that ticks a little
  fan: { vol: 0.12, make: () => loop(2, (d) => {
    wash(d, 0.16, 0.5);
    for (let i = 0; i < d.length; i++) {
      const t = (i / RATE) * Math.PI * 2;
      d[i] = d[i] * (0.8 + 0.2 * Math.sin(t * 11)) + Math.sin(t * 330) * 0.03 * (1 + Math.sin(t * 11));
    }
  }) },
  // A summer night, as if nothing had happened
  crickets: { vol: 0.1, make: () => loop(4, (d, n) => {
    for (const [f, every, off, v] of [[4180, 0.8, 0, 0.5], [4620, 1, 0.37, 0.3], [3890, 4 / 3, 0.7, 0.35]])
      for (let c = 0; c < 4 / every - 0.01; c++)
        for (let pulse = 0; pulse < 3; pulse++) {
          const start = Math.round((off + c * every + pulse * 0.052) * RATE);
          const len = Math.round(0.036 * RATE);
          for (let i = 0; i < len; i++) d[(start + i) % n] += Math.sin((i / RATE) * Math.PI * 2 * f) * Math.sin((i / len) * Math.PI) ** 2 * v;
        }
  }) },
  // Two bursts and a pause, as the rings over the radio come
  radio: { vol: 0.22, make: () => loop(3.2, (d, n) => {
    wash(d, 0.4, 0.2);
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      const on = Math.max(0, Math.sin(Math.min(t / 0.5, 1) * Math.PI), t > 0.8 ? Math.sin(Math.min((t - 0.8) / 0.5, 1) * Math.PI) : 0);
      d[i] = (d[i] + Math.sin(t * 6900 + Math.sin(t * 9) * 40) * 0.05) * on * (0.6 + 0.4 * Math.sin(t * 150));
    }
    rings(d, n, 14, [1500, 4000], [8, 25], 0.25);
  }) },
  // Cumin behind his crates: three small whines that shake as he does, and a pause
  whimper: { vol: 0.13, make: () => loop(4.4, (d) => {
    for (const [at, len, f] of [[0.1, 0.5, 700], [0.8, 0.35, 780], [1.35, 0.75, 640]]) {
      let p = 0;
      for (let i = 0; i < len * RATE; i++) {
        const t = i / RATE;
        const k = t / len;
        p += ((f * (1 + 0.28 * Math.sin(k * Math.PI)) * (1 - k * 0.18) + Math.sin(t * 70) * 9) * Math.PI * 2) / RATE;
        d[Math.round(at * RATE) + i] = (Math.sin(p) + Math.sin(p * 2) * 0.45 + Math.sin(p * 3) * 0.2) * 0.4 * Math.sin(k * Math.PI) ** 0.7 * (0.68 + 0.32 * Math.sin(t * 70));
      }
    }
  }) },
};
export type Loop = keyof typeof LOOPS;

// ---- The way out ----
/** Everything goes through here: a little echo, so sounds share a place, and a limit, so a lot at once can't distort. Returns where to play. */
export function desk(ctx: BaseAudioContext, dest: AudioNode = ctx.destination) {
  const into = ctx.createGain();
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -9;
  limit.knee.value = 6;
  limit.ratio.value = 14;
  limit.attack.value = 0.002;
  limit.release.value = 0.15;
  const out = ctx.createGain();
  out.gain.value = 0.95;
  const n = Math.round(ctx.sampleRate * 0.45);
  const place = ctx.createBuffer(2, n, ctx.sampleRate);
  for (const c of [0, 1]) {
    const d = place.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4;
  }
  const echo = ctx.createConvolver();
  echo.buffer = place;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  into.connect(limit);
  into.connect(echo).connect(wet).connect(limit);
  limit.connect(out).connect(dest);
  return into;
}
