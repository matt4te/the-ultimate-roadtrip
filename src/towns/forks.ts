// Forks: what it looks like and what everyone there says. Its rules are in src/rules/journey.ts.
// First drafts: Matt hasn't approved these lines yet.
import { paintBike, paintThing, paintVista, palette, pine, poly, UPGRADES } from '../art.ts';
import { knowsGoals } from '../rules/calls.ts';
import { inTurn, isNight } from '../rules/camp.ts';
import { WON_OVER } from '../rules/moose.ts';
import { MECHANIC, SHOPKEEPER } from '../people.ts';
import { paintSite } from '../town-art.ts';
import type { TownLook } from './index.ts';
import { workLeft } from './work.ts';

/** The bike at camp, by how many repairs are done. */
const BIKE = [
  'Your bike, flat on its side. The front wheel is bent like a taco.',
  "Your bike. The wheel is round again, but the chain is rusted and it won't stand up.",
  "Your bike, standing up, with a shiny chain. There's nowhere to put things.",
  'Your bike, good as new. The basket on the front looks a little empty.',
];

export const FORKS: TownLook = {
  state: 'Washington',
  palette,
  rain: false,
  vista: paintVista,
  // Woods behind the houses, and at the edge of town
  around(g, p, w, at, span) {
    for (const [x, y, size] of [[0.03, 0.4, 0.2], [0.16, 0.37, 0.17], [0.86, 0.37, 0.18], [0.97, 0.4, 0.21], [0.02, 0.62, 0.22], [0.98, 0.62, 0.2], [0.04, 0.84, 0.17], [0.95, 0.88, 0.2], [0.8, 0.86, 0.17]])
      pine(g, x * 100 % 2 < 1 ? p.leaf : p.leaf2, x * w, at(y), size * span * 0.62);
  },
  hello: {
    day: 'Forks, Washington. Population: fewer. Tap a place to go there.',
    night: 'Forks after dark. A few lights are on. Tap a place to go there.',
    open: 'Forks, Washington. The road out is clear. Tap a place to go there.',
    openNight: 'Forks after dark. The road out is clear. Tap a place to go there.',
  },
  street: {
    road: { name: 'Road out', tall: 58, wide: 130, paint: (g, p, night, open) => paintSite(g, open ? 'open' : 'road', p, night) },
    raid1: { name: 'Gas station', tall: 160, wide: 200, raid: 'gas', paint: (g, p, night) => paintSite(g, 'gas', p, night) },
    raid2: { name: 'Grocery', tall: 134, wide: 200, raid: 'grocery', paint: (g, p, night) => paintSite(g, 'grocery', p, night) },
    garage: { name: 'Mechanic', tall: 142, wide: 190, paint: (g, p, night) => paintSite(g, 'garage', p, night) },
    shop: { name: 'Shop', tall: 160, wide: 200, paint: (g, p, night) => paintSite(g, 'shop', p, night) },
    camp: { name: 'Camp', tall: 106, wide: 180, paint: (g, p, night) => paintSite(g, 'camp', p, night) },
    wreck: { name: 'Wreck', tall: 100, wide: 180, paint: (g, p, night) => paintSite(g, 'wreck', p, night) },
  },
  camp: {
    title: 'Camp near Forks',
    thing: paintThing,
    bike: (t) => BIKE[t.bike] + workLeft(t),
    settle: {
      enter: 'Trees, a clearing, and nobody trying to eat you. No Moose, either.',
      camp: 'Tent up. And someone left a radio, still crackling. Now to find Moose.',
    },
    radio: (t) => inTurn(t, t.moose >= WON_OVER ? isNight(t.half) ? [
      `“Two dots, one tent. Best thing on this whole map. Goodnight, Moose. Goodnight, ${t.name}. Yes, in that order.”`,
      "“I made dinner for three again. Habit. I ate all three. Don't you worry about me.”",
      '“Moose hates the vet, thunder, and one particular chair. Just so you know. I freaking even love that cat.”',
      "“The road out is what matters now. Wheels and food, kid. The neighbors have started waving at your dots.”",
    ] : [
      '“kssh... both dots! ...give Moose a... kssh... no, a BIG one...”',
      '“kssh... wheels... kssh... FOOD... did I say food? ...kssh...”',
      "“kssh... sunny here. The porch is... kssh... two chairs. And a cat bed.”",
    ] : !knowsGoals(t) ? ["“...the gas station, in town. If you can hear me, go there. I'm watching your dot. I'm not even blinking.”"]
    : isNight(t.half) ? [
      "“Moose moves around more at night. His dot does laps. If he runs, it isn't you. Bring food next time.”",
      `“${t.name}, it's Dad. Moose hates noise. The vacuum, mostly. Go quietly, and he'll come round.”`,
      "“Your dot sat still for hours. I hope that's sleep. I'm going to say that's sleep. Goodnight, kid.”",
      "“You two are half an inch apart on my map. Half an inch! I've got it up on the fridge.”",
    ] : [
      '“kssh... still two dots... kssh... he likes TUNA, if you... kssh...” It might be clearer at night.',
      `“kssh... ${t.name}... drink some water... kssh...” It might be clearer at night.`,
      "“...and THAT'S why you never... kssh... Anyway! Love you!” It might be clearer at night.",
    ]),
  },
  mechanic: {
    who: MECHANIC,
    vehicle: 'Bike',
    offer: [
      "“That's not a wheel. That's a potato chip. One part, and I'll make it round.”",
      "“Chain's all rust. Brakes are a rumor. One part, and it'll stand up like a bike should.”",
      "“Needs a rack. And a basket, up front. Two parts. A bike ought to carry something.”",
    ],
    wants: [
      "“That's not a wheel. That's a potato chip.”",
      "“Chain's all rust. Brakes are a rumor.”",
      '“Needs a rack. And a basket, up front.”',
    ],
    fixed: [
      "“There. Round. That's the whole idea of a wheel.”",
      "“Chain's clean. Brakes bite. Squeeze 'em gentle, or you'll meet the road.”",
      "“Basket's good for ten pounds. Leave it out and something'll nap in it. Something always does.”",
    ],
    about: [
      'Round again, and it rolls where you point it.',
      'Goes when you pedal. Stops when you squeeze.',
      'A rack on the back and a basket on the front. Room to bring something along.',
    ],
    later: ['', "“Wheel first. No use in a chain if it won't roll.”", '“One thing at a time. The basket goes on last.”'],
    already: "“Did that one already. It's good.”",
    short: [
      "“Can't fix a bike with good intentions.”",
      "“I've got the wrench. You bring the parts.”",
      "“Come back when your pockets rattle.”",
    ],
    done: [
      "“Bike's done. Quit looking for things wrong with it.”",
      "“Rides straight. More than I can say for the road.”",
      "“Keep the chain oiled. That's all I've got to say.”",
    ],
    shut: "The garage is shut. A note on the door: “DAYLIGHT ONLY. Bike'll still be broke in the morning.”",
    shutDone: "The garage is shut. A note on the door: “DAYLIGHT ONLY. Your bike's fine. Go to bed.”",
    cards: UPGRADES,
    parked: { x: 60, y: 0, w: 60, h: 70, foot: 57, scale: 1.25, paint(g, p, done) {
      g.translate(30, 40);
      paintBike(g, p, done);
    } },
  },
  shop: {
    who: SHOPKEEPER,
    hello: {
      day: [
        "“Welcome! Eleven years I said this was coming. Eleven! Anyway. Beans?”",
        '“Back again! My brother-in-law laughed at this shop. Great laugh. I miss it.”',
        "“Come in, come in! Mind the sandbags. Everyone minds them now.”",
      ],
      night: [
        "“You came after dark! Good. That's when I bring out the nice things.”",
        "“Shh. Night stock. I don't show it to people who called me ‘intense’.”",
      ],
    },
    pitch: {
      food: { name: 'Food', line: "“Beans! I have nine thousand cans. People said that was too many. People were wrong.”" },
      bottle: { name: 'Bottle', line: "“Empty bottle. Throw it, they all go look. Dumbest apocalypse I ever trained for.”" },
      bat: { name: 'Tough bat', line: "“Wrapped it myself. Good for 15 hits, not 10. I call it ‘the I-told-you-so’.”" },
      bag: { name: 'Big bag', line: "“My own bug-out bag! It has 6 pockets, not 5. I've got four more. Obviously.”" },
      light: { name: 'Flashlight', line: "“Brighter than yours! You'll see one step farther. So will I. I'll be watching.”", dark: "“You'll see one step farther at night. By day you can't tell if it works! Come back after dark.”" },
      swap: { name: 'Swap a part', line: "“A bike part for two scrap? Deal. I'm building something. Don't ask.”" },
    },
    swapNeeded: "“Two scrap for a part, sure. But doesn't that bike of yours still need it?”",
    sold: {
      food: '“Best before last March. Then again, so was everything.”',
      bottle: "“Aim away from yourself. You'd be surprised.”",
      swap: '“Pleasure! This is going to look great on the bunker.”',
    },
    notNow: {
      full: "“Three spares is plenty. You'll clink. They like clinking.”",
      noParts: "“Bring me a bike part, and I'll give you two scrap. I'm building something.”",
    },
    about: {
      bat: { about: 'Wire, tape and eleven years of waiting. It breaks later than the old one.', note: 'Every raid: 15 hits instead of 10' },
      bag: { about: 'Straps, pockets, and a whistle you should never blow.', note: 'Every raid: 6 slots in your bag instead of 5' },
      light: { about: 'It has four settings: bright, brighter, SOS, and one he says is only for owls.', note: 'Night raids: you see one step farther' },
    },
  },
  wreck: {
    title: 'The wreck',
    about: 'Everyone in Forks has been through this car at least once. Nobody has ever left with nothing.',
    finds: {
      scrap: [
        "Half a bumper, and most of a sticker: “HONK IF YOU'RE”.",
        'Four hubcaps. None of them are from this car.',
        'A license plate that says GR8 DAY.',
        "A jack. Now it's just you, the car, and gravity.",
      ],
      food: [
        "A granola bar under the seat. Best before: don't.",
        'Soup in the glove box. Someone had priorities.',
        'A lunchbox, with a note: “Have a great day, bug.”',
      ],
    },
  },
  road: {
    blocked: 'Blocked by logs and a wreck. Do all of these and it opens.',
    packed: "Packed. It's a lot of cans for one bike.",
    opened: {
      name: 'The road is open',
      about: 'The mechanic went through those logs like toast. He called it “clearing my throat.”',
      note: 'Tap Road out when you want to go',
      paint(g, p) {
        poly(g, p.road, -5, -24, 5, -24, 24, 32, -24, 32);
        poly(g, p.line, -1, -14, 1, -14, 2, 0, -2, 0, -2.4, 8, 2.4, 8, 3.4, 24, -3.4, 24);
        g.translate(-4, 22);
        g.scale(0.8, 0.8);
        paintSite(g, 'open', p, false);
      },
    },
  },
  arrive: 'Back in Forks. Moose says it smells the same.',
};
