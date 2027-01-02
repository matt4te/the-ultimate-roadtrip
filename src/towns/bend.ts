// Bend: high desert, a slow river, and a car with nothing left in it. How it's drawn is in bend-art.ts, and its rules are in src/rules/journey.ts.
// Open since 2027-01-01. First drafts: Matt hasn't approved these lines yet. Words in the strip have to fit at 375 wide.
// What the kettle is for stays a surprise. Nothing here may say more than that Wren wants it, except what's only said once the car runs (`fueled`, and `running`).
import { HEARD } from '../rules/calls.ts';
import { inTurn, isNight } from '../rules/camp.ts';
import { oval, shape } from '../art.ts';
import { paintToyCar } from '../bench-art.ts';
import { paintWren } from '../wren-art.ts';
import { paintCar } from './aberdeen-art.ts';
import { HIKER } from '../people.ts';
import type { Trip } from '../rules/trip.ts';
import type { Lounger, TownLook } from './index.ts';
import {
  desertPalette, paintBank, paintBankThing, paintBrewery, paintEyeSticker, paintFlipFlop, paintFloater, paintLostFound, paintOutfitter, paintPeaks, paintPumps, paintRiverGate, paintRiverView, paintRoundabout, paintRoundRoad, paintStarLady,
  paintSteelBall, paintSteelDeer, paintSteelKnot, paintSteelSalmon, paintTubeBed, paintVideoStore, paintWideStreet, PINES, ROUND,
} from './bend-art.ts';

/** The sculptures, always, and whoever is out. The lady with the stars is the one Dad listens to (`radio`, below). */
const about = (t: Trip): Lounger[] => {
  const night = isNight(t.half);
  const sculpture = (x: number, y: number, size: number, paint: (g: Parameters<Lounger['paint']>[0], night: boolean, up?: boolean) => void, name: string, tall: number, day: string[], dark: string[]): Lounger =>
    ({ x, y, still: true, paint: (g, up) => (g.scale(size, size), paint(g, night, up)), person: { name, tall: tall * size, says: night ? dark : day } });
  return [
    sculpture(-1.42, 0.605, 1, paintSteelDeer, 'Steel deer', 76, [
      'A steel deer, with googly eyes. It looks startled. It has looked startled since 2024.',
      'You look at the deer. One eye looks back at you. The other one is watching the steel ball.',
    ], [
      "Two eyes, shining in the dark. You're about to run. It's the deer.",
      "The deer stares at the stars. So that's what the eyes were for.",
    ]),
    sculpture(1.42, 0.6, 1, paintSteelBall, 'Steel ball', 64, [
      "A big steel ball, with googly eyes. Before the eyes, it was art. Now it's Doug.",
      'You wave at the ball. Its eyes roll. You try not to take it personally.',
    ], [
      "The ball's eyes shine like two small moons. The real one has the night off.",
      'You feel watched. You are. It means well.',
    ]),
    sculpture(-1.12, 0.868, 0.8, paintSteelSalmon, 'Steel salmon', 70, [
      "A steel salmon, jumping, with a googly eye. It has only just noticed that there's no water.",
      'It has been jumping for twenty years. The eye makes it look like it has regrets.',
    ], [
      'The salmon looks up. From down here, all those stars could be a river.',
      'One big shining eye. Moose would like to know who gave the fish a flashlight.',
    ]),
    sculpture(1.02, 0.872, 0.74, paintSteelKnot, 'Steel knot', 82, [
      'The plaque says “Untitled”. With the eyes on, it looks like it knows that.',
      'Nobody ever knew what this one was. Now it has eyes, and it looks like it would like to know, too.',
    ], [
      "It's still “Untitled”. But in the dark, with its eyes shining, it looks like it could be somebody.",
      'It looks left and right at the same time. In this town, at night, you respect that.',
    ]),
    ...(night ? [
      { x: 0.52, y: 0.665, paint: paintStarLady, person: { name: 'Star lady', tall: 48, says: [
        "“That one's Mister Pickles. Those two are Biscuit and Other Biscuit. I had a lot of cats.”",
        `“You're ${t.name}! Your dad goes on about you all night. I named one after you. It's small, but it won't go out.”`,
        '“He says goodnight to every one of them, your dad. By name. It takes him an hour.”',
      ] } },
      { x: -0.36, y: 0.61, paint: paintEyeSticker, person: { name: 'Somebody on a ladder', tall: 72, says: [
        "“I'm not doing anything. I'm holding a ladder. And a bag. ...All right. It's eyes.”",
        '“I tried it on a zombie once. He looked so much friendlier! ...He was not friendlier.”',
        "“Everything looks less lonely with eyes. I've done the mailbox. I've done my soup.”",
      ] } },
    ] : [
      { x: 0.42, y: 0.655, paint: paintFloater, person: { name: 'Somebody in an inner tube', tall: 48, says: [
        '“The water is a bit low today.”',
        "“They told me the river goes right through town. So here I am. In town. Any minute now.”",
        "“It's over THERE? ...No. I'm comfortable. It can come to me.”",
      ] } },
    ]),
  ];
};

/** The overdue tape at camp (src/rules/tape.ts). First drafts. `{}`: the late fee by now. What it is comes first, and then what everybody thinks of it. */
export const OVERDUE = {
  ALL: 'all the money there ever was',
  LINES: [
    "“A Fireplace: Three Hours.” It was due back the day you got to Bend. Late fee so far: {}.",
    'Late fee: {}. Moose: “For a FIRE. We HAVE a fire. Every night. For freaking FREE.”',
    'Late fee: {}. Wren: “It doubles every day. I did the math. Then I put the math away.”',
    "Late fee: {}. Cumin: “I wARFched the box all night! Nobody put the fire out! Good fire!”",
  ],
};

export const BEND: TownLook = {
  state: 'Oregon',
  palette: desertPalette,
  rain: false,
  vista: paintPeaks,
  around: paintWideStreet,
  hello: {
    day: 'Bend, Oregon. Wide and bright, with googly eyes on every sculpture. Tap a place to go there.',
    night: "Bend after dark. More stars than street, and the sculptures' eyes are shining. Tap a place to go there.",
    open: 'Bend, Oregon. The last roundabout is empty, for the first time in months. Tap a place to go there.',
    openNight: 'Bend after dark. Nobody is going around the last roundabout. Even the stars look relieved. Tap a place to go there.',
  },
  street: {
    road: { name: 'Road out', tall: 58, wide: 130, paint: paintRoundRoad },
    raid1: { name: 'Video store', tall: 150, wide: 196, paint: paintVideoStore, raid: 'video' },
    raid2: { name: 'Brewery', tall: 138, wide: 200, paint: paintBrewery, raid: 'brewery' },
    garage: { name: 'Gas pumps', tall: 116, wide: 190, paint: paintPumps },
    shop: { name: 'Shop', tall: 142, wide: 196, paint: paintOutfitter },
    camp: { name: 'Camp', tall: 100, wide: 184, paint: paintRiverGate },
    wreck: { name: 'Lost & found', tall: 100, wide: 184, paint: paintLostFound },
  },
  loungers: about,
  camp: {
    title: 'Camp by the river',
    thing: paintBankThing,
    trees: PINES,
    view: paintRiverView,
    floor: paintBank,
    bike: (t) => t.fueled ? 'Your bike. It has heard what the car eats now. It has never asked for so much as a cracker.' : 'Your bike. It looks at the car, and then at you. It has never once asked anybody for fuel.',
    car: {
      paint: (g, p, _, fitted, riding) => paintCar(g, p, 4, fitted, undefined, riding),
      about: (t) => t.fueled ? 'Your car. The needle is standing up, all the way over on F. It looks as surprised as anybody.' : 'Your car. The needle is lying flat on E, like it came here to sunbathe. It did get you here. Nearly.',
    },
    settle: {
      enter: "The engine coughs, says something rude, and stops. The car doesn't. It rolls on downhill, very quietly.",
      look: "It runs out of hill right at the river. “This is camp,” you say, as if you'd picked it. Nobody argues.",
      seen: 'Inner tubes all along the bank, and nobody to float in them. One flip-flop goes by. Just the one.',
      adrift: paintFlipFlop,
      dies: true,
      camp: 'You set up where the car stopped. Cumin gets into an inner tube, turns around twice, and is asleep.',
    },
    dogBed: paintTubeBed,
    radio: (t) => inTurn(t, isNight(t.half) ? [
      `“${t.name}, go outside and look up. ...You ARE outside. Well, look up. I'm looking too. Same ones. I checked.”`,
      "“There's a lady on here at night who names the stars. After her cats. We're up to Mister Pickles.”",
      "“Can you hear the river? Hold the radio up to it. ...Oh, that's nice. Leave it there a minute.”",
      // A raid sets out from the street or ends there, and one of the two is at night, when she's out
      ...(t.won.video || t.won.brewery ? ["“The star lady saw you go by! She says you're real. I KNEW you were real. It's just nice to hear it.”"] : []),
      ...(t.calls.wren === HEARD ? ['“Is the bird up on her bike, looking at the sky? Tell her it\'s bedtime. ...Tell her five more minutes.”'] : []),
    ] : [
      `“Morning, ${t.name}! Your dot hasn't moved. I've never been so glad to see a dot not move.”`,
      '“We ran out of gas once, you and me. You were four. You told everybody we lived there now.”',
      "“Is the potato in the water? Make him wait an hour after lunch. ...He's ALWAYS after lunch. Never mind.”",
    ]),
    moose: {
      day: [
        "“I knew at the mountain. I said NOTHING. That's called being the bigger freaking cat.”",
        "“That's a lot of river. Nobody asked me. If anybody HAD asked me, I'd have said ‘less stinking river’.”",
        '“The dog sleeps in a rubber ring now. In case the ground floods. I freaking even checked. It might.”',
      ],
      night: [
        "“Too many stars. Who needs that many? Pick ten good ones and turn off the freaking rest.”",
        "“It's so quiet I can hear the dog thinking. It's one note. It's a freaking even NICE note.”",
        "“If something comes out of that river, I'm not here. You never met me. The dog has a boat.”",
      ],
      basket: [
        "“Now THIS runs. Two wheels, one cat, no needle. I've been saying it since stinking Forks.”",
        '“Sun on the front, breeze on the back. The car had to die for this. Worth it.”',
        "“I can see the river from up here. It can see me, too. We have a freaking understanding.”",
      ],
    },
    cumin: {
      day: [
        "“Zzz... ARF! I wasn't asleep! I was guARFding the inside of my eyes!”",
        "“It's a bed with a HOLE in it! And the hole is for ME! Somebody knew I was coming!”",
        "“I'm on a boat! It's a land boat! It goes nowhere! I'm the cARFtain!”",
      ],
      night: [
        "“There's so many lights up there. Nobody can sneak up on us from the sky. That's one less side.”",
        "“If the dARFk comes, I'll float. That's what the ring is for. I'm pretty sure.”",
        "“The river talks all night. It says ‘shhhh’. So I'm being very, very quiet. AM I BEING QUIET?”",
      ],
    },
    wren: {
      day: [
        "“I had the car at exactly the right angle to stop here. On purpose. You can write that down.”",
        "“It isn't broken. It's EMPTY. That's completely different. Broken would be my fault.”",
        "“I rolled up here with my feet on the handlebars. Nobody saw. It was the best thing I've ever done.”",
      ],
      night: [
        "“You can see all of it out here. I counted a hundred and twelve, and then Cumin snored and I lost my place.”",
        "“Kevin said there's nothing past the mountains. This isn't nothing. I'm going to tell him so. If I see him.”",
      ],
      short: ["But I need more parts than that. I counted. The river didn't have any. I asked.”", "Bring me the parts first. I'm good, but I'm not ‘out of nothing’ good. Not yet.”"],
    },
    running: {
      moose: {
        day: [
          "“The car eats beans now. It eats before I do. I've got my freaking eye on that car.”",
          "“It smells like toast back there, and bad decisions. ...I'm not moving. It's freaking WARM.”",
          "“That's a lot of river. Nobody asked me. If anybody HAD asked me, I'd have said ‘less stinking river’.”",
        ],
        night: [
          "“It goes ‘pff’. All night. I freaking even told it to stop. It said ‘pff’.”",
          "“Too many stars. Who needs that many? Pick ten good ones and turn off the freaking rest.”",
          "“If something comes out of that river, I'm not here. You never met me. The dog has a boat.”",
        ],
        basket: [
          "“Fine. The car runs. It still hasn't got a basket, or a view, or freaking manners.”",
          "“This one runs on NOTHING. I'm just saying. Nobody ever had to cook for the freaking bike.”",
          "“I can see the river from up here. It can see me, too. We have a freaking understanding.”",
        ],
      },
      cumin: {
        day: [
          "“The car had DINNER! And then it went VROOM! When I have dinner, I go vroom TOO! We're the SAME!”",
          "“I sniffed the still! It sniffed me BACK! It goes pff! I go ARF! We've been talking all day!”",
          "“I'm on a boat! It's a land boat! It goes nowhere! I'm the cARFtain!”",
        ],
        night: [
          "“There's something behind the car, and it's BREATHING. ...Oh. It's the still. ...Is it still the still?”",
          "“If the dARFk comes, I'll float. That's what the ring is for. I'm pretty sure.”",
          "“The river talks all night. It says ‘shhhh’. So I'm being very, very quiet. AM I BEING QUIET?”",
        ],
      },
      wren: {
        day: [
          "“It runs on BEANS. I did that. I'm not making a big deal of it. I'm just going to say it a lot.”",
          "“I had the car at exactly the right angle to stop here. On purpose. You can write that down.”",
          "“It has a seat belt. The still, I mean. It's the only one of you that keeps it on.”",
        ],
        night: [
          "“You can see all of it out here. I counted a hundred and twelve, and then Cumin snored and I lost my place.”",
          "“It drips in threes, if you listen. I'm not counting. ...Four hundred and eleven.”",
          "“Kevin said there's nothing past the mountains. This isn't nothing. I'm going to tell him so. If I see him.”",
        ],
      },
    },
  },
  // Nobody works here: Wren does the car, at camp. She's always with you by now
  mechanic: {
    nobody: {
      day: ['The pumps are dry. The sign says to wait for the attendant. You wait a little while. It seems polite.'],
      night: ['The pumps are dry, and dark. Only their eyes are on.'],
    },
    found: [
      'The pumps are dry. The sign says to wait for the attendant. You wait a little while. It seems polite.',
      'You pick up the nozzle. One drop comes out, looks around, and goes back in.',
      'Dry. Wren gives the pump a pat, as if it did its best. She says the fuel is under control.',
      'Somebody has put googly eyes on the pumps. They watch you not get any gas.',
    ],
  },
  shop: {
    who: HIKER,
    hello: {
      day: [
        "“A hiker! How far have you come? Don't tell me in miles. Tell me in socks.”",
        "“I set out for a weekend. It's going so well that nobody has come to get me!”",
        '“Have you SEEN those mountains? They were there the whole time! I used to work in an office!”',
      ],
      night: [
        '“The best part of a hike is sitting down after, and talking about the hike. Sit!”',
        "“The slow walkers are out again. Terrible posture. But you can't fault the distance.”",
      ],
    },
    fresh: {
      day: '“Trekking poles, and a bear bell! Fresh in! Well, I found them. Next to a very empty tent.”',
      night: '“Trekking poles! And a bear bell! One pokes, one jingles. I have never been happier.”',
    },
    pitch: {
      food: { name: 'Food', line: '“Trail mix! I already ate the chocolate ones. That part is called the trail tax.”' },
      bottle: { name: 'Bottle', line: '“Throw it, and they all hike over to look. For some of them, it\'s the highlight of the day.”' },
      bat: { name: 'Tough bat', line: '“Good for 15 hits, not 10. It was a walking stick. It had a change of heart.”' },
      bag: { name: 'Big bag', line: '“6 pockets, not 5. The sixth is for the thing you never use, and carry anyway.”' },
      coat: { name: 'Storm coat', line: "“One extra heart, every raid. There's no bad weather, only bad coats! And bites.”" },
      rod: { name: 'Fishing rod', line: '“Hooks things from three steps away, three times a raid. I once caught a sign. I let it go.”' },
      lamp: { name: 'Lighthouse lamp', line: '“You see two steps farther at night. A flashlight does one. The moths will adore you.”', dark: "“You see two steps farther at night. I don't take it out by day. The sun gets jealous.”" },
      poles: { name: 'Trekking poles', line: '“They go in your hand, not a bat. One poke, and it lies down. No noise! No hard feelings!”' },
      bell: { name: 'Bear bell', line: "“Clip it on a slow walker, from behind. The rest follow him like he knows the way. He doesn't!”", full: "“Two bells is plenty. With three, you're a parade. I love a parade! Not in bear country.”" },
      swap: { name: 'Swap a part', line: '“Two scrap for it. First rule of the trail: if you don\'t need it, don\'t carry it.”' },
    },
    swapNeeded: '“Two scrap for it. But you still need that one. Second rule: if you need it, carry it.”',
    sold: {
      food: "“Snack break! You walked all the way to my counter. You've earned it.”",
      bottle: '“Side pocket, label out. There! Now you look like you know where you are.”',
      bell: "“It tells the bears you're coming! So clip it on somebody else. That works even better.”",
      swap: "“Done! That's one part you don't have to carry. Here's two scrap to carry instead.”",
    },
    notNow: {
      full: '“You have three spares already. Everybody overpacks for their first apocalypse.”',
      noParts: '“No parts on you? Good! Light feet! When you do have one, it\'s worth two scrap.”',
    },
    about: {
      bat: { about: 'It went up three mountains as a walking stick. Halfway down the third, it was needed for something else.', note: 'In your hand: 15 hits instead of 10' },
      bag: { about: 'It has a strap for every part of you, and one more that nobody has ever worked out.', note: 'Every raid: 6 slots in your bag instead of 5' },
      coat: { about: 'Tested on a mountain, in a blizzard, by a man who was having a lovely time.', note: 'In a loop on your belt: one extra heart, the yellow one' },
      rod: { about: 'It folds up so small that he has lost it four times. He found it with his foot each time.', note: 'In a loop on your belt: 3 casts, up to 3 steps away. High shelves and vending machines too, for no heart' },
      lamp: { about: 'He lit his tent with it once. Two people knocked, and asked if there were any rooms.', note: 'In a loop on your belt: you see 2 steps farther at night' },
      poles: { about: 'He walked four hundred miles with these. Then he sat down, and has been in a very good mood since.', note: 'In your hand instead of the bat: a shove sends a zombie 2 steps back and flat for 4 turns, silently' },
    },
  },
  wreck: {
    title: 'The lost and found',
    about: "Everything the river ever took off somebody's feet. Hundreds of flip-flops, and no pairs. You're welcome to check.",
    finds: {
      scrap: [
        'Two that match! ...No. Two lefts. There was a bit of chain under them, though.',
        'A padlock with no key. Then a key, for some other padlock.',
        'A bucket of lost sunglasses, all looking at you. The bucket has a good handle.',
        'A waterproof watch. It was not. The screws are fine.',
      ],
      food: [
        'A cooler, still shut. Inside are pickles. Nothing has ever happened to a pickle.',
        'A can with no label, tucked into a flip-flop. Somebody was keeping it warm.',
        'A sealed bag of marshmallows. It floated all the way here. You are almost sorry.',
      ],
    },
  },
  road: {
    blocked: 'The last roundabout. Zombies have been going around it for months, and none of them can find the exit.',
    packed: 'Packed. At the roundabout, the same zombie goes by for the third time. You nod at each other.',
    rounds: { many: 6, up: ROUND, middle: paintRoundabout },
    ready: "That's everything! Wren is at the road out, and she has brought somebody very small. Tap the road out.",
    clears: { scene: 'round', paint: (g) => {
      g.translate(0, -19);
      paintWren(g);
      g.translate(-15, 12);
      g.scale(0.42, 0.42);
      paintToyCar(g);
    } },
    opened: {
      name: 'Everybody out',
      about: 'They left by the exit, in one long line, behind one very small car. Wren says the third one even used his arm to signal.',
      note: 'The road out of Bend is open',
      paint(g, p) {
        shape(g, p.road, () => { g.moveTo(16, 0); g.quadraticCurveTo(27, -8, 30, -27); g.lineTo(39, -27); g.quadraticCurveTo(38, -2, 29, 14); });
        oval(g, p.road, 0, 8, 32, 17.6);
        oval(g, p.leaf2, 0, 8, 15, 7.4);
        g.scale(0.34, 0.34);
        paintSteelBall(g, p.sky[0] === desertPalette(true).sky[0]);
        g.translate(-46, 58);
        g.scale(1.3, 1.3);
        paintToyCar(g);
      },
    },
  },
  pitch: "Up over the mountains, past the snow, and out the other side, where they say it's all sky.",
  ride: [
    { who: 'Cumin', text: () => '“Bye, gARFden! Bye, flower that bit me! It waved! It waved with the bitey pARFt!”' },
    { who: 'Wren', text: () => "“I can see EVERYTHING up here. There's a mountain coming. Also, your roof is filthy.”", cue: 'mountain' },
    { who: 'Dad', text: (name) => `“kssh... that's the mountains, ${name}! Is it pretty up there? Don't tell me. ...No, tell me.”` },
    { who: 'You', text: () => '“It\'s really pretty, Dad.”' },
    { who: 'Moose', text: () => '“Nobody look at the little needle. I looked at it. Somebody freaking had to. NOBODY LOOK.”' },
    { who: 'You', text: () => '“What needle?”' },
    { who: 'Cumin', text: () => "“Tree! Tree! TREE! ...Where's the next one? WHO TOOK THE TREES? It's all SKY! It's so fARF!”", cue: 'desert' },
    { who: 'Wren', text: () => "“So is anybody going to say it? ...I'm not saying it. I'm sixteen.”" },
    { who: 'Moose', text: () => "“It's on E. That's E for ENOUGH. We've got freaking enough. Everybody think downhill.”" },
  ],
  arrive: 'Your camp, wherever the car stopped. The radio is crackling.',
};
