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
/** All but the bear bell, which isn't hers: what's said about that is in Bend's shop (src/towns/bend.ts). */
export const GADGET_WORDS: Record<Exclude<Gadget, 'bell'>, Made & { /** What its button on a raid is called when it's read out. */ use: string }> = {
  alarm: { name: 'Alarm clock', line: '“Put it down, walk away. Three turns later it screams, and every zombie nearby goes to turn it off.”', said: "“It's set. It's ALWAYS set. Don't shake it.”", use: 'Put the alarm clock down here:' },
  marbles: { name: 'Marbles', line: '“Glass from the bottle, steel from the scrap. The next zombie to step there goes DOWN.”', said: "“I tested them. On myself. That's all I'm saying about that.”", use: 'Spill the marbles here:' },
  soup: { name: 'Soup', line: "“Soup, in a bottle. One heart back, in the middle of a raid. It's beans. It's always beans.”", said: "“Don't ask what's in it. You GAVE me what's in it.”", use: 'Have the soup, for one heart:' },
  foam: { name: 'Foam bottle', line: '“Shake it, open it, and you\'re GONE. It\'s foam all around you, for six turns. Don\'t sneeze.”', said: "“Don't shake it. You shook it. EVERYBODY shakes it.”", use: 'Open the foam bottle here:' },
  // First drafts, like everything about these two
  rocket: { name: 'Bottle rocket', line: "“Point it ANYWHERE. Over a wall, I don't care. It goes up, it comes down, BANG. They all go and look.”", said: "“This end is UP. Keep it up. That's the whole manual. I wrote the manual.”", use: 'Point a bottle rocket somewhere:' },
  toy: { name: 'Toy car', line: "“Let go, and it drives off in a line. It sounds like somebody having fun. They HATE missing that.”", said: "“It only goes forward. That's the best thing about it. It's also the only thing about it.”", use: 'Let the toy car go:' },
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
  // With the still's fuel. First drafts
  'food+fuel': "“That's what it's made OF. You want to put it BACK? ...Actually, wait. I'm working on it.”",
  'scrap+fuel': "“I'm working on it. So far it's a can that's angry.”",
  'fuel+bat': "“A bat that's on FIRE? No. ...I'm working on it. I'm working on saying no.”",
  'fuel+rod': "“I'm working on it. You'd only get to go fishing once.”",
  'bottle+rod': "“A message in a bottle that you can reel back in. If it was a dumb message. I'm working on it.”",
};

/** On the raid's card in town: the bottles you bring, and what she made. It all has to fit there with everything else, so keep it short. */
export function bringing({ bottles, gadgets, better }: { bottles: number; gadgets: Record<Gadget, number>; better: Better[] }): string[] {
  const some = (n: number, one: string, more: string) => (n ? [`${n} ${n === 1 ? one : more}`] : []);
  const things = [...some(bottles, 'extra bottle', 'extra bottles'), ...some(gadgets.alarm, 'clock', 'clocks'), ...some(gadgets.marbles, 'bag of marbles', 'bags of marbles'), ...some(gadgets.soup, 'soup', 'soups'), ...some(gadgets.foam, 'foam bottle', 'foam bottles'), ...some(gadgets.rocket, 'rocket', 'rockets'), ...some(gadgets.toy, 'toy car', 'toy cars'), ...some(gadgets.bell, 'bear bell', 'bear bells')];
  const list = things.length > 1 ? `${things.slice(0, -1).join(', ')} and ${things.at(-1)}` : things[0];
  const [bat, rod] = [better.includes('bat'), better.includes('rod')];
  const gear = bat && rod ? 'Quiet bat, 4 casts.' : bat ? 'Your bat is quiet.' : rod ? 'Your rod has 4 casts.' : '';
  return [...(list ? [`You're bringing ${list}.`] : []), ...(gear ? [gear] : [])];
}

/** On a raid, in the strip. */
export const ON_RAID = {
  POUCH: 'A clock rings 3 turns after you put it down here. Marbles spill here, for the next zombie. Soup is one heart.',
  POUCH_FOAM: 'A clock rings 3 turns after you put it down. Marbles trip the next zombie. Soup is one heart. Foam hides you for 6 turns.',
  /** With a rocket, a toy car or a bell in there: a few words on each, as they don't all fit. */
  POUCHED: { alarm: 'The clock rings in 3 turns.', marbles: 'Marbles trip the next zombie.', soup: 'Soup is one heart.', foam: 'Foam hides you.', rocket: 'The rocket goes anywhere.', toy: 'Zombies follow the car.', bell: 'Clip the bell on from behind.' } satisfies Record<Gadget, string>,
  POUCH_ALL: 'Tap one to use it. The rocket, the car and the bell first show you where they would go.',
  /** Pointing one of those three, what it would do there, and the button that does it. `{}` is how many would come, of those you can see. */
  POINT: {
    rocket: { aim: 'Tap any spot, even behind walls, to see who would come.', none: 'Nobody you can see would come to that. Launch it anyway?', one: 'One would hurry there, the one with the ring. Launch it?', many: '{} would hurry there, the ones with a ring. Launch it?', go: 'Launch' },
    toy: { aim: 'Swipe a way, or tap a line. It drives until something stops it.', none: 'Nobody you can see is near that line. Let it go anyway?', one: 'One would follow it, the one with the ring. Let it go?', many: '{} would follow it, the ones with a ring. Let it go?', go: 'Let go' },
    bell: { aim: 'Two of them! Swipe at the one who gets the bell.', none: 'Clip it on? Nobody you can see is near enough to follow yet.', one: 'Clip it on, and the one with the ring follows him around for 12 turns.', many: 'Clip it on, and the {} with a ring follow him around for 12 turns.', go: 'Clip it on' },
  },
  /** In a downpour. */
  POURS: "In this rain, nobody would hear it.",
  MISSED: { rocket: "It can't land there. Tap one of the dots.", toy: 'No room to drive that way. Try one of the gold lines.', bell: 'Nobody there to clip it on.' },
  BANG: { one: 'BANG! One goes to look.', many: 'BANG! {} go to look.', dark: "BANG! Something you can't see heard that.", none: 'BANG! And nobody came. Their loss.' },
  BANG_WET: 'It fizzles out, somewhere in all that rain. Nobody heard a thing.',
  LETGO: 'Vrrrrrr! Off it goes, and it is not looking back.',
  /** Whoever came along, the first time. */
  LETGO_MOOSE: "“I don't chase those. I'm a grown freaking cat. ...Is it coming back?”",
  LETGO_CUMIN: '“A cARF! A tiny cARF! I could CATCH that one!”',
  BUMPED: "The toy car is stuck, and won't admit it. It buzzes for 2 more turns.",
  SPENT: 'The toy car is out of fuel. It had a great day.',
  CLIPPED: "It's on. He hears a bell. He is going to find that bell.",
  UNCLIPPED: 'The bell falls off, and he stops looking for it. He was so close.',
  NOBODY: "The bell goes on a zombie right beside you, who hasn't noticed you. Come at one from behind.",
  WOUND: 'Tick. Tick. Tick. It rings in 3 turns. Be somewhere else.',
  RINGING: { heard: 'BRRRING! Zombies who hear it go to look.', quiet: "BRRRING! Nobody near enough to care, so far." },
  DROWNED: "It's ringing its heart out, and nobody can hear it in this rain.",
  STOPPED: 'The clock rattles to a stop. It did its best.',
  SPILLED: 'Marbles, everywhere. Step off, and let somebody else find them.',
  SLIPPED: { seen: "Whoops! It's flat on its back. Marbles 1, zombies 0.", dark: 'Out in the dark: a clatter, a thud, and a very long groan.' },
  SLURPED: "Beans, lukewarm. One heart back. Don't tell Wren it's good.",
  /** Why one can't be used. */
  NONE: { alarm: 'No alarm clocks left.', marbles: 'No marbles left. Well. No marbles left in the bag.', soup: 'No soup left.', foam: 'No foam left. You used it all being invisible.', rocket: 'No rockets left. What goes up is gone.', toy: 'No toy cars left. They all found a better life.', bell: 'No bells left. Somebody out there is wearing it.' } satisfies Record<Gadget, string>,
  SQUIRTED: "FWOOSH. You're somewhere in there. They'd have to bump into you.",
  WELL: "You're not hurt. Save the soup for when you're sorry you didn't.",
  HERE: "There's no room for that here. Try the next tile.",
};
