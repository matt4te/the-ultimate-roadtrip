// What you and Cumin talk about at camp. Only words, so scripts/check.ts can go through them. First drafts: Matt hasn't approved these lines yet.
// He loves everyone, is scared of most things, and denies it. He likes it when you play along, or say he's brave.
// His barks land inside words that already have the sound, once or twice a line at most, and he never borrows a line from a cartoon.
// Lines have to fit beside his portrait at 375 wide: about 120 letters. Replies go on one line: about 34.
import type { Story, Talk } from '../rules/friends.ts';

/** How brave he is, by level. The panel shows it by his name. */
export const LEVELS = ['Scared of the tent', 'Scared of the dark', 'Scared, but goes anyway', 'Mostly brave', 'Good boy'];

/** One each half-day, in this order. `below`: only until that level. The id is saved, so never change one. */
export const TALKS: readonly Talk[] = [
  {
    id: 'tent',
    below: 2,
    line: "“That thing you sleep in. It BREATHES. When it's windy it goes in and out. I'm watching it for you.”",
    replies: [
      { say: "It's a tent. I sleep in it.", back: "“It EATS you? Every NIGHT? And you go BACK? You're the bravest person I know.”" },
      { say: 'Good. Keep watching.', back: "“I won't even blink. ...I blinked. It didn't move. We're a good team, me and you.”", liked: true },
      { say: "It can't hurt you.", back: "“That's what it told you to say. Is it listening? Wag if it's listening.”" },
    ],
  },
  {
    id: 'name',
    line: "“My tag says Cumin. I can't read. The cat read it to me. Is it a good one?”",
    replies: [
      { say: "It's a spice.", back: "“Like, in FOOD? I'm in FOOD? This is the best day of my life.”", liked: true },
      { say: 'It suits you.', back: "“It does! It's on my neck, and it jingles when I'm scARFed. Not that it's ever jingled.”" },
      { say: 'What do you think it means?', back: '“I think it means ‘come in’. People said it at doors, and I always did.”' },
    ],
  },
  {
    id: 'sealion',
    line: '“I used to be a sea lion, you know. A pretty good one. I had the best bARFk in the whole pile.”',
    replies: [
      { say: 'Show me!', back: "“ARF! See? The big one cried, the first time. He said it was the wind. We were indoors.”", liked: true },
      { say: "You're a dog, Cumin.", back: "“The cat says that too. I said, can't I be both? He said he had to go lie down.”" },
      { say: 'Do you miss them?', back: '“At lunch, a bit. But you smell of fish sometimes. It helps.”' },
    ],
  },
  {
    id: 'stick',
    when: 'day',
    line: '“I found a stick. The BEST stick. I looked at all the other ones, and I told them I was sorry.”',
    replies: [
      { say: 'Can I throw it?', back: "“Throw it AWAY? ...Oh! And then I get it BACK? Who thinks of these things?”", liked: true },
      { say: "It's a very nice stick.", back: "“It's long at BOTH ends. You can hold the middle for a second. Okay. That was a second.”" },
      { say: "That's a tent pole.", back: '“No, it\'s a stick. I found it in the tent. ...Is that why the tent sat down?”' },
    ],
  },
  {
    id: 'dark',
    when: 'night',
    line: "“It's dARFk again. It did that yesterday, too. Does it need something from us?”",
    replies: [
      { say: 'The sun is just asleep.', back: '“Oh. OH. Then we should be quiet. I can be quiet. I CAN BE SO QUIET.”' },
      { say: 'Come sit with me.', back: "“Here? Or here? Or ON you? Okay. This is good. You're shaking. No, wait. That's me.”", liked: true },
      { say: 'Moose likes the dark.', back: "“He's IN it. He's just eyes, and then he's a whole cat. It's fine. I only yelled twice.”" },
    ],
  },
  {
    id: 'smell',
    line: "“You smell like beans, and road, and cat. I had a good long sniff of your shoes. What a trip!”",
    replies: [
      { say: 'What does Moose smell like?', back: "“Like a nap that's mad at you. I'd know it anywhere. I'd follow it into the sea.”" },
      { say: 'You smell like fish.', back: '“THANK you. I worked on it for ages, and nobody ever says anything.”', liked: true },
      { say: 'Where is my shoe?', back: "“What shoe? There's no shoe. It's a bit wet, the shoe there isn't.”" },
    ],
  },
  {
    id: 'cat',
    line: '“Does the cat like me? He hit me on the nose. But softly. With none of the knives out.”',
    replies: [
      { say: 'That means yes.', back: "“I KNEW it. I'm going to think about it all day. I'm going to think about it out LOUD.”", liked: true },
      { say: 'Ask him.', back: "“I did. He said no. Then he washed my ear. He says it was in his way.”" },
      { say: 'Give him some room.', back: '“I did! I let him have the whole camp. I only followed him around it.”' },
    ],
  },
  {
    id: 'owl',
    when: 'night',
    line: '“Something out there went ‘hoo’. I said ‘who?’ It said ‘hoo’. We did that for an hour.”',
    replies: [
      { say: "That's an owl.", back: "“An owl? Who's Anne Owl? ...Oh no. It's starting again.”", liked: true },
      { say: 'Were you scared?', back: "“I wasn't scARFed. I was being polite. From under the cARF.”" },
      { say: 'What did it want?', back: '“It never said. I think it was lonely. I left it my second-best stick.”' },
    ],
  },
  {
    id: 'grumpy',
    line: '“Why are the dead ones so grumpy? I brought one a stick, and he bit the STICK.”',
    replies: [
      { say: "They're hungry.", back: "“I'm hungry ALL the time, and I never bit anybody. One mailbox. It stARFtled me.”", liked: true },
      { say: 'Stay away from them!', back: "“That's what my legs said. My legs are very smARFt. They left before I'd decided.”" },
      { say: 'Was it a good stick?', back: "“It was my third-best. I'm friendly. I'm not silly.”" },
    ],
  },
  {
    id: 'gull',
    when: 'day',
    line: '“A seagull looked at my lunch. So I looked at the seagull. We both got scARFed. It was a tie.”',
    replies: [
      { say: 'You were very brave.', back: '“I WAS? Say it to the cat. Say it louder. Say my name first.”', liked: true },
      { say: 'Who got the lunch?', back: "“The cat. He wasn't even playing.”" },
      { say: "It's only a bird.", back: '“It had yellow FEET. Who needs feet that yellow? What is it planning?”' },
    ],
  },
  {
    id: 'home',
    line: "“Where are we going, anyway? I don't mind. I just want to know how much to wag.”",
    replies: [
      { say: 'Home, to my dad.', back: "“There's a DAD? At the end? With HANDS? I'm going to need a bigger tail.”", liked: true },
      { say: 'A very long way.', back: "“Good. That's a lot of window to put my head out of.”" },
      { say: 'Over a few mountains.', back: '“Do they know we\'re coming? Should I bARFk now, so they have time to move?”' },
    ],
  },
  {
    id: 'dream',
    when: 'night',
    line: "“I had a dream where I caught my tail. And then I didn't know what to do. So I let it go.”",
    replies: [
      { say: 'That was kind of you.', back: '“It looked so worried. And it\'s been behind me my whole life, you know.”', liked: true },
      { say: 'You run in your sleep.', back: '“Did I win? I never get to see the end. My legs go off without me.”' },
      { say: 'Try again tomorrow.', back: '“No, no. We talked about it. It wagged. We\'re good.”' },
    ],
  },

  {
    id: 'ship',
    line: "“I swam out to a big ship once. Nobody was in. I bARFked at it anyway, so it wouldn't feel left out.”",
    replies: [
      { say: 'Did it answer?', back: "“It went ‘WOOOOM’. I've never been so happy. Or swum so fast. The other way.”", liked: true },
      { say: 'All that way?', back: '“It was only far on the way back. On the way there I was thinking about lunch.”' },
      { say: 'Stay out of the river!', back: '“I WAS out of it. My head was. My head was out of it the whole time.”' },
    ],
  },

  // ---- What's in the car ----
  {
    id: 'bed',
    fitted: 'seat',
    line: "“There's a bed in the cARF. In my SIZE. I turned around in it nine times, and it was still there.”",
    replies: [
      { say: "It's all yours.", back: "“MINE? I'm going to go lie in it. Bye! ...Hi. I missed you. It's a great bed.”", liked: true },
      { say: 'Moose gets half.', back: "“He can have ALL of it! He can have it with me IN it. I'm very wARFm.”" },
      { say: "Please don't chew it.", back: "“I won't. Any more. That corner was like that. That corner was a BIT like that.”" },
    ],
  },
  {
    id: 'helmet',
    fitted: 'helmet',
    line: '“I have a HELMET! It\'s for my head! I ran into a tree, to check. Then I checked the other tree!”',
    replies: [
      { say: 'You look very brave.', back: "“I DO? Tell the cat! Say it's a brave hat, and that I'm the one inside it!”", liked: true },
      { say: 'Did it work?', back: "“The tree said BONK. I said nothing! I'm invincARFble! From here up!”" },
      { say: 'Please stop checking.', back: '“Okay. No more trees. ...What about a bush?”' },
    ],
  },
  {
    id: 'solar',
    fitted: 'solar',
    line: "“There's a TABLE on Wren's bike! I sat by it all day, for dinner! Nobody came! It was only SUN!”",
    replies: [
      { say: "That's the car's dinner.", back: "“The cARF eats UP there? And I never told it ‘enjoy’! I'm going to go and tell it ‘enjoy’!”", liked: true },
      { say: "It's a solar panel.", back: "“Solar Pamela? She has a NAME? Hi, PAMELA! ...She's shy. She's facing the other way.”" },
      { say: 'Were you very hungry?', back: '“No! I had MY dinner after! So that was two dinners, and one was wARFm and had nothing in it!”' },
    ],
  },
];

/** What he tells you on reaching each level. The next ones come with the towns that open them (`opens` in src/rules/friends.ts). */
export const STORIES: Partial<Record<number, Story>> = {
  2: [
    { line: "“Want to hear about the day everybody left? It's a good one. I'm in it the whole way through.”", replies: ['Tell me.', 'Was it loud?'] },
    { line: "“SO loud. Horns, and yelling, and bARFking. The bARFking was me. So I went under a porch, to wait for the end.”", replies: ['That was smart.', 'Were you scared?'] },
    { line: '“I waited really well. Then it went quiet, and I came out, and there was nobody. I checked ALL the houses.”', replies: ['They left without you?', 'What did you do?'] },
    { line: '“They were in a hurry. So I went where it was still loud. And there they were! Big, and wet, and yelling!”', replies: ['The sea lions.', "Didn't they mind you?"] },
    { line: "“I lay down at the edge. The big one looked at me. Then he moved his elbow. So I stayed! That's the whole thing.”", replies: ['I like that one.', "I'm glad you stayed."] },
    { line: "Moose hasn't said a word. He looks at his own paws for a while. Then he moves over a few inches.", replies: ['Say nothing.'] },
  ],
};

/** After a snack. */
export const FED = [
  '“Was that food? I missed it. It went straight past me, into me.”',
  "“For ME? I'll remember this forever. What was it?”",
  "“The cat was watching. He says he isn't hungry. He said it eleven times.”",
];

/** By your bed when you wake up: `{}` is something useful, and the rest isn't. */
export const LEFT = [
  'Cumin left you {}. “I only licked the pARFt that was sticking out.”',
  'Cumin left you {}. “I guARFded it all night. In my mouth.”',
];
export const LEFT_SILLY = [
  "Cumin left you a stick. “It's my second-best. The best one's busy.”",
  'Cumin left you a wet shoe. “I found your shoe! It was by your foot.”',
  "Cumin left you a round rock. “It doesn't do anything. Isn't it GREAT?”",
  'Cumin left you half a crab. “I got you the half with the face.”',
];
