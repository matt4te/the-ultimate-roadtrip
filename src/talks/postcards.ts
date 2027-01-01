// What Moose says on each town's postcard, by the town's name. Matt has approved these, except for Portland's, Bend's and Burns', first drafts.
// A town you can ride on from needs one, and its picture in src/postcard-art.ts. A line has to fit beside the stamp, so 75 letters at most.
export const POSTCARDS = {
  Forks: "“I wasn't lost. I was waiting. You took freaking forever.”",
  Aberdeen: '“It rained every stinking day. I\'d come back if they put a roof on it.”',
  Astoria: '“Came with zero dogs. Left with one. Nobody freaking even asked me.”',
  Portland: '“Two hundred bikes, and the kid needs EVERY tool. I freaking like her.”',
  Bend: '“Everything here has eyes. I had a staring contest. The freaking DEER won.”',
  Burns: "“A chair, a fan AND shade. So of course we freaking LEFT. I'm fine.”",
} as const;
export type CardTown = keyof typeof POSTCARDS;
export const hasCard = (name: string): name is CardTown => name in POSTCARDS;
