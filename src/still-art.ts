// The still: Bend's copper kettle, on a bike trailer behind the car, at camp and on the road. Also a jar of what it makes.
import type Phaser from 'phaser';
import { box, dot, line, oval, poly, shape, type Ctx, type Palette } from './art.ts';
import { paintKettle } from './brewery.ts';

const [INK, COPPER, COPPER2, GLASS, FUEL, CREAM] = ['#2f2635', '#cf7f4a', '#a85c36', '#cfe6e2', '#f2c14e', '#fff6dc'];

/** Around the middle of its tile, with the ground at 20. It's hitched to the car on its right, so the bar reaches over there.
 *  `fire`: it's lit. `full`: how full the jar under the spout is, 0 to 1. */
export function paintStill(g: Ctx, p: Palette, { fire, full }: { fire: boolean; full: number }) {
  oval(g, p.shade, 0, 20, 27, 6);
  // The bar to the car, and the bed
  line(g, INK, 5, () => { g.moveTo(16, 10); g.lineTo(34, 10); g.lineTo(38, 3); });
  line(g, p.metal, 2.2, () => { g.moveTo(16, 10); g.lineTo(34, 10); g.lineTo(38, 3); });
  box(g, INK, -27, 3, 51, 9, 2);
  box(g, p.teal, -25, 5, 47, 5, 1);
  // A fire box, with a little door
  box(g, INK, -23, -10, 27, 15, 2);
  box(g, p.rock2, -21, -8, 23, 12, 1);
  box(g, INK, -16, -6, 13, 9, 2);
  if (fire) {
    poly(g, '#d9573f', -15, 3, -14, -3, -11.5, 0, -9.5, -6, -7, -1, -5, -3, -4, 3);
    poly(g, '#ffcf73', -12.5, 3, -11.5, 0, -9.5, -2.5, -7.5, 0.5, -6.5, 3);
  }
  // The kettle, and a coil down from its neck to the jar
  g.save();
  g.translate(-8, -25);
  g.scale(0.66, 0.66);
  paintKettle(g, p);
  g.restore();
  const coil = () => { g.moveTo(9.8, -34); g.lineTo(10, -26); for (const y of [-24, -19, -14]) { g.quadraticCurveTo(20, y, 13, y + 2.5); g.quadraticCurveTo(6, y + 3, 13, y + 5); } g.lineTo(14, -6); };
  line(g, INK, 5.4, coil);
  line(g, COPPER, 2.8, coil);
  dot(g, COPPER2, 14, -7, 1.8);
  // The jar
  box(g, INK, 7.5, -6, 14, 11, 2.5);
  box(g, GLASS, 9.3, -4.4, 10.4, 8, 1.5);
  if (full) box(g, FUEL, 9.3, 3.6 - 8 * full, 10.4, 8 * full, 1.2);
  g.save();
  g.translate(WHEEL.x, WHEEL.y);
  paintWheel(g, p);
  g.restore();
}
const WHEEL = { x: -4, y: 12 };
/** The bike wheel on this side, around (0, 0). */
function paintWheel(g: Ctx, p: Palette) {
  dot(g, INK, 0, 0, 9.6);
  dot(g, p.metal, 0, 0, 7);
  dot(g, p.teal, 0, 0, 5.6);
  line(g, INK, 1, () => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4 + 0.3; g.moveTo(-Math.cos(a) * 7, -Math.sin(a) * 7); g.lineTo(Math.cos(a) * 7, Math.sin(a) * 7); } });
  dot(g, INK, 0, 0, 2);
}

// ---- On the road, behind the car ----
/** How the still is: `towed()` in src/rules/still.ts says it for a trip. */
export type Towed = { fire: boolean; full: number };
const TOW = { x: -88, y: -20 }; // the middle of its tile, from the middle of the car, with room for the bike on the back and the end of the bed
/** How far back it reaches from the middle of the car, in units of `paintCar()`. */
export const TOW_BACK = 120;
/** Where its puffs come from, and its wheel, in the same units. */
export const TOW_TOP = { x: TOW.x - 9, y: TOW.y - 42 };
export const TOW_WHEEL = { x: TOW.x + WHEEL.x, y: TOW.y + WHEEL.y };

/** Hitched to the hatchback, from the side. Call it right before `paintCar()`, in the same place: on the same ground, with the car around x = 0. */
export function paintTowed(g: Ctx, p: Palette, how: Towed) {
  g.save();
  g.translate(TOW.x, TOW.y);
  paintStill(g, p, how);
  g.restore();
}
/** Its wheel by itself, to turn over the painted one. 20 across. */
export const paintTowedWheel = (g: Ctx, p: Palette) => (g.translate(10, 10), paintWheel(g, p));

/** From behind, standing on y = 0, about 62 wide and 68 tall: low enough to see everybody's heads over it. */
export function paintTowedBehind(g: Ctx, p: Palette, { fire, full }: Towed) {
  oval(g, p.shade, 0, 0, 34, 6);
  line(g, INK, 4, () => { g.moveTo(-26, -9); g.lineTo(26, -9); });
  for (const s of [-1, 1]) {
    box(g, INK, s * 27 - 3.6, -20, 7.2, 21, 3.6);
    box(g, p.metal, s * 27 - 1, -17, 2, 15, 1);
  }
  box(g, INK, -23, -18, 46, 9, 2);
  box(g, p.teal, -21, -16, 42, 5, 1);
  for (const s of [-1, 1]) dot(g, p.red, s * 17, -13.5, 2.2);
  // The jar, past the kettle
  box(g, INK, 10, -31, 12, 13.5, 2.5);
  box(g, GLASS, 11.8, -29.4, 8.4, 10.4, 1.5);
  if (full) box(g, FUEL, 11.8, -19 - 10.4 * full, 8.4, 10.4 * full, 1.2);
  // The fire box, with its door to the back
  box(g, INK, -19, -31, 27, 14, 2);
  box(g, p.rock2, -17, -29, 23, 11, 1);
  box(g, INK, -13, -28, 15, 10, 2);
  if (fire) {
    poly(g, '#d9573f', -12, -19, -11, -24, -8.5, -22, -6, -27, -3.5, -23, -1, -25, 0, -19);
    poly(g, '#ffcf73', -9.5, -19, -8, -22, -6, -24.5, -4, -21.5, -3, -19);
  }
  g.save();
  g.translate(-4, -45);
  g.scale(0.66, 0.62);
  paintKettle(g, p);
  g.restore();
}

/** One puff, `r` across to start with. It drifts by `dx` and `dy` while it fades. */
export function puff(scene: Phaser.Scene, x: number, y: number, r: number, dx: number, dy: number) {
  const o = scene.add.circle(x, y, r, 0xfff6dc).setAlpha(0.7);
  scene.tweens.add({ targets: o, x: x + dx, y: y + dy, scale: 2.2, alpha: 0, duration: 1500, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
  return o;
}

/** A jar of fuel, about 60 across. */
export function paintFuel(g: Ctx) {
  g.save();
  g.rotate(-0.08);
  box(g, INK, -18, -22, 36, 52, 9);
  box(g, GLASS, -15.4, -19.4, 30.8, 46.8, 7);
  box(g, FUEL, -15.4, -9, 30.8, 36.4, 7);
  box(g, '#ffe3a0', -11, -5, 5, 20, 2.5);
  box(g, INK, -17, -32, 34, 12, 3);
  box(g, COPPER, -14.6, -29.6, 29.2, 7.2, 1.6);
  // Her label: it isn't soup
  box(g, CREAM, -5, 3, 18, 15, 1);
  shape(g, '#c4643c', () => { g.moveTo(-1.5, 10); g.lineTo(9.5, 10); g.quadraticCurveTo(8.5, 16, 4, 16); g.quadraticCurveTo(-0.5, 16, -1.5, 10); });
  line(g, '#d9573f', 2.6, () => { g.moveTo(-3, 5); g.lineTo(11, 16.5); });
  g.restore();
}
