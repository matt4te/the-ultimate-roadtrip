// Cumin the dog: 100 lb, mostly ridgeback with a bit of lab. Tan, with a dark muzzle, soft ears, the ridge down his back,
// and a loop of dock rope with a float on it for a collar. Each is painted in units where a tile is 50 wide, his feet on y = 18.
import { box, dot, line, mooseHead, oval, poly, shape, type Ctx } from './art.ts';
import { paintSeaLion } from './towns/astoria-art.ts';

const COAT = { tan: '#d9954f', light: '#efbf7f', deep: '#b06f38', ridge: '#7a4526', mask: '#4a3033', ear: '#a5622f', white: '#fff3dc', tongue: '#e5766e', float: '#e8603c', rope: '#f3e0b4', ink: '#2f2635' };
export type Mood = 'happy' | 'scared' | 'asleep' | 'loud';

/** The bike helmet Wren made him, over the top of a head around (0, 0). From the front, or from the side (`side`), facing right. */
function paintHelmet(g: Ctx, side = false) {
  const [shell, dark, stripe, strap] = ['#3f8a86', '#2f6b69', '#ffc93c', '#2f2635'];
  if (side) {
    line(g, strap, 1.5, () => { g.moveTo(-3, -4); g.quadraticCurveTo(-1, 6, 4, 8); });
    shape(g, shell, () => { g.moveTo(-10, -4); g.bezierCurveTo(-12, -16, 7, -19, 11, -5); g.quadraticCurveTo(1, -7, -10, -4); });
    line(g, stripe, 2, () => { g.moveTo(-8.6, -8); g.quadraticCurveTo(0, -14.5, 8.8, -9); });
    for (const x of [-4, 2]) oval(g, dark, x, -8, 2, 1.1, -0.1);
    return;
  }
  for (const s of [-1, 1]) line(g, strap, 1.5, () => { g.moveTo(s * 9.5, -6); g.quadraticCurveTo(s * 10.5, 5, s * 6, 10); });
  shape(g, shell, () => { g.moveTo(-12, -7); g.bezierCurveTo(-12, -23, 12, -23, 12, -7); g.quadraticCurveTo(0, -11.5, -12, -7); });
  shape(g, stripe, () => { g.moveTo(-2.2, -9.3); g.lineTo(-1.6, -18.8); g.lineTo(1.6, -18.8); g.lineTo(2.2, -9.3); });
  for (const s of [-1, 1]) oval(g, dark, s * 6, -13, 1.6, 3.2, s * 0.35);
}

/** His head from the front, around (0, 0), about 30 across. `helmet`: he wears it, here and below, once he has it (helmetOn() in src/rules/bike.ts). */
export function cuminHead(g: Ctx, mood: Mood = 'happy', helmet = false) {
  const { tan, light, deep, mask, ear, white, tongue, ink, ridge } = COAT;
  const low = mood === 'scared' ? 3 : 0; // his ears go back
  oval(g, tan, 0, -1, 12.5, 12);
  poly(g, ridge, -2.6, -12.4, 0.6, -15, 2.6, -12.4, 1.2, -7, -1.2, -7); // where the ridge starts
  for (const s of [-1, 1])
    shape(g, ear, () => {
      g.moveTo(s * 7, -11.5 + low);
      g.quadraticCurveTo(s * 17, -14 + low * 2, s * 18, -2 + low);
      g.quadraticCurveTo(s * 18.5, 6, s * 14, 6.5);
      g.quadraticCurveTo(s * 11, 2, s * 10.5, -5);
    });
  if (mood === 'loud') oval(g, ink, 0, 10.5, 5.4, 5.4), oval(g, tongue, 0, 12.8, 3.6, 2.6);
  else if (mood === 'happy') box(g, tongue, -0.4, 9, 5.8, 9, 2.9);
  oval(g, light, 0, 4.6, 9.4, 6.4);
  oval(g, mask, 0, 5, 7.4, 5.4); // the dark muzzle
  oval(g, ink, 0, 1.8, 3.6, 2.5);
  oval(g, 'rgba(255,255,255,.45)', -1, 1.1, 1.1, 0.6);
  if (mood !== 'loud') line(g, ink, 1, () => { g.moveTo(0, 4); g.lineTo(0, 6.6); g.moveTo(-4, 7.6); g.quadraticCurveTo(-1.6, 9.2, 0, 6.6); g.quadraticCurveTo(1.6, 9.2, 4, 7.6); });
  for (const s of [-1, 1]) {
    if (mood === 'asleep') line(g, ink, 1.6, () => g.arc(s * 5.8, -4.6, 2.5, 0.25, Math.PI - 0.25));
    else {
      const big = mood === 'scared' ? 1.25 : 1;
      oval(g, white, s * 5.8, -4.4, 3 * big, 3.2 * big);
      dot(g, ink, s * (mood === 'scared' ? 5 : 5.4), -4 - (mood === 'scared' ? 0.6 : 0), mood === 'scared' ? 1.3 : 1.9);
    }
    // Brows: he worries easily
    line(g, deep, 1.7, () => { g.moveTo(s * 3.4, mood === 'scared' ? -11 : -9.4); g.lineTo(s * 8.2, mood === 'scared' ? -8.2 : -9.8); });
  }
  if (helmet) paintHelmet(g);
}

/** Sitting up straight, as the sea lions do. */
export function paintCumin(g: Ctx, mood: Mood = 'happy', helmet = false) {
  const { tan, light, deep, white, float, rope } = COAT;
  oval(g, 'rgba(40,25,50,.28)', 1, 18, 23, 5);
  line(g, tan, 5.5, () => { g.moveTo(13, 13); g.quadraticCurveTo(26, 14, 25, 1); });
  for (const s of [-1, 1]) oval(g, deep, s * 13, 11, 7.5, 8); // haunches
  poly(g, tan, -9, -10, 9, -10, 14.5, 6, 11, 17, -11, 17, -14.5, 6);
  oval(g, tan, 0, 4, 14, 12);
  oval(g, light, 0, 6, 7.6, 9);
  poly(g, white, -3, 0, 3, 0, 0, 8);
  for (const s of [-1, 1]) {
    box(g, tan, s * 7 - 3.7, 3, 7.4, 14, 3.5);
    oval(g, light, s * 7.6, 17, 5.4, 3);
  }
  line(g, rope, 3.4, () => { g.moveTo(-9.5, -5); g.quadraticCurveTo(0, 3, 9.5, -5); });
  oval(g, float, 0, 2, 4, 3.4);
  g.save();
  g.translate(0, -17);
  cuminHead(g, mood, helmet);
  g.restore();
}

/** From the side, facing right: running, or flat out like a sea lion. */
export function paintCuminSide(g: Ctx, how: 'run' | 'flat', helmet = false) {
  const { tan, light, deep, ridge, mask, ear, white, ink, float, rope, tongue } = COAT;
  const flat = how === 'flat';
  oval(g, 'rgba(40,25,50,.28)', 0, 18, 28, 4.5);
  g.save();
  g.translate(0, flat ? 9 : 0);
  if (flat) line(g, tan, 5, () => { g.moveTo(-19, 4); g.quadraticCurveTo(-30, 8, -33, 3); });
  else line(g, tan, 5, () => { g.moveTo(-18, -4); g.quadraticCurveTo(-29, -10, -28, -19); });
  if (flat) { oval(g, deep, -13, 5, 9, 4.6); box(g, light, 9, 5, 19, 5, 2.5); }
  else {
    line(g, deep, 5.5, () => { g.moveTo(-13, 4); g.lineTo(-23, 15); g.moveTo(12, 4); g.lineTo(22, 13); });
    line(g, tan, 5.5, () => { g.moveTo(-14, 3); g.lineTo(-9, 16); g.moveTo(11, 3); g.lineTo(9, 16); });
  }
  shape(g, tan, () => {
    g.moveTo(-21, -1); g.quadraticCurveTo(-20, -9, -8, -8); g.quadraticCurveTo(4, -8, 12, -13);
    g.quadraticCurveTo(22, -10, 18, 3); g.quadraticCurveTo(6, 9, -4, 6); g.quadraticCurveTo(-20, 9, -21, -1);
  });
  oval(g, light, 3, 4, 10, 2.8);
  // The ridge: fur that grows the wrong way, standing up all along his back
  shape(g, ridge, () => {
    g.moveTo(-18, -5.5);
    g.quadraticCurveTo(-15, -10.5, -7, -10.4);
    for (const [x, y] of [[-3, -10.6], [1, -11.6], [5, -13.4], [9, -15.6]]) { g.lineTo(x - 2.4, y - 1.6); g.lineTo(x, y + 0.8); }
    g.lineTo(11, -12.4);
    g.quadraticCurveTo(2, -6, -18, -5.5);
  });
  line(g, rope, 3.2, () => { g.moveTo(11, -12); g.quadraticCurveTo(16, -4, 20, -4); });
  oval(g, float, 17, -2, 3.8, 3.4);
  // Head
  g.translate(20, flat ? -11 : -15);
  oval(g, tan, 0, 0, 9.5, 9);
  if (!flat) box(g, tongue, 6, 5, 5, 8.5, 2.5);
  oval(g, mask, 9, 3, 7.5, 4.6);
  oval(g, ink, 15, 0.6, 2.6, 2.2);
  if (flat) line(g, ink, 1.6, () => g.arc(4, -2.6, 2.3, 0.25, Math.PI - 0.25));
  else { oval(g, white, 4, -2.8, 2.8, 3.1); dot(g, ink, 4.8, -2.6, 1.8); }
  shape(g, ear, () => {
    if (flat) { g.moveTo(-1, -7); g.quadraticCurveTo(-10, -7, -9, 5); g.quadraticCurveTo(-3, 7, -1, -2); }
    else { g.moveTo(0, -7); g.quadraticCurveTo(-9, -13, -15, -5); g.quadraticCurveTo(-9, 1, -2, -2); }
  });
  if (helmet) paintHelmet(g, true);
  g.restore();
}

/** Behind his crates, in the dark: two boxes on a float, and as much of him as shows over them. */
export function paintWedged(g: Ctx, there: boolean, mood: Mood = 'scared') {
  box(g, '#5a4055', -23, 12, 46, 9, 2);
  if (there) {
    g.save();
    g.translate(0, -8);
    cuminHead(g, mood);
    g.restore();
  }
  for (const [x, y, w, h, c] of [[-23, -1, 22, 18, '#b5814f'], [0, 1, 23, 16, '#a47044']] as const) {
    box(g, c, x, y, w, h, 1.5);
    line(g, '#7a5236', 1.8, () => { g.moveTo(x + 2, y + 5.5); g.lineTo(x + w - 2, y + 5.5); g.moveTo(x + 2, y + 11.5); g.lineTo(x + w - 2, y + 11.5); });
  }
}

/** The mooring post Moose goes up, standing in the water. Its top is at y = -30. */
export function paintPost(g: Ctx) {
  oval(g, 'rgba(255,255,255,.35)', 0, 17, 13, 4);
  box(g, '#7a5236', -7, -27, 14, 44, 3);
  box(g, '#946747', -7, -27, 5, 44, 3);
  oval(g, '#b98a62', 0, -27, 7, 3);
  for (const y of [-12, -8.5]) box(g, '#f3e0b4', -8, y, 16, 2.6, 1.3);
}

/** The sign over him in the tug of war: whom he's after. `null`: nobody, just now. */
export function paintAfter(g: Ctx, who: 'moose' | 'lion' | null) {
  const back = who === 'moose' ? '#fff3d2' : who === 'lion' ? '#ffc93c' : '#cfc6cf';
  poly(g, '#2f2635', -7, 13, 7, 13, 0, 24);
  dot(g, '#2f2635', 0, 0, 18);
  poly(g, back, -5, 12, 5, 12, 0, 20);
  dot(g, back, 0, 0, 15.5);
  g.save();
  if (who === 'moose') {
    g.translate(0, 4);
    g.scale(0.78, 0.78);
    mooseHead(g, false);
  } else if (who === 'lion') paintSeaLion(g, false, -1.5, 7, 0.68, 1, true);
  else for (const x of [-6, 0, 6]) dot(g, '#2f2635', x, 0, 2.2);
  g.restore();
}
