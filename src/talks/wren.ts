// What you and Wren talk about at camp. Only words, so scripts/check.ts can go through them. Matt has said yes to the noise, the rules, the evaluation and the cold bolts. The rest are first drafts.
// She's flat and practical, and cares a lot, but only ever about wrenches. She likes being taken seriously, or argued with. She can't stand being called cute, or being told she's right too fast.
// She's 16, and you look out for her: it's never romantic. Nothing may explain why she watches the road, or hint at somebody she's waiting for.
// Kevin is a wrench, but only her story at level 2 says so. Before that she talks about him as if he were a person.
// The big rig is for her story at level 3, and for talks that come after it (`from: 3`). It's shopping, and that's all it is.
// Lines have to fit beside her portrait at 375 wide: about 120 letters. Replies go on one line: about 34.
import type { Story, Talk, Tested } from '../rules/friends.ts';

/** How much she lets you touch, by level. The panel shows it by her name. */
export const LEVELS = ["Don't touch anything", 'Hold the flashlight', 'Borrow a wrench', 'Touch anything', 'Your own wrench'];

/** One each half-day, in this order. The id is saved, so never change one. */
export const TALKS: readonly Talk[] = [
  {
    id: 'noise',
    line: '“Your car goes tick-tick-CLUNK. I fixed the tick. I need you to choose how you feel about the clunk.”',
    replies: [
      { say: 'Is the clunk dangerous?', back: "“No. It's just rude.”" },
      { say: 'Keep it. It sounds like Kevin.', back: "“...It DOES. Okay. The clunk stays. But it's on thin ice.”", liked: true },
      { say: "Can't you fix both?", back: "“I can fix ANYTHING. I'm asking what you want. Those are different departments.”" },
    ],
  },
  {
    id: 'rules',
    line: "“I have three rules. One: don't touch that. Two: see one. Three isn't finished yet.”",
    replies: [
      { say: "What's three about?", back: "“You. It's about you. That's why it isn't finished.”" },
      { say: 'Two is just one again.', back: "“It's a BACKUP. You never have just one of anything. ...You READ them, though. Nobody reads them.”", liked: true },
      { say: "I'll try to remember.", back: "“You don't have to remember. It's painted on the toolbox. And on your tent.”" },
    ],
  },
  {
    id: 'evaluation',
    when: 'day',
    line: "“I wrote you an evaluation. It's one page. There's a graph.”",
    replies: [
      { say: 'Did I pass?', back: "“It's not pass or fail. It's a graph. You're the dotted line.”" },
      { say: 'I want to dispute the graph.', back: '“In WRITING? ...Nobody ever disputes the graph. Okay. Okay! Sit down.”', liked: true },
      { say: "That's cute.", back: '“It has AXES.”' },
    ],
  },
  {
    id: 'cold',
    when: 'night',
    line: "“I can tell the time by how cold the bolts are. It's late. It's nearly quarter to thirteen-millimeter.”",
    replies: [
      { say: "That's not how time works.", back: "“It's how BOLTS work. Get a clock, and we'll race. ...I already have a clock. I'm already racing it.”", liked: true },
      { say: 'How can you tell?', back: "“I check them. All of them. It takes so long that it's always later.”" },
      { say: 'Go to sleep, Wren.', back: "“I AM. This is my wind-down. I tighten things until I'm calm.”" },
    ],
  },
  {
    id: 'morning',
    line: "“Your dog says good morning to every one of my wrenches. By name. It takes a while. It's the same name.”",
    replies: [
      { say: "That's so cute.", back: "“It's not cute. It's a ROUTINE.”" },
      { say: 'Start with the small ones.', back: "“By SIZE? ...That's so much faster. I'm drawing him a chart. He can't read. I'm drawing it ANYWAY.”", liked: true },
      { say: 'Do they say it back?', back: "“They're WRENCHES. ...He says one did. I'm keeping an eye on that one.”" },
    ],
  },
  {
    id: 'driving',
    line: "“I'm sixteen. So legally, I could drive. I'm not asking. I'm just bringing it up. I brought a diagram.”",
    replies: [
      { say: 'Show me the diagram.', back: '“This is the car. This is me. This is you, in the back, being impressed. Questions?”', liked: true },
      { say: 'Do you have a license?', back: "“Does ANYBODY? Who's checking? ...I have a library card. It's laminated.”" },
      { say: 'Nice try.', back: "“That wasn't a TRY. A try has a second page.”" },
    ],
  },
  {
    id: 'crickets',
    when: 'night',
    line: '“It\'s too quiet to work. At the school I had a hammer, a bell and six traps. Here I have crickets.”',
    replies: [
      { say: 'Are the crickets bad?', back: "“They're not on a BEAT. One of them comes in late. It's the same one every time.”" },
      { say: 'You could fix that one.', back: "“With a very small hammer. ...I HAVE a very small hammer. Don't wait up.”", liked: true },
      { say: 'Get some sleep.', back: "“YOU get some sleep. I'm supervising.”" },
    ],
  },

  // ---- One for each place ----
  {
    id: 'portland',
    town: 3,
    line: '“All these roses have little signs with their names on. Somebody in this town GETS it.”',
    replies: [
      { say: 'Which one is the best?', back: "“That one. It's got thorns AND a label. I didn't read which.”" },
      { say: "They're in the wrong order.", back: "“They ARE! It goes by COLOR! Who finds anything by color? I've moved four. Don't tell the roses.”", liked: true },
      { say: 'Did you smell one?', back: "“I did. It smelled like a rose. It's doing its job. I have no notes.”" },
    ],
  },
  {
    id: 'bend',
    town: 4,
    line: '“This river goes NORTH. I checked the map twice. Everything else goes down. Who signed off on that?”',
    replies: [
      { say: 'Rivers can do that.', back: "“They CAN. I'm just saying nobody asked.”" },
      { say: 'Is that bad for the car?', back: "“The car's fine. The car's on the bank. This is about STANDARDS.”" },
      { say: 'Was the map upside down?', back: "“I thought of that. I turned it over. Now it's the back of the map. ...Good check, though. That was a real check.”", liked: true },
    ],
  },
  {
    id: 'deer',
    town: 4,
    line: "“Somebody put a DEER in the middle of the road. On PURPOSE. It's steel. I checked the welds.”",
    replies: [
      { say: 'How were the welds?', back: '“GOOD. Really good. I left a note. It says ‘good’. I underlined it.”', liked: true },
      { say: "I think it's art.", back: "“It's a traffic deer. It can be two things.”" },
      { say: 'Did you try to bring it home?', back: "“It weighs more than the car. I didn't try. I tried a BIT.”" },
    ],
  },

  // ---- Once you've borrowed a wrench (`from`), so these may mention the big rig, and Kevin being a wrench ----
  {
    id: 'borrowed',
    from: 3,
    line: "“I counted last night. Forty-six. I was already under the car with a flashlight. Then I remembered. You've got one.”",
    replies: [
      { say: "It's right here. See?", back: '“I see it. Turn it around. Now the other side. ...Okay. Forty-seven. You can put it away.”' },
      { say: 'I wrote you a receipt.', back: "“With the TIME on it? ...I'm putting this in the toolbox. It gets its own drawer.”", liked: true },
      { say: 'Do you want it back?', back: "“No! It's BORROWED. That's how borrowing works. I looked it up. ...Is it dry, though?”" },
    ],
  },
  {
    id: 'horn',
    when: 'night',
    from: 3,
    line: "“A big rig has an air horn. Two, sometimes. I'm not saying I need two. I'm saying they come in twos.”",
    replies: [
      { say: 'What would you do with it?', back: "“Honk it. Once. Then we'd have to move to another state.”" },
      { say: 'Zombies would hear that.', back: "“In three COUNTIES. That's how you know it's a good one.”", liked: true },
      { say: 'You should get some sleep.', back: '“I am. This is how I do it. Sitting up, with a list.”' },
    ],
  },
  {
    id: 'practice',
    when: 'day',
    from: 3,
    line: "“Practice time. I say what's on the road, and you yell. Ready? Okay. ...Tumbleweed.”",
    replies: [
      { say: 'RIG!', back: "“That was a TUMBLEWEED. ...It was good and loud, though. I'm giving you half.”" },
      { say: "That's not a rig.", back: '“CORRECT. It was a trick question. Nobody ever gets the trick question. I made it up today.”', liked: true },
      { say: 'Look! Wow!', back: '“Those are the two words. Those are the ONLY two words I said not to.”' },
    ],
  },
  {
    id: 'bolt',
    from: 3,
    line: "“You tightened something. Third bolt on the left. I can tell. It's a quarter turn happier than the others.”",
    replies: [
      { say: 'Did I do it wrong?', back: "“No. I checked it. I didn't redo it. ...I'm TELLING you that I didn't redo it.”" },
      { say: 'It was loose.', back: "“It WAS loose. I was saving it. ...You can do the next one. I'll tell you which. Don't pick your own.”", liked: true },
      { say: "That wasn't me.", back: "“It's got your grip on it. I know everybody's grip. Moose's is just teeth.”" },
    ],
  },
  {
    id: 'list',
    from: 3,
    line: "“I'm writing down everything a big rig has that we don't. I'm up to forty. One of them is a BED.”",
    replies: [
      { say: "What's number one?", back: "“The horn. Two is the mirrors. Three is the horn. It's the same list. It's just longer now.”" },
      { say: "What do we have that it doesn't?", back: "“...That's a different list. That's a GOOD list. Dog. Cat. Me. You, I guess. I need more paper.”", liked: true },
      { say: 'You have a bed.', back: "“Mine doesn't have a STEERING WHEEL.”" },
    ],
  },
  {
    id: 'pillow',
    when: 'night',
    from: 3,
    line: "“The wrench I lent you. Where does it sleep? I'm not worried. I'm asking for the chart.”",
    replies: [
      { say: 'Under my pillow.', back: "“That's for TEETH. You'll get a coin, and I'll be down a wrench.”" },
      { say: 'By the door, facing out.', back: "“Facing OUT. So it's ready. ...That's where I'd put it. I mean, I'd put it in the BOX. But after that.”", liked: true },
      { say: 'Do wrenches sleep?', back: "“No. They're off duty. It's different. They keep their mouths open.”" },
    ],
  },

  // ---- What she builds ----
  {
    id: 'bench',
    bench: true,
    line: "“People get nervous at my bench. They pick two things, and look at me like it's a TEST. It's not graded.”",
    replies: [
      { say: 'What if I pick three?', back: "“Three isn't a pick. Three's a PROJECT. ...Which three? No, wait. I need a bigger pencil.”", liked: true },
      { say: 'What if it was graded?', back: "“Then you'd have a B. You were fast. Fast isn't on the list.”" },
      { say: "I'm not nervous.", back: '“You said ‘um’ to the scrap. I heard it. The SCRAP heard it.”' },
    ],
  },
  {
    id: 'testing',
    bench: true,
    from: 3,
    line: '“I test everything before you get it. The alarm clock works. I know, because I was holding it. Asleep.”',
    replies: [
      { say: 'You should be careful.', back: "“I AM careful. I stood back. Then I stood back from where I'd stood back.”" },
      { say: 'Who tests the tests?', back: '“...Nobody. NOBODY tests the tests. How long has that been going on? Get me a pencil. The long one.”', liked: true },
      { say: "That's sweet of you.", back: "“It's QUALITY CONTROL.”" },
    ],
  },
  {
    id: 'still',
    still: true,
    line: "“I put a sign on the still. ‘DO NOT DRINK.’ Moose says he can't read. He read it to me and then he said that.”",
    replies: [
      { say: 'Who would drink it?', back: "“Nobody. That's how good the sign is.”" },
      { say: 'Does it need a second sign?', back: "“...For the BACK. Somebody could come from the BACK. Get me the paint. You can hold the paint.”", liked: true },
      { say: 'How did you know how to build it?', back: "“Library. They had one book about it, and a very long waiting list. It's a short list now.”" },
    ],
  },
  {
    id: 'sidecar',
    fitted: 'sidecar',
    line: "“From up there I see the road before you get to it. So I'm the front of the car. You're more like the middle.”",
    replies: [
      { say: "I'm the one driving.", back: "“You're the one STEERING. ...Okay. That's a real argument. We can split it. I get the hills.”", liked: true },
      { say: 'What can you see?', back: '“Roofs. Gutters. So many frisbees. Nobody has EVER looked up there.”' },
      { say: 'Hold on tight up there.', back: "“I have a seat belt. It's a bike chain. It's a very GOOD bike chain.”" },
    ],
  },
  {
    id: 'solar',
    fitted: 'solar',
    line: "“I sit in front of the panel, so I make a shadow on it. I'm costing us four percent. I did the math. I hate it.”",
    replies: [
      { say: 'Four percent is nothing.', back: "“It's FOUR PERCENT. My drill built a whole SEAT on four percent.”" },
      { say: 'Then wear a panel yourself.', back: "“On my BACK? I'd be CHARGING. I'd be a CHARGER. Where's my pencil? Where's my OTHER pencil?”", liked: true },
      { say: 'Sit somewhere else?', back: "“It's MY bike. The panel's the guest. ...I've started leaning left. That's three percent.”" },
    ],
  },
  {
    id: 'helmet',
    fitted: 'helmet',
    line: "“The helmet has passed eleven tests. I only planned one. He keeps coming back and saying ‘AGAIN’.”",
    replies: [
      { say: 'Is it holding up?', back: "“Not a scratch. The tree has one. I'm sending the tree a form.”", liked: true },
      { say: 'Is HE holding up?', back: "“I checked his eyes with a flashlight. He licked the flashlight. So that's normal.”" },
      { say: 'Make one for Moose.', back: '“I measured him. He let me. Then he looked at me, and I stopped having measured him.”' },
    ],
  },
  {
    id: 'rack',
    fitted: 'rack',
    line: '“I have a system for the roof rack. Heavy things low, light things high, and nothing up there that ROLLS.”',
    replies: [
      { say: 'Good system.', back: "“You said that fast. You didn't even look at it.”" },
      { say: 'The spare tire rolls.', back: "“...The spare tire ROLLS. It's been up there the WHOLE time. Hold my pencil. Don't USE it.”", liked: true },
      { say: 'Where do my things go?', back: "“In the corner. It's a good corner. It has a label. It says ‘corner’.”" },
    ],
  },
];

/** What she tells you on reaching each level. The next ones come with the towns that open them (`opens` in src/rules/friends.ts). */
export const STORIES: Partial<Record<number, Story>> = {
  2: [
    { line: "“Forty-eight wrenches. I count them at night. It's not a problem, it's inventory.”", replies: ['How many today?', "That's a lot of wrenches."] },
    { line: "“Forty-seven. Kevin's missing. He's a ten. It's ALWAYS the ten. Everything on earth is held together by tens.”", replies: ['Kevin is a wrench?', 'Where did he go?'] },
    { line: "“He's the BEST wrench. I put him down in March, for one second. ONE. I've checked the box. I've checked the box's box.”", replies: ['And then?', 'Poor Kevin.'] },
    { line: "“So I painted my name on the other forty-seven. And then on the paint. Nobody's lost one since. I mean me.”", replies: ['Can I help look?', 'It works.'] },
    { line: "“You can hold the flashlight. It's not a wrench. We're not there yet. Point it where I'm LOOKING.”", replies: ['Like this?'] },
  ],
  3: [
    { line: "“I'm not watching the road. I'm watching the road for a BIG RIG. That's different. That's shopping.”", replies: ['What for?', 'Where would we put it?'] },
    { line: "“Parts. I've got a list. The horn. The mirrors. The horn. The seat, it BOUNCES.”", replies: ['You said horn twice.', 'It bounces?'] },
    { line: "“They come in twos. If you see one, you yell ‘RIG’. Not ‘look’. Not ‘wow’. Go on. Practice.”", replies: ['Rig.', 'RIG!'] },
    { line: "“...We'll work on it. Here. You can borrow this one. BORROW. It says WREN on it, so you know where it lives.”", replies: ["I'll bring it back."] },
  ],
};

/** After a plate of food, sitting down. */
export const FED = [
  "“I'm in the middle of something. ...Fine. I'm sitting. Look how much I'm sitting.”",
  "“It's beans. I'm eating them off a plate, so it counts as dinner.”",
  '“I ate it. I washed the plate. The plate had a wobble, so I fixed the plate.”',
];

/** By your bed when you wake up. */
export const LEFT = [
  "Wren left you {}. “It's not a present. It's surplus.”",
  "Wren left you {}. “I had two of those. Now we're even.”",
  "Wren left you {}. “It's sorted. Don't unsort it.”",
];
/** The same, from level 3, for a gadget: what she was “only testing”. */
export const LEFT_TESTED: Record<Tested, readonly string[]> = {
  alarm: [
    "Wren left you {}. “I was only testing it. It passed. Everybody heard it pass.”",
    "Wren left you {}. “Only testing. It's set for never. Don't touch ‘never’.”",
  ],
  marbles: [
    "Wren left you {}. “I was only testing them. On the floor. Walk AROUND.”",
    "Wren left you {}. “Only testing. I started with thirty. Look down.”",
  ],
};
