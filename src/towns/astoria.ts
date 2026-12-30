// Astoria: sea lions, a steep hill, and Dad, who can hear you. How it's drawn is in astoria-art.ts, and its rules are in src/rules/journey.ts.
// Matt has approved some of these lines (docs/DESIGN.md); the rest are first drafts. Words in the strip have to fit at 375 wide.
import { poly } from '../art.ts';
import { paintCumin } from '../cumin-art.ts';
import { FISHMONGER, TROLLEY_DRIVER } from '../people.ts';
import { inTurn, isNight } from '../rules/camp.ts';
import { YOURS } from '../rules/cumin.ts';
import { paintCar } from './aberdeen-art.ts';
import {
  astoriaLoungers, FITTING_CARDS, hillPalette, paintBarn, paintDocks, paintFishShop, paintHillCamp, paintHilltop, paintHilltopThing, paintLookout, paintMuseum, paintRiverfront, paintSealedRoad, paintTourBus, paintWaterfront,
} from './astoria-art.ts';
import { helmetOn } from '../rules/bike.ts';
import type { TownLook } from './index.ts';

export const ASTORIA: TownLook = {
  state: 'Oregon',
  palette: hillPalette,
  rain: false,
  vista: paintRiverfront,
  around: paintWaterfront,
  hello: {
    day: "Astoria, Oregon. The sun's out, and so are the sea lions. Tap a place to go there.",
    night: 'Astoria after dark. Watch your step: some of the road is asleep. Tap a place to go there.',
    open: 'Astoria, Oregon. The road out is clear, and still smells of fish. Tap a place to go there.',
    openNight: 'Astoria after dark. The road out is clear. Tap a place to go there.',
  },
  street: {
    road: { name: 'Road out', tall: 58, wide: 130, paint: paintSealedRoad },
    raid1: { name: 'Film museum', tall: 156, wide: 196, paint: paintMuseum, raid: 'museum' },
    raid2: { name: 'Docks', tall: 122, wide: 200, paint: paintDocks, raid: 'docks' },
    garage: { name: 'Mechanic', tall: 136, wide: 190, paint: paintBarn },
    shop: { name: 'Shop', tall: 158, wide: 196, paint: paintFishShop },
    camp: { name: 'Camp', tall: 108, wide: 184, paint: paintHillCamp },
    wreck: { name: 'Tour bus', tall: 92, wide: 180, paint: paintTourBus },
  },
  loungers: astoriaLoungers,
  barks: {
    day: [
      'ARF! It barks at you, and lies back down. That was all it had to say.',
      'ARF! Its breath gets to you a moment later. Fish.',
      'ARF! You say sorry. You are not sure what for.',
      'ARF! Somewhere down by the docks, another one agrees.',
    ],
    night: [
      'Arf. It barks without opening its eyes, and goes back to sleep.',
      '...arf. You woke it up, and it wants you to know that.',
      'Arf! Then a long, wet sigh. You feel judged.',
    ],
  },
  camp: {
    title: 'Camp above Astoria',
    thing: paintHilltopThing,
    view: paintLookout,
    floor: paintHilltop,
    bike: () => 'Your bike. It rode here on the back of the car, and thinks this is how it should always be.',
    car: {
      paint: (g, p, _, fitted) => paintCar(g, p, 4, fitted),
      about: ({ fitted, cumin }) => fitted.includes('seat') ? (fitted.length > 2 ? 'Your car: a stove, an upstairs, and a bed. You are one curtain away from a house.'
        : `Your car. The bed sticks out the back a little. ${cumin >= YOURS ? 'So does Cumin.' : 'It has a flag on it, and nobody in it yet.'}`)
        : fitted.includes('heater') && fitted.includes('rack') ? 'Your car. It has a chimney and an upstairs now. You are one curtain away from a house.'
        : fitted.includes('heater') ? 'Your car. It has a chimney now. There is cat hair on the good side of the stove.'
        : fitted.includes('rack') ? 'Your car, with a rack on the roof. You have ducked under it twice. It is over your head.'
        : 'Your car. It made it up the hill. It would like you to know that it was a big hill.',
    },
    settle: {
      enter: "There's a strange noise down by the water. So you drive the other way: up, until the road runs out.",
      look: 'A tower on top of the hill, painted all the way round. You could see anything coming from here. You look down.',
      seen: 'Sea lions. Hundreds of them. On the docks, in the street, on a parked car. Moose: “No. Freaking no.”',
      shouts: ['ARK!', 'ORK!', 'ARK ARK!'],
      camp: "You set up at the foot of the tower. It hasn't rained in an hour. Neither of you trusts it.",
    },
    radio: (t) => inTurn(t, isNight(t.half) ? [
      `“There you are! Say something, ${t.name}. Anything. ...Ha! ‘Anything.’ That's my kid.”`,
      '“I told the fella on the next channel that I talked to you. He cried. He sells insurance.”',
      "“You're coming in so clear. What's that barking? ...SEA LIONS? How many? ...HOW many?”",
      "“Go on, get some sleep. I'll stay on. You don't have to say anything. I just like the static better now.”",
    ] : [
      `“Morning, ${t.name}! Sleep all right? Good. Me too. First time in a while.”`,
      '“I made two plates of toast again. Then I ate both. It felt like progress.”',
      '“Put Moose on. ...I can hear him not talking. Tell him I can hear him not talking.”',
    ]),
    moose: {
      day: [
        '“Look at them. Hundreds of stinking pounds each, and not one of them has a freaking job.”',
        "“It's DRY here. My tail's twice the size. Don't touch it.”",
        "“The whole town smells like fish, and I'm up a hill. Who freaking even picked the hill?”",
      ],
      night: [
        '“They stopped barking. I hate it. Now I can hear them breathing.”',
        '“I can see the whole river from here. Nothing on it is my friend.”',
        '“He heard us. Your dad. ...I know you know. I\'m just freaking saying.”',
      ],
      basket: [
        "“The sun's out and I'm in a basket. Come back when it's freaking night.”",
        '“One of them looked at me. From down THERE. I looked back. I won.”',
        '“That car has a roof on it. This basket has the stinking sun. You do the math.”',
      ],
    },
  },
  mechanic: {
    who: TROLLEY_DRIVER,
    talk: [
      '“Thirty-one years on the riverfront trolley. One line, two ends. I never once got lost.”',
      "“That's your car? And it goes wherever you turn it? Who thought that was a good idea?”",
      '“A steering wheel. So any fool can change his mind at forty miles an hour.”',
      '“There were sea lions on my track. I rang the bell. They rang back.”',
      "“She runs fine. I checked. It's the going around corners I can't forgive.”",
      '“This barn has everything a car could need. It was all in a trolley first, where it was happy.”',
    ],
    finished: [
      "“She's warm, and she carries. All she needs now is a track.”",
      '“Nothing else on the timetable today. I made the timetable. I checked it twice.”',
    ],
    already: "“That's in, and it's staying in. I used trolley bolts.”",
    short: ['Bring me the parts.', 'No parts, no departure.', 'You are a few parts short.'].map((s) => `“${s}”`),
    fits: {
      heater: {
        offer: '“A stove, out of car 9. It kept forty people warm. It should manage one cat.”',
        paint: FITTING_CARDS.heater,
        done: {
          said: '“There. Chimney out the back. If it whistles, that means it likes you.”',
          about: 'It was in a trolley for sixty years. Moose was on it before it was bolted down.',
          note: "A big step closer to Moose. He'll have something to say about it, at camp.",
        },
      },
      rack: {
        offer: '“A roof rack, off the airport line. It holds three parts, for when you leave town.”',
        paint: FITTING_CARDS.rack,
        done: {
          said: '“Tied down at both ends. Things only fall off when you turn. So, you know. Do not.”',
          about: 'Brass, and polished every Friday since 1954. Your suitcase has never looked so important.',
          note: "On the ride to Portland, 3 spare parts can come along. Any more turn into scrap.",
        },
      },
      seat: (t) => t.cumin >= YOURS ? {
        offer: '“The back seat comes out, a mattress goes in. I have seen your dog. Take the mattress.”',
        paint: FITTING_CARDS.seat,
        done: {
          said: '“It sticks out the back. So will he. I tied a flag on it. Breathe in when you go around a corner.”',
          about: 'Off the night trolley. Cumin turned round on it three times, lay down across all of it, and asked where everyone else would sit.',
          note: "There's room for Cumin in the car",
        },
      } : {
        offer: "“The back seat comes out, a mattress goes in. Who's it for? ...You don't KNOW?”",
        paint: FITTING_CARDS.seat,
        done: {
          said: '“There. A bed for nobody. We had a night trolley like that. Ran it for eleven years.”',
          about: 'Off the night trolley, with a pillow. It sticks out the back a little, so whoever it is for had better not be tall.',
          note: "There's room in the car. Now you need someone to fill it",
        },
      },
    },
    shut: 'The trolley barn is shut. A note on the door: “Last trolley has left. Next one: morning. Do NOT steer anything while I am out.”',
    parked: { x: 44, y: 6, w: 136, h: 86, foot: 78, scale: 1, paint(g, p, _, fitted) {
      g.translate(62, 78);
      paintCar(g, p, 4, fitted);
    } },
  },
  shop: {
    who: FISHMONGER,
    hello: {
      day: [
        "“Welcome in! That's the manager. Everything goes through him, so be polite.”",
        "“Fish, and whatever washes up! Point at something, and I'll ask the manager.”",
        "“You caught him in a good mood. You can tell, because he's breathing.”",
      ],
      night: [
        "“Shh. The manager is working late. He does his best thinking with his eyes shut.”",
        "“Yes, we're open late! He insisted. Well, he didn't leave, and I can't lock up around him.”",
      ],
    },
    fresh: {
      day: "“You're new! Fish heads, a fishing rod, and a lamp after dark. The manager picked them himself.”",
      night: "“You're new! Fish heads, a fishing rod, and tonight, the lamp. The manager picked them himself.”",
    },
    pitch: {
      food: { name: 'Food', line: '“Fish! Caught this morning. The manager had first pick, and second, and most of third.”' },
      bottle: { name: 'Bottle', line: '“Washed up on Tuesday. Throw it, and they all go look. The manager did, with his whole face.”' },
      bat: { name: 'Tough bat', line: '“Good for 15 hits, not 10. The manager chewed on it for a week, and it won.”' },
      bag: { name: 'Big bag', line: '“It has 6 pockets, not 5. The manager slept on it all winter, so it\'s broken in.”' },
      coat: { name: 'Storm coat', line: "“One extra heart, every raid. It's the only coat here he hasn't slept on. Too slippery.”" },
      heads: { name: 'Fish heads', line: '“For the sea lions at the docks. Toss them these, and keep your lunch. The manager gets a cut.”', full: "“Four is the limit. Toss those to the sea lions first, or they'll follow you home.”" },
      rod: { name: 'Fishing rod', line: '“Hooks things from three steps away, three times a raid. The manager taught me. He was the fish.”' },
      lamp: { name: 'Lighthouse lamp', line: "“You'll see two steps farther. A flashlight does one. Ships used to steer by this. Most of them.”", dark: "“You'll see two steps farther at night. By day it's lighting the manager. Come back after dark.”" },
      swap: { name: 'Swap a part', line: '“Two scrap for a part? Let me ask. ...He burped. That\'s a yes.”' },
    },
    swapNeeded: '“Two scrap for it. But the manager thinks you should keep that one. Look at his face.”',
    sold: {
      food: '“Sold! He watched you the whole time. That means he likes you. Or the fish.”',
      bottle: '“Sold! Mind the flipper on your way out.”',
      heads: "“Sold! Two heads. They're better than one. He laughs every time. That was him laughing.”",
      swap: '“Done! He never says so, but he loves a bit of metal.”',
    },
    notNow: {
      full: "“You have three spares already. The manager says you clink. He's right.”",
      noParts: '“No parts on you? Two scrap for each, when you have some. He\'s very firm. Well, he\'s very large.”',
    },
    about: {
      bat: { about: 'It was half of an oar. Nobody has asked about the other half.', note: 'Every raid: 15 hits instead of 10' },
      bag: { about: 'It came in on the tide. It has dried out, mostly, and smells like management.', note: 'Every raid: 6 slots in your bag instead of 5' },
      rod: { about: 'It has caught cod, boots, and one mayor. It makes no sound, which is more than you can say for the mayor.', note: 'Every raid: 3 casts, up to 3 steps away. Vending machines too, for no heart' },
      lamp: { about: 'It lit the river mouth for eighty years. Now it lights you. Try not to be steered around.', note: 'Night raids: you see 2 steps farther' },
      coat: { about: 'Bright yellow, and proof against rain, wind and teeth. Mostly rain and wind.', note: 'Every raid: one extra heart, the yellow one' },
    },
  },
  wreck: {
    title: 'The tour bus',
    about: 'It took film fans around to see where the movies were made. They left in a hurry, in the middle of one. Their luggage is still here.',
    finds: {
      scrap: [
        'A suitcase full of coat hangers. Nothing else. Somebody packed that.',
        'Eleven souvenir key rings, and not one key.',
        'A film can marked “THE END”. You try not to read too much into it.',
        'A selfie stick. It was always scrap.',
      ],
      food: [
        'Popcorn, in a souvenir bucket. It was stale when they bought it.',
        'A packed lunch, with a note: “Stay with the group!” Nobody did.',
        'A box of taffy. It may last you to Florida. The same piece.',
      ],
    },
  },
  road: {
    blocked: 'About forty sea lions are asleep on the only road out. You tried asking. Do all of these and it clears.',
    packed: 'Packed. In the road, one sea lion opens an eye, sniffs, and shuts it again.',
    ready: "That's everything! Cumin is at the road out, looking at forty sea lions. Tap the road out.",
    clears: { scene: 'clear', paint: (g, _, night, t) => (g.scale(1.25, 1.25), g.translate(0, -18), paintCumin(g, night ? 'scared' : 'happy', helmetOn(t))) },
    opened: {
      name: 'The road is clear',
      about: 'Forty sea lions, moved by one very loud dog. They grumbled all the way down to the river.',
      note: 'The road to Portland is open',
      paint(g, p) {
        poly(g, p.road, -16, -16, 6, -16, 24, 30, -36, 30);
        poly(g, p.line, -6, -10, -4, -10, -4, 0, -7, 0);
        poly(g, p.line, -7, 8, -3, 8, -3, 24, -8, 24);
        g.translate(-14, 20);
        g.scale(0.7, 0.7);
        paintSealedRoad(g, p, false, true);
      },
    },
  },
  pitch: 'Down to the Columbia and over the long green bridge. They say the rain stops there. They say something else started.',
  ride: [
    { who: 'Moose', text: () => "“It has a DOOR. I've shut it nine times. Freaking luxury.”" },
    { who: 'Dad', text: () => "“kssh... your dots are going FAST! Is it a car? You can't tell me. Is it RED?”" },
    { who: 'You', text: () => '“Orange, Dad. Mostly.”' },
    { who: 'Moose', text: () => "“He can't hear you. And there's a hole where the heater goes. The cold comes out of it. On PURPOSE.”" },
    { who: 'Moose', text: () => '“It stopped raining. I can feel my stinking ears.”', cue: 'dry' },
    { who: 'Dad', text: (name) => `“kssh... that's the big green bridge, ${name}. Four miles long. Don't look d... kssh”`, cue: 'bridge' },
    { who: 'Moose', text: () => '“I looked down.”' },
    { who: 'Moose', text: () => "“What's that noise? Like a hundred dogs gargling.”" },
  ],
  arrive: 'Your camp, on top of the hill. The radio is crackling, and for once it sounds close.',
};
