// One plucked guitar string, worked out in code (Karplus-Strong): a burst of noise goes round and round a delay as long as the note's wave, and loses a little of its top each time.
// Pure numbers, no browser code, so it can be rendered and measured in Node too. src/music.ts plays it.

/** Enough for a warm guitar, and half the work and memory of 44100. */
export const RATE = 22050;

/** `ring`: seconds a low string takes to die away. `bright`: 0 to 1. `pick`: where along the string you pluck, 0.5 is the middle. `body`: what the wood brings out, as [Hz, dB, narrowness]. `click`: the finger leaving the string. */
export type Guitar = { ring: number; bright: number; pick: number; body: [number, number, number][]; click: number };

/** Steel strings on a big old acoustic, played with the thumb and fingers. Matt picked it over nylon and an old electric. */
export const STEEL: Guitar = { ring: 5, bright: 0.6, pick: 0.19, body: [[108, 4, 2.5], [215, 4, 2.5], [430, 2.5, 1.5], [1700, -3, 0.8], [3200, 2, 1]], click: 0.12 };

/** The same guitar with a glass bottleneck on the string, which keeps it ringing. */
export const GLASS: Guitar = { ...STEEL, ring: 8, click: 0.06 };

/** A bell or dip in the tone, in place. */
function peak(d: Float32Array, f: number, db: number, q: number) {
  const a = 10 ** (db / 40);
  const w = (2 * Math.PI * f) / RATE;
  const alpha = Math.sin(w) / (2 * q);
  const n = 1 + alpha / a;
  const [b0, b1, b2, a2] = [(1 + alpha * a) / n, (-2 * Math.cos(w)) / n, (1 - alpha * a) / n, (1 - alpha / a) / n];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < d.length; i++) {
    const x = d[i];
    const y = b0 * x + b1 * x1 + b2 * x2 - b1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    d[i] = y;
  }
}

/** Adds one string to `out`. */
function string(out: Float32Array, f: number, { ring, bright, pick }: Guitar, vol: number) {
  const damp = 0.5 * (1 - bright) ** 1.6; // how much each trip round smooths it
  const keep = 10 ** (-3 / (f * ring * (110 / f) ** 0.45)); // high strings die sooner
  const w = (2 * Math.PI * f) / RATE;
  const late = Math.atan2(damp * Math.sin(w), 1 - damp + damp * Math.cos(w)) / w; // the smoothing takes time too, which would put it out of tune
  const whole = RATE / f - late;
  const n = Math.floor(whole - 0.3);
  const c = (1 - (whole - n)) / (1 + (whole - n)); // an all-pass for the part of a sample that's left
  // The pluck: a push and some noise, softened by the finger
  const line = new Float32Array(n);
  const soft = 0.12 + bright * 0.6;
  let s = 0;
  let sum = 0;
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
    s += ((Math.random() * 2 - 1) * 0.55 + (i < n * pick ? 0.8 : (-0.8 * pick) / (1 - pick)) - s) * soft;
    line[i] = s;
  }
  // Plucked at one point, the string can't sound the overtones that stand still there
  const at = Math.max(1, Math.round(n * pick));
  const burst = line.map((v, i) => v - 0.85 * line[(i - at + n) % n]);
  for (const v of burst) sum += v;
  let loud = 0;
  for (let i = 0; i < n; i++) loud += (line[i] = burst[i] - sum / n) ** 2;
  const level = vol / Math.sqrt(loud / n);
  let [i, before, x1, y1] = [0, 0, 0, 0];
  for (let t = 0; t < out.length; t++) {
    const v = line[i];
    out[t] += v * level;
    const x = ((1 - damp) * v + damp * before) * keep;
    before = v;
    y1 = c * x + x1 - c * y1;
    x1 = x;
    line[i] = y1;
    if (++i === n) i = 0;
  }
}

/** A whole note. It's never the same twice, so keep a few of each. */
export function pluck(f: number, g: Guitar) {
  const d = new Float32Array(Math.round(RATE * Math.min(4.5, g.ring * (110 / f) ** 0.45 * 0.9)));
  // A real string swings two ways at once, a hair apart, and one dies sooner
  string(d, f, g, 0.13);
  string(d, f * 1.0007, { ...g, ring: g.ring * 0.4 }, 0.09);
  for (let i = 0; i < 260; i++) d[i] += (Math.random() * 2 - 1) * g.click * 0.3 * (1 - i / 260) ** 3; // the finger leaving the string
  for (const [hz, db, q] of g.body) peak(d, hz, db, q);
  for (let i = 0; i < 24; i++) d[i] *= i / 24;
  const tail = Math.min(4000, d.length);
  for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail;
  return d;
}
