// The last video store, “Kindly Rewind”: how it looks, and what's said about its TVs, and by its clerk. The rules are in src/rules/tvs.ts.
// All the words are first drafts.
import { box, dot, line, oval, poly, type Ctx, type Palette } from './art.ts';
import { REWIND, TAPE } from './rules/tvs.ts';

/** Its carpet: dusty blue, so that red and gold both stand out on it. */
export const CARPET = { day: ['#9fb0bd', '#96a8b6'], night: ['#4d5a7c', '#465374'] };
export const GLOW = 0xbfe6ff;

export const VIDEO = {
  HINT: "Walk into a TV to turn it on. Zombies who hear it come to watch. Don't stand in front of the TV.",
  /** Tapping one. */
  ABOUT: {
    ready: `A TV with a tape in it. Turn it on from the side: zombies who hear it watch for ${TAPE} turns. The marked tiles are where they can sit.`,
    on: "It's playing. They only notice you between them and the screen, on the red tiles. Gold ones turn red once somebody sits down.",
    ended: `The tape has run out. Rewinding takes ${REWIND} turns beside it, and makes a little noise. Then it's ready again.`,
  },
  /** What's on. In turn. */
  TAPES: ['“Lawn Care with Gary, Volume 3.”', '“A Fireplace: Three Hours.”', '“Learn to Juggle, Part Two.”', '“Aerobics for Absolute Beginners.”', '“Great Bridges of Nebraska.”', '“How to Program Your VCR.”'],
  COME: { none: "Nobody comes. It's not for everyone.", one: 'One comes to watch.', many: '{} of them come to watch.' },
  BLOCKED: "Spotted! You're standing in front of the TV.",
  ONAIR: "It's already on. Nobody here would forgive you for touching it.",
  CREDITS: "The credits roll. They stay in their seats, in case there's a sequel, but they can see you again.",
  REWINDING: ['Whirr. It takes a while.', 'Whirr. Nearly there.'],
  REWOUND: 'Clunk. All the way back. The clerk nods at you.',
  FAR: 'That\'s the clerk. Walk up to the counter to talk.',
  /** At the counter, in turn. It takes no turn. */
  CLERK: [
    '“Welcome to Kindly Rewind. I see a late fee on your account. Everybody has a late fee.”',
    "“Oh, they don't bother me. They're members.”",
    '“That comes to $4,380.50. I can waive the 50 cents.”',
    '“It was due back on a Tuesday. There have been a lot of Tuesdays.”',
    "“No, I can't just let it go. If I let it go, it's only a room full of tapes.”",
    "“Take your time. We're open until everyone has brought theirs back.”",
  ],
};

/** A TV on its stand. `way`: where the screen points, seen from the front or the side (to the right). */
export function paintTv(g: Ctx, p: Palette, way: 'front' | 'side', how: 'ready' | 'on' | 'ended') {
  const glass = { ready: '#27304a', on: '#d9f3ff', ended: '#3f6fc4' }[how];
  oval(g, p.shade, 3, 21, 25, 6);
  box(g, p.trunk, -21, 4, 42, 17, 2);
  box(g, p.ink, -17, 8, 34, 9, 1.5);
  box(g, '#d8d2de', -9, 10.5, 18, 4, 1); // the player
  box(g, p.ink, -6, 12, 9, 1.2);
  const signs = (x: number, w: number) => {
    // Play, two arrows back, or a picture: hills, and a sun
    g.save();
    g.translate(x, -12);
    g.scale(w, 1);
    if (how === 'ready') poly(g, '#fff6dc', -5, -7, 8, 0, -5, 7);
    else if (how === 'ended') for (const dx of [-7, 4]) poly(g, '#fff6dc', dx + 5, -6, dx - 5, 0, dx + 5, 6);
    else {
      dot(g, '#ffc93c', 7, -4, 4);
      poly(g, '#5fae7c', -14, 10, -14, 4, -5, -3, 3, 5, 9, 1, 14, 5, 14, 10);
    }
    g.restore();
  };
  if (way === 'front') {
    line(g, p.ink, 2, () => { g.moveTo(-2, -29); g.lineTo(-9, -36); g.moveTo(2, -29); g.lineTo(9, -36); });
    box(g, p.ink, -23, -30, 46, 35, 5);
    box(g, '#5b4a5c', -21, -28, 42, 31, 4);
    box(g, glass, -16, -23, 32, 22, 5);
    signs(0, 1);
    dot(g, how === 'on' ? '#8dff9a' : '#ff5a4a', 17.5, 0, 1.8);
    return;
  }
  // From the side: a deep back, and the screen at the right, turned a little to you
  line(g, p.ink, 2, () => { g.moveTo(-4, -28); g.lineTo(-11, -36); g.moveTo(-1, -28); g.lineTo(4, -36); });
  poly(g, p.ink, -23, -21, 4, -30, 23, -30, 23, 5, 4, 5, -23, -2);
  poly(g, '#5b4a5c', -21, -19, 4, -28, 4, 3, -21, -4);
  box(g, '#75617a', 4, -28, 17, 31, 2);
  box(g, glass, 7, -24, 13, 23, 3);
  signs(13.5, 0.42);
  dot(g, how === 'on' ? '#8dff9a' : '#ff5a4a', 12, 1, 1.6);
}

/** A rack of tapes, to search. */
export function paintTapes(g: Ctx, p: Palette, bare: boolean) {
  oval(g, p.shade, 3, 20, 25, 6);
  box(g, '#e9e2ee', -23, -25, 46, 45, 3);
  for (const [row, y] of [-21, -7, 7].entries()) {
    box(g, p.ink, -20, y, 40, 11, 1);
    if (bare) {
      if (row === 1) box(g, p.red, -4, y + 7, 11, 4, 1); // one nobody ever rents
      continue;
    }
    for (let i = 0; i < 4; i++) {
      box(g, [p.red, p.teal, p.gold, '#7a68b8', p.cream][(i + row * 2) % 5], -19 + i * 9.8, y + 1, 8.4, 9.5, 1);
      box(g, 'rgba(255,255,255,.55)', -17.5 + i * 9.8, y + 3, 5.4, 2, 0.5);
    }
  }
}

/** The returns bin, with a slot, and tapes sticking out while there's something in it. */
export function paintReturns(g: Ctx, p: Palette, bare: boolean) {
  oval(g, p.shade, 3, 20, 23, 6);
  if (!bare) {
    g.save();
    g.rotate(-0.14);
    box(g, p.ink, -11, -32, 15, 16, 1.5);
    box(g, p.cream, -9, -29, 11, 4, 1);
    g.restore();
    box(g, p.red, 4, -28, 12, 12, 1.5);
  }
  box(g, p.gold, -21, -19, 42, 39, 4);
  box(g, '#ffe3a0', -21, -19, 42, 7, 3);
  box(g, p.ink, -14, -9, 28, bare ? 7 : 5, 2);
  // An arrow, down into it
  line(g, p.ink, 3.4, () => { g.moveTo(0, 2); g.lineTo(0, 13); g.moveTo(-6, 8); g.lineTo(0, 14); g.lineTo(6, 8); });
}

/** The counter, with the clerk behind it: a vest, a bow tie, and all the time in the world. */
export function paintCounter(g: Ctx, p: Palette) {
  oval(g, p.shade, 3, 21, 26, 6);
  box(g, '#f3efe2', -11, -15, 20, 18, 5); // shirt
  box(g, p.teal, -11, -13, 6.5, 16, 3);
  box(g, p.teal, 2.5, -13, 6.5, 16, 3);
  dot(g, '#c98d66', -1, -23, 9.5);
  g.save();
  g.beginPath();
  g.rect(-14, -36, 26, 11);
  g.clip();
  dot(g, '#e4dfe6', -1, -23.5, 10.3); // gray hair, neatly parted
  g.restore();
  for (const x of [-5, 3]) line(g, p.ink, 1.5, () => g.arc(x, -21.5, 3, 0, Math.PI * 2));
  line(g, p.ink, 1.3, () => { g.moveTo(-2, -21.5); g.lineTo(0, -21.5); });
  line(g, p.ink, 1.3, () => g.arc(-1, -18, 3, 0.4, 2.7));
  poly(g, p.red, -6, -13.5, -1, -11, 4, -13.5, 4, -8, -1, -10, -6, -8);
  box(g, '#75617a', -25, 2, 50, 19, 2);
  box(g, '#e9e2ee', -25, -2, 50, 7, 2);
  // The till, and the bill
  box(g, p.ink, 10, -13, 13, 12, 2);
  box(g, '#8dff9a', 12, -11, 9, 3.5, 0.5);
  box(g, '#fffbee', -23, -5, 9, 5, 0.5);
  for (const y of [9, 14]) box(g, p.gold, -20, y, 40, 1.6, 0.8);
}
