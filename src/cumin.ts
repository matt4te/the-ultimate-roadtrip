// What Cumin says, and the cards for winning him over. The rules are in src/rules/cumin.ts. First drafts: Matt has approved how he talks, but not these lines.
// His barks land inside words that already have the sound: scARFed, sARFdines, pARFect. Never the lines of any dog from a cartoon.
import type { Ctx } from './art.ts';
import { paintCumin, paintCuminSide, paintWedged } from './cumin-art.ts';
import type { Item } from './item-card.ts';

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
    note: 'Cumin is yours. He has run ahead to camp, in what he thinks is the right direction',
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
  LEFT: "The dog is no longer interested. He flops down, right where he is.",
  UP: "Moose is still up that post. He'll find his own way back, and he'll have opinions.",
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
