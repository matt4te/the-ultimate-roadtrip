// How Portland looks: greens that nobody has cut back, and the rose garden you camp in, walled in by its hedges. In the style of src/art.ts.
import { box, DAY, dot, line, NIGHT, oval, paintThing, shape, type Ctx, type Palette } from '../art.ts';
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
