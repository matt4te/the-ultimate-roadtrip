// What's said about the favors people in town ask of you, and the things they want. The rules are in src/rules/favors.ts. First drafts.
// Nothing here may give Wren away: you can be asked before you've met her. What's in the strip stays under about 125 characters.
import { box, dot, line, oval, shape, type Ctx, type Palette } from './art.ts';
import type { Item } from './item-card.ts';
import { MITTEN_TRADER, RECORD_TRADER, type Person } from './people.ts';
import type { Favor, Warning } from './rules/favors.ts';

/** A mustard mitten, thumb on the left, around (0, 0). */
export function paintMitten(g: Ctx) {
  box(g, '#d99a2f', -8, 5, 16, 8, 2);
  oval(g, '#ffcf73', -9.5, -1, 3.4, 6, -0.55);
  box(g, '#ffcf73', -8, -14, 16, 20, 8);
  line(g, '#d9573f', 2.4, () => { g.moveTo(-7.6, -2); g.lineTo(7.6, -2); });
}
/** A bottle dynamo, with its lamp. */
export function paintDynamo(g: Ctx) {
  line(g, '#5b5365', 3, () => { g.moveTo(-5, 9); g.quadraticCurveTo(3, 15, 9, 3); });
  box(g, '#a99cab', -11, -6, 12, 17, 4);
  box(g, '#7d7288', -11, 0, 12, 3);
  box(g, '#5b5365', -8, -12, 6, 7, 2);
  dot(g, '#5b5365', 9, 0, 7.5);
  dot(g, '#ffe9a8', 10, 0, 5.4);
}

type FavorWords = {
  who: Person;
  /** What they say when they ask, one bubble at a time, and your reply at the end of it. */
  asks: string[]; reply: string;
  /** In the street: right after that, and then in turn until you have it. */
  asked: string; waits: string[];
  /** When you bring it, the card for that, and what you read once it's closed. */
  thanks: string[]; card: Item; after: { day: string; night: string };
  /** On the raid's card, and in the street once they've asked. */
  goal: string;
  /** What it's called: on its own, in the header, and when you find it. */
  thing: string; short: string; found: string;
  /** You tap the shelf it's on, and after a lost raid. */
  there: string; lost: string;
  paint: (g: Ctx, p: Palette) => void;
  /** How it sticks out of the shelf, on a raid: in tiles of 50, around its middle. `lamp`: where its light blinks, which you see in the dark too. */
  onShelf: (g: Ctx) => void; lamp?: [number, number];
};
export const FAVOR_WORDS: Record<Favor, FavorWords> = {
  mitten: {
    who: MITTEN_TRADER,
    asks: [
      '“You go into places. I have seen you go into places. Listen. I have the LEFT mitten.”',
      '“The right one is in the bookstore. Somebody is using it as a BOOKMARK.”',
      '“I do not want to know which page. ...I want to know a little which page.”',
    ],
    reply: '“One mitten. I\'ll look.”',
    asked: '“It is yellow. It looks like this one, but the other way.”',
    waits: [
      '“Any mitten news? ...I can wait. I have one warm hand.”',
      '“The bookstore. In a book, sticking out. It will look embarrassed.”',
      '“I tried to sleep. This hand slept. This one did not.”',
    ],
    thanks: [
      '“That is it. That is the RIGHT one. In both ways.”',
      '“Two mittens. So I am DONE with this business! I have waited years to say that.”',
      '“...Somebody just brought me one sock.”',
    ],
    card: { name: 'Two mittens', about: 'They were on page 212. You read a bit of it. It was just getting good.', note: 'For your trouble: 3 scrap', paint: (g) => { g.save(); g.translate(-13, 0); g.rotate(-0.18); g.scale(-1.35, 1.35); paintMitten(g); g.restore(); g.save(); g.translate(13, 0); g.rotate(0.18); g.scale(1.35, 1.35); paintMitten(g); g.restore(); } },
    after: { day: 'The mitten trader hangs up a line of socks, and falls asleep on the spot. Both hands are warm.', night: 'The mitten trader is in the sock business now. Both hands are warm.' },
    goal: "The mitten trader's other mitten is in the bookstore, sticking out of a book.",
    thing: 'the other mitten', short: 'Mitten',
    found: "The other mitten! Somebody was on page 212. You fold the corner down for them.",
    there: 'There it is: a yellow mitten, sticking out of a book. Walk into the shelf to take it.',
    lost: ' The mitten is back in its book.',
    paint: (g) => { g.scale(1.7, 1.7); paintMitten(g); },
    onShelf(g) {
      g.save();
      g.translate(2, -13);
      g.rotate(0.15);
      oval(g, '#2f2635', -9.5, -1, 5, 7.6, -0.55); // an outline, or it's lost among the books
      box(g, '#2f2635', -9.8, -15.8, 19.6, 24, 9);
      paintMitten(g);
      g.restore();
      box(g, '#fff6dc', -12, -5, 25, 5); // and the book it's in
      box(g, '#40608f', -13, -3, 27, 13, 1.5);
    },
  },
  dynamo: {
    who: RECORD_TRADER,
    asks: [
      '“I have sung this whole crate. Every side. I have to do the drums, and I am tired of the drums.”',
      '“So: a bike that plays records! I have the bike. I need a dynamo, the thing that makes the light go.”',
      '“The school had a bike workshop. Look for a little light. And hum something. It helps.”',
    ],
    reply: '“One dynamo. No humming.”',
    asked: '“No humming? ...Fine. I will hum for you. From here. Good luck!”',
    waits: [
      '“Any dynamo yet? I am on side B, and my voice is on side C.”',
      '“The school, up the street. It blinks. You cannot miss it. I would sing you the blink.”',
      '“I should be asleep by now. But the bass line will not do itself.”',
    ],
    thanks: [
      '“That is it! Hold this. Now I pedal, and...”',
      '“LISTEN! Those are the real drums! ...I was better. But I was not THAT much better.”',
    ],
    card: { name: 'A bike that plays records', about: 'The faster he pedals, the faster the song. He takes the slow ones uphill.', note: 'For your trouble: 2 food', paint: (g) => { g.scale(0.95, 0.95); g.translate(0, 26); paintRecordBike(g); } },
    after: { day: 'He plays you one whole song, and falls asleep on the handlebars. Come and listen at night.', night: 'There is music in the street, for as long as he can keep pedaling.' },
    goal: 'The record trader wants a dynamo from the school. Look for a little light on a rack.',
    thing: 'the dynamo', short: 'Dynamo',
    found: 'The dynamo! You give it a spin, and its light says hello.',
    there: 'There it is: a dynamo, and its little light. Walk into the rack to take it.',
    lost: ' The dynamo is back on its rack.',
    paint: (g) => { g.scale(1.9, 1.9); paintDynamo(g); },
    onShelf(g) {
      g.save();
      g.translate(-1, -11);
      g.scale(1.2, 1.2);
      dot(g, '#2f2635', 9, 0, 9.4);
      box(g, '#2f2635', -13, -14, 16, 27, 5);
      paintDynamo(g);
      g.restore();
    },
    lamp: [11, -11],
  },
};

/** Moose, on the map, when you're about to leave one unfinished. Approved. */
export const WARNINGS: Record<Warning, string> = {
  'mitten-asked': "“The mitten trader still has ONE warm hand. We're not coming back here. I'm just freaking saying.”",
  'mitten-got': "“That's the other mitten in your bag. The cold hand is still HERE. We're not coming back. I'm just freaking saying.”",
  'dynamo-asked': "“The record guy is still doing his own freaking drums. We're not coming back here. I'm just saying.”",
  'dynamo-got': "“You have the guy's dynamo, and he's still freaking HUMMING. We're not coming back here. I'm just saying.”",
  'both-asked': "“Two people back there are waiting on us. We're not coming back here. I'm just freaking saying.”",
  'both-got': "“Two people are waiting, and we have their stuff in the freaking CAR. We're not coming back. I'm just saying.”",
};

/** On its stand, with the record player over the back wheel. From the ground at (0, 0), facing left. */
export function paintRecordBike(g: Ctx) {
  oval(g, 'rgba(20,20,40,.3)', 0, 0, 30, 3.6);
  for (const x of [-18, 18]) {
    line(g, '#2f2635', 2.6, () => g.arc(x, -12, 10.5, 0, Math.PI * 2));
    line(g, '#a99cab', 0.9, () => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4 + 0.3; g.moveTo(x - Math.cos(a) * 9.5, -12 - Math.sin(a) * 9.5); g.lineTo(x + Math.cos(a) * 9.5, -12 + Math.sin(a) * 9.5); } });
  }
  line(g, '#d9573f', 3, () => { g.moveTo(-18, -12); g.lineTo(-13, -29); g.lineTo(5, -27); g.lineTo(0, -11); g.closePath(); g.moveTo(5, -27); g.lineTo(18, -12); g.lineTo(0, -11); });
  line(g, '#5b5365', 2.4, () => { g.moveTo(-13, -29); g.lineTo(-14, -35); g.lineTo(-20, -36); g.moveTo(5, -27); g.lineTo(6, -32); });
  box(g, '#3a2c38', 0, -34, 12, 3.6, 1.8);
  box(g, '#8a5f4a', 9, -33, 22, 6, 1.5); // the record player, and its horn
  oval(g, '#151228', 20, -34, 9.5, 2.6);
  oval(g, '#c08f62', 20, -34, 3, 0.9);
  shape(g, '#efb765', () => { g.moveTo(28, -35); g.quadraticCurveTo(31, -46, 23, -55); g.lineTo(37, -51); g.quadraticCurveTo(35, -42, 30, -34); });
  dot(g, '#ffe9a8', -21, -32, 2.6);
}
