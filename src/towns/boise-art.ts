// How Boise looks: potato fields, dry golden hills, and the Capitol's dome over the trees. And the potato. In the style of src/art.ts.
import { box, DAY, dot, line, NIGHT, oval, paintThing, poly, shape, type Ctx, type Palette } from '../art.ts';
import type { Camp, Thing } from '../rules/camp.ts';
import { dice } from '../rules/dice.ts';

const FIELD_DAY: Palette = {
  ...DAY, sky: ['#5b9fb8', '#8cc0c6', '#c3d9c2', '#f0dfac', '#fbe2a2'], orb: '#f5ad4e', halo: 'rgba(255,224,150,.45)', far: '#c49a72', mid: '#dcb063', near: '#7f9455', road: '#5b4c58',
  floor: '#a87753', floor2: '#a0704d', edge: '#6b7a45', shade: 'rgba(66,40,46,.32)', leaf: '#4f7a4b', leaf2: '#8aa75a', trunk: '#8a5a3c', rock: '#a8743f', rock2: '#cf9c5c', teal: '#3f8a93',
};
const FIELD_NIGHT: Palette = {
  ...NIGHT, sky: ['#0e1233', '#171d45', '#252b5a', '#3b3a6c', '#5a4b7c'], orb: '#f6ecca', halo: 'rgba(243,235,200,.2)', far: '#4a4470', mid: '#3d3a61', near: '#26354c', road: '#211f3c',
  floor: '#4f4164', floor2: '#4a3d5f', edge: '#22304a', shade: 'rgba(12,10,36,.45)', leaf: '#2b4a58', leaf2: '#46697a', trunk: '#57405a', rock: '#6b4f62', rock2: '#8a6a74', teal: '#264f70',
};
export const fieldPalette = (night: boolean) => (night ? FIELD_NIGHT : FIELD_DAY);

const SKIN = { day: ['#d8a25c', '#b57c42', '#efc98a', '#9a6537'], night: ['#8d6a6c', '#6b4d5e', '#a98783', '#513a50'] };
/** A potato's outline, lumpy, `a` by `b` from its middle. */
function lump(g: Ctx, color: string, a: number, b: number) {
  shape(g, color, () => {
    g.moveTo(-a, b * 0.1);
    g.bezierCurveTo(-a * 1.02, -b * 0.75, -a * 0.66, -b * 1.02, -a * 0.3, -b * 0.92);
    g.bezierCurveTo(-a * 0.02, -b * 0.84, a * 0.18, -b * 1.08, a * 0.5, -b * 0.98);
    g.bezierCurveTo(a * 0.9, -b * 0.84, a * 1.04, -b * 0.3, a, b * 0.22);
    g.bezierCurveTo(a * 0.95, b * 0.8, a * 0.6, b, a * 0.1, b * 0.98);
    g.bezierCurveTo(-a * 0.5, b * 1.02, -a * 0.96, b * 0.86, -a, b * 0.1);
  });
}
/** A plain one, any size, around (0, 0). */
export function paintPotato(g: Ctx, night: boolean, size: number) {
  const [skin, dark, pale] = SKIN[night ? 'night' : 'day'];
  g.save();
  g.scale(size, size);
  lump(g, dark, 10, 7);
  g.translate(-0.6, -0.9);
  lump(g, skin, 9, 5.8);
  oval(g, pale, -3.4, -2.6, 3, 1.3, -0.3);
  for (const [x, y] of [[2, 1], [5.5, -1.6], [-2, 2.4]]) oval(g, dark, x, y, 1, 0.6, 0.3);
  g.restore();
}

/** The one you live in: 150 wide and about 76 tall, in the middle of its three tiles, with its door in the middle one. */
export function paintSpud(g: Ctx, p: Palette, night: boolean) {
  const [skin, dark, pale, deep] = SKIN[night ? 'night' : 'day'];
  oval(g, p.shade, 3, 20, 80, 8);
  g.save();
  g.translate(0, -17);
  lump(g, dark, 75, 38);
  g.save();
  g.beginPath();
  g.rect(-80, -44, 160, 72);
  g.clip();
  g.translate(-1.5, -3.5);
  lump(g, skin, 72, 34);
  g.restore();
  // Light along the top, and eyes
  for (const [x, y, a, b, t] of [[-38, -25, 17, 4.5, -0.2], [30, -29, 20, 4, 0.05]]) oval(g, pale, x, y, a, b, t);
  for (const [x, y, t] of [[-60, -6, 0.5], [-52, 17, 0], [62, -10, -0.4], [57, 15, 0.1], [-6, -28, 0], [37, 22, 0.1], [-30, 23, 0]]) {
    oval(g, deep, x, y, 4.4, 2, t);
    line(g, pale, 1.1, () => { g.moveTo(x - 4, y - 2.6); g.quadraticCurveTo(x, y - 4.4, x + 4, y - 2.6); });
  }
  const freckles = dice(7, 'freckles');
  for (let i = 0; i < 26; i++) {
    const [a, r] = [freckles.next() * 6.28, 0.5 + freckles.next() * 0.4];
    dot(g, dark, Math.cos(a) * 68 * r, Math.sin(a) * 30 * r - 2, 0.8 + freckles.next() * 0.5);
  }
  g.restore();
  // Two round windows, and the door, with a step
  const glass = night ? '#ffd98a' : '#8fbcc0';
  for (const x of [-37, 37]) {
    dot(g, deep, x, -14, 9.5);
    dot(g, glass, x, -14, 7);
    line(g, deep, 1.8, () => { g.moveTo(x, -21); g.lineTo(x, -7); g.moveTo(x - 7, -14); g.lineTo(x + 7, -14); });
  }
  const door = (c: string, w: number, top: number, foot: number) => shape(g, c, () => { g.moveTo(-w, foot); g.lineTo(-w, top + w); g.arc(0, top + w, w, Math.PI, 0); g.lineTo(w, foot); g.closePath(); });
  door(deep, 14.5, -18, 18);
  door(night ? '#ffd98a' : '#4a3040', 11.5, -15, 18);
  // It's open, and there's the bed
  box(g, '#7d2f2f', -11.5, 9, 23, 9);
  box(g, '#fff3d2', -11.5, 5.5, 10, 5.5, 2);
  box(g, '#d9573f', -4, 7, 15.5, 7, 1.5);
  poly(g, p.teal, 11, 18, 11, -6, 20, -9, 20, 20);
  dot(g, p.gold, 17.6, 7, 1.5);
  box(g, p.trunk, -17, 17, 34, 4, 1.5);
}

// ---- The camp ----
/** Over the field: rows of green, a line of trees, the town with the Capitol in it, and the hills, which are gold. */
export function paintFieldView(g: Ctx, w: number, h: number, p: Palette, night: boolean, clear: number) {
  const land = h - 44;
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (land * i) / 5, w, h);
  });
  const d = dice(6, 'boise stars');
  if (night) for (let i = 0; i < 90; i++) dot(g, `rgba(255,250,232,${0.3 + d.next() * 0.6})`, d.next() * w, d.next() * land * 0.85, 0.5 + d.next() * 0.9);
  const s = Math.min(1.25, Math.max(0.6, (land - clear) / 88));
  dot(g, p.halo, w * 0.2, land - 50 * s, 30);
  dot(g, p.orb, w * 0.2, land - 50 * s, 19);
  // Bare hills, folded like a blanket
  shape(g, p.far, () => { g.moveTo(0, land); g.lineTo(0, land - 34 * s); g.quadraticCurveTo(w * 0.16, land - 66 * s, w * 0.34, land - 44 * s); g.quadraticCurveTo(w * 0.52, land - 82 * s, w * 0.74, land - 54 * s); g.quadraticCurveTo(w * 0.9, land - 70 * s, w, land - 48 * s); g.lineTo(w, land); });
  shape(g, p.mid, () => { g.moveTo(0, land); g.lineTo(0, land - 18 * s); g.quadraticCurveTo(w * 0.2, land - 42 * s, w * 0.42, land - 22 * s); g.quadraticCurveTo(w * 0.66, land - 50 * s, w, land - 24 * s); g.lineTo(w, land); });
  line(g, night ? 'rgba(20,18,50,.35)' : 'rgba(150,96,60,.35)', 2, () => { for (const [x, y] of [[0.1, 30], [0.22, 32], [0.56, 32], [0.68, 36], [0.82, 30]]) { g.moveTo(x * w, land - y * s); g.quadraticCurveTo(x * w + 9, land - y * s * 0.5, x * w + 3, land); } });
  // Downtown, all of it
  const [wall, side] = night ? ['#57507c', '#463f69'] : ['#e8d3ae', '#cfb389'];
  const lit = night ? '#ffd98a' : '#a98f78';
  for (const [x, wide, tall] of [[0.6, 15, 24], [0.655, 19, 34], [0.875, 20, 29], [0.935, 14, 20]]) {
    box(g, x < 0.65 || x > 0.9 ? side : wall, x * w, land - tall * s, wide, tall * s);
    for (let a = 3; a < wide - 3; a += 5) for (let b = 4; b < tall * s - 4; b += 6) if (d.next() < 0.6) box(g, lit, x * w + a, land - tall * s + b, 2, 2.6);
  }
  // The Capitol: a dome, with an eagle on it that's too small to see
  g.save();
  g.translate(w * 0.79, land);
  g.scale(s, s);
  const stone = night ? '#8d86ac' : '#fff3d8';
  const cool = night ? '#6d668f' : '#d9c3a0';
  box(g, stone, -31, -17, 62, 17);
  for (let x = -27; x < 28; x += 6) box(g, cool, x, -13, 2.4, 13);
  poly(g, stone, -12, -17, 0, -24, 12, -17);
  box(g, stone, -10.5, -32, 21, 12);
  for (let x = -8; x < 9; x += 4) box(g, night ? '#ffd98a' : cool, x, -30, 1.8, 8);
  shape(g, night ? '#a29bc0' : '#f2e2c0', () => { g.moveTo(-11, -32); g.bezierCurveTo(-11, -46, -4, -50, 0, -51); g.bezierCurveTo(4, -50, 11, -46, 11, -32); });
  box(g, stone, -2, -57, 4, 7);
  dot(g, p.gold, 0, -58.5, 1.9);
  g.restore();
  // Something's hanging over the far side of town. At night it glows
  const [cx, cy] = [w * 0.46, land - 47 * s];
  line(g, night ? '#2b2747' : '#8a6a5c', 2, () => { g.moveTo(cx + 24, land); g.lineTo(cx + 24, cy - 12 * s); g.lineTo(cx - 6, cy - 16 * s); g.moveTo(cx + 24, cy - 6); g.lineTo(cx + 8, cy - 14 * s); });
  line(g, night ? '#8a86ac' : '#8a6a5c', 1, () => { g.moveTo(cx, cy - 15 * s); g.lineTo(cx, cy); });
  if (night) dot(g, 'rgba(255,217,138,.28)', cx, cy + 4, 15);
  g.save();
  g.translate(cx, cy + 4);
  g.rotate(1.35);
  paintPotato(g, false, 0.62);
  g.restore();
  // Trees along the river, then the field
  for (let x = -6; x < w + 10; x += 9 + d.next() * 7) oval(g, d.next() < 0.5 ? p.leaf : p.near, x, land + 1, 7 + d.next() * 4, 6 + d.next() * 4);
  box(g, p.near, 0, land + 2, w, h - land);
  for (let i = 0; i < 4; i++) {
    const y = land + 9 + i * 10;
    box(g, night ? '#3f3554' : '#94683f', 0, y, w, 3 + i);
    for (let x = (i % 2) * 7 - 4; x < w; x += 13 + i * 3) oval(g, i % 2 ? p.leaf : p.leaf2, x + d.next() * 4, y - 1.5, 5 + i, 3 + i * 0.7);
  }
}

/** A potato plant: leaves, and two small flowers. */
export function plant(g: Ctx, p: Palette, x: number, y: number, s: number, flowers = true) {
  for (const [dx, dy, a] of [[-5, -3, -0.6], [5, -3, 0.6], [0, -7, 0]]) oval(g, dx ? p.leaf : p.leaf2, x + dx * s, y + dy * s, 5.5 * s, 3.8 * s, a);
  if (flowers) for (const [dx, dy] of [[-3, -8], [4, -7]]) { dot(g, '#f3e6f2', x + dx * s, y + dy * s, 1.5 * s); dot(g, p.gold, x + dx * s, y + dy * s, 0.6 * s); }
}

/** Dug-over earth, in rows, with what the digging missed. */
export function paintFieldFloor(g: Ctx, c: Camp, p: Palette, seed: number) {
  const night = p === FIELD_NIGHT;
  const [w, h] = [c.w * 50, c.h * 50];
  g.save();
  g.globalAlpha = night ? 0.3 : 0.24;
  for (let y = 62; y < h - 30; y += 25) line(g, night ? '#2b2342' : '#6b4436', 4, () => { g.moveTo(30, y); for (let x = 30; x < w - 30; x += 60) g.quadraticCurveTo(x + 30, y + ((x / 60) % 2 ? 5 : -5), x + 60, y); });
  g.restore();
  box(g, p.near, 0, 20, w, 14); // where the field behind it starts
  for (let x = 6; x < w; x += 17) plant(g, p, x, 38, 0.95, x % 3 === 0);
  const d = dice(seed, 'potato floor');
  for (let i = 0; i < 30; i++) {
    const [x, y] = [56 + d.next() * (w - 112), 74 + d.next() * (h - 136)];
    if (i % 3 === 0) {
      g.save();
      g.translate(x, y);
      g.rotate(d.next() * 3);
      paintPotato(g, night, 0.36 + d.next() * 0.2);
      g.restore();
    } else if (i % 3 === 1) plant(g, p, x, y, 0.5, false);
    else oval(g, night ? '#5d4d72' : '#bd8a62', x, y, 3.4, 1.6, d.next());
  }
}

/** How many different trees there are: a poplar, a cottonwood, and a stack of crates. */
export const WINDBREAK = 3;
export function paintFieldThing(g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number, kind: number) {
  if (thing === 'water' || thing === 'spud') return; // the field is in the view, and all of the potato is painted with its door
  if (thing === 'tent') return paintSpud(g, p, night);
  if (thing === 'tree') {
    if (kind === 2) {
      oval(g, p.shade, 4, 19, 22, 5.5);
      for (const [x, y] of [[-10, 20], [11, 20], [1, 2]]) {
        box(g, p.trunk, x - 11, y - 18, 22, 18, 1.5);
        for (const r of [-12, -6]) line(g, night ? '#3f2f48' : '#6b4230', 1.4, () => { g.moveTo(x - 10, y + r); g.lineTo(x + 10, y + r); });
        for (const dx of [-6, 1, 7]) { g.save(); g.translate(x + dx, y - 18); paintPotato(g, night, 0.5); g.restore(); }
      }
      return;
    }
    oval(g, p.shade, 4, 19, kind ? 19 : 13, 5.5);
    box(g, p.trunk, -3, 4, 6, 16, 2);
    if (kind) {
      for (const [x, y, r] of [[-10, -4, 11], [10, -5, 12], [0, -16, 13], [0, -3, 11]]) dot(g, p.leaf, x, y, r);
      for (const [x, y, r] of [[-12, -8, 5.5], [5, -11, 6], [-3, -21, 6.5]]) dot(g, p.leaf2, x, y, r);
    } else {
      // A poplar, one of the row that keeps the wind off
      oval(g, p.leaf, 0, -14, 11.5, 27);
      oval(g, p.leaf2, -4, -17, 5, 19, 0.06);
    }
  } else if (thing === 'rock') {
    // A heap nobody came back for
    oval(g, p.shade, 3, 16, 22, 5.5);
    for (const [x, y, t] of [[-12, 12, 0.1], [0, 13, -0.2], [12, 12, 0.3], [-6, 4, -0.1], [7, 4, 0.2], [0, -4, 0]]) { g.save(); g.translate(x, y); g.rotate(t); paintPotato(g, night, 0.92); g.restore(); }
  } else if (thing === 'stump') {
    // A sack, and it's full
    oval(g, p.shade, 3, 16, 17, 5);
    const [cloth, fold] = night ? ['#8a7a86', '#6d5f72'] : ['#dcc08c', '#bd9c68'];
    shape(g, cloth, () => { g.moveTo(-14, 15); g.quadraticCurveTo(-18, -4, -10, -12); g.lineTo(10, -12); g.quadraticCurveTo(18, -4, 14, 15); g.quadraticCurveTo(0, 19, -14, 15); });
    oval(g, fold, 0, -12, 10.5, 4);
    for (const [x, y] of [[-4, -13], [4, -14], [0, -17]]) { g.save(); g.translate(x, y); paintPotato(g, night, 0.5); g.restore(); }
    line(g, fold, 1.6, () => { g.moveTo(-9, -4); g.quadraticCurveTo(-11, 5, -8, 12); g.moveTo(8, -4); g.quadraticCurveTo(11, 4, 9, 12); });
    g.save(); g.translate(0, 4); paintPotato(g, night, 0.55); g.restore();
  } else paintThing(g, thing, p, night, bike);
}

/** Cumin's bed: a crate, with straw in it. Under him, and then its near side over him. */
export function paintCrateBed(g: Ctx, night: boolean, front: boolean) {
  const [wood, dark, straw] = night ? ['#7a5862', '#57405a', '#8d7a78'] : ['#c99258', '#a06a3e', '#e6c675'];
  if (front) {
    box(g, dark, -27, 12, 54, 12, 2);
    box(g, wood, -26, 13, 52, 4.4, 1);
    box(g, wood, -26, 18.6, 52, 4.4, 1);
    return;
  }
  oval(g, 'rgba(50,35,45,.28)', 2, 22, 30, 6);
  box(g, dark, -27, 0, 54, 20, 2);
  oval(g, straw, 0, 12, 25, 8);
}
