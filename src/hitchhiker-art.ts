// The hitchhiker, and what the world looks like the second time you meet him. In the style of src/art.ts.
import { box, dot, line, oval, poly, shape, type Ctx } from './art.ts';
import { SIGN } from './talks/hitchhiker.ts';

const [INK, SKIN, JEANS] = ['#2f2635', '#d99a6c', '#4d7192'];
/** The colors of everything about him. */
export const DYE = ['#d9573f', '#efb83f', '#fff1c9', '#3f8a86', '#7d5a86', '#e58f8a'];

/** About 82 tall with his arms up, standing on (0, 0), or sitting in his folding chair with his cooler beside him. He's very happy. Without `there`, he has no shadow, because he isn't. */
export function paintHitchhiker(g: Ctx, sits: boolean, there = true) {
  if (there) oval(g, 'rgba(40,25,50,.28)', sits ? 7 : 0, 0, sits ? 38 : 16, 4.5);
  if (sits) {
    // The cooler
    box(g, '#3f8a86', 20, -17, 24, 17, 2);
    box(g, '#fff1c9', 19, -21, 26, 6, 2);
    line(g, INK, 1.6, () => { g.moveTo(26, -21); g.lineTo(26, -26); g.lineTo(38, -26); g.lineTo(38, -21); });
    line(g, '#8d97a5', 2.4, () => { g.moveTo(-15, 0); g.lineTo(11, -19); g.moveTo(13, 0); g.lineTo(-13, -19); g.moveTo(-14, -18); g.lineTo(-17, -43); });
    box(g, '#d9573f', -19, -43, 7, 25, 2);
    box(g, '#d9573f', -15, -20, 27, 5, 2);
  }
  const hip = sits ? -19 : -24;
  if (sits) {
    line(g, JEANS, 7.5, () => { g.moveTo(-5, hip); g.lineTo(9, hip); g.lineTo(11, -5); });
    line(g, '#3f6382', 7.5, () => { g.moveTo(-3, hip + 1); g.lineTo(5, hip + 1); g.lineTo(3, -5); });
    for (const x of [6, 14]) box(g, '#8a5a3c', x - 5, -5, 11, 5, 2);
  } else for (const x of [-9, 2]) box(g, JEANS, x, hip - 2, 7.5, 23, 2), box(g, '#8a5a3c', x - 1, -5, 10.5, 5, 2);
  // Arms up, for whatever he's holding
  const top = hip - 23;
  for (const s of [-1, 1]) {
    line(g, SKIN, 5, () => { g.moveTo(s * 11, top + 6); g.lineTo(s * 21, top - 8); g.lineTo(s * 18, top - 30); });
    dot(g, SKIN, s * 18, top - 31, 3.6);
  }
  // The shirt: tie-dye, by the look of it his own work
  g.save();
  g.beginPath();
  g.roundRect(-11.5, top, 23, 26, 6);
  g.clip();
  for (const [i, r] of [30, 21, 16, 11.5, 7.5, 4].entries()) dot(g, DYE[i % DYE.length], 1, top + 13, r);
  g.restore();
  // The head, and all of that smile
  const y = top - 11;
  for (const s of [-1, 1]) shape(g, '#a8693f', () => { g.moveTo(s * 5, y - 8); g.quadraticCurveTo(s * 17, y, s * 11, y + 15); g.lineTo(s * 6, y + 8); });
  dot(g, SKIN, 0, y, 11);
  shape(g, '#fff6dc', () => { g.arc(0.5, y + 1.5, 7, 0.1, Math.PI - 0.1); g.closePath(); });
  line(g, INK, 1.3, () => { g.arc(0.5, y + 1.5, 7, 0.1, Math.PI - 0.1); g.closePath(); });
  for (const s of [-1, 1]) { dot(g, INK, s * 4.6, y - 3, 3.7); dot(g, s < 0 ? '#efb83f' : '#e58f8a', s * 4.6, y - 3, 2.5); }
  line(g, INK, 1.2, () => { g.moveTo(-1, y - 3); g.lineTo(1, y - 3); });
  oval(g, '#efb83f', 0, y - 8, 15, 3.8);
  box(g, '#efb83f', -8.5, y - 18, 17, 10, 4);
  box(g, '#d9573f', -8.5, y - 11, 17, 2.6);
}

/** His sign, with its middle on (0, 0): 100 wide and 62 tall. */
export function paintSign(g: Ctx) {
  g.save();
  g.rotate(-0.03);
  poly(g, 'rgba(40,25,50,.3)', -47, -28, 53, -27, 52, 35, -48, 34);
  poly(g, '#d9ad72', -50, -31, 50, -30, 49, 31, -51, 30);
  line(g, 'rgba(120,75,40,.35)', 0.8, () => { g.moveTo(-50, 0); g.lineTo(49, 0.6); });
  g.font = '800 11.6px Jost, Futura, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = INK;
  for (const [i, words] of SIGN.entries()) g.fillText(words, 0, -21 + i * 14.2);
  g.restore();
}

/** What the sky turns into, around (0, 0), out to `r`: ring after wavy ring. It's made to turn slowly, never to flash. */
export function paintSwirl(g: Ctx, r: number) {
  const rings = 17;
  for (let i = rings; i > 0; i--)
    shape(g, DYE[i % DYE.length], () => {
      for (let a = 0; a <= 180; a++) {
        const t = (a / 180) * Math.PI * 2;
        const out = (r * i) / rings * (1 + 0.075 * Math.sin(t * 9 + i * 0.55));
        g.lineTo(Math.cos(t) * out, Math.sin(t) * out);
      }
      g.closePath();
    });
}

/** The bus, if there is one. 120 wide, standing on (0, 0), and see-through at the back, where it isn't sure. */
export function paintBus(g: Ctx) {
  g.save();
  g.beginPath();
  g.roundRect(-60, -52, 120, 46, 12);
  g.clip();
  for (let i = 0; i < 9; i++) shape(g, DYE[i % DYE.length], () => {
    const y = -56 + i * 6.6;
    g.moveTo(-62, y);
    for (let x = -62; x <= 62; x += 4) g.lineTo(x, y + Math.sin(x * 0.11) * 4);
    g.lineTo(62, 0);
    g.lineTo(-62, 0);
  });
  g.restore();
  for (let i = 0; i < 5; i++) box(g, '#fff6dc', -51 + i * 20, -45, 15, 14, 4);
  g.font = '800 11px Jost, Futura, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = INK;
  for (const [i, n] of ['2', '3', '2', '3', '2'].entries()) g.fillText(n, -43.5 + i * 20, -37.5);
  for (const x of [-34, 34]) { dot(g, INK, x, -7, 10); dot(g, '#efb83f', x, -7, 6); dot(g, '#d9573f', x, -7, 2.6); }
}
