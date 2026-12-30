// The school's bike workshop: how it looks, and what's said about its traps, carts and lockers. The rules are in src/rules/traps.ts and rolling.ts.
// All the words are first drafts. Nobody says who rigged the place: that's for later.
import { box, dot, line, oval, type Ctx, type Palette } from './art.ts';
import { HEAR_BELL, HELD, type TrapKind } from './rules/traps.ts';

/** The school's floor: grey-green, so chalk stands out on it. */
export const LINO = { day: ['#a9bba6', '#a0b39d'], night: ['#54697a', '#4d6172'] };
export const CHALK = 0xfffbee;

export const TRAPS = {
  HINT: "Somebody rigged this place with bike parts. Go round a trap, lure zombies into it, or roll a cart onto it.",
  /** The first swipe towards one, or a cart's pull. The next one steps in. */
  ASK: {
    bell: 'A bell on a wire. Step in it, and everyone nearby comes to you.',
    chain: `A chain. Step in it, and it holds you for ${HELD.you} turns.`,
    wheel: 'A wheel, ready to go. Step in it, and it knocks you back, loudly.',
  } satisfies Record<TrapKind, string>,
  AGAIN: 'Swipe again if you mean it.',
  /** Tapping one. */
  ABOUT: {
    bell: `A bell on a wire. Whoever sets it off, zombies up to ${HEAR_BELL} steps away come to look.`,
    chain: `A chain. It holds a zombie for ${HELD.zombie} turns, but it still bites if you stand beside it. It holds you for ${HELD.you}.`,
    wheel: 'A wheel on a spring. It rolls along the chalk line and knocks down everyone on it.',
  } satisfies Record<TrapKind, string>,
  YOU: {
    bell: { heard: 'DING! That was you, and they all heard it.', quiet: 'DING! That was you. Nobody comes, luckily.' },
    chain: `Clack! The chain has your ankle. ${HELD.you} turns, and it lets go.`,
    wheel: 'The wheel wins. You land on your backside, in a heap of bike parts.',
  },
  HIT: 'You were in the way of that wheel. Everyone heard you land.',
  ZOMBIE: {
    bell: { heard: 'DING! One stepped in the bell, and the others go to look.', quiet: 'DING! One stepped in the bell. It looks proud.' },
    chain: `Clack! The chain has one, for ${HELD.zombie} turns. Keep out of its reach.`,
  },
  ROLLER: {
    bell: { heard: 'DING! The cart set the bell off, and they come to look. Time to be elsewhere.', quiet: 'DING! Nobody comes. Class dismissed.' },
    chain: 'Clack! The chain has caught a cart. It seems pleased.',
  },
  CUMIN: 'Cumin sets off every trap on his way. He thinks they are toys.',
  /** How many a wheel bowls over. */
  DOWN: { one: 'The wheel bowls one over.', many: 'The wheel bowls {} over. Nobody signed up for this class.', none: 'Off goes the wheel, and hits nobody.' },
  TANGLED: { more: 'You tug at the chain. One more turn.', last: 'It comes loose. Go!' },
  SIDE: "That's the side of a locker. The doors are at the front, behind the trap.",
  SIDE_FREE: "That's the side of a locker. The doors are at the front.",
};

/** What's said about the carts, where the bookstore has its shelves. */
export const CARTS = {
  HINT: TRAPS.HINT,
  NONE: 'No cart beside you. Walk up to one, then grab it.',
  FAR: 'Get right beside that cart to grab it.',
  GRABBED: 'Got it. Swipe away from it to pull, or towards it to push. Swiping sideways lets go.',
  FREE: 'You let go.',
  WALL: { walk: "It won't roll that way. Tap it to grab it, then swipe away to pull it out.", held: "It won't roll that way. There's something behind it." },
  BACK: "You can't back up any farther with it.",
  PINNED: "It won't roll: there's a zombie behind it, with nowhere to go.",
  NUDGED: ['The cart shoves it back a step. It looks offended.', 'Back it goes, with a wrench in its pocket.'],
  HEARD: 'Rattle. Something heard those tools.',
};

const TAU = Math.PI * 2;
/** A tool cart: red, with drawers, and tools on top. */
export function paintCart(g: Ctx, p: Palette) {
  oval(g, p.shade, 3, 21, 25, 6);
  for (const x of [-16, 16]) dot(g, p.ink, x, 19, 5), dot(g, p.metal, x, 19, 2);
  box(g, p.red, -22, -14, 44, 31, 4);
  for (const y of [-9, 0, 9]) {
    box(g, p.ink, -18, y, 36, 1.8);
    box(g, p.cream, -6, y + 3, 12, 2.4, 1);
  }
  box(g, p.metal, -24, -19, 48, 7, 2);
  // A wrench, a screwdriver and a can of oil
  line(g, p.cream, 3.4, () => { g.moveTo(-17, -22); g.lineTo(-5, -24); });
  dot(g, p.cream, -4, -24, 3.6);
  dot(g, p.metal, -2.6, -24.4, 1.6);
  line(g, p.gold, 4, () => { g.moveTo(3, -22); g.lineTo(8, -22); });
  box(g, p.teal, 12, -30, 8, 11, 1.5);
  line(g, p.teal, 1.8, () => { g.moveTo(16, -30); g.lineTo(20, -35); });
}

/** A locker set in the wall. */
export function paintLocker(g: Ctx, p: Palette, bare: boolean) {
  box(g, p.wall, -25, -21, 50, 46);
  box(g, p.wallTop, -25, -31, 50, 12);
  box(g, bare ? p.ink : p.gold, -17, -25, 34, 47, 2);
  if (bare) {
    box(g, p.metal, -14, -12, 28, 2);
    box(g, p.gold, -24, -25, 8, 47, 1); // its door, open
    return;
  }
  line(g, p.ink, 2, () => { g.moveTo(0, -24); g.lineTo(0, 21); });
  for (const x of [-9, 9]) for (const y of [-19, -15, -11]) box(g, p.trunk, x - 5, y, 10, 1.8);
  for (const x of [-3.5, 3.5]) box(g, p.ink, x - 1.2, 0, 2.4, 7, 1);
  // A bike sticker, so it's plain what's in there
  for (const x of [-12, -5]) line(g, p.red, 1.5, () => g.arc(x, 13, 3, 0, TAU));
}

/** A rack of wheels and tubes, to search. */
export function paintRack(g: Ctx, p: Palette, bare: boolean) {
  oval(g, p.shade, 3, 20, 25, 6);
  box(g, p.trunk, -23, -24, 46, 44, 3);
  box(g, p.ink, -19, -20, 38, 36, 2);
  if (bare) {
    for (const x of [-10, 9]) line(g, p.metal, 2, () => { g.moveTo(x, -19); g.lineTo(x, -14); });
    box(g, p.cream, -14, 11, 9, 3, 1);
    return;
  }
  for (const [x, c] of [[-9, p.cream], [9, p.gold]] as const) {
    line(g, c, 2.6, () => g.arc(x, -8, 8, 0, TAU));
    line(g, p.metal, 1, () => { for (let a = 0; a < 3; a++) { const [i, j] = [Math.cos(a * 1.05) * 7, Math.sin(a * 1.05) * 7]; g.moveTo(x - i, -8 - j); g.lineTo(x + i, -8 + j); } });
  }
  box(g, p.trunk, -19, 2, 38, 3);
  [p.red, p.teal, p.cream, p.red].forEach((c, i) => box(g, c, -17 + i * 9, 7 + (i % 2) * 2, 7, 9 - (i % 2) * 2, 1));
}

/** The bench at the back: tidy, with something tall under a sheet. */
export function paintBench(g: Ctx, p: Palette, bare: boolean, covered = true) {
  oval(g, p.shade, 3, 21, 26, 6);
  if (covered) {
    box(g, p.cream, -5, -44, 20, 40, 7);
    line(g, p.gold, 1.6, () => { g.moveTo(1, -38); g.lineTo(-1, -8); g.moveTo(9, -40); g.lineTo(11, -8); });
  }
  for (const x of [-20, 15]) box(g, p.trunk, x, 0, 5, 21, 1);
  box(g, p.trunk, -25, -8, 50, 9, 2);
  box(g, p.gold, -25, -8, 50, 3, 1.5);
  if (bare) return;
  box(g, p.red, -21, -17, 13, 9, 1.5);
  line(g, p.ink, 1.8, () => { g.moveTo(-18, -17); g.lineTo(-18, -20); g.lineTo(-11, -20); g.lineTo(-11, -17); });
}

/** A trap, flat on the floor in a ring of chalk. A wheel's is drawn pointing up, to be turned. Each has a reflector, which shows in the dark. */
export function paintTrap(g: Ctx, kind: TrapKind, p: Palette) {
  const chalk = '#fffbee';
  g.save();
  g.setLineDash([5, 5]);
  line(g, chalk, 2.2, () => g.arc(0, 0, 21.5, 0, TAU));
  g.restore();
  const shine = (x: number, y: number) => (dot(g, p.ink, x, y, 4), dot(g, '#ff9d3c', x, y, 3), dot(g, '#ffe3a8', x - 0.8, y - 0.8, 1.1));
  if (kind === 'bell') {
    line(g, p.ink, 2, () => { g.moveTo(-21, 8); g.lineTo(21, 8); });
    box(g, p.ink, -13, -12, 26, 23, 11);
    box(g, '#ffd45e', -11, -10, 22, 17, 10);
    box(g, '#ffd45e', -13, 4, 26, 5, 2);
    dot(g, p.ink, 0, 12, 3.4);
    line(g, '#fff6dc', 2.4, () => { g.arc(-1, 0, 7, 3.4, 4.5); });
    shine(-18, 8);
    shine(18, 8);
  } else if (kind === 'chain') {
    // Links in a ring, open at the top
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + 0.5 + (i * (TAU - 1)) / 8;
      g.save();
      g.translate(Math.cos(a) * 13, Math.sin(a) * 13);
      g.rotate(a + Math.PI / 2);
      line(g, p.ink, i % 2 ? 5 : 6.5, () => g.ellipse(0, 0, 4.4, i % 2 ? 1 : 3, 0, 0, TAU));
      line(g, '#dfe4ea', i % 2 ? 2.6 : 2.2, () => g.ellipse(0, 0, 4.4, i % 2 ? 1 : 3, 0, 0, TAU));
      g.restore();
    }
    shine(-6, -13);
    shine(6, -13);
  } else {
    line(g, p.ink, 6.5, () => g.arc(0, 5, 12, 0, TAU));
    line(g, '#dfe4ea', 2, () => { g.arc(0, 5, 12, 0, TAU); for (let i = 0; i < 4; i++) { const [x, y] = [Math.cos(i * 0.785) * 11, Math.sin(i * 0.785) * 11]; g.moveTo(-x, 5 - y); g.lineTo(x, 5 + y); } });
    shine(0, 5);
    // The way it goes
    line(g, p.ink, 7, () => { g.moveTo(-9, -13); g.lineTo(0, -22); g.lineTo(9, -13); });
    line(g, chalk, 4, () => { g.moveTo(-9, -13); g.lineTo(0, -22); g.lineTo(9, -13); });
  }
}
/** The wheel on its way, seen from the side. */
export function paintLoose(g: Ctx, p: Palette) {
  line(g, p.ink, 5.5, () => g.arc(0, 0, 16, 0, TAU));
  line(g, '#dfe4ea', 1.8, () => { for (let i = 0; i < 4; i++) { const [x, y] = [Math.cos(i * 0.785) * 14, Math.sin(i * 0.785) * 14]; g.moveTo(-x, -y); g.lineTo(x, y); } });
  dot(g, '#ff9d3c', 9, 0, 3);
}
