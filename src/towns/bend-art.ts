// How Bend looks: high desert, with snowy mountains behind it, sagebrush, a slow river, and more sky than anywhere so far. In the style of src/art.ts.
import { box, DAY, dot, line, NIGHT, oval, paintThing, poly, shape, type Ctx, type Palette } from '../art.ts';
import type { Camp, Thing } from '../rules/camp.ts';
import { dice } from '../rules/dice.ts';
import { GONE, OUT } from '../rules/roundabout.ts';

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

/** A video tape in its box, on the ground around (0, 14), with a fire on the cover and a sticker that says it's late. */
export function paintTape(g: Ctx, night: boolean) {
  oval(g, 'rgba(40,25,50,.28)', 2, 21, 19, 4.5);
  g.save();
  g.translate(0, 9);
  g.rotate(-0.1);
  box(g, '#1f1a2b', -12, -18, 27, 31, 2);
  box(g, '#3a3047', -15, -18, 25, 31, 2);
  box(g, '#7d2f2f', -12.5, -15, 20, 19, 1);
  // The fireplace
  box(g, '#2f2635', -9, -9, 13, 13, 1);
  poly(g, '#f08a3c', -7, 4, -6, -3, -4, -1, -2, -8, 0.5, -2, 2, -4, 2.5, 4);
  poly(g, '#ffd873', -4.5, 4, -2, -3, 0.5, 4);
  box(g, '#f8e3b8', -12.5, 6, 20, 4, 0.5);
  g.translate(8, -15);
  g.rotate(0.2);
  box(g, night ? '#e8c35a' : '#ffd23c', -9, -5, 18, 10, 1.5);
  words(g, 'LATE', 0, 0.5, 7, '#a8301f');
  g.restore();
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

// ---- The street ----
type Paint = (g: Ctx, p: Palette, night: boolean) => void;
const LIT = '#ffcf73';
const INK = '#2f2635';
function words(g: Ctx, text: string, x: number, y: number, size: number, color: string) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}

/** Somebody has stuck one of these on everything. `dx`, `dy`: which way it looks, from -1 to 1. At night it shines. */
export function googly(g: Ctx, night: boolean, x: number, y: number, r: number, dx = 0, dy = 0.6) {
  if (night) {
    const c = g.createRadialGradient(x, y, r, x, y, r * 2);
    c.addColorStop(0, 'rgba(255,246,214,.5)');
    c.addColorStop(1, 'rgba(255,246,214,0)');
    g.fillStyle = c;
    g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  }
  dot(g, night ? '#5b5a7c' : '#4b4350', x, y, r * 1.14);
  dot(g, night ? '#fffbe9' : '#ffffff', x, y, r);
  dot(g, INK, x + dx * r * 0.4, y + dy * r * 0.4, r * 0.55);
}

/** Every mountain at the end of the street, and nothing in the way of them. */
export function paintPeaks(g: Ctx, w: number, h: number, road: number, p: Palette, night: boolean) {
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (road * 0.94 * i) / 5, w, h);
  });
  if (night) paintStars(g, w, road, w / 400);
  else {
    dot(g, p.halo, w * 0.86, road - 0.2 * w, w * 0.1);
    dot(g, p.orb, w * 0.86, road - 0.2 * w, w * 0.062);
  }
  for (const [x, wide, tall] of [[0.76, 0.17, 0.12], [0.1, 0.17, 0.17], [0.28, 0.15, 0.19], [0.47, 0.18, 0.215]]) peak(g, p, x * w, road, wide * w, tall * w);
  const m = (c: string, ...pts: number[]) => poly(g, c, 0, road + 2, ...pts.map((v, i) => (i % 2 ? road - v * w : v * w)), w, road + 2);
  m(p.mid, 0, 0.055, 0.2, 0.04, 0.42, 0.058, 0.66, 0.036, 0.86, 0.056, 1, 0.045);
  m(p.near, 0, 0.022, 0.25, 0.03, 0.5, 0.014, 0.75, 0.028, 1, 0.02);
}

/** Pale sidewalks as wide as the road, sagebrush, and a pine here and there. The rest is room. */
export function paintWideStreet(g: Ctx, p: Palette, w: number, at: (part: number) => number, span: number) {
  const night = isDark(p);
  const half = (part: number) => 26 + (170 * (at(part) - at(0.27))) / (at(1.0) - at(0.27));
  const walk = night ? '#7f7da2' : '#f0dfb4';
  const curb = night ? '#514f74' : '#c7a873';
  for (const s of [-1, 1]) {
    poly(g, curb, w / 2 + s * half(0.27), at(0.27), w / 2 + s * half(1), at(1), w / 2 + s * (half(1) + 0.105 * w), at(1), w / 2 + s * (half(0.27) + 0.024 * w), at(0.27));
    poly(g, walk, w / 2 + s * (half(0.27) + 1), at(0.27), w / 2 + s * (half(1) + 7), at(1), w / 2 + s * (half(1) + 0.098 * w), at(1), w / 2 + s * (half(0.27) + 0.022 * w), at(0.27));
    // The joints between its slabs
    for (let part = 0.3; part < 1; part *= 1.085) line(g, curb, 1.2 + part * 1.4, () => { g.moveTo(w / 2 + s * half(part), at(part)); g.lineTo(w / 2 + s * (half(part) + (0.022 + ((part - 0.27) / 0.73) * 0.076) * w), at(part)); });
  }
  const u = (span * 0.62) / 1000;
  const d = dice(8, 'dry grass');
  for (let i = 0; i < 90; i++) {
    const [x, part] = [d.next() * w, 0.29 + d.next() * 0.7];
    if (Math.abs(x - w / 2) < half(part) + 0.11 * w) continue;
    const tall = (0.003 + part * 0.009) * w;
    line(g, i % 3 ? p.leaf2 : night ? '#8a86a4' : '#b99a5a', 2.6, () => { g.moveTo(x - tall * 0.5, at(part) - tall); g.lineTo(x, at(part)); g.lineTo(x + tall * 0.5, at(part) - tall * 1.1); });
  }
  for (const [x, y, tall] of [[0.03, 0.325, 105], [0.1, 0.315, 80], [0.24, 0.312, 66], [0.77, 0.312, 70], [0.9, 0.318, 88], [0.97, 0.33, 112], [0.015, 0.585, 210], [0.985, 0.6, 220], [0.02, 0.83, 230]] as const) {
    oval(g, p.shade, x * w + tall * 0.1 * u * 2, at(y), tall * 0.3 * u * 2, tall * 0.06 * u * 2);
    ponderosa(g, p, x * w, at(y), tall * u * 1.9);
  }
  for (const [x, y] of [[0.33, 0.33], [0.4, 0.345], [0.62, 0.335], [0.7, 0.34], [0.04, 0.375], [0.95, 0.38], [0.22, 0.575], [0.09, 0.595], [0.8, 0.575], [0.92, 0.6], [0.05, 0.8], [0.25, 0.815], [0.76, 0.81], [0.95, 0.805], [0.3, 0.98], [0.72, 0.985]]) sage(g, p, x * w, at(y), (0.9 + y * 3) * u * 1.25);
}

// ---- The sculptures. Each is on (0, 0), up to 64 wide. `up`: its eyes are rolling ----
const STEEL = { day: ['#a9583a', '#8a4530', '#8d7b80', '#b3a09b'], night: ['#6d4058', '#573349', '#4d4b6c', '#6a6789'] };
const plinth = (g: Ctx, night: boolean, wide: number) => {
  oval(g, 'rgba(50,35,45,.28)', 3, 0, wide / 2 + 5, 4);
  box(g, STEEL[night ? 'night' : 'day'][2], -wide / 2, -8, wide, 8, 2);
  box(g, STEEL[night ? 'night' : 'day'][3], -wide / 2, -8, wide, 3, 1.5);
};
/** It looks startled. */
export function paintSteelDeer(g: Ctx, night: boolean, up = false) {
  const [rust, dark] = STEEL[night ? 'night' : 'day'];
  plinth(g, night, 46);
  for (const [x, c] of [[-13, dark], [9, dark], [-18, rust], [4, rust]] as const) poly(g, c, x, -26, x + 6, -26, x + 4.5, -8, x + 1.5, -8);
  oval(g, rust, -4, -29, 18, 9);
  poly(g, rust, -22, -33, -27, -39, -17, -36);
  poly(g, rust, 4, -30, 10, -52, 20, -50, 13, -25);
  line(g, dark, 2.4, () => { for (const s of [-1, 1]) { const x = 15 + s * 3; g.moveTo(x, -58); g.quadraticCurveTo(x + s * 8, -64, x + s * 7, -74); g.moveTo(x + s * 5.5, -64); g.lineTo(x + s * 11, -70); g.moveTo(x + s * 2.6, -61); g.lineTo(x + s * 1, -70); } });
  for (const s of [-1, 1]) oval(g, dark, 15 + s * 12, -56, 5.5, 2.6, s * -0.4);
  box(g, rust, 7, -61, 17, 20, 7);
  oval(g, dark, 15.5, -43, 5.6, 3.8);
  googly(g, night, 10, -53, 5.4, up ? -0.9 : 0.5, up ? -0.5 : 0.7);
  googly(g, night, 21, -53, 5.4, up ? 0.9 : -0.7, up ? 0.6 : 0.5);
}
/** It used to be art. */
export function paintSteelBall(g: Ctx, night: boolean, up = false) {
  const [, , grey, pale] = STEEL[night ? 'night' : 'day'];
  plinth(g, night, 30);
  const blue = night ? '#3f5f8f' : '#6f9fb4';
  dot(g, blue, 0, -34, 27);
  oval(g, night ? '#5a7bab' : '#9cc3cc', -9, -45, 11, 7, -0.6);
  line(g, grey, 2.6, () => { g.ellipse(0, -34, 27, 9, 0, 0.1, Math.PI - 0.1); g.moveTo(0, -61); g.ellipse(0, -34, 11, 27, 0, -Math.PI / 2, Math.PI / 2); });
  line(g, pale, 1.6, () => g.arc(0, -34, 26.4, Math.PI * 1.1, Math.PI * 1.7));
  googly(g, night, -10, -40, 9.5, up ? 0.9 : -0.3, up ? 0.2 : 0.8);
  googly(g, night, 11, -40, 9.5, up ? -0.9 : 0.4, up ? -0.6 : 0.8);
}
/** Halfway up a waterfall that isn't there. */
export function paintSteelSalmon(g: Ctx, night: boolean, up = false) {
  const [rust, dark, grey] = STEEL[night ? 'night' : 'day'];
  plinth(g, night, 30);
  line(g, grey, 3, () => { g.moveTo(0, -8); g.lineTo(-3, -28); });
  const pink = night ? '#9a5a72' : '#df8069';
  poly(g, dark, -16, -22, -29, -10, -28, -28, -20, -31);
  shape(g, pink, () => { g.moveTo(-21, -25); g.bezierCurveTo(-24, -52, 2, -72, 24, -64); g.bezierCurveTo(26, -44, 4, -18, -21, -25); });
  shape(g, night ? '#c08a90' : '#f6d3b0', () => { g.moveTo(-19, -24); g.bezierCurveTo(-4, -26, 14, -42, 24, -62); g.bezierCurveTo(24, -42, 3, -18, -19, -24); });
  poly(g, rust, -12, -51, -14, -64, 1, -61);
  poly(g, rust, 4, -36, 13, -25, -2, -29);
  line(g, dark, 1.6, () => { g.moveTo(23, -60); g.quadraticCurveTo(17, -59, 14, -55); });
  googly(g, night, 9, -58, 6.8, up ? -0.9 : 0.6, up ? 0.2 : -0.6);
}
/** Nobody ever knew what this one was. */
export function paintSteelKnot(g: Ctx, night: boolean, up = false) {
  const [rust, dark] = STEEL[night ? 'night' : 'day'];
  plinth(g, night, 36);
  line(g, dark, 9, () => { g.moveTo(-12, -11); g.bezierCurveTo(-30, -44, 22, -40, 15, -66); });
  line(g, rust, 9, () => { g.moveTo(12, -11); g.bezierCurveTo(30, -44, -26, -40, -15, -66); });
  line(g, rust, 9, () => g.arc(0, -58, 17, Math.PI * 1.15, Math.PI * 1.85));
  googly(g, night, -15, -56, 7, up ? 0.8 : -0.6, up ? -0.7 : -0.3);
  googly(g, night, 15, -56, 8.5, up ? -0.4 : 0.7, up ? -0.9 : 0.5);
}

// ---- The places ----
/** The last video store. The tape on its roof has eyes, too. */
export const paintVideoStore: Paint = (g, p, night) => {
  const [wall, dark, trim] = night ? ['#4a4a80', '#3b3b6a', '#a9a6c6'] : ['#5f86a8', '#4d7192', '#fbf0d2'];
  oval(g, p.shade, 0, 0, 100, 8);
  box(g, wall, -92, -88, 184, 88, 2);
  box(g, dark, -92, -10, 184, 10);
  box(g, trim, -96, -94, 192, 9, 2);
  // The tape
  box(g, INK, -46, -150, 92, 55, 5);
  box(g, night ? '#3a3350' : '#4b4350', -42, -146, 84, 47, 3);
  box(g, trim, -34, -142, 68, 11, 2);
  words(g, 'PLEASE!', 0, -136, 8, '#a33d2c');
  box(g, night ? '#8c8ab0' : '#d8d2de', -31, -127, 62, 23, 4);
  googly(g, night, -17, -115.5, 9, 0.6, 0.6);
  googly(g, night, 17, -115.5, 9, -0.6, 0.6);
  // The sign
  box(g, p.red, -84, -84, 168, 21, 3);
  words(g, 'KINDLY REWIND', 0, -73, 16.5, p.cream);
  // The window: posters by day, and at night whatever is on
  const glass = night ? '#bfe6ff' : '#56606a';
  if (night) poly(g, 'rgba(191,230,255,.2)', -80, -16, -6, -16, 8, 8, -100, 8);
  box(g, trim, -84, -57, 80, 43, 2);
  box(g, glass, -80, -53, 72, 35, 1);
  if (night) for (const [x, y, r] of [[-64, -25, 7], [-44, -24, 7.5], [-25, -26, 6.5]]) { dot(g, '#27304a', x, y - 5, r); box(g, '#27304a', x - r - 2, y, r * 2 + 4, 8, 3); }
  else for (const [i, c] of [p.gold, p.red, p.teal].entries()) { box(g, c, -76 + i * 23, -49, 18, 27, 1); dot(g, '#fff6dc', -67 + i * 23, -39, 5); box(g, INK, -73 + i * 23, -29, 12, 2); }
  box(g, trim, 8, -57, 34, 57, 2);
  box(g, night ? glass : INK, 12, -53, 26, 53, 1);
  box(g, trim, 17, -43, 16, 9, 1);
  words(g, 'OPEN', 25, -38, 5.6, '#a33d2c');
  // The returns bin, with a queue of its own
  box(g, p.gold, 51, -44, 34, 44, 3);
  box(g, INK, 56, -37, 24, 5, 2);
  words(g, 'RETURNS', 68, -26, 6.4, INK);
  for (const [x, y, t] of [[52, 1, 0.1], [66, 3, -0.15], [80, 0, 0.3]]) { g.save(); g.translate(x, y); g.rotate(t); box(g, INK, -7, -8, 15, 8, 1); box(g, trim, -4, -6, 9, 3); g.restore(); }
};

/** It smells of bread, and something in the back is copper. */
export const paintBrewery: Paint = (g, p, night) => {
  const [brick, dark, trim] = night ? ['#65435c', '#51354c', '#a9a6c6'] : ['#b9654c', '#9c523f', '#fbf0d2'];
  const [tin, tin2] = night ? ['#6c6a92', '#565479'] : ['#c9c3c6', '#a8a0a8'];
  oval(g, p.shade, 0, 0, 100, 8);
  // Two tall tanks
  for (const x of [48, 72]) {
    box(g, tin, x, -128, 22, 126, 8);
    box(g, tin2, x + 14, -122, 6, 116, 3);
    for (const y of [-98, -62, -28]) box(g, tin2, x, y, 22, 2.4);
    poly(g, tin2, x, -124, x + 11, -138, x + 22, -124);
  }
  googly(g, night, 60, -110, 5.5, -0.5, 0.6);
  googly(g, night, 82, -110, 5.5, -0.7, 0.4);
  box(g, brick, -94, -98, 140, 98, 2);
  for (let y = -90; y < 0; y += 9) line(g, dark, 0.9, () => { g.moveTo(-94, y); g.lineTo(46, y); });
  box(g, dark, -80, -134, 15, 40, 1); // a chimney
  box(g, trim, -83, -138, 21, 6, 1);
  box(g, night ? '#2a2750' : '#6b5560', -98, -104, 148, 9, 2);
  box(g, p.gold, -76, -91, 104, 23, 3);
  words(g, 'BREWERY', -24, -79, 18.5, '#3a2838');
  // A round window, and copper behind it
  dot(g, trim, -66, -40, 18);
  dot(g, night ? '#1d1f3b' : '#56606a', -66, -40, 14.5);
  shape(g, night ? '#b9764f' : '#cf7f4a', () => { g.arc(-66, -34, 9.5, Math.PI, 0); g.lineTo(-57, -28); g.lineTo(-75, -28); });
  box(g, night ? '#b9764f' : '#cf7f4a', -68, -48, 4, 7, 1);
  // The door is open, and a little foam has got out
  box(g, trim, -34, -60, 50, 60, 2);
  box(g, night ? '#1d1f3b' : '#3a2838', -30, -56, 42, 56, 1);
  shape(g, p.trunk, () => { g.moveTo(12, -56); g.lineTo(23, -51); g.lineTo(23, 3); g.lineTo(12, 0); });
  dot(g, p.gold, 20, -25, 1.6);
  for (const [x, y, r] of [[-27, -1, 6], [-18, 1, 7.5], [-8, 0, 6], [0, 2, 5], [-22, -7, 5], [-13, -7, 4.5]]) dot(g, night ? '#b9bcd8' : '#ffffff', x, y, r);
  for (const [x, y] of [[-20, 1], [-10, -3], [-25, -5]]) dot(g, night ? '#8f93b8' : '#c9dbe4', x, y, 1.3);
  const barrel = (x: number, y: number) => { box(g, night ? '#6a4a58' : '#a8693f', x - 12, y - 25, 24, 25, 6); for (const dy of [-20, -7]) box(g, night ? '#3a3350' : '#5b4a5c', x - 12.5, y + dy, 25, 3); };
  barrel(36, 3);
  barrel(-86, 2);
  barrel(-62, 4);
};

/** Nobody pumps their own gas in Oregon. Nobody pumps any at all now. */
export const paintPumps: Paint = (g, p, night) => {
  const [roof, trim, post] = night ? ['#7b3f58', '#a9a6c6', '#8c8ab0'] : [p.red, '#fbf0d2', '#e8dcc0'];
  oval(g, p.shade, 0, 0, 98, 8);
  // The booth
  box(g, night ? '#4d5a7c' : '#9fc0b4', 22, -66, 66, 66, 2);
  box(g, trim, 28, -56, 28, 26, 2);
  box(g, night ? '#1d1f3b' : '#56606a', 31, -53, 22, 20, 1);
  box(g, trim, 63, -54, 20, 54, 1);
  box(g, INK, 66, -51, 14, 51, 1);
  for (const x of [-74, 4]) box(g, post, x, -92, 7, 92, 1);
  box(g, roof, -94, -114, 178, 24, 4);
  box(g, trim, -94, -96, 178, 5, 1);
  words(g, 'GAS', -48, -104, 16, p.cream);
  box(g, INK, -8, -110, 82, 13, 2);
  words(g, '0.00 · 0.00', 33, -103, 9.5, night ? '#ff8f6a' : '#ffb25c');
  // Two pumps, watching you not get any
  box(g, night ? '#565479' : '#c9b694', -62, -7, 60, 7, 2);
  for (const [i, x] of [-57, -28].entries()) {
    box(g, i ? p.teal : p.gold, x, -62, 22, 56, 5);
    box(g, trim, x + 3, -36, 16, 10, 1);
    words(g, 'DRY', x + 11, -30.6, 6.4, '#a33d2c');
    googly(g, night, x + 6, -51, 5.4, i ? -0.8 : 0.8, 0.3);
    googly(g, night, x + 17, -51, 5.4, i ? -0.6 : 0.6, 0.7);
    line(g, INK, 2.2, () => { g.moveTo(x + 22, -44); g.bezierCurveTo(x + 31, -30, x + 27, -6, x + 22, -18); });
  }
  // Where the attendant sat, and where you're supposed to wait for one
  g.save();
  g.translate(-80, -20);
  g.rotate(-0.04);
  line(g, p.metal, 3, () => { g.moveTo(0, 0); g.lineTo(0, 22); });
  box(g, '#fff6dc', -15, -17, 30, 21, 2);
  words(g, 'PLEASE', 0, -10.6, 6.6, INK);
  words(g, 'WAIT', 0, -2.4, 7.6, '#a33d2c');
  g.restore();
  sage(g, p, 90, 3, 0.9);
};

/** The outdoor store. It's a very good day for a walk. */
export const paintOutfitter: Paint = (g, p, night) => {
  const [logs, dark, trim] = night ? ['#6d4a5a', '#573a4a', '#a9a6c6'] : ['#c58a55', '#a87143', '#fbf0d2'];
  const roof = night ? '#234f58' : '#3f7462';
  oval(g, p.shade, 0, 0, 100, 8);
  // A cabin with a steep roof
  poly(g, logs, -72, 0, -72, -66, 0, -132, 72, -66, 72, 0);
  for (let y = -58; y < 0; y += 11) line(g, dark, 1.3, () => { g.moveTo(-72, y); g.lineTo(72, y); });
  line(g, roof, 13, () => { g.moveTo(-90, -56); g.lineTo(0, -140); g.lineTo(90, -56); });
  // A canoe, up out of the way
  g.save();
  g.translate(50, -108);
  g.rotate(0.75);
  shape(g, p.red, () => { g.moveTo(-36, -4); g.quadraticCurveTo(0, 14, 36, -4); g.quadraticCurveTo(0, -3, -36, -4); });
  line(g, trim, 1.8, () => { g.moveTo(-34, -4); g.quadraticCurveTo(0, -2, 34, -4); });
  g.restore();
  box(g, p.gold, -61, -87, 122, 21, 3);
  words(g, 'LEAVE NO TRACE', 0, -76, 13.4, '#3a2838');
  // The window, and boots in it
  box(g, trim, -62, -57, 44, 34, 2);
  box(g, night ? LIT : '#56606a', -58, -53, 36, 26, 1);
  for (const [x, c] of [[-54, night ? '#7b3f58' : p.red], [-39, night ? '#5a3a40' : '#e0bd84']] as const) shape(g, c, () => { g.moveTo(x, -43); g.lineTo(x + 6, -43); g.lineTo(x + 7, -34); g.quadraticCurveTo(x + 13, -33, x + 13, -28); g.lineTo(x, -28); });
  // The door is open. He's in it, waving
  box(g, trim, -10, -60, 42, 60, 2);
  box(g, night ? LIT : INK, -6, -56, 34, 56, 1);
  const [skin, shirt] = night ? ['#a8705a', '#4a6f8f'] : ['#d99a72', '#5f86a8'];
  for (const x of [4, 12]) box(g, skin, x, -14, 5, 9, 1);
  for (const x of [2.5, 11]) box(g, '#5b3a35', x, -6, 8, 6, 2);
  box(g, night ? '#8a7894' : '#b39a6a', 2, -21, 17, 10, 2);
  box(g, shirt, 1, -38, 19, 19, 5);
  line(g, shirt, 5, () => { g.moveTo(18, -34); g.lineTo(26, -44); });
  dot(g, skin, 27, -47, 3);
  dot(g, skin, 10.5, -43, 7);
  oval(g, '#e0bd84', 10.5, -48, 10.5, 2.8);
  box(g, '#e0bd84', 5, -54, 11, 7, 3);
  // A pack that's ready to go, and a small tent for trying out
  poly(g, p.teal, -96, 1, -70, -34, -44, 1);
  poly(g, night ? '#173a55' : '#2c6872', -76, 1, -70, -34, -60, 1);
  box(g, p.red, 44, -32, 24, 32, 6);
  box(g, night ? '#573349' : '#a93f2f', 48, -18, 16, 13, 3);
  box(g, p.gold, 42, -41, 28, 9, 4.5);
  line(g, p.trunk, 3, () => { g.moveTo(78, 0); g.lineTo(84, -44); g.moveTo(88, 0); g.lineTo(86, -46); });
};

/** The way down to the river, and your tent beside it. */
export const paintRiverGate: Paint = (g, p, night) => {
  shape(g, night ? '#565479' : '#cdb078', () => { g.moveTo(-94, 2); g.quadraticCurveTo(-80, -34, -10, -36); g.quadraticCurveTo(70, -36, 94, 2); });
  shape(g, p.teal, () => { g.moveTo(-86, -14); g.quadraticCurveTo(-30, -38, 88, -28); g.quadraticCurveTo(98, -14, 60, -14); g.quadraticCurveTo(-20, -20, -86, -14); });
  line(g, 'rgba(255,255,255,.4)', 1.8, () => { g.moveTo(-34, -23); g.lineTo(-12, -25); g.moveTo(30, -24); g.lineTo(58, -24); });
  ponderosa(g, p, -68, -8, 88);
  ponderosa(g, p, 76, -10, 72);
  g.save();
  g.translate(8, -22);
  g.scale(1.25, 1.25);
  paintThing(g, 'tent', p, night);
  g.restore();
  paintTube(g, night, -38, -4, 20, 0);
  paintTube(g, night, 56, -2, 18, 2);
  sage(g, p, -84, 2, 0.8);
};

const FLOPS = { day: ['#d9573f', '#3f8a86', '#efb83f', '#5f86a8', '#e58f8a', '#7a9a5a', '#8a5f86'], night: ['#9a4a58', '#3a7484', '#b98f4a', '#4a679a', '#a26c86', '#4f7470', '#6a5288'] };
/** One flip-flop from above, its toes toward the top. */
function flop(g: Ctx, night: boolean, x: number, y: number, size: number, turn: number, color: number) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(size, size);
  oval(g, 'rgba(40,25,50,.25)', 0.8, 1, 4.2, 8.4);
  oval(g, FLOPS[night ? 'night' : 'day'][color % 7], 0, 0, 4.2, 8.4);
  line(g, '#fff6dc', 1.4, () => { g.moveTo(-3.4, 0.6); g.lineTo(0, -4.6); g.lineTo(3.4, 0.6); });
  g.restore();
}
/** Everything the river took off somebody. There isn't a pair in it. */
export const paintLostFound: Paint = (g, p, night) => {
  const [wood, dark] = night ? ['#6d5a78', '#564662'] : ['#d6ac72', '#b98d56'];
  oval(g, p.shade, 0, 0, 92, 7);
  for (const x of [-78, 72]) box(g, dark, x, -88, 6, 88, 1);
  box(g, wood, -86, -98, 172, 22, 3);
  words(g, 'LOST & FOUND', 0, -86.5, 16.5, '#3a2838');
  // Hung up on lines, for whoever comes back
  for (const [y, sag] of [[-68, 7], [-48, 8]]) {
    line(g, night ? '#8c8ab0' : '#8d7b80', 1.4, () => { g.moveTo(-74, y); g.quadraticCurveTo(0, y + sag * 2, 74, y); });
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; flop(g, night, -74 + 148 * t, y + sag * 4 * t * (1 - t) + 8, 0.98, ((i * 7) % 5 - 2) * 0.09, i * 3 + (y === -68 ? 1 : 5)); }
  }
  // And the rest
  const d = dice(12, 'flip-flops');
  shape(g, dark, () => { g.moveTo(-70, 0); g.quadraticCurveTo(-36, -34, 2, -32); g.quadraticCurveTo(44, -32, 72, 0); });
  for (let i = 0; i < 74; i++) {
    const x = (d.next() * 2 - 1) * 68;
    const top = 30 * (1 - (x / 74) ** 2);
    flop(g, night, x, -d.next() * top - 1, 0.95 + d.next() * 0.2, d.next() * 6.28, d.below(7));
  }
  flop(g, night, 84, -5, 1.2, 1.3, 0); // the one that floated by
};

/** How far up from the foot of its place the last roundabout is, so that its name doesn't cover it. */
export const ROUND = 9;
/** What stands in the middle of the last roundabout, on (0, 0). */
export const paintRoundabout: Paint = (g, p, night) => {
  oval(g, night ? '#33507a' : '#93a57f', 0, 0, 27, 7);
  for (const x of [-19, 18]) sage(g, p, x, 2, 0.5);
  g.save();
  g.scale(0.62, 0.62);
  paintSteelBall(g, night);
  g.restore();
};
/** The road around it, wider than the road there, with a sign that would have helped. */
export const paintRoundRoad = (g: Ctx, p: Palette, night: boolean) => {
  g.translate(0, -ROUND);
  oval(g, night ? '#7f7da2' : '#f0dfb4', 0, 0, 74, 18.5);
  oval(g, p.road, 0, 0, 70, 16.5);
  g.save();
  g.setLineDash([6, 6]);
  line(g, p.line, 1.3, () => g.ellipse(0, 0, 48, 11.5, 0, 0, Math.PI * 2));
  g.restore();
  line(g, p.metal, 2, () => { g.moveTo(68, 4); g.lineTo(68, -30); });
  box(g, night ? '#3a7484' : '#3f7462', 50, -44, 36, 16, 2);
  words(g, 'EXIT →', 68, -35.6, 8.6, '#fff6dc');
};

/** The same one from up close, for the scene where a toy car shows them the way out (src/scenes/Round.ts). `at()`: where somebody `s` along is (src/rules/roundabout.ts), `lane` 1 in the middle of the road, and more toward the outside. */
export function roundFrom(w: number, horizon: number, foot: number) {
  const tall = foot - horizon;
  const [x, y, rx, ry] = [w * 0.43, horizon + tall * 0.36, w * 0.3, tall * 0.19];
  const at = (s: number, lane = 1): [number, number] => {
    if (s <= OUT) return [x + Math.sin(s) * rx * lane, y + Math.cos(s) * ry * lane];
    // Up the side road, and over the hill
    const u = Math.min(1, (s - OUT) / (GONE - OUT));
    const [a, b, c] = [(1 - u) ** 2, 2 * u * (1 - u), u * u];
    return [a * (x + rx * lane) + b * (x + rx * 1.25) + c * w * 1.02, a * y + b * (y - ry * 1.15) + c * (horizon + tall * 0.07)];
  };
  return { x, y, rx, ry, at };
}
export function paintLastRound(g: Ctx, w: number, h: number, horizon: number, foot: number, p: Palette, night: boolean) {
  paintPeaks(g, w, h, horizon, p, night);
  const { x, y, rx, ry, at } = roundFrom(w, horizon, foot);
  for (let i = 0; i < 6; i++) box(g, i % 2 ? p.floor2 : p.floor, 0, horizon + ((h - horizon) * i) / 6, w, (h - horizon) / 6 + 1);
  const walk = night ? '#7f7da2' : '#f0dfb4';
  const ring = (c: string, k: number) => oval(g, c, x, y, rx * k, ry * k);
  // The way in, the way on to Burns, and the way out that nobody has found
  const ways = (c: string, more: number) => {
    poly(g, c, x - rx * (0.3 + more), y + ry, x + rx * (0.3 + more), y + ry, x + rx * (0.95 + more * 1.6), h, x - rx * (0.95 + more * 1.6), h);
    poly(g, c, x - rx * (0.17 + more * 0.6), y - ry, x + rx * (0.17 + more * 0.6), y - ry, w * 0.5 + rx * (0.05 + more * 0.3), horizon, w * 0.5 - rx * (0.05 + more * 0.3), horizon);
    for (let i = 0; i <= 40; i++) {
      const [ex, ey] = at(OUT + ((GONE - OUT) * i) / 40);
      const near = 1 - i / 40;
      oval(g, c, ex, ey, rx * (0.13 + near * 0.13 + more), ry * (0.1 + near * 0.18 + more));
    }
  };
  ways(walk, 0.06);
  ring(walk, 1.34);
  ways(p.road, 0);
  ring(p.road, 1.27);
  // Months of the same way round
  g.save();
  g.globalAlpha = night ? 0.3 : 0.24;
  line(g, p.floor, ry * 0.2, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
  g.restore();
  for (let d = 0.03; d < 1; d += 0.3) box(g, p.line, x - 4 - d * 4, y + ry * 1.45 + (h - y - ry * 1.45) * d, 8 + d * 8, 24 + d * 30, 2);
  ring(walk, 0.74);
  ring(night ? '#456a70' : '#93a57f', 0.69);
  const u = w / 400;
  const d = dice(12, 'the last roundabout');
  for (let i = 0; i < 120; i++) {
    const [gx, part] = [d.next() * w, d.next()];
    const gy = horizon + (h - horizon) * part;
    const clear = ((gx - x) / (rx * 1.5)) ** 2 + ((gy - y) / (ry * 1.6)) ** 2 > 1 && Math.abs(gx - x) > rx * (0.4 + part) && !(gx > x + rx * 0.8 && gy < y + ry * 0.6);
    const tall = (2 + part * 9) * u;
    if (clear) line(g, i % 3 ? p.leaf2 : night ? '#8a86a4' : '#b99a5a', (0.8 + part * 1.2) * u, () => { g.moveTo(gx - tall * 0.5, gy - tall); g.lineTo(gx, gy); g.lineTo(gx + tall * 0.5, gy - tall * 1.1); });
  }
  for (const [sx, part, s] of [[0.06, 0.1, 0.55], [0.2, 0.05, 0.4], [0.68, 0.045, 0.35], [0.04, 0.55, 1.1], [0.95, 0.47, 1]]) sage(g, p, sx * w, horizon + (foot - horizon) * part, s * u * 1.5);
  ponderosa(g, p, w * 0.02, horizon + (foot - horizon) * 0.2, 92 * u);
  // On the road straight on
  const [bx, by] = [x - rx * 0.62, y - ry * 1.5];
  for (const s of [-1, 1]) line(g, p.metal, 1.6 * u, () => { g.moveTo(bx + s * 16 * u, by); g.lineTo(bx + s * 16 * u, by - 20 * u); });
  box(g, night ? '#3a7484' : '#3f7462', bx - 25 * u, by - 33 * u, 50 * u, 16 * u, 2 * u);
  words(g, 'BURNS 130', bx, by - 24.6 * u, 8.6 * u, '#fff6dc');
}
/** The sign they've all gone past since spring. On (0, 0), about 64 wide and 70 tall. */
export function paintExit(g: Ctx, p: Palette, night: boolean) {
  oval(g, p.shade, 2, 0, 11, 3);
  for (const s of [-1, 1]) box(g, p.metal, s * 18 - 1.6, -46, 3.2, 46);
  box(g, '#fff6dc', -32, -70, 64, 28, 4);
  box(g, night ? '#3a7484' : '#3f7462', -30, -68, 60, 24, 3);
  words(g, 'EXIT →', 0, -55.4, 15, '#fff6dc');
}

// ---- Who's about ----
/** Somebody standing on (0, 0), about 24 wide and 44 tall. */
function folk(g: Ctx, night: boolean, skin: string, hair: string, top: string, legs: string) {
  oval(g, 'rgba(20,20,40,.3)', 0, 0, 13, 3.4);
  for (const x of [-7, 1]) box(g, legs, x, -14, 6, 14, 2);
  box(g, top, -10, -30, 20, 19, 6);
  for (const x of [-13, 8]) box(g, top, x, -28, 5, 13, 2.5);
  dot(g, skin, 0, -36, 8.5);
  shape(g, hair, () => { g.arc(0, -37.5, 9, Math.PI, 0); g.quadraticCurveTo(0, -43, -9, -37.5); });
  for (const x of [-3, 3]) dot(g, night ? '#151228' : INK, x, -35, 1.2);
}
/** By day: in an inner tube, on the road, waiting for the current. */
export const paintFloater = (g: Ctx) => {
  paintTube(g, false, 0, -10, 28, 1);
  box(g, '#b97a56', -9, -27, 18, 17, 6);
  for (const s of [-1, 1]) line(g, '#b97a56', 4.4, () => { g.moveTo(8 * s, -23); g.quadraticCurveTo(17 * s, -21, 21 * s, -13); });
  dot(g, '#b97a56', 0, -33, 8);
  oval(g, '#efb765', 0, -38.5, 12, 3.2);
  box(g, '#efb765', -6.5, -45, 13, 7, 3);
  for (const x of [-3.4, 3.4]) box(g, INK, x - 2.9, -35, 5.8, 3.8, 1.6); // sunglasses
  paintTube(g, false, 0, -10, 28, 1, true);
  for (const [x, c] of [[-7, '#3f8a86'], [8, '#b97a56']] as const) { line(g, '#b97a56', 5, () => { g.moveTo(x * 0.6, -9); g.lineTo(x, 0); }); oval(g, c, x, 1, 3.6, 2.6); } // one flip-flop
};
/** By night: a lawn chair, a thermos, a radio, and all of them to name. */
export const paintStarLady = (g: Ctx) => {
  oval(g, 'rgba(20,20,40,.3)', 0, 0, 25, 4);
  line(g, '#8c8ab0', 2.4, () => { g.moveTo(-15, 0); g.lineTo(6, -14); g.moveTo(10, 0); g.lineTo(-10, -14); g.moveTo(-10, -13); g.lineTo(-20, -36); });
  for (let i = 0; i < 4; i++) box(g, i % 2 ? '#fff6dc' : '#3a7484', -12 + i * 5.4, -16, 5.4, 4);
  box(g, '#8a5f9a', -13, -31, 18, 19, 6); // a blanket up to here
  box(g, '#6d4a80', -8, -17, 25, 9, 4);
  box(g, '#6d4a80', 12, -14, 7, 14, 3);
  dot(g, '#d9a184', -8, -37, 8);
  shape(g, '#d8d4e4', () => { g.arc(-9.5, -38, 9.4, Math.PI * 0.72, Math.PI * 1.86); g.quadraticCurveTo(-8, -40, -16, -31); });
  dot(g, '#d8d4e4', -17, -44, 4.6);
  for (const x of [-7, -2]) dot(g, '#151228', x, -39, 1.2);
  line(g, '#d9a184', 4, () => { g.moveTo(3, -26); g.lineTo(13, -41); }); // pointing one out
  box(g, '#3a7484', 20, -11, 10, 11, 2);
  dot(g, LIT, 25, -6, 2.6);
  line(g, '#8c8ab0', 1.4, () => { g.moveTo(28, -11); g.lineTo(31, -24); });
};
/** Also by night: on a stepladder, with a bag, doing nothing. */
export const paintEyeSticker = (g: Ctx) => {
  oval(g, 'rgba(20,20,40,.3)', 0, 0, 21, 4);
  line(g, '#c08f62', 2.8, () => { g.moveTo(-14, 0); g.lineTo(-5, -24); g.moveTo(14, 0); g.lineTo(5, -24); g.moveTo(-10, -9); g.lineTo(10, -9); g.moveTo(-7.5, -17); g.lineTo(7.5, -17); });
  g.save();
  g.translate(0, -23);
  folk(g, true, '#8f5f45', '#2a2036', '#40608f', '#26324a');
  box(g, '#7b3f58', -9, -45, 18, 5, 2.5);
  box(g, '#cfcad0', 9, -19, 13, 15, 3); // the bag
  g.restore();
  googly(g, true, 12, -39, 2.6, 0.4, 0.4);
  googly(g, true, 18, -36, 2.6, -0.4, 0.6);
  line(g, '#40608f', 4.6, () => { g.moveTo(-10, -48); g.lineTo(-19, -61); });
  googly(g, true, -21, -65, 5, 0.6, 0.4);
};
