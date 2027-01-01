// Packing for a raid, in words, and the scene where Wren makes the belt. The rules are in src/rules/pack.ts, the panel in src/pack.ts. First drafts: Matt hasn't approved these yet.
// What they say stands next to a picture, so keep a line under about 105 characters.
import { BAT_HITS, POLES } from '../rules/raid.ts';
import { CASTS } from '../rules/rod.ts';
import { EXTRA_CASTS } from '../rules/bench.ts';
import type { Hand, LoopId } from '../rules/pack.ts';
import type { Mate, Trip } from '../rules/trip.ts';

type Says = { who: 'moose' | 'cumin' | 'wren'; text: string };
const moose = (text: string): Says => ({ who: 'moose', text });
const cumin = (text: string): Says => ({ who: 'cumin', text });
const wren = (text: string): Says => ({ who: 'wren', text });
const BELT = [
  wren("“You brought EVERYTHING. To sneak. I counted: that's one clank for every step.”"),
  wren('“So I made you a belt. It has three loops. Your hand gets one thing, and the rest stays home.”'),
];

export const CLANKS = ['CLANK', 'clonk', 'CLANK', 'ting', 'CLANK'];
/** With everything on you, on the way to the first raid here. By who's coming along. */
export const CLANKING: Record<Mate, Says[]> = {
  moose: [
    moose('“Clank. Clank. CLANK. You sound like a freaking kitchen falling down a freaking hill.”'),
    moose('“And I ride in the backpack. WITH the kitchen. I have had ENOUGH.”'),
    ...BELT,
    moose('“Which loop is mine?”'),
    wren("“Cats don't need a loop. Cats just come along.”"),
    moose("“Correct. I'm not luggage. Finally, somebody freaking even gets it.”"),
  ],
  cumin: [
    cumin("“You're a pARFade! A whole pARFade! Do the loud bit again! It's ALL the loud bit!”"),
    moose("“I can hear you from CAMP. And today the DOG is the quiet one. I have had freaking ENOUGH.”"),
    ...BELT,
    cumin('“Do I go in a loop? I can hold on with my TEETH!”'),
    wren("“Dogs don't need a loop. Dogs just come along.”"),
  ],
  nobody: [
    moose("“I can hear you from CAMP. You sound like a freaking kitchen falling down a freaking hill.”"),
    moose('“You left me home so you could sneak. THAT is sneaking? I have had ENOUGH.”'),
    ...BELT,
    moose("“Three loops, and not one is for me. I'm not hurt. I'm stinking BUSY.”"),
  ],
};
export const BELT_CARD = {
  name: 'A belt with 3 loops',
  about: 'It was an inner tube until this morning. She signed the buckle, on the inside, where only you know.',
  note: 'One thing in your hand, three on your belt. Your bag, 3 bottles and a friend always come along',
};

export const PACK = {
  TITLE: 'What comes along?',
  START: 'One thing for your hand, and up to 3 for your belt. The rest stays home.',
  FULL: 'All 3 loops are taken. Tap something on your belt to leave it home.',
  HOME: 'That stays home, then.',
  DARK: "No light on your belt: you'll only see the tiles right beside you.",
};

export const HAND_NAMES: Record<Hand, string> = { bat: 'Bat', poles: 'Poles' };
export const loopName = (t: Trip, id: LoopId) =>
  id === 'light' ? (t.gear.includes('lamp') ? 'Lamp' : 'Light') : id === 'coat' ? 'Coat' : id === 'rod' ? 'Rod' : id === 'foil' ? 'Foil' : id === 'bottles' ? `Bottles ${t.bottles}` : `${{ alarm: 'Clock', marbles: 'Marbles', soup: 'Soup', foam: 'Foam', rocket: 'Rocket', toy: 'Car', bell: 'Bell', cans: 'Cans', yoyo: 'Yo-yo', fire: 'Fire', flash: 'Tile' }[id]} ${t.gadgets[id]}`;

/** What it does, once you tap it. Two rows at most. */
export const handLine = (t: Trip, hand: Hand) => (hand === 'poles'
  ? `A shove sends a zombie ${POLES.back} steps back and flat for ${POLES.flat} turns, without a sound. No hits.`
  : `Good for ${BAT_HITS + (t.gear.includes('bat') ? 5 : 0)} hits${t.better.includes('bat') ? ', and nothing hears them' : ''}.`);
export function loopLine(t: Trip, id: LoopId) {
  const many = (n: number, one: string) => (n > 1 ? `${n} of them in one loop: ${one}` : `${one[0].toUpperCase()}${one.slice(1)}`);
  if (id === 'light') return t.half % 2 ? `${t.gear.includes('lamp') ? 'You see 2 steps farther than with an ordinary light.' : t.gear.includes('light') ? 'You see a step farther than with an ordinary light.' : 'The light you set out with.'} Without it, only the tiles beside you.` : "It's daytime. The sun does this for free.";
  if (id === 'coat') return 'One extra heart, the yellow one.';
  if (id === 'rod') return `${CASTS + (t.better.includes('rod') ? EXTRA_CASTS : 0)} casts, up to 3 steps away. Vending machines too, for no heart.`;
  if (id === 'foil') return `Spread it out, and the first zombie on it takes a nap. ${t.better.includes('foil') ? 'Pull it back, and do that again.' : 'Once a raid.'}`;
  if (id === 'bottles') return `${t.bottles} more to throw, on top of the 3 you always bring.`;
  return many(t.gadgets[id], { alarm: 'it rings after 3 turns, and zombies go to look.', marbles: 'the next zombie to step there falls flat.', soup: 'one heart back, in the middle of a raid.', foam: 'a patch of foam to hide in, for 6 turns.', rocket: 'a loud bang on any spot, even over a wall.', toy: 'it drives off in a line, and zombies follow.', bell: 'clip it on a zombie, and the others follow him.', cans: 'put them down, and rattle them 3 times from anywhere.', yoyo: 'a bottle you throw 3 times, and pull back.', fire: t.half % 2 ? 'it lights up a room, and cold zombies lie down by it.' : 'it lights up a room at night. By day it stays shut.', flash: 'flash a zombie across the room, and it sees nothing for 3 turns.' }[id]);
}

/** On the raid, with the poles in your hand. */
export const POLING = {
  TIPPED: ["Poke, whoosh, flop. It's down for a bit, and nothing heard it.", 'Over it goes, without a sound. It has already forgotten why it was angry.', 'Two steps back and flat on its back. Very good poles.'],
  WISE: "It's wise to the poles, for now. Try again in a few turns, or go around.",
};
