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
  /** Once you've been to the ball of string, until she has made something of it. First draft, like everything about string. */
  STRING: "“Is that STRING? From the PORCH? I've had ideas about string since I was six. Put it with something.”",
  /** With one thing picked. */
  AND: '“And...?”',
  FULL: "“You've got two. That's all the pockets I trust you with. Use one first.”",
};

type Made = { name: string; line: string; said: string };
/** All but the bear bell and the sample tile, which aren't hers: what's said about those is in Bend's and Burns' shops (src/towns/). */
export const GADGET_WORDS: Record<Exclude<Gadget, 'bell' | 'flash'>, Made & { /** What its button on a raid is called when it's read out. */ use: string }> = {
  alarm: { name: 'Alarm clock', line: '“Put it down, walk away. Three turns later it screams, and every zombie nearby goes to turn it off.”', said: "“It's set. It's ALWAYS set. Don't shake it.”", use: 'Put the alarm clock down here:' },
  marbles: { name: 'Marbles', line: '“Glass from the bottle, steel from the scrap. The next zombie to step there goes DOWN.”', said: "“I tested them. On myself. That's all I'm saying about that.”", use: 'Spill the marbles here:' },
  soup: { name: 'Soup', line: "“Soup, in a bottle. One heart back, in the middle of a raid. It's beans. It's always beans.”", said: "“Don't ask what's in it. You GAVE me what's in it.”", use: 'Have the soup, for one heart:' },
  foam: { name: 'Foam bottle', line: '“Shake it, open it, and you\'re GONE. It\'s foam all around you, for six turns. Don\'t sneeze.”', said: "“Don't shake it. You shook it. EVERYBODY shakes it.”", use: 'Open the foam bottle here:' },
  // First drafts, like everything about these two
  rocket: { name: 'Bottle rocket', line: "“Point it ANYWHERE. Over a wall, I don't care. It goes up, it comes down, BANG. They all go and look.”", said: "“This end is UP. Keep it up. That's the whole manual. I wrote the manual.”", use: 'Point a bottle rocket somewhere:' },
  toy: { name: 'Toy car', line: "“Let go, and it drives off in a line. It sounds like somebody having fun. They HATE missing that.”", said: "“It only goes forward. That's the best thing about it. It's also the only thing about it.”", use: 'Let the toy car go:' },
  // First drafts, like everything with string
  cans: { name: 'Cans on a string', line: "“Put the cans down and walk off. Pull when YOU want. They rattle, and every zombie nearby goes to see.”", said: "“Hold one to your ear. I'll talk in the other one. ...You didn't say OVER. You have to say OVER.”", use: 'Put the cans down here:' },
  yoyo: { name: 'Bottle on a string', line: '“You throw it, it goes CLONK, you pull it back. Three throws. Then the string has had enough.”', said: '“I tested it off the roof of the barn. Cumin brought it back before I could pull.”', use: 'Throw the bottle on a string:' },
  fire: { name: 'Fire can', line: '“A can with a fire IN it. It lights up a whole room. Out here they get cold, so they come and lie down.”', said: "“Don't touch it. I know it isn't lit. It's for practice.”", use: 'Light the fire can here:' },
};
/** `done`: once you have it. `about` and `note`: on its card. */
export const BETTER_WORDS: Record<Better, { name: string; line: string; done: string; about: string; note: string }> = {
  bat: { name: 'Quiet bat', line: "“Six layers of handlebar tape. Your hits go silent. The zombies don't. I can't tape those.”", done: "“It's as quiet as it gets. I hit my own toolbox with it. Moose didn't even wake up.”", about: 'Six layers of tape. She signed every one of them, so there are six WRENs in there.', note: 'On every raid, nothing hears your hits' },
  rod: { name: 'Geared rod', line: "“Two gears in the reel. One more cast, every raid. It's not a bike, but it's got gears, so it's mine.”", done: "“It's got gears. I can't give it MORE gears. I mean, I can. I shouldn't.”", about: 'It clicks when you reel it in. She says that is the sound of it being correct.', note: '4 casts on every raid, instead of 3' },
  bag: { name: 'Drawstring bag', line: "“String round the top. Pull, and it's SHUT. The first time you get bitten, nothing falls out.”", done: "“It's shut. It's so shut. I tied a knot I invented. I can't do it again, so don't ask.”", about: "She tied the knot with her eyes closed, to see if she could. She could. Nobody has got it open at that end since.", note: 'On every raid, the first bite knocks nothing out of your bag' },
  foil: { name: 'Blanket on a leash', line: "“String on one corner. Pull, and it comes BACK. He stays asleep. I tried it on Cumin. Twice.”", done: "“It comes when you pull. That's more than Cumin does. Don't tell Cumin.”", about: 'She practiced on Cumin, who slept through all of it, and would like to know where his blanket went.', note: 'In a loop on your belt: pull it back from anywhere, and spread it out a second time' },
};

/** String and food. */
export const NECKLACE = { name: 'Necklace', line: "“That's a necklace.” It was a necklace. Cumin has eaten it. He says it was a very good necklace." };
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
  // With string, and with the bag. First drafts
  'food+string': NECKLACE.line,
  'parts+string': "“I'm working on it. It spins. It doesn't DO anything, it just spins. I've been watching it for an hour.”",
  'fuel+string': "“That's a fuse. I know what that is. I'm working on it. From over THERE.”",
  'string+bat': "“So you can't drop it? I'm working on it. Mostly it hits you in the knee.”",
  'string+rod': "“It HAS string. That's the whole rod. Take the string off and it's a stick.”",
  'food+bag': "“That's lunch. You've packed a lunch. I'm not even needed for this.”",
  'scrap+bag': "“A METAL bag. It'd be so strong. You'd be so loud. I'm working on the second part.”",
  'parts+bag': "“A bag with WHEELS. I want that more than you do. I'm working on it. I'm working on it so hard.”",
  'bottle+bag': "“You want a bottle holder? It's a bag. It holds bottles. I'm working on something harder.”",
  'fuel+bag': "“A bag that can FLY. ...No. I did the math. You'd get there. The bag wouldn't.”",
  'bat+bag': "“A bag you can hit things with. You can already do that. I've seen you do that.”",
  'rod+bag': "“It'd fish things right INTO the bag. I'm working on it. So far it mostly catches the bag.”",
  // With the foil blanket. First drafts
  'food+foil': "“That's a baked potato. Without the potato. I'm working on it. I'm working on getting a potato.”",
  'scrap+foil': "“Foil, with MORE metal. That's a roof. I'm working on it. You'd have to carry the roof.”",
  'parts+foil': "“A blanket that folds ITSELF. It works. It just won't stop. I had to sit on it.”",
  'bottle+foil': "“That's a very fancy bottle, for a very fancy party. I'm working on the party.”",
  'fuel+foil': "“Fire, and a blanket. One of those puts out the other one. I'm working on which.”",
  'bat+foil': "“A SHINY bat. They'd see you coming. They'd see THEMSELVES coming. I'm working on it.”",
  'rod+foil': "“You'd reel one in, and he'd be asleep, and then you HAVE him. I'm working on it.”",
  'bag+foil': "“It'd keep your lunch warm. That's not a raid thing, that's a lunch thing. ...I'm working on it.”",
  'bottle+rod': "“A message in a bottle that you can reel back in. If it was a dumb message. I'm working on it.”",
};

/** On the raid's card in town: the bottles you bring, and what she made. It all has to fit there with everything else, so keep it short. */
export function bringing({ bottles, gadgets, better }: { bottles: number; gadgets: Record<Gadget, number>; better: Better[] }): string[] {
  const some = (n: number, one: string, more: string) => (n ? [`${n} ${n === 1 ? one : more}`] : []);
  const things = [...some(bottles, 'extra bottle', 'extra bottles'), ...some(gadgets.alarm, 'clock', 'clocks'), ...some(gadgets.marbles, 'bag of marbles', 'bags of marbles'), ...some(gadgets.soup, 'soup', 'soups'), ...some(gadgets.foam, 'foam bottle', 'foam bottles'), ...some(gadgets.rocket, 'rocket', 'rockets'), ...some(gadgets.toy, 'toy car', 'toy cars'), ...some(gadgets.bell, 'bear bell', 'bear bells'), ...some(gadgets.cans, 'string of cans', 'strings of cans'), ...some(gadgets.yoyo, 'bottle on a string', 'bottles on strings'), ...some(gadgets.fire, 'fire can', 'fire cans'), ...some(gadgets.flash, 'sample tile', 'sample tiles')];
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
  POUCHED: { alarm: 'The clock rings in 3 turns.', marbles: 'Marbles trip the next zombie.', soup: 'Soup is one heart.', foam: 'Foam hides you.', rocket: 'The rocket goes anywhere.', toy: 'Zombies follow the car.', bell: 'Clip the bell on from behind.', cans: 'Rattle the cans from anywhere.', yoyo: 'The bottle comes back, twice.', fire: 'The fire can lights up a room.', flash: "Flash the tile, and one can't see." } satisfies Record<Gadget, string>,
  POUCH_ALL: 'Tap one to use it. The rocket, the car, the bell and the tile first show you where they would go.',
  /** Pointing one of those, what it would do there, and the button that does it. `{}` is how many would come, of those you can see. */
  POINT: {
    rocket: { aim: 'Tap any spot, even behind walls, to see who would come.', none: 'Nobody you can see would come to that. Launch it anyway?', one: 'One would hurry there, the one with the ring. Launch it?', many: '{} would hurry there, the ones with a ring. Launch it?', go: 'Launch' },
    toy: { aim: 'Swipe a way, or tap a line. It drives until something stops it.', none: 'Nobody you can see is near that line. Let it go anyway?', one: 'One would follow it, the one with the ring. Let it go?', many: '{} would follow it, the ones with a ring. Let it go?', go: 'Let go' },
    bell: { aim: 'Two of them! Swipe at the one who gets the bell.', none: 'Clip it on? Nobody you can see is near enough to follow yet.', one: 'Clip it on, and the one with the ring follows him around for 12 turns.', many: 'Clip it on, and the {} with a ring follow him around for 12 turns.', go: 'Clip it on' },
    flash: { aim: "Tap the one who gets it. It can't see for 3 turns.", none: "Flash it at this one, and it can't see for 3 turns. Not a sound, and it won't know what happened.", one: "This one's after you. Flash it, and it loses you, and can't see for 3 turns.", many: '', go: 'Flash' },
    rattle: { aim: '', none: 'Nobody you can see would come to that. Rattle the cans anyway?', one: 'One would go and look, the one with the ring. Rattle the cans?', many: '{} would go and look, the ones with a ring. Rattle the cans?', go: 'Rattle' },
  },
  /** In a downpour. */
  POURS: "In this rain, nobody would hear it.",
  MISSED: { rocket: "It can't land there. Tap one of the dots.", toy: 'No room to drive that way. Try one of the gold lines.', bell: 'Nobody there to clip it on.', flash: 'Tap one with a ring around it.', rattle: '' },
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
  STRUNG: 'The cans are down, and you hold the other end. Tap them, or your pouch, to rattle them from anywhere.',
  STRUNG_MOOSE: "“That's a string. It's MOVING. I'm being good. I have never been this freaking good.”",
  STRUNG_CUMIN: '“Is it a leash? For CANS? Can we take them for a wARFk?”',
  RATTLED: { one: 'Clatter-clatter! One goes to look.', many: 'Clatter-clatter! {} go to look.', dark: "Clatter-clatter! Something you can't see heard that.", none: 'Clatter-clatter! Nobody near enough to care.' },
  RATTLED_WET: 'You pull. Somewhere in all that rain, some cans are doing their best.',
  FRAYED: "And there goes the string. The cans are on their own now.",
  SLING: { start: 'Tap a dot. It lands with a clonk, zombies go to look, and you pull it back: 3 throws in all.', two: 'Tap a dot. It has 2 throws left.', one: 'Tap a dot. This is its last throw.' },
  CLONK: { one: 'Clonk! One goes to look, and you pull it back.', many: 'Clonk! {} go to look, and you pull it back.', dark: "Clonk! Something you can't see heard that. You pull it back.", none: 'Clonk! Nobody heard it. You pull it back.' },
  CLONK_WET: 'It lands, somewhere in all that rain. You pull it back, wet.',
  SNAPPED: 'And the string snaps. It had a good run. Three of them.',
  LIT: 'Fwump. A small, warm light. Out here, the cold ones will come and lie down around it.',
  LIT_ELSEWHERE: "Fwump. You can see the whole room. It's a nicer room than you thought.",
  GATHERS: { one: 'One of them feels the warmth, and shuffles over to lie down.', many: '{} of them feel the warmth, and shuffle over to lie down.' },
  TIED: 'It yanks at your bag. The drawstring holds. Everything stays in, this once.',
  DAY: "It's broad daylight. Save the fire can for a night raid.",
  /** The foil blanket, from Burns' shop. */
  FOIL: {
    POUCHED: 'The first zombie on the foil blanket takes a nap.',
    AGAIN: 'You can pull the blanket back.',
    SPREAD: 'You spread it out, and step back to admire it. First come, first served.',
    SPREAD_DESERT: { day: 'Shiny, and cool underneath. Somebody will want that.', night: 'Shiny, and warm on top. Somebody will want that.' },
    SPREAD_ELSEWHERE: 'Now get one to walk onto it: break a bottle right on top, say.',
    MOOSE: "“It CRINKLES. Every freaking step. ...I need to be on that.”",
    CUMIN: '“A bed! A SHINY bed! ARF I not tired enough?”',
    TEMPTED: { day: 'One of them has seen the blanket. It looks cooler than where he is. Over he goes.', night: 'One of them has seen the blanket. It looks warmer than where he is. Over he goes.' },
    NAPPED: { seen: 'He steps on it, lies down, and pulls up a corner. Shh. Any noise nearby wakes him.', dark: 'Out in the dark: a crinkle, a sigh, and then snoring.' },
    TRAMPLED: "It runs right over your nice blanket. It's not tired. It's hungry.",
    PULLED: 'You pull, and back it comes, crinkling all the way. You can spread it out once more.',
    SLEEPS_ON: 'You pull it out from under him, very slowly. He sleeps on. You can spread it once more.',
    OUT: "The blanket is out there already, doing its job. It's the best job there is: bed.",
    NONE: 'The blanket is done for today. So much crinkling. You shake it out at camp.',
    HERE: "There's no room to spread a blanket here. Try the next tile.",
  },
  /** The sample tile, from the same shop. */
  FLASHED: { day: "Flash! It rubs its eyes, and sees nothing but spots. 3 turns.", night: 'Flash! Your own light, right in its eyes. It sees nothing but spots. 3 turns.', lost: "Flash! It sees nothing but spots, and has no idea where you went." },
  NO_TARGET: "Nobody here to flash it at. You have to see them, and nothing tall may be in the way.",
  NO_LIGHT: "You need light to bounce off it, and yours stayed home.",
  FOUND_STRING: "A piece of string! You wind it around your wrist, where it's in nobody's way.",
  WOUND: 'Tick. Tick. Tick. It rings in 3 turns. Be somewhere else.',
  RINGING: { heard: 'BRRRING! Zombies who hear it go to look.', quiet: "BRRRING! Nobody near enough to care, so far." },
  DROWNED: "It's ringing its heart out, and nobody can hear it in this rain.",
  STOPPED: 'The clock rattles to a stop. It did its best.',
  SPILLED: 'Marbles, everywhere. Step off, and let somebody else find them.',
  SLIPPED: { seen: "Whoops! It's flat on its back. Marbles 1, zombies 0.", dark: 'Out in the dark: a clatter, a thud, and a very long groan.' },
  SLURPED: "Beans, lukewarm. One heart back. Don't tell Wren it's good.",
  /** Why one can't be used. */
  NONE: { alarm: 'No alarm clocks left.', marbles: 'No marbles left. Well. No marbles left in the bag.', soup: 'No soup left.', foam: 'No foam left. You used it all being invisible.', rocket: 'No rockets left. What goes up is gone.', toy: 'No toy cars left. They all found a better life.', bell: 'No bells left. Somebody out there is wearing it.', cans: 'No cans left to put down.', yoyo: 'No bottles on strings left. They finally got away.', fire: 'No fire cans left. It was nice while it was warm.', flash: 'No tiles left. It was only ever a sample.' } satisfies Record<Gadget, string>,
  SQUIRTED: "FWOOSH. You're somewhere in there. They'd have to bump into you.",
  WELL: "You're not hurt. Save the soup for when you're sorry you didn't.",
  HERE: "There's no room for that here. Try the next tile.",
};
