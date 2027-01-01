// Everything is drawn in code: flat travel-poster shapes, no outlines, light grain. See docs/look.
// Each painter draws around (0, 0) in units where a tile is 50 wide.
import type { Thing } from './rules/camp.ts';
import { CHEEKS, CLOTH, EYES, GLASSES, HAIR, HAIR_COLORS, HATS, MOUTHS, PANTS, PANTS_COLORS, PATTERNS, SKINS, type Look } from './rules/look.ts';
import type { Loot, Tile } from './rules/raid.ts';
import type { Ware } from './rules/shop.ts';

export type Ctx = CanvasRenderingContext2D;
export type Palette = {
  sky: string[]; orb: string; halo: string; far: string; mid: string; near: string; road: string; line: string;
  floor: string; floor2: string; edge: string; shade: string; leaf: string; leaf2: string; trunk: string; rock: string; rock2: string;
  cloth: string; cloth2: string; metal: string; red: string; teal: string; gold: string; cream: string; ink: string;
  ground: string; ground2: string; wall: string; wallTop: string; zombie: string; rags: string;
};

export const DAY: Palette = {
  sky: ['#e08a50', '#e9a15b', '#f0bb78', '#f6d59c', '#f8e3b8'], orb: '#d9573f', halo: 'rgba(217,87,63,.25)', far: '#c98468', mid: '#9c5a55', near: '#5d4152', road: '#4a3a4c', line: '#f3d9a0',
  floor: '#d9c48c', floor2: '#d1ba80', edge: '#5d4152', shade: 'rgba(93,65,82,.28)', leaf: '#4f7a63', leaf2: '#6d9a70', trunk: '#6e4a45', rock: '#927d80', rock2: '#b3a09b',
  cloth: '#c9693f', cloth2: '#efb765', metal: '#6b5a68', red: '#d9573f', teal: '#3f8a86', gold: '#efb765', cream: '#f8e3b8', ink: '#2f2635',
  ground: '#b39a90', ground2: '#aa9188', wall: '#8a5560', wallTop: '#a96a68', zombie: '#8fa86b', rags: '#6d6a78',
};
export const NIGHT: Palette = {
  sky: ['#2b2a55', '#3a3668', '#55477c', '#7a5a86', '#a8707f'], orb: '#f3e3bd', halo: 'rgba(243,227,189,.18)', far: '#4d4a7a', mid: '#3c3763', near: '#2a2549', road: '#231f3d', line: '#d9b56a',
  floor: '#6b6a92', floor2: '#626087', edge: '#2a2549', shade: 'rgba(20,14,45,.4)', leaf: '#33566a', leaf2: '#4a7480', trunk: '#463552', rock: '#5f5a80', rock2: '#7f799c',
  cloth: '#a8564c', cloth2: '#d9a05c', metal: '#4a4468', red: '#e0654a', teal: '#2f6f78', gold: '#efb765', cream: '#f6dfa8', ink: '#151228',
  ground: '#56527a', ground2: '#4f4b72', wall: '#6d4668', wallTop: '#8a5a78', zombie: '#8fb083', rags: '#5a5880',
};
export const palette = (night: boolean) => (night ? NIGHT : DAY);

const TAU = Math.PI * 2;
export function shape(g: Ctx, color: string, path: () => void) {
  g.beginPath();
  path();
  g.fillStyle = color;
  g.fill();
}
export const box = (g: Ctx, c: string, x: number, y: number, w: number, h: number, r = 0) => shape(g, c, () => g.roundRect(x, y, w, h, r));
export const dot = (g: Ctx, c: string, x: number, y: number, r: number) => shape(g, c, () => g.arc(x, y, r, 0, TAU));
export const oval = (g: Ctx, c: string, x: number, y: number, a: number, b: number, turn = 0) => shape(g, c, () => g.ellipse(x, y, a, b, turn, 0, TAU));
export const poly = (g: Ctx, c: string, ...p: number[]) =>
  shape(g, c, () => {
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
  });
export function line(g: Ctx, c: string, width: number, path: () => void) {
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
const heart = (g: Ctx, c: string, x: number, y: number, r: number) =>
  shape(g, c, () => {
    g.moveTo(x, y + r);
    g.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 0.9, y - r * 1.5, x, y - r * 0.4);
    g.bezierCurveTo(x + r * 0.9, y - r * 1.5, x + r * 1.9, y - r * 0.2, x, y + r);
  });

/** All of her face but the eyes, which go over hair and hats. */
function paintFace(g: Ctx, l: Look) {
  const [mouth, cheeks] = [MOUTHS[l.mouth], CHEEKS[l.cheeks]];
  const dark = l.skin > 3;
  if (cheeks === 'Blush' || cheeks === 'Blush and freckles') for (const x of [-4.2, 7]) oval(g, dark ? 'rgba(226,96,84,.5)' : 'rgba(226,84,84,.42)', x, -8.8, 1.9, 1.3);
  if (cheeks === 'Freckles' || cheeks === 'Blush and freckles') for (const x of [-4.2, 6.6]) for (const [a, b] of [[-1.3, -0.3], [0.1, 0.5], [1.4, -0.4]]) dot(g, dark ? '#4a2a1e' : '#a8623c', x + a, -9.2 + b, 0.45);
  if (cheeks === 'Beauty mark') dot(g, '#3a1f2b', 6, -7.2, 0.65);
  if (cheeks === 'Plaster') {
    g.save();
    g.translate(-4.2, -8.6);
    g.rotate(-0.35);
    box(g, '#f3cf9b', -2.4, -1, 4.8, 2, 1);
    box(g, '#d99a6a', -0.8, -1, 1.6, 2);
    g.restore();
  }
  if (cheeks === 'Heart sticker') heart(g, '#e0486e', -4.2, -8.6, 1.4);
  if (mouth === 'No mouth') return;
  const ink = '#3a1f2b';
  line(g, dark ? 'rgba(30,10,15,.5)' : 'rgba(120,50,40,.5)', 0.8, () => { g.moveTo(2.4, -10.6); g.quadraticCurveTo(3.7, -9.5, 2.2, -9.3); });
  const smile = () => { g.moveTo(-0.8, -7.4); g.quadraticCurveTo(2, -4.9, 4.8, -7.4); };
  const open = () => { g.moveTo(-1, -7.7); g.lineTo(5, -7.7); g.quadraticCurveTo(4.6, -4.4, 2, -4.4); g.quadraticCurveTo(-0.6, -4.4, -1, -7.7); };
  if (mouth === 'Smile') line(g, ink, 1, smile);
  if (mouth === 'Smirk') line(g, ink, 1, () => { g.moveTo(0, -6.4); g.quadraticCurveTo(3, -5.7, 4.8, -7.9); });
  if (mouth === 'Cat smile') line(g, ink, 0.95, () => { g.moveTo(-0.8, -7.2); g.quadraticCurveTo(0.6, -5.2, 2, -7.1); g.quadraticCurveTo(3.4, -5.2, 4.8, -7.2); });
  if (mouth === 'Lipstick') {
    shape(g, '#c2324a', () => { g.moveTo(-0.6, -6.7); g.quadraticCurveTo(0.8, -8.3, 2, -7.4); g.quadraticCurveTo(3.2, -8.3, 4.6, -6.7); g.quadraticCurveTo(2, -4, -0.6, -6.7); });
    line(g, '#7d1f33', 0.5, () => { g.moveTo(0.2, -6.7); g.quadraticCurveTo(2, -6, 3.8, -6.7); });
  }
  if (mouth === 'Tongue out') {
    box(g, '#e8707f', 1.6, -6.6, 2.6, 3, 1.3);
    line(g, ink, 1, smile);
  }
  if (mouth === 'Grin' || mouth === 'Gap teeth') {
    shape(g, ink, open);
    box(g, '#fff6e6', -0.3, -7.5, 4.6, 1.4, 0.4);
    if (mouth === 'Gap teeth') box(g, ink, 1.6, -7.5, 0.9, 1.5);
    else oval(g, '#e8707f', 2, -5, 1.4, 0.6);
  }
}

function paintEyesOf(g: Ctx, l: Look) {
  const [eyes, ink, hair] = [EYES[l.eyes], '#2f2635', HAIR_COLORS[l.hairColor][1]];
  if (l.mouth) for (const c of [hair, 'rgba(40,20,40,.4)']) line(g, c, 0.95, () => { g.moveTo(-2.8, -15.1); g.quadraticCurveTo(-1.4, -16.1, 0.2, -15.5); g.moveTo(3.8, -15.5); g.quadraticCurveTo(5.4, -16.1, 6.8, -15.1); });
  for (const [x, s] of [[-1, -1], [5, 1]]) { // `s`: which way is out
    if (eyes === 'Dots') dot(g, ink, x, -12.5, 1.5);
    else if (eyes === 'Happy') line(g, ink, 1.1, () => { g.moveTo(x - 1.6, -11.8); g.quadraticCurveTo(x, -14.4, x + 1.6, -11.8); });
    else if (eyes === 'Round') {
      oval(g, '#fffaf0', x, -12.4, 2.3, 2.5);
      dot(g, ink, x + 0.4, -12.3, 1.5);
      dot(g, '#fff', x + 0.9, -12.9, 0.5);
    } else if (eyes === 'Sleepy') {
      shape(g, ink, () => g.arc(x, -12.6, 1.7, 0, Math.PI));
      line(g, ink, 0.9, () => { g.moveTo(x - 2, -12.6); g.lineTo(x + 2, -12.6); });
    } else {
      oval(g, ink, x, -12.3, 1.45, 1.75);
      dot(g, '#fff', x + 0.5, -12.9, 0.5);
      if (eyes === 'Lashes') line(g, ink, 0.7, () => { g.moveTo(x + s, -13.2); g.lineTo(x + 2.5 * s, -14.3); g.moveTo(x + 1.2 * s, -12.5); g.lineTo(x + 2.9 * s, -13); });
      else line(g, ink, 0.95, () => { g.moveTo(x - 1.4 * s, -13.5); g.quadraticCurveTo(x + 0.6 * s, -14.6, x + 3 * s, -14.2); });
    }
  }
}

const star = (g: Ctx, c: string, x: number, y: number, r: number) =>
  poly(g, c, ...Array.from({ length: 10 }, (_, i) => { const [a, far] = [(i * TAU) / 10 - TAU / 4, i % 2 ? r * 0.42 : r]; return [x + Math.cos(a) * far, y + Math.sin(a) * far]; }).flat());

function paintLegs(g: Ctx, l: Look) {
  const [pants, c, skin] = [PANTS[l.pants], PANTS_COLORS[l.pantsColor][1], SKINS[l.skin][1]];
  const both = (color: string, y: number, h: number, r = 2) => { for (const x of [-7, 1]) box(g, color, x, y, 6, h, r); };
  if (pants === 'Shorts' || pants === 'Skirt') {
    both(skin, 8, 11);
    both('#4b3a4f', 15.8, 3.2, 1.2); // boots
    if (pants === 'Shorts') both(c, 8, 5.4, 1);
    else poly(g, c, -8, 8, 8, 8, 11, 14.2, -11, 14.2);
  } else if (pants === 'Flares') for (const x of [-4, 4]) poly(g, c, x - 3, 8, x + 3, 8, x + 4.6, 19, x - 4.6, 19);
  else {
    both(c, 8, 11);
    if (pants === 'Striped leggings') both('rgba(255,243,210,.85)', 11.4, 1.7, 0);
    if (pants === 'Striped leggings') both('rgba(255,243,210,.85)', 15, 1.7, 0);
  }
}

/** An arm held out, in the sleeve of her shirt. */
export function paintSleeve(g: Ctx, l: Look, x: number, y: number, w: number, h: number) {
  const [pattern, c, trim] = [PATTERNS[l.pattern], CLOTH[l.shirt][1], trimOf(l)];
  box(g, pattern === 'Two-tone' ? trim : c, x, y, w, h, h / 2);
  for (let i = 0; i < 3; i++) {
    const at = x + 3 + i * 3.6;
    if (pattern === 'Stripes') box(g, trim, at, y, 1.8, h);
    if (pattern === 'Dots') dot(g, trim, at + 1, y + h / 2, 1.1);
    if (pattern === 'Checks') box(g, 'rgba(40,20,40,.3)', at, y, 1.8, h);
    if (pattern === 'Tie-dye') box(g, ['#efb765', '#dd8390', '#3f8a86'][i], at, y, 3.6, h);
  }
}

/** What shows up on her shirt. */
export const trimOf = (l: Look) => ({ White: '#d9573f', Gold: '#8a5a3c', Mustard: '#5d4152', Sky: '#fff6dc' } as Record<string, string>)[CLOTH[l.shirt][0]] ?? '#f8e3b8';
function paintShirt(g: Ctx, l: Look) {
  const [pattern, c] = [PATTERNS[l.pattern], CLOTH[l.shirt][1]];
  const trim = trimOf(l);
  const sleeves = (color: string) => { box(g, color, -12, -4, 5, 11, 2.5); box(g, color, 7, -4, 5, 11, 2.5); };
  box(g, c, -9, -6, 18, 16, 5);
  sleeves(pattern === 'Two-tone' ? trim : c);
  if (pattern !== 'Plain' && pattern !== 'Two-tone') {
    g.save();
    g.beginPath();
    g.roundRect(-9, -6, 18, 16, 5);
    g.roundRect(-12, -4, 5, 11, 2.5);
    g.roundRect(7, -4, 5, 11, 2.5);
    g.clip();
    if (pattern === 'Stripes') for (const y of [-1.6, 2.4, 6.4]) box(g, trim, -13, y, 26, 1.9);
    if (pattern === 'Dots') for (const [x, y] of [[-6, 0], [0, 0], [6, 0], [-3, 3.4], [3, 3.4], [-9.5, 3.4], [9.5, 3.4], [-6, 6.8], [0, 6.8], [6, 6.8]]) dot(g, trim, x, y, 1.15);
    if (pattern === 'Checks') {
      for (const x of [-10.5, -4.5, 1.5, 7.5]) box(g, 'rgba(40,20,40,.3)', x, -7, 3, 18);
      for (const y of [-2.5, 3.5]) box(g, 'rgba(40,20,40,.3)', -13, y, 26, 3);
    }
    if (pattern === 'Heart') heart(g, trim, 0.5, 2.6, 4.2);
    if (pattern === 'Star') star(g, trim, 0.5, 2.6, 5);
    if (pattern === 'Sailor collar') {
      for (const x of [-13, 7]) box(g, trim, x, 3.4, 6, 1.6);
      poly(g, trim, -9, -6, 10, -6, 7.6, -1.4, 0.5, 4.4, -6.6, -1.4);
      poly(g, c, -3.6, -6, 4.6, -6, 0.5, 1.4);
      poly(g, '#3a4a6b', 0.5, 3.6, -3.4, 1.8, -3.4, 6.2);
      poly(g, '#3a4a6b', 0.5, 3.6, 4.4, 1.8, 4.4, 6.2);
    }
    if (pattern === 'Mountains') {
      dot(g, trim, 5, 0.6, 1.9);
      poly(g, 'rgba(50,30,60,.75)', -13, 9, -3.4, -0.6, 1.4, 4.4, 4.6, 2, 13, 9, 13, 11, -13, 11);
      poly(g, '#fff6e6', -3.4, -0.6, -5.8, 1.8, -4, 1.5, -3, 2.5, -1.4, 1.5);
    }
    if (pattern === 'Tie-dye') {
      const swirl = ['#dd8390', '#efb765', '#3f8a86', '#fff3d2', '#7d5a86', '#efb765', '#3f8a86'];
      swirl.forEach((color, i) => {
        const edge = (k: number, r: number) => { const a = (k * TAU) / swirl.length + r * 0.13; return [Math.cos(a) * r, 2 + Math.sin(a) * r]; };
        poly(g, color, ...[0, 4, 8, 12, 16].flatMap((r) => edge(i, r)), ...[16, 12, 8, 4].flatMap((r) => edge(i + 1.05, r)));
      });
    }
    g.restore();
  }
  if (PANTS[l.pants] === 'Overalls') {
    const p = PANTS_COLORS[l.pantsColor][1];
    line(g, p, 2.2, () => { for (const x of [-5, 5]) { g.moveTo(x, -5); g.lineTo(x, 2); } });
    box(g, p, -6.4, 0.6, 12.8, 8, 1.5);
    box(g, p, -9, 6, 18, 6, 2);
    box(g, 'rgba(255,243,210,.3)', -2.6, 3.4, 5.2, 3.2, 0.8);
    for (const x of [-5, 5]) dot(g, '#efb765', x, 1.8, 1);
  }
}

export function paintHero(g: Ctx, l: Look) {
  const [hair, hat, glasses] = [HAIR[l.hair], HATS[l.hat], GLASSES[l.glasses]];
  const [color, skin] = [HAIR_COLORS[l.hairColor][1], SKINS[l.skin][1]];
  // These sit on the hair instead of covering it
  const bare = hat === 'No hat' || hat === 'Headphones' || hat === 'Flower crown' || hat === 'Rose';
  oval(g, 'rgba(40,25,50,.28)', 0, 19, 14, 4.5);
  // Hair behind the head
  if (hair === 'Long') box(g, color, -11, -16, 22, 21, 7);
  if (hair === 'Bob') poly(g, color, -9, -20, 9, -20, 14, -4.5, -14, -4.5);
  if (hair === 'Mohawk' && bare) poly(g, color, -9, -10, -15, -16, -11.5, -19, -13, -24, -8, -24.5, -7, -30, -2, -27.5, 2, -32, 4.5, -27, 9, -28, 8, -18);
  if (hair === 'Ponytail') oval(g, color, -13, -10, 5, 10, 0.35);
  if (hair === 'Puffs') for (const s of [-1, 1]) dot(g, color, (bare ? 10 : 12) * s, bare ? -20 : -12, bare ? 6.5 : 5.5);
  if (hair === 'Bun') dot(g, color, bare ? -4 : -11, bare ? -25 : -9, 5.5);
  if (hair === 'Half up' && bare) dot(g, color, -1, -26.5, 5);
  if (hair === 'Afro') for (const [x, y, r] of bare ? [[0, -18, 13.5]] : [[-9.5, -12, 6.5], [9.5, -12, 6.5]]) dot(g, color, x, y, r);
  if (hair === 'Waves' || hair === 'Half up' || hair === 'Long with bangs' || hair === 'Side sweep') box(g, color, -11, -17, 22, 18, 7);
  if (hair === 'Waves') for (const s of [-1, 1]) for (const [x, y, r] of [[10.5, -13, 4], [12, -7, 4.2], [11.5, -1, 4.2], [12.5, 4, 3.4]]) dot(g, color, x * s, y, r);
  if (hair === 'Space buns') for (const s of [-1, 1]) dot(g, color, (bare ? 7.5 : 11) * s, bare ? -25 : -9, bare ? 4.8 : 4.2);
  if (hair === 'High ponytail') {
    if (bare) oval(g, color, -13, -20.5, 4.6, 10, 0.75);
    else oval(g, color, -13, -10, 5, 10, 0.35);
  }
  if (hair === 'Curly bob') for (const s of [-1, 1]) for (const [x, y, r] of [[9.5, -16, 4], [11, -11, 4.4], [9.5, -6, 4]]) dot(g, color, x * s, y, r);
  if (hair === 'Pigtails') for (const s of [-1, 1]) oval(g, color, 14 * s, -7, 4.2, 8.5, -0.35 * s);
  paintLegs(g, l);
  box(g, CLOTH[l.pack][1], -13, -5, 9, 14, 3);
  paintShirt(g, l);
  dot(g, skin, -9.5, 8, 2.6);
  dot(g, skin, 9.5, 8, 2.6);
  if (hair === 'Braids') for (const s of [-1, 1]) for (const [y, r] of [[-9, 3.4], [-4, 3.1], [0.5, 2.7]]) dot(g, color, 10.5 * s, y, r);
  dot(g, skin, 0, -13, 9.5);
  paintFace(g, l);
  /** Over the top of the head: the more `drop`, the higher it stops above the eyes. */
  const top = (c: string, drop: number) =>
    shape(g, c, () => {
      g.arc(0, -14, 10.2, Math.PI * 0.97, Math.PI * 2.03);
      g.quadraticCurveTo(2, -14 - drop, -10.2, -13);
    });
  if (hair === 'Curly' || (hair === 'Curly bob' && bare)) for (const [x, y] of bare ? [[-8, -18], [-4, -22], [2, -23], [7, -20], [-9, -14], [9, -16]] : [[-10, -11], [-9, -14], [10, -13]]) dot(g, color, x, y, bare ? 4.6 : 3.8);
  else if (hair === 'Buzz cut') {
    g.globalAlpha = 0.6; // skin shows through
    top(color, 8);
    g.globalAlpha = 1;
  } else if (hair !== 'Mohawk') {
    if (hair === 'Spiky' && bare) poly(g, color, -10, -12, -15, -15, -11, -18, -14, -23, -8, -22.5, -7, -28, -2, -24.5, 2, -29.5, 4.5, -24, 10, -26, 9.5, -20, 14, -19, 10, -14);
    top(color, 6);
    if (hair === 'Bangs' || hair === 'Bob' || hair === 'Long with bangs') box(g, color, -10, -20, 19.5, 5, 1.5); // a straight fringe
    if (hair === 'Bangs') box(g, color, -10.3, -17, 4, 8, 2);
  }
  if (hair === 'Side sweep') shape(g, color, () => { g.moveTo(-10.2, -12); g.quadraticCurveTo(-9, -21, 0, -23); g.lineTo(9.8, -17); g.quadraticCurveTo(-3, -18.5, -8.4, -8.5); });
  if (hair === 'Side braid') {
    for (const [x, y, r] of [[-9.6, -8.5, 3.5], [-8.8, -4, 3.3], [-7.6, 0.2, 3], [-6.4, 3.8, 2.5]]) dot(g, color, x, y, r);
    dot(g, '#efb765', -5.8, 6.2, 1.5);
  }
  if (hair === 'High ponytail' && bare) dot(g, '#efb765', -6.6, -23.4, 2);
  if (hair === 'Pigtails') for (const s of [-1, 1]) dot(g, '#efb765', 10.6 * s, -13, 1.8);
  if (hat !== 'No hat') {
    const c = CLOTH[l.hatColor][1];
    if (hat === 'Bucket hat') {
      poly(g, c, -8, -26.5, 8, -26.5, 10.5, -18, -10.5, -18);
      line(g, c, 2, () => { g.moveTo(-7.5, -26.5); g.lineTo(7.5, -26.5); });
      poly(g, c, -10.5, -19.5, 10.5, -19.5, 15, -15, -15, -15);
      poly(g, 'rgba(40,20,40,.18)', -10.5, -19.5, 10.5, -19.5, 15, -15, -15, -15);
    } else if (hat === 'Sun hat') {
      shape(g, '#ecd09a', () => g.arc(0, -18, 9.5, Math.PI, 0));
      oval(g, '#e2bf80', 0, -17.6, 18, 3.4);
      box(g, c, -9.7, -21.6, 19.4, 3.6, 1);
    } else if (hat === 'Cowboy hat') {
      shape(g, c, () => { g.moveTo(-9, -18); g.lineTo(-7.8, -27.5); g.quadraticCurveTo(-4.5, -32, 0, -28); g.quadraticCurveTo(4.5, -32, 7.8, -27.5); g.lineTo(9, -18); g.closePath(); });
      shape(g, c, () => { g.moveTo(-17.5, -22.5); g.quadraticCurveTo(-10, -18.5, 0, -19); g.quadraticCurveTo(10, -18.5, 17.5, -22.5); g.quadraticCurveTo(12, -14.6, 0, -15); g.quadraticCurveTo(-12, -14.6, -17.5, -22.5); });
      line(g, 'rgba(40,20,40,.45)', 1.8, () => { g.moveTo(-8.3, -20.3); g.quadraticCurveTo(0, -19, 8.3, -20.3); });
    } else if (hat === 'Rain hat') {
      top(c, 2);
      poly(g, c, -10.5, -19.5, 10, -19.5, 15.5, -15.6, 3, -15.4, -9, -12.5, -18, -7);
      poly(g, 'rgba(40,20,40,.18)', -10.5, -18.5, 10, -18.5, 15.5, -15.6, 3, -15.4, -9, -12.5, -18, -7);
      line(g, 'rgba(255,240,210,.55)', 1.2, () => { g.moveTo(1, -24); g.quadraticCurveTo(3, -22, 3, -19.6); });
    } else if (hat === 'Rose') {
      poly(g, '#5f8a5a', -8, -21, -15, -21.5, -11, -16.5);
      poly(g, '#5f8a5a', -7, -21, -5, -28, -2.5, -22);
      dot(g, c, -7.5, -21, 4.2);
      line(g, 'rgba(40,20,40,.4)', 0.9, () => { g.arc(-7.5, -21, 2.4, 0.4, 4.2); g.moveTo(-6.5, -21); g.arc(-7.5, -21, 1, 0, 3.6); });
    } else if (hat === 'Potato hat') {
      // Knitted, lumpy, with eyes of its own. The rim is the color you pick
      shape(g, '#a8713f', () => { g.moveTo(-11, -15.5); g.bezierCurveTo(-14, -25, -10, -34, -2, -33.5); g.bezierCurveTo(4, -36, 13, -32, 11.5, -24); g.quadraticCurveTo(13, -19, 11, -15.5); });
      shape(g, '#d8a25c', () => { g.moveTo(-10.4, -16); g.bezierCurveTo(-13, -25, -9.5, -33, -2, -32.5); g.bezierCurveTo(3.5, -34.6, 10, -31, 8.8, -24); g.quadraticCurveTo(10, -19, 8.6, -16); });
      line(g, '#bd8648', 1, () => { for (const x of [-6, -1, 4]) for (const y of [-29, -25, -21]) { g.moveTo(x - 1.6, y - 1.2); g.lineTo(x, y + 0.6); g.lineTo(x + 1.6, y - 1.2); } });
      for (const [x, y] of [[-7.4, -25.6], [1.6, -27.6], [6.4, -22.4]]) { oval(g, '#8a5a30', x, y, 1.9, 1.1); line(g, '#f2d29a', 0.8, () => { g.moveTo(x - 1.8, y - 1.5); g.quadraticCurveTo(x, y - 2.5, x + 1.8, y - 1.5); }); }
      box(g, c, -11.4, -18.8, 22.8, 5, 2.5);
      line(g, 'rgba(40,20,40,.22)', 1, () => { for (let x = -8; x < 10; x += 3.2) { g.moveTo(x, -18); g.lineTo(x, -14.6); } });
    } else if (hat === 'Bandana') {
      poly(g, c, -9, -17, -17, -20, -15.5, -14.5);
      poly(g, c, -9, -16, -15, -11, -11, -9.5);
      top(c, 4);
      for (const [x, y] of [[-5, -20], [0, -21.8], [5, -20]]) dot(g, 'rgba(255,240,210,.8)', x, y, 0.95);
    } else if (hat === 'Headphones') {
      line(g, '#2f2635', 2.6, () => g.arc(0, -14, 11.3, Math.PI, 0));
      for (const s of [-1, 1]) box(g, c, 11 * s - 2.6, -18, 5.2, 9, 2.4);
    } else if (hat === 'Flower crown') {
      line(g, '#5f8a5a', 2, () => g.arc(0, -12, 10.8, Math.PI * 1.13, Math.PI * 1.87));
      for (const a of [1.15, 1.33, 1.5, 1.67, 1.85]) {
        const [x, y] = [Math.cos(a * Math.PI) * 10.8, -12 + Math.sin(a * Math.PI) * 10.8];
        for (let i = 0; i < 5; i++) dot(g, c, x + Math.cos((i * TAU) / 5) * 1.7, y + Math.sin((i * TAU) / 5) * 1.7, 1.5);
        dot(g, '#fff3d2', x, y, 1.1);
      }
    } else if (hat === 'Beanie' || hat === 'Cat beanie') {
      if (hat === 'Beanie') dot(g, c, 0, -25.5, 3);
      else for (const s of [-1, 1]) { poly(g, c, 1.5 * s, -23, 8.5 * s, -31, 10.5 * s, -17); poly(g, 'rgba(255,240,210,.45)', 4.5 * s, -23.5, 8 * s, -28, 8.8 * s, -20.5); }
      top(c, 3);
      box(g, c, -11, -18.5, 22, 5, 2.5);
      box(g, 'rgba(255,240,210,.3)', -11, -18.5, 22, 5, 2.5); // the fold
    } else {
      top(c, 1);
      box(g, c, 1, -17.5, 14, 3.8, 1.9);
    }
  }
  const ink = '#2f2635';
  if (glasses === 'Sunglasses') {
    box(g, ink, -9.5, -14, 18, 1.6);
    for (const x of [-1.6, 5.4]) {
      box(g, ink, x - 3.1, -14.4, 6.2, 5, 2);
      line(g, '#86b8c4', 1, () => { g.moveTo(x - 1.4, -11.2); g.lineTo(x + 0.6, -13.2); }); // a glint
    }
    return;
  }
  if (glasses === 'Heart shades' || glasses === '3D glasses' || glasses === 'Goggles' || glasses === 'Cat-eyes' || glasses === 'Star shades') {
    if (glasses === 'Goggles') {
      box(g, ink, -9.5, -14, 19, 2.6);
      box(g, '#f4ead6', -5.4, -16.6, 14.6, 7.8, 3.6);
      box(g, '#ee8434', -4.2, -15.4, 12.2, 5.4, 2.6);
      line(g, '#ffe3a8', 1.2, () => { g.moveTo(-1.6, -11.8); g.lineTo(0.8, -14); });
    } else if (glasses === '3D glasses') {
      box(g, '#f4ead6', -9.5, -15.6, 19, 2);
      box(g, '#f4ead6', -5.4, -15.8, 14.4, 7, 1.2);
      box(g, '#d8443c', -4.2, -14.4, 5.3, 4.4, 0.6);
      box(g, '#3f86c4', 2.6, -14.4, 5.3, 4.4, 0.6);
    } else if (glasses === 'Star shades') {
      line(g, '#e3a03c', 1.2, () => { g.moveTo(-9.5, -13.6); g.lineTo(6, -13); });
      for (const x of [-1.8, 5.6]) { star(g, '#e3a03c', x, -12, 4.3); star(g, '#3a2838', x, -12, 2.7); }
    } else if (glasses === 'Heart shades') {
      line(g, '#c93f63', 1.2, () => { g.moveTo(-9.5, -13.6); g.lineTo(8, -13.6); });
      for (const x of [-1.8, 5.6]) heart(g, '#e0486e', x, -12, 3.5);
      for (const x of [-1.8, 5.6]) dot(g, '#ffc9d4', x - 1.4, -13.2, 0.7);
    } else {
      line(g, ink, 1.2, () => { g.moveTo(-9.5, -13.6); g.lineTo(6, -13.2); });
      poly(g, ink, -7, -16.8, 1.2, -14, 0.6, -10, -3.2, -9.6);
      poly(g, ink, 11, -16.8, 2.8, -14, 3.4, -10, 7.2, -9.6);
      for (const x of [-2.2, 6]) dot(g, '#86b8c4', x, -12.2, 1.4);
    }
    return;
  }
  paintEyesOf(g, l);
  if (glasses === 'Red frames') {
    for (const x of [-1.7, 5.7]) shape(g, 'rgba(255,255,255,.35)', () => g.arc(x, -12.3, 3.6, 0, TAU));
    line(g, '#c2352f', 1.7, () => { for (const x of [-1.7, 5.7]) { g.moveTo(x + 3.6, -12.3); g.arc(x, -12.3, 3.6, 0, TAU); } g.moveTo(-5.2, -12.8); g.lineTo(-9.2, -13.4); });
  }
  if (glasses === 'Glasses') {
    for (const x of [-1.4, 5.4]) shape(g, 'rgba(255,255,255,.4)', () => g.arc(x, -12.3, 3, 0, TAU));
    line(g, ink, 1.1, () => { for (const x of [-1.4, 5.4]) { g.moveTo(x + 3, -12.3); g.arc(x, -12.3, 3, 0, TAU); } g.moveTo(-4.4, -12.8); g.lineTo(-9, -13.4); });
  }
}

// ---- Things in the camp ----
/** `bike`: how many of its repairs are done. */
export function paintThing(g: Ctx, thing: Thing, p: Palette, night: boolean, bike = 0) {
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
    paintBike(g, p, bike);
  } else if (thing === 'sign') {
    oval(g, p.shade, 3, 18, 14, 4.5);
    box(g, p.trunk, -2.5, -8, 5, 26, 1);
    poly(g, p.red, -20, -24, 14, -24, 22, -15, 14, -6, -20, -6);
    box(g, p.cream, -14, -17.5, 22, 5, 1.5);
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

/** The bike, by how many repairs are done: 1 the front wheel, 2 the chain and brakes, 3 the rack and basket. Stands on y = 17. */
export function paintBike(g: Ctx, p: Palette, fixed: number) {
  oval(g, p.shade, fixed < 2 ? 2 : 0, 17, 24, 5);
  g.save();
  if (fixed < 2) g.transform(1, 0, -0.4, 0.8, 2.8, 3.4); // it can't stand up yet
  line(g, p.ink, 3, () => g.arc(-13, 7, 9.5, 0, TAU));
  line(g, p.ink, 3, () => {
    if (fixed) return g.arc(13, 7, 9.5, 0, TAU);
    g.moveTo(7, -4); // bent like a taco
    g.bezierCurveTo(12, 6, 17, 7, 25, 1);
    g.bezierCurveTo(27, 13, 19, 18, 12, 16);
    g.bezierCurveTo(5, 14, 3, 4, 7, -4);
  });
  if (fixed > 2) line(g, p.metal, 2.4, () => { g.moveTo(-24, -5); g.lineTo(-7, -5); g.moveTo(-21, -5); g.lineTo(-13, 7); }); // the rack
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
  if (fixed > 1) {
    line(g, '#fff6dc', 1.8, () => { g.moveTo(-13, 4.6); g.lineTo(0, 3.4); g.moveTo(-13, 9.4); g.lineTo(0, 10.6); }); // the chain
    dot(g, '#fff6dc', 0, 7, 3.6);
    dot(g, p.metal, 0, 7, 1.7);
  }
  if (fixed > 2) {
    poly(g, p.trunk, 10, -18, 28, -18, 25, -5, 13, -5);
    line(g, p.gold, 1.5, () => { g.moveTo(11.5, -12); g.lineTo(26.5, -12); g.moveTo(16, -17); g.lineTo(17, -6); g.moveTo(22, -17); g.lineTo(21, -6); });
    line(g, p.gold, 2.6, () => { g.moveTo(10, -18); g.lineTo(28, -18); });
  }
  g.restore();
}

/** What each repair adds to the bike, for its item card. In the order of REPAIRS, about 60 across. */
export const UPGRADES: ((g: Ctx, p: Palette) => void)[] = [
  (g, p) => {
    line(g, p.metal, 1.4, () => { for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 25, Math.sin(a) * 25); } });
    line(g, p.ink, 6, () => g.arc(0, 0, 28, 0, TAU));
    line(g, p.gold, 2, () => g.arc(0, 0, 23.5, 0, TAU));
    dot(g, p.red, 0, 0, 5);
    dot(g, p.cream, 0, 0, 2);
  },
  (g, p) => {
    // The chain runs around a big cog and a small one
    const chain = (c: string, w: number, dash: number[]) => {
      g.setLineDash(dash);
      line(g, c, w, () => { g.arc(-14, 3, 17, Math.PI / 2, -Math.PI / 2); g.lineTo(20, -5); g.arc(20, 3, 8, -Math.PI / 2, Math.PI / 2); g.closePath(); });
      g.setLineDash([]);
    };
    dot(g, p.red, -14, 3, 13);
    dot(g, p.cream, -14, 3, 7);
    dot(g, p.ink, -14, 3, 3);
    dot(g, p.metal, 20, 3, 5);
    chain(p.ink, 6, []);
    chain('#fff6dc', 3, [1, 5]);
    // A brake lever above
    line(g, p.ink, 6, () => { g.moveTo(-16, -26); g.lineTo(10, -26); });
    line(g, p.metal, 3, () => { g.moveTo(10, -25); g.quadraticCurveTo(4, -17, -14, -18.5); });
  },
  (g, p) => {
    line(g, p.metal, 3, () => { g.moveTo(-28, 24); g.lineTo(28, 24); g.moveTo(-20, 24); g.lineTo(-14, 32); g.moveTo(20, 24); g.lineTo(14, 32); }); // the rack
    line(g, p.trunk, 3, () => { g.moveTo(-20, -14); g.bezierCurveTo(-16, -36, 16, -36, 20, -14); });
    poly(g, p.trunk, -30, -14, 30, -14, 23, 21, -23, 21);
    line(g, p.gold, 2.4, () => {
      for (const y of [-5, 4, 13]) { const x = 28 - (y + 14) / 5; g.moveTo(-x + 1, y); g.lineTo(x - 1, y); }
      for (const x of [-18, -6, 6, 18]) { g.moveTo(x, -12); g.lineTo(x * 0.8, 19); }
    });
    line(g, p.gold, 5, () => { g.moveTo(-30, -14); g.lineTo(30, -14); });
  },
];

// ---- The raid ----
/** `back`: seen from behind, when it's facing away. */
/** `asleep`: on its feet, head down. `boss`: the manager, in a shirt and tie. */
export function paintZombie(g: Ctx, p: Palette, back: boolean, asleep = false, boss = false, hat = false) {
  const helmet = () => { oval(g, p.gold, 0, -19, 10.5, 7); box(g, p.gold, back ? -11 : -10, -18.5, back ? 22 : 25, 4, 2); box(g, p.cream, -1.5, -26, 3, 8, 1.5); };
  const shirt = boss ? p.cream : p.rags;
  oval(g, p.shade, 0, 19, 14, 4.5);
  box(g, p.rags, -7, 8, 6, 11, 2);
  box(g, p.rags, 1, 9, 6, 9, 2);
  if (back) box(g, p.zombie, 6, -4, 5, 12, 2.5);
  box(g, shirt, -9, -6, 18, 16, 5);
  if (asleep) {
    for (const x of [-12, 7]) box(g, p.zombie, x, -3, 5, 14, 2.5);
    dot(g, p.zombie, 1, -9, 9.5);
    for (const x of [-2, 5]) box(g, '#2f2635', x - 2.2, -8, 4.4, 1.7, 0.8);
    return box(g, '#4a3a4c', 0, -3.6, 4, 2, 1);
  }
  if (!back) {
    box(g, p.zombie, 5, -4, 15, 5, 2.5);
    box(g, p.zombie, 3, 2, 15, 5, 2.5);
    if (boss) {
      poly(g, p.red, -3, -5, 2, -5, 1, -2, 3, 8, -0.5, 12, -4, 8, -2, -2);
      box(g, p.gold, -8, 3, 4, 5, 1); // the key, on his belt
    } else poly(g, p.zombie, -6, 10, -3, 3, 0, 10);
  } else box(g, p.zombie, -12, -4, 5, 12, 2.5);
  dot(g, p.zombie, 0, -13, 9.5);
  if (back) return hat ? helmet() : poly(g, p.rags, -9, -15, -4, -22, 3, -22.5, 8, -17, 2, -15, -3, -12);
  dot(g, '#fff6dc', -1, -14.5, 2.8);
  dot(g, '#fff6dc', 5.5, -14.5, 3.3);
  dot(g, '#2f2635', -0.4, -14.3, 1.1);
  dot(g, '#2f2635', 6.2, -14.3, 1.2);
  box(g, '#4a3a4c', -1, -8.6, 7, 2.4, 1);
  if (hat) helmet();
}

// ---- Moose ----
// A big, long-haired brown tabby: dark stripes, tan belly, white chin, bushy dark-tipped tail
const FUR = { brown: '#9c7350', dark: '#4d382f', tan: '#d8b485', white: '#fff3dc', eye: '#c3cf5e', nose: '#c9786f' };

/** His head, around (0, 0), about 26 across. */
export function mooseHead(g: Ctx, blink: boolean) {
  const { brown, dark, tan, white, eye, nose } = FUR;
  for (const s of [-1, 1]) {
    poly(g, brown, s * 11, -3, s * 11.5, -18, s * 2.5, -9);
    poly(g, tan, s * 9, -7, s * 9.8, -14, s * 5, -9.5);
    line(g, dark, 1.3, () => { g.moveTo(s * 11, -16); g.lineTo(s * 12.6, -20.5); }); // the tufts on his ears
    poly(g, brown, s * 7, -5, s * 15.5, 2, s * 12, 3, s * 14, 7, s * 5, 9); // and his cheeks
  }
  oval(g, brown, 0, 0, 11.5, 10.5);
  line(g, dark, 1.7, () => {
    for (const x of [-4, 0, 4]) { g.moveTo(x, -9.5); g.lineTo(x * 0.8, -5.5); }
    for (const s of [-1, 1]) { g.moveTo(s * 12.5, 1); g.lineTo(s * 8.8, 0.6); g.moveTo(s * 12, 5); g.lineTo(s * 8.6, 3.6); }
  });
  oval(g, tan, 0, 3.4, 6.6, 4.6);
  oval(g, white, 0, 6.2, 4.6, 3.6);
  for (const s of [-1, 1]) {
    if (blink) line(g, dark, 1.5, () => g.arc(s * 4.9, -2.4, 2.5, 0.25, Math.PI - 0.25));
    else {
      oval(g, eye, s * 4.9, -1.6, 2.9, 2.6);
      oval(g, '#2f2635', s * 4.9, -1.6, 1, 2.2);
    }
  }
  poly(g, nose, -1.8, 2, 1.8, 2, 0, 4);
  line(g, dark, 0.8, () => { g.moveTo(0, 4); g.lineTo(0, 5.4); g.moveTo(-2.4, 6.2); g.quadraticCurveTo(-0.8, 7, 0, 5.4); g.quadraticCurveTo(0.8, 7, 2.4, 6.2); });
}

/** Moose, sitting, his feet on y = 18. `blink`: with his eyes shut. */
export function paintMoose(g: Ctx, blink = false) {
  const { brown, dark, tan, white } = FUR;
  oval(g, 'rgba(40,25,50,.28)', 2, 18, 18, 4.5);
  const tail = (c: string, w: number, from: number) => line(g, c, w, () => {
    if (!from) { g.moveTo(8, 14); g.quadraticCurveTo(23, 16, 21, 3); } else g.moveTo(21, 3);
    g.quadraticCurveTo(20, -3, 23, -7);
  });
  tail(brown, 9.5, 0);
  tail(dark, 8.5, 1);
  line(g, dark, 1.8, () => { g.moveTo(17, 9); g.lineTo(24, 10); g.moveTo(14, 11); g.lineTo(16.5, 17); });
  poly(g, brown, -9, -5, 9, -5, 14, 8, 13, 17, -13, 17, -14, 8);
  oval(g, brown, 0, 9, 13.5, 9.5);
  line(g, dark, 2, () => { for (const s of [-1, 1]) for (const y of [2, 6.5, 11]) { g.moveTo(s * 12.6, y); g.lineTo(s * 8.4, y + 1.2); } });
  poly(g, tan, -7, -3, 7, -3, 8, 5, 5, 8, 5.5, 13, 0, 16, -5.5, 13, -5, 8, -8, 5);
  poly(g, white, -5, -3, 5, -3, 3.5, 3, 0, 6.5, -3.5, 3);
  for (const x of [-5, 5]) oval(g, white, x, 16.4, 4.4, 2.8);
  g.save();
  g.translate(0, -11);
  mooseHead(g, blink);
  g.restore();
}

/** Moose, curled up asleep, his lowest side on y = 14. */
export function paintMooseAsleep(g: Ctx) {
  const { brown, dark, white } = FUR;
  oval(g, brown, 3, 3, 18.5, 11.5);
  line(g, dark, 2, () => { for (const x of [3, 9, 15]) { g.moveTo(x, -8 + (x - 3) * 0.25); g.quadraticCurveTo(x + 3.5, -4, x + 2.5, 1); } });
  // His tail, all the way round to his chin
  line(g, brown, 8.5, () => { g.moveTo(19, 4); g.quadraticCurveTo(17, 12.5, 1, 11); });
  line(g, dark, 7.5, () => { g.moveTo(1, 11); g.quadraticCurveTo(-3, 11, -6, 9.5); });
  oval(g, white, -15, 10.5, 4.2, 2.6);
  g.save();
  g.translate(-9, 1.5);
  g.rotate(-0.16);
  g.scale(0.88, 0.88);
  mooseHead(g, true);
  g.restore();
}

/** Moose in the bike's basket, painted over paintBike() with all its repairs done. */
export function paintMooseInBasket(g: Ctx, p: Palette) {
  g.save();
  g.translate(19, -21);
  g.scale(0.72, 0.72);
  mooseHead(g, true);
  g.restore();
  for (const x of [14, 24]) oval(g, FUR.white, x, -17.2, 2.6, 1.9);
  line(g, p.gold, 1.6, () => { g.moveTo(16.8, -18); g.lineTo(21.2, -18); });
}

/** Moose in your backpack, painted behind paintHero(): his head, out of the top of it. */
export function paintMooseInPack(g: Ctx) {
  g.save();
  g.translate(-15.5, -18);
  g.rotate(-0.16);
  g.scale(0.74, 0.74);
  mooseHead(g, false);
  g.restore();
}

/** What keeps the rain off him by your tent, painted over him: a tarp on two poles. He sits on (0, 0). */
export function paintTarp(g: Ctx, p: Palette) {
  for (const [x, y] of [[-23, -28], [23, -34]]) line(g, p.trunk, 3, () => { g.moveTo(x, 18); g.lineTo(x, y); });
  poly(g, p.teal, -29, -23, -21, -38, 21, -45, 30, -29, 14, -29, 0, -24, -14, -25);
  poly(g, 'rgba(255,255,255,.14)', -21, -38, 21, -45, 25, -37, -25, -30);
  line(g, p.gold, 1.8, () => { g.moveTo(-23, -28); g.lineTo(-28, 16); g.moveTo(23, -34); g.lineTo(28, 16); });
}

/** By day, the dark shape his eyes look out from: they'd be lost on a pale floor. */
export function paintShape(g: Ctx) {
  for (const s of [-1, 1]) poly(g, '#2f2635', s * 8.5, -2, s * 7.5, -11, s * 1.5, -6);
  oval(g, '#2f2635', 0, 0, 10, 7.5);
}

/** Only his eyes, in the dark. */
export function paintEyes(g: Ctx, size = 1) {
  if (size > 1) dot(g, '#2f2635', 0, 0, 34);
  for (const s of [-1, 1]) {
    oval(g, '#ffd76a', s * 3.9 * size, 0, 2.6 * size, 2.2 * size);
    oval(g, '#2f2635', s * 3.9 * size, 0, 0.7 * size, 1.9 * size);
  }
}

/** His gift, for its card: a tin he has licked clean, and his paw prints leaving. */
export function paintBowl(g: Ctx, p: Palette) {
  oval(g, p.shade, -8, 21, 24, 5);
  box(g, p.teal, -28, 0, 40, 20, 4);
  box(g, p.cream, -28, 6, 40, 8);
  oval(g, p.metal, -8, 0, 20, 6);
  oval(g, p.rock2, -8, 0.6, 16, 4);
  for (const [x, y] of [[17, 8], [25, -6], [15, -18]]) {
    oval(g, FUR.dark, x, y, 3.4, 2.8);
    for (const a of [-3.6, 0, 3.6]) dot(g, FUR.dark, x + a, y - 4.4 + Math.abs(a) * 0.35, 1.4);
  }
}

/** The gap he comes and goes by, low in the front of a wall. */
export function paintGap(g: Ctx, p: Palette) {
  shape(g, '#1c1526', () => { g.moveTo(-10, 25); g.lineTo(-11, 15); g.lineTo(-6, 9); g.lineTo(1, 7); g.lineTo(8, 11); g.lineTo(10, 25); g.closePath(); });
  poly(g, p.wallTop, -16, 25, -15, 21, -10, 21, -9, 25);
  poly(g, p.wallTop, 9, 25, 10, 22, 14, 22.5, 14, 25);
}

/** A zombie's arm, reaching down out of that gap. It hangs from (0, 0). */
export function paintArm(g: Ctx, p: Palette) {
  box(g, p.rags, -6, -2, 12, 13, 3);
  poly(g, p.rags, -6, 9, 6, 9, 4, 15, 1, 11, -2, 15, -4, 11);
  box(g, p.zombie, -3.5, 9, 7, 16, 3);
  oval(g, p.zombie, 0, 26, 6, 5);
  for (const [x, a] of [[-5, 0.5], [-1.8, 0.15], [1.8, -0.15], [5, -0.5]]) {
    g.save();
    g.translate(x, 27);
    g.rotate(a);
    box(g, p.zombie, -1.5, 0, 3, 9, 1.5);
    g.restore();
  }
}

/** The saw's blade, on its own so that it can turn. */
export function paintBlade(g: Ctx, p: Palette, turn = 0) {
  g.save();
  g.translate(0, -6);
  g.rotate(turn);
  shape(g, p.rock2, () => {
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      g.lineTo(Math.cos(a) * 21, Math.sin(a) * 21);
      g.lineTo(Math.cos(a + 0.3) * 16, Math.sin(a + 0.3) * 16);
    }
    g.closePath();
  });
  dot(g, p.metal, 0, 0, 6);
  dot(g, p.red, 10, 0, 2);
  g.restore();
}

/** The drawbridge's crank, about 60 across. */
export function paintCrank(g: Ctx, p: Palette) {
  g.save();
  g.rotate(-0.35);
  line(g, p.metal, 9, () => { g.moveTo(-22, 14); g.lineTo(14, 14); g.lineTo(14, -16); });
  line(g, p.red, 10, () => { g.moveTo(14, -16); g.lineTo(30, -16); });
  dot(g, p.metal, -22, 14, 11);
  box(g, p.cream, -26, 10, 8, 8, 1);
  line(g, p.cloth, 3, () => { g.moveTo(-8, 13); g.lineTo(4, 13); }); // rust
  g.restore();
}

/** What stands on a tile. `bare`: searched, with nothing left. */
export function paintTile(g: Ctx, t: Tile, p: Palette, bare = false) {
  const block = (front: string, top: string, h = 12) => {
    box(g, front, -25, -25 + h - 12, 50, 50 - h + 12);
    box(g, top, -25, -25 - 6, 50, 50 - h);
  };
  if (t === '#') block(p.wall, p.wallTop, 16);
  else if (t === 's') {
    oval(g, p.shade, 3, 20, 25, 6);
    box(g, p.trunk, -23, -24, 46, 44, 3);
    for (const y of [-19, 1]) {
      box(g, p.ink, -19, y, 38, 16, 1.5);
      if (!bare) [p.red, p.gold, p.cream, p.teal].forEach((c, i) => box(g, c, -17 + i * 9 + (y > 0 ? 1 : 0), y + 4 + ((i + (y > 0 ? 1 : 0)) % 2) * 2, 7, 12 - ((i + (y > 0 ? 1 : 0)) % 2) * 2, 1.5));
    }
    if (bare) box(g, p.cream, -14, 13, 8, 3, 1);
  } else if (t === 'b') {
    oval(g, p.shade, 3, 19, 24, 6);
    box(g, p.cloth, -20, -12, 40, 32, 3);
    box(g, bare ? p.ink : p.gold, -20, -20, 40, 22, 3);
    if (!bare) line(g, p.cloth, 3, () => { g.moveTo(-13, -15); g.lineTo(13, -3); g.moveTo(13, -15); g.lineTo(-13, -3); });
    else box(g, p.gold, -20, -26, 40, 7, 2);
  } else if (t === 'p') {
    oval(g, p.shade, 3, 20, 17, 5);
    line(g, p.ink, 3, () => { g.moveTo(12, -10); g.bezierCurveTo(24, -10, 12, 12, 21, 9); });
    box(g, p.red, -12, -26, 24, 46, 4);
    box(g, p.cream, -8, -21, 16, 12, 2);
    box(g, p.ink, -8, -5, 16, 3, 1);
  } else if (t === 'c' || t === 't') {
    // A wreck from behind: hide in the one with its door hanging open, search the trunk of the other
    const body = t === 'c' ? p.teal : p.metal;
    oval(g, p.shade, 2, 19, 25, 6);
    for (const x of [-19, 11]) box(g, p.ink, x, 10, 8, 11, 2);
    box(g, body, -17, -22, 34, 22, 8);
    box(g, p.ink, -13, -18, 26, 13, 4);
    box(g, body, -22, -4, 44, 18, 5);
    if (t === 'c') { box(g, body, -29, -8, 9, 20, 3); box(g, p.ink, -20, -14, 5, 24, 2); }
    else box(g, bare ? p.ink : p.gold, -13, -1, 26, 9, 2);
    dot(g, p.red, -18, 3, 2.8);
    dot(g, p.red, 18, 3, 2.8);
  } else if (t === 'H') {
    box(g, p.shade, -14, -20, 36, 42, 2);
    box(g, p.teal, -18, -26, 36, 46, 3);
    box(g, p.ink, -14, -22, 28, 38, 2);
    box(g, p.teal, -14, -22, 6, 38, 1);
  } else if (t === 'o') {
    oval(g, p.shade, 2, 15, 19, 6);
    for (const y of [10, 2, -6]) { oval(g, p.ink, 0, y, 17, 9); oval(g, p.metal, 0, y - 2, 15, 7); }
    oval(g, p.ink, 0, -8, 8, 3.8);
  } else if (t === 'G') {
    oval(g, p.shade, 3, 18, 24, 6);
    box(g, p.gold, -21, -10, 42, 28, 4);
    box(g, p.ink, -16, -4, 17, 15, 2);
    dot(g, p.red, 11, 0, 4);
    box(g, p.metal, -14, -18, 28, 8, 2);
  } else if (t === 'D') {
    block(p.metal, p.wallTop, 16);
    box(g, p.metal, -22, -14, 44, 38, 1);
    poly(g, p.gold, 3, -10, -8, 6, -1, 6, -4, 19, 9, 1, 2, 1);
  } else if (t === 'K') {
    block(p.trunk, p.wallTop, 16);
    box(g, p.trunk, -22, -14, 44, 38, 1);
    box(g, p.ink, -1, -14, 2, 38);
    line(g, p.metal, 3, () => g.arc(0, 0, 5, Math.PI, 0));
    box(g, p.gold, -8, 0, 16, 13, 2);
    dot(g, p.ink, 0, 6, 2.4);
  } else if (t === 'R') {
    // A checkout, low enough to see over
    oval(g, p.shade, 3, 18, 24, 6);
    box(g, p.teal, -21, -6, 42, 25, 3);
    box(g, p.ink, -21, -11, 42, 9, 2);
    box(g, p.metal, 1, -22, 17, 13, 2);
    box(g, p.gold, 4, -19, 11, 5, 1);
  } else if (t === 'B') {
    // Nailed shut
    oval(g, p.shade, 3, 19, 25, 6);
    box(g, p.trunk, -22, -22, 44, 42, 2);
    for (const y of [-20, -7, 6]) box(g, p.cloth2, -20, y, 40, 11, 1);
    for (const x of [-20, 12]) box(g, p.trunk, x, -22, 8, 42, 1);
    for (const x of [-16, 16]) for (const y of [-15, 11]) dot(g, p.ink, x, y, 1.8);
    // A fish, stamped on it
    oval(g, p.red, -1, -1, 7, 4);
    poly(g, p.red, 4, -1, 10, -5, 10, 3);
  } else if (t === 'V') {
    // A belt, low enough to see over
    oval(g, p.shade, 2, 18, 26, 6);
    box(g, p.metal, -25, -8, 50, 25, 2);
    box(g, p.ink, -25, -12, 50, 17, 2);
    for (const x of [-18, -6, 6, 18]) box(g, p.rock, x - 1, -12, 2, 17);
    box(g, p.red, -14, -15, 10, 12, 2);
    box(g, p.cream, -14, -11, 10, 4);
  } else if (t === 'L') {
    // The lever that starts the saw
    oval(g, p.shade, 3, 19, 20, 5);
    box(g, p.metal, -15, -4, 30, 23, 3);
    box(g, p.ink, -4, -4, 8, 16, 2);
    line(g, p.rock2, 5, () => { g.moveTo(0, 4); g.lineTo(9, -20); });
    dot(g, p.red, 9.5, -21, 6);
    dot(g, p.gold, -9, 12, 2.6);
  } else if (t === 'S') {
    // The big saw, on its table
    oval(g, p.shade, 3, 19, 26, 6);
    paintBlade(g, p);
    box(g, p.trunk, -25, 0, 50, 18, 2);
    box(g, p.cloth2, -25, -4, 50, 8, 2);
    box(g, p.ink, -14, -2, 28, 3, 1);
  } else if (t === 'W') {
    oval(g, p.shade, 3, 20, 27, 6);
    for (const [x, y] of [[-13, 9], [13, 9], [0, -9]]) {
      dot(g, p.trunk, x, y, 13);
      dot(g, p.cloth2, x, y, 10);
      g.beginPath();
      g.arc(x, y, 5.5, 0, TAU);
      g.strokeStyle = p.cloth;
      g.lineWidth = 2;
      g.stroke();
    }
  } else if (t === 'x') {
    oval(g, p.shade, 0, 9, 20, 7);
    for (const [x, y, turn, c] of [[-11, -5, 0.5, p.red], [9, -9, -0.6, p.teal], [2, 8, 1.4, p.gold], [-13, 11, -0.2, p.cream], [16, 9, 0.9, p.red]] as const) {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      box(g, c, -7, -4.5, 14, 9, 2);
      oval(g, p.rock2, 7, 0, 2, 4.5);
      g.restore();
    }
  } else if (t === 'M' || t === 'A') {
    // A moored boat, seen from the quay. The one adrift has slipped its rope
    const c = t === 'A' ? p.teal : p.red;
    g.save();
    if (t === 'A') g.rotate(-0.14);
    oval(g, 'rgba(255,255,255,.22)', 0, 14, 25, 7);
    shape(g, c, () => { g.moveTo(-24, -8); g.lineTo(24, -8); g.quadraticCurveTo(20, 15, 8, 16); g.lineTo(-10, 16); g.quadraticCurveTo(-21, 14, -24, -8); });
    oval(g, p.cream, 0, -8, 24, 7);
    oval(g, p.ink, 0, -7.5, 20, 5);
    if (!bare) { box(g, p.gold, -11, -17, 14, 11, 2); box(g, p.cloth2, 4, -13, 9, 7, 2); }
    else box(g, p.trunk, -4, -11, 7, 6, 1);
    g.restore();
    if (t === 'A') line(g, p.cream, 2, () => { g.moveTo(-21, -9); g.quadraticCurveTo(-27, 6, -16, 19); });
  } else if (t === 'N') {
    // Crab pots, with a buoy on top while there's something in them
    oval(g, p.shade, 3, 20, 25, 6);
    for (const [x, y] of [[-12, 2], [12, 2], [0, -17]]) {
      box(g, p.ink, x - 11, y - 1, 22, 18, 3);
      line(g, p.rock2, 1.8, () => { for (const k of [-6, 0, 6]) { g.moveTo(x + k, y); g.lineTo(x + k, y + 16); } g.moveTo(x - 10, y + 8); g.lineTo(x + 10, y + 8); });
      box(g, p.cloth2, x - 11, y - 2, 22, 3, 1);
    }
    if (!bare) { dot(g, p.red, 1, -21, 6); box(g, p.cream, -5, -22.5, 12, 3); }
  } else if (t === 'C') {
    // A glass case, with a prop in it
    oval(g, p.shade, 3, 20, 25, 6);
    box(g, p.trunk, -21, 2, 42, 18, 2);
    box(g, 'rgba(190,225,230,.55)', -20, -26, 40, 29, 2);
    box(g, p.metal, -21, -28, 42, 4, 1);
    if (!bare) { box(g, p.gold, -9, -14, 18, 15, 2); dot(g, p.red, 0, -7, 4.5); }
    line(g, 'rgba(255,255,255,.75)', 2, () => { g.moveTo(-15, -8); g.lineTo(-6, -21); });
    box(g, p.cream, -8, 7, 16, 6, 1);
  } else if (t === 'F') {
    // The front desk: a till, tickets, and the hook for the keys
    oval(g, p.shade, 3, 19, 26, 6);
    box(g, p.trunk, -24, -4, 48, 24, 3);
    box(g, p.cloth2, -25, -9, 50, 8, 2);
    box(g, p.metal, -19, -23, 18, 15, 2);
    box(g, p.cream, -16, -20, 12, 5, 1);
    box(g, p.red, -14, 4, 28, 9, 2);
    if (!bare) { line(g, p.gold, 2.6, () => g.arc(11, -16, 4, 0, TAU)); line(g, p.gold, 2.6, () => { g.moveTo(11, -12); g.lineTo(11, -5); g.moveTo(11, -7); g.lineTo(14, -7); }); }
  } else if (t === 'J') {
    // A vending machine set in the wall, with its window smashed. What's in it goes on top (paintJagged() after that)
    block(p.wall, p.wallTop, 16);
    box(g, p.red, -20, -20, 40, 42, 3);
    box(g, p.ink, -16, -15, 32, 26, 1.5);
    box(g, p.cream, -14, 14, 18, 4, 1);
    dot(g, p.gold, 11, 16, 2.4);
    if (bare) paintJagged(g);
  } else if (t === 'E') {
    poly(g, p.line, -12, -4, 0, 12, 12, -4, 5, -4, 5, -15, -5, -15, -5, -4);
  }
}

/** What's left of the vending machine's window. */
export function paintJagged(g: Ctx) {
  const glass = 'rgba(205,240,240,.92)';
  poly(g, glass, -16, -15, -5, -15, -9, -8, -16, -3);
  poly(g, glass, 16, -15, 16, -5, 11, -9, 6, -15);
  poly(g, glass, -16, 11, -16, 4, -11, 7, -7, 11);
  poly(g, glass, 16, 11, 16, 1, 12, 5, 9, 4, 5, 11);
}

export function paintLoot(g: Ctx, l: Loot | 'bottle', p: Palette) {
  if (l === 'food') {
    box(g, p.red, -10, -12, 20, 25, 3);
    box(g, '#f8e3b8', -10, -5, 20, 10);
    oval(g, '#cdbfae', 0, -12, 10, 3.2);
  } else if (l === 'scrap') {
    line(g, '#a99cab', 5, () => { g.moveTo(-10, 10); g.lineTo(-2, -8); g.lineTo(9, -3); });
    line(g, '#c98468', 5, () => { g.moveTo(-8, -2); g.lineTo(10, 9); });
  } else if (l === 'parts') {
    for (let i = 0; i < 8; i++) { g.save(); g.rotate((i * TAU) / 8); box(g, '#efb765', -3, -14, 6, 9, 1.5); g.restore(); }
    dot(g, '#efb765', 0, 0, 10);
    dot(g, '#4a3a4c', 0, 0, 4.5);
  } else {
    box(g, '#6fb3a4', -6, -4, 12, 18, 3);
    box(g, '#6fb3a4', -2.5, -14, 5, 11, 1.5);
  }
}

/** What the shop sells, about 60 across. */
export const GOODS: Record<Ware, (g: Ctx, p: Palette) => void> = {
  food: (g, p) => { g.save(); g.scale(2, 2); paintLoot(g, 'food', p); g.restore(); },
  bottle: (g, p) => { g.save(); g.rotate(0.25); g.scale(2, 2); paintLoot(g, 'bottle', p); g.restore(); },
  heads(g, p) {
    // Two of them, one looking over the other
    const head = (x: number, y: number, turn: number, c: string, belly: string) => {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      shape(g, '#d98d86', () => { g.moveTo(11, -14); g.lineTo(20, -10); g.lineTo(16, -4); g.lineTo(22, 0); g.lineTo(16, 5); g.lineTo(20, 11); g.lineTo(11, 14); }); // where the rest of it was
      shape(g, c, () => { g.moveTo(-26, 1); g.quadraticCurveTo(-14, -18, 13, -16); g.quadraticCurveTo(18, 0, 13, 16); g.quadraticCurveTo(-12, 17, -26, 1); });
      shape(g, belly, () => { g.moveTo(-23, 4); g.quadraticCurveTo(-8, 5, 14, 6); g.lineTo(13, 16); g.quadraticCurveTo(-10, 16, -23, 4); });
      line(g, p.ink, 2, () => { g.moveTo(-25, 2); g.quadraticCurveTo(-18, 6, -12, 4); });
      line(g, p.ink, 2, () => { g.moveTo(6, -11); g.quadraticCurveTo(0, 0, 6, 11); }); // the gill
      dot(g, p.cream, -9, -5, 5);
      dot(g, p.ink, -9.5, -5, 2.6);
      g.restore();
    };
    head(5, -12, 0.12, '#7d8fa6', '#b9c4cf');
    head(-3, 14, -0.1, '#5f93a0', '#b5d3cf');
  },
  rod(g, p) {
    line(g, p.trunk, 5, () => { g.moveTo(-25, 29); g.lineTo(-10, 8); });
    line(g, p.cloth2, 3, () => { g.moveTo(-10, 8); g.quadraticCurveTo(8, -18, 21, -27); });
    line(g, p.ink, 1.4, () => { g.moveTo(-11, 7); g.quadraticCurveTo(6, -14, 21, -27); g.lineTo(23, 6); });
    dot(g, p.metal, -11, 13, 7); // the reel
    dot(g, p.ink, -11, 13, 3);
    line(g, p.metal, 2.6, () => { g.moveTo(-11, 13); g.lineTo(-2, 18); });
    dot(g, p.gold, -1, 18.5, 3);
    dot(g, p.cream, 23, 5, 5); // the float
    g.save();
    g.beginPath();
    g.rect(17, -1, 12, 6);
    g.clip();
    dot(g, p.red, 23, 5, 5);
    g.restore();
    line(g, p.ink, 2.6, () => { g.moveTo(23, 10); g.lineTo(23, 20); g.bezierCurveTo(23, 29, 12, 28, 13, 19); }); // the hook
  },
  poles(g, p) {
    // Two of them, crossed
    for (const s of [-1, 1]) {
      g.save();
      g.rotate(0.42 * s);
      line(g, p.metal, 4, () => { g.moveTo(0, -20); g.lineTo(0, 30); });
      line(g, s > 0 ? p.red : p.teal, 5, () => { g.moveTo(0, -20); g.lineTo(0, 2); });
      box(g, p.ink, -4, -33, 8, 16, 3.5); // the grip
      line(g, p.ink, 2, () => { g.moveTo(3, -29); g.bezierCurveTo(13, -28, 11, -14, 3, -18); }); // its strap
      oval(g, p.ink, 0, 24, 7.5, 2.8); // the basket
      line(g, p.ink, 2.5, () => { g.moveTo(0, 26); g.lineTo(0, 34); });
      g.restore();
    }
  },
  /** A big jingle bell on a strap, with a clip that means it. */
  bell(g, p) {
    line(g, p.ink, 10, () => { g.moveTo(0, -4); g.lineTo(0, -20); });
    line(g, p.red, 6, () => { g.moveTo(0, -4); g.lineTo(0, -20); });
    line(g, p.ink, 7, () => { g.ellipse(0, -25, 8, 8, 0, 0, Math.PI * 2); });
    line(g, p.metal, 3.4, () => { g.ellipse(0, -25, 8, 8, 0, 0, Math.PI * 2); });
    dot(g, p.ink, 0, 10, 21);
    dot(g, '#efc24a', 0, 10, 18.6);
    shape(g, '#d09a2e', () => { g.arc(0, 10, 18.6, 0, Math.PI); g.closePath(); });
    line(g, p.ink, 2.6, () => { g.moveTo(-18, 9); g.quadraticCurveTo(0, 14, 18, 9); });
    line(g, p.ink, 3.4, () => { g.moveTo(0, 14); g.lineTo(0, 23); });
    dot(g, p.ink, -7, 17, 3);
    dot(g, p.ink, 7, 17, 3);
    dot(g, '#fff6dc', -7, 1, 3.6);
  },
  /** Folded over once, and as shiny as a baked potato. */
  foil(g, p) {
    poly(g, p.ink, -30, -18, 21, -25, 30, 17, -22, 27);
    poly(g, '#cfd8e0', -26.5, -15.5, 18.5, -21.6, 26.5, 14.6, -19.6, 23.4);
    for (const [c, ...at] of [['#f8fbfc', -26, -15, -6, -3, -22, 8], ['#a5b4c2', -6, -3, 4, -19, 14, -5], ['#eef4f7', 14, -5, 18, -21, 24, 4], ['#b4c1cd', -20, 10, -4, 4, -18, 23], ['#f8fbfc', -4, 4, 12, 0, 6, 19], ['#9fb0bf', 12, 2, 26, 14, 8, 18]] as const) poly(g, c, ...at);
    poly(g, p.ink, 2, 3, 29, -3, 32, 18, 6, 25); // the corner that's turned over
    poly(g, '#efb765', 5, 5.4, 26.6, 0.4, 28.8, 15.6, 8.4, 21.4);
    line(g, '#fff6dc', 2, () => { g.moveTo(9, 9); g.lineTo(22, 6); });
  },
  /** One tile of what's on everybody's roof but hers, with a handle, and the light it throws. */
  flash(g, p) {
    poly(g, 'rgba(255,231,166,.75)', 10, -16, 36, -34, 36, -8, 16, -4);
    line(g, p.ink, 9, () => { g.moveTo(-8, 16); g.lineTo(-20, 30); });
    line(g, p.red, 5, () => { g.moveTo(-8, 16); g.lineTo(-20, 30); });
    poly(g, p.ink, -25, -14, 9, -25, 22, 9, -12, 21);
    poly(g, '#3d6a9c', -21, -12, 7, -21, 18, 7, -10, 17);
    poly(g, '#6fa0cf', -21, -12, -7, -16.5, 4, 12, -10, 17);
    line(g, '#dfe9f2', 1.6, () => { g.moveTo(-7, -16.5); g.lineTo(4, 12); g.moveTo(-17.3, -2.5); g.lineTo(10.7, -11.7); g.moveTo(-13.7, 7.2); g.lineTo(14.4, -2.2); });
    for (const [x, y, r] of [[11, -14, 7], [25, -24, 4]]) poly(g, '#ffffff', x, y - r, x + r * 0.28, y - r * 0.28, x + r, y, x + r * 0.28, y + r * 0.28, x, y + r, x - r * 0.28, y + r * 0.28, x - r, y, x - r * 0.28, y - r * 0.28);
  },
  lamp(g, p) {
    for (const s of [-1, 1]) poly(g, 'rgba(255,207,115,.6)', 8 * s, -9, 33 * s, -20, 33 * s, 16, 8 * s, 5); // its beams
    line(g, p.ink, 3.5, () => { g.moveTo(-10, -24); g.bezierCurveTo(-10, -37, 10, -37, 10, -24); });
    shape(g, p.red, () => { g.moveTo(-18, -16); g.lineTo(-9, -27); g.lineTo(9, -27); g.lineTo(18, -16); });
    box(g, '#ffe7a6', -14, -16, 28, 29, 2);
    for (const y of [-12, -5, 2, 9]) line(g, p.gold, 2, () => { g.moveTo(-13, y); g.quadraticCurveTo(0, y - 4, 13, y); }); // the ribs of the lens
    dot(g, '#fffdf0', 0, -2, 6.5);
    for (const x of [-15, 0, 15]) line(g, p.ink, x ? 3 : 1.4, () => { g.moveTo(x, -16); g.lineTo(x, 13); });
    box(g, p.ink, -19, 12, 38, 6, 2);
    box(g, p.red, -16, 18, 32, 11, 2);
    box(g, p.cream, -16, 21, 32, 4);
  },
  bat(g, p) {
    g.save();
    g.rotate(0.7);
    shape(g, p.cloth2, () => { g.moveTo(-3.5, 30); g.lineTo(-3.5, 10); g.bezierCurveTo(-4, 0, -9, -10, -9, -24); g.bezierCurveTo(-9, -36, 9, -36, 9, -24); g.bezierCurveTo(9, -10, 4, 0, 3.5, 10); g.lineTo(3.5, 30); });
    box(g, p.trunk, -6, 28, 12, 5, 2.5);
    box(g, p.ink, -4.5, 11, 9, 16, 2); // tape
    line(g, p.metal, 2.4, () => { for (const y of [-28, -21, -14, -7]) { const x = y < -12 ? 9 : 7; g.moveTo(-x, y + 3); g.lineTo(x, y - 3); } }); // wire
    g.restore();
  },
  bag(g, p) {
    line(g, p.trunk, 5, () => { g.moveTo(-9, -24); g.bezierCurveTo(-9, -36, 9, -36, 9, -24); });
    box(g, p.leaf, -30, 0, 60, 24, 7); // side pockets
    box(g, p.leaf2, -21, -27, 42, 57, 11);
    box(g, p.leaf, -21, -27, 42, 22, 11);
    box(g, p.leaf, -15, 6, 30, 18, 4);
    for (const x of [-11, 7]) box(g, p.gold, x, -10, 4, 11, 1);
    box(g, p.cloth, -24, -33, 48, 9, 4.5); // a bedroll on top
  },
  light(g, p) {
    g.save();
    g.rotate(-0.5);
    poly(g, 'rgba(255,207,115,.55)', 6, -9, 38, -25, 38, 25, 6, 9); // its beam
    poly(g, 'rgba(255,240,190,.8)', 6, -5, 38, -12, 38, 12, 6, 5);
    box(g, p.ink, -34, -7, 30, 14, 4);
    for (const x of [-29, -23, -17]) box(g, p.metal, x, -7, 2.5, 14);
    poly(g, p.red, -6, -7, 5, -13, 5, 13, -6, 7);
    box(g, p.metal, 4, -14, 6, 28, 2);
    box(g, p.gold, -12, -10, 7, 4, 1.5); // the switch
    g.restore();
  },
  coat(g, p) {
    const [yellow, fold] = ['#f2b632', '#cf9222'];
    for (const s of [-1, 1]) poly(g, fold, 13 * s, -16, 31 * s, 14, 21 * s, 19, 11 * s, 2); // sleeves
    shape(g, yellow, () => { g.moveTo(-15, -18); g.quadraticCurveTo(0, -24, 15, -18); g.lineTo(23, 32); g.lineTo(-23, 32); });
    shape(g, fold, () => { g.moveTo(-15, -14); g.bezierCurveTo(-17, -42, 17, -42, 15, -14); g.quadraticCurveTo(0, -5, -15, -14); }); // the hood
    oval(g, p.ink, 0, -19, 8.5, 9.5);
    box(g, fold, -1.5, -8, 3, 40);
    for (const y of [-2, 9, 20]) dot(g, p.ink, 5, y, 2.4);
    for (const s of [-1, 1]) box(g, fold, s * 12 - 5, 12, 10, 3, 1); // pockets
  },
  crate(g, p) {
    box(g, p.trunk, -28, -20, 56, 48, 3);
    for (const y of [-17, -2, 13]) box(g, p.cloth2, -25, y, 50, 12, 1);
    for (const x of [-28, 20]) box(g, p.trunk, x, -20, 8, 48, 1);
    box(g, p.trunk, -31, -27, 62, 9, 2); // the lid
    for (const x of [-24, 24]) for (const y of [-13, 21]) dot(g, p.metal, x, y, 1.8);
    line(g, p.ink, 6, () => { g.moveTo(-8, -5); g.bezierCurveTo(-8, -18, 9, -17, 9, -5); g.bezierCurveTo(9, 3, 0, 1, 0, 10); });
    dot(g, p.ink, 0, 19, 3.8);
  },
  batteries(g, p) {
    // Two of them, a rubber band round the pair
    for (const [x, turn, c] of [[-11, -0.12, p.red], [12, 0.1, p.teal]] as const) {
      g.save();
      g.translate(x, 2);
      g.rotate(turn);
      box(g, p.metal, -4, -29, 8, 7, 2);
      box(g, p.gold, -10, -24, 20, 17, 3);
      box(g, c, -10, -11, 20, 37, 3);
      box(g, '#fff6dc', -5, -4, 10, 3, 1); // plus
      box(g, '#fff6dc', -1.5, -7.5, 3, 10, 1);
      box(g, 'rgba(255,255,255,.28)', -7, -23, 3.5, 47, 1.5);
      g.restore();
    }
    box(g, p.trunk, -24, 10, 48, 5, 2.5);
  },
  swap(g, p) {
    g.save();
    g.translate(-13, -9);
    g.scale(1.25, 1.25);
    paintLoot(g, 'parts', p);
    g.restore();
    g.save();
    g.translate(15, 13);
    g.scale(1.25, 1.25);
    paintLoot(g, 'scrap', p);
    g.restore();
  },
};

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

export function pine(g: Ctx, c: string, x: number, y: number, h: number) {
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
