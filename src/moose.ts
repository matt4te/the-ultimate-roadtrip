// What Moose says, and the cards for winning him over. The rules are in src/rules/moose.ts. First drafts, except the three cards and STARTLED, which Matt has approved.
import { box, dot, type Ctx, paintBowl, paintEyes, paintMoose, poly } from './art.ts';
import type { FriendLook } from './friends.ts';
import type { Item } from './item-card.ts';
import { FED, LEVELS, STORIES, TALKS } from './talks/moose.ts';

/** A card for each step, shown once it's done. */
export const STEPS: Record<'glimpse' | 'gift' | 'blink', Item> = {
  glimpse: {
    name: 'Two eyes, low down',
    about: 'Moose! He knew you, too. He was coming over, until something dead butted in.',
    note: 'On a later raid, pick up some food first, then find him again. He could turn up at any place you raid.',
    paint: (g) => paintEyes(g, 3.2),
  },
  gift: {
    name: 'Dinner, interrupted',
    about: "He's starving, and he let you get this close. Then they had to ruin it. He took the last bite with him.",
    note: 'On a later raid, get within 2 steps of him and wait 3 turns without a sound.',
    paint: paintBowl,
  },
  blink: {
    name: 'Moose',
    about: "“It's YOU! Three freaking visits, but it's you. Got any more of that stinking food?”",
    note: "Moose is back with you. He'll see himself to camp.",
    paint(g) {
      g.translate(0, 6);
      g.scale(1.45, 1.45);
      paintMoose(g, true);
    },
  },
};

/** What ends his first two visits: an arm through his gap by day, and a groan out of the dark by night. */
export const SCARED = {
  GLIMPSE: "Two eyes, low down... It's Moose! And he knows you.",
  GIFT: 'He digs right in. He must be starving.',
  ARM: 'An arm bursts through his gap in the wall!',
  GROAN: { day: "Something groans, and that's enough for him.", night: 'Something groans in the dark.' },
  OUTSIDE: 'Something groans, somewhere outside.', // once you've cleared the place
};
/** When a noise makes him hide, before he's won over: until you've met, he's only something small. */
export const STARTLED = {
  UNMET: 'Something small bolts. Noise brings them, and it knows it. Stay quiet and it might come back.',
  MET: 'Moose bolts. Noise brings them, and he knows it. Stay quiet and he might come back.',
};

/** On a raid with you. `{}` is what he found. */
export const ON_RAID = {
  OUT: { day: "“Fine, I'm coming. It's bright out here. It's freaking rude.”", night: "“Stay close. I can see way more than you, and I'm not freaking bragging.”" },
  RAIN: { day: "“I'm not walking in that. Turn around. I'm getting in the freaking bag.”", night: "“I'm getting in the bag. I can see way more than you, even from in here.”" },
  DANGER: ['“Something out there in the dark. It\'s not freaking even trying to be friendly.”', '“See that? No, you freaking don\'t. I do.”', '“Company. The smelly kind.”'],
  /** At the film museum, by night, when one near you isn't wax. */
  TELLS: ["“That one's not wax. Wax doesn't freaking BREATHE.”", '“See the one turning red? Dead. The stinking kind.”', "“Don't touch that one. It's looking at me. I'm looking at it.”"],
  SENT: '“In and out. Touch nothing. Be freaking quiet.”',
  FETCHED: '“Found {}. It wasn\'t freaking even hard.”',
  HOLDING: '“I\'ve got something for you, but your stinking bag is full.” Drop something to make room.',
  DELAYED: 'The noise makes Moose lie low in there. He\'ll take longer.',
  BOLTED: 'Moose bolts at the noise.',
  BACK: '“Freaking even. Warn me next time.”',
};

/** At camp, in turn. */
export const BY_DAY = [
  "“You call this a camp? There's freaking even pine needles in my pine needles.”",
  '“A squirrel looked at me. I didn\'t freaking even chase him. You owe me a treat.”',
  "“I'm not napping. I'm guarding. With my eyes shut.”",
];
export const BY_NIGHT = [
  "“Your dad said goodnight to me first. ME first. I'm not saying anything. I'm just saying.”",
  "“I can see everything out there. Trust me, you don't freaking want to.”",
  '“You breathe loud when you sleep. It\'s not freaking even snoring. Just loud.”',
];
export const IN_BASKET = [
  '“This basket is mine. It came with a bike. I didn\'t freaking even ask for the bike.”',
  "“If I fits, I sits. Don't freaking say it out loud, though.”",
  "“Wake me when we're moving. Or when there's stinking food.”",
];

/** The friend, for the panel at camp. What you talk about is in src/talks/moose.ts. */
export const MOOSE: FriendLook = {
  person: {
    name: 'Moose',
    paint(g, p) {
      // Hills, and a low sun behind him
      box(g, p.sky[2], -52, -62, 104, 124);
      dot(g, p.sky[3], 0, -14, 44);
      poly(g, p.leaf2, -52, 8, -26, -14, 4, 10, 30, -10, 52, 6, 52, 62, -52, 62);
      box(g, p.leaf, -52, 40, 104, 22);
      g.translate(0, 18);
      g.scale(2.3, 2.3);
      paintMoose(g);
    },
  },
  levels: LEVELS,
  talks: TALKS,
  stories: STORIES,
  fed: FED,
  cards: {
    2: {
      name: 'Used to you',
      about: "The trip was Dad's idea, and Moose is furious about it. He's coming home with you to say so in person.",
      note: 'He sits nearer to your tent now. Some mornings and evenings, he may leave you something.',
      paint: moosePicture,
    },
    3: {
      name: "Likes you (don't tell)",
      about: "Dad said sorry about the trip. Moose says he's still mad. He said it very quietly.",
      note: 'He sleeps right by your tent now, and the things he leaves you can be parts.',
      paint: moosePicture,
    },
    4: {
      name: 'Trusts you',
      about: "He told you about Forks. He'd like it known that the truck was very big.",
      note: 'He leaves you things more often now: about every other time you sleep.',
      paint: moosePicture,
    },
  },
};
function moosePicture(g: Ctx) {
  g.translate(0, 6);
  g.scale(1.45, 1.45);
  paintMoose(g, true);
}

/** On the docks' card, until you've heard about fish heads in the shop. A first draft: Matt hasn't approved it yet. */
export const FISH_HEADS = "“The shop sells fish heads. Toss them THOSE. Not my freaking lunch.”";
