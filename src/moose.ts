// What Moose says, and the cards for winning him over. The rules are in src/rules/moose.ts. First drafts: Matt hasn't approved these lines yet.
import { paintBowl, paintEyes, paintMoose } from './art.ts';
import type { Item } from './item-card.ts';

/** A card for each step, shown once it's done. */
export const STEPS: Record<'glimpse' | 'gift' | 'blink', Item> = {
  glimpse: {
    name: 'Two eyes, low down',
    about: 'Something small was watching you. You blinked, and it was gone.',
    note: 'On a later raid, pick up some food first, then find it again. It could turn up at any place you raid.',
    paint: (g) => paintEyes(g, 3.2),
  },
  gift: {
    name: 'A gift, accepted',
    about: 'A cat. A big one. He ate it all without taking his eyes off you, then left.',
    note: 'On a later raid, get within 2 steps of him and wait 3 turns without a sound.',
    paint: paintBowl,
  },
  blink: {
    name: 'Moose',
    about: "“Three freaking visits. You're slow, but you're quiet. Got any more of that stinking food?”",
    note: "Moose is with you now. He'll see himself to camp.",
    paint(g) {
      g.translate(0, 6);
      g.scale(1.45, 1.45);
      paintMoose(g, true);
    },
  },
};

/** On a raid with you. `{}` is what he found. */
export const ON_RAID = {
  OUT: { day: "“Fine, I'm coming. It's bright out here. It's freaking rude.”", night: "“Stay close. I can see way more than you, and I'm not freaking bragging.”" },
  DANGER: ['“Something out there in the dark. Not friendly.”', '“See that? No, you freaking don\'t. I do.”', '“Company. The smelly kind.”'],
  SENT: '“In and out. Touch nothing. Be freaking quiet.”',
  FETCHED: '“Found {}. You\'re welcome.”',
  HOLDING: '“I\'ve got something for you, but your stinking bag is full.” Drop something to make room.',
  DELAYED: 'The noise makes Moose lie low in there. He\'ll take longer.',
  BOLTED: 'Moose bolts at the noise.',
  BACK: '“Freaking even. Warn me next time.”',
};

/** At camp, in turn. */
export const BY_DAY = [
  "“You call this a camp? There's freaking pine needles in everything.”",
  '“A squirrel looked at me. I let him live. You owe me a stinking snack.”',
  "“I'm not napping. I'm guarding. With my eyes shut.”",
];
export const BY_NIGHT = [
  "“Your dad talks to me too, you know. Mostly static. Good listener.”",
  "“I can see everything out there. Trust me, you don't freaking want to.”",
  '“You breathe loud when you sleep. Not even freaking snoring. Just loud.”',
];
export const IN_BASKET = [
  '“This basket is mine. It came with a bike. Fine.”',
  "“If I fits, I sits. Don't freaking say it out loud, though.”",
  "“Wake me when we're moving. Or when there's stinking food.”",
];
