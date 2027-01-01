// The SUV: white and boxy, with 5 seats. From the side, as `paintCar()` in src/towns/aberdeen-art.ts is, and from behind, as in src/rides/road-art.ts. Also the hatchback it's built from, once that stays behind in the barn.
// `paintYourCar()` is what anything that draws the trip's car should call: it picks the right one.
import { box, dot, line, oval, paintHero, paintMoose, poly, shape, type Ctx, type Palette } from './art.ts';
import { cuminHead } from './cumin-art.ts';
import { helmetOn, type Fitting } from './rules/bike.ts';
import type { Trip } from './rules/trip.ts';
import { paintCar, paintLoad, paintMattress, paintStovepipe } from './towns/aberdeen-art.ts';
import { paintSidecar, paintWren } from './wren-art.ts';

// Matt's photos (2027-01-01): a dark roof that seems to float, a slanted white pillar behind the doors, black around the wheels and along the bottom, and one thin light from side to side. No badge.
const [WHITE, SHADE, DARK, CLAD, GLASS] = ['#fbf8f1', '#d8d1d6', '#2b2636', '#47404f', '#b7cfd0'];
/** A wheel's spokes, five pairs of them. They turn on the road (src/rides/car.ts). */
export function paintSpokes(g: Ctx, x: number, y: number, r = 6.6) {
  line(g, '#b9b4bd', 1.3, () => {
    for (let i = 0; i < 5; i++)
      for (const s of [-0.24, 0.24]) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        g.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2);
        g.lineTo(x + Math.cos(a + s) * r, y + Math.sin(a + s) * r);
      }
  });
  dot(g, '#b9b4bd', x, y, 1.6);
}
const UP = 5; // how much higher its roof is than the hatchback's

/** The same size on the road, wheels in the same places, on y = 0 and facing right, so what's hitched to one fits the other. `fitted`: everything that was on the hatchback, and `solar` for the panel on the sidecar. `inside` paints who's in it, behind the doors: its windows go from -57 to -37 up, the front one from -2 to 25 across. With the sidecar it's 95 tall, and 119 with Wren up there (`riding`). `lit`: its headlights are on. */
export function paintSuv(g: Ctx, p: Palette, fitted: readonly Fitting[] = [], inside?: () => void, riding = false, lit = true) {
  const has = (id: Fitting) => fitted.includes(id);
  const higher = (by: number, paint: () => void) => {
    g.save();
    g.translate(0, -by);
    paint();
    g.restore();
  };
  oval(g, p.shade, 0, 0, 54, 6);
  if (has('sidecar')) higher(UP, () => paintSidecar(g, p, riding, has('solar')));
  if (has('heater')) higher(UP, () => paintStovepipe(g, p));
  if (has('rack')) higher(UP + 1, () => paintLoad(g, p));
  // The roof and what's around the windows, dark, and the white body under it, with a long flat hood
  shape(g, DARK, () => { g.moveTo(-52, -35); g.lineTo(-48, -58); g.quadraticCurveTo(-47, -62, -42, -62); g.lineTo(10, -62); g.quadraticCurveTo(15, -62, 18, -58); g.lineTo(33, -35); g.closePath(); });
  shape(g, WHITE, () => { g.moveTo(-51, -12); g.lineTo(-53, -30); g.lineTo(-52, -37); g.lineTo(30, -37); g.lineTo(46, -36); g.quadraticCurveTo(52, -35, 52, -30); g.lineTo(52, -12); g.closePath(); });
  poly(g, WHITE, -27.5, -58.5, -22.5, -58.5, -22.5, -36, -31, -36);
  box(g, SHADE, -52, -22, 104, 7);
  // Three windows: the back, the back seats, and the front
  const panes = [[-48, -38, -45, -57, -29, -57, -32, -38], [-21, -38, -21, -57, -4.5, -57, -4.5, -38], [-1.5, -38, -1.5, -57, 12, -57, 25, -38]];
  for (const pane of panes) poly(g, GLASS, ...pane);
  g.save();
  g.beginPath();
  for (const [ax, ay, bx, by, cx, cy, dx, dy] of panes) { g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.lineTo(dx, dy); g.closePath(); }
  g.clip();
  if (has('seat')) {
    // All of the mattress fits in
    paintMattress(g, -47, -44, 23, 9);
    box(g, p.teal, -34, -49, 9, 6, 2.5);
  }
  if (has('heater')) poly(g, 'rgba(255,150,60,.5)', ...panes[0]); // the glow of it
  for (const x of [-20, 1]) box(g, p.teal, x, -48, 8, 14, 3); // seats
  inside?.();
  g.restore();
  // Doors, with handles that lie flat
  line(g, SHADE, 1.3, () => { for (const x of [-25, -3, 28]) { g.moveTo(x, -35); g.lineTo(x, -16); } });
  for (const x of [-20, 2]) box(g, SHADE, x, -33, 8, 2.2, 1.1);
  box(g, DARK, 23, -40, 4, 3, 1);
  box(g, WHITE, 24, -44, 5, 6, 2); // the mirror
  // Black along the bottom, both bumpers and around the wheels
  box(g, CLAD, -22, -16, 46, 8, 1);
  box(g, CLAD, -55, -19, 14, 11, 3);
  box(g, CLAD, 42, -19, 13, 11, 3);
  box(g, p.red, -54, -34, 9, 3.4, 1.2);
  // Its lights: a thin bar around the nose, and an upright one at the front
  const light = lit ? '#fff3c0' : '#cfd3da';
  box(g, light, 41, -32.5, 8, 2.4, 1);
  box(g, DARK, 47.5, -35, 6, 13, 3);
  box(g, light, 48.8, -33.6, 3.4, 10.2, 1.7);
  if (lit) poly(g, 'rgba(255,224,138,.35)', 53, -32, 70, -40, 70, -16, 53, -25);
  for (const x of [-30, 31]) {
    shape(g, CLAD, () => { g.arc(x, -11, 15, Math.PI, 0); g.lineTo(x + 15, -8); g.lineTo(x - 15, -8); });
    box(g, p.gold, x + 12, -19, 2.6, 2, 0.8);
    dot(g, p.ink, x, -9.5, 11);
    dot(g, '#5d5566', x, -9.5, 7.4);
    dot(g, DARK, x, -9.5, 6.6);
    shape(g, '#f0b429', () => { g.arc(x, -9.5, 5.6, -0.9, 0.5); g.arc(x, -9.5, 3, 0.5, -0.9, true); }); // what stops it, in yellow
    paintSpokes(g, x, -9.5);
  }
}

/** The car a trip has now, finished and with all that's been added to it, in the same place whichever it is. */
export function paintYourCar(g: Ctx, p: Palette, trip: Trip, inside?: () => void, riding = false) {
  if (trip.suv) paintSuv(g, p, trip.fitted, inside, riding);
  else paintCar(g, p, trip.car, trip.fitted, inside, riding);
}

/** From behind, 108 wide and 94 tall. `inside` paints who's in the back window, around (0, -62). */
export function paintSuvTail(g: Ctx, p: Palette, dark: string, inside: () => void) {
  oval(g, p.shade, 0, 0, 60, 8);
  for (const s of [-1, 1]) box(g, p.ink, s * 41 - 10, -18, 20, 19, 4);
  shape(g, DARK, () => { g.moveTo(-51, -46); g.lineTo(-45, -88); g.quadraticCurveTo(-43, -95, -36, -95); g.lineTo(36, -95); g.quadraticCurveTo(43, -95, 45, -88); g.lineTo(51, -46); g.closePath(); });
  g.save();
  g.beginPath();
  g.moveTo(-43, -52); g.lineTo(-38, -87); g.lineTo(38, -87); g.lineTo(43, -52); g.closePath();
  g.fillStyle = dark;
  g.fill();
  g.clip();
  inside();
  g.restore();
  box(g, WHITE, -53, -51, 106, 36, 5);
  box(g, DARK, -53, -46, 106, 6.5, 2);
  box(g, p.red, -52, -45, 104, 4.4, 2); // one light, from side to side
  box(g, SHADE, -53, -29, 106, 5);
  box(g, CLAD, -54, -25, 108, 17, 5);
  box(g, '#f2e9d8', -9, -21, 18, 8, 1.5);
}

/** What's left of the hatchback: on blocks, where the new one stood, tucked in under its sheet, with a note of its own. Around the middle of both those tiles. */
export function paintShell(g: Ctx, p: Palette, night: boolean) {
  const [cloth, fold, bright] = night ? ['#9391b4', '#7a789c', '#adabc9'] : ['#efe0be', '#d3bd97', '#fff6dc'];
  g.save();
  g.translate(0, 18);
  g.scale(0.96, 0.96);
  paintCar(g, p, 0);
  // Tucked in, up to the front seats
  shape(g, cloth, () => {
    g.moveTo(-54, -3); g.lineTo(-51, -32); g.lineTo(-39, -56); g.quadraticCurveTo(-36, -59, -30, -59); g.lineTo(-4, -59); g.quadraticCurveTo(0, -34, 3, -4);
    for (let x = 3; x > -50; x -= 14) g.quadraticCurveTo(x - 7, -9, x - 14, -3);
  });
  poly(g, bright, -37, -57, -30, -59, -4, -59, -2.5, -52, -41, -50);
  line(g, fold, 2, () => { for (const [a, b, c, e] of [[-44, -34, -46, -8], [-28, -48, -30, -8], [-13, -48, -12, -8]]) { g.moveTo(a, b); g.quadraticCurveTo(a + 3, (b + e) / 2, c, e); } });
  line(g, bright, 3.4, () => { g.moveTo(-4, -58); g.quadraticCurveTo(0, -34, 3, -5); }); // folded over, neatly
  // The note
  g.translate(-20, -28);
  g.rotate(-0.07);
  box(g, '#ffe08a', -7, -7, 14, 14, 1);
  line(g, '#8d5a3c', 1, () => { for (const y of [-2, 0.8, 3.6]) { g.moveTo(-4, y); g.lineTo(y > 3 ? 1 : 4, y); } });
  dot(g, p.red, 0, -6, 1.6);
  g.restore();
}

/** Everybody in it, for `inside`: Wren at the wheel, Moose next to her, you in the back, and Cumin on his bed. */
export function paintEverybody(g: Ctx, trip: Trip, night: boolean) {
  const at = (x: number, y: number, size: number, paint: () => void) => {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    paint();
    g.restore();
  };
  at(-36, -45, 0.62, () => cuminHead(g, night ? 'scared' : 'happy', helmetOn(trip)));
  at(-13, -36, 0.74, () => paintHero(g, trip.look));
  at(4, -36, 0.68, () => paintWren(g, false));
  at(15, -36, 0.5, () => paintMoose(g)); // on the near side, or nobody would see him
}
