// The cupboards that teach a new item: how they and whoever is in front look, and what's said about them. The rules are in src/rules/lessons.ts.
// All the words are first drafts. What the strip says has to fit in three lines on a small phone, so keep a line under about 100 characters.
import { box, dot, GOODS, line, oval, paintLoot, paintZombie, poly, type Ctx, type Palette } from './art.ts';
import { GADGET_ART } from './bench-art.ts';
import type { Item } from './item-card.ts';
import { STAYS_PUT, type Lesson } from './rules/lessons.ts';
import type { Loot } from './rules/raid.ts';

type Words = {
  /** At the start of the raid: Wren lends you one. */
  card: Item;
  /** Walking into him, or tapping him. */
  GUARD: string;
  /** The pouch is open: whether it would work from here. */
  HERE: { yes: string; no: string };
  /** The same, once it's out and can be used again. */
  OUT?: string;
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
  fire: {
    card: {
      name: "A fire can, on loan",
      about: "“There's one with a marshmallow on a STICK. He's had it four years. All he needs is a fire. Not ON him. NEAR him.”",
      note: "From Wren, for this raid. It takes no room, and she wants it back if you don't use it",
      paint: (g, p) => GADGET_ART.fire(g, p),
    },
    GUARD: "He has a marshmallow on a stick, and no fire. He's staying right here until there's one.",
    HERE: { yes: "Light it here, and he'd see it. He comes to the fire, so not right in front of his cupboard.", no: "He wouldn't see it from here. Light it closer to him." },
    SHOUT: "S'MORES!",
    UP: "“S'mores!” He only has the marshmallow. It's enough.",
    GONE: "He's off to the fire, and his cupboard is yours.",
  },
  cans: {
    card: {
      name: "Cans on a string, on loan",
      about: "“There's a best man in there, waiting for the wedding car. You know, with the CANS on the back? So: cans. Rattle them.”",
      note: "From Wren, for this raid. It takes no room, and she wants it back if you don't use it",
      paint: (g, p) => GADGET_ART.cans(g, p),
    },
    GUARD: "He's the best man. He's not going anywhere until he hears the wedding car, with the cans on the back.",
    OUT: 'The cans are down. Walk off a little, and rattle them when you like.',
    HERE: { yes: "He'd hear the cans from here. Put them down, walk off, and rattle them when you like.", no: "He wouldn't hear the cans from here. Put them down closer to him." },
    POINT: { yes: "He'd hear that, and come running. Rattle the cans?", no: "He's too far away to hear them. Rattle the cans anyway?" },
    SHOUT: "THE CAR!",
    UP: "“The car! They're HERE!” He straightens his tie. It falls off.",
    GONE: "He runs out to meet it, and his cupboard is yours.",
  },
  yoyo: {
    card: {
      name: "A bottle on a string, on loan",
      about: "“The doorman in there only moves for the secret knock. It's three knocks. It's not a very good secret. CLONK, CLONK, CLONK.”",
      note: "From Wren, for this raid. It takes no room, and she wants it back if you don't use it",
      paint: (g, p) => GADGET_ART.yoyo(g, p),
    },
    GUARD: "A doorman. He only opens for the secret knock. You try one with your hand. “Somebody's at the WALL,” he says.",
    OUT: "He's counting. Throw it again, somewhere he can hear it land.",
    HERE: { yes: "Throw it three times, where he can hear it land. Not too close to his cupboard.", no: "He needs to hear it land three times. Get a bit closer to him first." },
    SHOUT: "COME IN!",
    UP: "“That's the knock!” Nobody has done it in four years.",
    GONE: "He goes to let you in, over there. His cupboard is yours.",
  },
  foil: {
    card: {
      name: "Your foil blanket, no loop needed",
      about: "“There's a gentleman in there who hasn't lain down in four years. Nothing was good enough. Show him the blanket! Let him TOUCH it.”",
      note: "The blanket is yours already, since you bought it. For this raid it takes no loop",
      paint: (g, p) => GOODS.foil(g, p),
    },
    GUARD: "He's dead on his feet, and he won't lie down just anywhere. He has looked at the floor. He has notes.",
    HERE: { yes: "Spread it here, and he'd come and lie on it. So not right in front of his cupboard.", no: "He wouldn't see it from here. Spread it closer to him." },
    SHOUT: "OOOH!",
    UP: "“Is that... QUILTED?” It isn't. He's too tired to check.",
    GONE: "He's off to lie down on it, and his cupboard is yours.",
  },
  flash: {
    card: {
      name: "A sample tile, on loan",
      about: "“Somebody in there is all dressed up for a PHOTO, and nobody has come to take it! One flash, and he sees spots. Be quick, and be NEAR.”",
      note: "From the shop, since you bought one. It's for this raid, takes no room, and goes back if you don't use it",
      paint: (g, p) => GADGET_ART.flash(g, p),
    },
    GUARD: "It's picture day. He has combed his hair. Both of them. He isn't moving until there's a flash.",
    HERE: { yes: "You're close enough. Flash the tile at him, then walk into the cupboard while he sees spots.", no: "Get closer first. He only sees spots for 3 turns, and by then you have to be at the cupboard." },
    POINT: { yes: "Flash him? He'll see spots for 3 turns. Walk into the cupboard before he's done.", no: "That's somebody else. The one who wants his picture taken is at the cupboard." },
    SHOUT: "CHEESE!",
    UP: "“Cheese!” He sees nothing but spots, and holds the smile. You have 3 turns to reach past him.",
    GONE: "",
  },
};
/** Aiming the tile, with somebody else about as well. */
export const AIM_FLASH = 'Tap the one at the cupboard. He wants his picture taken.';
/** One knock, and two. At the third he's off. */
export const KNOCKS = ['', '“One,” says the doorman. He leans a little closer.', '“Two.” He has his hand on a door that isn\'t there.'];
/** What's said when you've reached past somebody who's still there. */
export const PAST: Partial<Record<Lesson, string>> = { foam: LESSON_WORDS.foam.UP, flash: "He's still smiling at where the camera was. You reach right past him, and his cupboard is open." };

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
  if (STAYS_PUT.includes(item)) return stock(g, p, bare ? null : prize), GUARDS[item](g, p); // he's still there, sure that nothing happened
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
  fire: (g, p) => standing(g, p, 'fire'),
  cans: (g, p) => standing(g, p, 'cans'),
  yoyo: (g, p) => standing(g, p, 'yoyo'),
  foil: (g, p) => standing(g, p, 'foil'),
  flash: (g, p) => standing(g, p, 'flash'),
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
  },  /** A scout's scarf, and a marshmallow on a stick. */
  fire(g, p) {
    poly(g, p.red, -8, -8, 8, -8, 0, 1);
    oval(g, '#7a5a36', 0, -19.5, 13, 3.2);
    poly(g, '#8f6b42', -7, -20, -4, -28, 4, -28, 7, -20);
    line(g, p.trunk, 1.8, () => { g.moveTo(14, 2); g.lineTo(21, -18); });
    box(g, '#2f2635', 16.4, -27, 10, 10.5, 3.5);
    box(g, '#fff6dc', 17.6, -25.8, 7.6, 8, 2.6);
  },
  /** A top hat, a bow tie, and a flower. */
  cans(g, p) {
    box(g, '#2f2635', -8, -35, 16, 16, 1.5);
    box(g, '#2f2635', -13, -20.5, 26, 3.4, 1.5);
    box(g, p.cream, -8, -24, 16, 3);
    poly(g, p.cream, -5, -7, 5, -7, 0, 6);
    poly(g, p.red, -7, -9.5, 0, -6.5, 7, -9.5, 7, -3, 0, -6, -7, -3);
    dot(g, p.gold, -7.5, 1, 2.6);
  },
  /** A round hat with a strap, and two rows of buttons. */
  yoyo(g, p) {
    box(g, p.red, -9, -28, 18, 9, 2);
    box(g, p.gold, -9, -21.5, 18, 2.4);
    dot(g, p.gold, 0, -29, 2);
    box(g, p.red, -7, -6, 14, 12, 2);
    for (const x of [-3.5, 3.5]) for (const y of [-3, 1, 5]) dot(g, p.gold, x, y, 1.4);
  },
  /** A sleeping mask, pushed up, and a pillow under his arm. */
  foil(g, p) {
    box(g, p.teal, -11, -22.5, 22, 6, 3);
    for (const x of [-5, 5]) line(g, p.cream, 1.3, () => { g.moveTo(x - 2.6, -20); g.quadraticCurveTo(x, -17.4, x + 2.6, -20); });
    for (const x of [-2.5, 6]) box(g, p.zombie, x - 4.5, -18, 9, 4.6); // heavy eyelids
    box(g, '#2f2635', 7.4, -7.6, 17, 13, 4);
    box(g, p.cream, 8.6, -6.4, 14.6, 10.6, 3.4);
  },
  /** A bow tie, both his hairs combed, and a smile he has been holding. */
  flash(g, p) {
    for (const k of [0, 3]) line(g, '#2f2635', 1.5, () => { g.moveTo(-9, -19 - k * 0.4); g.quadraticCurveTo(-1, -27 - k, 9, -19.5 - k * 0.5); });
    poly(g, p.red, -9, -7, 0, -3, 9, -7, 9, 2, 0, -2, -9, 2);
    dot(g, p.gold, 0, -2.5, 2);
    box(g, '#2f2635', -3.4, -10.6, 9.5, 4.2, 2);
    box(g, '#fff6dc', -2.4, -9.8, 7.5, 2.4, 1);
  },
};
export const paintLate = (g: Ctx, p: Palette, item: Lesson) => DRESSED[item](g, p);
