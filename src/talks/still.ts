// What's said about the kettle behind the car, and the still Wren makes of it. The rules are in src/rules/still.ts, the panels in src/still.ts. Only words, so scripts/check.ts can go through them. All first drafts.
// What the kettle is for stays a surprise until it's built: nothing under KETTLE may say.
// What stands next to her picture has to stay under about 105 characters. The strip holds 125.
import { BREW_FOOD, BREW_JARS, FIRST_FOOD, MAX_JARS, STILL_PARTS } from '../rules/still.ts';

const WHEN = "It's ready after your next raid, or once you've slept.";

export const KETTLE_WORDS = {
  title: "Wren's kettle",
  /** In the strip, when you have the parts. */
  WAITS: "Wren keeps walking around the kettle. She's looking at it, and then at your parts.",
  /** In the strip, when you walk into it without them. */
  need: (parts: number) => `Wren: “It needs ${STILL_PARTS} parts. You have ${parts || 'none'}. That's all I'm saying. It's under control.”`,
  OFFER: `“${STILL_PARTS} parts. That's EXACTLY how many I need. Hand them over, and don't ask. It's under control.”`,
  GIVE: `Give her ${STILL_PARTS} parts`,
};

export const STILL_WORDS = {
  title: 'The still',
  CARD: {
    name: 'The still',
    about: "The kettle, on a bike trailer, with a fire under it. She has wanted to say what it's for since the mountains.",
    note: `It makes fuel out of food. The first brew takes ${FIRST_FOOD}, and fills the car`,
  },
  BUILT: "Wren: “It's a STILL! It turns dinner into fuel! Do you know how hard it was not to TELL you?”",
  FIRST: `“${FIRST_FOOD} food in, one full car out. It's not magic, it's better. Magic doesn't have a drain.”`,
  FIRST_SHORT: `“It takes ${FIRST_FOOD} food. I know that's dinner. The brewery has whole SACKS. It isn't picky.”`,
  FIRST_IN: `Wren: “Lid's on. Nobody touch it.” Blub. ${WHEN}`,
  /** Once the car runs, in turn. */
  HELLO: [
    `“${BREW_FOOD} food in, ${BREW_JARS} jars out. I label them all. The labels say ‘NOT SOUP’.”`,
    "“It'll take anything. Beans, grain, trail mix. It has opinions about pickles.”",
    "“Feed it, and it feeds us. Well. It feeds the bench. It's still very sweet.”",
  ],
  SHORT: `“It takes ${BREW_FOOD} food. It can't run on nothing. Nobody can. I've checked.”`,
  FULL: `“That's ${MAX_JARS} jars. That's the whole shelf. I'm not putting one on the FLOOR. There's a dog.”`,
  IN: `In it goes. Blub. ${WHEN}`,
  /** Tapped while it bubbles, in turn. */
  BREWING: [
    `Blub. Blub. ${WHEN}`,
    "Wren: “It isn't slow. It's THOROUGH.” It takes until you've been on a raid, or slept.",
    'It bubbles at you. It smells of toast, and a little of somebody having an idea.',
  ],
  /** In the strip, once it's done. */
  READY: 'The still has gone quiet, and the jar under it is full. Wren says nobody breathe. Tap the still.',
  READY_JARS: `The still has gone quiet. ${BREW_JARS} jars of fuel are ready. Tap it to get them.`,
  /** Before the engine starts. */
  POUR: [
    "“It's clear. Look at it. It's CLEAR. It's supposed to be clear. I read that it's supposed to be clear.”",
    "“Okay. It's in the car. Everybody think about a car that's running.”",
  ],
  STARTS: 'It coughs. It thinks about it. It STARTS!',
  RUNS: {
    name: 'The car runs',
    about: "Wren hugs the still, then the car, then says she didn't. Moose says he always believed in it. He did not.",
    note: `It never has to be filled again. From now on, ${BREW_FOOD} food makes ${BREW_JARS} jars of fuel, for Wren's workbench`,
  },
  JARS: "Wren: “Two jars. Don't shake them, don't drop them, and don't let Cumin carry them.”",
};
