// What only the intro needs, drawn in the style of src/art.ts, around (0, 0) with a tile 50 wide. Everything faces right.
import { box, dot, line, mooseHead, oval, paintHero, paintZombie, poly, shape, type Ctx, type Palette } from './art.ts';
import { CLOTH, SKINS, type Look } from './rules/look.ts';
import { paintSite } from './town-art.ts';

const FUR = { brown: '#9c7350', dark: '#4d382f', tan: '#d8b485', white: '#fff3dc' }; // as in src/art.ts

/** The rental: small, clean and orange, the color of the wreck across the road out of Forks. Stands on y = 0, about 130 across. `inside` paints who's in it. */
export function paintRental(g: Ctx, p: Palette, inside?: () => void) {
  oval(g, p.shade, 0, 0, 68, 6);
  shape(g, p.cloth, () => {
    g.moveTo(-64, -10);
    g.lineTo(-64, -26);
    g.quadraticCurveTo(-63, -32, -50, -33);
    g.lineTo(-37, -53);
    g.quadraticCurveTo(-35, -56, -30, -56);
    g.lineTo(12, -56);
    g.quadraticCurveTo(17, -56, 20, -53);
    g.lineTo(36, -34);
    g.lineTo(56, -30);
    g.quadraticCurveTo(64, -28, 64, -20);
    g.lineTo(64, -10);
    g.closePath();
  });
  poly(g, p.cream, -42, -34, -32, -51, -11, -51, -11, -34);
  poly(g, p.cream, -6, -34, -6, -51, 13, -51, 28, -34);
  inside?.();
  box(g, 'rgba(60,25,45,.16)', -64, -18, 128, 8);
  // A sticker on the door, so everyone knows
  box(g, p.cream, -26, -30, 38, 13, 6.5);
  g.font = '800 8px Jost, Futura, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#a33d2c';
  g.fillText('RENT ME', -7, -23);
  line(g, p.metal, 2, () => { g.moveTo(-30, -59); g.lineTo(12, -59); g.moveTo(-26, -59); g.lineTo(-26, -55); g.moveTo(8, -59); g.lineTo(8, -55); }); // the roof rack
  dot(g, '#ffe08a', 60, -24, 3.6);
  box(g, p.red, -65, -29, 4, 7, 1.5);
  for (const x of [-37, 38]) {
    shape(g, p.ink, () => g.arc(x, -10, 13, Math.PI, 0));
    dot(g, p.ink, x, -9.5, 10.5);
    dot(g, p.rock2, x, -9.5, 5);
    dot(g, p.metal, x, -9.5, 2);
  }
}
/** Its windows, to keep whoever's inside behind the glass. */
export function clipWindows(g: Ctx) {
  g.beginPath();
  for (const s of [[-42, -34, -32, -51, -11, -51, -11, -34], [-6, -34, -6, -51, 13, -51, 28, -34]]) {
    g.moveTo(s[0], s[1]);
    for (let i = 2; i < 8; i += 2) g.lineTo(s[i], s[i + 1]);
    g.closePath();
  }
  g.clip();
}

/** Your luggage. Stands on y = 0, about 34 across. */
export function paintLuggage(g: Ctx, p: Palette) {
  line(g, p.ink, 3, () => { g.moveTo(-6, -22); g.lineTo(-6, -27); g.lineTo(6, -27); g.lineTo(6, -22); });
  box(g, p.teal, -17, -23, 34, 23, 4);
  for (const x of [-11, 7]) box(g, p.gold, x, -23, 4, 23);
  dot(g, p.red, 1, -13, 4); // a sticker from somewhere nicer
  poly(g, p.cream, 1, -16, 3.4, -11, -1.4, -11);
}

/** Moose at full speed. `step`: 0 stretched out, 1 gathered up. His feet reach y = 18. */
export function paintMooseRunning(g: Ctx, step: 0 | 1) {
  const { brown, dark, tan, white } = FUR;
  oval(g, 'rgba(40,25,50,.28)', 0, 19, 24, 4);
  const [back, front] = step ? [-3, 3] : [-27, 29];
  const legs = (c: string, dx: number) => line(g, c, 5, () => { g.moveTo(-12 + dx, 7); g.lineTo(back + dx, step ? 16 : 13); g.moveTo(11 + dx, 7); g.lineTo(front + dx, step ? 16 : 11); });
  legs(dark, 4);
  // His tail, twice its usual size
  line(g, brown, 12, () => { g.moveTo(-17, 0); g.quadraticCurveTo(-28, -2, -34, -13); });
  line(g, dark, 11, () => { g.moveTo(-33, -11); g.lineTo(-37, -20); });
  poly(g, brown, -18, -4, -12, -11, -7, -7, -2, -12, 3, -7, 8, -12, 14, -6, 18, 4, 12, 11, -14, 11, -20, 5);
  oval(g, brown, 0, 2, 20, 9);
  oval(g, tan, 3, 8, 13, 4);
  line(g, dark, 2, () => { for (const x of [-12, -5, 2, 9]) { g.moveTo(x, -7); g.lineTo(x - 2, 1); } });
  legs(brown, 0);
  for (const x of [back, front]) oval(g, white, x + 1, step ? 16.4 : x < 0 ? 13.5 : 11.5, 3.8, 2.5);
  g.save();
  g.translate(20, -8);
  g.scale(0.86, 0.86);
  mooseHead(g, false);
  g.restore();
}

/** The one behind the counter. `turned`: not himself any more. */
export function paintClerk(g: Ctx, p: Palette, turned: boolean) {
  const skin = turned ? p.zombie : '#e2b08d';
  box(g, '#3b4a63', -7, 8, 6, 11, 2);
  box(g, '#3b4a63', 1, 8, 6, 11, 2);
  box(g, p.gold, -9, -6, 18, 16, 5);
  box(g, p.cream, 1, -2, 6, 3.4, 1); // his name tag
  if (turned) for (const y of [-4, 2]) box(g, skin, 4, y, 15, 5, 2.5);
  else for (const s of [-1, 1]) { box(g, p.gold, s * 9.5 - 2.5, -4, 5, 11, 2.5); dot(g, skin, s * 9.5, 8, 2.6); }
  dot(g, skin, 0, -13, 9.5);
  shape(g, p.red, () => { g.arc(0, -14.5, 10.2, Math.PI * 0.98, Math.PI * 2.02); g.closePath(); });
  box(g, p.red, 1, -17, 14, 3.6, 1.8);
  if (!turned) {
    for (const x of [-1, 5]) dot(g, '#2f2635', x, -11.5, 1.5);
    return line(g, '#2f2635', 1.2, () => g.arc(2.4, -8.4, 2.6, 0.3, Math.PI - 0.5));
  }
  for (const [x, r] of [[-1, 2.7], [5.4, 3.2]]) { dot(g, '#fff6dc', x, -11.4, r); dot(g, '#2f2635', x + 0.6, -11.2, 1.1); }
  box(g, '#4a3a4c', 0, -7.2, 8, 3, 1);
}

/** The card reader. Stands on y = 0. */
export function paintReader(g: Ctx, p: Palette) {
  poly(g, p.ink, -6, 0, -4, -15, 6, -15, 8, 0);
  box(g, '#8fd08a', -2, -13, 7, 4, 1);
  for (const y of [-7, -4]) for (const x of [-2, 1, 4]) box(g, p.rock2, x, y, 2, 1.8, 0.5);
}

/** What you came for: chips and tuna. Stands on y = 0, about 50 across. */
export function paintSnacks(g: Ctx, p: Palette) {
  for (const [x, c, tilt] of [[-17, p.red, -0.12], [-4, p.teal, 0.08]] as const) {
    g.save();
    g.translate(x, 0);
    g.rotate(tilt);
    poly(g, c, -8, 0, -7, -3, -8, -22, 8, -22, 7, -3, 8, 0);
    oval(g, p.gold, 0, -11, 4.6, 5.6);
    g.restore();
  }
  for (const [x, y] of [[14, 0], [14, -6.5], [14, -13]]) {
    box(g, p.rock2, x - 8, y - 6, 16, 6, 1.5);
    box(g, p.cloth, x - 8, y - 4.6, 16, 3.2);
  }
}

/** The shop from the inside, `w` by `h`, with its window cut out so that the street shows. */
export function paintInside(g: Ctx, p: Palette, w: number, h: number, pane: { x: number; y: number; w: number; h: number }, shelf: { x: number; y: number; w: number; h: number }, floor: number, smashed = false) {
  box(g, '#d9a066', 0, 0, w, h);
  box(g, '#c98e58', 0, floor - 130, w, 130);
  box(g, '#8d5f52', 0, floor, w, h - floor);
  for (let x = -h; x < w; x += 170) poly(g, '#96685a', x, h, x + 85, h, x + 85 + (h - floor) * 0.4, floor, x + (h - floor) * 0.4, floor);
  box(g, p.trunk, pane.x - 22, pane.y - 22, pane.w + 44, pane.h + 44, 10);
  // Snacks, all the way up
  box(g, p.trunk, shelf.x - 16, shelf.y - 16, shelf.w + 32, shelf.h + 16, 8);
  const rows = Math.round(shelf.h / 128);
  const tall = shelf.h / rows;
  for (let r = 0; r < rows; r++) {
    box(g, p.ink, shelf.x, shelf.y + r * tall, shelf.w, tall - 14);
    for (let i = 0; i < Math.floor(shelf.w / 50); i++) {
      const up = 58 + ((i * 7 + r * 5) % 4) * 9;
      box(g, [p.red, p.gold, p.teal, p.cream, p.leaf2][(i * 2 + r) % 5], shelf.x + 6 + i * 50, shelf.y + (r + 1) * tall - 14 - up, 40, up, 6);
    }
  }
  g.clearRect(pane.x, pane.y, pane.w, pane.h);
  if (smashed) return paintShards(g, pane.x, pane.y, pane.w, pane.h);
  g.save();
  g.globalAlpha = 0.16;
  poly(g, '#fff6dc', pane.x + pane.w * 0.1, pane.y + pane.h, pane.x + pane.w * 0.42, pane.y, pane.x + pane.w * 0.6, pane.y, pane.x + pane.w * 0.28, pane.y + pane.h);
  g.restore();
  box(g, p.trunk, pane.x + pane.w / 2 - 8, pane.y, 16, pane.h);
}

/** What hangs over the counter where there's room for it, around (x, y), from the ceiling at `top`. */
export function paintSnackSign(g: Ctx, p: Palette, x: number, y: number, top: number) {
  line(g, p.metal, 7, () => { for (const s of [-1, 1]) { g.moveTo(x + s * 170, top - 200); g.lineTo(x + s * 170, y); } });
  box(g, p.red, x - 260, y - 75, 520, 150, 18);
  box(g, p.cream, x - 246, y - 61, 492, 122, 12);
  g.font = '800 104px Jost, Futura, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#a33d2c';
  g.fillText('SNACKS', x, y + 7);
}

/** The gas station on its last good day, with all its glass. */
export function paintStation(g: Ctx, p: Palette) {
  paintSite(g, 'gas', p, false);
  box(g, '#a9cdca', 16, -50, 34, 26, 2);
  poly(g, 'rgba(255,255,255,.4)', 22, -24, 33, -50, 41, -50, 30, -24);
  box(g, '#a9cdca', 60, -50, 22, 50, 2);
  box(g, p.red, 63, -42, 16, 8, 1.5);
  box(g, p.cream, 65.5, -39, 11, 2, 1); // OPEN, for now
}

/** A logging truck, about 270 across. Stands on y = 0. `load`: with its logs. */
export function paintTruck(g: Ctx, p: Palette, load: boolean) {
  oval(g, p.shade, 0, 0, 136, 7);
  if (load) for (const [x, y] of [[-128, -34], [-122, -50], [-114, -65]]) paintLog(g, p, x + 78, y, 156 - (y + 34) * -1);
  box(g, p.metal, -130, -24, 180, 9, 2);
  for (const x of [-118, -62, -6, 42]) box(g, p.metal, x, -72, 6, 52, 1);
  // The cab
  box(g, p.metal, 56, -104, 6, 40, 2);
  shape(g, p.teal, () => { g.moveTo(54, -12); g.lineTo(54, -82); g.quadraticCurveTo(54, -88, 60, -88); g.lineTo(88, -88); g.lineTo(98, -54); g.lineTo(128, -50); g.quadraticCurveTo(134, -48, 134, -40); g.lineTo(134, -12); g.closePath(); });
  poly(g, p.cream, 64, -78, 84, -78, 91, -55, 64, -55);
  box(g, p.cream, 54, -34, 80, 6);
  box(g, p.metal, 124, -18, 14, 8, 2);
  dot(g, '#ffe08a', 130, -40, 4.5);
  for (const x of [-108, -82, 20, 70, 112]) { dot(g, p.ink, x, -11, 13); dot(g, p.rock2, x, -11, 6); }
}
/** One log, `long`, around (x, y). */
export function paintLog(g: Ctx, p: Palette, x: number, y: number, long: number) {
  box(g, p.trunk, x - long / 2, y - 8, long, 16, 8);
  line(g, 'rgba(255,240,210,.16)', 2, () => { g.moveTo(x - long / 2 + 12, y - 3); g.lineTo(x + long * 0.2, y - 3); g.moveTo(x - long * 0.1, y + 3); g.lineTo(x + long / 2 - 22, y + 3); });
  dot(g, p.cloth2, x + long / 2 - 7, y, 7);
  dot(g, p.trunk, x + long / 2 - 7, y, 3);
}

/** You, with one arm out in front. `phone`: taking a picture. */
export function paintReaching(g: Ctx, look: Look, phone = false) {
  g.save();
  g.beginPath();
  g.rect(-60, -60, 120, 120);
  g.rect(9, -5, 5, 16); // the arm that's hanging down, which is the one that's up
  g.clip('evenodd');
  paintHero(g, look);
  g.restore();
  g.save();
  g.translate(8, -2);
  g.rotate(phone ? -0.45 : -0.2);
  box(g, CLOTH[look.shirt][1], -3, -2.5, 15, 5, 2.5);
  dot(g, SKINS[look.skin][1], 13, 0, 2.7);
  if (phone) box(g, '#2f2635', 12, -8, 3, 10, 1);
  g.restore();
}

/** A zombie that means it. */
export function paintBiter(g: Ctx, p: Palette) {
  paintZombie(g, p, false);
  box(g, '#3a1626', -3.5, -10.2, 11.5, 7.4, 2.6);
  for (const x of [-2.6, 0.1, 2.8, 5.5]) {
    poly(g, '#fff6dc', x, -10.2, x + 2.2, -10.2, x + 1.1, -7.4);
    poly(g, '#fff6dc', x, -2.8, x + 2.2, -2.8, x + 1.1, -5.4);
  }
  line(g, '#2f3a2a', 1.9, () => { g.moveTo(-5, -19); g.lineTo(1.4, -16.2); g.moveTo(9.4, -19.4); g.lineTo(3.4, -16.2); });
  for (const y of [-3.4, 2.6]) for (const d of [-1.4, 0.8, 3]) line(g, p.zombie, 1.3, () => { g.moveTo(y < 0 ? 19 : 17, y + d); g.lineTo(y < 0 ? 23 : 21, y + d + 0.8); }); // fingers
}

/** What's left of the window's glass, along the edges of a pane. */
export function paintShards(g: Ctx, x: number, y: number, w: number, h: number) {
  const c = '#cfe3dc';
  for (const [a, b, d] of [[0, 0.16, 0.2], [0.2, 0.34, 0.1], [0.62, 0.78, 0.16], [0.82, 1, 0.26]]) {
    poly(g, c, x + a * w, y, x + b * w, y, x + (a + b) / 2 * w - 14, y + d * h);
    poly(g, c, x + a * w, y + h, x + b * w, y + h, x + (a + b) / 2 * w + 16, y + h - d * h * 0.7);
  }
}
