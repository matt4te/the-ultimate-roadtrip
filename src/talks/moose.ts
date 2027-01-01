// What you and Moose talk about at camp. Only words, so scripts/check.ts can go through them. First drafts: Matt hasn't approved these lines yet.
// He loves treats, exploring outside and long naps. He's honest and teases, and likes it when you do too. He can't stand being fussed over.
// Lines have to fit beside his portrait at 375 wide: about 120 letters. Replies go on one line: about 34.
import type { Story, Talk } from '../rules/friends.ts';

/** What he thinks of you, by level. The panel shows it by his name. */
export const LEVELS = ['Tolerates you', 'Used to you', "Likes you (don't tell)", 'Trusts you', 'Freaking family'];

/** One each half-day, in this order. `town`: only there. `until`: up to that town, and no later. `fitted`: only with that in the car, and then it comes first. The id is saved, so never change one. */
export const TALKS: readonly Talk[] = [
  {
    id: 'radio',
    until: 1, // from Astoria on, Dad can hear her
    line: '“You talk to that radio like he can hear you.”',
    replies: [
      { say: "He can't. I do it anyway.", back: "“Talking to someone who isn't listening. I do that with YOU, every freaking day.”" },
      { say: 'Jealous?', back: "“Of a BOX? Please. Boxes are for sitting in. ...A little.”", liked: true },
      { say: 'It helps me sleep.', back: '“Naps help me sleep. But fine. Whatever works.”' },
    ],
  },
  {
    id: 'treats',
    line: '“Serious question. Are there still treats? In the world? Take your time.”',
    replies: [
      { say: "We'll find some.", back: '“We. I like that. You carry, I eat. That\'s a freaking team.”', liked: true },
      { say: 'Beans are a kind of treat.', back: "“Beans aren't freaking even a kind of FOOD.”" },
      { say: "I don't know, Moose.", back: '“Wow. Okay. You could freaking even lie to me a little.”' },
    ],
  },
  {
    id: 'squirrel',
    when: 'day',
    until: 4, // no trees by Burns' barn
    line: "“I went exploring. Past the trees. There's a stump out there that thinks it's better than me.”",
    replies: [
      { say: "Don't go too far, okay?", back: "“I'm a cat, not a freaking balloon. I come back.”" },
      { say: 'Did you win?', back: "“I sat on it for an hour. So yes. It didn't freaking even fight back.”", liked: true },
      { say: "It's a stump.", back: '“That\'s what it WANTS you to think.”' },
    ],
  },
  {
    id: 'snore',
    when: 'night',
    line: '“You talk in your sleep, you know.”',
    replies: [
      { say: 'What did I say?', back: '“‘Left.’ Then ‘no, left.’ You can\'t freaking even drive in your dreams.”', liked: true },
      { say: "That's private!", back: '“Then stop yelling it at the stinking trees.”' },
      { say: 'So do you.', back: "“I do NOT. I'm silent. I'm a shadow. ...What did I say?”" },
    ],
  },
  {
    id: 'naps',
    line: "“I had a six-hour nap. It wasn't freaking even my best one.”",
    replies: [
      { say: 'Must be nice.', back: '“It is. You should try it. You look like a stinking sock.”' },
      { say: "What's your best?", back: "“Nineteen hours. Laundry basket. Still warm. I don't like to brag.”", liked: true },
      { say: 'You were on guard!', back: '“I was guarding the nap.”' },
    ],
  },
  {
    id: 'pet',
    line: "“You're looking at my belly. Don't look at my belly.”",
    replies: [
      { say: 'Who wants a belly rub?', back: "“Not me. Not in that voice. I'm a grown freaking cat.”" },
      { say: "It's a trap, isn't it?", back: "“It's always a trap. See? You're not freaking even that dumb.”", liked: true },
      { say: "I wasn't!", back: "“Everybody looks. It's a great belly. I get it.”" },
    ],
  },
  {
    id: 'smell',
    when: 'day',
    line: '“I have to say something, and I\'m not going to be nice about it. You stink.”',
    replies: [
      { say: 'So do you.', back: '“I smell like the woods. On PURPOSE. But okay. Fair.”', liked: true },
      { say: 'Everyone stinks now.', back: "“The zombies stink. You're freaking even gaining on them.”" },
      { say: 'Sorry. No showers.', back: "“You've got a tongue, don't you? What do you freaking even use it for?”" },
    ],
  },
  {
    id: 'stars',
    when: 'night',
    line: "“It's so dark now. No streetlights. I used to have to sneak out to see it like this.”",
    replies: [
      { say: "It's kind of pretty.", back: "“It is. Don't make it a whole freaking thing.”", liked: true },
      { say: "It's kind of scary.", back: "“I can see everything, remember? If it gets scary I'll freaking even tell you.”" },
      { say: 'Sneak out from where?', back: '“Your dad\'s kitchen window. Don\'t tell him. Look at the stinking stars.”' },
    ],
  },
  {
    id: 'scared',
    line: '“Those things out there. Are you scared of them?”',
    replies: [
      { say: 'No way.', back: '“Your knees said something different. I heard them from here.”' },
      { say: 'All the time.', back: '“Good. Me too. If you freaking even tell anyone, I\'ll deny it.”', liked: true },
      { say: 'Not with you around.', back: "“Ugh. That's so freaking sweet I need to go lie down.”" },
    ],
  },
  {
    id: 'driver',
    until: 1, // Aberdeen's hatchback is a real car
    line: '“When we get a real car, who drives?”',
    replies: [
      { say: 'You nap. I drive.', back: '“And I pick the music. And the window. This is freaking even better than I hoped.”', liked: true },
      { say: 'You can steer.', back: "“I don't have THUMBS. Think before you talk.”" },
      { say: "I don't have a license.", back: '“Who\'s going to stop us? THEM? They can\'t freaking even turn a doorknob.”' },
    ],
  },
  {
    id: 'home',
    when: 'night',
    line: "“When we get home, I have conditions. One: the couch is still mine.”",
    replies: [
      { say: 'All of it?', back: "“I'm a big cat. It's not freaking even a big couch.”" },
      { say: 'And the sunny porch?', back: "“My porch. In the sun. Okay. I'm not crying, I've got stinking pollen.”", liked: true },
      { say: "It's a long way yet.", back: "“I didn't freaking even ask how far. I said the couch is mine.”" },
    ],
  },
  {
    id: 'thanks',
    when: 'day',
    line: '“You kept looking for me. Three times. With all those things in there.”',
    replies: [
      { say: 'You looked hungry.', back: "“I'm always hungry. That's not freaking even a clue.”" },
      { say: 'I was lonely.', back: '“...Yeah. It was quiet in that stock room. Move over.”', liked: true },
      { say: "You're very handsome.", back: "“I am. It's a burden. Go on.”" },
    ],
  },

  // ---- Aberdeen ----
  {
    id: 'rain',
    town: 1,
    line: '“It rained yesterday. It rained today. Who do I freaking even talk to about this?”',
    replies: [
      { say: 'The weatherman.', back: '“HIM? He\'s thrilled. I don\'t trust a man who\'s thrilled about water.”', liked: true },
      { say: "It'll stop soon.", back: "“You're not freaking even a good liar.”" },
      { say: "It's only water.", back: '“Only WATER. Listen to yourself.”' },
    ],
  },
  {
    id: 'fish',
    town: 1,
    line: "“There's a whole building here for putting fish in cans. A BUILDING. For FISH.”",
    replies: [
      { say: "It's probably haunted.", back: "“By FISH? That's the best kind of haunted.”" },
      { say: "I'll bring you a can.", back: '“One can. Listen to them. One freaking can. Bring a wagon.”', liked: true },
      { say: 'Please stay out of it.', back: "“I'll stay out of it. My mouth won't freaking even promise that.”" },
    ],
  },
  {
    id: 'boat',
    town: 1,
    when: 'day',
    line: '“We sleep under a boat now. Upside down. Is this going well? Would you say it\'s going well?”',
    replies: [
      { say: "It's dry, isn't it?", back: "“Mostly. There's a drip. It knows where I freaking sleep.”" },
      { say: 'Honestly? No.', back: "“Ha! Thank you. Everybody else keeps saying ‘shipshape’.”", liked: true },
      { say: "It's an adventure!", back: "“That's what people say right before it gets freaking even worse.”" },
    ],
  },
  {
    id: 'duck',
    town: 1,
    when: 'night',
    line: "“The duck's back.”",
    replies: [
      { say: 'What does it want?', back: "“It won't say. It just looks at me. It doesn't freaking even blink.”", liked: true },
      { say: 'Ducks are nice.', back: '“That\'s exactly what a duck would tell you to say.”' },
      { say: 'Go to sleep, Moose.', back: "“You sleep. I'll be here. Watching. So will the stinking duck.”" },
    ],
  },
  {
    id: 'fur',
    town: 1,
    line: "“Do you know how long it takes to dry this much fur? I'm a freaking carpet.”",
    replies: [
      { say: 'Want my towel?', back: '“...The blue one? Okay. But do it like you\'re NOT enjoying it.”', liked: true },
      { say: 'You look half the size.', back: "“You take that back. This is all MUSCLE. Wet, freaking even wetter muscle.”" },
      { say: 'Shake it off!', back: '“I did. That\'s why your bed is wet. You\'re welcome.”' },
    ],
  },
  {
    id: 'tide',
    town: 1,
    line: "“I explored the beach. The water leaves, and then it freaking even comes BACK. Nobody asked it to.”",
    replies: [
      { say: "That's the tide.", back: "“I don't care what its stinking name is.”" },
      { say: 'Like you do.', back: "“...Huh. Yeah. Like me. Only I'm drier. Usually.”", liked: true },
      { say: 'Find anything good?', back: '“A boot. Half a crab. The crab was a jerk about it.”' },
    ],
  },

  // ---- What's in the car ----
  {
    id: 'heater',
    fitted: 'heater',
    line: "“There's a STOVE in the car. It's warm in there. On PURPOSE. Did you freaking even do that for ME?”",
    replies: [
      { say: 'No. For the car.', back: "“The car doesn't have PAWS. You're a terrible liar. ...Thank you.”", liked: true },
      { say: 'You hate the cold.', back: "“I don't hate it. We're enemies. There's a difference. ...It's really warm.”" },
      { say: "You're welcome!", back: "“I was ABOUT to say thank you. Now I'm freaking even not.”" },
    ],
  },
  {
    id: 'sidecar',
    fitted: 'sidecar',
    line: "“There's a girl up there. Higher than the roof. On a bike. I looked up, she looked down. We nodded.”",
    replies: [
      { say: 'What did you talk about?', back: '“NOTHING. A whole hour of freaking nothing. She GETS it.”', liked: true },
      { say: 'She has a better view.', back: "“She has WEATHER. I have a dashboard, and it's warm. I'm not freaking even looking up.”" },
      { say: 'So you like her?', back: "“I said we NODDED. Don't make it a whole freaking parade.”" },
    ],
  },
  {
    id: 'solar',
    fitted: 'solar',
    line: "“I lay down on the panel. It's WARM up there. Then Wren came running. She called me a freaking CLOUD.”",
    replies: [
      { say: 'Was it a good nap?', back: "“Best eleven minutes of my LIFE. I'd do it again. I'm freaking even GOING to do it again.”", liked: true },
      { say: 'A very small cloud.', back: '“SMALL? I took out the whole left side. Ask HER. She wrote it down. I have a stinking PERCENT.”' },
      { say: 'Did you say sorry?', back: '“I did. From up there. She says that\'s not how sorry freaking even works.”' },
    ],
  },
];

/** What he tells you on reaching each level. The next ones come with the towns that open them (`opens` in src/rules/friends.ts). */
export const STORIES: Partial<Record<number, Story>> = {
  2: [
    { line: "“So. The voice on the radio. We need to talk about your freaking dad.”", replies: ['He says he loves you.', 'What about him?'] },
    { line: '“This trip was HIS idea. ‘Take Moose! He loves exploring!’ I love exploring the YARD.”', replies: ['He meant well.', 'You purred the whole way.'] },
    { line: "“I had a couch. A warm stinking laundry basket. Now I've got zombies. Nobody freaking even asked me.”", replies: ['I should have asked.', 'Nobody asked me either.'] },
    { line: "“Then it all went bad, and I ran, and I couldn't find you. That was the worst part. Don't make it a thing.”", replies: ['I looked everywhere.', "I've got you now."] },
    { line: "“So YOU, I'm happy to see. HIM, I'm mad at. We're going home, and I'm going to be mad at him in PERSON.”", replies: ['Deal.'] },
  ],
  3: [
    { line: '“Turn the radio up. No reason. I just want to hear how freaking wrong he is.”', replies: ['Turn it up.', 'You miss him.'] },
    { line: "Dad: “...Moose, if you're listening. That trip was my idea. I said you'd love it. I'm sorry, buddy.”", replies: ['Look at Moose.', 'Say nothing.'] },
    { line: 'Dad: “I put treats on the porch every night, for when you two get here. Silly. It\'s just so quiet. ...kssh...”', replies: ['Moose?', 'Are you okay?'] },
    { line: "“...Every night. He's freaking even asleep by NINE.”", replies: ['He misses you.', 'Still mad?'] },
    { line: "“Yes. But a smaller mad. Don't tell him. I want to see his face first. And those treats had better be fresh.”", replies: ['Our secret.'] },
  ],
  4: [
    { line: "“Is the radio off? Good. I have to tell you something, and you can't freaking even laugh.”", replies: ["I won't.", 'I might.'] },
    { line: '“In Forks, when they came through the window. I saw you reach for me. I ran anyway.”', replies: ['It all went so fast.', 'I know. I saw.'] },
    { line: '“I hid under a stinking truck. I heard you calling me. I was too scared to freaking even meow.”', replies: ['I was scared too.', 'You were being smart.'] },
    { line: "“When I came out, you were gone. I've got a joke for everything. I don't have one for that.”", replies: ['I came back for you.', "We're here now."] },
    { line: "“When it's loud, I'm still going to run. I'm a cat. But now I come back. Every time. Count on it.”", replies: ['I do.'] },
  ],
};

/** After a snack. */
export const FED = [
  '“That was a snack? That was a rumor of a snack. ...Thanks.”',
  "“Mmf. Don't talk to me. Mmf. Don't freaking even look at me.”",
  '“Finally. Some stinking respect.”',
];
/** By your bed when you wake up. `{}` is what he left. */
export const LEFT = [
  "Moose left you {}. “I found it. I don't freaking even want it. Take it.”",
  "Moose left you {}. “It was that or a mouse. You're welcome.”",
  'Moose left you {}. “That fell there. By itself. Stop smiling.”',
];
