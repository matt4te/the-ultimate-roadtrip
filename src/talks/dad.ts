// Dad's calls: the ones you have to hear (src/rules/calls.ts). Only words, so scripts/check.ts can go through them. What he says on other days is `radio` in each town's file.
// He can't hear you, so he never answers you. He knows what the trackers show him: two dots, and which town they're in.
// Lines have to fit beside his picture at 375 wide: about 125 letters. `{name}` is yours.
import type { CallId } from '../rules/calls.ts';

export type Call = { lines: readonly string[]; tip: string };

export const HELLO: Call & { card: { name: string; about: string } } = {
  lines: [
    "“kssh... testing. This is Dad, at home in St. Augustine. I'm okay. I'm calling every channel there is.”",
    "“{name}, I put a tracker in your luggage. Don't be mad. My map says you're in Forks, Washington.”",
    "“Moose has one in his collar. He's in Forks too. But your dots aren't together, and I don't like that.”",
    "“I can't hear you. I don't know if you can hear me. So let's try something.”",
    "“There's a gas station in town. Go there. If your dot moves, I'll know.”",
  ],
  card: { name: 'Dad', about: "He's at home in St. Augustine, watching two dots on a map." },
  tip: 'Go to the gas station, so he knows you can hear him',
};

export const MOOSE_BACK: Call & { card: { name: string; about: string } } = {
  lines: [
    "“Your dots are together. They're TOGETHER! You found him!”",
    "“Moose! Buddy! If you're listening, I freaking even LOVE you!”",
    'Moose turns his back on the radio.',
    "“I bet he's ignoring me. He'll tell you why. Let him. He talks more than he lets on.”",
  ],
  card: { name: 'Moose has opinions', about: 'He has things to say, and most of them are complaints.' },
  tip: 'Tap Moose to talk. He has something new each day and each night, and it brings you closer.',
};

/** Each town's goals, in the order of TOWNS (src/rules/journey.ts). The list of them comes up after it, with the tip. */
export const GOALS: readonly Call[] = [
  {
    lines: [
      "“You went! Your dot went to the gas station! You can HEAR me! ...Okay. I'm not crying. It's the static.”",
      "“Now find Moose. His dot goes round and round town. It only says ‘Forks’, so look anywhere there's food.”",
      '“Then find something with wheels, pack all the food you can, and come home. Both of you.”',
      "“I'll be on every night. That's when the signal's best. Love you, kid. Go find my cat.”",
    ],
    tip: 'Check the radio at night. A ! means Dad has something you need to hear.',
  },
  {
    lines: [
      "“Two dots in Aberdeen! You did it! It rains there, {name}. Keep Moose dry. He won't thank you.”",
      '“Someone on here says the drawbridge is stuck in the air, and the crank is somewhere in the sawmill.”',
      "“It's too far for a bike from there. Find something with a roof, and pack more food this time.”",
    ],
    tip: 'This list is in the menu, and at the road out',
  },
];

export const callFor = (id: CallId): Call => (id === 'hello' ? HELLO : id === 'moose' ? MOOSE_BACK : GOALS[Number(id.slice(4))]);
