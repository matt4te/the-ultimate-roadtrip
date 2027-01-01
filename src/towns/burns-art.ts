// How Burns looks: flat-topped hills, sagebrush, and a big round barn, cool and dim, with one beam of sun. Its street is in burns-street-art.ts. The desert itself is Bend's (bend-art.ts). In the style of src/art.ts.
import { box, dot, line, oval, paintThing, poly, shape, type Ctx, type Palette } from '../art.ts';
import type { Camp, Thing } from '../rules/camp.ts';
import { dice } from '../rules/dice.ts';
import { paintShell } from '../suv-art.ts';
import { desertPalette, paintStars, sage } from './bend-art.ts';

const BARN_DAY: Palette = { ...desertPalette(false), floor: '#a98468', floor2: '#a27d62', edge: '#4a3438', shade: 'rgba(50,30,40,.32)', trunk: '#8f6248', rock: '#7b6668', rock2: '#9a8482' };
const BARN_NIGHT: Palette = { ...desertPalette(true), floor: '#57506f', floor2: '#514a69', edge: '#1c1830', trunk: '#57405a' };
/** Inside the barn. */
export const barnPalette = (night: boolean) => (night ? BARN_NIGHT : BARN_DAY);
const STREET_DAY: Palette = {
  ...desertPalette(false), sky: ['#58a5b8', '#8ac4c4', '#c6dcc0', '#f1e2ac', '#fbe5a4'], orb: '#ffd257', halo: 'rgba(255,240,170,.4)', far: '#b8917f', mid: '#b0a06f', near: '#99985f',
  road: '#7d6a68', line: '#f0dcae', floor: '#ecca8c', floor2: '#e5c081', shade: 'rgba(84,48,56,.34)',
};
const STREET_NIGHT: Palette = { ...desertPalette(true), floor: '#615c84', floor2: '#59547b', road: '#2b2947' };
/** Out in the street: brighter than the barn, and brighter than is comfortable. */
export const streetPalette = (night: boolean) => (night ? STREET_NIGHT : STREET_DAY);
const isDark = (p: Palette) => p === BARN_NIGHT || p === STREET_NIGHT || p === desertPalette(true);

/** Hills with their tops cut off, all the way along, standing on `foot`. */
export function paintRim(g: Ctx, p: Palette, w: number, foot: number, s = 1) {
  const mesa = (c: string, x: number, wide: number, tall: number) => poly(g, c, x - wide, foot + 2, x - wide * 0.72, foot - tall * 0.55, x - wide * 0.62, foot - tall, x + wide * 0.58, foot - tall, x + wide * 0.7, foot - tall * 0.5, x + wide, foot + 2);
  for (const [x, wide, tall] of [[0.12, 0.34, 40], [0.62, 0.3, 52], [1.0, 0.26, 36]]) mesa(p.far, x * w, wide * w, tall * s);
  // The rimrock along the top of the nearer one
  mesa(p.mid, w * 0.36, w * 0.27, 34 * s);
  box(g, isDark(p) ? '#35405f' : '#8d7f66', w * 0.36 - w * 0.166, foot - 34 * s, w * 0.322, 6 * s);
  poly(g, p.near, 0, foot + 4, 0, foot - 8 * s, w * 0.3, foot - 4 * s, w * 0.7, foot - 10 * s, w, foot - 5 * s, w, foot + 4);
}

/** The inside of the wall, and the way out in the middle of it, as wide as a wagon: hills by day, and by night more stars than anywhere so far. */
export function paintBarnDoor(g: Ctx, w: number, h: number, _: Palette, night: boolean, clear: number) {
  const [wall, seam, beam, stone, stone2] = night ? ['#2c2440', '#1d1830', '#443652', '#3f3c58', '#4d4a68'] : ['#6d4a43', '#553735', '#8f6248', '#7b6668', '#94807d'];
  box(g, wall, 0, 0, w, h);
  const d = dice(6, 'barn boards');
  for (let x = 0; x < w; x += 13) {
    line(g, seam, 1.2, () => { g.moveTo(x, 0); g.lineTo(x, h); });
    if (d.next() < 0.4) box(g, night ? 'rgba(210,220,255,.35)' : 'rgba(255,226,160,.7)', x - 0.7, clear + d.next() * 30, 1.5, 18 + d.next() * 26); // light between the boards
  }
  // Up in the loft the boards catch the light, and the header is easy to read on them
  const loft = clear + 5;
  box(g, night ? wall : '#cda37c', 0, 0, w, loft);
  for (let x = 0; x < w; x += 13) line(g, night ? seam : '#bb8f69', 1.2, () => { g.moveTo(x, 0); g.lineTo(x, loft); });
  // The way out
  const [left, right, up] = [w / 2 - 122, w / 2 + 122, clear + 7];
  g.save();
  g.beginPath();
  g.rect(left, up, right - left, h - up);
  g.clip();
  const out = desertPalette(night);
  const foot = h - 17;
  out.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(left, up + ((foot - up) * i) / 5, right - left, h);
  });
  g.save();
  g.translate(left, up);
  if (night) {
    paintStars(g, right - left, foot - up);
    paintStars(g, right - left, foot - up, 0.7); // and then some
    const e = dice(8, 'more stars');
    for (let i = 0; i < 260; i++) dot(g, `rgba(255,250,232,${0.4 + e.next() * 0.6})`, e.next() * (right - left), e.next() * (foot - up), 0.35 + e.next() * 0.6);
  } else dot(g, out.halo, (right - left) * 0.8, 34, 22), dot(g, out.orb, (right - left) * 0.8, 34, 13);
  g.translate(0, foot - up);
  paintRim(g, out, right - left, 0, Math.min(1, (foot - up) / 90));
  g.restore();
  box(g, out.floor, left, foot, right - left, 30);
  for (const [x, s] of [[0.1, 0.8], [0.26, 0.5], [0.72, 0.6], [0.93, 0.9]]) sage(g, out, left + x * (right - left), foot + 7, s);
  g.restore();
  // Its frame, and both doors pushed all the way open
  for (const s of [-1, 1]) {
    const x = w / 2 + s * 122;
    const a = s < 0 ? x - 78 : x + 4;
    box(g, night ? '#4d3850' : '#a35642', a, up + 6, 74, h - up - 6, 1);
    line(g, beam, 4, () => { g.moveTo(a + 4, up + 10); g.lineTo(a + 70, h - 3); g.moveTo(a + 70, up + 10); g.lineTo(a + 4, h - 3); });
    box(g, beam, x - 4, up, 8, h - up);
  }
  box(g, beam, 0, up - 3, w, 8);
  // Stones along the foot of it
  for (const s of [-1, 1]) for (let x = 0; x < w / 2 - 126; x += 15) {
    const at = s < 0 ? x : w - x - 14;
    box(g, (x / 15) % 2 ? stone : stone2, at, h - 13, 14, 9, 3);
    box(g, (x / 15) % 2 ? stone2 : stone, at + 4 * s, h - 6, 14, 9, 3);
  }
}

/** All around: boards in the dark, going round. */
export function paintAround(g: Ctx, w: number, h: number, p: Palette) {
  box(g, p.edge, 0, 0, w, h);
  for (let x = 6; x < w; x += 13) line(g, isDark(p) ? '#15121f' : '#3b292e', 1.2, () => { g.moveTo(x, 0); g.lineTo(x, h); });
}

/** Where the car under its sheet is: the middle of both its tiles. */
function coverAt(c: Camp) {
  const i = c.cells.indexOf('coverL');
  return i < 0 ? { x: c.w * 25, y: c.h * 25 } : { x: (i % c.w) * 50 + 50, y: Math.floor(i / c.w) * 50 + 25 };
}

/** A floor of packed dirt, with the ring horses wore into it, straw, and one beam of sun on the thing in the middle. */
export function paintBarnFloor(g: Ctx, c: Camp, p: Palette, seed: number) {
  const night = isDark(p);
  const [w, h] = [c.w * 50, c.h * 50];
  g.save();
  g.globalAlpha = 0.13;
  for (const k of [0, 9]) line(g, p.ink, 15, () => g.ellipse(w / 2, h * 0.52, w * 0.36 - k, h * 0.37 - k, 0, 0, Math.PI * 2));
  g.restore();
  const { x, y } = coverAt(c);
  const light = night ? '205,215,255' : '255,226,150';
  const strong = night ? 0.1 : 0.34;
  // Light from the door
  const near = g.createLinearGradient(0, 30, 0, 150);
  near.addColorStop(0, `rgba(${light},${strong * 0.8})`);
  near.addColorStop(1, `rgba(${light},0)`);
  shape(g, near as unknown as string, () => { g.moveTo(w / 2 - 118, 0); g.lineTo(w / 2 + 118, 0); g.lineTo(w / 2 + 160, 150); g.lineTo(w / 2 - 160, 150); });
  // The beam, and where it lands
  const from = Math.min(w - 40, x + 150);
  const ray = g.createLinearGradient(from, 0, x, y);
  ray.addColorStop(0, `rgba(${light},${strong * 0.35})`);
  ray.addColorStop(1, `rgba(${light},${strong * 0.9})`);
  shape(g, ray as unknown as string, () => { g.moveTo(from - 14, 0); g.lineTo(from + 22, 0); g.lineTo(x + 74, y + 14); g.lineTo(x - 74, y + 6); });
  oval(g, `rgba(${light},${strong})`, x, y + 12, 86, 34);
  oval(g, `rgba(${light},${strong})`, x, y + 12, 70, 26);
  const d = dice(seed, 'straw');
  for (let i = 0; i < 90; i++) {
    const [sx, sy, a] = [52 + d.next() * (w - 104), 48 + d.next() * (h - 100), d.next() * 3];
    line(g, i % 3 ? (night ? '#8a7f8c' : '#dcb968') : night ? '#6f6784' : '#c49a4e', 1.3, () => { g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * 7, sy + Math.sin(a) * 4); });
  }
  if (!night) for (let i = 0; i < 26; i++) { const k = d.next(); dot(g, 'rgba(255,244,205,.8)', from + (x - from) * k + (d.next() - 0.5) * (24 + 80 * k), y * k, 0.7 + d.next() * 0.8); } // dust, in it
}

const HAY = { day: ['#dcb45c', '#c4964a', '#f0d288'], night: ['#8d7a78', '#726273', '#a8958a'] };
function bale(g: Ctx, night: boolean, x: number, y: number, wide = 34) {
  const [hay, dark, pale] = HAY[night ? 'night' : 'day'];
  box(g, dark, x - wide / 2, y - 17, wide, 17, 2.5);
  box(g, hay, x - wide / 2, y - 21, wide, 14, 2.5);
  for (const s of [-0.24, 0.24]) line(g, night ? '#4a3d55' : '#8d5a3c', 1.4, () => { g.moveTo(x + s * wide, y - 21); g.lineTo(x + s * wide, y); });
  line(g, pale, 1.1, () => { for (let i = 0; i < 5; i++) { const a = x - wide / 2 + 4 + i * (wide / 5.4); g.moveTo(a, y - 17); g.lineTo(a + 4, y - 18.6); } });
}

/** How many things stand around the edge: a juniper post, hay, a stall, and a barrel. */
export const STANDS = 4;
export function paintBarnThing(g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number, kind: number) {
  if (thing === 'water') return; // that's the wall, in the view
  if (thing === 'coverL' || thing === 'coverR') {
    // Half of it on each tile
    const left = thing === 'coverL';
    g.save();
    g.translate(left ? 25 : -25, 0);
    g.beginPath();
    g.rect(left ? -56 : 0, -44, left ? 0.5 + 56 : 56, 74);
    g.clip();
    paintCovered(g, p, night);
    g.restore();
  } else if (thing === 'tree') {
    if (kind === 1) {
      oval(g, p.shade, 3, 19, 23, 5.5);
      bale(g, night, -1, 20, 42);
      bale(g, night, 2, 1, 34);
    } else if (kind === 3) {
      const [stave, hoop] = night ? ['#6a4a58', '#3a3350'] : ['#a8693f', '#5b4a5c'];
      oval(g, p.shade, 3, 19, 19, 5);
      box(g, stave, -14, -12, 28, 32, 8);
      for (const y of [-7, 10]) box(g, hoop, -14.5, y, 29, 3.4, 1);
      oval(g, night ? '#4b4270' : '#7fa3a6', 0, -11, 12, 4.4); // rain, from the hole in the roof
      line(g, hoop, 1.6, () => g.ellipse(0, -11, 12.4, 4.8, 0, 0, Math.PI * 2));
    } else if (kind === 2) {
      // The gate of a stall, and nobody in it
      oval(g, p.shade, 3, 19, 24, 4.5);
      for (const x of [-23, 17]) box(g, p.trunk, x, -16, 6, 36, 1.5);
      for (const y of [-11, 0, 11]) box(g, night ? '#6a5068' : '#a87855', -21, y, 42, 5.5, 1.5);
      line(g, night ? '#6a5068' : '#a87855', 4, () => { g.moveTo(-18, 14); g.lineTo(17, -8); });
      oval(g, p.metal, 9, 4, 4.5, 5.4);
      oval(g, p.trunk, 9, 3.2, 2.4, 3.6); // a horseshoe
    } else {
      // A whole juniper, holding up the roof
      oval(g, p.shade, 4, 19, 14, 5);
      poly(g, p.trunk, -8, 20, -5.5, -6, -7, -38, 6, -38, 5, -6, 8.5, 20);
      poly(g, night ? '#6a5068' : '#a87855', -8, 20, -5.5, -6, -7, -38, -2, -38, -1.5, -6, -2, 20);
      line(g, p.trunk, 5, () => { g.moveTo(4, -14); g.lineTo(15, -36); g.moveTo(-4, -22); g.lineTo(-13, -38); });
      line(g, isDark(p) ? '#3c2c44' : '#6b4636', 1.2, () => { g.moveTo(2, 14); g.lineTo(1, -8); g.moveTo(-3, -12); g.lineTo(-2, -30); });
    }
  } else if (thing === 'rock') {
    oval(g, p.shade, 3, 16, 22, 5.5);
    bale(g, night, 0, 17, 38);
  } else if (thing === 'stump') {
    // A saddle, waiting on its stand
    oval(g, p.shade, 3, 16, 17, 5);
    line(g, p.trunk, 4, () => { g.moveTo(-9, 0); g.lineTo(-13, 17); g.moveTo(9, 0); g.lineTo(13, 17); g.moveTo(-11, 9); g.lineTo(11, 9); });
    const [hide, dark] = night ? ['#7a4a55', '#5c3848'] : ['#b5653f', '#8d4a35'];
    shape(g, dark, () => { g.moveTo(-9, -4); g.lineTo(9, -4); g.lineTo(10, 9); g.quadraticCurveTo(0, 14, -10, 9); });
    shape(g, hide, () => { g.moveTo(-16, -11); g.quadraticCurveTo(-8, -3, 4, -6); g.quadraticCurveTo(10, -8, 11, -17); g.quadraticCurveTo(17, -15, 15, -7); g.quadraticCurveTo(12, 2, 0, 1); g.quadraticCurveTo(-13, 1, -16, -11); });
    dot(g, dark, 12.5, -17, 3);
  } else paintThing(g, thing, p, night, bike);
}

/** Big and boxy, under a sheet, around the middle of its two tiles. The note on it is legible once you're there. */
function paintCovered(g: Ctx, p: Palette, night: boolean) {
  const [cloth, fold, bright] = night ? ['#9391b4', '#7a789c', '#adabc9'] : ['#efe0be', '#d3bd97', '#fff6dc'];
  oval(g, p.shade, 0, 17, 54, 7);
  shape(g, cloth, () => {
    g.moveTo(-51, 18); g.lineTo(-48, -10); g.quadraticCurveTo(-46, -36, -36, -37); g.lineTo(14, -37); g.quadraticCurveTo(21, -36, 25, -20); g.lineTo(44, -15); g.quadraticCurveTo(50, -12, 51, 18);
    for (let x = 51; x > -51; x -= 17) g.quadraticCurveTo(x - 8.5, 12, x - 17, 18);
  });
  poly(g, bright, -40, -35, -34, -37, 14, -37, 19, -33, 22, -25, -42, -25);
  poly(g, bright, 26, -19, 43, -15, 47, -10, 26, -12);
  line(g, fold, 2, () => { for (const [a, b, c, e] of [[-43, -22, -44, 13], [-26, -24, -29, 13], [-8, -24, -9, 12], [10, -24, 13, 13], [25, -13, 28, 12], [42, -10, 44, 13]]) { g.moveTo(a, b); g.quadraticCurveTo(a + 3, (b + e) / 2, c, e); } });
  // The note
  g.save();
  g.translate(-17, -8);
  g.rotate(0.08);
  box(g, '#ffe08a', -6.5, -7, 13, 13, 1);
  line(g, '#8d5a3c', 1, () => { for (const y of [-2, 0.6, 3.2]) { g.moveTo(-4, y); g.lineTo(y > 3 ? 1 : 4, y); } });
  dot(g, p.red, 0, -6, 1.6);
  g.restore();
}
/** The same, with a corner lifted: white, and hardly a scratch on it. */
export function paintPeek(g: Ctx, p: Palette, night: boolean) {
  paintCovered(g, p, night);
  const [white, line2, tire] = night ? ['#d5d6ea', '#9a9bbd', '#1d1a2e'] : ['#ffffff', '#c9c3c6', '#2f2635'];
  poly(g, p.shade, 20, 18, 26, -10, 51, -10, 53, 18);
  poly(g, white, 22, 13, 27, -9, 45, -7, 49, -3, 49, 13);
  dot(g, tire, 30, 12, 8);
  dot(g, line2, 30, 12, 3.6);
  box(g, line2, 39, 6, 13, 6, 2); // the bumper
  box(g, '#ffe08a', 43, -4, 6, 6, 2);
  // The corner, folded up
  const [cloth, under] = night ? ['#adabc9', '#7a789c'] : ['#fff6dc', '#d3bd97'];
  poly(g, under, 18, -14, 47, -17, 41, -32, 25, -25);
  poly(g, cloth, 18, -14, 25, -25, 41, -32, 30, -18);
}

/** Your old car, once the new one is built: half of it on each of the tiles that had. */
export function paintLeft(g: Ctx, half: 'coverL' | 'coverR', p: Palette, night: boolean) {
  const left = half === 'coverL';
  g.save();
  g.translate(left ? 25 : -25, 0);
  g.beginPath();
  g.rect(left ? -56 : 0, -44, left ? 0.5 + 56 : 56, 74);
  g.clip();
  paintShell(g, p, night);
  g.restore();
}

/** What Cumin sleeps in: hay, with a hollow just his size. `front`: the near side of it, over him. */
export function paintHayBed(g: Ctx, night: boolean, front: boolean) {
  const [hay, dark, pale] = HAY[night ? 'night' : 'day'];
  if (!front) {
    oval(g, 'rgba(50,30,40,.3)', 2, 15, 29, 13);
    oval(g, hay, 0, 11, 28, 14);
    oval(g, dark, 0, 9, 19, 8);
  } else shape(g, hay, () => { g.moveTo(-28, 11); g.quadraticCurveTo(-18, 17, 0, 17.5); g.quadraticCurveTo(18, 17, 28, 11); g.quadraticCurveTo(24, 26, 0, 26); g.quadraticCurveTo(-24, 26, -28, 11); });
  const d = dice(front ? 3 : 2, 'nest');
  for (let i = 0; i < 16; i++) {
    const a = front ? 0.25 + d.next() * 2.6 : Math.PI + d.next() * Math.PI;
    const [x, y] = [Math.cos(a) * 24, 11 + Math.sin(a) * 11.5];
    line(g, i % 2 ? pale : dark, 1.3, () => { g.moveTo(x, y); g.lineTo(x + (d.next() - 0.5) * 12, y - 2 - d.next() * 4); });
  }
}
