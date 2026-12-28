// Everything is drawn in code: flat travel-poster shapes, no outlines, light grain. See docs/look.
// Each painter draws around (0, 0) in units where a tile is 50 wide.
import type { Thing } from './rules/camp.ts';
import type { Look } from './heroes.ts';

export type Ctx = CanvasRenderingContext2D;
export type Palette = {
  sky: string[]; orb: string; halo: string; far: string; mid: string; near: string; road: string; line: string;
  floor: string; floor2: string; edge: string; shade: string; leaf: string; leaf2: string; trunk: string; rock: string; rock2: string;
  cloth: string; cloth2: string; metal: string; red: string; teal: string; gold: string; cream: string; ink: string;
};

export const DAY: Palette = {
  sky: ['#e08a50', '#e9a15b', '#f0bb78', '#f6d59c', '#f8e3b8'], orb: '#d9573f', halo: 'rgba(217,87,63,.25)', far: '#c98468', mid: '#9c5a55', near: '#5d4152', road: '#4a3a4c', line: '#f3d9a0',
  floor: '#d9c48c', floor2: '#d1ba80', edge: '#5d4152', shade: 'rgba(93,65,82,.28)', leaf: '#4f7a63', leaf2: '#6d9a70', trunk: '#6e4a45', rock: '#927d80', rock2: '#b3a09b',
  cloth: '#c9693f', cloth2: '#efb765', metal: '#6b5a68', red: '#d9573f', teal: '#3f8a86', gold: '#efb765', cream: '#f8e3b8', ink: '#2f2635',
};
export const NIGHT: Palette = {
  sky: ['#2b2a55', '#3a3668', '#55477c', '#7a5a86', '#a8707f'], orb: '#f3e3bd', halo: 'rgba(243,227,189,.18)', far: '#4d4a7a', mid: '#3c3763', near: '#2a2549', road: '#231f3d', line: '#d9b56a',
  floor: '#6b6a92', floor2: '#626087', edge: '#2a2549', shade: 'rgba(20,14,45,.4)', leaf: '#33566a', leaf2: '#4a7480', trunk: '#463552', rock: '#5f5a80', rock2: '#7f799c',
  cloth: '#a8564c', cloth2: '#d9a05c', metal: '#4a4468', red: '#e0654a', teal: '#2f6f78', gold: '#efb765', cream: '#f6dfa8', ink: '#151228',
};
export const palette = (night: boolean) => (night ? NIGHT : DAY);

const TAU = Math.PI * 2;
export function shape(g: Ctx, color: string, path: () => void) {
  g.beginPath();
  path();
  g.fillStyle = color;
  g.fill();
}
const box = (g: Ctx, c: string, x: number, y: number, w: number, h: number, r = 0) => shape(g, c, () => g.roundRect(x, y, w, h, r));
const dot = (g: Ctx, c: string, x: number, y: number, r: number) => shape(g, c, () => g.arc(x, y, r, 0, TAU));
const oval = (g: Ctx, c: string, x: number, y: number, a: number, b: number, turn = 0) => shape(g, c, () => g.ellipse(x, y, a, b, turn, 0, TAU));
const poly = (g: Ctx, c: string, ...p: number[]) =>
  shape(g, c, () => {
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
  });
function line(g: Ctx, c: string, width: number, path: () => void) {
  g.beginPath();
  path();
  g.strokeStyle = c;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  g.stroke();
}

/** A canvas to paint on, `scale` pixels to the unit. */
export function sheet(w: number, h: number, scale: number, paint: (g: Ctx) => void) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * scale);
  c.height = Math.ceil(h * scale);
  const g = c.getContext('2d')!;
  g.scale(scale, scale);
  paint(g);
  return c;
}

// ---- People ----
export function paintHero(g: Ctx, l: Look) {
  oval(g, 'rgba(40,25,50,.28)', 0, 19, 14, 4.5);
  if (l.hair === 'long') box(g, l.hairColor, -11, -16, 22, 21, 7);
  if (l.hair === 'ponytail') oval(g, l.hairColor, -13, -10, 5, 10, 0.35);
  if (l.hair === 'puffs') for (const s of [-1, 1]) dot(g, l.hairColor, 10 * s, -20, 6.5);
  box(g, '#3b4a63', -7, 8, 6, 11, 2);
  box(g, '#3b4a63', 1, 8, 6, 11, 2);
  box(g, l.pack, -13, -5, 9, 14, 3);
  box(g, l.shirt, -9, -6, 18, 16, 5);
  box(g, l.shirt, -12, -4, 5, 11, 2.5);
  box(g, l.shirt, 7, -4, 5, 11, 2.5);
  dot(g, l.skin, -9.5, 8, 2.6);
  dot(g, l.skin, 9.5, 8, 2.6);
  dot(g, l.skin, 0, -13, 9.5);
  const top = (drop: number) =>
    shape(g, l.hairColor, () => {
      g.arc(0, -14, 10.2, Math.PI * 0.97, Math.PI * 2.03);
      g.quadraticCurveTo(2, -14 - drop, -10.2, -13);
    });
  if (l.hair === 'curly') for (const [x, y] of [[-8, -18], [-4, -22], [2, -23], [7, -20], [-9, -14], [9, -16]]) dot(g, l.hairColor, x, y, 4.6);
  else top(l.hair === 'cap' ? 1 : 6);
  if (l.hair === 'cap') box(g, l.hairColor, 1, -17.5, 14, 3.8, 1.9);
  dot(g, '#2f2635', -1, -12.5, 1.5);
  dot(g, '#2f2635', 5, -12.5, 1.5);
}

// ---- Things in the camp ----
export function paintThing(g: Ctx, thing: Thing, p: Palette, night: boolean) {
  if (thing === 'tree') {
    oval(g, p.shade, 4, 19, 18, 6);
    box(g, p.trunk, -3.5, 8, 7, 12, 2);
    poly(g, p.leaf, -20, 12, 0, -16, 20, 12);
    poly(g, p.leaf2, -20, 12, 0, -16, 0, 12);
    poly(g, p.leaf, -15, -4, 0, -30, 15, -4);
    poly(g, p.leaf2, -15, -4, 0, -30, 0, -4);
  } else if (thing === 'rock') {
    oval(g, p.shade, 4, 15, 20, 6);
    poly(g, p.rock, -18, 15, -14, -3, -2, -11, 12, -5, 18, 15);
    poly(g, p.rock2, -18, 15, -14, -3, -2, -11, 2, 0, -5, 15);
  } else if (thing === 'stump') {
    oval(g, p.shade, 3, 14, 17, 5);
    box(g, p.trunk, -12, -4, 24, 18, 4);
    oval(g, p.cloth2, 0, -4, 12, 6);
    oval(g, p.trunk, 0, -4, 6, 3);
    oval(g, p.cloth2, 0, -4, 3.5, 1.7);
  } else if (thing === 'tent') {
    oval(g, p.shade, 4, 18, 25, 6);
    poly(g, p.cloth, -24, 18, 0, -22, 24, 18);
    poly(g, p.cloth2, -24, 18, 0, -22, -3, 18);
    poly(g, night ? '#ffd98a' : p.ink, 1, 18, 3, -8, 15, 18);
  } else if (thing === 'bike') {
    oval(g, p.shade, 0, 17, 24, 5);
    for (const x of [-13, 13]) line(g, p.ink, 3, () => g.arc(x, 7, 9.5, x > 0 ? 0.9 : 0, x > 0 ? 6.1 : TAU)); // the front wheel is bent
    line(g, p.red, 3.6, () => {
      g.moveTo(-13, 7);
      g.lineTo(-5, -7);
      g.lineTo(9, -7);
      g.lineTo(0, 7);
      g.closePath();
      g.moveTo(-6, -10);
      g.lineTo(0, 7);
      g.moveTo(13, 7);
      g.lineTo(8, -14);
    });
    line(g, p.ink, 3.4, () => {
      g.moveTo(4, -15);
      g.lineTo(12, -13);
      g.moveTo(-11, -11);
      g.lineTo(-2, -11);
    });
  } else {
    oval(g, p.shade, 3, 16, 18, 5);
    line(g, p.metal, 2, () => {
      g.moveTo(10, -8);
      g.lineTo(18, -30);
    });
    dot(g, p.red, 18, -30, 2.4);
    box(g, p.teal, -17, -9, 34, 25, 5);
    dot(g, p.ink, -7, 4, 7.5);
    dot(g, p.metal, -7, 4, 3.5);
    box(g, night ? '#ffd98a' : p.cream, 3, -4, 10, 6, 1.5);
    dot(g, p.gold, 5, 9, 2.4);
    dot(g, p.gold, 11, 9, 2.4);
  }
}

// ---- The road ----
export function paintVan(g: Ctx, p: Palette, night: boolean) {
  oval(g, p.shade, 0, 37, 72, 6);
  box(g, p.gold, -44, -42, 34, 12, 3);
  box(g, p.cloth, -6, -40, 26, 10, 2);
  box(g, p.red, -30, -50, 24, 9, 4);
  shape(g, p.teal, () => {
    g.moveTo(-64, 26);
    g.lineTo(-64, -22);
    g.quadraticCurveTo(-64, -31, -54, -31);
    g.lineTo(28, -31);
    g.quadraticCurveTo(38, -31, 46, -12);
    g.lineTo(62, -4);
    g.quadraticCurveTo(67, 0, 66, 26);
  });
  box(g, p.cream, -64, 2, 129.5, 7);
  const glass = night ? '#ffcf73' : p.cream;
  box(g, glass, -55, -22, 21, 17, 3);
  box(g, glass, -28, -22, 21, 17, 3);
  poly(g, glass, 4, -22, 26, -22, 37, -5, 4, -5);
  // Who's aboard: a cat in the back window, and you at the wheel
  const cat = p.near;
  dot(g, cat, -44, -10, 5);
  poly(g, cat, -49, -10, -48, -18, -44, -14);
  poly(g, cat, -39, -10, -40, -18, -44, -14);
  dot(g, p.near, 15, -10, 5);
  for (const x of [-38, 38]) {
    dot(g, p.ink, x, 26, 13);
    dot(g, p.cream, x, 26, 5);
  }
  dot(g, p.gold, 63, 9, 4);
}

function pine(g: Ctx, c: string, x: number, y: number, h: number) {
  for (const [a, b, w] of [[0, 0.5, 0.26], [0.28, 0.75, 0.2], [0.55, 1, 0.14]]) poly(g, c, x - h * w, y - h * a, x, y - h * b, x + h * w, y - h * a);
}

/** The road out of the woods, for the title: `road` is where the tarmac starts. */
export function paintVista(g: Ctx, w: number, h: number, road: number, p: Palette, night: boolean) {
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (road * 0.9 * i) / 5, w, h);
  });
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (night) for (let i = 0; i < 110; i++) dot(g, `rgba(255,255,255,${0.3 + r() * 0.6})`, r() * w, r() * road * 0.6, 1.2 + r() * 2.6);
  const [ox, oy] = [w * 0.64, road * 0.56];
  dot(g, p.halo, ox, oy, w * 0.27);
  dot(g, p.orb, ox, oy, w * 0.2);
  // Mountains, then hills, then pines
  const m = (c: string, ...pts: number[]) => poly(g, c, 0, road, ...pts.map((v, i) => (i % 2 ? road - v * w : v * w)), w, road);
  m(p.far, 0, 0.18, 0.16, 0.38, 0.23, 0.3, 0.31, 0.42, 0.52, 0.17, 0.7, 0.26, 0.86, 0.15, 1, 0.24);
  poly(g, p.sky[4], 0.31 * w, road - 0.42 * w, 0.265 * w, road - 0.352 * w, 0.3 * w, road - 0.365 * w, 0.325 * w, road - 0.345 * w, 0.36 * w, road - 0.36 * w);
  m(p.mid, 0, 0.12, 0.2, 0.2, 0.42, 0.1, 0.66, 0.16, 0.84, 0.1, 1, 0.15);
  m(p.near, 0, 0.06, 0.3, 0.04, 0.6, 0.065, 1, 0.045);
  s = 23; // the same trees by day and by night
  for (let i = 0; i < 17; i++) {
    const x = (i / 16) * w + (r() - 0.5) * 0.04 * w;
    if (Math.abs(x - ox) < w * 0.13) continue;
    pine(g, p.near, x, road - 0.03 * w, w * (0.12 + r() * 0.13));
  }
  g.fillStyle = p.road;
  g.fillRect(0, road, w, h);
}

/** A speckle over a finished picture, like an old print. */
export function grain(g: Ctx, w: number, h: number, size = 3) {
  for (let i = (w * h) / (size * size * 34); i > 0; i--) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,240,210,.08)' : 'rgba(60,25,45,.08)';
    g.fillRect(Math.random() * w, Math.random() * h, size, size);
  }
}
