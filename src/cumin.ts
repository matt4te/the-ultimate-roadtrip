// What Cumin says, and the cards for winning him over. The rules are in src/rules/cumin.ts. First drafts: Matt has approved how he talks, but not these lines.
// His barks land inside words that already have the sound: scARFed, sARFdines, pARFect. Never the lines of any dog from a cartoon.
import { box, dot, oval, poly, type Ctx } from './art.ts';
import { paintCumin, paintCuminSide, paintWedged } from './cumin-art.ts';
import type { FriendLook } from './friends.ts';
import type { Item } from './item-card.ts';
import { helmetOn } from './rules/bike.ts';
import { theTrip } from './save.ts';
import { FED, LEVELS, STORIES, TALKS } from './talks/cumin.ts';

/** A card for each step, shown once it's done. */
export const CUMIN_STEPS: Record<'bored' | 'soothed' | 'joined', Item> = {
  bored: {
    name: 'The loud one',
    about: "“Best. Cat. EVER. Can he do it again? Can he do it in the ARFternoon?” His tag says Cumin. Moose would like it known that he wasn't hiding. He was up there on business.",
    note: "He's shaking behind some crates once it's dark. Come back on a night raid, with Moose",
    paint: (g) => paintCuminSide(big(g), 'run'),
  },
  soothed: {
    name: 'Not a word',
    about: "“I wasn't scARFed. The crates were. I was keeping them company.” Moose sat with him until the shaking stopped. It didn't happen, and you didn't see it.",
    note: 'Now come back by day, with Moose, and lead Cumin to the road. Bring food for the sea lions',
    paint: (g) => paintWedged(big(g), true, 'happy'),
  },
  joined: {
    name: 'Cumin',
    about: "“I'm coming with YOU? Me? This is the pARFect day. Do you have sARFdines? I'm stARFving.” Moose says it's fine. He says it's freaking fine.",
    note: 'You got him to the road with Moose, so Cumin is yours. He has run ahead to camp, in what he thinks is the right direction',
    paint: (g) => paintCumin(big(g)),
  },
};
function big(g: Ctx) {
  g.translate(-3, 9);
  g.scale(1.35, 1.35);
  return g;
}

/** What Moose says as you set out: by how far you've got with him, by day and by night. */
export const HELLO: Record<0 | 1 | 2, { day: string; night: string }> = {
  0: {
    day: "“One of those sea lions has EARS. And a tail. I don't like how it's freaking looking at me.”",
    night: "“The big one with the ears is asleep. Good. He only plays by day. Let's keep it that way.”",
  },
  1: {
    day: "“The dog's asleep. He's all freaking noise by day. You should hear him after dark. I mean, I don't care.”",
    night: "“Hear that? He's crying, behind those crates. Somebody should do something. Not ME, obviously.”",
  },
  2: {
    day: "“There's the dog, back with his stinking sea lions. Toss them something, and walk me to the road. He'll follow. They always do.”",
    night: "“He's out cold. We'd never get him to the freaking road like that. Come back by day.”",
  },
};

export const AT_DOCKS = {
  /** Once you're close enough to see what he is: without Moose, at the wrong time, and when there's something to do. */
  ALONE: ["That's no sea lion. It's a big tan dog, asleep in the pile. He sniffs your sleeve: it smells of cat. If only you'd brought one.", 'Something big is shaking behind those crates. The dog! He looks past you, for the cat. Bring Moose along.', "It's the dog, back with his sea lions. He looks past you, for Moose, and lies down again. Bring him along."],
  ASLEEP: ["That's no sea lion. It's a big tan dog, fast asleep. He might be more fun by day.", "The dog, worn out and fast asleep. By night, he isn't so brave.", 'The dog, fast asleep between his sea lions. He follows Moose by day.'],
  SHAKING: 'The dog is behind those crates, shaking. Get right beside him, with no zombies in the blue ring, and Moose might go in.',
  TORN: "There's the dog, with his sea lions. Toss them some food, and he'll come after Moose.",
  CHASE: '“CAT! A CAT! For ME?!” The dog goes for Moose, and Moose goes up a post!',
  WOOF: { heard: "“Come down! We're having a pARFty!” Zombies go to look. Loot while he's loud.", quiet: "“Come down! We're having a pARFty!” Nothing heard him, somehow." },
  SITS: "Moose sighs, squeezes in behind the crates, and sits. Stay close, keep quiet, and keep the zombies off the blue planks.",
  CALMER: ['“Is it dARFk out there? Don\'t tell me.” 3 more safe turns.', '“The cat is wARFm.” 2 more safe turns.', "The shaking has nearly stopped. 1 more safe turn."],
  /** Moose isn't in there yet. */
  NOT_YET: { zombie: "“I'm not going in with one of THOSE on the freaking planks.” Get the zombies out of the blue ring first.", noise: "“Freaking noise.” Moose waits until it's quiet.", far: '' },
  WAITS: { zombie: "A zombie's on his planks, and he's shaking again. Get rid of it, or lure it off.", noise: 'He jumps at the noise. The count waits until it\'s quiet.', far: "“Where did you GO?” Stay within 2 steps of him." },
  FOLLOWS: '“Oh boy. Cat!” He comes after Moose. Lead him to the road, and round the gold tiles.',
  STRAYS: '“My sea lions! I hARFly saw you there!” Toss them food, and he\'ll remember Moose.',
  /** The last step: what to do, as the raid starts, and what's written on the road. */
  GOAL: 'Lead Cumin here, to the road. He follows Moose, but any sea lion he comes near calls him over. Toss it food, and he follows again.',
  ROAD: 'Bring Cumin here',
  /** You're on the road, and he isn't with you yet: why not. */
  NOT_HERE: {
    lion: "This is the road, but a sea lion has Cumin. Toss it some food, and he'll come after Moose.",
    hungry: "This is the road, but a sea lion has Cumin, and you've no food to toss. There may be more around here.",
    moose: "This is the road. Wait here: Cumin is after Moose, and he's yours once he's within 2 steps of you.",
    hiding: "This is the road, but Moose is hiding, so Cumin has nobody to follow. Wait until he's back.",
    far: 'This is the road, but Cumin has lost Moose. Go back until Moose is within 6 steps of him.',
  },
  HERE: 'You did it: all three of you, on the road. Cumin sits down, very pleased with everyone.',
  /** Leaving without him. */
  WITHOUT: "Cumin isn't with you. He'll be back with his sea lions next time.",
  LEFT: "The dog is no longer interested. He flops down, right where he is.",
  UP: "Moose is still up that post. He'll find his own way back, and he'll have opinions.",
};

/** On a raid with you, once he's yours. */
export const ALONG = {
  OUT: { day: "“A raid! With YOU! Point me at something. I'll chARFge ANYTHING.”", night: "“It's dARFk. It's fine. I'm fine. Is that your leg? I'm keeping it.”" },
  CHARGE: '“COMING THROUGH!”',
  BRAVE: "“A snack? I'm not scARFed of ANYTHING!”",
  FLAT: { one: 'One goes flat for 5 turns. One hit finishes it.', many: '{} go flat for 5 turns. One hit finishes each.', none: 'He hits nothing, very hard.' },
  HEARD: 'Others heard that.',
  LIONS: 'The sea lion rolls out of his way. They know him.',
  /** By night: something's near, and then it's nearer. He never knows where. */
  NERVOUS: { 1: ['He whines. Something is within 5 steps, and he can\'t say where.', "“Did you hear that? I hARFly heard it. But I heard it.” Something's within 5 steps."], 2: ['He presses against your leg, shaking. Something is within 3 steps.', "“It's close. It's close. I'm being very quiet. ARF. Sorry.” Within 3 steps."] },
  EASED: ['He stops shaking. Whatever it was, it has gone off.', '“I wasn\'t scARFed. I was stARFing to be, and then I stopped.”'],
  /** At the film museum, when one near you isn't wax. */
  TELLS: ['He whines at the figure turning red. That one isn\'t wax.', "“That one smells like the bad ones. The rest smell like birthday cARFds.”"],
  AIM: { day: 'Swipe a way, or tap it, and he charges down it. Zombies in it go flat, but it\'s loud.', night: "One food from your bag, and he'll be brave for one charge. Swipe a way, or tap it." },
  NO_ROOM: "There's no room for him to run that way.",
  NOWHERE: "There's nowhere for him to run from here.",
  AWAY: "He's on his way back to you. Give him a moment.",
  SCARED: "He won't charge in the dark. Find him some food, and he'll be brave enough, once.",
  DONE: '“That was the pARFect amount of running.” He\'s done for this raid.',
};
/** What he and Moose say when they stay at camp, on the raid's card. */
export const STAYS = {
  cumin: { day: "“I'll guARFd the tent. From here. Until you're back. Are you back?”", night: '“Oh no. I have to stay by the wARFm fire. Oh no.”' },
  moose: { day: "“You're taking the DOG. To sneak. Freaking brilliant.”", night: "“The dog, in the dark. Sure. I'll be here, seeing everything.”" },
  alone: { day: "“Fine. Go alone. I wasn't freaking even awake.”", night: "“Alone, at night. I'm not worried. You're worried.”" },
};

/** At camp, in turn. */
export const DOG_BY_DAY = [
  "“I guARFded the camp. A leaf came. I told it to leave. It's a leaf, so it was already leaving.”",
  '“The cat looked at me TWICE today. We\'re best friends. He doesn\'t know yet.”',
  '“Is it lunch? It smells like lunch. It might be me.”',
];
export const DOG_BY_NIGHT = [
  "“I'm not scARFed of the dARFk. I'm just sitting very close to the tent. For the tent.”",
  '“Did you hear that? That was me. Okay. Did you hear THAT?”',
  '“There used to be a lot of big wet friends to sleep on. This is nice too. Is that your foot?”',
];

/** The friend, for the panel at camp. What you talk about is in src/talks/cumin.ts. */
export const CUMIN: FriendLook = {
  person: {
    name: 'Cumin',
    paint(g, p) {
      // The river, with some friends of his on a rock
      box(g, p.sky[2], -52, -62, 104, 124);
      dot(g, p.sky[3], 26, -34, 17);
      box(g, p.teal, -52, -6, 104, 68);
      for (const [x, y] of [[-44, 2], [30, 6], [-36, 18], [38, 22]]) box(g, 'rgba(255,255,255,.25)', x, y, 14, 2, 1);
      oval(g, p.rock, -40, -5, 17, 5);
      for (const [x, y] of [[-46, -9], [-35, -10]]) { oval(g, '#6a4a40', x, y, 7, 3.6); oval(g, '#6a4a40', x + 5, y - 4, 2.8, 4.4, 0.3); }
      poly(g, p.leaf, -52, 40, 52, 34, 52, 62, -52, 62);
      g.translate(0, 26);
      g.scale(2.05, 2.05);
      paintCumin(g, 'happy', helmetOn(theTrip()));
    },
  },
  levels: LEVELS,
  talks: TALKS,
  stories: STORIES,
  fed: FED,
  cards: {
    2: {
      name: 'Scared of the dark',
      about: "“I'm not scARFed of the tent any more! I went IN it. There's a pillow in there. The dark is still very big, though.”",
      note: 'Some mornings and evenings, he may leave you something. It may even be useful.',
      paint: (g) => paintCumin(big(g), 'happy', helmetOn(theTrip())),
    },
  },
};
