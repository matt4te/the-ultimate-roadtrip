// The still: Bend's copper kettle, on a bike trailer behind the car. Also a jar of what it makes.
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
  // One bike wheel on this side
  dot(g, INK, -4, 12, 9.6);
  dot(g, p.metal, -4, 12, 7);
  dot(g, p.teal, -4, 12, 5.6);
  line(g, INK, 1, () => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4 + 0.3; g.moveTo(-4 - Math.cos(a) * 7, 12 - Math.sin(a) * 7); g.lineTo(-4 + Math.cos(a) * 7, 12 + Math.sin(a) * 7); } });
  dot(g, INK, -4, 12, 2);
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
