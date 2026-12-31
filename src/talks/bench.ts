// What Wren says at her workbench. The rules are in src/rules/bench.ts, the panel in src/bench.ts. Matt has played it and agreed to the words.
// Everything here stands next to her picture, so keep a line under about 105 characters, or it won't fit on a small phone.
import type { Better } from '../rules/bench.ts';
import type { Gadget } from '../rules/gadgets.ts';

export const BENCH = {
  /** In the strip, until you've been to see it. */
  WAITS: "Wren has set up a table next to her toolbox. She's looking at you, and pretending she isn't.",
  /** The first time, before she hands you what the alarm clock takes. */
  FIRST: [
    '“This is my WORKBENCH. I found the table in the river. I found the river, too.”',
    "“You pick two things. I put them together. It's not magic, it's better. Magic doesn't have bolts.”",
    "“Here. One scrap, one part, from my own box. Don't lose them. I know exactly which ones they are.”",
  ],
  HELLO: [
    "“Pick two things. ANY two. I'll tell you if it's a bad idea.”",
    "“What are we making? Don't say a sandwich.”",
    "“The bench is open. It's always open. It's a table.”",
  ],
  /** Once you've been to the brewery, for as long as you have none of it. First draft, like the foam bottle's own lines. */
  FOAM: "“You smell like a brewery. That's IT. That's what was missing. One part, one bottle. Quick.”",
  /** With one thing picked. */
  AND: '“And...?”',
  FULL: "“You've got two. That's all the pockets I trust you with. Use one first.”",
};

type Made = { name: string; line: string; said: string };
export const GADGET_WORDS: Record<Gadget, Made & { /** What its button on a raid is called when it's read out. */ use: string }> = {
  alarm: { name: 'Alarm clock', line: '“Put it down, walk away. Three turns later it screams, and every zombie nearby goes to turn it off.”', said: "“It's set. It's ALWAYS set. Don't shake it.”", use: 'Put the alarm clock down here:' },
  marbles: { name: 'Marbles', line: '“Glass from the bottle, steel from the scrap. The next zombie to step there goes DOWN.”', said: "“I tested them. On myself. That's all I'm saying about that.”", use: 'Spill the marbles here:' },
  soup: { name: 'Soup', line: "“Soup, in a bottle. One heart back, in the middle of a raid. It's beans. It's always beans.”", said: "“Don't ask what's in it. You GAVE me what's in it.”", use: 'Have the soup, for one heart:' },
  foam: { name: 'Foam bottle', line: '“Shake it, open it, and you\'re GONE. It\'s foam all around you, for six turns. Don\'t sneeze.”', said: "“Don't shake it. You shook it. EVERYBODY shakes it.”", use: 'Open the foam bottle here:' },
};
/** `done`: once you have it. `about` and `note`: on its card. */
export const BETTER_WORDS: Record<Better, { name: string; line: string; done: string; about: string; note: string }> = {
  bat: { name: 'Quiet bat', line: "“Six layers of handlebar tape. Your hits go silent. The zombies don't. I can't tape those.”", done: "“It's as quiet as it gets. I hit my own toolbox with it. Moose didn't even wake up.”", about: 'Six layers of tape. She signed every one of them, so there are six WRENs in there.', note: 'On every raid, nothing hears your hits' },
  rod: { name: 'Geared rod', line: "“Two gears in the reel. One more cast, every raid. It's not a bike, but it's got gears, so it's mine.”", done: "“It's got gears. I can't give it MORE gears. I mean, I can. I shouldn't.”", about: 'It clicks when you reel it in. She says that is the sound of it being correct.', note: '4 casts on every raid, instead of 3' },
};

export const SANDWICH = { name: 'Sandwich', line: "“That's a sandwich with a bolt in it.”" };
/** What she can't make yet, by pairOf(). */
export const NOT_YET: Record<string, string> = {
  'food+parts': SANDWICH.line,
  'parts+bottle': "“I'm working on that one. It's all in my head. It's VERY good in my head.”",
  'food+scrap': "“I'm working on it. So far it's a can. It was a can when you gave it to me.”",
  'parts+bat': "“I'm working on it. A bat with a gear on it. I know what it IS. I don't know what it's FOR.”",
  'food+bat': "“I'm working on it. No, I'm not. That's just a sticky bat.”",
  'bottle+bat': "“I'm working on it. It worked once. It was very loud, and then I didn't have a bottle.”",
  'bat+rod': "“I'm working on it. You'd hit something far away. Then it would come back. With the zombie.”",
  'food+rod': "“That's fishing. You've invented fishing. I can't improve on fishing. I'm working on it.”",
  'scrap+rod': "“I'm working on it. Right now it only catches more scrap. Which is sort of genius, actually.”",
  // With the still's fuel. First drafts. The bottle rocket and the toy car come with the next gadgets
  'food+fuel': "“That's what it's made OF. You want to put it BACK? ...Actually, wait. I'm working on it.”",
  'scrap+fuel': "“I'm working on it. So far it's a can that's angry.”",
  'parts+fuel': "“I'm working on it. It has wheels. It's small. It goes, and then it doesn't come back.”",
  'bottle+fuel': "“I'm working on it. Going UP is done. I'm still working on where it comes down.”",
  'fuel+bat': "“A bat that's on FIRE? No. ...I'm working on it. I'm working on saying no.”",
  'fuel+rod': "“I'm working on it. You'd only get to go fishing once.”",
  'bottle+rod': "“A message in a bottle that you can reel back in. If it was a dumb message. I'm working on it.”",
};

/** On the raid's card in town: the bottles you bring, and what she made. It all has to fit there with everything else, so keep it short. */
export function bringing({ bottles, gadgets, better }: { bottles: number; gadgets: Record<Gadget, number>; better: Better[] }): string[] {
  const some = (n: number, one: string, more: string) => (n ? [`${n} ${n === 1 ? one : more}`] : []);
  const things = [...some(bottles, 'extra bottle', 'extra bottles'), ...some(gadgets.alarm, 'clock', 'clocks'), ...some(gadgets.marbles, 'bag of marbles', 'bags of marbles'), ...some(gadgets.soup, 'soup', 'soups'), ...some(gadgets.foam, 'foam bottle', 'foam bottles')];
  const list = things.length > 1 ? `${things.slice(0, -1).join(', ')} and ${things.at(-1)}` : things[0];
  const [bat, rod] = [better.includes('bat'), better.includes('rod')];
  const gear = bat && rod ? 'Quiet bat, 4 casts.' : bat ? 'Your bat is quiet.' : rod ? 'Your rod has 4 casts.' : '';
  return [...(list ? [`You're bringing ${list}.`] : []), ...(gear ? [gear] : [])];
}

/** On a raid, in the strip. */
export const ON_RAID = {
  POUCH: 'A clock rings 3 turns after you put it down here. Marbles spill here, for the next zombie. Soup is one heart.',
  POUCH_FOAM: 'A clock rings 3 turns after you put it down. Marbles trip the next zombie. Soup is one heart. Foam hides you for 6 turns.',
  WOUND: 'Tick. Tick. Tick. It rings in 3 turns. Be somewhere else.',
  RINGING: { heard: 'BRRRING! Zombies who hear it go to look.', quiet: "BRRRING! Nobody near enough to care, so far." },
  DROWNED: "It's ringing its heart out, and nobody can hear it in this rain.",
  STOPPED: 'The clock rattles to a stop. It did its best.',
  SPILLED: 'Marbles, everywhere. Step off, and let somebody else find them.',
  SLIPPED: { seen: "Whoops! It's flat on its back. Marbles 1, zombies 0.", dark: 'Out in the dark: a clatter, a thud, and a very long groan.' },
  SLURPED: "Beans, lukewarm. One heart back. Don't tell Wren it's good.",
  /** Why one can't be used. */
  NONE: { alarm: 'No alarm clocks left.', marbles: 'No marbles left. Well. No marbles left in the bag.', soup: 'No soup left.', foam: 'No foam left. You used it all being invisible.' } satisfies Record<Gadget, string>,
  SQUIRTED: "FWOOSH. You're somewhere in there. They'd have to bump into you.",
  WELL: "You're not hurt. Save the soup for when you're sorry you didn't.",
  HERE: "There's no room for that here. Try the next tile.",
};
