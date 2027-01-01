// What comes down on the road to Boise: wooden boxes on parachutes, and the beavers in them. In the style of src/art.ts.
// In 1948 they really dropped beavers into Idaho's backcountry like this.
import { box, dot, line, oval, poly, shape, type Ctx } from '../art.ts';

const FUR = ['#8a5a3c', '#6d4430', '#b07a52'];
const WOOD = ['#c99258', '#a8713f', '#e0b276'];

/** The box, 62 wide and about 44 tall, standing on (0, 0). `open`: its front has come down. */
export function paintCrate(g: Ctx, open: boolean) {
  oval(g, 'rgba(40,25,48,.3)', 0, 1, 38, 6);
  if (open) {
    box(g, '#4b3340', -30, -43, 60, 43, 2); // the dark inside
    poly(g, WOOD[1], -30, 0, 30, 0, 36, 9, -36, 9);
    line(g, WOOD[0], 2, () => { for (const y of [3, 6]) { g.moveTo(-32, y); g.lineTo(32, y); } });
    box(g, '#e6c675', -25, -7, 50, 7, 2); // straw
    for (const x of [-31, 25]) box(g, WOOD[0], x, -44, 6, 44, 1);
    box(g, WOOD[2], -33, -48, 66, 7, 1.5);
    return;
  }
  box(g, WOOD[1], -31, -44, 62, 44, 2);
  for (let i = 0; i < 4; i++) box(g, WOOD[0], -29, -42 + i * 10.6, 58, 8.6, 1);
  for (const x of [-31, 24]) box(g, WOOD[2], x, -44, 7, 44, 1);
  for (const x of [-12, 0, 12]) dot(g, '#4b3340', x, -36, 2.4); // so he can breathe
  // A stamp, more or less straight
  g.save();
  g.translate(0, -15);
  g.rotate(-0.06);
  box(g, '#fff3d2', -19, -8, 38, 16, 1.5);
  g.font = '800 9px Jost, Futura, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#b8432f';
  g.fillText('BEAVER?', 0, 0.5);
  g.restore();
}

/** The same one on its way down: standing on (0, 0), with the parachute up to 150 over it. */
export function paintDrop(g: Ctx) {
  line(g, '#fff3d2', 1.6, () => { for (const x of [-52, -18, 18, 52]) { g.moveTo(x, -104); g.lineTo(Math.sign(x) * 24, -46); } });
  const top = (c: string, a: number, b: number) => shape(g, c, () => { g.moveTo(a, -102); g.quadraticCurveTo(a * 0.8, -152, 0, -154); g.quadraticCurveTo(b * 0.8, -152, b, -102); g.quadraticCurveTo((a + b) / 2, -112, a, -102); });
  top('#d9573f', -58, 58);
  top('#fff3d2', -36, 36);
  top('#d9573f', -13, 13);
  paintCrate(g, false);
}

/** A beaver on his way, upright, with his nose in the air. Walking right, about 50 tall, standing on (0, 0). `step`: which foot is ahead. */
export function paintBeaver(g: Ctx, step: 0 | 1) {
  oval(g, 'rgba(40,25,48,.3)', 0, 0, 17, 4);
  // The tail, held just off the ground
  g.save();
  g.translate(-12, -9);
  g.rotate(-0.32);
  oval(g, '#54384a', -10, 0, 13, 5);
  line(g, '#75556a', 1, () => { for (const x of [-18, -13, -8]) { g.moveTo(x, -3.5); g.lineTo(x + 5, 3.5); g.moveTo(x + 5, -3.5); g.lineTo(x, 3.5); } });
  g.restore();
  for (const [i, x] of [-5, 6].entries()) oval(g, '#54384a', x + (i === step ? 4 : -1), -2, 6.5, 2.8);
  oval(g, FUR[0], 0, -18, 13.5, 17);
  oval(g, FUR[2], 5, -16, 7.5, 12);
  line(g, FUR[1], 4.5, () => { g.moveTo(-1, -24); g.quadraticCurveTo(step ? -8 : 6, -18, step ? -6 : 8, -12); }); // an arm, swinging
  // Chin up
  g.save();
  g.translate(3, -38);
  g.rotate(-0.16);
  dot(g, FUR[1], -7, -8, 3.2);
  oval(g, FUR[0], 0, 0, 11.5, 10.5);
  oval(g, FUR[2], 8, 2.5, 6.5, 5);
  oval(g, '#2f2635', 13.5, 0, 2.6, 2);
  box(g, '#fff6dc', 9, 6.5, 4.2, 4.6, 0.8);
  line(g, '#2f2635', 1.5, () => { g.moveTo(1, -2.4); g.quadraticCurveTo(3, -0.6, 5, -2.4); }); // eyes shut: he knows the way
  g.restore();
}

/** The last one, from behind, sitting in what's left of his box. 62 wide, on (0, 0). He looks at the road. */
export function paintRider(g: Ctx) {
  oval(g, FUR[0], 0, -34, 15, 17);
  for (const s of [-1, 1]) dot(g, FUR[1], s * 9.5, -61, 3.6);
  oval(g, FUR[0], 0, -53, 12.5, 11);
  oval(g, FUR[1], 0, -50, 8, 6);
  box(g, WOOD[1], -31, -28, 62, 28, 2);
  for (let i = 0; i < 2; i++) box(g, WOOD[0], -29, -26 + i * 13, 58, 11, 1);
  for (const x of [-31, 24]) box(g, WOOD[2], x, -30, 7, 30, 1);
  // His tail, over the edge
  oval(g, '#54384a', 9, -16, 7, 13, 0.08);
  line(g, '#75556a', 1.1, () => { for (const y of [-25, -18, -11]) { g.moveTo(4, y); g.lineTo(14, y + 5); g.moveTo(14, y); g.lineTo(4, y + 5); } });
}
