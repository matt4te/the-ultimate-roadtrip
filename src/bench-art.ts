// Wren's workbench and what comes off it. Pictures are painted around (0, 0), about 60 across, as the shop's goods are.
import { box, dot, GOODS, line, oval, poly, shape, type Ctx, type Palette } from './art.ts';
import type { Better } from './rules/bench.ts';
import { GADGETS, type Gadget } from './rules/gadgets.ts';

const TAU = Math.PI * 2;
const [INK, STEEL, CREAM, RED, TEAL, GOLD] = ['#2f2635', '#aeb6c2', '#fff6dc', '#d9573f', '#3f8a86', '#efb765'];
const TWINE = '#e2bd80';

/** The shine on crumpled foil: a color and three corners each. */
const FOLDS = [['#eef4f7', -26, -18, -8, -4, -24, 4], ['#a5b4c2', -8, -4, 4, -20, 14, -6], ['#f8fbfc', 14, -6, 27, -17, 25, 6], ['#b4c1cd', -24, 6, -6, 2, -12, 18], ['#eef4f7', -4, 4, 14, -2, 8, 18], ['#9fb0bf', 14, 2, 26, 9, 12, 18]] as const;

const scaled = (g: Ctx, k: number, paint: () => void) => {
  g.save();
  g.scale(k, k);
  paint();
  g.restore();
};
function gear(g: Ctx, x: number, y: number, r: number, c: string) {
  g.save();
  g.translate(x, y);
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8);
    box(g, c, -r * 0.24, -r * 1.35, r * 0.48, r * 0.6, 1);
  }
  dot(g, c, 0, 0, r);
  dot(g, INK, 0, 0, r * 0.4);
  g.restore();
}
/** A marble, with its twist of color. */
function marble(g: Ctx, x: number, y: number, r: number, c: string) {
  dot(g, INK, x, y, r + 1.6);
  dot(g, c, x, y, r);
  line(g, CREAM, r * 0.32, () => { g.moveTo(x - r * 0.6, y + r * 0.35); g.quadraticCurveTo(x, y - r * 0.5, x + r * 0.6, y + r * 0.2); });
  dot(g, '#ffffff', x - r * 0.35, y - r * 0.42, r * 0.22);
}

/** A few turns of it, tied in the middle. */
export function paintSkein(g: Ctx) {
  const end = () => { g.moveTo(4, 6); g.bezierCurveTo(8, 20, 24, 10, 25, 26); };
  line(g, INK, 6.4, end);
  line(g, TWINE, 3.4, end);
  g.save();
  g.rotate(-0.3);
  for (const [rx, ry] of [[27, 15], [22, 10.5], [17, 6.5]]) {
    line(g, INK, 6.6, () => g.ellipse(0, 0, rx, ry, 0, 0, TAU));
    line(g, TWINE, 3.8, () => g.ellipse(0, 0, rx, ry, 0, 0, TAU));
  }
  box(g, INK, -6, -18, 12, 36, 4);
  for (const y of [-14, -7, 0, 7]) line(g, '#f6dfab', 4.4, () => { g.moveTo(-3.6, y + 3.4); g.lineTo(3.6, y + 1); });
  g.restore();
}
/** Two cans with their lids gone, and what they're tied with. */
export function paintCans(g: Ctx) {
  const string = () => { g.moveTo(-15, -2); g.bezierCurveTo(-14, -36, 12, -34, 14, -8); g.moveTo(14, -12); g.bezierCurveTo(22, -34, 34, -26, 33, -12); };
  line(g, INK, 6, string);
  line(g, TWINE, 3.2, string);
  const can = (x: number, y: number, turn: number, c: string) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    box(g, INK, -13.4, -16, 26.8, 34, 4);
    box(g, STEEL, -11, -14, 22, 30, 2.5);
    box(g, c, -11, -7, 22, 15);
    box(g, CREAM, -6, -3, 12, 7, 2);
    oval(g, INK, 0, -14, 13, 5);
    oval(g, '#6b7280', 0, -14, 9.6, 3);
    line(g, TWINE, 3, () => { g.moveTo(0, -14); g.lineTo(0, -20); });
    g.restore();
  };
  can(-15, 9, -0.16, RED);
  can(14, 12, 0.3, TEAL);
}
/** A can with holes punched in it, and a fire, if it's `lit`. */
export function paintFireCan(g: Ctx, lit: boolean) {
  if (lit) {
    shape(g, INK, () => { g.moveTo(-17, -4); g.bezierCurveTo(-25, -22, -9, -24, -9, -37); g.bezierCurveTo(2, -32, 1, -25, 5, -21); g.bezierCurveTo(8, -24, 8, -28, 8, -31); g.bezierCurveTo(21, -22, 20, -12, 17, -4); g.closePath(); });
    shape(g, '#e8703a', () => { g.moveTo(-14, -4); g.bezierCurveTo(-20, -19, -7, -22, -6.4, -32); g.bezierCurveTo(0, -27, -1, -20, 5, -16); g.bezierCurveTo(9, -19, 10, -22, 10.4, -25); g.bezierCurveTo(18, -17, 16, -10, 14, -4); g.closePath(); });
    shape(g, '#ffd98a', () => { g.moveTo(-8, -3); g.bezierCurveTo(-10, -13, -2, -14, -2, -20); g.bezierCurveTo(6, -13, 9, -11, 8, -3); g.closePath(); });
  }
  box(g, INK, -19, -8, 38, 38, 5);
  box(g, '#8b93a1', -16.4, -5.4, 32.8, 33, 3);
  box(g, STEEL, -16.4, -5.4, 9, 33, 3);
  line(g, INK, 2, () => { g.moveTo(-16, 1.4); g.lineTo(16, 1.4); });
  for (const [x, y] of [[-9, 9], [0, 9], [9, 9], [-4.5, 17], [4.5, 17]]) dot(g, INK, x, y, 3.3), dot(g, lit ? '#ffb454' : '#4a3a4c', x, y, 2.1);
}
/** What's left of string and food. */
export function paintNecklace(g: Ctx) {
  const thread = () => { g.moveTo(-26, -22); g.bezierCurveTo(-30, 34, 30, 34, 26, -22); };
  line(g, INK, 6, thread);
  line(g, TWINE, 3.2, thread);
  // One bean, which he missed
  oval(g, INK, 2, 20, 9.4, 7, 0.3);
  oval(g, '#b5533c', 2, 20, 7, 4.8, 0.3);
  dot(g, '#ffffff', -0.6, 18, 1.4);
  for (const [x, y] of [[-17, 30], [20, 31], [30, 18]]) dot(g, '#c9895a', x, y, 1.8);
}

/** A bottle with fins and a paper nose, pointing up. `lit`: on its way. */
export function paintRocket(g: Ctx, lit = false) {
  if (lit) {
    poly(g, GOLD, -7, 24, 7, 24, 0, 46);
    poly(g, CREAM, -3.5, 24, 3.5, 24, 0, 35);
  } else line(g, INK, 2.4, () => { g.moveTo(0, 22); g.quadraticCurveTo(2, 32, 9, 30); });
  for (const s of [-1, 1]) {
    poly(g, INK, 9 * s, 2, 23 * s, 27, 9 * s, 22);
    poly(g, TEAL, 10 * s, 7, 19.5 * s, 23.6, 10 * s, 19.6);
  }
  box(g, INK, -12.5, -16, 25, 41, 6);
  box(g, '#8fcabd', -10, -13.6, 20, 36, 4);
  box(g, '#8f7cc4', -10, 3, 20, 19.4, 4); // the fuel
  box(g, CREAM, -10, -6, 20, 7);
  poly(g, INK, -15, -14, 0, -38, 15, -14);
  poly(g, RED, -11, -16.4, 0, -33.6, 11, -16.4);
  dot(g, '#ffffff', -5.5, -10, 2);
}
/** Wren's toy car: a can on four bottle caps, with a key in its back and a flag. Around (0, 0), about 60 long, driving right. `end`: seen from in front or behind, as on its way down or up the screen. */
export function paintToyCar(g: Ctx, end?: 'front' | 'back') {
  const cap = (x: number, y: number, r: number) => { dot(g, INK, x, y, r + 2); dot(g, GOLD, x, y, r); dot(g, INK, x, y, r * 0.3); };
  const flag = (x: number) => { line(g, INK, 2.4, () => { g.moveTo(x, -10); g.lineTo(x, -33); }); poly(g, RED, x, -34, x - 14, -28.5, x, -23); };
  if (end) {
    flag(9);
    for (const x of [-16, 11]) box(g, INK, x, 8, 7, 16, 3);
    box(g, INK, -16.5, -8, 33, 26, 8);
    box(g, '#5aa9dc', -14, -5.6, 28, 21, 6);
    box(g, INK, -10.5, -20, 21, 15, 5);
    box(g, CREAM, -8, -17.6, 16, 11, 3);
    if (end === 'front') for (const x of [-8, 8]) dot(g, '#ffe7a6', x, 5, 4);
    else {
      line(g, STEEL, 3.6, () => { g.moveTo(0, 5); g.lineTo(0, 9); g.ellipse(-4.5, 11, 4.5, 3, 0, 0, TAU); g.ellipse(4.5, 11, 4.5, 3, 0, Math.PI, Math.PI * 3); });
    }
    return;
  }
  flag(-12);
  line(g, INK, 4, () => { g.moveTo(-28, 3); g.lineTo(-34, 3); }); // the key
  for (const y of [-1.5, 7.5]) dot(g, INK, -36, y, 5.2), dot(g, STEEL, -36, y, 2.8);
  box(g, INK, -29, -8, 59, 23, 9);
  box(g, '#5aa9dc', -26.5, -5.6, 54, 18, 7);
  box(g, CREAM, -26.5, 2, 54, 4);
  box(g, INK, -14, -21, 28, 16, 6);
  box(g, CREAM, -11.5, -18.6, 23, 12, 4);
  line(g, INK, 2.4, () => { g.moveTo(0, -19); g.lineTo(0, -6); });
  dot(g, '#ffe7a6', 25, -1, 3.6);
  cap(-15, 15, 8);
  cap(16, 15, 8);
}

export const GADGET_ART: Record<Gadget, (g: Ctx, p: Palette) => void> = {
  /** Two bicycle bells, a can and a bent spoke. */
  alarm(g) {
    for (const s of [-1, 1]) {
      line(g, INK, 5, () => { g.moveTo(11 * s, 19); g.lineTo(18 * s, 29); });
      g.save();
      g.translate(15 * s, -20);
      g.rotate(0.6 * s);
      shape(g, INK, () => { g.arc(0, 0, 12, Math.PI, 0); g.closePath(); });
      shape(g, GOLD, () => { g.arc(0, -1, 9.6, Math.PI, 0); g.closePath(); });
      g.restore();
    }
    line(g, INK, 3, () => { g.moveTo(0, -20); g.lineTo(0, -31); });
    dot(g, INK, 0, -31, 4);
    dot(g, INK, 0, 3, 25);
    dot(g, RED, 0, 3, 22.5);
    dot(g, CREAM, 0, 3, 16.5);
    for (let i = 0; i < 12; i += 3) dot(g, INK, Math.cos((i * TAU) / 12) * 13, 3 + Math.sin((i * TAU) / 12) * 13, 1.6);
    line(g, INK, 3.2, () => { g.moveTo(0, -6); g.lineTo(0, 3); g.lineTo(7, 7); });
    dot(g, RED, 0, 3, 2.4);
  },
  marbles(g) {
    oval(g, 'rgba(47,38,53,.22)', 0, 20, 28, 7);
    marble(g, -15, 11, 9, TEAL);
    marble(g, 15, 12, 9, RED);
    marble(g, 0, -6, 10, GOLD);
    marble(g, 0, 17, 8, STEEL);
  },
  /** The same bottle, and mostly beans. */
  soup(g) {
    g.save();
    g.rotate(0.12);
    box(g, INK, -7, -33, 14, 20, 3);
    box(g, INK, -16, -18, 32, 50, 8);
    box(g, '#8fcabd', -4.6, -26, 9.2, 14, 1);
    box(g, '#c9a06a', -5, -31, 10, 7, 2);
    box(g, '#8fcabd', -13.6, -15.6, 27.2, 45, 6);
    box(g, '#c4643c', -13.6, -7, 27.2, 36.6, 6);
    for (const [x, y, a] of [[-8, -2, 0.4], [6, 0, -0.5], [-9, 25, -0.3], [7, 24, 0.5]]) oval(g, '#7d3428', x, y, 4, 2.6, a);
    box(g, CREAM, -13.6, 5, 27.2, 15, 1);
    shape(g, RED, () => { g.moveTo(0, 18); g.bezierCurveTo(-11, 11, -5, 4, 0, 9); g.bezierCurveTo(5, 4, 11, 11, 0, 18); });
    g.restore();
  },
  /** One spray nozzle, one bottle, and it can't wait. */
  foam(g) {
    g.save();
    g.rotate(0.12);
    box(g, INK, -16, -14, 32, 46, 8);
    box(g, INK, -8, -25, 16, 14, 3);
    box(g, '#c98a3a', -13.6, -11.6, 27.2, 41, 6);
    box(g, '#e8b45a', -13.6, 2, 27.2, 27.4, 6);
    box(g, STEEL, -5.6, -23, 11.2, 11, 2);
    line(g, INK, 6, () => { g.moveTo(0, -24); g.lineTo(-13, -27); });
    line(g, STEEL, 3, () => { g.moveTo(0, -24); g.lineTo(-13, -27); });
    for (const [x, y, r] of [[-6, 20, 2.4], [5, 12, 2], [2, 23, 1.6], [-4, 9, 1.4]]) dot(g, CREAM, x, y, r);
    g.restore();
    for (const [x, y, r] of [[-20, -24, 9], [-10, -31, 7], [-25, -12, 6]]) dot(g, INK, x, y, r + 2);
    for (const [x, y, r] of [[-20, -24, 9], [-10, -31, 7], [-25, -12, 6]]) dot(g, '#ffffff', x, y, r);
  },
  rocket(g) {
    g.save();
    g.rotate(0.35);
    paintRocket(g);
    g.restore();
  },
  toy: (g) => paintToyCar(g),
  bell: (g, p) => GOODS.bell(g, p),
  cans: (g) => paintCans(g),
  /** The same bottle, on the longest leash in the county. */
  yoyo(g) {
    const loop = () => { g.moveTo(8, -27); g.bezierCurveTo(26, -38, 36, -14, 22, -6); g.bezierCurveTo(8, 2, 12, 20, 26, 14); g.bezierCurveTo(36, 8, 30, 30, 14, 29); };
    line(g, INK, 6.4, loop);
    line(g, TWINE, 3.4, loop);
    g.save();
    g.translate(-9, 2);
    g.rotate(0.2);
    box(g, INK, -7, -33, 14, 20, 3);
    box(g, INK, -14, -18, 28, 46, 8);
    box(g, '#8fcabd', -4.6, -31, 9.2, 18, 2);
    box(g, '#8fcabd', -11.6, -15.6, 23.2, 41, 6);
    box(g, '#b9e0d6', -8, -10, 4.4, 28, 2);
    for (const y of [-28, -24.4, -20.8]) line(g, TWINE, 3, () => { g.moveTo(-6.4, y); g.lineTo(6.4, y - 1.4); });
    g.restore();
  },
  fire: (g) => paintFireCan(g, true),
  flash: (g, p) => GOODS.flash(g, p),
};

export const BETTER_ART: Record<Better, (g: Ctx, p: Palette) => void> = {
  /** Wrapped to the tip. Nothing sticks out of it any more. */
  bat(g, p) {
    g.save();
    g.rotate(0.7);
    shape(g, INK, () => { g.moveTo(-6, 31); g.lineTo(-6, 10); g.bezierCurveTo(-6, 0, -13, -10, -13, -25); g.bezierCurveTo(-13, -41, 13, -41, 13, -25); g.bezierCurveTo(13, -10, 6, 0, 6, 10); g.lineTo(6, 31); });
    g.beginPath();
    g.moveTo(-3.6, 30);
    g.lineTo(-3.6, 10);
    g.bezierCurveTo(-4, 0, -10.6, -10, -10.6, -25);
    g.bezierCurveTo(-10.6, -38, 10.6, -38, 10.6, -25);
    g.bezierCurveTo(10.6, -10, 4, 0, 3.6, 10);
    g.lineTo(3.6, 30);
    g.clip();
    box(g, TEAL, -14, -40, 28, 72);
    for (let y = -36, i = 0; y < 14; y += 8, i++) line(g, i % 2 ? '#2f6b69' : '#6fb3a4', 3, () => { g.moveTo(-14, y + 5); g.lineTo(14, y - 3); });
    box(g, p.cloth2, -6, 14, 12, 20);
    g.restore();
    line(g, TEAL, 4, () => { g.moveTo(9, 0); g.quadraticCurveTo(20, 4, 17, 14); g.quadraticCurveTo(15, 20, 21, 23); }); // the end of the tape
  },
  rod(g, p) {
    GOODS.rod(g, p);
    gear(g, -14, 12, 10, GOLD);
    gear(g, 3, 20, 7, STEEL);
  },
  /** Pulled shut, with a bow nobody else can tie. */
  bag(g, p) {
    GOODS.bag(g, p);
    const bow = () => { g.moveTo(0, -16); g.bezierCurveTo(-17, -29, -20, -7, 0, -16); g.bezierCurveTo(17, -29, 20, -7, 0, -16); g.moveTo(0, -16); g.quadraticCurveTo(-4, -2, -11, 3); g.moveTo(0, -16); g.quadraticCurveTo(5, -2, 10, 5); };
    line(g, INK, 6.4, () => { g.moveTo(-22, -16); g.lineTo(22, -16); });
    line(g, TWINE, 3.4, () => { g.moveTo(-21, -16); g.lineTo(21, -16); });
    line(g, INK, 6, bow);
    line(g, TWINE, 3.2, bow);
    dot(g, INK, 0, -16, 4.4);
    dot(g, '#f6dfab', 0, -16, 2.6);
  },
  /** With string through one corner, and a loop at the end to pull it by. */
  foil(g, p) {
    g.save();
    g.translate(-4, 3);
    g.scale(0.92, 0.92);
    GOODS.foil(g, p);
    g.restore();
    const leash = () => { g.moveTo(14, -14); g.bezierCurveTo(30, -26, 6, -36, 20, -38); g.bezierCurveTo(34, -38, 34, -24, 22, -27); };
    line(g, INK, 6.4, leash);
    line(g, TWINE, 3.4, leash);
    dot(g, INK, 14, -14, 4.6);
    dot(g, GOLD, 14, -14, 2.6);
  },
};

/** The foil blanket on the floor of a raid, seen from above, around (0, 0) and about 46 across. */
export function paintSpread(g: Ctx) {
  const edge = () => { g.moveTo(-22, -15); g.lineTo(-12, -18); g.lineTo(0, -16); g.lineTo(13, -18.5); g.lineTo(22, -15); g.lineTo(20.5, -4); g.lineTo(23, 7); g.lineTo(21, 17); g.lineTo(9, 15.5); g.lineTo(-4, 18); g.lineTo(-15, 15.5); g.lineTo(-23, 16.5); g.lineTo(-21, 4); g.closePath(); };
  line(g, INK, 4, edge);
  shape(g, '#cfd8e0', edge);
  for (const [c, ...at] of FOLDS) poly(g, c as string, ...(at as number[]).map((n) => n * 0.78));
  line(g, 'rgba(255,255,255,.9)', 1.5, () => { g.moveTo(-17, -11); g.lineTo(-7, -4); g.moveTo(6, -12); g.lineTo(13, -3); g.moveTo(-12, 10); g.lineTo(-2, 6); });
}

export function paintSandwich(g: Ctx) {
  g.save();
  g.rotate(-0.08);
  const slice = (y: number, c: string) => { box(g, INK, -29, y - 1.6, 58, 15.2, 7); box(g, '#b87a45', -27, y, 54, 12, 5.5); box(g, c, -27, y, 54, 7.5, 5); };
  slice(10, '#efcf96');
  shape(g, '#6d9a70', () => { g.moveTo(-31, 5); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-26 + i * 10.4, i % 2 ? 3 : 14, -20.6 + i * 10.4, 5); g.lineTo(31, 0); g.lineTo(-31, 0); });
  box(g, RED, -26, -3, 52, 5, 2);
  slice(-16, '#f6dcaa');
  g.restore();
  // Right through the middle, with a nut on it
  box(g, INK, -5, -32, 10, 60, 2);
  box(g, STEEL, -3, -30, 6, 56, 1);
  line(g, '#7f8896', 1.4, () => { for (const y of [22, 25]) { g.moveTo(-3, y); g.lineTo(3, y - 1.6); } });
  poly(g, INK, -11, -36, 11, -36, 13, -29, 11, -22, -11, -22, -13, -29);
  poly(g, STEEL, -9.4, -33.8, 9.4, -33.8, 10.8, -29, 9.4, -24.2, -9.4, -24.2, -10.8, -29);
}

/** What she's still working on: a drawing with a question on it. */
export function paintPlan(g: Ctx) {
  g.save();
  g.rotate(-0.1);
  box(g, INK, -26, -28, 52, 56, 3);
  box(g, '#4f7fa8', -24, -26, 48, 52, 2);
  line(g, 'rgba(255,246,220,.3)', 1.2, () => { for (let i = -16; i < 24; i += 10) { g.moveTo(i, -26); g.lineTo(i, 26); g.moveTo(-24, i); g.lineTo(24, i); } });
  line(g, CREAM, 6, () => { g.moveTo(-9, -8); g.bezierCurveTo(-9, -23, 13, -22, 10, -7); g.quadraticCurveTo(8, 0, 0, 3); g.lineTo(0, 7); });
  dot(g, CREAM, 0, 16, 3.8);
  g.restore();
}

/** The pouch on your belt, for the button on a raid. */
export function paintPouch(g: Ctx) {
  line(g, '#efb765', 5, () => { g.moveTo(-30, -17); g.lineTo(30, -17); });
  box(g, INK, -23, -21, 46, 46, 11);
  box(g, '#c98a4b', -20.5, -18.5, 41, 41, 9);
  shape(g, '#e0a862', () => { g.moveTo(-20.5, -10); g.quadraticCurveTo(-20.5, -18.5, -12, -18.5); g.lineTo(12, -18.5); g.quadraticCurveTo(20.5, -18.5, 20.5, -10); g.quadraticCurveTo(16, 6, 0, 7); g.quadraticCurveTo(-16, 6, -20.5, -10); });
  gear(g, 0, 4, 6.5, CREAM);
}

/** At camp: the table from the river, with whatever she has made you on top. Painted around the middle of its tile. */
export function paintWorkbench(g: Ctx, p: Palette, night: boolean, have: Record<Gadget, number>) {
  oval(g, p.shade, 2, 21, 26, 6);
  for (const x of [-21, 15]) box(g, p.trunk, x, -2, 6, 23, 1);
  line(g, p.trunk, 3, () => { g.moveTo(-18, 13); g.lineTo(18, 13); });
  box(g, p.trunk, -26, -10, 52, 11, 2);
  box(g, p.cloth2, -26, -10, 52, 5, 2);
  line(g, p.trunk, 1.1, () => { g.moveTo(-14, -7.5); g.lineTo(-3, -7.5); g.moveTo(5, -7); g.lineTo(18, -7); });
  oval(g, p.leaf2, -22, 1.5, 4, 2.4, 0.4); // some river, still on it
  // A vise at one end
  box(g, p.metal, 17, -16, 9, 7, 1);
  line(g, p.metal, 2, () => { g.moveTo(26, -13); g.lineTo(30, -13); g.moveTo(30, -16); g.lineTo(30, -10); });
  const put = (x: number, y: number, k: number, paint: () => void) => { g.save(); g.translate(x, y); scaled(g, k, paint); g.restore(); };
  if (have.alarm) put(-17, -20, 0.36, () => GADGET_ART.alarm(g, p));
  if (have.soup) put(-2, -21, 0.36, () => GADGET_ART.soup(g, p));
  if (have.marbles) put(10, -15, 0.3, () => GADGET_ART.marbles(g, p));
  if (have.foam) put(22, -26, 0.34, () => GADGET_ART.foam(g, p));
  if (have.rocket) put(-9, -25, 0.34, () => paintRocket(g));
  if (have.toy) put(0, 7, 0.34, () => paintToyCar(g));
  if (have.bell) put(-22, 7, 0.28, () => GADGET_ART.bell(g, p));
  if (have.cans) put(13, 8, 0.32, () => paintCans(g));
  if (have.yoyo) put(-12, 7, 0.32, () => GADGET_ART.yoyo(g, p));
  if (have.fire) put(1, -19, 0.3, () => paintFireCan(g, false));
  if (have.flash) put(19, 7, 0.28, () => GADGET_ART.flash(g, p));
  if (!GADGETS.some((id) => have[id])) {
    gear(g, -14, -14, 5, p.gold);
    line(g, p.metal, 2.4, () => { g.moveTo(-3, -12); g.lineTo(9, -14); });
  }
  if (!night) return;
  dot(g, 'rgba(255,207,115,.3)', 21, -22, 8);
  dot(g, '#ffe3a0', 21, -21, 3);
}

/** On a raid, on the floor: spread out over the tile. */
export function paintSpill(g: Ctx) {
  for (const [x, y, r, c] of [[-14, -11, 5, TEAL], [3, -15, 4.4, RED], [15, -4, 5, GOLD], [-4, 0, 4.6, STEEL], [-16, 9, 4.6, GOLD], [6, 12, 5.2, TEAL], [17, 14, 4, RED]] as const) marble(g, x, y, r, c);
}
