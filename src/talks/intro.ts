// What's said in the intro (src/scenes/Intro.ts), one line for each shot in src/intro.ts, in the same order.
// Only words, so scripts/check.ts can go through them. Matt has approved these lines.
// The luggage is only ever luggage here: Dad tells you about the tracker himself, in his first call.

/** `danger`: said in red. */
export const INTRO: readonly { text: string; danger?: boolean }[] = [
  { text: "You, Moose and a rental car. He's your dad's cat, and he's in charge." },
  { text: "You're on vacation. So far, Moose is unimpressed by eleven scenic views." },
  { text: 'Forks, Washington. A quick stop for snacks.' },
  { text: 'Chips. Tuna for Moose. Nobody looks out the window.' },
  { text: '“Have a nice d...” The clerk bites the card reader.' },
  { text: "They smash through the window, all teeth. You reach for Moose. They're in the way.", danger: true },
  { text: 'Moose bolts one way. The crowd takes you the other.' },
  { text: "A logging truck drops its load on your rental. You'd said no to the insurance." },
  { text: "You grab your luggage, and a bike nobody wants. The wheel's bent, so you carry it." },
  { text: "You run for the woods. Nobody's in the woods. That's the point." },
  { text: 'Somewhere back in town, someone is looking for you, too.' },
];
