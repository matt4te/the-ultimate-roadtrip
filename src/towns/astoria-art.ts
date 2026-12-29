// How Astoria looks: the sun after all that rain, the view from the hill, and the camp at the foot of the Astoria Column. In the style of src/art.ts.
import { box, DAY, dot, line, NIGHT, oval, paintThing, pine, poly, shape, type Ctx, type Palette } from '../art.ts';
import { dice } from '../rules/dice.ts';
import type { Camp, Thing } from '../rules/camp.ts';

const HILL_DAY: Palette = {
  ...DAY, sky: ['#7dbdb8', '#a5d0b9', '#d3deb2', '#f5dc9a', '#fae7b4'], orb: '#f0914f', halo: 'rgba(250,190,100,.4)', far: '#8fae9f', mid: '#64918a', near: '#3f6468', road: '#5a4c5a',
  floor: '#c3bf78', floor2: '#b9b66f', edge: '#3f6468', teal: '#3f9a98', leaf: '#4c8060', leaf2: '#6ea36c',
};
const HILL_NIGHT: Palette = {
  ...NIGHT, sky: ['#141d49', '#1b2758', '#253568', '#32477c', '#46608f'], orb: '#f6ecca', halo: 'rgba(243,235,200,.2)', far: '#2c3f70', mid: '#22325f', near: '#16224a', road: '#1b1f40',
  floor: '#4c6187', floor2: '#465a7f', edge: '#16224a', teal: '#27508a', leaf: '#2c5468', leaf2: '#3d6d7c',
};
export const hillPalette = (night: boolean) => (night ? HILL_NIGHT : HILL_DAY);

const LIT = '#ffcf73';
/** Victorian houses: faded by day, and only their windows by night. */
const PAINT = { day: ['#e2a299', '#a9d3b8', '#f0d183', '#d98d86', '#bcd9cf'], night: ['#33406f', '#2b3b69', '#3a4676', '#303f6c', '#37497a'] };
export const GREEN = { day: '#4f9270', night: '#1f3a5e' }; // the long bridge

/** Lying down, facing right (or left, `way` -1), about 34 wide on (0, 0). */
export function paintSeaLion(g: Ctx, night: boolean, x: number, y: number, size = 1, way: 1 | -1 = 1, up = false) {
  const [fur, belly] = night ? ['#101a3a', '#1b2850'] : ['#6a4a40', '#8f6a55'];
  g.save();
  g.translate(x, y);
  g.scale(size * way, size);
  shape(g, fur, () => {
    g.moveTo(-19, -1); g.quadraticCurveTo(-13, -4, -9, -7);
    g.quadraticCurveTo(0, -13, 7, -10);
    if (up) { g.quadraticCurveTo(9, -20, 14, -21); g.quadraticCurveTo(20, -21, 22, -17); g.quadraticCurveTo(17, -14, 16, -8); }
    else { g.quadraticCurveTo(14, -10, 20, -6); g.quadraticCurveTo(22, -3, 18, -1); }
    g.quadraticCurveTo(12, 0, 0, 0);
  });
  oval(g, belly, 1, -2.5, 8, 2);
  poly(g, fur, 4, -2, 10, 2, 1, 2);
  g.restore();
}

function house(g: Ctx, x: number, y: number, s: number, wall: string, roof: string, glass: string, trim: string) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  box(g, wall, -11, -20, 22, 22);
  poly(g, roof, -14, -19, 0, -35, 14, -19);
  box(g, wall, -15, -13, 6, 15); // a bay window
  poly(g, roof, -16.5, -12, -12, -18, -7.5, -12);
  for (const [wx, wy] of [[-3, -14], [4, -14], [4, -5]]) box(g, glass, wx, wy, 4.5, 6, 0.8);
  box(g, trim, -4, -6, 5, 8, 0.8);
  dot(g, glass, 0, -24.5, 2.2);
  g.restore();
}

/** The long green bridge, from `x` to `x2`, its road at `y`: high over the ship channel near this end, then low for miles. */
function longBridge(g: Ctx, c: string, x: number, x2: number, y: number, s: number) {
  const at = (part: number) => x + (x2 - x) * part;
  const deck = (part: number) => y - s * 20 * Math.max(0, 1 - Math.abs(part - 0.3) / 0.32) ** 0.7;
  line(g, c, 2.6 * s, () => { for (let i = 0; i <= 40; i++) (i ? g.lineTo : g.moveTo).call(g, at(i / 40), deck(i / 40)); });
  for (let i = 0; i <= 26; i++) box(g, c, at(i / 26) - 0.8 * s, deck(i / 26), 1.6 * s, y + 7 * s - deck(i / 26));
  // Two humps of girders over the channel
  const top = (part: number) => deck(part) - s * (5 + 13 * Math.max(0, 1 - Math.min(Math.abs(part - 0.23), Math.abs(part - 0.37)) / 0.09));
  line(g, c, 1.7 * s, () => {
    const n = 16;
    for (let i = 0; i <= n; i++) (i ? g.lineTo : g.moveTo).call(g, at(0.14 + (0.32 * i) / n), top(0.14 + (0.32 * i) / n));
    for (let i = 0; i <= n; i++) { const q = 0.14 + (0.32 * i) / n; g.moveTo(at(q), deck(q)); g.lineTo(at(q), top(q)); }
  });
}

/** The Astoria Column, standing on (0, 0), about 210 tall: pictures of the town's story, winding up to a lookout. */
export function paintColumn(g: Ctx, night: boolean) {
  const [stone, dark, art, art2] = night ? ['#8d95b8', '#6b749c', '#5b648f', '#757ea6'] : ['#f3e0b4', '#d3b483', '#b3764f', '#cf9a68'];
  oval(g, 'rgba(30,25,45,.25)', 4, 0, 40, 6);
  box(g, dark, -31, -9, 62, 10, 2);
  box(g, stone, -26, -17, 52, 9, 2);
  shape(g, stone, () => { g.moveTo(-18, -16); g.lineTo(-14, -178); g.lineTo(14, -178); g.lineTo(18, -16); });
  g.save();
  g.beginPath();
  g.moveTo(-18, -16); g.lineTo(-14, -178); g.lineTo(14, -178); g.lineTo(18, -16);
  g.clip();
  // The pictures go round and up: ships, trees and people, from too far away to tell which
  for (let i = 0; i < 9; i++) {
    const y = -24 - i * 18;
    line(g, art, 1.6, () => { g.moveTo(-20, y); g.quadraticCurveTo(0, y - 2, 20, y - 11); });
    for (let k = 0; k < 4; k++) {
      const [x, b] = [-13 + k * 8.5, y - 2 - k * 2.2];
      const c = (i + k) % 2 ? art : art2;
      if ((i + k) % 3 === 0) { poly(g, c, x - 3.5, b, x + 3.5, b, x + 2, b + 2, x - 2, b + 2); poly(g, c, x, b - 1, x, b - 9, x + 4, b - 2); }
      else if ((i + k) % 3 === 1) pine(g, c, x, b + 1, 10);
      else { dot(g, c, x, b - 7, 1.7); box(g, c, x - 1.6, b - 5, 3.2, 6, 1); }
    }
  }
  g.globalAlpha = 0.22;
  box(g, night ? '#0d1536' : '#7a4a45', 6, -180, 14, 170); // its far side
  g.restore();
  box(g, night ? '#141d42' : '#6e4a45', -5, -31, 10, 15, 4); // the door
  // The lookout, and the lantern on top
  box(g, dark, -19, -183, 38, 6, 1.5);
  line(g, dark, 1.6, () => { g.moveTo(-18, -192); g.lineTo(18, -192); for (let x = -18; x <= 18; x += 6) { g.moveTo(x, -192); g.lineTo(x, -183); } });
  box(g, stone, -8, -199, 16, 17, 1);
  box(g, night ? LIT : dark, -3, -195, 6, 12, 1);
  shape(g, dark, () => { g.moveTo(-10, -198); g.quadraticCurveTo(0, -214, 10, -198); });
}

/** From the top of the hill, bottom up: the town, the docks, the river with its long bridge, and Washington on the other side. */
export function paintLookout(g: Ctx, w: number, h: number, p: Palette, night: boolean, clear: number) {
  const time = night ? 'night' : 'day';
  const river = h - 104; // the far shore
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (river * i) / 5, w, h);
  });
  const d = dice(7, 'stars');
  if (night) for (let i = 0; i < 90; i++) dot(g, `rgba(255,255,255,${0.3 + d.next() * 0.6})`, d.next() * w, d.next() * river * 0.8, 0.5 + d.next() * 0.9);
  const [ox, oy] = [w * 0.6, river - 26];
  dot(g, p.halo, ox, oy, 46);
  dot(g, p.orb, ox, oy, 32);
  poly(g, p.far, 0, river + 4, 0, river - 20, w * 0.14, river - 30, w * 0.34, river - 15, w * 0.52, river - 23, w * 0.74, river - 12, w, river - 26, w, river + 4);
  poly(g, p.mid, 0, river + 4, 0, river - 8, w * 0.3, river - 5, w * 0.6, river - 9, w, river - 6, w, river + 4);
  box(g, p.teal, 0, river, w, h - river);
  // Light on the water
  for (let i = 0; i < 13; i++) {
    const half = 7 + ((i * 7) % 5) * 4;
    g.save();
    g.globalAlpha = night ? 0.5 : 0.75;
    box(g, night ? p.orb : '#fbe3a0', ox - half + ((i * 13) % 9) - 4, river + 3 + i * 4.4, half * 2, 1.8, 0.9);
    g.restore();
  }
  longBridge(g, GREEN[time], w * 1.02, -w * 0.05, river + 14, 1);
  // The docks, with everyone on them
  const wood = night ? '#0f1a3c' : '#7d5a4a';
  const e = dice(3, 'sea lions');
  for (const [x, y, long] of [[0.02, 48, 0.3], [0.38, 56, 0.26], [0.7, 46, 0.32]]) {
    const [dx, dy, dw] = [x * w, river + y, long * w];
    for (let q = dx + 6; q < dx + dw; q += 16) box(g, wood, q, dy, 2.4, 9);
    box(g, wood, dx, dy - 1, dw, 4, 1);
    for (let q = dx + 7; q < dx + dw - 6; q += 11 + e.next() * 5) paintSeaLion(g, night, q, dy - 0.5, 0.5 + e.next() * 0.16, e.next() < 0.5 ? 1 : -1, e.next() < 0.4);
  }
  // The town, stacked up the hill toward you
  const [walls, roof] = [PAINT[time], night ? '#182450' : '#8a5560'];
  const land = night ? '#1a2850' : '#7fa873';
  poly(g, land, 0, h, 0, river + 64, w * 0.4, river + 70, w * 0.75, river + 63, w, river + 66, w, h);
  const f = dice(5, 'houses');
  let n = 0;
  for (const [row, y] of [river + 78, river + 91, h + 1].entries()) {
    for (let x = row % 2 ? 4 : 16; x < w; x += 25 + f.next() * 9) {
      n++;
      if (f.next() < 0.16) { // a gap, with somebody in it
        paintSeaLion(g, night, x, y, 0.62, f.next() < 0.5 ? 1 : -1, true);
        continue;
      }
      const lit = night && f.next() < 0.3;
      house(g, x, y, 0.62 + row * 0.09, walls[n % walls.length], roof, night ? (lit ? LIT : '#121b40') : '#5d5f72', night ? '#121b40' : '#fbf0d2');
    }
  }
  g.save();
  g.translate(w * 0.2, h + 1);
  const size = Math.min(1, Math.max(0.45, (h - clear) / 210)); // below the header's words, if there's room
  g.scale(size, size);
  paintColumn(g, night);
  g.restore();
}

/** Grass, worn along the edge, with an old railing between you and the drop. */
export function paintHilltop(g: Ctx, c: Camp, p: Palette, seed: number) {
  const w = c.w * 50;
  const night = p === HILL_NIGHT;
  box(g, night ? '#5d6d92' : '#d8c78f', 0, 30, w, 20);
  g.save();
  g.globalAlpha = night ? 0.2 : 0.3;
  poly(g, night ? '#0d1536' : '#6d7a4a', 92, 50, 130, 50, 330, 330, 268, 330); // the tower's shadow
  g.restore();
  const d = dice(seed, 'flowers');
  for (let i = 0; i < 26; i++) {
    const [x, y] = [58 + d.next() * (w - 116), 64 + d.next() * (c.h * 50 - 128)];
    line(g, p.leaf2, 1.6, () => { g.moveTo(x - 3, y - 5); g.lineTo(x, y); g.lineTo(x + 3, y - 6); });
    if (i % 3 === 0) dot(g, i % 2 ? '#fff0c4' : '#e89a7c', x + 3, y - 7, 2);
  }
}

export function paintHilltopThing(g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number) {
  if (thing === 'water') {
    // The railing
    for (const x of [-22, 3]) box(g, p.metal, x, -8, 3.4, 26, 1);
    line(g, p.metal, 2.6, () => { g.moveTo(-26, -5); g.lineTo(26, -5); g.moveTo(-26, 4); g.lineTo(26, 4); });
  } else if (thing === 'stump') {
    // A telescope that takes quarters, and isn't getting any
    oval(g, p.shade, 3, 17, 14, 4.5);
    box(g, p.metal, -3.5, -4, 7, 21, 2);
    box(g, p.metal, -9, 13, 18, 5, 2);
    g.save();
    g.translate(0, -11);
    g.rotate(-0.16);
    box(g, p.teal, -12, -9, 24, 17, 7);
    box(g, p.rock2, 9, -7, 9, 13, 3);
    dot(g, p.ink, -11, -1, 4);
    g.restore();
    box(g, p.gold, -2.5, -7, 5, 6, 1);
  } else paintThing(g, thing, p, night, bike);
}
