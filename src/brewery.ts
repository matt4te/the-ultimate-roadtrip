// Bend's brewery: how it looks, and what's said about its taps, the foam and the copper kettle. The rules are in src/rules/foam.ts.
// All the words are first drafts. What the kettle is for stays a surprise: nothing here may say more than that Wren wants it.
import { box, dot, line, oval, poly, shape, type Ctx, type Palette } from './art.ts';
import { SPREAD, STAYS } from './rules/foam.ts';

/** Its floor: oat-colored tiles. Red stands out on them (on green it went brown), and so does white foam. */
export const TILES = { day: ['#d0c2a2', '#c6b796'], night: ['#5d5877', '#55506e'] };
export const FROTH = 0xffffff;
const [COPPER, COPPER2, SHINE] = ['#cf7f4a', '#a85c36', '#f0b184'];

/** On the raid's card in town. */
export const BREWERY_CARD = {
  day: 'Tall tanks, and every one still under pressure. Open a tap, and the room fills up with foam. In there, they only notice you right beside them. The sacks are full of grain.',
  night: "It's dark, and more of them are about. The taps still work, and foam hides you by night too. There's more to find in the back.",
  kettle: "Wren's kettle is in the back room.",
};

export const BREWERY = {
  HINT: "Walk into a tank to open its tap. In the foam, they only notice you right under their noses.",
  /** Tapping a tank, or the kettle's stand. */
  ABOUT: {
    ready: `Still under pressure. Walk into it, and foam spreads over the marked tiles for ${SPREAD} turns, then stays for ${STAYS}.`,
    on: "It's all coming out. The number is how many turns the foam has left.",
    used: 'Empty. It gave everything it had.',
  },
  KETTLE_THERE: "That's Wren's kettle. It's as big as a bathtub. You'll have to walk up to it.",
  KETTLE_GONE: 'The stand looks lonely without its kettle.',
  TAPPED: ['PSSSSHHHH. Foam, everywhere. Stay in it, and they see nothing.', 'FWOOOOSH. There goes the floor.', "GLUG. GLUG. PSSSSHHH. That's the last of the good stuff."],
  FOAMING: "It's open already. It can't get any more open.",
  DRAINED: 'Not a drop left. Not even a bubble.',
  SUNK: 'The foam sinks away with a sigh. They can see you again.',
  /** Whoever came along, the first time there's foam. */
  MOOSE: "Moose: “This is a BATH. You opened a freaking BATH.”",
  CUMIN: "Cumin: “CLOUDS! I'm in the CLOUDS! They taste like BREAD!”",
  FOUND: "The copper kettle! You're wearing it like a hat. Now get it out of here.",
};

export const KETTLE = {
  name: 'The copper kettle',
  about: "It's as big as a bathtub, and it goes BONG when you bump into things. You keep bumping into things.",
  note: "Get it out of here, and it's Wren's. It takes no room in your bag",
  paint: paintKettle,
};
/** At camp, once it's there. In turn. */
export const ON_KETTLE = {
  day: ['The kettle. You can see your whole face in it, and it makes your nose enormous.', "Somebody has chalked “W R E N ' S” on it. Three times, in case one washes off.", 'BONG.'],
  night: ['The kettle has the whole moon in it. Nobody told it to.', 'Something small is asleep in the kettle. You decide not to know what.', 'Bong, very quietly.'],
};

/** The kettle, about 60 across: a round belly, a lid, and a long bent neck. */
export function paintKettle(g: Ctx, p: Palette) {
  line(g, p.ink, 11, () => { g.moveTo(3, -24); g.bezierCurveTo(4, -39, 27, -38, 27, -14); });
  line(g, COPPER2, 6.5, () => { g.moveTo(3, -24); g.bezierCurveTo(4, -39, 27, -38, 27, -14); });
  shape(g, p.ink, () => { g.ellipse(-2, 6, 28, 23, 0, 0, Math.PI * 2); });
  shape(g, COPPER, () => { g.ellipse(-2, 6, 25.4, 20.4, 0, 0, Math.PI * 2); });
  g.save();
  g.beginPath();
  g.ellipse(-2, 6, 25.4, 20.4, 0, 0, Math.PI * 2);
  g.clip();
  oval(g, COPPER2, 4, 23, 29, 11);
  oval(g, SHINE, -13, -2, 5, 10, 0.5);
  g.restore();
  box(g, p.ink, -16, -21, 28, 10, 4);
  box(g, COPPER, -14, -19, 24, 6, 2.5);
  for (const x of [-19, -7, 5, 16]) dot(g, SHINE, x, 7 + Math.abs(x + 2) * -0.12, 1.5);
}
/** Its stand, of bricks: with the kettle on it, with something left on it, or bare. */
export function paintStand(g: Ctx, p: Palette, how: 'kettle' | 'some' | 'bare') {
  oval(g, p.shade, 3, 21, 26, 6);
  box(g, p.ink, -24, 2, 48, 20, 2);
  box(g, '#b9654c', -22, 4, 44, 16, 1);
  line(g, '#fbf0d2', 1.2, () => { g.moveTo(-22, 12); g.lineTo(22, 12); g.moveTo(-8, 4); g.lineTo(-8, 12); g.moveTo(10, 4); g.lineTo(10, 12); g.moveTo(1, 12); g.lineTo(1, 20); });
  box(g, p.metal, -24, -1, 48, 5, 1);
  if (how === 'bare') return line(g, p.ink, 1.6, () => { g.ellipse(0, 1.5, 15, 1.4, 0, 0, Math.PI * 2); });
  if (how === 'some') {
    box(g, p.metal, -11, -8, 10, 7, 1);
    line(g, COPPER, 4, () => { g.moveTo(3, -4); g.lineTo(13, -6); });
    return;
  }
  g.save();
  g.translate(0, -15);
  g.scale(0.8, 0.8);
  paintKettle(g, p);
  g.restore();
}
/** At camp, on the ground. */
export function paintKettleAtCamp(g: Ctx, p: Palette) {
  oval(g, p.shade, 2, 20, 27, 7);
  g.save();
  g.translate(0, -5);
  g.scale(0.94, 0.94);
  paintKettle(g, p);
  g.restore();
}

/** A tall tank, with its tap in front: full to bursting, or with nothing left in it. */
export function paintTank(g: Ctx, p: Palette, how: 'ready' | 'on' | 'used') {
  oval(g, p.shade, 3, 21, 24, 6);
  for (const x of [-15, 10]) box(g, p.ink, x, 12, 5, 10, 1);
  box(g, p.ink, -22, -37, 44, 54, 11);
  const [body, side] = how === 'used' ? ['#a8a0a8', '#8d8590'] : ['#dcdfe6', '#b4b9c6'];
  box(g, body, -19.5, -34.5, 39, 49, 9);
  box(g, side, 9, -32, 10.5, 44, 6);
  box(g, side, -19.5, -22, 39, 2.2);
  // The dial: in the red, or flat
  dot(g, p.ink, -5, -11, 8.4);
  dot(g, '#fff6dc', -5, -11, 6.4);
  const a = how === 'used' ? Math.PI * 0.85 : -0.5;
  line(g, how === 'used' ? p.ink : '#d9573f', 2.2, () => { g.moveTo(-5, -11); g.lineTo(-5 + Math.cos(a) * 5, -11 + Math.sin(a) * 5); });
  // The tap, with its handle up until it's opened
  box(g, p.ink, -6, 3, 12, 8, 2);
  box(g, '#efb765', -4, 5, 8, 9, 1);
  if (how === 'ready') { box(g, p.ink, -4.5, -5, 9, 11, 3); box(g, '#d9573f', -2.7, -3.4, 5.4, 8, 2); }
  else { box(g, p.ink, 3, 2, 13, 8, 3); box(g, '#d9573f', 5, 3.8, 9.4, 4.4, 2); }
  if (how === 'on') for (const [x, y, r] of [[0, 17, 6], [-7, 20, 5], [7, 20, 5]]) dot(g, '#ffffff', x, y, r);
}
/** A sack of grain, full or slumped. */
export function paintSack(g: Ctx, p: Palette, bare: boolean) {
  oval(g, p.shade, 3, 20, 23, 6);
  if (bare) {
    shape(g, p.ink, () => { g.moveTo(-22, 21); g.quadraticCurveTo(-20, 6, -4, 8); g.quadraticCurveTo(14, 4, 22, 21); });
    return shape(g, '#c9a877', () => { g.moveTo(-19, 19); g.quadraticCurveTo(-17, 9, -4, 10.5); g.quadraticCurveTo(12, 7, 19, 19); });
  }
  shape(g, p.ink, () => { g.moveTo(-9, -17); g.bezierCurveTo(-30, -4, -26, 22, -18, 22); g.lineTo(18, 22); g.bezierCurveTo(26, 22, 30, -4, 9, -17); });
  shape(g, '#dcbb86', () => { g.moveTo(-8, -15); g.bezierCurveTo(-27, -3, -23, 19.5, -17, 19.5); g.lineTo(17, 19.5); g.bezierCurveTo(23, 19.5, 27, -3, 8, -15); });
  poly(g, p.ink, -12, -26, 12, -26, 7, -15, -7, -15);
  poly(g, '#efd6a6', -9, -24, 9, -24, 5.5, -16.5, -5.5, -16.5);
  line(g, '#d9573f', 3.4, () => { g.moveTo(-8, -15); g.lineTo(8, -15); });
  // An ear of barley
  line(g, '#8a5a3a', 2, () => { g.moveTo(0, 14); g.lineTo(0, -5); });
  for (const y of [-4, 1, 6]) for (const s of [-1, 1]) oval(g, '#8a5a3a', s * 4, y, 4, 2.2, s * -0.7);
}
/** A shelf of brown bottles. */
export function paintBottles(g: Ctx, p: Palette, bare: boolean) {
  oval(g, p.shade, 3, 20, 25, 6);
  box(g, p.trunk, -23, -25, 46, 45, 3);
  for (const [row, y] of [-21, -1].entries()) {
    box(g, p.ink, -20, y, 40, 17, 1);
    if (bare) {
      if (row) box(g, '#7d4a2c', 4, y + 12, 13, 5, 2); // one on its side
      continue;
    }
    for (let i = 0; i < 5; i++) {
      const x = -18 + i * 7.6;
      box(g, '#a8693f', x, y + 6, 6, 11, 1.4);
      box(g, '#a8693f', x + 1.7, y + 2, 2.6, 5, 0.6);
      box(g, [p.gold, p.cream, p.teal][(i + row) % 3], x, y + 10, 6, 4);
    }
  }
}

// ---- The foam ----
const blobs = (g: Ctx, c: string, all: readonly (readonly [number, number, number])[]) => { for (const [x, y, r] of all) dot(g, c, x, y, r); };
const LOW = [[-19, 13, 9], [-6, 11, 10], [8, 12, 10], [20, 13, 9], [-14, 21, 9], [1, 21, 10], [15, 21, 9]] as const;
/** Flat on the floor, over the whole tile. */
export function paintFroth(g: Ctx) {
  box(g, '#eaf2f6', -26, -26, 52, 52, 8);
  blobs(g, '#ffffff', [[-15, -15, 9], [5, -17, 10], [18, -8, 8], [-18, 4, 8], [0, 2, 11], [16, 12, 9], [-8, 18, 9]]);
  blobs(g, '#cfe0ea', [[-6, -10, 2.4], [11, -4, 1.8], [-12, 10, 2.2], [6, 15, 2.6], [20, -18, 1.8]]);
}
/** In front of whoever stands in it. */
export function paintFrothFront(g: Ctx) {
  blobs(g, '#c3d6e2', LOW.map(([x, y, r]) => [x, y - 1.4, r + 0.8] as const));
  blobs(g, '#ffffff', LOW);
  blobs(g, '#cfe0ea', [[-10, 15, 2], [5, 18, 2.4], [17, 16, 1.8]]);
}
/** Where it gets to next turn. */
export function paintFrothNext(g: Ctx) {
  for (const [x, y, r] of [[-13, -9, 5.5], [9, -14, 4], [15, 7, 5.5], [-5, 9, 6.5], [-17, 17, 3.5], [3, -2, 3]]) {
    dot(g, 'rgba(255,255,255,.75)', x, y, r);
    line(g, '#5d7f92', 1.4, () => g.arc(x, y, r, 0, Math.PI * 2));
  }
}
/** A zombie in it: a lump, and you don't want to know more. */
export function paintLump(g: Ctx) {
  const all = [[0, -15, 11], [-10, -6, 11], [10, -6, 11], [-14, 7, 11], [0, 4, 13], [14, 7, 11], [-8, 16, 10], [8, 16, 10]] as const;
  blobs(g, '#5d7f92', all.map(([x, y, r]) => [x, y, r + 2.2] as const));
  blobs(g, '#ffffff', all);
  blobs(g, '#b9cfdc', [[-5, -9, 2.6], [8, -2, 2.2], [-12, 5, 2.4], [5, 10, 3], [13, 12, 2]]);
}
