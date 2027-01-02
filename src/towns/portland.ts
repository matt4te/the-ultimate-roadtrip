// Portland: green, overgrown, and with a garage that's shut. How it's drawn is in portland-art.ts, and its rules are in src/rules/journey.ts.
// Its mechanic is Wren: won over at the school, and from then on at your camp (src/wren.ts). First drafts: Matt hasn't approved these lines yet. Words in the strip have to fit at 375 wide.
// Dad only says to find a mechanic. Nothing here may give away who that turns out to be.
import { poly } from '../art.ts';
import { HEARD } from '../rules/calls.ts';
import { inTurn, isNight } from '../rules/camp.ts';
import { BATTERY_SELLER, CART_COOK } from '../people.ts';
import { CAR_JOBS } from '../rules/bike.ts';
import type { Trip } from '../rules/trip.ts';
import type { Stall } from '../stall.ts';
import { paintCar } from './aberdeen-art.ts';
import type { Lounger, TownLook } from './index.ts';
import {
  greenPalette, HEDGES, paintBatterySeller, paintBeyond, paintBikeHeap, paintBookstore, paintFoodCart, paintFreeBox, paintGarden, paintGardenGate, paintGardenThing, paintGreenCity, paintLeafyStreet, paintMittenTrader, paintNapper, paintQueue, paintRecordRider, paintRecordTrader, paintSchool, paintShutGarage, paintSockTrader, paintStringLights, parked, PETALS,
} from './portland-art.ts';

/** Half asleep by day, and by night a few traders. The two with a favor to ask are up by day too, until it's done. After that each has something new, and sleeps beside it by day. */
const about = (t: Trip): Lounger[] => {
  const night = isNight(t.half);
  const { mitten, dynamo } = t.favors;
  return [
    ...(mitten === 'done' ? [socks(night)] : mitten || night ? [MITTENS] : []),
    ...(dynamo === 'done' ? [recordBike(night)] : dynamo || night ? [RECORDS] : []),
    ...(night ? [] : [NAPPER]),
  ];
};
const socks = (night: boolean): Lounger => ({ x: -0.66, y: 0.615, wide: 96, paint: paintSockTrader(night), person: { name: 'Sock trader', tall: 58, says: night ? [
  '“Socks! One of each. I know what you will say. I said it too. Then somebody came by with a mitten.”',
  '“These two do not match. But look how they hang there. I am not going to be the one to tell them.”',
  '“I clap now. Listen.” Fwup. Fwup. “Both hands!”',
] : [
  'Asleep standing up, under a line of socks, in both mittens.',
  '“...the other sock is out there...” It sounds like a good dream.',
] } });
const recordBike = (night: boolean): Lounger => ({ x: 0.7, y: 0.86, wide: 78, ...(night ? { tunes: true } : {}), paint: paintRecordRider(night), person: { name: 'Record trader', tall: 68, says: night ? [
  '“Requests! But nothing over four minutes. That is a hill.”',
  '“When I slow down, everybody turns into a baritone. People ask for it.”',
  '“I still do one song by mouth. For the fans. The fan. He is asleep by day, like me.”',
] : [
  'Asleep on the handlebars. One foot is still doing the drums.',
  '“...side B...” One pedal goes round, and you get three notes of it.',
] } });
const NAPPER: Lounger =
  { x: 0.62, y: 0.62, paint: paintNapper, person: { name: 'Somebody asleep', tall: 32, says: [
    'Asleep in a hammock, with a sign: “BACK AT NIGHT”. You believe it.',
    '“Mmf. Five more hours,” says the hat.',
    '“...Zingy,” mumbles the hat. “With a long... finish...”',
  ] } };
const MITTENS: Lounger = { x: -0.72, y: 0.615, paint: paintMittenTrader, favor: 'mitten', person: { name: 'Mitten trader', tall: 46, says: [
    '“One mitten. Left. I trade it for a right one, and then I am DONE with this business.”',
    '“Somebody out there has the other one. They are thinking about me too. I can feel it. In one hand.”',
  ] } };
const RECORDS: Lounger = { x: 0.7, y: 0.86, paint: paintRecordTrader, favor: 'dynamo', person: { name: 'Record trader', tall: 46, says: [
    '“Records! No power, so I sing them to you. Side B costs extra. I have to do the drums.”',
    '“This one skips. ...This one skips. ...This one skips. Sorry. That is how it goes.”',
  ] } };

/** The battery seller, at night, right where the hammock is by day. */
export const BATTERY_CELLAR: Stall = {
  id: 'batteries', sign: 'Batteries', who: BATTERY_SELLER, x: 0.62, y: 0.62, tall: 48, paint: paintBatterySeller,
  name: 'Batteries',
  line: '“You see one step farther, for one night raid. Bold. Coppery. With a long finish.”',
  full: '“Three sets? That is a cellar. Open one! One step farther, for one night raid.”',
  hello: [
    '“Shh. ...Nine volts. Young, and a bit loud. I would serve it with a smoke alarm.”',
    '“This one is from a TV remote. Barely touched. Somebody was very sure of their channel.”',
    '“I have not felt my tongue since April. That is how you know I am good.”',
  ],
  sold: [
    '“It goes in by itself, on your next night raid. Do not shake it. It bruises the zinc.”',
    '“Lay it down somewhere dark. ...You are GOING somewhere dark? Perfect.”',
  ],
  have: (n) => `${n} ${n === 1 ? 'set' : 'sets'} of batteries`,
};

export const PORTLAND: TownLook = {
  state: 'Oregon',
  palette: greenPalette,
  rain: false,
  vista: paintGreenCity,
  around: paintLeafyStreet,
  over: paintStringLights,
  hello: {
    day: 'Portland, Oregon. Half asleep, and greener than a city should be. Tap a place to go there.',
    night: 'Portland after dark. The string lights are on, and a few more people are up. Tap a place to go there.',
    open: 'Portland, Oregon. The bridge is clear, with bikes down both sides of it. Tap a place to go there.',
    openNight: 'Portland after dark. The string lights are on, and the bridge is clear. Tap a place to go there.',
  },
  street: {
    road: { name: 'Road out', tall: 58, wide: 130, paint: paintBikeHeap },
    raid1: { name: 'Bookstore', tall: 150, wide: 196, paint: paintBookstore, raid: 'bookstore' },
    raid2: { name: 'School', tall: 132, wide: 200, paint: paintSchool, raid: 'workshop' },
    garage: { name: 'Garage', tall: 128, wide: 190, paint: paintShutGarage },
    shop: { name: 'Shop', tall: 158, wide: 196, paint: paintFoodCart },
    camp: { name: 'Camp', tall: 100, wide: 184, paint: paintGardenGate },
    wreck: { name: 'Free box', tall: 92, wide: 180, paint: paintFreeBox },
  },
  loungers: about,
  camp: {
    title: 'Camp in the roses',
    thing: paintGardenThing,
    trees: HEDGES,
    beyond: paintBeyond,
    floor: paintGarden,
    bike: () => 'Your bike. A rose has started up the back wheel. Nobody has paid it this much attention since Aberdeen.',
    car: {
      paint: (g, p, _, fitted) => paintCar(g, p, 4, fitted),
      about: ({ fitted }) => fitted.includes('sidecar') ? 'Your car, with a very tall bike bolted to it. It leans a little. Wren says that is the road.'
        : fitted.includes('rack') ? 'Your car. There are roses on the roof rack now. You did not pack those.'
        : fitted.includes('heater') ? 'Your car. A rose is growing toward the chimney. It has no idea.'
        : 'Your car. It went clunk all the way here, and it is ticking a little now. Cumin ticks back.',
    },
    settle: {
      enter: 'The road ends at a hedge twice as tall as the car. Cumin puts his whole head through it. That turns out to be the way in.',
      look: 'Roses. Nobody has cut them back in a long time, so they went up, and over, and kept going.',
      seen: "You can't see out. So nothing can see in. Moose: “Walls. Finally, somebody who freaking gets it.”",
      petals: PETALS,
      camp: 'You set up in the middle of it. No view at all, and it might be the nicest place you have slept.',
    },
    radio: (t) => inTurn(t, isNight(t.half) ? [
      `“${t.name}! Say something. ...There it is. I could pick that voice out of a stadium. I have, actually. You were six.”`,
      "“There's a fella from Portland on here at night. He just describes coffee. Nobody interrupts him.”",
      "“How's the dog? And Moose? ...And you? I ask you last because you always say ‘fine’.”",
      "“Walls all the way round? Good. I'd have sent you walls myself, if they fit in an envelope.”",
      ...(t.calls.wren === HEARD ? ["“Is the bird asleep? Good. Don't tell her I asked. ...Tell her I asked.”"] : []),
    ] : [
      `“Morning, ${t.name}! You're closer than you were in Astoria. I measured. I had to use spaghetti.”`,
      "“I went out and smelled the roses. All right, the neighbor's roses. Now we're both in a garden.”",
      "“Any luck with the car? Don't let anybody sell you a new one. Unless it's nice. Is it nice?”",
      ...(t.calls.wren === HEARD ? ["“Did the bird have breakfast? Half sitting down counts. That's how it starts.”"] : []),
    ]),
    moose: {
      day: [
        '“One way in, and the dog is asleep in it. Best freaking door we ever had.”',
        '“I smelled one of the flowers. ONE. If you tell the dog, I will freaking even deny it.”',
        "“Thorns on every side. It's like a hug from somebody who gets me.”",
      ],
      night: [
        "“One of them has been walking into the hedge for an hour. The OUTSIDE of it. Stinking genius.”",
        "“I can't see out. I don't like that. They can't see in. I like that. I'm freaking torn.”",
        "“It's warm, it's quiet, and nobody's drooling on me. Don't say anything. You'll wake him.”",
      ],
      basket: [
        "“There's petals in my basket. I didn't put them there. I didn't freaking take them out, either.”",
        '“The sun has to climb a whole hedge to get to me. Good. Let it freaking work.”',
        "“You be the lookout. There's nothing to look out AT. It's the perfect stinking job for you.”",
      ],
    },
    cumin: {
      day: [
        '“I guARFded the gap all morning! Nobody came! So I guARFded it HARFder!”',
        '“A flower bit me. I said sorry. We\'re friends now.”',
        "“It's a gARFden! For US! I buried something. I can't remember what. It was important.”",
      ],
      night: [
        "“It's not dARFk in here. The walls are just very close. They're being nice.”",
        "“Something behind the hedge went ‘hrrrgh’. So I went ‘hrrrgh’. Now we're both being very quiet.”",
        "“If I shut my eyes, nobody can see me. Is it working? Where did I go?”",
      ],
    },
  },
  mechanic: {
    nobody: {
      day: [
        "Shut. “Back in 5 minutes”, says the note, and the brambles have grown over it. You'll have to find a mechanic somewhere else.",
        'You look in. On the wall are the outlines of every good tool there ever was. Just the outlines.',
        'You knock. A blackberry falls off the door. You eat it. That is all the garage can do for you.',
      ],
      night: [
        'Shut, and dark. The note still says “Back in 5 minutes”. It has said that for a lot of minutes.',
        "Nobody. Just brambles, and a board with no tools on it. You'll have to find a mechanic somewhere else.",
      ],
    },
    found: [
      'Still shut. You tell the note that you have found a mechanic. It says “Back in 5 minutes”.',
      'You look in at the outlines on the wall. Wren has asked about the big wrench. The outline fits hers exactly.',
    ],
  },
  shop: {
    who: CART_COOK,
    queue: {
      title: 'The line',
      paint: paintQueue,
      waits: [
        '“Welcome! The line starts back there. It is moving fast today.”',
        '“There you go! Feel that? That is you getting hungrier. I put that in.”',
        '“A man once got his food right away. He said it was ‘fine’. FINE.”',
        '“Over halfway! Do not rush now. People who rush can taste it.”',
        '“You are next. I can see that you are next. Let us both enjoy it.”',
        '“NEXT! ...You! And just in time. It was about to get busy.”',
      ],
      duck: [
        "“Oh, no, no. It goes around. Everybody gets lost in there. Come, I'll walk you to the back.”",
        '“Under? But then you miss the middle! The middle is the best part. Back we go.”',
        '“You must really love the start of the line. I do too. Here it is again.”',
      ],
    },
    hello: {
      day: [
        '“My regular! You did your waiting. It is in the food for good now.”',
        '“No line for you. You stood in it once, and you stood beautifully.”',
        '“Somebody walked past today and slowed down. I think the word is getting out.”',
      ],
      night: [
        '“Busy tonight! None of them are in the line. But look at them, near it.”',
        '“With the lights on, the wait feels shorter. I may have to take them down.”',
      ],
    },
    pitch: {
      food: { name: 'Food', line: '“One hour on the stove, one hour in the line. You can taste which hour was yours.”' },
      bottle: { name: 'Bottle', line: '“Throw it, and they all go and look. They even form a sort of line. It moves me.”' },
      bat: { name: 'Tough bat', line: '“Good for 15 hits, not 10. I waited two years for that branch to fall.”' },
      bag: { name: 'Big bag', line: '“It has 6 pockets, not 5. The sixth took the longest. It is my favorite.”' },
      coat: { name: 'Storm coat', line: '“One extra heart, every raid. People bought them for the rain, and wore them for the line.”' },
      rod: { name: 'Fishing rod', line: '“Hooks things from three steps away, three times a raid. Fishing is a line with a fish in it.”' },
      lamp: { name: 'Lighthouse lamp', line: '“You see two steps farther at night. A flashlight does one. It warms up slowly. I respect that.”', dark: '“You see two steps farther at night. It comes out after dark. You can wait. I have seen you.”' },
      swap: { name: 'Swap a part', line: '“Two scrap for it. A mechanic would want it more. Mechanics are worth waiting for. Think it over.”' },
    },
    swapNeeded: '“Two scrap for it. But you still need that one. Some things are worth hanging on to.”',
    sold: {
      food: '“Eat it slowly! ...Slower. ...There. Now it is as good as I say it is.”',
      bottle: '“One bottle! Was it worth it? Say it was worth it.”',
      swap: '“Done! That was quick. I am sorry it was so quick.”',
    },
    notNow: {
      full: '“You have three spares already. You clink. People will think the line is moving.”',
      noParts: '“No parts on you? Two scrap for each, when you have one. I can wait. I am very good at it.”',
    },
    about: {
      bat: { about: 'It fell off the tree over the cart, after two years of being looked at. It was ready.', note: 'Every raid: 15 hits instead of 10' },
      bag: { about: 'He sewed the pockets himself, and numbered them, so that none of them would push in.', note: 'Every raid: 6 slots in your bag instead of 5' },
      coat: { about: 'It has stood in line in every kind of weather, and never once asked how much longer.', note: 'Every raid: one extra heart, the yellow one' },
      rod: { about: 'He kept it for getting things down from high up. He never did. He was sure they would come down on their own.', note: 'Every raid: 3 casts, up to 3 steps away. High shelves and vending machines too, for no heart' },
      lamp: { about: 'It lit the end of the line, back when you could not see the end of the line.', note: 'Night raids: you see 2 steps farther' },
    },
  },
  wreck: {
    title: 'The free box',
    about: 'A box on the curb, marked “FREE”. People take something, and leave something. It has never once been empty, and never once been good.',
    finds: {
      scrap: [
        'A toaster, with a note: “Works!” It does not.',
        'Eleven forks, and a spoon who thinks it is better than them.',
        'A bike bell. You ring it. All down the street, nothing happens.',
        'A smaller box, marked “ALSO FREE”. There is a hinge in it.',
      ],
      food: [
        'A zucchini. Everybody here grows zucchini. That is why it was in the box.',
        'A jar marked “Try it!” You try it. You are glad there was only one.',
        'Homemade granola bars, as hard as a step. Cumin carries one off like a stick.',
      ],
    },
  },
  road: {
    blocked: 'There is a bridge under all those bikes. You pulled at one, and four others got comfortable.',
    packed: 'Packed, for the day the bikes move. Up on the heap, one of them rings its bell.',
    ready: "That's everything! Wren is at the road out, ringing her bell at two hundred bikes. Tap the road out.",
    clears: { scene: 'heap', paint: (g, p, _, t) => (g.scale(0.76, 0.76), g.translate(3, 0), paintCar(g, p, CAR_JOBS.length, t.fitted, undefined, true)) },
    opened: {
      name: 'The bridge is clear',
      about: "There was a bridge under there the whole time. Wren left the bikes in two neat rows. Well. Two rows. She's keeping the little one's bell.",
      note: 'The road out of Portland is open',
      paint(g, p) {
        poly(g, p.road, -10, -24, 10, -24, 24, 32, -24, 32);
        poly(g, p.line, -1, -18, 1, -18, 1.4, -8, -1.4, -8);
        poly(g, p.line, -1.8, 0, 1.8, 0, 2.4, 16, -2.4, 16);
        for (const [x, y, size, color, turn, way] of [[-20, -8, 0.42, 3, -0.5, 1], [21, -7, 0.42, 4, 0.6, -1], [-27, 8, 0.52, 2, 0.4, 1], [28, 9, 0.52, 5, -0.4, 1], [12, 24, 0.62, 0, 0, 1]] as const) parked(g, p, x, y, size, color, turn, way);
      },
    },
  },
  pitch: 'Inland at last: away from the river, and into the green. They say nobody there has cut a hedge since it all started.',
  ride: [
    { who: 'Cumin', text: () => "“Bye, sea lions! Stay wARFm! ...They're not looking. They're being so brave.”" },
    { who: 'Dad', text: (name) => `“kssh... two dots and a potato, going INLAND! That's toward me! I'm standing on a chair, ${name}!”` },
    { who: 'You', text: () => '“Get down off the chair, Dad.”' },
    { who: 'Moose', text: () => "“I get the front. The dog gets the back. It's not a rule. It's freaking even NATURE.”" },
    { who: 'Cumin', text: () => "“A tree! ANOTHER tree! Who keeps putting them there? This is the pARFect road!”" },
    { who: 'Moose', text: () => '“Is this the city? Somebody forgot to mow it. The whole freaking thing.”', cue: 'city' },
    { who: 'Cumin', text: () => '“So many bikes! And they\'re all pARFked! How do I chase one if it\'s PARFKED?”' },
    { who: 'Moose', text: () => "“Hold on. What's that smell? It's not fish. I forgot there was a not-fish.”", cue: 'hedges' },
  ],
  arrive: 'Your camp, behind the tallest hedge in Portland. The radio is crackling.',
};
