// The bookstore: how its shelves look, what's said about them, and the book you come home with. The rules are in src/rules/rolling.ts and raid.ts.
// All the words are first drafts.
import { box, dot, line, oval, paintLoot, type Ctx, type Palette } from './art.ts';
import type { Item } from './item-card.ts';
import type { Loot } from './rules/raid.ts';

/** Yours after the first time you make it out with something: `winsAt(trip, 'bookstore') > 0` says whether you have it, so the save needs nothing new. */
export const BOOK: Item = {
  name: '“How to Sit Still, Volume Two”',
  about: "It was in a bag at the till, paid for, with a name on it. Nobody came back for it. You'll keep it warm for them.",
  note: 'It goes home to camp with you. There was no volume one: somebody got up',
  paint: (g) => {
    g.rotate(-0.12);
    box(g, 'rgba(47,38,53,.25)', -19, -21, 46, 52, 3);
    box(g, '#2f6f78', -23, -27, 46, 54, 3);
    box(g, '#f8e3b8', 19, -24, 5, 48, 1);
    box(g, '#235661', -23, -27, 8, 54, 3);
    box(g, '#efb765', -10, -18, 26, 3, 1);
    box(g, '#efb765', -10, 15, 26, 3, 1);
    // Somebody sitting, very still
    dot(g, '#f8e3b8', 3, -7, 4.5);
    oval(g, '#f8e3b8', 3, 5, 7, 6.5);
    oval(g, '#f8e3b8', 3, 9.5, 11.5, 3.2);
  },
};

export const SHELVES = {
  HINT: 'Shelves on wheels roll: walk into one to push it. To pull one, tap it to grab it, then swipe away from it.',
  NONE: 'No shelf on wheels beside you. Walk up to one, then grab it.',
  FAR: 'Get right beside that shelf to grab it.',
  GRABBED: 'Got it. Swipe away from it to pull, or towards it to push. Swiping sideways lets go.',
  FREE: 'You let go.',
  /** Pushing it into something solid, by walking into it and while holding it. */
  WALL: { walk: "It won't roll that way. Tap it to grab it, then swipe away to pull it out.", held: "It won't roll that way. There's something behind it." },
  BACK: "You can't back up any farther with it.",
  PINNED: "It won't roll: there's a zombie behind it, with nowhere to go. It's pinned for as long as the shelf stays.",
  NUDGED: ['The shelf shoves it back a step. It looks offended.', 'Back it goes. It was in the wrong section anyway.'],
  HEARD: 'Squeak. Something heard those wheels.',
  /** At a high shelf, without the rod, with it, and with no casts left. */
  HIGH: { none: "{}, way up there. Out of your reach. You'd need a fishing rod for that.", rod: '{}, way up there. Out of your reach, but not out of the rod\'s.', done: '{}, way up there, and the rod has no casts left on this raid.' },
  EMPTY: 'Nothing left up there but the classics.',
  LEFT: "You left {} on the high shelves. That's a job for a fishing rod.",
};

const SPINES = (p: Palette) => [p.red, p.gold, p.cream, p.leaf2, p.cloth];
/** A shelf on wheels: teal, where everything that stays put is brown. */
export function paintRolling(g: Ctx, p: Palette) {
  oval(g, p.shade, 3, 21, 26, 6);
  for (const x of [-17, 17]) {
    dot(g, p.ink, x, 19, 5.5);
    dot(g, p.metal, x, 19, 2.2);
  }
  box(g, p.teal, -24, -30, 48, 47, 4);
  for (const [y, shift] of [[-25, 0], [-5, 2]]) {
    box(g, p.ink, -20, y, 40, 17, 1.5);
    for (let i = 0; i < 6; i++) {
      const short = ((i + shift) * 5) % 4;
      box(g, SPINES(p)[(i + shift) % 5], -18.5 + i * 6.3, y + 3 + short, 5.3, 14 - short, 1);
    }
  }
  box(g, p.gold, -24, 12.5, 48, 4, 1);
}

/** A high shelf, built into the wall. What's on top shows from below, and the books under it are out of reach of anything. */
export function paintHigh(g: Ctx, p: Palette, what: Loot | null, n = 1) {
  box(g, p.wall, -25, -21, 50, 46);
  box(g, p.trunk, -24, -35, 48, 58, 2);
  box(g, p.ink, -20, -32, 40, 21, 1.5);
  for (const y of [-6, 9]) {
    box(g, p.ink, -20, y, 40, 11, 1);
    g.save();
    g.globalAlpha *= 0.5;
    for (let i = 0; i < 7; i++) box(g, SPINES(p)[(i * 2 + (y > 0 ? 1 : 0)) % 5], -19 + i * 5.5, y + 2 + (i % 3), 4.6, 9 - (i % 3), 1);
    g.restore();
  }
  // A gold edge, so what's worth having stands out from the wall
  box(g, what ? p.gold : p.metal, -24, -11, 48, 3.5, 1);
  if (!what) return line(g, p.metal, 1.5, () => { g.moveTo(-18, -30); g.lineTo(-10, -22); g.moveTo(-18, -25); g.lineTo(-14, -21); }); // a cobweb
  for (const x of n > 1 ? [-9.5, 9.5] : [0]) {
    g.save();
    g.translate(x, -21);
    g.scale(0.68, 0.68);
    paintLoot(g, what, p);
    g.restore();
  }
}
