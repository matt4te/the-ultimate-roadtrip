// How Astoria looks: the sun after all that rain, its street and buildings, the view from the hill, and the camp at the foot of the Astoria Column. In the style of src/art.ts.
import { box, DAY, dot, line, NIGHT, oval, paintThing, pine, poly, shape, type Ctx, type Palette } from '../art.ts';
import type { Fitting } from '../rules/bike.ts';
import { dice } from '../rules/dice.ts';
import { lying } from '../rules/street.ts';
import type { Trip } from '../rules/trip.ts';
import { isNight, type Camp, type Thing } from '../rules/camp.ts';
import type { Lounger } from './index.ts';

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

// ---- The street ----
function words(g: Ctx, text: string, x: number, y: number, size: number, color: string) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}

/** One close enough to see its face: asleep, or with its head `up`. Facing right (or left, `way` -1), about 50 wide on (0, 0). `coat`: which of three. */
export function paintSleeper(g: Ctx, night: boolean, x: number, y: number, size = 1, way: 1 | -1 = 1, up = false, coat = 0) {
  const [fur, back, dark] = (night ? [['#2a3763', '#5a6a9e', '#18224a'], ['#33406f', '#6575a8', '#1d2850'], ['#243058', '#516193', '#141d42']] : [['#8a6049', '#b08564', '#5f3f35'], ['#74503f', '#987058', '#4d342f'], ['#a07556', '#c79b73', '#6d4a3a']])[coat];
  g.save();
  g.translate(x, y);
  oval(g, 'rgba(20,14,40,.3)', 0, 0, 25 * size, 3 * size);
  g.scale(size * way, size);
  poly(g, dark, -19, -4, -29, -8, -26, -3, -29, 1, -18, 0); // back flippers
  const body = () => {
    g.moveTo(-23, -2); g.bezierCurveTo(-18, -7, -14, -17, 0, -17);
    if (up) { g.bezierCurveTo(6, -17, 7, -21, 9, -25); g.bezierCurveTo(12, -30, 19, -29, 21, -25); g.lineTo(26, -23); g.quadraticCurveTo(27, -20, 21, -19); g.bezierCurveTo(18, -13, 21, -6, 17, 0); }
    else { g.bezierCurveTo(6, -17, 9, -14, 13, -13.5); g.bezierCurveTo(19, -14, 22, -10, 23, -7.5); g.quadraticCurveTo(28, -5, 27, -2); g.quadraticCurveTo(24, 0, 18, 0); }
    g.lineTo(-16, 0); g.quadraticCurveTo(-22, 0, -23, -2);
  };
  shape(g, fur, body);
  g.save();
  g.beginPath();
  body();
  g.clip();
  line(g, back, 5, () => { g.moveTo(-23, -5); g.bezierCurveTo(-17, -9, -13, -18, 0, -18); g.bezierCurveTo(6, -18, 8, -15, 12, up ? -24 : -14); }); // the light on its back
  g.restore();
  shape(g, dark, () => { g.moveTo(-1, -5); g.quadraticCurveTo(7, -6, 11, 1); g.lineTo(-5, 1); });
  const [fx, fy] = up ? [19, -24.5] : [19, -7.5];
  if (up) dot(g, dark, fx - 1, fy - 0.5, 1.5);
  else line(g, dark, 1.4, () => { g.moveTo(fx - 3, fy - 0.5); g.quadraticCurveTo(fx - 1, fy + 1.2, fx + 1, fy - 0.5); });
  dot(g, dark, up ? 26 : 26.5, up ? -22.5 : -4, 1.5);
  g.restore();
}

/** A row of houses standing on `y`, from `x` to `x2`, with a gap here and there. */
function row(g: Ctx, night: boolean, seed: string, x: number, x2: number, y: (x: number) => number, s: number) {
  const walls = PAINT[night ? 'night' : 'day'];
  const roofs = night ? ['#182450', '#1c2a58'] : ['#8a5560', '#5f6f7c', '#a3625c'];
  const d = dice(9, seed);
  for (let n = d.below(5); x < x2; x += s * (30 + d.next() * 6), n++) {
    const lit = night && d.next() < 0.32;
    house(g, x, y(x), s * (0.94 + d.next() * 0.16), walls[n % walls.length], roofs[n % roofs.length], night ? (lit ? LIT : '#121b40') : '#5d5f72', night ? '#121b40' : '#fbf0d2');
  }
}

/** Down the street: the hill with its houses on the left, and the river with the long bridge and a low sun on the right. */
export function paintRiverfront(g: Ctx, w: number, h: number, road: number, p: Palette, night: boolean) {
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (road * 0.92 * i) / 5, w, h);
  });
  const d = dice(7, 'stars');
  if (night) for (let i = 0; i < 90; i++) dot(g, `rgba(255,255,255,${0.3 + d.next() * 0.6})`, d.next() * w, d.next() * road * 0.75, 1.2 + d.next() * 2.4);
  const [ox, oy] = [w * 0.77, road - 0.155 * w];
  dot(g, p.halo, ox, oy, w * 0.115);
  dot(g, p.orb, ox, oy, w * 0.075);
  const sea = road - 0.085 * w;
  poly(g, p.far, w * 0.3, sea + 2, w * 0.3, sea - 0.03 * w, w * 0.46, sea - 0.045 * w, w * 0.62, sea - 0.022 * w, w * 0.8, sea - 0.04 * w, w, sea - 0.028 * w, w, sea + 2);
  box(g, p.teal, 0, sea, w, road - sea + 2);
  const glint = night ? p.orb : '#fbe3a0';
  for (let i = 0; i < 9; i++) {
    const long = w * (0.03 + ((i * 7) % 5) * 0.014);
    g.save();
    g.globalAlpha = night ? 0.5 : 0.8;
    box(g, glint, ox - long / 2 + (((i * 13) % 9) - 4) * w * 0.004, sea + 5 + i * 0.0095 * w, long, 5, 2.5);
    g.restore();
  }
  longBridge(g, GREEN[night ? 'night' : 'day'], w * 0.34, w * 1.08, sea + 0.012 * w, w / 420);
  // The hill, and everyone who had a view
  const crest = (x: number) => road - w * Math.max(0, x < 0.1 * w ? 0.225 : 0.225 * (1 - (x / w - 0.1) / 0.37) ** 0.8);
  shape(g, night ? '#1a2850' : '#7fa873', () => {
    g.moveTo(0, road);
    for (let i = 0; i <= 30; i++) g.lineTo((i / 30) * 0.47 * w, crest((i / 30) * 0.47 * w));
    g.lineTo(0.47 * w, road);
  });
  g.save();
  g.translate(w * 0.075, road - 0.215 * w);
  g.scale(w / 2100, w / 2100);
  paintColumn(g, night);
  g.restore();
  for (const [x, up] of [[0.02, 0.2], [0.13, 0.19], [0.175, 0.17], [0.235, 0.13]]) pine(g, p.leaf, x * w, road - up * w, 0.055 * w);
  for (const [i, up] of [0.158, 0.107, 0.054, 0.004].entries()) row(g, night, `row${i}`, (i % 2 ? 0.045 : 0.015) * w, w * (0.47 - up * 1.75), () => road - up * w, (w / 1080) * (1.75 + i * 0.28));
}

/** The hill's foot on the left, the river's edge on the right, and the trolley's rails. */
export function paintWaterfront(g: Ctx, p: Palette, w: number, at: (part: number) => number, span: number) {
  const night = p === HILL_NIGHT;
  poly(g, night ? '#1f3059' : '#93b578', 0, at(0.27), 0.475 * w, at(0.27), 0.43 * w, at(0.33), 0.2 * w, at(0.39), 0, at(0.41));
  row(g, night, 'near', 0.03 * w, 0.4 * w, (x) => at(0.335 - 0.03 * (x / w)), (w / 1080) * 3);
  // The river comes in under the docks
  const [bank, plank, gap] = night ? ['#101a3c', '#2f3a63', '#1c2750'] : ['#7d5a4a', '#c79a6c', '#a87c56'];
  const edge = [0.53, 0.268, 0.585, 0.35, 0.655, 0.44, 0.68, 0.525, 1, 0.555].map((v, i) => (i % 2 ? at(v) : v * w));
  poly(g, bank, ...edge.map((v, i) => (i % 2 ? v + 0.008 * span : v - 5)), w, at(0.268));
  poly(g, p.teal, ...edge, w, at(0.268));
  g.save();
  g.globalAlpha = night ? 0.4 : 0.6;
  for (const [x, y, l] of [[0.74, 0.285, 0.12], [0.8, 0.3, 0.16], [0.68, 0.315, 0.09], [0.78, 0.33, 0.1], [0.9, 0.345, 0.08], [0.68, 0.365, 0.06], [0.94, 0.38, 0.05]]) box(g, night ? p.orb : '#fbe3a0', (x - l / 2) * w, at(y), l * w, 5, 2.5);
  g.restore();
  // A boardwalk along the near side of the water
  poly(g, plank, 0.68 * w, at(0.528), w, at(0.558), w, at(0.585), 0.66 * w, at(0.555));
  for (let i = 0; i < 15; i++) line(g, gap, 2, () => { const x = 0.68 + i * 0.023; g.moveTo(x * w, at(0.528 + (x - 0.68) * 0.094)); g.lineTo((x - 0.018) * w, at(0.555 + (x - 0.68) * 0.09)); });
  for (const [x, y, size] of [[0.02, 0.625, 0.14], [0.97, 0.655, 0.13], [0.985, 0.85, 0.13]]) pine(g, x < 0.5 ? p.leaf : p.leaf2, x * w, at(y), size * span * 0.62);
  // Hydrangeas, which nobody planted this year and which came up anyway
  const d = dice(4, 'flowers');
  for (const [x, y] of [[0.045, 0.565], [0.33, 0.585], [0.03, 0.79], [0.315, 0.795], [0.7, 0.795], [0.965, 0.79]]) {
    dot(g, p.leaf, x * w, at(y), 0.026 * w);
    dot(g, p.leaf2, (x + 0.018) * w, at(y) + 4, 0.02 * w);
    for (let i = 0; i < 6; i++) dot(g, night ? '#5a6aa8' : ['#e2a299', '#8fa9d6', '#fbf0d2'][i % 3], (x - 0.018 + d.next() * 0.05) * w, at(y) + (d.next() - 0.7) * 0.036 * w, 0.0065 * w);
  }
}

type Paint = (g: Ctx, p: Palette, night: boolean) => void;

/** The film museum, in what used to be the jail. Somebody is at the window, standing very still. */
export const paintMuseum: Paint = (g, p, night) => {
  const [stone, light, dark] = night ? ['#4a5885', '#5d6b97', '#2f3b66'] : ['#d8c4a0', '#ecdcb8', '#b49a78'];
  oval(g, p.shade, 0, 0, 100, 8);
  box(g, stone, -90, -92, 180, 92, 2);
  for (const y of [-74, -52, -30, -12]) line(g, dark, 1, () => { g.moveTo(-90, y); g.lineTo(90, y); });
  box(g, light, -97, -100, 194, 12, 2);
  box(g, dark, -97, -89, 194, 3);
  poly(g, light, -40, -98, 0, -118, 40, -98);
  // Bars, and who's behind them
  const glass = night ? '#141d42' : '#4a4658';
  for (const x of [-76, 42]) {
    box(g, light, x - 4, -66, 42, 44, 2);
    box(g, glass, x, -62, 34, 36, 1);
    const [cx, wax] = [x + 17, night ? '#2f3b66' : '#8f8a8c'];
    if (x > 0) { box(g, wax, cx - 9, -42, 18, 16, 5); dot(g, wax, cx, -48, 6.5); line(g, wax, 4, () => { g.moveTo(cx + 7, -38); g.lineTo(cx + 13, -50); }); }
    line(g, p.metal, 2.2, () => { for (let i = 0; i < 5; i++) { g.moveTo(x + 3 + i * 7, -62); g.lineTo(x + 3 + i * 7, -26); } });
  }
  for (const x of [-27, 19]) box(g, light, x, -74, 8, 74, 1);
  box(g, p.ink, -17, -58, 34, 58, 2);
  // The barred door stands open, and there's a light on at the far end
  poly(g, night ? '#ffcf73' : p.gold, -5, -40, 6, -40, 13, 0, -12, 0);
  line(g, p.metal, 2.2, () => { for (const [x, y] of [[17, 0], [21, 2], [25, 4], [29, 6]]) { g.moveTo(x, y - 57); g.lineTo(x, y); } g.moveTo(17, -30); g.lineTo(29, -25); g.moveTo(17, -57); g.lineTo(29, -51); });
  box(g, p.red, -74, -88, 148, 21, 3);
  words(g, 'FILM MUSEUM', 0, -76.5, 16.5, p.cream);
  // A reel on the roof
  dot(g, p.metal, 0, -132, 23);
  dot(g, night ? p.rock2 : p.gold, 0, -132, 19);
  for (let i = 0; i < 5; i++) dot(g, p.metal, Math.cos(i * 1.257 - 1.57) * 11, -132 + Math.sin(i * 1.257 - 1.57) * 11, 4.8);
  dot(g, p.metal, 0, -132, 3);
  // Now showing
  box(g, p.trunk, -98, -44, 20, 32, 1);
  box(g, p.zombie, -96, -42, 16, 28, 1);
  dot(g, p.ink, -88, -32, 4.5);
  box(g, p.ink, -93, -26, 10, 10, 3);
};

/** Sheds on a pier, with boats behind. The sea lions on it come and go (`astoriaLoungers`). */
export const paintDocks: Paint = (g, p, night) => {
  const [wood, wood2] = night ? ['#222e58', '#33406c'] : ['#8a6450', '#bb9068'];
  g.save();
  g.globalAlpha = 0.45;
  box(g, night ? '#0d1536' : '#2c6f70', -100, -6, 200, 9, 4);
  g.restore();
  // Masts
  line(g, p.metal, 3, () => { g.moveTo(-74, -20); g.lineTo(-74, -122); g.moveTo(-74, -112); g.lineTo(-40, -40); g.moveTo(84, -20); g.lineTo(84, -104); g.moveTo(84, -96); g.lineTo(62, -40); });
  poly(g, p.gold, -74, -122, -74, -111, -58, -116);
  shape(g, night ? '#3a4676' : p.cream, () => { g.moveTo(-100, -44); g.lineTo(-44, -44); g.lineTo(-52, -20); g.lineTo(-92, -20); });
  box(g, p.teal, -98, -44, 54, 5, 1);
  // Two sheds
  box(g, p.red, -46, -84, 84, 62, 1);
  for (let x = -36; x < 38; x += 11) box(g, 'rgba(60,20,30,.2)', x, -84, 2, 62);
  poly(g, p.metal, -54, -80, -4, -112, 46, -80);
  box(g, wood, 38, -62, 46, 40, 1);
  poly(g, p.metal, 34, -58, 40, -76, 82, -76, 90, -58);
  box(g, p.ink, -30, -54, 34, 32, 1);
  line(g, p.cream, 2.5, () => { g.moveTo(-30, -54); g.lineTo(4, -22); g.moveTo(4, -54); g.lineTo(-30, -22); g.rect(-30, -54, 34, 32); });
  box(g, night ? LIT : '#5d5f72', 15, -52, 14, 14, 1);
  box(g, p.ink, 52, -48, 18, 26, 1);
  box(g, p.cream, -36, -80, 64, 20, 3);
  words(g, 'DOCKS', -4, -69, 17, '#a33d2c');
  // The pier
  for (const x of [-94, -62, -30, 2, 34, 66, 92]) box(g, wood, x - 3.5, -16, 7, 18, 2);
  box(g, wood2, -100, -22, 200, 9, 1);
  for (let x = -90; x < 100; x += 12) box(g, wood, x, -22, 1.6, 9);
};

/** The trolley's barn. His trolley is in by day, and the door's down by night. Your car stands on the other side of it. */
export const paintBarn: Paint = (g, p, night) => {
  const [wall, trim] = night ? ['#3a4a70', '#5d6f98'] : ['#bcd9cf', '#fbf0d2'];
  oval(g, p.shade, 0, 0, 98, 8);
  poly(g, wall, -86, 0, -86, -82, -5, -132, 76, -82, 76, 0);
  for (let x = -76; x < 76; x += 11) line(g, 'rgba(40,60,80,.16)', 1.6, () => { g.moveTo(x, 0); g.lineTo(x, -86 - (81 - Math.abs(x + 5)) * 0.55); });
  line(g, night ? '#22305c' : '#8a5560', 9, () => { g.moveTo(-92, -78); g.lineTo(-5, -132); g.lineTo(82, -78); });
  box(g, trim, -70, -74, 76, 74, 2);
  box(g, p.ink, -65, -69, 66, 69, 1);
  // Rails, out to the road
  line(g, p.metal, 3, () => { g.moveTo(-47, -2); g.lineTo(-51, 5); g.moveTo(-17, -2); g.lineTo(-13, 5); });
  if (night) for (let y = -69; y < -2; y += 13.6) box(g, p.metal, -65, y, 66, 11, 1);
  else {
    box(g, '#7d2f2f', -58, -58, 52, 54, 8);
    box(g, p.cream, -58, -58, 52, 9, 5);
    for (const x of [-54, -39, -24]) box(g, '#9cc4c0', x, -46, 13, 18, 2);
    box(g, p.gold, -58, -25, 52, 4);
    dot(g, '#ffe9a8', -32, -14, 5.5);
    box(g, p.metal, -60, -5, 56, 5, 2);
  }
  box(g, p.red, -52, -103, 94, 21, 3);
  words(g, 'TROLLEY', -5, -91.5, 16.5, p.cream);
  // The steering wheel he took off something, so it couldn't do any harm
  line(g, night ? p.rock2 : p.metal, 3.2, () => { g.arc(52, -76, 9, 0, Math.PI * 2); g.moveTo(43, -76); g.lineTo(61, -76); g.moveTo(52, -76); g.lineTo(52, -67); });
  line(g, p.red, 4, () => { g.moveTo(43, -85); g.lineTo(61, -67); });
};

/** The fish shop. The manager doesn't quite fit. */
export const paintFishShop: Paint = (g, p, night) => {
  const [wall, trim, line2] = night ? ['#46406f', '#8a7fae', '#38335e'] : ['#e2a299', '#fbf0d2', '#d18f87'];
  oval(g, p.shade, 0, 0, 100, 8);
  box(g, wall, -80, -96, 160, 96, 2);
  for (let y = -86; y < 0; y += 10) box(g, line2, -80, y, 160, 1.6);
  poly(g, night ? '#22305c' : '#5f6f7c', -90, -92, -70, -122, 70, -122, 90, -92);
  // The sign, and a fish that isn't so sure
  box(g, trim, -66, -118, 116, 23, 3);
  words(g, 'FRESH ENOUGH', -8, -105.5, 12.6, '#a33d2c');
  line(g, p.metal, 3, () => { g.moveTo(62, -120); g.lineTo(62, -138); });
  oval(g, p.teal, 60, -146, 25, 10.5);
  poly(g, p.teal, 80, -146, 97, -157, 93, -146, 97, -135);
  dot(g, p.cream, 45, -148, 3.8);
  dot(g, p.ink, 44, -148, 1.8);
  // An awning over the window
  const glass = night ? LIT : p.ink;
  box(g, glass, -68, -66, 78, 38, 2);
  for (const [i, x] of [-60, -44, -28, -12].entries()) {
    const c = night ? wall : ['#8fb4c4', '#d98d86', '#8fb4c4', p.gold][i];
    oval(g, c, x + 5, -45, 4.6, 10);
    poly(g, c, x, -31, x + 5, -38, x + 10, -31);
  }
  for (let i = 0; i < 6; i++) box(g, i % 2 ? p.cream : p.teal, -72 + i * 14.4, -76, 14.4, 15, 2);
  box(g, trim, -72, -29, 86, 6, 1);
  box(g, trim, 23, -69, 42, 69, 2);
  box(g, night ? LIT : p.ink, 27, -65, 34, 65, 1);
  // Crates of ice, buoys, and the end of the manager that's outside
  for (const [x, c] of [[-74, '#8fb4c4'], [-46, '#d98d86']] as const) { box(g, p.trunk, x, -15, 25, 15, 1); box(g, '#dbe9ea', x + 2, -19, 21, 6, 3); oval(g, c, x + 12, -19, 8, 3); }
  line(g, p.metal, 1.6, () => { g.moveTo(74, -66); g.lineTo(74, -44); });
  oval(g, p.red, 74, -39, 6, 8.5);
  box(g, p.cream, 68.5, -41, 11, 4);
  const fur = night ? '#101a3a' : '#6a4a40';
  shape(g, fur, () => { g.moveTo(30, 0); g.lineTo(30, -26); g.bezierCurveTo(50, -34, 66, -18, 78, -9); g.quadraticCurveTo(90, -17, 97, -13); g.quadraticCurveTo(91, -7, 97, 1); g.quadraticCurveTo(86, 2, 76, 0); });
};

/** The way up to camp: the Column, and your tent at its foot. */
export const paintHillCamp: Paint = (g, p, night) => {
  shape(g, night ? '#22345f' : '#93b578', () => { g.moveTo(-92, 0); g.bezierCurveTo(-70, -34, 40, -36, 92, 0); });
  pine(g, p.leaf, -72, -4, 74);
  g.save();
  g.translate(-22, -16);
  g.scale(0.42, 0.42);
  paintColumn(g, night);
  g.restore();
  g.save();
  g.translate(40, -30);
  g.scale(1.55, 1.55);
  paintThing(g, 'tent', p, night);
  g.restore();
};

/** A tour bus, left in a hurry with everybody's luggage. The free scavenging spot. */
export const paintTourBus: Paint = (g, p, night) => {
  const [body, band] = night ? ['#4d4a86', '#8a7038'] : ['#5f86a8', '#efb765'];
  oval(g, p.shade, 0, 0, 96, 7);
  shape(g, body, () => { g.roundRect(-84, -84, 160, 74, 12); });
  box(g, p.cream, -78, -88, 146, 7, 3);
  const glass = night ? '#141d42' : '#4a4658';
  for (const x of [-76, -48, -20]) box(g, glass, x, -74, 24, 24, 3);
  poly(g, p.cream, -46, -74, -30, -74, -40, -60, -46, -56); // a broken one
  box(g, glass, 38, -74, 34, 28, 5);
  // The door never shut again
  box(g, p.ink, 11, -74, 22, 64, 2);
  box(g, band, -84, -44, 93, 24);
  words(g, 'SEE THE SETS!', -37, -31.5, 11.4, '#3a2838');
  dot(g, night ? '#5d5a86' : '#ffe9a8', 70, -26, 4.5);
  for (const x of [-52, 50]) { shape(g, p.ink, () => g.arc(x, -9, 14, Math.PI, 0)); dot(g, p.ink, x, -9, 11); dot(g, p.rock2, x, -9, 5); box(g, p.ink, x - 14, -3, 28, 4, 2); } // flat
  // The luggage
  box(g, p.red, 4, -17, 27, 18, 3);
  line(g, p.metal, 2.4, () => { g.moveTo(12, -17); g.lineTo(12, -22); g.lineTo(22, -22); g.lineTo(22, -17); });
  box(g, p.cream, 4, -10, 27, 3);
  box(g, p.teal, -27, -12, 24, 13, 3);
  poly(g, p.cream, -26, -12, -4, -12, -1, -22, -23, -24); // open
  poly(g, p.gold, -20, -12, -14, -19, -8, -12);
  box(g, p.trunk, 74, -22, 16, 23, 2);
  box(g, p.gold, 74, -14, 16, 3);
};

/** The road out. Shut, about forty sea lions are asleep on it. */
export const paintSealedRoad = (g: Ctx, p: Palette, night: boolean, open: boolean) => {
  if (!open) {
    const d = dice(6, 'heap');
    for (const [r, y] of [-31, -23, -15, -7, 1].entries()) {
      const many = 6 + (r % 2);
      for (let i = 0; i < many; i++) paintSleeper(g, night, (i - (many - 1) / 2) * (15 + r * 1.3) + d.next() * 5, y, 0.5 + r * 0.05, d.next() < 0.5 ? 1 : -1, !night && d.next() < 0.14, d.below(3));
    }
    return;
  }
  box(g, p.trunk, 48, -48, 4, 48);
  poly(g, GREEN[night ? 'night' : 'day'], 26, -56, 70, -56, 82, -45, 70, -34, 26, -34);
  line(g, p.cream, 4, () => { g.moveTo(35, -45); g.lineTo(66, -45); g.moveTo(59, -51); g.lineTo(66, -45); g.lineTo(59, -39); });
};

/** The road out from up close, for the scene where Cumin clears it (src/scenes/Clear.ts). `d`: how near, from 0 at the far end to 1 at the bottom. All in parts of the width. */
export const ROAD_OUT = { mid: 0.43, half: (d: number) => 0.055 + 0.36 * d, bank: (d: number) => 0.53 + 0.44 * d };
export function paintRoadOut(g: Ctx, w: number, h: number, horizon: number, p: Palette, night: boolean) {
  paintRiverfront(g, w, h, horizon, p, night);
  const { mid, half, bank } = ROAD_OUT;
  const y = (d: number) => horizon + (h - horizon) * d;
  for (let i = 0; i < 6; i++) box(g, i % 2 ? p.floor2 : p.floor, 0, y(i / 6), w, (h - horizon) / 6 + 1);
  poly(g, night ? '#101a3c' : '#7d5a4a', bank(0) * w - 5, horizon, bank(1) * w - 22, h, w, h, w, horizon);
  poly(g, p.teal, bank(0) * w, horizon, bank(1) * w, h, w, h, w, horizon);
  g.save();
  g.globalAlpha = night ? 0.4 : 0.6;
  for (const [x, d, l] of [[0.74, 0.04, 0.14], [0.86, 0.09, 0.16], [0.7, 0.15, 0.08], [0.9, 0.2, 0.12], [0.8, 0.29, 0.1], [0.93, 0.38, 0.09], [0.84, 0.47, 0.07], [0.95, 0.58, 0.06]]) box(g, night ? p.orb : '#fbe3a0', (x - l / 2) * w, y(d), l * w, 6, 3);
  g.restore();
  poly(g, p.road, (mid - half(0)) * w, horizon, (mid + half(0)) * w, horizon, (mid + half(1)) * w, h, (mid - half(1)) * w, h);
  for (let d = 0.02; d < 1; d *= 1.55) {
    const [a, b] = [d, d * 1.27];
    poly(g, p.line, (mid - 0.004 - a * 0.012) * w, y(a), (mid + 0.004 + a * 0.012) * w, y(a), (mid + 0.004 + b * 0.012) * w, y(b), (mid - 0.004 - b * 0.012) * w, y(b));
  }
  // The sign, which has been telling them for a while
  g.save();
  g.translate(0.15 * w, y(0.23));
  g.scale(w / 400, w / 400);
  box(g, p.trunk, -2, -44, 4, 44);
  box(g, GREEN[night ? 'night' : 'day'], -36, -62, 72, 24, 3);
  words(g, 'PORTLAND', 0, -49.5, 11.5, p.cream);
  g.restore();
  for (const [x, d, size] of [[0.02, 0.09, 0.11], [0.015, 0.42, 0.2]]) pine(g, p.leaf, x * w, y(d), size * w);
}

/** Where a sea lion can lie: in the road, or on something that isn't theirs. */
const PLACES: Pick<Lounger, 'on' | 'x' | 'y'>[] = [
  { x: -0.3, y: 0.4 }, { x: 0.45, y: 0.435 }, { x: -0.5, y: 0.485 }, { x: 0.35, y: 0.55 }, { x: -0.4, y: 0.6 }, { x: 0.55, y: 0.64 }, { x: -0.6, y: 0.7 }, { x: 0.5, y: 0.77 }, { x: -0.55, y: 0.82 }, { x: 0.6, y: 0.88 },
  { on: 'wreck', x: -50, y: -87 }, { on: 'wreck', x: 28, y: -87 }, { on: 'garage', x: 40, y: -50 },
  { on: 'raid2', x: -76, y: -21 }, { on: 'raid2', x: -6, y: -21 }, { on: 'raid2', x: 34, y: -21 }, { on: 'raid2', x: 78, y: -21 }, { on: 'raid2', x: 62, y: -75 },
];
/** The sea lions in the street this half-day. Each has moved by the next one. */
export function astoriaLoungers(t: Trip): Lounger[] {
  const night = isNight(t.half);
  const d = dice(t.seed, `sea lions${t.half}`);
  return lying(t.seed, t.half, PLACES.length, 8).map((i) => {
    const [size, way, up, coat] = [0.9 + d.next() * 0.15, d.next() < 0.5 ? 1 : -1, d.next() < (night ? 0.1 : 0.4), d.below(3)] as const;
    const place = PLACES[i].on === 'garage' && t.fitted.includes('rack') ? { ...PLACES[i], y: -66 } : PLACES[i]; // on top of the luggage
    return { ...place, paint: (g, awake) => paintSleeper(g, night, 0, 0, size, way, up || awake, coat) };
  });
}

/** What the trolley driver can add to the car, for its item card and the menu. About 60 across. */
export const FITTING_CARDS: Record<Fitting, (g: Ctx, p: Palette) => void> = {
  heater(g, p) {
    // The stove out of a trolley, with a cat-sized cushion in front
    line(g, p.rock, 7, () => { g.moveTo(-6, -14); g.lineTo(-6, -31); });
    box(g, p.ink, -22, -16, 32, 6, 2);
    shape(g, p.rock2, () => { g.moveTo(-18, -11); g.quadraticCurveTo(-29, 4, -18, 19); g.lineTo(6, 19); g.quadraticCurveTo(17, 4, 6, -11); g.closePath(); });
    for (const x of [-15, 0]) box(g, p.ink, x, 18, 4, 8, 1);
    box(g, p.ink, -15, -4, 18, 15, 3);
    poly(g, p.red, -13, 9, -11, 0, -8, 4, -5, -3, -2, 4, 0, 1, 1, 9);
    poly(g, p.gold, -10, 9, -8, 5, -5, 2, -3, 6, -2, 9);
    oval(g, p.teal, 20, 23, 13, 5);
    oval(g, p.cream, 20, 21, 8, 2.6);
  },
  rack(g, p) {
    box(g, '#7d2f2f', -29, -16, 23, 23, 3);
    box(g, p.cream, -20, -16, 3, 23);
    box(g, p.cloth2, -3, -23, 18, 30, 2);
    line(g, p.trunk, 2, () => { for (const y of [-14, -4]) { g.moveTo(-3, y); g.lineTo(15, y); } });
    dot(g, p.ink, 24, -2, 9);
    dot(g, p.metal, 24, -2, 4);
    line(g, p.ink, 4.5, () => { g.moveTo(-34, 9); g.lineTo(35, 9); for (const x of [-26, 0, 27]) { g.moveTo(x, 9); g.lineTo(x, 20); } });
  },
  seat(g, p) {
    // A mattress, rolled out, and a pillow
    box(g, '#d98d86', -31, -2, 62, 18, 6);
    for (const x of [-20, -7, 6, 19]) box(g, '#fff6dc', x, -2, 4, 18);
    box(g, p.teal, -29, -13, 22, 13, 6);
    box(g, p.rock2, -31, 15, 62, 4, 2);
  },
};

// ---- The camp ----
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

// ---- Inside the film museum ----
/** A figure from the zombie movies, on its stand, in one of four costumes. Wax and real ones look just the same, until `awake`.
 *  `way`: seen from the front, the side (facing right) or behind. Without a `stand` it's one that has come alive. */
export const COSTUMES = 4;
export function paintFigure(g: Ctx, p: Palette, costume: number, way: 'front' | 'side' | 'back', awake: boolean, stand = true) {
  const [cloth, trim] = [[p.trunk, p.gold], [p.cream, p.rock2], [p.red, p.gold], [p.ink, p.cream]][costume]; // sheriff, bride, usher, count
  const skin = p.zombie;
  oval(g, p.shade, 0, 20, stand ? 18 : 14, 6);
  if (stand) {
    oval(g, p.metal, 0, 18.5, 17, 6);
    oval(g, p.gold, 0, 16, 17, 6);
    oval(g, p.red, 0, 15.5, 14, 4.6);
    g.save();
    g.translate(0, -4);
  }
  if (costume === 1) poly(g, cloth, -8, 0, 8, 0, 12, 19, -12, 19);
  else for (const x of [-7, 1]) box(g, costume === 0 ? '#5b6a8a' : p.ink, x, 8, 6, 11, 2);
  if (costume === 3) poly(g, p.red, -9, -6, 9, -6, 13, 14, -13, 14);
  if (way === 'back') box(g, skin, 7, -4, 5, 12, 2.5);
  box(g, cloth, -9, -6, 18, 16, 5);
  if (way === 'back') box(g, skin, -12, -4, 5, 12, 2.5);
  else {
    if (way === 'side') for (const [x, y] of [[5, -4], [3, 2]]) box(g, skin, x, y, 15, 5, 2.5);
    else for (const x of [-13, 8]) box(g, skin, x, -3, 5, 13, 2.5);
    if (costume === 0) dot(g, trim, -4, 0, 2.8); // his star
    if (costume === 2) for (const y of [-2, 2, 6]) dot(g, trim, -1, y, 1.4);
    if (costume === 3) poly(g, trim, -4, -6, 4, -6, 0, 5);
  }
  dot(g, skin, 0, -13, 9.5);
  if (way !== 'back') {
    const eyes = way === 'side' ? [-0.5, 6] : [-3.6, 3.6];
    // Painted on, or not
    for (const x of eyes) {
      if (awake) { dot(g, '#fff6dc', x, -14, 3.4); dot(g, '#d9573f', x + (way === 'side' ? 0.8 : 0), -13.8, 1.5); }
      else box(g, p.ink, x - 2, -14.4, 4, 1.8, 0.8);
    }
    box(g, p.ink, (eyes[0] + eyes[1]) / 2 - 3, -8.6, 6, awake ? 3.2 : 1.6, 0.8);
  }
  if (costume === 0) { oval(g, cloth, 0, -20, 15, 3.6); box(g, cloth, -8, -29, 16, 10, 4); box(g, trim, -8, -22.5, 16, 2.5); }
  if (costume === 1) { if (way === 'back') box(g, cloth, -10.5, -23, 21, 26, 7); else { box(g, cloth, -12, -20, 5, 22, 2.5); oval(g, cloth, 0, -21, 10, 4.5); } for (const x of [-6, 0, 6]) dot(g, p.gold, x, -23, 2.3); }
  if (costume === 2) { box(g, cloth, -8, -26, 16, 8, 2); box(g, trim, -8, -20, 16, 2.4); }
  if (costume === 3) { if (way === 'back') dot(g, p.ink, 0, -13.5, 9.6); else poly(g, p.ink, -10, -13, -9, -20, -2, -24, 5, -23, 10, -14, 5, -18, 1, -15, -4, -19); }
  if (stand) g.restore();
}
/** A cell's door: bars you can see through, with a lock on them. */
export function paintBars(g: Ctx, p: Palette) {
  box(g, 'rgba(20,14,40,.35)', -25, -25, 50, 50);
  for (const x of [-20, -10, 0, 10, 20]) box(g, p.metal, x - 2, -27, 4, 51, 1.5);
  for (const y of [-27, 16]) box(g, p.metal, -25, y, 50, 5, 1);
  box(g, p.gold, -7, -5, 14, 13, 2);
  dot(g, p.ink, 0, 1, 2.6);
}
