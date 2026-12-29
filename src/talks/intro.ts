// What's said in the intro (src/scenes/Intro.ts), one line for each shot in src/intro.ts, in the same order.
// Only words, so scripts/check.ts can go through them. First drafts: Matt hasn't approved these lines yet.
// The luggage is only ever luggage here: Dad tells you about the tracker himself, in his first call.

/** `ms`: how long the shot plays before the next, if you don't tap. */
export const INTRO: readonly { text: string; ms: number }[] = [
  { text: "You, Moose and a rental car. He's your dad's cat, and he's in charge.", ms: 4400 },
  { text: 'Forks, Washington. A quick stop for snacks.', ms: 3600 },
  { text: 'Chips. Tuna for Moose. Nobody looks out the window.', ms: 4400 },
  { text: '“Have a nice d...” The clerk bites the card reader.', ms: 3800 },
  { text: 'Moose bolts one way. The crowd takes you the other.', ms: 3800 },
  { text: "A logging truck drops its load on your rental. You'd said no to the insurance.", ms: 5000 },
  { text: "You grab your luggage and run for the woods. Nobody's in the woods. That's the point.", ms: 5000 },
  { text: 'Somewhere back in town, someone is looking for you, too.', ms: 5400 },
];
