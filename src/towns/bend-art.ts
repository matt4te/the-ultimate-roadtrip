// How Bend looks: high desert, with snowy mountains behind it, sagebrush, a slow river, and more sky than anywhere so far. In the style of src/art.ts.
import { box, DAY, dot, line, NIGHT, oval, paintThing, poly, shape, type Ctx, type Palette } from '../art.ts';
import type { Camp, Thing } from '../rules/camp.ts';
import { dice } from '../rules/dice.ts';

const DESERT_DAY: Palette = {
  ...DAY, sky: ['#5f9fb0', '#8abdbb', '#b8d4c0', '#e6ddb4', '#f7e2b0'], orb: '#f0a04f', halo: 'rgba(250,215,140,.45)', far: '#7f9fae', mid: '#a9a57c', near: '#7d8a66', road: '#54495a',
  floor: '#dcc391', floor2: '#d4b985', edge: '#8d8460', shade: 'rgba(84,62,56,.28)', leaf: '#5d7f62', leaf2: '#93a57f', trunk: '#b5653f', rock: '#6f5f68', rock2: '#8d7b80', teal: '#3b8793',
};
const DESERT_NIGHT: Palette = {
  ...NIGHT, sky: ['#0b1030', '#111a40', '#1a2752', '#293a66', '#43547d'], orb: '#f6ecca', halo: 'rgba(243,235,200,.18)', far: '#35456f', mid: '#2a3659', near: '#1f2a49', road: '#1d1f3b',
  floor: '#6a688c', floor2: '#616082', edge: '#262c4e', shade: 'rgba(12,12,40,.42)', leaf: '#2d4b61', leaf2: '#567085', trunk: '#6a4356', rock: '#45425f', rock2: '#615e80', teal: '#234f70',
};
export const desertPalette = (night: boolean) => (night ? DESERT_NIGHT : DESERT_DAY);
const isDark = (p: Palette) => p === DESERT_NIGHT;

/** A whole sky of them, with the Milky Way across it. `size`: 1 is for units of a 50 tile. */
export function paintStars(g: Ctx, w: number, h: number, size = 1) {
  const d = dice(11, 'desert stars');
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  const band = (u: number) => [u * w * 1.1 - w * 0.05, h * (0.95 - u * 0.9)] as const;
  for (let i = 0; i < 40; i++) {
    const [x, y] = band(i / 39);
    const r = h * (0.16 + d.next() * 0.12);
    const c = g.createRadialGradient(x, y, 0, x, y, r);
    c.addColorStop(0, 'rgba(206,198,246,.1)');
    c.addColorStop(1, 'rgba(206,198,246,0)');
    g.fillStyle = c;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 420; i++) {
    const [x, y] = band(d.next());
    dot(g, `rgba(255,250,235,${0.25 + d.next() * 0.5})`, x, y + (d.next() + d.next() - 1) * h * 0.24, size * (0.3 + d.next() * 0.4));
  }
  for (let i = 0; i < 340; i++) dot(g, `rgba(255,255,255,${0.4 + d.next() * 0.6})`, d.next() * w, d.next() * h, size * (0.4 + d.next() * 0.75));
  // A few big ones, with points on them
  for (let i = 0; i < 16; i++) {
    const [x, y, r] = [d.next() * w, d.next() * h * 0.85, size * (2.4 + d.next() * 1.6)];
    poly(g, '#fff6dc', x, y - r, x + r * 0.22, y - r * 0.22, x + r, y, x + r * 0.22, y + r * 0.22, x, y + r, x - r * 0.22, y + r * 0.22, x - r, y, x - r * 0.22, y - r * 0.22);
  }
  g.restore();
}

/** A snowy peak standing on `foot`. `wide`: from its middle to its edge. */
export function peak(g: Ctx, p: Palette, x: number, foot: number, wide: number, tall: number) {
  const top = foot - tall;
  poly(g, p.far, x - wide, foot, x - wide * 0.42, foot - tall * 0.52, x - wide * 0.07, top, x + wide * 0.08, top + tall * 0.02, x + wide * 0.45, foot - tall * 0.48, x + wide, foot);
  poly(g, isDark(p) ? '#aebbd6' : '#fff6e2', x - wide * 0.36, foot - tall * 0.6, x - wide * 0.07, top, x + wide * 0.08, top + tall * 0.02, x + wide * 0.37, foot - tall * 0.57, x + wide * 0.22, foot - tall * 0.5, x + wide * 0.11, foot - tall * 0.64, x - wide * 0.02, foot - tall * 0.42, x - wide * 0.14, foot - tall * 0.62, x - wide * 0.25, foot - tall * 0.48);
}

/** Sagebrush, standing on y. */
export function sage(g: Ctx, p: Palette, x: number, y: number, s: number) {
  for (const [dx, dy, r] of [[-9, -5, 6], [8, -5, 6.5], [0, -9, 7.5], [-2, -3, 6]]) dot(g, p.leaf2, x + dx * s, y + dy * s, r * s);
  line(g, p.leaf, 1.5 * s, () => { for (const [dx, dy] of [[-10, -10], [-4, -15], [3, -16], [10, -10]]) { g.moveTo(x, y); g.quadraticCurveTo(x + dx * 0.3 * s, y + dy * 0.7 * s, x + dx * s, y + dy * s); } });
}

/** A ponderosa: a tall orange trunk, and its branches in tufts. */
export function ponderosa(g: Ctx, p: Palette, x: number, y: number, h: number) {
  poly(g, p.trunk, x - h * 0.045, y, x - h * 0.018, y - h * 0.9, x + h * 0.018, y - h * 0.9, x + h * 0.045, y);
  for (const [dx, dy, a] of [[-0.13, 0.42, 0.15], [0.13, 0.5, 0.15], [-0.12, 0.62, 0.15], [0.1, 0.71, 0.14], [-0.06, 0.8, 0.13], [0.02, 0.92, 0.11]]) {
    oval(g, p.leaf, x + dx * h, y - dy * h, a * h, a * h * 0.5);
    oval(g, isDark(p) ? '#3b5d72' : '#7b9a70', x + (dx - 0.02) * h, y - (dy + 0.025) * h, a * h * 0.66, a * h * 0.24);
  }
}

const TUBES = { day: ['#efb83f', '#d9573f', '#4a9a94', '#e58f8a', '#4b4350'], night: ['#b98f4a', '#9a4a58', '#3a7484', '#a26c86', '#252440'] };
/** An inner tube lying on the ground, `r` from its middle to its edge. `front`: only the near half, to go over whoever is in it. */
export function paintTube(g: Ctx, night: boolean, x: number, y: number, r: number, color: number, front = false) {
  const c = TUBES[night ? 'night' : 'day'][color];
  g.save();
  g.translate(x, y);
  g.scale(r / 26, r / 26);
  if (!front) oval(g, 'rgba(50,35,45,.28)', 2, 4, 27, 13);
  if (front) {
    g.beginPath();
    g.rect(-30, 0, 60, 30);
    g.clip();
  }
  g.beginPath();
  g.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
  g.ellipse(0, -1, 13.5, 5.4, 0, 0, Math.PI * 2, true);
  g.fillStyle = c;
  g.fill('evenodd');
  if (!front) {
    g.beginPath(); // the far side of the hole, seen from the inside
    g.ellipse(0, -1, 13.5, 5.4, 0, Math.PI, 0);
    g.quadraticCurveTo(0, -3, -13.5, -1);
    g.fillStyle = 'rgba(40,25,50,.35)';
    g.fill();
  }
  line(g, 'rgba(255,255,255,.42)', 2, () => { g.moveTo(-21.5, -2.4); g.ellipse(0, 0, 21.8, 9.8, 0, Math.PI * 1.08, Math.PI * 1.42); });
  line(g, 'rgba(40,25,50,.24)', 1.6, () => g.ellipse(0, 1, 23, 10.6, 0, 0.25, Math.PI - 0.25));
  g.save(); // a patch
  g.translate(12, 7.6);
  g.rotate(-0.35);
  box(g, 'rgba(255,246,220,.75)', -4, -2, 8, 4.4, 1.4);
  g.restore();
  g.restore();
}

/** One flip-flop, around (0, 0), about 20 long. */
export function paintFlipFlop(g: Ctx) {
  oval(g, 'rgba(255,255,255,.35)', 0, 2.5, 13, 3.4);
  shape(g, '#d9573f', () => { g.moveTo(-10, 0); g.bezierCurveTo(-11, -5, -3, -4.4, 2, -5); g.bezierCurveTo(9, -6, 12, 0, 8, 2.6); g.bezierCurveTo(3, 5, -9, 5, -10, 0); });
  line(g, '#fff6dc', 1.8, () => { g.moveTo(-2, -4); g.quadraticCurveTo(1, -5, 6, -1.4); g.quadraticCurveTo(1, 1, -2, 3.2); });
}

// ---- The camp ----
/** Across the river: junipers and sage, the hills, and all the mountains in a row. */
export function paintRiverView(g: Ctx, w: number, h: number, p: Palette, night: boolean, clear: number) {
  const shore = h - 58; // the far bank
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (shore * i) / 5, w, h);
  });
  if (night) paintStars(g, w, shore);
  const [ox, oy] = [w * 0.82, shore - 52];
  if (!night) dot(g, p.halo, ox, oy, 42), dot(g, p.orb, ox, oy, 27); // no moon: the night is all stars
  const s = Math.min(1.25, Math.max(0.6, (shore - clear) / 88));
  // The Three Sisters, and Bachelor off by itself
  peak(g, p, w * 0.66, shore - 6, 62 * s, 44 * s);
  peak(g, p, w * 0.13, shore - 6, 62 * s, 64 * s);
  peak(g, p, w * 0.29, shore - 6, 56 * s, 70 * s);
  peak(g, p, w * 0.46, shore - 6, 66 * s, 78 * s);
  poly(g, p.mid, 0, shore + 4, 0, shore - 16, w * 0.2, shore - 21, w * 0.45, shore - 12, w * 0.72, shore - 19, w, shore - 11, w, shore + 4);
  poly(g, p.near, 0, shore + 6, 0, shore - 5, w * 0.3, shore - 8, w * 0.6, shore - 4, w, shore - 8, w, shore + 6);
  const d = dice(4, 'far bank');
  for (let x = 6; x < w; x += 15 + d.next() * 20) sage(g, p, x, shore + 2, 0.4 + d.next() * 0.25);
  for (const [x, tall] of [[0.04, 58], [0.09, 44], [0.57, 40], [0.93, 62], [0.985, 48]]) ponderosa(g, p, x * w, shore + 2, tall);
  // The river: green and slow, and light on it
  box(g, p.teal, 0, shore + 2, w, h - shore);
  box(g, night ? '#1b3f60' : '#2f7484', 0, shore + 2, w, 5);
  const e = dice(9, 'river');
  for (let i = 0; i < 30; i++) {
    const y = shore + 11 + e.next() * 42;
    g.save();
    g.globalAlpha = 0.18 + e.next() * 0.3;
    box(g, night ? '#cfd8f0' : '#fbeec4', e.next() * w - 14, y, 12 + e.next() * 32, 1.5, 0.75);
    g.restore();
  }
  if (night) for (let i = 0; i < 46; i++) dot(g, `rgba(255,250,235,${0.3 + e.next() * 0.5})`, e.next() * w, shore + 10 + e.next() * 44, 0.5 + e.next() * 0.6); // the same stars, in the water
  else for (let i = 0; i < 6; i++) box(g, 'rgba(251,227,160,.7)', ox - 10 - ((i * 7) % 12), shore + 9 + i * 7.4, 18 + ((i * 5) % 14), 2, 1);
  for (const [x, y, r] of [[0.24, 26, 7], [0.27, 28, 4.5], [0.7, 18, 5]]) { oval(g, 'rgba(255,255,255,.3)', x * w, shore + y + 2.4, r * 1.7, 2.4); shape(g, p.rock, () => g.ellipse(x * w, shore + y + 2, r, r * 0.8, 0, Math.PI, 0)); }
}

/** Sand and dry grass, with inner tubes along the bank, and the track of a car that stopped where it liked. */
export function paintBank(g: Ctx, c: Camp, p: Palette, seed: number) {
  const night = isDark(p);
  const [w, h] = [c.w * 50, c.h * 50];
  // Wet sand, where the river comes up to
  shape(g, night ? '#4f5277' : '#b99b6c', () => { g.moveTo(0, 24); g.lineTo(w, 24); g.lineTo(w, 40); for (let x = w; x > 0; x -= 50) g.quadraticCurveTo(x - 25, x % 100 ? 45 : 35, x - 50, 40); });
  const car = c.cells.indexOf('car');
  if (car >= 0) {
    const [x, y] = [(car % c.w) * 50 + 50, Math.floor(car / c.w) * 50 + 40];
    g.save();
    g.globalAlpha = 0.2;
    for (const dy of [-9, 1]) line(g, p.ink, 3.4, () => { g.moveTo(0, y + dy + 5); g.quadraticCurveTo(x * 0.5, y + dy + 7, x, y + dy); });
    g.restore();
  }
  const d = dice(seed, 'desert floor');
  for (let i = 0; i < 34; i++) {
    const [x, y] = [56 + d.next() * (w - 112), 74 + d.next() * (h - 136)];
    if (i % 4 === 0) oval(g, i % 8 ? p.rock2 : p.rock, x, y, 2.4 + d.next() * 2, 1.7, d.next());
    else line(g, i % 3 ? p.leaf2 : night ? '#8a86a4' : '#b99a5a', 1.5, () => { g.moveTo(x - 4, y - 6); g.lineTo(x, y); g.lineTo(x + 1, y - 8); g.moveTo(x, y); g.lineTo(x + 5, y - 5); });
  }
  // The tubes: some way apart, and never two alike side by side
  for (let i = 0; i < 4; i++) paintTube(g, night, 70 + i * 104 + d.next() * 34, 47 + d.next() * 5, 17 + d.next() * 4, (i + 1) % 5);
}

/** How many different trees there are: two pines, and a juniper. */
export const PINES = 3;
export function paintBankThing(g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number, kind: number) {
  if (thing === 'water') return; // the river is in the view, and the bank on the floor
  if (thing === 'tree') {
    if (kind === 2) {
      // A juniper: low, thick and a bit twisted
      oval(g, p.shade, 4, 19, 20, 6);
      line(g, p.trunk, 6, () => { g.moveTo(-1, 18); g.quadraticCurveTo(-6, 9, 1, 1); });
      for (const [x, y, r] of [[-11, 2, 11], [11, 1, 11.5], [0, -10, 13], [-4, -1, 11], [5, -19, 7.5]]) dot(g, p.leaf, x, y, r);
      for (const [x, y, r] of [[-13, -2, 5.5], [6, -4, 5.5], [-3, -14, 6.5], [5, -21, 3.6]]) dot(g, night ? '#3b5d72' : '#7b9a70', x, y, r);
      for (const [x, y] of [[-8, 5], [13, 4], [2, -7], [9, -12], [-9, -9]]) dot(g, night ? '#8fa0c8' : '#5f7fa6', x, y, 1.7);
      return;
    }
    oval(g, p.shade, 4, 19, 17, 5.5);
    ponderosa(g, p, kind ? -2 : 2, 20, kind ? 54 : 59);
  } else if (thing === 'rock') {
    // Black lava rock, with sagebrush holding on to it
    oval(g, p.shade, 4, 16, 21, 6);
    poly(g, p.rock, -19, 16, -16, 1, -5, -9, 9, -5, 17, 6, 19, 16);
    poly(g, p.rock2, -16, 1, -5, -9, 9, -5, 2, 1, -9, 5);
    for (const [x, y] of [[-8, 9], [3, 7], [10, 11]]) oval(g, 'rgba(30,20,40,.35)', x, y, 2, 1.4);
    sage(g, p, 11, 18, 0.72);
  } else if (thing === 'stump') {
    // Inner tubes, stacked, for whoever was going to come back for them
    paintTube(g, night, 0, 11, 21, 4);
    paintTube(g, night, 1, 3, 20, 2);
    paintTube(g, night, -1, -5, 19, 3);
  } else paintThing(g, thing, p, night, bike);
}

/** What Cumin sleeps in, on his own tile: under him, and then the near side of it over him. */
export const paintTubeBed = (g: Ctx, night: boolean, front: boolean) => paintTube(g, night, 0, 12, 26, 0, front);
