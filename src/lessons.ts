// The cupboards that teach a new item: how they and whoever is in front look, and what's said about them. The rules are in src/rules/lessons.ts.
// All the words are first drafts. What the strip says has to fit in three lines on a small phone, so keep a line under about 100 characters.
import { box, dot, line, oval, paintLoot, paintZombie, poly, type Ctx, type Palette } from './art.ts';
import { GADGET_ART } from './bench-art.ts';
import type { Item } from './item-card.ts';
import type { Lesson } from './rules/lessons.ts';
import type { Loot } from './rules/raid.ts';

type Words = {
  /** At the start of the raid: Wren lends you one. */
  card: Item;
  /** Walking into him, or tapping him. */
  GUARD: string;
  /** The pouch is open: whether it would work from here. */
  HERE: { yes: string; no: string };
  /** Pointing it somewhere: whether he'd come. */
  POINT?: { yes: string; no: string };
  /** It worked. `UP` is also what he shouts. */
  SHOUT: string;
  UP: string;
  GONE: string;
};
export const LESSON_WORDS: Record<Lesson, Words> = {
  alarm: {
    card: {
      name: 'An alarm clock, on loan',
      about: "“Somebody in there has overslept. By YEARS. He's asleep in front of a whole cupboard. Ring this near him. NEAR him, not ON him.”",
      note: "From Wren, for this raid. It takes no room, and she wants it back if you don't use it",
      paint: (g, p) => GADGET_ART.alarm(g, p),
    },
    GUARD: "He's fast asleep, right in front of the cupboard. Nothing wakes him but an alarm clock.",
    HERE: { yes: 'The sleeper would hear it from here. It rings 3 turns after you put it down.', no: "The sleeper wouldn't hear it from here. Get closer to him first." },
    SHOUT: "I'M UP!",
    UP: "“I'm up. I'm UP.” He's only four years late for work.",
    GONE: "He's off after the ringing. His cupboard is yours.",
  },
  foam: {
    card: {
      name: 'A foam bottle, on loan',
      about: "“There's a guard in there who NEVER blinks. I checked. So stand right in front of him, and open this. Then just... reach.”",
      note: "From Wren, for this raid. It takes no room, and she wants it back if you don't use it",
      paint: (g, p) => GADGET_ART.foam(g, p),
    },
    GUARD: "Security. He hasn't blinked in four years. You'd have to do it right in front of him, and not be seen.",
    HERE: { yes: "You're nose to nose. Open the foam here, then walk into the cupboard.", no: 'The foam only helps right in front of him. Stand there first.' },
    SHOUT: 'Hmm.',
    UP: 'He stares at the foam. The foam stares back. You reach right past him, and his cupboard is open.',
    GONE: '',
  },
  bell: {
    card: {
      name: 'A bear bell, on loan',
      about: "“There's a fella in there with a camera, waiting for a bear! Clip this on a zombie near him. He won't know the difference!”",
      note: "From the shop, since you bought one. It's for this raid, takes no room, and goes back if you don't use it",
      paint: (g, p) => GADGET_ART.bell(g, p),
    },
    GUARD: "He's been waiting four years to photograph a bear. He looks you over. You're not a bear.",
    HERE: { yes: 'Clip it on a zombie near the man with the camera. Come up to one from behind.', no: 'Clip it on a zombie near the man with the camera. Come up to one from behind.' },
    POINT: { yes: 'The man with the camera would hear this one. Clip it on?', no: "The man with the camera wouldn't hear this one from there, yet. Clip it on anyway?" },
    SHOUT: 'A BEAR!',
    UP: "“A BEAR!” It isn't a bear. Nobody has the heart to tell him.",
    GONE: 'He runs after it, and his cupboard is yours.',
  },
  rocket: {
    card: {
      name: 'A bottle rocket, on loan',
      about: "“One of them came for the FIREWORKS. Four years ago. He won't leave till there are some. So: give him some. Over THERE.”",
      note: "From Wren, for this raid. It takes no room, and she wants it back if you don't use it",
      paint: (g, p) => GADGET_ART.rocket(g, p),
    },
    GUARD: "He came for the fireworks, four years ago, and got here early. He isn't giving up his spot before they start.",
    HERE: { yes: 'Send it somewhere far from his cupboard. He goes wherever it lands.', no: 'Send it somewhere far from his cupboard. He goes wherever it lands.' },
    POINT: { yes: 'He would run to see that, and so would anyone with a ring. Launch it?', no: "He wouldn't hear it from there. Launch it anyway?" },
    SHOUT: 'OOOOOH!',
    UP: '“Ooooooh.” It was worth the wait.',
    GONE: 'He runs off for a better view, and his cupboard is yours.',
  },
  toy: {
    card: {
      name: 'A toy car, on loan',
      about: "“One of them has wanted one of these since he was SIX. Nobody got him one. Let it drive right past him. It's what he deserves.”",
      note: "From Wren, for this raid. It takes no room, and she wants it back if you don't use it",
      paint: (g, p) => GADGET_ART.toy(g, p),
    },
    GUARD: "He's been first in line for a toy car since he was six. He won't budge until he sees one.",
    HERE: { yes: 'Let it drive past him, and away from his cupboard. He needs to be near to hear it.', no: 'Let it drive past him, and away from his cupboard. He needs to be near to hear it.' },
    POINT: { yes: 'He would hear it go by, and follow it. Let it go?', no: "It wouldn't get near enough for him to hear. Let it go anyway?" },
    SHOUT: 'MINE!',
    UP: '“Mine!” He waited so long, and it was so worth it.',
    GONE: "He's off after the car, and his cupboard is yours.",
  },
};

/** The cupboard in its wall. `p.wall` is the wall around it. */
function niche(g: Ctx, p: Palette) {
  box(g, p.wall, -25, -21, 50, 46);
  box(g, p.wallTop, -25, -31, 50, 12);
  box(g, p.gold, -21, -25, 42, 48, 3);
  box(g, p.ink, -18, -22, 36, 42, 2);
  box(g, p.trunk, -18, -4, 36, 3);
}
/** `bare`: searched. */
export function paintOpen(g: Ctx, p: Palette, item: Lesson, bare: boolean, prize: Loot | null) {
  niche(g, p);
  if (item === 'foam') return stock(g, p, bare ? null : prize), GUARDS.foam(g, p); // he's still there, sure that nothing happened
  if (bare || !prize) return box(g, p.cream, -12, 13, 9, 3, 1);
  for (const [x, y] of [[-8, -13], [8, 9]]) g.save(), g.translate(x, y), g.scale(0.62, 0.62), paintLoot(g, prize, p), g.restore();
}
/** With somebody in front of it. */
export function paintGuarded(g: Ctx, p: Palette, item: Lesson, prize: Loot | null) {
  niche(g, p);
  stock(g, p, prize);
  GUARDS[item](g, p);
}
/** What's in it, over his head. */
function stock(g: Ctx, p: Palette, prize: Loot | null) {
  if (prize) for (const x of [-12, 12]) g.save(), g.translate(x, -13), g.scale(0.56, 0.56), paintLoot(g, prize, p), g.restore();
}
/** Standing in front of it, in whatever he has on. */
function standing(g: Ctx, p: Palette, item: Lesson) {
  g.save();
  g.translate(-3, 9);
  g.scale(0.95, 0.95);
  paintZombie(g, p, false);
  DRESSED[item](g, p);
  g.restore();
}
const GUARDS: Record<Lesson, (g: Ctx, p: Palette) => void> = {
  /** In his recliner, in his nightcap, in the way. */
  alarm(g, p) {
    oval(g, p.shade, 1, 24, 21, 5);
    box(g, p.red, -16, -6, 32, 26, 6);
    for (const x of [-20, 12]) box(g, p.red, x, 5, 8, 17, 3);
    box(g, p.rags, -9, 6, 18, 11, 4);
    box(g, p.cream, -12, 11, 24, 11, 3); // a blanket
    for (const x of [-6, 2]) box(g, p.teal, x, 11, 4, 11);
    dot(g, p.zombie, 0, 2, 8.5);
    for (const x of [-3.5, 3.5]) box(g, '#2f2635', x - 2.2, 2, 4.4, 1.7, 0.8);
    box(g, '#4a3a4c', -2, 6, 4, 2.4, 1);
    nightcap(g, p, 0, -3);
  },
  foam: (g, p) => standing(g, p, 'foam'),
  bell: (g, p) => standing(g, p, 'bell'),
  rocket: (g, p) => standing(g, p, 'rocket'),
  toy: (g, p) => standing(g, p, 'toy'),
};
function nightcap(g: Ctx, p: Palette, x: number, y: number) {
  poly(g, p.teal, x - 8.5, y, x + 8.5, y, x + 15, y - 3, x + 1, y - 13);
  box(g, p.cream, x - 9.5, y - 2, 19, 4, 2);
  dot(g, p.cream, x + 15, y - 1, 3);
}
/** What he has on, over a zombie as paintZombie() paints one. */
const DRESSED: Record<Lesson, (g: Ctx, p: Palette) => void> = {
  alarm(g, p) {
    nightcap(g, p, 0, -19);
    line(g, p.gold, 1.5, () => { g.moveTo(-8, 4); g.lineTo(8, 4); }); // the cord of his dressing gown
  },
  /** A peaked cap, a badge, and eyes that are open very wide. */
  foam(g, p) {
    for (const x of [-2.5, 6]) dot(g, '#fff6dc', x, -13.5, 4.6), dot(g, '#2f2635', x + 0.4, -13.4, 1.3);
    poly(g, '#33476b', -11, -19, -13, -27, 13, -27, 11, -19);
    box(g, '#2f2635', -10, -20.5, 23, 3, 1.5);
    dot(g, p.gold, 0, -23.4, 2.4);
    dot(g, p.gold, -5, -1, 2.4);
  },
  /** A ranger's hat, and a camera at the ready. */
  bell(g, p) {
    oval(g, '#7a5a36', 0, -19.5, 15, 3.8);
    poly(g, '#8f6b42', -7.5, -20, -5, -30, 5, -30, 7.5, -20);
    box(g, p.red, -7.4, -23, 14.8, 2.6);
    box(g, '#2f2635', 9, -7, 14, 10, 2);
    box(g, '#2f2635', 13, -9.5, 6, 4, 1);
    dot(g, '#8fcabd', 16, -2, 3.4);
  },
  /** A star on his hat, and a little flag. */
  rocket(g, p) {
    box(g, p.cream, -8, -34, 16, 15, 1.5);
    for (const x of [-7.9, -2.6, 2.7]) box(g, p.red, x, -34, 2.7, 11);
    box(g, '#33476b', -8, -24, 16, 4);
    box(g, '#33476b', -12, -20.5, 24, 3, 1.5);
    for (const x of [-5, 0, 5]) dot(g, p.cream, x, -22, 1);
    line(g, p.trunk, 1.6, () => { g.moveTo(18, 4); g.lineTo(18, -16); });
    poly(g, p.gold, 18, -16, 29, -12.5, 18, -9);
  },
  /** A propeller beanie, and a wish list. */
  toy(g, p) {
    g.save();
    g.translate(0, -19);
    poly(g, p.red, -9, 0, -7, -6, 0, -8.5, 0, 0);
    poly(g, p.gold, 9, 0, 7, -6, 0, -8.5, 0, 0);
    line(g, '#2f2635', 1.6, () => { g.moveTo(0, -8); g.lineTo(0, -12); });
    for (const s of [-1, 1]) oval(g, p.teal, s * 5.5, -12.4, 5.6, 2);
    g.restore();
    box(g, p.cream, 12, -10, 9, 13, 1);
    for (const y of [-7, -4, -1]) box(g, p.red, 13.6, y, 5.8, 1.2);
  },
};
export const paintLate = (g: Ctx, p: Palette, item: Lesson) => DRESSED[item](g, p);
