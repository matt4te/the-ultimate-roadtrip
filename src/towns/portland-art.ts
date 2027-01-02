// How Portland looks: greens that nobody has cut back, its street with bikes on everything, and the rose garden you camp in, walled in by its hedges. In the style of src/art.ts.
import { box, DAY, dot, line, NIGHT, oval, paintThing, poly, shape, type Ctx, type Palette } from '../art.ts';
import { paintRecordBike } from '../favors.ts';
import { besideThing, pathTo, type Camp, type Thing } from '../rules/camp.ts';
import { dice } from '../rules/dice.ts';

const GREEN_DAY: Palette = {
  ...DAY, sky: ['#8cc2ae', '#aed2b0', '#d2deb0', '#f0e0aa', '#f9ebc6'], orb: '#ef9a5c', halo: 'rgba(250,205,120,.4)', far: '#93b9a0', mid: '#659a7c', near: '#3f7560', road: '#544c58',
  floor: '#b9c283', floor2: '#b0ba7b', edge: '#2f5f4b', shade: 'rgba(38,62,52,.3)', leaf: '#3d7c59', leaf2: '#639f69',
};
const GREEN_NIGHT: Palette = {
  ...NIGHT, sky: ['#132445', '#193355', '#234764', '#326070', '#4d7c7c'], orb: '#f6ecca', halo: 'rgba(243,235,200,.2)', far: '#2b5264', mid: '#1f4153', near: '#163142', road: '#1c2139',
  floor: '#4f6d78', floor2: '#496671', edge: '#12303a', shade: 'rgba(8,20,32,.42)', leaf: '#23525a', leaf2: '#36706c',
};
export const greenPalette = (night: boolean) => (night ? GREEN_NIGHT : GREEN_DAY);

/** Each color of rose: the petals, and the folds in them. */
const ROSES = { day: [['#d9485a', '#a92f49'], ['#f0a0a4', '#d3737f'], ['#fbe9c8', '#e0bf90'], ['#f2b65c', '#d58a3c']], night: [['#a8405f', '#7b2a4c'], ['#b9809c', '#8c5a7e'], ['#cfcad0', '#9a98b0'], ['#c08f62', '#94664e']] };
/** What comes down when you look up at them (src/settle.ts). */
export const PETALS = [0xd9485a, 0xf0a0a4, 0xfbe9c8, 0xf2b65c];

export function rose(g: Ctx, night: boolean, x: number, y: number, r: number, color: number) {
  const [petal, fold] = ROSES[night ? 'night' : 'day'][color];
  for (let i = 0; i < 5; i++) dot(g, petal, x + Math.cos(i * 1.257 - 1.57) * r * 0.45, y + Math.sin(i * 1.257 - 1.57) * r * 0.45, r * 0.62);
  line(g, fold, r * 0.2, () => {
    g.arc(x, y, r * 0.24, 0.4, 4.4);
    g.moveTo(x + r * 0.58, y - r * 0.05);
    g.arc(x, y, r * 0.58, -0.1, 1.9);
    g.moveTo(x - r * 0.56, y + r * 0.1);
    g.arc(x, y, r * 0.57, 2.95, 4.5);
  });
}

/** Leaves all over a patch: dark ones, then light ones. */
function leaves(g: Ctx, p: Palette, seed: string, x: number, y: number, w: number, h: number, many: number, size: number) {
  const d = dice(3, seed);
  for (let i = 0; i < many; i++) {
    const [lx, ly] = [x + d.next() * w, y + d.next() * h];
    oval(g, d.next() < 0.45 ? p.edge : p.leaf2, lx, ly, size * (0.8 + d.next() * 0.5), size * 0.5, d.next() * 3);
  }
}

/** Where the roses are on each kind of hedge: x, y, size and color. The first has none. */
export const HEDGES = 7;
const BLOOMS: readonly (readonly [number, number, number, number][])[] = [
  [],
  [[-13, -18, 6.5, 0], [9, -3, 5.5, 0], [15, -25, 4.5, 0]],
  [[12, -20, 6.5, 1], [-10, -5, 5.5, 1], [-17, -27, 4, 2]],
  [[-4, -23, 6, 3]],
  [[15, -12, 6, 2], [-15, -14, 6.5, 0]],
  [[-16, 4, 6, 2], [-5, 9, 4.5, 2]],
  [[8, 2, 7, 3], [-12, -16, 5, 1], [18, 9, 4.5, 3]],
];

/** A piece of hedge, taller than you, which joins up with those beside, behind and before it. */
function paintHedge(g: Ctx, p: Palette, night: boolean, kind: number) {
  box(g, p.leaf, -26, -27, 52, 52, 4);
  for (const [x, r] of [[-21, 4.5], [-12, 5.5], [-3, 4], [6, 5.5], [15, 4.5], [22, 4]]) dot(g, p.leaf, x, 23, r);
  for (const [x, y, r] of [[-19, -25, 6.5], [-8, -27, 6], [4, -25, 7], [16, -27, 5.5], [23, -24, 4]]) dot(g, p.leaf, x, y, r);
  leaves(g, p, `hedge${kind}`, -23, -29, 46, 52, 30, 4);
  for (const [x, y, r, color] of BLOOMS[kind]) {
    oval(g, p.leaf2, x - r, y + r * 0.6, r * 0.6, r * 0.35, 0.6);
    oval(g, p.leaf2, x + r, y + r * 0.5, r * 0.6, r * 0.35, -0.6);
    rose(g, night, x, y, r, color);
  }
}

/** More hedge, over the whole screen, so there's no way to see out. */
export function paintBeyond(g: Ctx, w: number, h: number, p: Palette, clear: number, board: { x: number; y: number; w: number; h: number }) {
  const night = p === GREEN_NIGHT;
  box(g, p.leaf, 0, 0, w, h);
  leaves(g, p, 'beyond', 0, 0, w, h, (w * h) / 80, 4);
  // Darker behind the header, so it can be read
  const c = g.createLinearGradient(0, clear * 0.75, 0, clear + 40);
  c.addColorStop(0, p.edge);
  c.addColorStop(1, `${p.edge}00`);
  g.save();
  g.globalAlpha = 0.8;
  g.fillStyle = c;
  g.fillRect(0, 0, w, h);
  g.restore();
  const d = dice(8, 'beyond');
  for (let i = 0; i < (w * h) / 5200; i++) {
    const [x, y, r, kind] = [d.next() * w, clear + d.next() * (h - clear), 4.5 + d.next() * 2, d.below(4)];
    // None half under the edge of the board
    const m = r * 1.8;
    if (x > board.x - m && x < board.x + board.w + m && y > board.y - m && y < board.y + board.h + m) continue;
    rose(g, night, x, y, r, kind);
  }
}

/** Grass, a brick path from the gap in the hedge to your tent, and petals that nobody sweeps up. */
export function paintGarden(g: Ctx, c: Camp, p: Palette, seed: number) {
  const night = p === GREEN_NIGHT;
  const [w, h] = [c.w * 50, c.h * 50];
  const [gap, tent] = [besideThing(c, 'sign')[0], besideThing(c, 'tent')];
  const ways = gap ? tent.map((s) => pathTo(c, gap, s)).filter((way) => way !== null).sort((a, b) => a.length - b.length) : [];
  const [brick, brick2, mortar] = night ? ['#6b5a72', '#5f5069', '#4c5f6c'] : ['#cf9078', '#c07f6b', '#a9a678'];
  const d = dice(seed, 'petals');
  for (const { x, y } of gap && ways[0] ? [gap, ...ways[0]] : []) {
    box(g, mortar, x * 50, y * 50, 50, 50, 5);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 3; i++) {
        if (d.next() < 0.1) continue; // one that's gone, and grass where it was
        const off = row % 2 ? 0 : -8;
        const [a, b] = [Math.max(1.5, 1.5 + i * 16.5 + off), Math.min(48.5, 16 + i * 16.5 + off + (i === 2 && off ? 9 : 0))];
        box(g, d.next() < 0.5 ? brick : brick2, x * 50 + a, y * 50 + 1.5 + row * 12.2, b - a, 10.4, 1.5);
      }
  }
  // The foot of each hedge, and its shadow
  c.cells.forEach((t, i) => {
    if (t !== 'tree' || i + c.w >= c.cells.length || c.cells[i + c.w] === 'tree') return;
    const [x, y] = [(i % c.w) * 50, Math.floor(i / c.w) * 50 + 50];
    box(g, p.shade, x, y, 53, 13, 3);
    box(g, p.edge, x, y - 4, 50, 11, 2);
  });
  for (let i = 0; i < 34; i++) {
    const [x, y] = [56 + d.next() * (w - 112), 62 + d.next() * (h - 124)];
    if (i % 3) line(g, p.leaf2, 1.6, () => { g.moveTo(x - 3, y - 5); g.lineTo(x, y); g.lineTo(x + 3, y - 6); });
    else for (const [dx, dy] of [[0, 0], [7, 4], [-5, 6]]) oval(g, ROSES[night ? 'night' : 'day'][i % 4][0], x + dx, y + dy, 2.6, 1.6, d.next() * 3);
  }
}

export function paintGardenThing(g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number, kind: number) {
  if (thing === 'tree') paintHedge(g, p, night, kind);
  else if (thing === 'rock') {
    // A rose bush, with the label it had when there was still somebody to read it
    oval(g, p.shade, 3, 17, 23, 6);
    for (const [x, y, r] of [[-11, 5, 11], [11, 4, 11.5], [0, -5, 13], [0, 9, 11]]) dot(g, p.leaf, x, y, r);
    leaves(g, p, 'bush', -16, -13, 32, 28, 15, 3.6);
    for (const [x, y, r] of [[-10, 0, 6], [8, -9, 6.5], [12, 6, 5], [-3, -14, 4.5]]) rose(g, night, x, y, r, 1);
    box(g, p.trunk, -8.5, 13, 2, 8);
    box(g, p.cream, -14, 9, 13, 7, 1.5);
    line(g, p.metal, 1, () => { g.moveTo(-11.5, 11.4); g.lineTo(-3.5, 11.4); g.moveTo(-11.5, 13.6); g.lineTo(-6, 13.6); });
  } else if (thing === 'stump') {
    // A sundial, with a rose on its way up it
    const [stone, dark] = night ? ['#8a97a8', '#64748a'] : ['#e6dcc0', '#b9ae92'];
    oval(g, p.shade, 3, 18, 17, 5);
    box(g, dark, -11, 12, 22, 7, 2);
    shape(g, stone, () => { g.moveTo(-6, 13); g.quadraticCurveTo(-3, 4, -6, -6); g.lineTo(6, -6); g.quadraticCurveTo(3, 4, 6, 13); });
    oval(g, dark, 0, -6, 16, 7);
    oval(g, stone, 0, -8, 16, 7);
    line(g, dark, 1.2, () => { for (const a of [0.3, 0.9, 1.57, 2.2, 2.85]) { g.moveTo(Math.cos(a) * 10, -8 + Math.sin(a) * 4.3); g.lineTo(Math.cos(a) * 13.5, -8 + Math.sin(a) * 5.8); } });
    shape(g, p.metal, () => { g.moveTo(-1, -7); g.lineTo(9, -9); g.lineTo(-1, -20); });
    line(g, p.leaf, 2, () => { g.moveTo(-9, 18); g.quadraticCurveTo(9, 10, -3, 2); g.quadraticCurveTo(-9, -2, -12, -4); });
    rose(g, night, -12, -6, 5, 0);
    rose(g, night, 5, 9, 3.6, 0);
  } else paintThing(g, thing, p, night, bike);
}

// ---- The street ----
type Paint = (g: Ctx, p: Palette, night: boolean) => void;
const LIT = '#ffcf73';
const BIKE_COLORS = { day: ['#d9573f', '#3f8a86', '#efb765', '#5f86a8', '#8a5f86', '#f8e3b8'], night: ['#8f4a58', '#2f6f78', '#a8854f', '#40608f', '#5f4a7c', '#8f97a8'] };

function words(g: Ctx, text: string, x: number, y: number, size: number, color: string) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}

/** The little one that holds up all the others: pink, with streamers, on (0, 0), in the same units as the rest. */
export function paintSmallBike(g: Ctx, p: Palette) {
  const night = p === GREEN_NIGHT;
  const [pink, dark] = night ? ['#c96a92', '#8f4a70'] : ['#f07fa2', '#c95880'];
  for (const x of [-13, 13]) { line(g, p.ink, 3.4, () => g.arc(x, -10, 9, 0, Math.PI * 2)); dot(g, p.cream, x, -10, 3); }
  line(g, pink, 5, () => { g.moveTo(-13, -10); g.lineTo(-6, -22); g.quadraticCurveTo(2, -14, 9, -24); g.moveTo(13, -10); g.lineTo(8, -31); });
  line(g, p.ink, 4, () => { g.moveTo(-12, -26); g.lineTo(-2, -26); g.moveTo(4, -32); g.lineTo(12, -31); });
  for (const [x, y, c] of [[-1, -25, p.cream], [0, -22, p.gold], [2, -20, dark]] as const) line(g, c, 1.8, () => { g.moveTo(4, -32); g.quadraticCurveTo(x, -31, x - 1, y); });
}
/** How many colors of bike there are, and the room one takes up, handlebars and all. */
export const BIKES = 6;
export const BIKE = { w: 50, h: 42 };
/** One of the city's bikes, its wheels on (x, y), about 45 wide. `color`: which of six. */
export function parked(g: Ctx, p: Palette, x: number, y: number, size: number, color: number, turn = 0, way: 1 | -1 = 1) {
  const colors = BIKE_COLORS[p === GREEN_NIGHT ? 'night' : 'day'];
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(size * way, size);
  for (const wx of [-13, 13]) line(g, p.ink, 3, () => g.arc(wx, -10, 9.5, 0, Math.PI * 2));
  line(g, colors[color % colors.length], 3.6, () => { g.moveTo(-13, -10); g.lineTo(-5, -24); g.lineTo(9, -24); g.lineTo(0, -10); g.closePath(); g.moveTo(-6, -27); g.lineTo(0, -10); g.moveTo(13, -10); g.lineTo(8, -31); });
  line(g, p.ink, 3.4, () => { g.moveTo(4, -32); g.lineTo(12, -30); g.moveTo(-11, -28); g.lineTo(-2, -28); });
  dot(g, p.metal, 0, -10, 3);
  g.restore();
}

/** A street tree standing on (x, y), about 100 wide and 150 tall: round, and overdue for a trim. */
export function tree(g: Ctx, p: Palette, x: number, y: number, s: number, seed: string) {
  box(g, p.trunk, x - 5 * s, y - 70 * s, 10 * s, 70 * s, 2);
  for (const [dx, dy, r] of [[-27, -80, 24], [27, -78, 25], [0, -110, 32], [-13, -76, 23], [15, -96, 26]]) dot(g, p.leaf, x + dx * s, y + dy * s, r * s);
  const d = dice(2, seed);
  for (let i = 0; i < 18; i++) dot(g, p.leaf2, x + (d.next() - 0.55) * 74 * s, y - (70 + d.next() * 60) * s, (3 + d.next() * 5) * s);
}

/** A trail of ivy from (x, y) down, `long`. */
function ivy(g: Ctx, p: Palette, x: number, y: number, long: number, seed: string) {
  const d = dice(5, seed);
  for (let i = 0; i < long; i += 4) oval(g, d.next() < 0.5 ? p.leaf : p.leaf2, x + (d.next() - 0.5) * 9, y + i, 4.6, 3.2, d.next() * 3);
}

/** Down the street: the mountain, wooded hills, and the tall green bridge that the road goes over. */
export function paintGreenCity(g: Ctx, w: number, h: number, road: number, p: Palette, night: boolean) {
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (road * 0.92 * i) / 5, w, h);
  });
  const d = dice(7, 'stars');
  if (night) for (let i = 0; i < 90; i++) dot(g, `rgba(255,255,255,${0.3 + d.next() * 0.6})`, d.next() * w, d.next() * road * 0.75, 1.2 + d.next() * 2.4);
  const [ox, oy] = [w * 0.79, road - 0.19 * w];
  dot(g, p.halo, ox, oy, w * 0.11);
  dot(g, p.orb, ox, oy, w * 0.07);
  const m = (c: string, ...pts: number[]) => poly(g, c, 0, road, ...pts.map((v, i) => (i % 2 ? road - v * w : v * w)), w, road);
  // The mountain, with snow on it all year
  poly(g, p.far, 0.0 * w, road - 0.06 * w, 0.13 * w, road - 0.15 * w, 0.21 * w, road - 0.235 * w, 0.235 * w, road - 0.232 * w, 0.31 * w, road - 0.15 * w, 0.46 * w, road - 0.05 * w);
  poly(g, night ? '#9fb3c4' : '#fff6e2', 0.163 * w, road - 0.185 * w, 0.21 * w, road - 0.235 * w, 0.235 * w, road - 0.232 * w, 0.279 * w, road - 0.184 * w, 0.252 * w, road - 0.176 * w, 0.236 * w, road - 0.195 * w, 0.214 * w, road - 0.172 * w, 0.192 * w, road - 0.193 * w);
  m(p.mid, 0, 0.085, 0.16, 0.06, 0.36, 0.09, 0.6, 0.065, 0.82, 0.1, 1, 0.08);
  // The bridge, end on: two pointed arches, one far behind the other, and the cables coming down on both sides
  const steel = night ? '#2c6470' : '#5f9f84';
  const c = w / 2;
  line(g, steel, 0.006 * w, () => { for (const s of [-1, 1]) { g.moveTo(c + s * 0.062 * w, road - 0.2 * w); g.quadraticCurveTo(c + s * 0.16 * w, road - 0.06 * w, c + s * 0.36 * w, road - 0.02 * w); } });
  line(g, steel, 0.0028 * w, () => { for (const s of [-1, 1]) for (const [x, y] of [[0.09, 0.143], [0.125, 0.1], [0.165, 0.07], [0.21, 0.05]]) { g.moveTo(c + s * x * w, road - y * w); g.lineTo(c + s * x * w, road); } });
  for (const [k, color] of [[0.55, night ? '#214c5e' : '#84b79a'], [1, steel]] as const) {
    const [half, tall] = [0.066 * w * k, 0.225 * w * k];
    for (const s of [-1, 1]) {
      poly(g, color, c + s * half, road, c + s * half * 0.88, road - tall * 0.9, c + s * half * 0.8, road - tall, c + s * half * 0.72, road - tall * 0.9, c + s * half * 0.7, road);
    }
    // The arches between its legs
    for (const [y, t] of [[0.42, 0.1], [0.74, 0.09]]) shape(g, color, () => {
      g.moveTo(c - half * 0.8, road - tall * (y + t)); g.lineTo(c + half * 0.8, road - tall * (y + t)); g.lineTo(c + half * 0.8, road - tall * (y - 0.12));
      g.quadraticCurveTo(c + half * 0.66, road - tall * y, c, road - tall * (y + t * 0.75)); g.quadraticCurveTo(c - half * 0.66, road - tall * y, c - half * 0.8, road - tall * (y - 0.12));
    });
  }
  // Roofs, just showing out of the trees
  const e = dice(4, 'roofs');
  const walls = night ? ['#37506b', '#4a4a70', '#3a5a5e'] : ['#e6b45e', '#7fa6b0', '#cf7f63'];
  for (let i = 0; i < 9; i++) {
    const x = (i < 5 ? 0.01 + i * 0.075 : 0.63 + (i - 5) * 0.1) * w;
    const y = road - (0.045 + e.next() * 0.03) * w;
    box(g, walls[i % 3], x, y, 0.055 * w, 0.07 * w);
    poly(g, night ? '#1b2c48' : '#6b5560', x - 0.009 * w, y + 2, x + 0.0275 * w, y - 0.034 * w, x + 0.064 * w, y + 2);
    if (!night || i % 3 === 0) box(g, night ? LIT : '#56606a', x + 0.02 * w, y + 0.008 * w, 0.015 * w, 0.017 * w, 2);
  }
  for (const [color, up, r] of [[p.near, 0.02, 0.03], [p.leaf, 0, 0.028]] as const)
    for (let x = 0; x < w; x += 0.042 * w) if (Math.abs(x - c) > 0.085 * w) dot(g, color, x, road - (up + e.next() * 0.014) * w, (r + e.next() * 0.012) * w);
}

/** Grass over the curbs, trees on both sides, and bikes against all of it. */
export function paintLeafyStreet(g: Ctx, p: Palette, w: number, at: (part: number) => number, span: number) {
  const night = p === GREEN_NIGHT;
  const half = (part: number) => 26 + (170 * (at(part) - at(0.27))) / (at(1.0) - at(0.27));
  // The sidewalks, and the grass that is winning
  const walk = night ? '#5b6f80' : '#d8cda0';
  for (const s of [-1, 1]) poly(g, walk, w / 2 + s * half(0.27), at(0.27), w / 2 + s * half(1) * 1.02, at(1), w / 2 + s * (half(1) * 1.02 + 0.05 * w), at(1), w / 2 + s * (half(0.27) + 0.012 * w), at(0.27));
  const d = dice(6, 'verge');
  for (let i = 0; i < 130; i++) {
    const part = 0.29 + d.next() * 0.7;
    const s = d.next() < 0.5 ? -1 : 1;
    const [x, y, tall] = [w / 2 + s * (half(part) + d.next() * 0.055 * w), at(part), (0.003 + part * 0.008) * w];
    line(g, d.next() < 0.5 ? p.leaf : p.leaf2, 3.4, () => { g.moveTo(x - tall * 0.5, y - tall); g.lineTo(x, y); g.lineTo(x + tall * 0.6, y - tall * 1.1); });
  }
  const u = (span * 0.62) / 1000; // trees and bikes are drawn in the same units as the buildings, about
  for (const [x, y, s] of [[0.05, 0.335, 1.1], [0.3, 0.325, 0.8], [0.7, 0.325, 0.8], [0.94, 0.335, 1.15], [0.17, 0.34, 1], [0.83, 0.34, 1]]) tree(g, p, x * w, at(y), s * 1.35 * u, `far${x}`);
  for (const [x, y, s] of [[0.33, 0.44, 1.25], [0.68, 0.43, 1.2], [0.02, 0.59, 2.2], [0.985, 0.6, 2.2], [0.2, 0.66, 2], [0.64, 0.655, 1.7], [0.96, 0.86, 2.3], [0.08, 0.86, 2.2], [0.27, 0.87, 1.9]]) tree(g, p, x * w, at(y), s * u, `near${x}${y}`);
  // Bushes that were a neat row once
  const b = dice(3, 'bushes');
  for (const [x, y] of [[0.035, 0.41], [0.41, 0.4], [0.6, 0.41], [0.975, 0.41], [0.31, 0.6], [0.7, 0.585], [0.27, 0.775], [0.75, 0.775], [0.7, 0.9]]) {
    const r = (0.014 + y * 0.026) * w;
    for (const [dx, dy, k] of [[-0.9, 0, 0.75], [0.9, 0.1, 0.7], [0, -0.3, 1]]) dot(g, p.leaf, x * w + dx * r, at(y) + dy * r, k * r);
    for (let i = 0; i < 9; i++) dot(g, i < 6 ? p.leaf2 : ROSES[night ? 'night' : 'day'][b.below(4)][0], x * w + (b.next() - 0.5) * 2.6 * r, at(y) + (b.next() - 0.7) * r, r * (0.12 + b.next() * 0.1));
  }
  for (const [x, y, s, color, turn, way] of [
    [0.3, 0.37, 0.95, 3, 0.08, 1], [0.7, 0.372, 0.95, 0, -0.06, -1], [0.12, 0.37, 0.9, 1, 0, 1], [0.405, 0.535, 1.5, 2, 0.05, 1], [0.055, 0.62, 1.7, 1, -0.1, 1], [0.94, 0.605, 1.7, 4, 0.1, -1],
    [0.395, 0.71, 1.9, 4, -0.07, 1], [0.95, 0.8, 2, 2, 0, -1], [0.055, 0.795, 2, 0, 0.09, -1],
  ] as const) parked(g, p, x * w, at(y), s * u * 1.15, color, turn, way);
  parked(g, p, 0.95 * w, at(0.6) - 118 * 2.2 * u, 1.7 * u, 5, -0.3); // and in a tree
}

/** String lights over the street, from tree to tree. Out by day. */
export function paintStringLights(g: Ctx, p: Palette, w: number, at: (part: number) => number) {
  const night = p === GREEN_NIGHT;
  for (const [y, sag, r] of [[0.285, 0.018, 4.5], [0.335, 0.026, 6], [0.52, 0.036, 8.5]]) {
    const [a, b, low] = [at(y), at(y - 0.012), at(y + sag * 2)];
    line(g, night ? '#0f2230' : p.metal, r * 0.4, () => { g.moveTo(-10, a); g.quadraticCurveTo(w / 2, low, w + 10, b); });
    const many = 15;
    for (let i = 0; i <= many; i++) {
      const t = i / many;
      const x = (1 - t) ** 2 * -10 + 2 * t * (1 - t) * (w / 2) + t * t * (w + 10);
      const q = (1 - t) ** 2 * a + 2 * t * (1 - t) * low + t * t * b + r * 1.1;
      if (night) for (const [k, o] of [[4.2, 0.1], [2.3, 0.2]]) dot(g, `rgba(255,207,115,${o})`, x, q, r * k);
      dot(g, night ? '#ffe3a0' : p.cream, x, q, r);
    }
  }
}

/** Books, floor after floor. The shelves come out to meet you. */
export const paintBookstore: Paint = (g, p, night) => {
  const [brick, dark, trim] = night ? ['#5a4a68', '#473a58', '#8b93a6'] : ['#c4705a', '#a95a4b', '#fbf0d2'];
  oval(g, p.shade, 0, 0, 100, 8);
  box(g, brick, -92, -126, 184, 126, 2);
  for (let y = -118; y < 0; y += 9) line(g, dark, 0.9, () => { g.moveTo(-92, y); g.lineTo(92, y); });
  box(g, trim, -96, -133, 192, 9, 2);
  // Windows upstairs, stacked to the top
  const spines = night ? ['#7b3f58', '#2f6f78', '#a8854f', '#40608f'] : ['#d9573f', '#3f8a86', '#efb765', '#5f86a8'];
  const d = dice(3, 'spines');
  const books = (x: number, y: number, w: number, h: number, glass: string) => {
    box(g, trim, x - 3, y - 3, w + 6, h + 6, 2);
    box(g, glass, x, y, w, h, 1);
    for (let row = 1; row <= Math.floor(h / 15); row++) {
      const foot = y + (h * row) / Math.floor(h / 15);
      for (let bx = x + 1.5; bx < x + w - 4; ) {
        const [wide, tall] = [2.6 + d.next() * 2.6, 7 + d.next() * 4.5];
        if (d.next() < 0.9) box(g, spines[d.below(4)], bx, foot - tall - 1, wide, tall);
        bx += wide + 0.5;
      }
      box(g, dark, x, foot - 1.4, w, 1.6);
    }
  };
  const glass = night ? '#152a3c' : '#56606a';
  books(-82, -92, 36, 30, night ? '#c79650' : glass);
  books(46, -92, 36, 30, glass);
  books(-82, -48, 46, 36, glass);
  books(36, -48, 46, 36, night ? '#c79650' : glass);
  // The sign
  box(g, p.red, -66, -122, 132, 25, 3);
  words(g, 'BOOKS', 0, -108.6, 22, p.cream);
  box(g, p.cream, -39, -93, 78, 11, 2);
  words(g, 'NEW · USED · CHEWED', 0, -87, 5.8, '#3a2838');
  // The doors, open, and a shelf that has rolled out of them
  box(g, trim, -29, -66, 58, 66, 2);
  box(g, p.ink, -24, -61, 48, 61, 1);
  if (night) poly(g, 'rgba(255,207,115,.35)', -10, -61, 14, -61, 22, 0, -22, 0);
  box(g, p.trunk, -21, -43, 27, 41, 1);
  for (const y of [-40, -27, -14]) {
    box(g, p.ink, -18.5, y, 22, 11);
    for (let i = 0; i < 6; i++) box(g, spines[(i + y + 40) % 4], -17.8 + i * 3.6, y + 2 + (i % 3), 3, 9 - (i % 3));
  }
  for (const x of [-17, 2]) dot(g, p.metal, x, 0, 3);
  ivy(g, p, -92, -126, 70, 'left');
  ivy(g, p, 90, -128, 46, 'right');
  parked(g, p, 62, 4, 0.95, 1, 0.05);
  // On the roof as well. Nobody knows how
  parked(g, p, 44, -131, 0.75, 2, -0.04, -1);
};

/** Summer started, and nobody came to end it. */
export const paintSchool: Paint = (g, p, night) => {
  const [wall, dark, trim] = night ? ['#6b6a7c', '#565668', '#9aa3b2'] : ['#e8c27c', '#cfa562', '#fbf0d2'];
  const [roof, glass] = night ? ['#1b2c48', '#152a3c'] : ['#6b5560', '#56606a'];
  oval(g, p.shade, 0, 0, 100, 8);
  // A flag at half past summer
  line(g, p.metal, 2.4, () => { g.moveTo(-82, -70); g.lineTo(-82, -140); });
  poly(g, p.teal, -81, -139, -56, -132, -81, -122);
  box(g, wall, -96, -78, 192, 78, 2);
  box(g, dark, -96, -12, 192, 12);
  box(g, roof, -100, -85, 200, 9, 2);
  // The middle part, with the clock that stopped
  box(g, wall, -34, -104, 68, 104, 2);
  poly(g, roof, -42, -102, 0, -130, 42, -102);
  dot(g, trim, 0, -109, 9.5);
  dot(g, p.ink, 0, -109, 1.4);
  line(g, p.ink, 1.6, () => { g.moveTo(0, -109); g.lineTo(0, -115.5); g.moveTo(0, -109); g.lineTo(-4.5, -107); });
  box(g, trim, -30, -94, 60, 13, 2);
  words(g, 'SCHOOL', 0, -87, 10.5, '#3a2838');
  for (const x of [-88, -63, 42, 67]) {
    box(g, trim, x, -64, 21, 32, 1);
    box(g, glass, x + 2, -62, 17, 28, 1);
    line(g, trim, 1.6, () => { g.moveTo(x + 10.5, -62); g.lineTo(x + 10.5, -34); g.moveTo(x + 2, -49); g.lineTo(x + 19, -49); });
  }
  // Something cut out of paper, still up
  for (const [x, c] of [[-79, p.gold], [-54, p.red], [51, p.teal]] as const) dot(g, c, x, -41, 3.6);
  box(g, trim, -21, -58, 42, 58, 2);
  for (const x of [-18, 1]) { box(g, night ? '#7b3f58' : '#a95a4b', x, -55, 17, 55, 1); box(g, glass, x + 4, -49, 9, 15, 1); }
  line(g, p.metal, 2.6, () => { g.moveTo(-5, -25); g.quadraticCurveTo(0, -16, 5, -25); g.moveTo(-5, -23); g.quadraticCurveTo(0, -29, 5, -23); });
  dot(g, p.gold, 0, -19, 3);
  // The banner has come down at one end
  g.save();
  g.translate(-32, -76);
  g.rotate(0.1);
  box(g, p.cream, 0, 0, 66, 12, 1);
  words(g, 'HAPPY SUMMER!', 33, 6.6, 7.6, '#a33d2c');
  g.restore();
  // The bike rack, full
  line(g, p.metal, 2.2, () => { g.moveTo(36, -8); g.lineTo(94, -8); });
  for (const [i, x] of [42, 60, 78].entries()) parked(g, p, x, 3, 0.78, i + 2, 0.05 * (i - 1));
  for (const [i, x] of [-74, -50].entries()) parked(g, p, x, 3, 0.78, i, -0.06 * i, -1);
  ivy(g, p, 95, -84, 40, 'school');
};

/** Shut, for long enough that the garden has noticed. */
export const paintShutGarage: Paint = (g, p, night) => {
  const [wall, dark, trim] = night ? ['#46607a', '#3a5068', '#8b93a6'] : ['#7fa6b0', '#668d98', '#fbf0d2'];
  oval(g, p.shade, 0, 0, 98, 8);
  box(g, wall, -88, -96, 176, 96, 2);
  for (let x = -78; x < 88; x += 11) line(g, dark, 1, () => { g.moveTo(x, -96); g.lineTo(x, 0); });
  box(g, night ? '#1b2c48' : '#6b5560', -94, -104, 188, 11, 2);
  box(g, p.gold, -58, -127, 96, 25, 3);
  words(g, 'GARAGE', -10, -113.8, 19, '#3a2838');
  // The big door, down, with a note on it
  box(g, trim, -74, -74, 104, 74, 2);
  box(g, night ? '#2a3d52' : '#b9ae92', -69, -69, 94, 69, 1);
  for (let y = -57; y < 0; y += 12) line(g, night ? '#1b2c40' : '#978c74', 1.8, () => { g.moveTo(-69, y); g.lineTo(25, y); });
  g.save();
  g.translate(-22, -42);
  g.rotate(-0.07);
  box(g, '#fff6dc', -17, -11, 34, 22, 1);
  words(g, 'BACK', 0, -4.5, 7.4, '#3a2838');
  words(g, 'IN 5 MIN', 0, 4, 7.4, '#3a2838');
  dot(g, p.red, 0, -10, 1.8);
  g.restore();
  // A small door, and the board where the tools were: only their outlines are left
  box(g, trim, 42, -74, 40, 44, 2);
  box(g, night ? '#3a5068' : '#f8e3b8', 45, -71, 34, 38, 1);
  line(g, night ? '#8b93a6' : '#b08a6a', 1.5, () => {
    g.moveTo(52, -42); g.lineTo(52, -58); g.arc(52, -62, 4, 1.57, 7.3); // a wrench
    g.moveTo(63, -42); g.lineTo(63, -56); g.rect(57, -65, 12, 7); // a hammer
    g.moveTo(74, -42); g.lineTo(74, -66);
  });
  // The brambles have come to see about it
  for (const [x, y, r] of [[-86, -8, 15], [-70, -5, 11], [-92, -28, 11], [84, -8, 14], [68, -5, 10], [90, -25, 9]]) dot(g, p.leaf, x, y, r);
  leaves(g, p, 'bramble', -100, -38, 36, 38, 26, 4);
  leaves(g, p, 'bramble2', 62, -30, 34, 30, 20, 4);
  const berry = night ? '#2a2050' : '#4a2c52';
  for (const [x, y] of [[-88, -22], [-78, -8], [-94, -10], [80, -14], [90, -20], [72, -5]]) { dot(g, berry, x, y, 2.8); dot(g, berry, x + 3, y + 2.6, 2.4); }
  ivy(g, p, 38, -104, 60, 'door');
  parked(g, p, -46, 5, 0.95, 3, 0.04);
  parked(g, p, 54, 5, 0.95, 5, -0.05, -1);
};

/** The food cart under its tree. A long roped-off line leads up to it, with nobody in it. */
export const paintFoodCart: Paint = (g, p, night) => {
  const [body, trim] = night ? ['#7b4a5c', '#a8b0bc'] : ['#e08a50', '#fbf0d2'];
  tree(g, p, 62, -6, 1.12, 'cart');
  oval(g, p.shade, 0, 0, 100, 8);
  // The cart
  box(g, body, -84, -98, 128, 82, 9);
  box(g, trim, -84, -40, 128, 6);
  for (const x of [-58, 20]) { dot(g, p.ink, x, -12, 11); dot(g, p.rock2, x, -12, 4.5); }
  line(g, p.metal, 3, () => { g.moveTo(44, -22); g.lineTo(60, -14); });
  box(g, p.metal, 22, -116, 9, 20, 1); // the chimney
  // The window, and what's in it: one pot, and him, not hurrying
  box(g, trim, -70, -78, 74, 36, 2);
  box(g, night ? LIT : '#4a4658', -67, -75, 68, 32, 1);
  const him = night ? '#5a3a40' : '#8f5f45';
  box(g, p.cream, -47, -58, 19, 16, 5);
  dot(g, him, -37.5, -63, 7);
  oval(g, p.ink, -37.5, -69, 7, 3.4);
  dot(g, p.ink, -37.5, -74, 3);
  box(g, p.metal, -20, -53, 15, 9, 2);
  box(g, trim, -74, -44, 82, 5, 1);
  for (let i = 0; i < 6; i++) poly(g, i % 2 ? p.cream : p.teal, -76 + i * 14.4, -84, -61.6 + i * 14.4, -84, -63 + i * 15.2, -70, -78 + i * 15.2, -70);
  box(g, p.red, -80, -117, 98, 20, 3);
  words(g, 'WORTH THE WAIT', -31, -106.4, 9.8, p.cream);
  // The menu. There's one thing on it
  box(g, p.ink, 13, -76, 24, 30, 2);
  line(g, p.cream, 1.5, () => { g.moveTo(17, -69); g.lineTo(33, -69); });
  line(g, p.metal, 1.2, () => { for (const y of [-62, -57, -52]) { g.moveTo(17, y); g.lineTo(33, y); } });
  // The line: posts and ropes, there and back
  const [post, rope] = [night ? '#a8854f' : '#d9a441', night ? '#a8405f' : '#c23c4a'];
  for (const [y, from, to] of [[-13, -34, 96], [-4, -66, 80], [6, -50, 96]]) {
    const step = 32.5;
    line(g, rope, 2.6, () => { for (let x = from; x + step <= to + 1; x += step) { g.moveTo(x, y - 13); g.quadraticCurveTo(x + step / 2, y - 5, x + step, y - 13); } });
    for (let x = from; x <= to + 1; x += step) { oval(g, p.metal, x, y, 4.4, 1.7); box(g, post, x - 1.3, y - 15, 2.6, 15, 1); dot(g, post, x, y - 16, 2.5); }
  }
};

/** The gap in the hedge, and your tent on the other side of it. */
export const paintGardenGate: Paint = (g, p, night) => {
  oval(g, p.shade, 0, 0, 92, 7);
  box(g, night ? '#4f6d78' : '#d3d79a', -26, -62, 52, 62);
  poly(g, night ? '#6b5a72' : '#cf9078', -9, -16, 9, -16, 20, 3, -20, 3);
  g.save();
  g.translate(2, -32);
  g.scale(1.1, 1.1);
  paintThing(g, 'tent', p, night);
  g.restore();
  for (const s of [-1, 1]) {
    box(g, p.leaf, s < 0 ? -90 : 22, -82, 68, 84, 9);
    for (const [x, y, r] of [[30, -80, 12], [46, -85, 13], [64, -82, 13], [82, -78, 12], [24, -56, 8], [24, -30, 8], [26, -8, 8], [88, -50, 7], [88, -20, 8]]) dot(g, p.leaf, x * s, y, r);
  }
  // It has grown together over the way in
  for (const [x, y, r] of [[-22, -84, 13], [-8, -91, 13], [8, -92, 13], [22, -85, 13]]) dot(g, p.leaf, x, y, r);
  leaves(g, p, 'gateL', -90, -90, 64, 88, 60, 4.2);
  leaves(g, p, 'gateR', 27, -90, 62, 88, 60, 4.2);
  leaves(g, p, 'gateT', -24, -100, 48, 20, 16, 4);
  for (const [x, y, r, c] of [[-76, -66, 8, 0], [-48, -40, 7, 1], [-34, -76, 8, 0], [-70, -20, 6.5, 2], [38, -62, 8, 3], [72, -74, 7, 0], [60, -30, 7.5, 1], [36, -18, 6, 2], [80, -46, 6, 0], [-10, -95, 7, 1], [12, -90, 6, 0]]) rose(g, night, x, y, r, c);
};

/** Out on the curb, for whoever comes next. */
export const paintFreeBox: Paint = (g, p, night) => {
  const [card, card2, inside] = night ? ['#7d6a68', '#6a5859', '#3d3442'] : ['#d3a874', '#bb8f5d', '#8a6440'];
  oval(g, p.shade, 0, 0, 90, 7);
  // An armchair, which somebody will want
  const [cloth, cloth2] = night ? ['#4a4a78', '#3b3b66'] : ['#8a5f86', '#734c70'];
  box(g, cloth, -84, -52, 52, 42, 10);
  box(g, cloth2, -76, -26, 36, 14, 4);
  for (const x of [-90, -40]) box(g, cloth, x, -34, 15, 30, 6);
  for (const x of [-84, -36]) box(g, p.trunk, x, -5, 5, 6);
  // What sticks out of the box: a lamp, a globe, skis, half a guitar
  line(g, night ? '#40608f' : '#5f86a8', 4, () => { g.moveTo(33, -34); g.lineTo(42, -88); g.moveTo(41, -34); g.lineTo(52, -86); });
  line(g, p.metal, 2.6, () => { g.moveTo(-6, -34); g.lineTo(-10, -66); });
  poly(g, p.gold, -18, -84, -4, -86, 3, -65, -22, -62);
  dot(g, p.teal, 15, -50, 13);
  shape(g, p.leaf2, () => { g.moveTo(8, -58); g.quadraticCurveTo(16, -62, 20, -52); g.quadraticCurveTo(12, -50, 14, -44); g.quadraticCurveTo(4, -46, 8, -58); });
  box(g, inside, -22, -42, 78, 14);
  poly(g, card2, -22, -40, -38, -50, -34, -31, -22, -28);
  poly(g, card2, 56, -40, 71, -52, 69, -32, 56, -28);
  box(g, card, -22, -37, 78, 38, 2);
  box(g, card2, 14, -37, 6, 38);
  words(g, 'FREE', 17, -17, 24, '#a33d2c');
  // And a boot
  shape(g, p.trunk, () => { g.moveTo(66, -18); g.lineTo(76, -18); g.lineTo(77, -7); g.quadraticCurveTo(88, -7, 88, 0); g.lineTo(66, 0); });
};

/** The road out: somewhere under all these bikes there's a bridge. */
export const paintBikeHeap = (g: Ctx, p: Palette, night: boolean, open: boolean) => {
  if (open) return parked(g, p, 40, 0, 0.7, 0);
  const d = dice(9, 'heap');
  shape(g, night ? '#13222f' : '#4b4350', () => { g.moveTo(-62, 0); g.quadraticCurveTo(-44, -34, -14, -46); g.quadraticCurveTo(6, -54, 24, -42); g.quadraticCurveTo(52, -26, 64, 0); });
  for (const [row, [many, half, y]] of [[4, 12, -36], [6, 28, -25], [8, 42, -14], [9, 54, -2]].entries())
    for (let i = 0; i < many; i++) parked(g, p, (i / (many - 1) * 2 - 1) * half + (d.next() - 0.5) * 6, y + (d.next() - 0.5) * 5, 0.5 + row * 0.04, d.below(6), (d.next() - 0.5) * 1.9, d.next() < 0.5 ? 1 : -1);
  // The one on top is the only one that's parked
  parked(g, p, 4, -47, 0.5, 0);
};

/** The road out from up close, for the scene where Wren takes the heap apart (src/scenes/Heap.ts). `d`: how near, from 0 at the far end to 1 at the bottom. All in parts of the width. */
export const BRIDGE = { half: (d: number) => 0.066 + 0.3 * d };
export function paintBridgeRoad(g: Ctx, w: number, h: number, horizon: number, p: Palette, night: boolean) {
  paintGreenCity(g, w, h, horizon, p, night);
  const { half } = BRIDGE;
  const y = (d: number) => horizon + (h - horizon) * d;
  for (let i = 0; i < 6; i++) box(g, i % 2 ? p.floor2 : p.floor, 0, y(i / 6), w, (h - horizon) / 6 + 1);
  const walk = night ? '#5b6f80' : '#d8cda0';
  poly(g, walk, (0.5 - half(0) * 1.16) * w, horizon, (0.5 + half(0) * 1.16) * w, horizon, (0.5 + half(1) * 1.16) * w, h, (0.5 - half(1) * 1.16) * w, h);
  poly(g, p.road, (0.5 - half(0)) * w, horizon, (0.5 + half(0)) * w, horizon, (0.5 + half(1)) * w, h, (0.5 - half(1)) * w, h);
  for (let d = 0.02; d < 1; d *= 1.55) {
    const [a, b] = [d, d * 1.27];
    poly(g, p.line, (0.496 - a * 0.012) * w, y(a), (0.504 + a * 0.012) * w, y(a), (0.504 + b * 0.012) * w, y(b), (0.496 - b * 0.012) * w, y(b));
  }
  // Grass that is winning here too
  const d = dice(6, 'bridge');
  for (let i = 0; i < 150; i++) {
    const near = d.next() ** 1.4;
    const x = (0.5 + (d.next() < 0.5 ? -1 : 1) * (half(near) * 1.1 + d.next() * 0.45)) * w;
    const tall = (0.006 + near * 0.026) * w;
    line(g, d.next() < 0.5 ? p.leaf : p.leaf2, 2.5 + near * 4, () => { g.moveTo(x - tall * 0.5, y(near) - tall); g.lineTo(x, y(near)); g.lineTo(x + tall * 0.6, y(near) - tall * 1.1); });
  }
}
/** What's behind the bikes in the heap: more bikes, too deep in to make out. 192 wide and 100 tall, on (0, 0). */
export function paintMound(g: Ctx, night: boolean) {
  shape(g, night ? '#13222f' : '#4b4350', () => { g.moveTo(-96, 0); g.quadraticCurveTo(-84, -62, -34, -88); g.quadraticCurveTo(0, -108, 36, -87); g.quadraticCurveTo(84, -60, 96, 0); });
  const d = dice(9, 'mound');
  line(g, night ? '#22384a' : '#645a6a', 1.3, () => {
    for (let i = 0; i < 70; i++) {
      const [a, r] = [Math.PI * (1.06 + d.next() * 0.88), Math.sqrt(d.next()) * 0.86];
      const [x, y] = [Math.cos(a) * r * 88, Math.sin(a) * r * 88];
      g.moveTo(x + 7, y);
      g.arc(x, y, 7, 0, Math.PI * 2);
    }
  });
}

// ---- Who's about ----
type Folk = { skin: string; hair: string; top: string; legs: string };
/** Somebody standing on (0, 0), about 24 wide and 44 tall. */
function folk(g: Ctx, night: boolean, { skin, hair, top, legs }: Folk) {
  oval(g, 'rgba(20,20,40,.3)', 0, 0, 13, 3.4);
  for (const x of [-7, 1]) box(g, legs, x, -14, 6, 14, 2);
  box(g, top, -10, -30, 20, 19, 6);
  for (const x of [-13, 8]) box(g, top, x, -28, 5, 13, 2.5);
  dot(g, skin, 0, -36, 8.5);
  shape(g, hair, () => { g.arc(0, -37.5, 9, Math.PI, 0); g.quadraticCurveTo(0, -43, -9, -37.5); });
  for (const x of [-3, 3]) dot(g, night ? '#151228' : '#2f2635', x, -35, 1.2);
}
/** By day: asleep in a hammock between nothing in particular. */
export const paintNapper = (g: Ctx) => {
  oval(g, 'rgba(20,20,40,.25)', 0, 0, 27, 3);
  line(g, '#6e4a45', 3, () => { g.moveTo(-28, 0); g.lineTo(-26, -26); g.moveTo(28, 0); g.lineTo(26, -26); });
  dot(g, '#b97a56', -14, -17, 5.5);
  shape(g, '#3f8a86', () => { g.moveTo(-26, -25); g.quadraticCurveTo(0, 6, 26, -25); g.quadraticCurveTo(0, -11, -26, -25); });
  oval(g, '#efb765', -15, -20, 8, 3, -0.3); // a hat over the face
  for (const x of [13, 17]) oval(g, '#fff6dc', x, -20, 2, 3.6);
};
/** By night: one mitten, and hope. */
const MITTENS: Folk = { skin: '#c08a6a', hair: '#8f97a8', top: '#7b3f58', legs: '#26324a' };
const RECORDS: Folk = { skin: '#7d5240', hair: '#2a2036', top: '#a8854f', legs: '#2f3d5c' };
/** Asleep on their feet. */
const lids = (g: Ctx, skin: string, x = 0, y = 0) => { for (const s of [-3, 3]) dot(g, skin, x + s, y - 35, 1.9), line(g, '#151228', 1.1, () => { g.moveTo(x + s - 1.6, y - 35); g.lineTo(x + s + 1.6, y - 35); }); };
/** With both mittens at last, and a line of single socks to sell. */
export const paintSockTrader = (night: boolean) => (g: Ctx) => {
  for (const x of [-43, 41]) box(g, '#6e4a45', x, -56, 2.6, 56, 1);
  line(g, '#fff6dc', 1.3, () => { g.moveTo(-42, -53); g.quadraticCurveTo(0, -44, 42, -53); });
  for (const [x, y, c, band] of [[-34, -51, '#d9573f', '#fff6dc'], [-22, -50, '#5fa39c', '#efb765'], [20, -50, '#efb765', '#a8405f'], [32, -51, '#8a5f9a', '#fff6dc']] as const) {
    box(g, c, x - 3, y, 6.4, 14, 1.6);
    oval(g, c, x + 2.6, y + 14, 5.4, 3.2);
    box(g, band, x - 3, y + 2.5, 6.4, 2.6);
  }
  folk(g, night, MITTENS);
  if (!night) lids(g, MITTENS.skin);
  for (const s of [-1, 1]) {
    box(g, '#ffcf73', s * 11 - 4, night ? -36 : -17, 8, 9.5, 3.6);
    oval(g, '#ffcf73', s * 6.5, night ? -30 : -11, 1.8, 3, s * 0.5);
    if (night) box(g, MITTENS.top, s * 11 - 2.5, -28, 5, 6, 2);
  }
};
/** On the bike that plays his records. By day he's asleep on the handlebars. */
export const paintRecordRider = (night: boolean) => (g: Ctx) => {
  paintRecordBike(g);
  const at = night ? 3 : 0;
  line(g, RECORDS.legs, 5, () => { g.moveTo(5, -35); g.lineTo(-4, -23); g.lineTo(0, -12); });
  g.save();
  g.translate(at, -16);
  if (!night) g.translate(-2, -25), g.rotate(-0.55), g.translate(0, 25);
  box(g, RECORDS.top, -5, -34, 14, 20, 6);
  line(g, RECORDS.top, 4.6, () => { g.moveTo(0, -29); g.lineTo(-15, -20); });
  dot(g, RECORDS.skin, 0, -40, 8);
  shape(g, RECORDS.hair, () => { g.arc(0, -41.5, 8.6, Math.PI, 0); g.quadraticCurveTo(2, -47, -8.6, -41.5); });
  for (const x of [-4.5, 0.5]) night ? dot(g, '#151228', x, -39, 1.2) : line(g, '#151228', 1.1, () => { g.moveTo(x - 1.5, -39); g.lineTo(x + 1.5, -39); });
  if (night) line(g, '#151228', 1.2, () => { g.moveTo(-5, -35); g.quadraticCurveTo(-2, -33, 1, -35); });
  g.restore();
};
export const paintMittenTrader = (g: Ctx) => {
  folk(g, true, MITTENS);
  box(g, '#5f4a48', -28, -16, 15, 16, 2);
  oval(g, '#ffcf73', 15, -23, 4, 5);
  box(g, '#ffcf73', 11.5, -20, 7, 6, 2);
  oval(g, '#ffcf73', 10.5, -21, 1.8, 3, -0.5);
};
/** And batteries, each one tasted: the hat from the hammock is hers. */
export const paintBatterySeller = (g: Ctx) => {
  folk(g, true, { skin: '#b97a56', hair: '#4a2b3a', top: '#3f8a86', legs: '#5b3048' });
  oval(g, '#cf9447', 0, -42, 14, 3.6);
  shape(g, '#efb765', () => { g.arc(0, -43, 8, Math.PI, 0); });
  box(g, '#5f4a48', 12, -14, 19, 14, 2); // a crate of them, standing like bottles
  for (const [x, c] of [[14, '#d9573f'], [19, '#efb765'], [24, '#5fa39c']] as const) {
    box(g, c, x, -22, 4, 9, 1);
    box(g, '#cfcad0', x + 1, -24, 2, 2.5, 0.5);
  }
  box(g, '#efb765', -13.5, -36, 8, 4, 1); // and one on its way to her tongue
  box(g, '#3f8a86', -15, -34, 5, 12, 2.5);
  dot(g, '#b97a56', -12.5, -33.5, 2.8);
};
/** And records, sung on request: there's no power. */
export const paintRecordTrader = (g: Ctx) => {
  folk(g, true, RECORDS);
  box(g, '#5f4a48', 11, -15, 19, 15, 2);
  for (const [x, c] of [[13, '#a8405f'], [17, '#40608f'], [21, '#cfcad0'], [25, '#2f6f78']] as const) box(g, c, x, -22, 3, 9, 0.5);
  dot(g, '#151228', -15, -22, 8);
  dot(g, '#c08f62', -15, -22, 2.6);
};

// ---- The line at the food cart, from above (src/queue.ts) ----
/** Everything in it but you. `half`: from the middle to a bend. `lanes`: how far down each is, the one by the cart first. */
export function paintQueue(g: Ctx, w: number, h: number, night: boolean, half: number, lanes: readonly number[]) {
  const p = greenPalette(night);
  box(g, p.floor, 0, 0, w, h);
  const d = dice(4, 'queue');
  for (let i = 0; i < 40; i++) { const [x, y] = [d.next() * w, d.next() * h]; line(g, p.leaf2, 1.4, () => { g.moveTo(x - 3, y - 4); g.lineTo(x, y); g.lineTo(x + 3, y - 5); }); }
  // The cart's counter, at the end of it all
  const c = w / 2;
  const x0 = c - half;
  if (night) dot(g, 'rgba(255,207,115,.3)', x0, 6, 62);
  box(g, night ? '#7b4a5c' : '#e08a50', x0 - 46, -10, 124, 30, 5);
  for (let i = 0; i < 8; i++) box(g, i % 2 ? p.cream : p.teal, x0 - 44 + i * 15, 9, 15, 9, 2);
  // A rope along both sides of each lane, open at the end where it bends, and where you come in
  const [post, rope] = [night ? '#a8854f' : '#d9a441', night ? '#a8405f' : '#c23c4a'];
  const gap = lanes[1] - lanes[0];
  const [out, open] = [half + 20, 42];
  for (let i = 0; i <= lanes.length; i++) {
    const y = lanes[0] + (i - 0.5) * gap + 5;
    const [a, b] = i % 2 ? [-out, out - open] : [open - out, out];
    const n = Math.round((b - a) / 46);
    const at = (k: number) => c + a + ((b - a) * k) / n;
    line(g, rope, 2.8, () => { for (let k = 0; k < n; k++) { g.moveTo(at(k), y - 9); g.quadraticCurveTo(at(k + 0.5), y - 3, at(k + 1), y - 9); } });
    for (let k = 0; k <= n; k++) { oval(g, p.shade, at(k) + 1, y, 4.5, 2); box(g, post, at(k) - 1.3, y - 11, 2.6, 11, 1); dot(g, post, at(k), y - 12, 2.7); }
  }
}
