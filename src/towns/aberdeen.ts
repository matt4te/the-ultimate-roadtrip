// Aberdeen: rain, a harbor, and a car to build. How it's drawn is in aberdeen-art.ts, and its rules are in src/rules/journey.ts.
// First drafts: Matt hasn't approved these lines yet. Words beside a portrait, and in the strip, have to fit at 375 wide.
import { poly } from '../art.ts';
import { BOATBUILDER, WEATHERMAN } from '../people.ts';
import { inTurn, isNight } from '../rules/camp.ts';
import {
  CAR_CARDS, paintMooseInCar, paintBoatworks, paintBoatyard, paintBridge, paintCannery, paintCar, paintEdges, paintHarbor, paintSawmill, paintStation, paintTrawler, paintYardFloor, paintYardThing, wetPalette,
} from './aberdeen-art.ts';
import type { TownLook } from './index.ts';
import { workLeft } from './work.ts';

/** At camp, by how many of its jobs are done. */
const CAR = [
  'Your car. No tires, no engine, no doors. Great roof.',
  'Your car, on four tires. It rolls, mostly downhill.',
  'Your car. The headlights work, so you can see what\'s missing.',
  'Your car. It runs! You can tell, because there are no doors.',
  'Your car. It runs, it shuts, and some of it is one color.',
];

export const ABERDEEN: TownLook = {
  state: 'Washington',
  palette: wetPalette,
  rain: true,
  vista: paintHarbor,
  around: paintEdges,
  hello: {
    day: 'Aberdeen, Washington. The welcome sign has moss on it. Tap a place to go there.',
    night: 'Aberdeen after dark. Mostly you hear the rain. Tap a place to go there.',
    open: 'Aberdeen, Washington. The bridge is down. Tap a place to go there.',
    openNight: 'Aberdeen after dark. The bridge is down. Tap a place to go there.',
  },
  street: {
    road: { name: 'Bridge', tall: 58, wide: 130, paint: (g, p, _, open) => paintBridge(g, p, open) },
    raid1: { name: 'Cannery', tall: 148, wide: 200, paint: paintCannery, raid: 'cannery' },
    raid2: { name: 'Sawmill', tall: 152, wide: 190, paint: paintSawmill, raid: 'sawmill' },
    garage: { name: 'Mechanic', tall: 118, wide: 190, paint: paintBoatworks },
    shop: { name: 'Shop', tall: 164, wide: 200, paint: paintStation },
    camp: { name: 'Camp', tall: 100, wide: 180, paint: paintBoatyard },
    wreck: { name: 'Old boat', tall: 98, wide: 180, paint: paintTrawler },
  },
  camp: {
    title: 'Camp near Aberdeen',
    thing: paintYardThing,
    floor: paintYardFloor,
    bike: () => 'Your bike. It got you here, and it squeaks about it. It looks a bit jealous of the car.',
    car: { paint: (g, p, done, fitted) => paintCar(g, p, done, fitted), moose: paintMooseInCar, about: (t) => CAR[t.car] + workLeft(t) },
    settle: {
      enter: 'An old boatyard, down by the river. Nobody home.',
      hidden: "There's something under that tarp. Something car-shaped.",
      found: "A hatchback! Most of one. Moose: “It's freaking even got a ROOF.”",
      camp: 'You set up right beside it, under a boat. Two roofs in one day.',
    },
    radio: (t) => inTurn(t, isNight(t.half) ? [
      `“${t.name}, it rained on me in Aberdeen for nine days once. I was there for eight. Keep your socks dry.”`,
      "“Moose, it's me. I freaking even LOVE you, buddy. Okay. That's all. ...That's not all. I miss you.”",
      "“The fella on the next channel says the sawmill's packed, and the saw still runs. I said that sounds loud. He said yes.”",
      "“I moved your pins on the paper map. You've come nearly an inch. I'm so proud of that inch.”",
    ] : [
      `“kssh... ${t.name}... raining there? ...kssh... put a hat on. Put a hat on MOOSE.”`,
      "“kssh... hope my Moose is... kssh... hates baths... don't tell him it's a...”",
      '“kssh... something with a ROOF... kssh... and doors. Doors are good.”',
    ]),
    moose: {
      day: [
        '“This whole town is a freaking bath.”',
        "“I found one dry spot. I'm on it. Find your own stinking spot.”",
        '“It smells like fish here. Finally. Something freaking even went right.”',
      ],
      night: [
        '“Rain covers a lot of noise. Yours, for instance. Not all of it.”',
        "“There's something out on the pier. It's not freaking even a zombie. It's a duck. I'm still watching it.”",
        '“Your dad says wear a hat. I say sleep in the stinking boat.”',
      ],
      basket: [], // never here: it rains
      car: {
        open: [
          "“It has no doors. It has a ROOF. I'm freaking even dry.”",
          "“This is my car now. You can fix it. That's your part.”",
        ],
        shut: [
          "“It has doors AND a roof. That's a house. I live in a freaking house now.”",
          "“One of my doors is teal. Nobody freaking even asked me.”",
        ],
      },
      tarp: ["“I'm only here for the tarp. The tent being right there is a freaking coincidence.”"],
    },
  },
  mechanic: {
    who: BOATBUILDER,
    vehicle: 'Hatchback',
    offer: [
      "“She's a beauty! No tires, but boats don't have any either. Two parts and she'll roll.”",
      "“Not a spark in her. One part for a battery, and we'll have running lights!”",
      "“There's a gap up front where the motor goes. I checked twice! Three parts.”",
      "“She's a bit open to the sea. Two parts for doors, and seats while I'm at it.”",
    ],
    wants: [
      "“She's a beauty! No tires, but boats don't have any either.”",
      "“Not a spark in her. She wants a battery!”",
      "“There's a gap where the motor goes. I checked twice!”",
      "“She's a bit open to the sea. She wants doors, and seats.”",
    ],
    fixed: [
      "“Look at her, up off the blocks! I'd call that afloat.”",
      '“Lights on! Port side is left, by the way. In case it comes up.”',
      "“Hear that? That's either the engine or a very angry otter. Either way, it runs!”",
      "“Watertight! Well. Water-reluctant. She's ready to launch, captain!”",
    ],
    about: [
      'Four of them, and nearly the same size.',
      'The headlights work. So does the horn, whenever it feels like it.',
      'It was in a fishing boat until this morning. It pulls a little toward the sea.',
      'One door is teal. The seats came off a ferry, and have life jackets under them.',
    ],
    later: [
      '',
      '“Tires first! You never rig a boat on dry blocks. Well, you do. But not this one.”',
      '“Battery before motor! Or it only sits there, looking heavy.”',
      '“Doors go on last. I still need to climb in and out of her.”',
    ],
    already: '“All shipshape there! I checked it with a hammer.”',
    short: [
      "“No rush. She's not going anywhere. I hid the oars.”",
      "“I'd use driftwood, but they tell me that's a boat thing.”",
      "“Bring me parts and I'll do the rest. How different can a car be?”",
    ],
    done: [
      '“She floats! Rolls! She rolls. I keep doing that.”',
      "“Finest boat I ever put wheels on.”",
      "“Don't drive her into the harbor. I know I said she's watertight.”",
    ],
    shut: 'The boatworks is shut. A note on the door: “Gone to bed! Back with the light. Mind the wet paint. It is all wet.”',
    shutDone: 'The boatworks is shut. A note on the door: “Gone to bed! Your boat is done. CAR. Your car is done.”',
    cards: CAR_CARDS,
    parked: { x: 42, y: 5, w: 124, h: 70, foot: 62, scale: 1, paint(g, p, done) {
      g.translate(56, 62);
      paintCar(g, p, done);
    } },
  },
  shop: {
    who: WEATHERMAN,
    hello: {
      day: [
        "“Good morning, Aberdeen! Today: rain. I've been right for eleven months.”",
        '“Welcome back! Twenty years I said sunny. Then I had an idea.”',
        '“And now the shop, with me. Prices are steady, with a chance of beans.”',
      ],
      night: [
        '“Good evening! Tonight: dark, turning to rain. The boat\'s been in.”',
        "“You're watching the late show. Nobody else is. Look at these.”",
      ],
    },
    fresh: {
      day: '“Breaking news! My own storm coat, now for sale. And odd crates, moving in after dark.”',
      night: '“Breaking news! My own storm coat, now for sale. And odd crates, fresh off the boat.”',
    },
    pitch: {
      food: { name: 'Food', line: "“Canned fish! It's a harbor. Outlook: fish, then more fish by the weekend.”" },
      bottle: { name: 'Bottle', line: '“One empty bottle. Expect scattered glass, and strong interest from the east.”' },
      bat: { name: 'Tough bat', line: '“Good for 15 hits, not 10. A storm front you can hold in your hands.”' },
      bag: { name: 'Big bag', line: "“It has 6 pockets, not 5. And it's waterproof! That's a forecast, not a promise.”" },
      light: { name: 'Flashlight', line: '“Good for one more step of visibility! That\'s the only part of the forecast I control.”', dark: "“One more step of visibility, at night! Right now it's fine. Ask me again after sunset.”" },
      coat: { name: 'Storm coat', line: "“My own storm coat! One extra heart, every raid. I wore it on air, every sunny day.”" },
      crate: { name: 'Odd crate', line: "“Off a boat with no lights on. Could be parts, could be food, could be rain. No refunds.”", dark: "“Could be parts, could be rain. They come in after dark, on a boat with no lights on. Try then.”" },
      swap: { name: 'Swap a part', line: '“A part for two scrap? Lovely. My satellite dish needs cheering up.”' },
    },
    swapNeeded: "“Two scrap, gladly. But I predict you'll want that part for your car.”",
    crate: {
      food: 'Three cans of food. “Sunny spells! I love it when I get to say that.”',
      part: 'A car part. “Well! Brightening up from the west.”',
      parts: 'Two car parts! “That is what we call a warm front.”',
      scrap: 'Six scrap! “Record highs! Shut the lid before anyone sees.”',
      duds: [
        'A single rubber boot, full of rain. “And there it is. Rain.”',
        'Forty umbrellas, all inside out. “I remember that day. I said light breeze.”',
        'Another crate, with nothing in it. “Patchy. Very patchy.”',
        'A crab. It looks at you, takes the lid, and leaves. “Scattered crab.”',
      ],
    },
    sold: {
      food: '“Seventy percent chance of bones.”',
      bottle: '“Throw it well! Back to you in the studio.”',
      swap: '“Thank you! We may be back on the air by spring.”',
    },
    notNow: {
      full: "“You've got three spares. I'm seeing a high chance of clinking.”",
      noParts: "“No parts on you? I'll give two scrap for one, whenever they blow in.”",
    },
    about: {
      bat: { about: 'It was the pointer for his weather map. He made some changes.', note: 'Every raid: 15 hits instead of 10' },
      bag: { about: 'It says ACTION WEATHER TEAM. There was only ever him.', note: 'Every raid: 6 slots in your bag instead of 5' },
      light: { about: 'It lit up his weather map for twenty years. The map was wrong, but you could see it.', note: 'Night raids: you see one step farther' },
      coat: { about: 'Bright yellow, down to the knees. It has been through every storm he never saw coming.', note: 'Every raid: one extra heart, the yellow one' },
    },
  },
  wreck: {
    title: 'The old boat',
    about: 'The “Unsinkable”. Technically true, since it stopped being in the water. People have been picking at it ever since.',
    finds: {
      scrap: [
        'A propeller, bent into a sort of flower.',
        'Half an anchor. You try not to think about the other half.',
        'A brass bell. It says “RING FOR HELP”. Nobody did.',
        "A tackle box with no tackle, and no box. It's mostly hinges.",
      ],
      food: [
        "A tin of crackers, still dry. The only thing in town that is.",
        "The captain's lunch. He won't be needing it. He said so, in a note.",
        'Canned tuna, on a fishing boat. Somebody gave up early.',
      ],
    },
  },
  road: {
    blocked: 'The drawbridge is stuck straight up, and its crank is missing. Do all of these and it comes down.',
    packed: 'Packed. Now all it needs is something to put it in.',
    opened: {
      name: 'The bridge is down',
      about: 'The crank fits. The boat builder turned it, humming, and the bridge came down. “Same as any boat!”',
      note: "The road to Astoria is open",
      paint(g, p) {
        poly(g, p.teal, -37, 12, 37, 12, 27, 28, -27, 28);
        poly(g, p.road, -19, 12, 19, 12, 24, 32, -24, 32);
        g.translate(0, 13);
        g.scale(0.75, 0.75);
        paintBridge(g, p, true);
      },
    },
  },
  pitch: 'The next stop, down the coast on 101. They say it rains there. They say it a lot.',
  ride: [
    { who: 'Moose', text: () => "“I'm not scared. I just like holding the freaking basket with all my claws.”" },
    { who: 'Dad', text: (name) => `“kssh... ${name}? Your dots are moving. BOTH dots. You're MOVING!”` },
    { who: 'You', text: () => '“He can see us, Moose. Wave.”' },
    { who: 'Moose', text: () => "“I'm not waving. I need my claws. He's loud. ...Don't freaking turn him off.”" },
    { who: 'Dad', text: () => "“Look at you go! South on 101! There's a harbor coming up. Aberdeen. It might be a little dam... kssh...”" },
    { who: 'Moose', text: () => "“Something hit me on the head. It's wet. There's MORE of it. It's freaking even in my ears.”", cue: 'rain' },
    { who: 'Dad', text: (name) => `“You'll want something with a roof, ${name}. See who's good with their hands there.”` },
    { who: 'Moose', text: () => '“I\'m not talking to him. I\'m just listening. Pedal faster.”' },
  ],
  arrive: 'Your camp in Aberdeen, right by your new car. And the radio is crackling already.',
};
