// How Burns' street looks: one wide, bright road with old painted storefronts, flat-topped hills behind, and hardly any shade. Its camp and the hills are in burns-art.ts. In the style of src/art.ts.
import { box, dot, line, oval, paintThing, paintZombie, poly, shape, type Ctx, type Palette } from '../art.ts';
import type { Person } from '../people.ts';
import { dice } from '../rules/dice.ts';
import { paintStars, sage } from './bend-art.ts';
import { paintRim } from './burns-art.ts';

type Paint = (g: Ctx, p: Palette, night: boolean, open?: boolean) => void;
const LIT = '#ffcf73';
const INK = '#2f2635';
function words(g: Ctx, text: string, x: number, y: number, size: number, color: string) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}
/** Paints with its own origin, turned and sized. */
function put(g: Ctx, x: number, y: number, turn: number, size: number, paint: () => void) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(size, size);
  paint();
  g.restore();
}
/** A striped awning, its top edge from x to x + wide, and the shade it throws on the wall below. */
function awning(g: Ctx, night: boolean, x: number, y: number, wide: number, tall: number, color: string, n = Math.round(wide / 13)) {
  box(g, night ? 'rgba(12,12,40,.35)' : 'rgba(60,35,50,.3)', x, y + tall - 2, wide, 12);
  const pale = night ? '#a9a6c6' : '#fff1cf';
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n];
    const [top, low] = [(k: number) => x + wide * k, (k: number) => x - 5 + (wide + 10) * k];
    const c = i % 2 ? pale : color;
    poly(g, c, top(a), y, top(b), y, low(b), y + tall, low(a), y + tall);
    shape(g, c, () => g.arc((low(a) + low(b)) / 2, y + tall - 0.3, (low(b) - low(a)) / 2, 0, Math.PI));
  }
}
function tumbleweed(g: Ctx, night: boolean, x: number, y: number, r: number) {
  oval(g, 'rgba(50,35,45,.25)', x + 2, y, r, r * 0.25);
  const d = dice(Math.round(r * 7 + 90 + x), 'tumbleweed');
  dot(g, night ? '#59506e' : '#b98d56', x, y - r, r * 0.92);
  for (let i = 0; i < 9; i++) line(g, i % 2 ? (night ? '#8a7d92' : '#e0bd84') : night ? '#40395a' : '#8d6740', 1.2, () => g.ellipse(x, y - r, r * (0.45 + d.next() * 0.5), r * (0.3 + d.next() * 0.5), d.next() * 3, d.next() * 3, 3 + d.next() * 3));
}

// ---- The view, and the ground ----
/** Hills with their tops cut off, and sky, and that's all. */
export function paintFlatHills(g: Ctx, w: number, h: number, road: number, p: Palette, night: boolean) {
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (road * 0.94 * i) / 5, w, h);
  });
  if (night) paintStars(g, w, road, w / 400);
  else {
    // High, and enormous
    dot(g, p.halo, w * 0.8, road - 0.27 * w, w * 0.15);
    dot(g, p.halo, w * 0.8, road - 0.27 * w, w * 0.115);
    dot(g, p.orb, w * 0.8, road - 0.27 * w, w * 0.078);
  }
  paintRim(g, p, w, road, w / 420);
}

/** A boardwalk down both sides, telephone poles with nobody on the line, sagebrush, and a vent in the road that's warm at night. */
export function paintOldTown(g: Ctx, p: Palette, w: number, at: (part: number) => number, span: number, night: boolean) {
  const half = (part: number) => 26 + (170 * (at(part) - at(0.27))) / (at(1) - at(0.27));
  const [plank, seam] = night ? ['#6d5a78', '#463a58'] : ['#cf9f6a', '#a87446'];
  for (const s of [-1, 1]) {
    const edge = (part: number, more: number) => w / 2 + s * (half(part) + (0.022 + ((part - 0.27) / 0.73) * 0.076) * w * more);
    poly(g, seam, edge(0.27, 0), at(0.27) + 3, edge(1, 0), at(1) + 3, edge(1, 1.08), at(1), edge(0.27, 1.08), at(0.27));
    poly(g, plank, edge(0.27, 0.08), at(0.27), edge(1, 0.08), at(1), edge(1, 1), at(1), edge(0.27, 1), at(0.27));
    for (let part = 0.285; part < 1; part *= 1.032) line(g, seam, 0.8 + part * 1.2, () => { g.moveTo(edge(part, 0.08), at(part)); g.lineTo(edge(part, 1), at(part)); });
  }
  const u = (span * 0.62) / 1000;
  const d = dice(9, 'burns grass');
  for (let i = 0; i < 80; i++) {
    const [x, part] = [d.next() * w, 0.29 + d.next() * 0.7];
    if (Math.abs(x - w / 2) < half(part) + 0.11 * w) continue;
    const tall = (0.003 + part * 0.008) * w;
    line(g, i % 3 ? (night ? '#8a86a4' : '#b98f4c') : p.leaf2, 2.4, () => { g.moveTo(x - tall * 0.5, at(part) - tall); g.lineTo(x, at(part)); g.lineTo(x + tall * 0.5, at(part) - tall * 1.1); });
  }
  // The telephone line, as far as the dance hall
  const poles = [0.305, 0.33, 0.375].map((part, i) => ({ x: [0.35, 0.29, 0.19][i] * w, y: at(part), s: u * (0.6 + part * 2.3) }));
  const wood = night ? '#463552' : '#8d6048';
  for (const [i, { x, y, s }] of poles.entries()) {
    box(g, wood, x - 3 * s, y - 150 * s, 6 * s, 150 * s);
    box(g, wood, x - 25 * s, y - 140 * s, 50 * s, 5 * s);
    for (const dx of [-21, 21]) dot(g, p.teal, x + dx * s, y - 143 * s, 3 * s);
    const next = poles[i + 1] ?? { x: (w / 2 - half(0.5)) / 2, y: at(0.45), s: 0 }; // behind its front
    for (const dx of [-21, 21]) line(g, night ? '#2a2549' : '#6e5560', 1.6, () => { g.moveTo(x + dx * s, y - 144 * s); g.quadraticCurveTo((x + next.x) / 2, (y - 144 * s + next.y - 144 * next.s) / 2 + 26 * s, next.x + dx * next.s, next.y - 144 * next.s); });
  }
  for (const [x, y] of [[0.3, 0.33], [0.66, 0.335], [0.74, 0.32], [0.9, 0.33], [0.06, 0.34], [0.95, 0.385], [0.22, 0.575], [0.06, 0.6], [0.8, 0.578], [0.95, 0.6], [0.05, 0.815], [0.24, 0.81], [0.77, 0.815], [0.96, 0.805], [0.3, 0.985], [0.72, 0.985]]) sage(g, p, x * w, at(y), (0.8 + y * 2.6) * u * 1.25);
  tumbleweed(g, night, 0.86 * w, at(0.6), 34 * u);
}

/** Where the vent is, for whoever stands around it: the middle of the road is 0. */
export const VENT = { x: 0, y: 0.665 };
/** The one warm thing in town at night: a grate in the road, and light coming up through it. By day it's a grate. */
export function paintVent(g: Ctx, _: Palette, w: number, at: (part: number) => number, night: boolean) {
  const half = 26 + (170 * (at(VENT.y) - at(0.27))) / (at(1) - at(0.27));
  const [x, y, r] = [w / 2 + VENT.x * half, at(VENT.y) + half * 0.1, half * 0.42];
  if (night) {
    g.save();
    g.translate(x, y);
    g.scale(1, 0.55);
    const c = g.createRadialGradient(0, 0, 0, 0, 0, half * 1.5);
    c.addColorStop(0, 'rgba(255,190,110,.62)');
    c.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = c;
    g.fillRect(-half * 1.5, -half * 1.5, half * 3, half * 3);
    g.restore();
  }
  oval(g, night ? '#4b3a4e' : '#6b5a68', x, y, r, r * 0.34);
  oval(g, night ? '#ffc27a' : '#2f2635', x, y, r * 0.86, r * 0.26);
  for (let i = -3; i <= 3; i++) line(g, night ? '#4b3a4e' : '#6b5a68', r * 0.07, () => { const dx = (i / 4) * r * 0.9; const dy = r * 0.27 * Math.sqrt(1 - (i / 4) ** 2); g.moveTo(x + dx, y - dy); g.lineTo(x + dx, y + dy); });
}

// ---- The places ----
/** At the fairgrounds. It says tonight, and it has meant it for a long time. */
export const paintDanceHall: Paint = (g, p, night) => {
  const [wall, dark, trim] = night ? ['#7a3f5c', '#64324d', '#a9a6c6'] : ['#c9604a', '#ac4b3c', '#fff1cf'];
  oval(g, p.shade, 0, 0, 100, 8);
  // A false front, taller than the hall behind it
  box(g, night ? '#4d3850' : '#94503f', -90, -84, 180, 84, 2);
  poly(g, wall, -96, 0, -96, -92, -62, -92, -62, -112, -40, -112, -28, -132, 28, -132, 40, -112, 62, -112, 62, -92, 96, -92, 96, 0);
  for (let x = -88; x < 96; x += 11) line(g, dark, 1.1, () => { g.moveTo(x, Math.abs(x) > 62 ? -90 : Math.abs(x) > 38 ? -110 : -128); g.lineTo(x, 0); });
  line(g, trim, 4, () => { g.moveTo(-98, -92); g.lineTo(-62, -92); g.lineTo(-62, -112); g.lineTo(-40, -112); g.lineTo(-28, -132); g.lineTo(28, -132); g.lineTo(40, -112); g.lineTo(62, -112); g.lineTo(62, -92); g.lineTo(98, -92); });
  // A boot, dancing by itself
  put(g, -1, -145, 0.12, 1, () => {
    shape(g, p.gold, () => { g.moveTo(-8, -10); g.lineTo(5, -10); g.lineTo(5, 4); g.quadraticCurveTo(18, 6, 18, 13); g.lineTo(-8, 13); });
    box(g, INK, -8, 12, 26, 3, 1);
    line(g, '#a33d2c', 1.6, () => { g.moveTo(-6, -5); g.lineTo(3, -5); });
  });
  // The sign, with bulbs all around it
  box(g, INK, -57, -107, 114, 34, 5);
  words(g, 'DANCE', 0, -97, 17, night ? LIT : p.cream);
  words(g, 'TONIGHT', 0, -81.5, 12, night ? '#ff9d8a' : '#f0a08a');
  for (let i = 0; i < 12; i++) for (const y of [-105, -75]) dot(g, night || i % 3 ? LIT : '#8d6740', -52 + i * 9.45, y, 1.7);
  // Windows, with somebody going by in step
  const glass = night ? '#ff9f7f' : '#56606a';
  for (const s of [-1, 1]) {
    box(g, trim, s * 63 - 25, -56, 50, 36, 2);
    box(g, glass, s * 63 - 21, -52, 42, 28, 1);
    for (const [i, dx] of [-11, 3, 15].entries()) put(g, s * 63 + dx - 2, -24, i % 2 ? 0.16 : -0.16, 0.74, () => {
      const c = night ? '#4a2440' : '#37404a';
      box(g, c, -5, -18, 10, 19, 3);
      dot(g, c, 0, -23, 5.6);
      line(g, c, 3.4, () => { g.moveTo(-4, -14); g.lineTo(-11, -20); g.moveTo(4, -14); g.lineTo(11, -20); });
    });
    line(g, trim, 2, () => { g.moveTo(s * 63, -52); g.lineTo(s * 63, -24); });
  }
  awning(g, night, -92, -69, 184, 11, night ? '#3a7484' : p.teal, 16);
  // Both doors, stuck
  box(g, trim, -26, -52, 52, 52, 2);
  for (const x of [-22, 1]) {
    box(g, night ? '#8a4a55' : p.gold, x, -48, 21, 48, 1);
    dot(g, night ? glass : INK, x + 10.5, -35, 5.5);
  }
  line(g, night ? '#cfcad0' : '#5b4a5c', 2.6, () => { g.moveTo(-9, -24); g.quadraticCurveTo(0, -12, 9, -24); g.moveTo(-9, -20); g.quadraticCurveTo(0, -30, 9, -20); });
  box(g, night ? '#b98f4a' : '#8d5a3c', -4.5, -19, 9, 8, 2);
  // Notes, getting out
  if (night) for (const [x, y] of [[-84, -118], [80, -110]]) { dot(g, LIT, x, y, 3.4); line(g, LIT, 1.8, () => { g.moveTo(x + 3, y); g.lineTo(x + 3, y - 14); g.lineTo(x + 9, y - 11); }); }
};

/** Very shut, and with nothing on either side to stop you. */
export const paintNoFence: Paint = (g, p, night) => {
  const [post, dark, rail] = night ? ['#6a4a5c', '#50384c', '#a9a6c6'] : ['#9c6b4a', '#7b5038', '#f4e6c8'];
  // The track, off to where it shimmers
  poly(g, night ? '#7d7699' : '#c79358', -46, 4, 46, 4, 22, -30, 34, -58, 12, -76, 26, -58, 6, -30);
  sage(g, p, -74, -20, 0.7);
  sage(g, p, 82, -26, 0.6);
  oval(g, p.shade, 0, 1, 70, 6);
  for (const x of [-60, 52]) {
    box(g, post, x, -118, 9, 120, 1);
    box(g, dark, x + 6, -118, 3, 120, 1);
  }
  box(g, post, -78, -124, 154, 10, 2);
  box(g, dark, -78, -117, 154, 3, 1);
  // A sign on one chain, the wrong way round
  line(g, p.metal, 1.8, () => { g.moveTo(-26, -114); g.lineTo(-24, -102); g.moveTo(28, -114); g.lineTo(29, -98); });
  put(g, 2, -90, 0.24, 1, () => {
    box(g, night ? '#8a7894' : '#d9b27c', -31, -10, 62, 20, 1);
    line(g, dark, 1.2, () => { g.moveTo(-28, -3.4); g.lineTo(12, -4); g.moveTo(18, -3.2); g.lineTo(28, -3.6); g.moveTo(-27, 3.6); g.lineTo(-8, 3); g.moveTo(-2, 3.4); g.lineTo(28, 3.8); });
    for (const x of [-26, 26]) for (const y of [-6.6, 6.6]) dot(g, dark, x, y, 1.2); // nails: this is the back of it
  });
  // Bleached horns, for the look of it
  put(g, 0, -128, 0, 1, () => {
    line(g, rail, 3.4, () => { g.moveTo(-5, -5); g.quadraticCurveTo(-20, -3, -22, -16); g.moveTo(5, -5); g.quadraticCurveTo(20, -3, 22, -16); });
    shape(g, rail, () => { g.moveTo(-8, -9); g.lineTo(8, -9); g.lineTo(4, 8); g.lineTo(-4, 8); });
    for (const x of [-3.6, 3.6]) dot(g, dark, x, -3, 2);
  });
  // The gate
  for (const y of [-52, -38, -24, -10]) box(g, rail, -50, y, 102, 5, 1);
  for (const x of [-50, -1, 47]) box(g, rail, x, -56, 5, 54, 1);
  line(g, rail, 4, () => { g.moveTo(-47, -8); g.lineTo(49, -50); });
  // Chained, twice
  for (const y of [-34, -28]) line(g, night ? '#cfcad0' : '#5b4a5c', 2.6, () => { g.moveTo(43, y); g.quadraticCurveTo(54, y + 6, 63, y - 1); });
  box(g, p.gold, 50, -28, 9, 8, 2);
  box(g, p.red, -34, -45, 40, 21, 2);
  words(g, 'KEEP', -14, -39, 8, p.cream);
  words(g, 'SHUT', -14, -30.4, 8, p.cream);
  tumbleweed(g, night, -26, 5, 11);
  tumbleweed(g, night, 82, 3, 14);
};

/** Around (0, 0), as wide as `r` on each side: wound for years, a piece at a time. */
export function paintString(g: Ctx, night: boolean, r: number) {
  const [twine, dark, pale] = night ? ['#a08a94', '#75647e', '#c4aeb2'] : ['#e2bd80', '#bd9258', '#f6dfab'];
  dot(g, dark, 0, 0, r);
  dot(g, twine, -r * 0.04, -r * 0.05, r * 0.95);
  g.save();
  g.beginPath();
  g.arc(0, 0, r * 0.97, 0, Math.PI * 2);
  g.clip();
  const d = dice(21, 'string');
  // Wound one way, and then another, and then another
  for (const [turn, color] of [[0.5, dark], [-0.75, pale], [1.45, dark], [0.05, twine], [-0.35, dark], [0.9, pale]] as const)
    for (let i = -4; i <= 4; i++) {
      if (d.next() < 0.22) continue;
      put(g, 0, 0, turn + (d.next() - 0.5) * 0.1, 1, () => line(g, color, r * 0.05, () => g.ellipse(0, (i / 4.6) * r * 0.3, r * 1.04, r * (0.24 + Math.abs(i) * 0.17), 0, i < 0 ? Math.PI : 0, i < 0 ? Math.PI * 2 : Math.PI)));
    }
  for (const [k, c] of [['#d9573f', 0.32], ['#3f8a86', -0.5], ['#5f86a8', 1.1]] as const) line(g, night ? '#7a5a78' : k, r * 0.045, () => g.ellipse(0, 0, r * 1.02, r * 0.52, c, 0.2, 2.2)); // what people had with them
  g.restore();
}
/** Somebody's front porch, and the ball of string. */
export const paintPorch: Paint = (g, p, night) => {
  const [wall, seam, trim, roof] = night ? ['#4f5f80', '#42506e', '#a9a6c6', '#573a4e'] : ['#a9c4b4', '#93b0a1', '#fff6dc', '#a05a48'];
  oval(g, p.shade, 0, 0, 98, 8);
  box(g, wall, -80, -84, 160, 76);
  for (let y = -76; y < -10; y += 8) line(g, seam, 1.1, () => { g.moveTo(-80, y); g.lineTo(80, y); });
  // A door, and a lit window
  box(g, trim, -72, -64, 32, 54, 1);
  box(g, night ? '#7b3f58' : p.red, -68, -60, 24, 50, 1);
  dot(g, p.gold, -48, -34, 2);
  box(g, trim, 42, -62, 32, 32, 1);
  box(g, night ? LIT : '#56606a', 46, -58, 24, 24, 1);
  line(g, trim, 2, () => { g.moveTo(58, -58); g.lineTo(58, -34); g.moveTo(46, -46); g.lineTo(70, -46); });
  // The porch, and its roof
  box(g, night ? '#6d5a78' : '#c99a68', -90, -12, 180, 9, 1);
  box(g, night ? '#463a58' : '#8d6740', -90, -4, 180, 5, 1);
  put(g, 2, -45, 0, 1, () => { oval(g, 'rgba(50,30,45,.3)', 3, 33, 34, 5); paintString(g, night, 35); });
  poly(g, roof, -98, -78, -80, -116, 80, -116, 98, -78);
  for (const y of [-88, -99, -108]) line(g, night ? '#46304a' : '#8a4a3c', 1.4, () => { const k = (y + 116) / 38; g.moveTo(-80 - 18 * k, y); g.lineTo(80 + 18 * k, y); });
  box(g, trim, -98, -80, 196, 5, 1);
  for (const x of [-88, 82]) box(g, trim, x, -76, 6, 65, 1);
  // The sign on the steps
  put(g, 66, -11, 0.05, 1, () => {
    line(g, p.trunk, 3, () => { g.moveTo(-14, 0); g.lineTo(-14, 14); g.moveTo(14, 0); g.lineTo(14, 14); });
    box(g, '#fff6dc', -29, -17, 58, 23, 2);
    words(g, 'TAKE SOME.', 0, -10.4, 8.6, INK);
    words(g, 'ADD SOME.', 0, -0.8, 8.6, '#a33d2c');
  });
  sage(g, p, -92, 3, 0.7);
};

/** The brightest shop in the county. Nobody was ever going to miss it, and everybody did. */
export const paintBrightSide: Paint = (g, p, night) => {
  const [wall, dark, trim] = night ? ['#8a6a5c', '#74584f', '#c4b7c8'] : ['#f2c04e', '#dba83c', '#fff6dc'];
  oval(g, p.shade, 0, 0, 100, 8);
  // The sun, coming up over the roof
  g.save();
  g.beginPath();
  g.rect(-80, -160, 160, 61);
  g.clip();
  const rays = night ? '#b98f4a' : '#e98a3c';
  for (let i = 0; i < 11; i++) { const a = Math.PI + (i * Math.PI) / 10; poly(g, rays, Math.cos(a - 0.075) * 32, -99 + Math.sin(a - 0.075) * 32, Math.cos(a) * 52, -99 + Math.sin(a) * 52, Math.cos(a + 0.075) * 32, -99 + Math.sin(a + 0.075) * 32); }
  dot(g, night ? '#d9a05c' : '#f7a23f', 0, -99, 30);
  for (const x of [-9, 9]) line(g, INK, 2.6, () => g.arc(x, -110, 3.6, Math.PI, 0)); // it's smiling, too
  g.restore();
  box(g, wall, -84, -100, 168, 100, 2);
  for (let y = -92; y < 0; y += 10) line(g, dark, 1.1, () => { g.moveTo(-84, y); g.lineTo(84, y); });
  box(g, trim, -90, -106, 180, 8, 2);
  box(g, night ? '#3a7484' : '#2f7f86', -72, -95, 144, 22, 3);
  words(g, 'BRIGHT SIDE', 0, -83.4, 18, '#fff6dc');
  // The window: every brochure she has left, which is every brochure
  box(g, trim, -76, -56, 56, 38, 2);
  box(g, night ? LIT : '#56606a', -72, -52, 48, 30, 1);
  for (let i = 0; i < 4; i++) { box(g, '#fff6dc', -69 + i * 11.4, -45, 9, 19, 1); dot(g, '#e98a3c', -64.5 + i * 11.4, -38, 2.8); line(g, '#8d7b80', 1, () => { g.moveTo(-67 + i * 11.4, -31); g.lineTo(-62 + i * 11.4, -31); }); }
  // The door is open, and she's in it with her clipboard
  box(g, trim, -8, -58, 40, 58, 2);
  box(g, night ? LIT : INK, -4, -54, 32, 54, 1);
  const [skin, hair, coat] = night ? ['#8f5f4c', '#c9c4d8', '#c98a3f'] : ['#b57a55', '#efe6e0', '#e8703f'];
  for (const x of [6, 13]) box(g, skin, x, -11, 4, 8, 1);
  for (const x of [5, 13]) box(g, INK, x, -4, 7, 4, 2);
  poly(g, INK, 4, -10, 7, -22, 16, -22, 19, -10);
  box(g, coat, 3, -36, 17, 17, 4);
  dot(g, hair, 11.5, -45, 9);
  dot(g, skin, 11.5, -42.5, 6.6);
  for (const x of [9, 14]) dot(g, INK, x, -43, 0.9);
  line(g, '#fff6dc', 1.8, () => g.arc(11.5, -41, 3.4, 0.25, Math.PI - 0.25));
  box(g, '#fff6dc', 16, -33, 9, 12, 1);
  line(g, coat, 4, () => { g.moveTo(5, -32); g.lineTo(-2, -40); });
  dot(g, skin, -3, -42, 2.6);
  awning(g, night, -84, -71, 168, 11, night ? '#a8564c' : '#e8703f', 14);
  // Welcome mats, for practice
  for (const [i, c] of [p.red, p.teal].entries()) { poly(g, c, 40 + i * 24, -1, 60 + i * 24, -1, 63 + i * 24, 6, 41 + i * 24, 6); }
  box(g, trim, 44, -50, 32, 24, 2);
  words(g, 'PLEASE', 60, -42.4, 7.2, '#a33d2c');
  words(g, 'KNOCK', 60, -33.6, 7.2, INK);
};

/** The barn from outside: as round as they say. */
export const paintRoundBarn: Paint = (g, p, night) => {
  const [wall, seam, roof, roof2, stone] = night ? ['#6d3f55', '#573146', '#565479', '#474567', '#5f5a80'] : ['#b5563f', '#9a4634', '#c9b48e', '#b09a74', '#a3908a'];
  oval(g, p.shade, 0, 0, 94, 9);
  shape(g, wall, () => { g.moveTo(-82, -46); g.lineTo(-82, -4); g.quadraticCurveTo(0, 8, 82, -4); g.lineTo(82, -46); });
  for (let i = 1; i < 16; i++) { const a = (i / 16) * Math.PI; const x = -Math.cos(a) * 82; line(g, seam, 1.3, () => { g.moveTo(x, -44); g.lineTo(x, -4 + Math.sin(a) * 6); }); }
  line(g, stone, 6, () => { g.moveTo(-81, -5); g.quadraticCurveTo(0, 7, 81, -5); });
  // A roof like a hat, and a smaller hat on it
  shape(g, roof, () => { g.moveTo(-92, -42); g.lineTo(-22, -84); g.lineTo(22, -84); g.lineTo(92, -42); g.quadraticCurveTo(0, -26, -92, -42); });
  for (const [x, y] of [[-62, -37.4], [-32, -34.8], [0, -34], [32, -34.8], [62, -37.4]]) line(g, roof2, 1.7, () => { g.moveTo(x, y); g.lineTo(x * 0.26, -83); });
  box(g, wall, -17, -94, 34, 12);
  poly(g, roof, -24, -92, 0, -108, 24, -92);
  // The door, and home in it
  box(g, night ? '#ffb866' : '#3a2832', -21, -34, 42, 36, 1);
  put(g, 0, -11, 0, 0.72, () => paintThing(g, 'tent', p, night));
  for (const s of [-1, 1]) {
    const x = s < 0 ? -45 : 23;
    box(g, night ? '#8a5a68' : '#d98a62', x, -33, 22, 34, 1);
    line(g, night ? '#a9a6c6' : '#fff1cf', 2, () => { g.moveTo(x + 2, -31); g.lineTo(x + 20, -1); g.moveTo(x + 20, -31); g.lineTo(x + 2, -1); });
  }
  sage(g, p, -84, 5, 0.8);
  sage(g, p, 80, 6, 0.7);
};

/** You always find something, and never the needle. */
export const paintHaystack: Paint = (g, p, night) => {
  const [hay, dark, pale] = night ? ['#8d7a78', '#6b5c70', '#b3a099'] : ['#e6bd5e', '#c4964a', '#f8dc93'];
  oval(g, p.shade, 2, 0, 88, 8);
  shape(g, dark, () => { g.moveTo(-78, 2); g.bezierCurveTo(-88, -36, -48, -92, -6, -92); g.bezierCurveTo(44, -92, 80, -40, 74, 2); });
  shape(g, hay, () => { g.moveTo(-76, 0); g.bezierCurveTo(-84, -36, -48, -90, -8, -90); g.bezierCurveTo(30, -90, 60, -44, 56, 0); });
  const d = dice(17, 'haystack');
  for (let i = 0; i < 150; i++) {
    const x = (d.next() * 2 - 1) * 74;
    const y = -d.next() * 84 * (1 - (Math.abs(x) / 80) ** 1.8);
    const a = x / 60 + (d.next() - 0.5) * 1.1 + Math.PI / 2;
    line(g, i % 3 ? pale : dark, 1.5, () => { g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); });
  }
  // Where the others have looked
  for (const [x, y, r] of [[-38, -20, 9], [8, -52, 7]]) { oval(g, night ? '#40364f' : '#8d6536', x, y, r, r * 0.72); for (let i = 0; i < 6; i++) line(g, pale, 1.6, () => { g.moveTo(x - r + i * r * 0.4, y + r * 0.5); g.lineTo(x - r + i * r * 0.4 + 3, y + r * 0.5 + 6); }); }
  // A ladder, a fork, and the score
  line(g, night ? '#8a7894' : '#a8693f', 3.4, () => { g.moveTo(-70, 2); g.lineTo(-36, -76); g.moveTo(-56, 4); g.lineTo(-23, -74); for (let i = 1; i < 7; i++) { const k = i / 7; g.moveTo(-70 + 34 * k, 2 - 78 * k); g.lineTo(-56 + 33 * k, 4 - 78 * k); } });
  line(g, p.trunk, 3, () => { g.moveTo(66, 2); g.lineTo(54, -58); });
  line(g, p.metal, 2.2, () => { g.moveTo(46, -56); g.lineTo(62, -60); for (const k of [0, 0.5, 1]) { g.moveTo(46 + 16 * k, -56 - 4 * k); g.lineTo(43 + 16 * k, -72 - 4 * k); } });
  line(g, p.trunk, 3.4, () => { g.moveTo(22, 3); g.lineTo(22, -18); });
  put(g, 22, -22, -0.04, 1, () => {
    box(g, '#fff6dc', -29, -14, 58, 25, 2);
    words(g, 'NEEDLES', 0, -7, 8.4, INK);
    words(g, 'FOUND: 0', 0, 3.6, 9, '#a33d2c');
  });
};

/** The billboard itself, 120 wide and 60 tall, with the ground at -10. */
export const paintIceCream: Paint = (g, _, night) => {
  const wood = night ? '#463552' : '#7b5038';
  for (const x of [-42, -2, 38]) box(g, wood, x, -34, 4.5, 24);
  line(g, wood, 1.8, () => { g.moveTo(-40, -14); g.lineTo(0, -32); g.moveTo(2, -32); g.lineTo(40, -14); });
  box(g, wood, -60, -70, 120, 41, 1.5);
  box(g, night ? '#8f8cb0' : '#f6e8c4', -57, -67, 114, 35, 1);
  poly(g, night ? '#76739a' : '#e6d2a4', 28, -67, 57, -67, 57, -32, 40, -32); // where it has faded
  // Two scoops
  poly(g, night ? '#8a6a5c' : '#d99a4e', -48, -51, -34, -51, -41, -34);
  dot(g, night ? '#a26c86' : '#e88f86', -44.5, -54, 6);
  dot(g, night ? '#c4b7c8' : '#fffaf0', -37.5, -54, 6);
  words(g, 'ICE CREAM', 12, -55, 12.4, night ? '#7b3f58' : '#c9503c');
  words(g, '212 MILES', 12, -42, 10, night ? '#3b3b6a' : '#4b6a74');
};
/** The only shade for miles, and everybody who is asleep in it. By night it's no use as shade, so they lie closer. Once the road is open they've gone after the shade, or by night, the sun. */
export const paintBillboard: Paint = (g, p, night, open) => {
  if (open) {
    if (!night) poly(g, 'rgba(60,35,55,.42)', -50, -16, 46, -16, 18, 0, -112, 0);
    paintIceCream(g, p, night);
    if (!night) for (const [x, y, way] of [[-62, -9, 1], [-86, -4, -1], [-64, -3, 1], [-42, -5, -1]]) put(g, x, y, 0, 1, () => { g.scale(way * 0.48, 0.48); paintLying(g, p); });
    return;
  }
  if (!night) poly(g, 'rgba(60,35,55,.42)', -50, -16, 46, -16, 64, 0, -66, 0);
  else oval(g, p.shade, 0, -5, 54, 7);
  paintIceCream(g, p, night);
  const spots = night ? [[-34, -7, 1], [-22, -10, -1], [-13, -5, 1], [-2, -9, 1], [7, -4, -1], [17, -9, 1], [27, -5, -1], [35, -9, -1]] : [[-46, -5, 1], [-33, -11, -1], [-22, -4, 1], [-8, -10, 1], [6, -4, -1], [19, -11, 1], [32, -5, -1], [47, -7, 1]];
  for (const [x, y, way] of [...spots].sort((a, b) => a[1] - b[1])) {
    g.save();
    g.translate(x, y);
    g.scale(way * 0.48, 0.48);
    paintLying(g, p);
    g.restore();
  }
};

/** One of them, flat on his back and fast asleep, around (0, 0). */
export function paintLying(g: Ctx, p: Palette) {
  g.rotate(-1.42);
  paintZombie(g, { ...p, shade: 'rgba(0,0,0,0)' }, false, true);
}

// ---- Who's about. Each on (0, 0), up to 64 wide ----
type Clothes = { skin: string; hair: string; top: string; legs: string };
const SHADOW = 'rgba(20,20,40,.3)';
/** Somebody standing on (0, 0), about 26 wide and 45 tall. `lids`: their eyes are shut. */
function folk(g: Ctx, { skin, hair, top, legs }: Clothes, lids = false) {
  oval(g, SHADOW, 0, 0, 13, 3.4);
  for (const x of [-7, 1]) box(g, legs, x, -14, 6, 14, 2);
  box(g, top, -10, -30, 20, 19, 6);
  for (const x of [-13, 8]) box(g, top, x, -28, 5, 13, 2.5);
  dot(g, skin, 0, -36, 8.5);
  shape(g, hair, () => { g.arc(0, -37.5, 9, Math.PI, 0); g.quadraticCurveTo(0, -43, -9, -37.5); });
  for (const x of [-3, 3]) lids ? line(g, INK, 1.2, () => { g.moveTo(x - 1.4, -35); g.lineTo(x + 1.4, -35); }) : dot(g, INK, x, -35, 1.2);
}
/** By day: four people, and shade for three. */
export const paintShadeFolk = (g: Ctx) => {
  oval(g, 'rgba(60,35,55,.4)', 0, 0, 31, 6);
  for (const x of [-29, 27]) box(g, '#8d6048', x, -66, 2.6, 66);
  const them: [number, number, Clothes][] = [
    [-9, -3, { skin: '#8f5f45', hair: '#2a2036', top: '#4a9a94', legs: '#4b4350' }],
    [10, -3, { skin: '#e0ab86', hair: '#b5653f', top: '#8a5f86', legs: '#3f5566' }],
    [-18, 0, { skin: '#d99a72', hair: '#d8d2de', top: '#d9573f', legs: '#5b4a5c' }],
    [18, 0, { skin: '#b97a56', hair: '#4d382f', top: '#5f86a8', legs: '#6e4a45' }],
  ];
  for (const [x, y, who] of them) put(g, x, y, x * -0.004, 0.94, () => folk(g, who));
  // The one in charge, with a watch
  oval(g, '#efd9a4', -18, -38.5, 10, 2.6);
  box(g, '#efd9a4', -23, -45, 10, 7, 3);
  awning(g, false, -26, -76, 52, 12, '#e8703f', 6);
};
/** By night: the same four, around the vent. The light comes from below. */
export const paintVentFolk = (g: Ctx) => {
  const them: [number, number, Clothes][] = [
    [-9, -6, { skin: '#a8705a', hair: '#2a2036', top: '#3a7484', legs: '#26324a' }],
    [9, -6, { skin: '#c98f74', hair: '#8a4a45', top: '#6a5288', legs: '#26324a' }],
    [-20, 0, { skin: '#c4866a', hair: '#b7b2cc', top: '#a8564c', legs: '#3a3350' }],
    [20, 0, { skin: '#a8705a', hair: '#3a2a36', top: '#4a679a', legs: '#3a3350' }],
  ];
  for (const [x, y, who] of them) put(g, x, y, 0, 0.94, () => {
    folk(g, who, x === 9 || x === 20);
    line(g, who.skin, 3.6, () => { const s = Math.sign(x); g.moveTo(-s * 6, -22); g.lineTo(-s * 13, -17); }); // hands out to it
  });
  // One blanket between two of them
  shape(g, '#8a5f9a', () => { g.moveTo(8, -29); g.quadraticCurveTo(20, -34, 31, -27); g.lineTo(31, -8); g.quadraticCurveTo(22, -4, 14, -8); });
  for (const x of [15, 21, 27]) line(g, '#b98f4a', 1.3, () => { g.moveTo(x, -28); g.lineTo(x, -8); });
  oval(g, '#c9a98c', -20, -36.5, 10, 2.6);
  box(g, '#c9a98c', -25, -43, 10, 7, 3);
};
/** The town poet: a plaid cap, a scroll, and one arm up for the rhyme. */
export const paintPoet = (g: Ctx, night: boolean) => {
  const [skin, beard, coat, plaid] = night ? ['#c08a74', '#8a4a45', '#40608f', '#8a3f50'] : ['#e3ae8a', '#b5532f', '#3f6f72', '#c9503c'];
  put(g, 0, 0, 0, 1, () => {
    folk(g, { skin, hair: beard, top: coat, legs: night ? '#26324a' : '#4b4350' });
    line(g, plaid, 6, () => { g.moveTo(-8, -28); g.lineTo(8, -13); });
    shape(g, beard, () => { g.moveTo(-7, -34); g.quadraticCurveTo(-5, -25, 0, -24); g.quadraticCurveTo(5, -25, 7, -34); g.quadraticCurveTo(0, -30, -7, -34); });
    for (const x of [-3, 3]) dot(g, INK, x, -36, 1.2);
    // His cap, with a bobble
    oval(g, plaid, 1, -43.5, 12.5, 4.6, -0.1);
    line(g, night ? '#b98f4a' : '#f2c04e', 1.3, () => { g.moveTo(-9, -43); g.lineTo(11, -45); });
    dot(g, night ? '#d8d4e4' : '#fff6dc', 1, -48.5, 2.8);
    line(g, coat, 5, () => { g.moveTo(-10, -26); g.lineTo(-19, -40); });
    dot(g, skin, -20, -42, 3);
    // What he has so far
    line(g, coat, 5, () => { g.moveTo(10, -25); g.lineTo(16, -21); });
    box(g, night ? '#d8d4e4' : '#fff6dc', 13, -31, 12, 21, 1);
    for (const y of [-27, -23.5, -20]) line(g, '#8d7b80', 1, () => { g.moveTo(15.5, y); g.lineTo(22.5, y); });
    oval(g, night ? '#b3aecb' : '#e6d2a4', 19, -10, 6.6, 2.4);
  });
};
/** She has the last ice cube in the county. He's called Gerald. By day he gets the parasol, not her. */
export const paintIceLady = (g: Ctx, night: boolean) => {
  const [skin, hair, dress] = night ? ['#8f5f4c', '#2a2036', '#4a679a'] : ['#a86f4c', '#3a2a30', '#7fb3bd'];
  put(g, -11, 0, 0, 1, () => {
    folk(g, { skin, hair, top: dress, legs: dress });
    poly(g, dress, -10, -16, 10, -16, 13, -2, -13, -2);
    dot(g, hair, 0, -46, 4.6);
    if (night) line(g, '#d8d4e4', 4.4, () => { g.moveTo(-7, -28.5); g.quadraticCurveTo(0, -25, 7, -28.5); }); // a scarf: for her, it's cold
  });
  // Gerald, under glass, on a cushion, on a stand
  oval(g, SHADOW, 16, 0, 11, 3);
  box(g, night ? '#6d5a78' : '#a8693f', 13.5, -17, 5, 17, 1);
  box(g, night ? '#6d5a78' : '#a8693f', 6, -19, 20, 4, 1);
  oval(g, night ? '#7b3f58' : '#c9503c', 16, -20, 9.5, 3.2);
  g.save();
  g.translate(16, -26);
  g.rotate(0.1);
  box(g, night ? '#bfe0ff' : '#d4f1f5', -4.6, -4.6, 9.4, 9.4, 1.6);
  poly(g, '#ffffff', -3.2, -3.2, 1.6, -3.2, -3.2, 1.6);
  g.restore();
  line(g, night ? 'rgba(220,230,255,.75)' : 'rgba(255,255,255,.9)', 1.5, () => { g.moveTo(7.5, -20); g.lineTo(7.5, -29); g.arc(16, -29, 8.5, Math.PI, 0); g.lineTo(24.5, -20); });
  dot(g, night ? '#d8d4e4' : '#ffffff', 16, -39, 1.9);
  line(g, dress, 4.6, () => { g.moveTo(-2, -26); g.lineTo(5, -22); });
  if (night) return;
  // The parasol is for him
  line(g, '#8d6048', 2, () => { g.moveTo(-1, -20); g.lineTo(14, -56); });
  put(g, 14, -54, 0.12, 1, () => {
    shape(g, '#fff1cf', () => { g.moveTo(-23, 0); g.bezierCurveTo(-18, -24, 18, -24, 23, 0); g.quadraticCurveTo(11.5, -5, 0, 0); g.quadraticCurveTo(-11.5, -5, -23, 0); });
    shape(g, '#e88f86', () => { g.moveTo(-11.5, -2.4); g.bezierCurveTo(-10, -14, -4, -18, 0, -18); g.bezierCurveTo(4, -18, 10, -14, 11.5, -2.4); g.quadraticCurveTo(6, -2.4, 0, 0); g.quadraticCurveTo(-6, -2.4, -11.5, -2.4); });
  });
};

/** She sold solar panels door to door for thirty years. That is: she went door to door. */
export const SALESWOMAN: Person = {
  name: 'Bright Side',
  paint(g, p) {
    const [skin, shade, hair, hair2, coat, coat2] = ['#b57a55', '#9a6243', '#efe6e0', '#d3c6c4', '#e8703f', '#c9562c'];
    // Her wall: a poster of the sun, and every door in the county, crossed off
    box(g, '#f2c04e', -52, -62, 104, 124);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.55 + i * 0.12); poly(g, '#f7d47c', 40, -44, 40 + Math.cos(a) * 110, -44 + Math.sin(a) * 110, 40 + Math.cos(a + 0.18) * 110, -44 + Math.sin(a + 0.18) * 110); }
    dot(g, '#f08f3c', 40, -44, 17);
    box(g, '#fff6dc', -49, -54, 25, 46, 1);
    for (let i = 0; i < 9; i++) { const [x, y] = [-46 + (i % 3) * 7.4, -50 + Math.floor(i / 3) * 14]; box(g, '#c5a98a', x, y, 5, 9, 1); line(g, p.red, 1.3, () => { g.moveTo(x - 0.5, y); g.lineTo(x + 5.5, y + 9); g.moveTo(x + 5.5, y); g.lineTo(x - 0.5, y + 9); }); }
    // Big hair, set hard
    shape(g, hair2, () => { g.moveTo(-31, 12); g.bezierCurveTo(-44, -20, -33, -58, 0, -58); g.bezierCurveTo(33, -58, 44, -20, 31, 12); g.quadraticCurveTo(0, 24, -31, 12); });
    // An orange blazer, with a sun on it
    box(g, coat, -45, 28, 90, 50, 22);
    poly(g, '#fff6dc', -12, 27, 12, 27, 0, 50);
    poly(g, coat2, -13, 26, -22, 32, -2, 60, 0, 50);
    poly(g, coat2, 13, 26, 22, 32, 2, 60, 0, 50);
    for (let i = 0; i < 8; i++) line(g, '#ffe08a', 2, () => { const a = (i * Math.PI) / 4; g.moveTo(-30, 44); g.lineTo(-30 + Math.cos(a) * 8, 44 + Math.sin(a) * 8); });
    dot(g, '#ffe08a', -30, 44, 4.6);
    box(g, shade, -9, 14, 18, 18, 6);
    for (const x of [-23, 23]) { dot(g, shade, x, -4, 5); dot(g, '#ffe08a', x, 4, 3.4); }
    box(g, skin, -23, -34, 46, 56, 22);
    shape(g, hair, () => { g.moveTo(-28, -6); g.bezierCurveTo(-40, -34, -26, -56, 0, -56); g.bezierCurveTo(26, -56, 40, -34, 28, -6); g.bezierCurveTo(27, -22, 14, -31, -4, -31); g.bezierCurveTo(-18, -30, -26, -20, -28, -6); });
    line(g, hair2, 2, () => { g.moveTo(-20, -40); g.quadraticCurveTo(-4, -52, 14, -44); g.moveTo(-27, -26); g.quadraticCurveTo(-24, -34, -17, -38); });
    // The smile. It has been ready for thirty years
    shape(g, '#7b2f35', () => { g.moveTo(-14, 5); g.quadraticCurveTo(0, 8, 14, 5); g.quadraticCurveTo(11, 18, 0, 18); g.quadraticCurveTo(-11, 18, -14, 5); });
    shape(g, '#ffffff', () => { g.moveTo(-12.4, 5.6); g.quadraticCurveTo(0, 8.4, 12.4, 5.6); g.quadraticCurveTo(10, 12.4, 0, 12.4); g.quadraticCurveTo(-10, 12.4, -12.4, 5.6); });
    line(g, shade, 2.4, () => { g.moveTo(-2.5, -2); g.quadraticCurveTo(0, 0.6, 3, -2); });
    for (const s of [-1, 1]) {
      dot(g, 'rgba(232,112,63,.4)', 15 * s, 2, 5);
      dot(g, '#fffdf4', 9.5 * s, -11, 5.4);
      dot(g, INK, 9.5 * s, -11, 3.3);
      dot(g, '#fffdf4', 9.5 * s + 1.2, -12.4, 1.2);
      line(g, hair2, 2.8, () => { g.moveTo(4.5 * s, -21); g.quadraticCurveTo(10 * s, -26, 16 * s, -20); });
    }
    // A clipboard, with one line on it filled in
    put(g, 32, 45, -0.14, 1, () => {
      box(g, '#8d5a3c', -13, -17, 26, 36, 2);
      box(g, '#fff6dc', -10.5, -12, 21, 29, 1);
      box(g, '#8d7b80', -6, -19, 12, 6, 2);
      for (const y of [-6, 0, 6, 12]) line(g, '#c9b9a8', 1.4, () => { g.moveTo(-7, y); g.lineTo(7, y); });
    });
  },
};
