// Burns: sagebrush, flat-topped hills, and a round barn with somebody else's car in it. How it's drawn is in burns-art.ts, and its street in burns-street-art.ts. Its rules are in src/rules/journey.ts.
// It's still closed: only practice links get here. Matt approved the street's words on 2026-12-31. The camp's and the ride's are first drafts, except the hitchhiker's, which are his own (src/talks/hitchhiker.ts). Words in the strip have to fit at 375 wide.
// That the new car won't start stays a surprise, so nothing here may hint at its battery. Only the shop may talk about the sun for a living, and nobody mentions the solar farm. It's behind the gate: on practice links that's always open, but on a real trip it has to stay shut until the car won't start.
import { inTurn, isNight } from '../rules/camp.ts';
import { MINUS } from '../talks/hitchhiker.ts';
import { paintCar } from './aberdeen-art.ts';
import { barnPalette, paintAround, paintBarnDoor, paintBarnFloor, paintBarnThing, paintHayBed, paintPeek, STANDS, streetPalette } from './burns-art.ts';
import { paintBillboard, paintBrightSide, paintDanceHall, paintFlatHills, paintHaystack, paintIceLady, paintNoFence, paintOldTown, paintPoet, paintPorch, paintRoundBarn, paintShadeFolk, paintVent, paintVentFolk, SALESWOMAN, VENT } from './burns-street-art.ts';
import type { Trip } from '../rules/trip.ts';
import type { Lounger, TownLook } from './index.ts';

/** Everybody goes where it's comfortable: by day under one awning, by night around one vent. Except whoever looks after Gerald, who likes it cold. */
const about = (t: Trip): Lounger[] => {
  const night = isNight(t.half);
  return [
    night ? { ...VENT, paint: paintVentFolk, person: { name: 'Folks at the vent', tall: 52, says: [
      "“Nobody knows where the warm air comes from. We took a vote, and we're not asking.”",
      '“Dale has had the middle since sundown. Dale says it\'s medical.”',
      "“Same folks as in the shade. Turns out we like each other. By day it's too hot to say so.”",
    ] } } : { x: -1.2, y: 0.615, paint: paintShadeFolk, person: { name: 'Folks in the shade', tall: 78, says: [
      "“Plenty of room! If you breathe in. ...No, all of us. On three.”",
      "“Ten past two! The shade's moving. Everybody one step left. ...LEFT, Dale.”",
      "“I've lived in Burns my whole life. Mostly in this bit of it.”",
    ] } },
    { x: night ? -0.7 : 0.45, y: night ? 0.845 : 0.655, paint: (g) => paintPoet(g, night), person: { name: 'Town poet', tall: 54, says: night ? [
      "“Hark! When the dead come creeping slow, the wise all know it's time to—” They've come, and gone. “...go.”",
      "“The vent is warm, but friend, do not lean in too close, or—” You smell smoke. “...it gets hot.”",
      "“Burns is named after a poet, you know. Not me. I'm the next one. ...That didn't rhyme. It was a WARNING.”",
    ] : [
      '“Beware, my friend, the hanging sign! It creaks, it swings, it—” CLANG. “...was fine.”',
      '“O mind your step! For on this street there is a hole that—” He\'s gone. “...likes your feet,” says the hole.',
      '“Hold on, hold on! The wind is high, and any hat may—” There it goes. “...fly.”',
    ] } },
    { x: 1.06, y: night ? 0.605 : 0.86, paint: (g) => paintIceLady(g, night), person: { name: 'Ice lady', tall: night ? 54 : 76, says: night ? [
      "“Gerald loves the cold. Look at him! Not a drop since sundown. He's having a wonderful night.”",
      '“They keep asking us over to that vent. I know what they\'re like. One of them has LEMONADE.”',
      "“Shh. He's asleep. You can tell because he's not dripping.”",
    ] : [
      '“This is Gerald. Last ice cube in the county. You may look. You may not breathe on him.”',
      "“He was twice this size in June. We don't talk about June.”",
      "“Don't say the M word. Say ‘he's relaxing’. ...I said don't BREATHE.”",
    ] } },
  ];
};

export const BURNS: TownLook = {
  state: 'Oregon',
  palette: barnPalette,
  outside: streetPalette,
  rain: false,
  vista: paintFlatHills,
  around: paintOldTown,
  over: paintVent,
  hello: {
    day: 'Burns, Oregon. One wide street, and hardly any shade on it. Tap a place to go there.',
    night: 'Burns after dark. It gets cold fast, and the whole town is around one vent. Tap a place to go there.',
  },
  street: {
    road: { name: 'Road out', tall: 72, wide: 130, paint: paintBillboard },
    raid1: { name: 'Dance hall', raid: 'dance', tall: 150, wide: 196, paint: paintDanceHall, shut: 'The doors are stuck, for now. Inside, the music never stopped. Neither did the dancing. All those feet, right on the beat.' },
    raid2: { name: 'Gate', raid: 'farm', tall: 136, wide: 190, paint: paintNoFence, shut: "A gate, chained twice, with no fence on either side. You could walk around it. Nobody can think of a reason to." },
    garage: { name: 'Ball of string', tall: 116, wide: 190, paint: paintPorch },
    shop: { name: 'Shop', tall: 146, wide: 190, paint: paintBrightSide },
    camp: { name: 'Camp', tall: 106, wide: 184, paint: paintRoundBarn },
    wreck: { name: 'Haystack', tall: 92, wide: 170, paint: paintHaystack },
  },
  loungers: about,
  camp: {
    title: 'Camp in the round barn',
    thing: paintBarnThing,
    trees: STANDS,
    view: paintBarnDoor,
    beyond: paintAround,
    floor: paintBarnFloor,
    bike: () => "Your bike. That's two cars it has outlived now. It's trying very hard not to look smug.",
    car: {
      paint: (g, p, _, fitted, riding) => paintCar(g, p, 4, fitted, undefined, riding),
      about: () => 'Your car. It got you over the mountains, and then it was done. Wren has a list of the parts worth keeping.',
    },
    covered: () => "Somebody's car, under a sheet. The note on it says “Gone dancing. Back by nine.” It doesn't say which nine.",
    settle: {
      enter: 'A clunk, a sigh, and the car rolls into a big round barn and stops for good. “Again,” says Moose.',
      look: 'Another car, under a sheet, right in the middle. Yours must have wanted company.',
      seen: 'Wren lifts one corner. White, and hardly a scratch. “Good tires,” she says, and lets it down again.',
      dies: true,
      peek: paintPeek,
      camp: 'You put the tent up indoors. It seems confused. Cumin lies down in the hay and is mostly hay.',
    },
    dogBed: paintHayBed,
    radio: (t) => inTurn(t, isNight(t.half) ? [
      `“Look outside, ${t.name}. Out there it's so dark, you get the extra stars. The ones they don't put on the box.”`,
      "“It gets cold out there at night. Put on the thing I packed you. ...The itchy one. It's itchy because it's WARM.”",
      '“I\'m sitting on the porch. If you\'re by the fire, we\'re both outside, sort of together. I\'ll be quiet a minute.”',
    ] : [
      '“They built that barn to train horses in the winter. Round and round, till spring. ...I had a job like that.”',
      `“Stay out of the sun at noon, ${t.name}. Nobody has ever regretted some shade. I read that on a hat.”`,
      '“I drew the barn on my map. It\'s a circle. Best thing I\'ve ever drawn. I may do more circles.”',
    ]),
    moose: {
      day: [
        "“A round room. No corners. Where does a cat freaking even SULK in here?”",
        "“There's one sunny spot in this whole barn, and there's a CAR on it. A freaking car. In a blanket.”",
        '“It\'s cool, it\'s dim, and it smells like mice. I hate that I like it. Tell nobody.”',
      ],
      night: [
        '“That\'s too many stars. Somebody left ALL of them on. That\'s just stinking wasteful.”',
        "“I'm not cold. I'm sitting by the fire to GUARD it. From going out. Which would make me cold.”",
        '“The man with the sign. If I close my eyes, he\'s still freaking even smiling.”',
      ],
      basket: [
        '“Two cars dead, and this basket\'s still going. I don\'t want to say I told you so. I TOLD you freaking so.”',
        "“Best seat in the barn. High up, out of the hay, and nobody's stinking bed.”",
        "“If the new car hasn't got a basket, I'm staying in this one. You can drive alongside.”",
      ],
    },
    cumin: {
      day: [
        '“My bed is made of SNACKS! I ate the pillow! It was a GOOD pillow!”',
        "“I ran all the way round the bARFn, and I got back to ME! I was so happy to see me!”",
        "“There's a ghost in the middle! A big one! It's asleep! It smells like a CAR!”",
      ],
      night: [
        "“I've been staring at the big sheet all night! It hasn't blinked ONCE! It's so good at this! ARF!”",
        '“The dARFk is outside, and we\'re inside, and there\'s a FIRE in the door. The dark can\'t get past THAT.”',
        '“If I lie in the hay, nobody can see me. ...Can you see me? You\'re just saying that because I asked.”',
      ],
    },
    wren: {
      day: [
        "“I listened to the engine. It's not sleeping. I checked twice, and then once more, for it, not for me.”",
        "“That one under the sheet is BOXY. You can fix boxy. Everything's where you'd put it.”",
        "“Whoever parked that swept the floor first. You don't sweep for a car you're not coming back for.”",
      ],
      night: [
        '“If you lie on the roof of the car, you can see out the door AND up through the boards. I timed it. It\'s worth ten minutes.”',
        "“I knew what his sign meant. The first time. The second time I don't think HE knew.”",
      ],
      short: ["But I need more parts than that. I looked under the hay. It was more hay.”", "Bring me the parts first. I can't make them out of barn. I've thought about it.”"],
    },
  },
  // Nobody works here either: the ball of string stands in the garage's place. It only talks for now, so nothing here may promise a piece. And nobody jokes about who made it
  mechanic: (() => {
    const lines = [
      'A ball of string, taller than the door. Somebody wound it for years, a piece at a time. You just look, for a while.',
      'You walk all the way around it. The loose end is tucked in, very neatly. You leave it that way.',
      "Moose stares at it. “Nobody talk to me,” he says. “I'm being GOOD. This is what it freaking even LOOKS like.”",
      'Wren hugs it, to measure. “Four Wrens around,” she says, and writes that down.',
      "Red wool, fishing line, a shoelace. Everybody who came by added what they had with them.",
    ];
    return { nobody: { day: lines, night: lines }, found: lines };
  })(),
  shop: {
    who: SALESWOMAN,
    hello: {
      day: [
        '“Good afternoon! Do you own your own home? ...A tent! Lovely. And which way does it face?”',
        '“Thirty years of selling solar, door to door. You walked in by YOURSELF. Nobody move.”',
        "“I'm out of solar panels. I am not out of pitch. ‘Do you like the SUN?’ See? You're nodding.”",
      ],
      night: [
        "“No sun till six. I use the time to practice my smile. How's this one? ...And this one?”",
        '“I never knock after dark. You would be surprised what says ‘Come in’ these days.”',
      ],
    },
    pitch: {
      food: { name: 'Food', line: '“Beans! No moving parts, no upkeep, and they pay for themselves by dinnertime.”' },
      bottle: { name: 'Bottle', line: '“Throw it, and they all go and look. Nobody ever did that for my brochure.”' },
      bat: { name: 'Tough bat', line: "“Good for 15 hits, not 10. It has a warranty. The warranty is that I'd feel terrible.”" },
      bag: { name: 'Big bag', line: "“6 pockets, not 5. I kept brochures in it. You'll find a few. Give one to a friend.”" },
      coat: { name: 'Storm coat', line: "“One extra heart, every raid. In this heat? I know. But you haven't said no yet.”" },
      rod: { name: 'Fishing rod', line: '“Hooks things from three steps away, three times a raid. It also reaches doorbells.”' },
      lamp: { name: 'Lighthouse lamp', line: "“You see two steps farther at night. A flashlight does one. It's a very small sun.”", dark: "“You see two steps farther at night. By day it's up against the real one. I won't do that to it.”" },
      poles: { name: 'Trekking poles', line: "“In your hand, not a bat. One poke, and it lies down, without a sound. I never got to poke.”" },
      swap: { name: 'Swap a part', line: '“Two scrap for it. No interest, no paperwork. I do have paperwork, if you\'d like some.”' },
    },
    swapNeeded: "“Two scrap for it. But you still need that one. See, I'm honest. It's why I never sold any.”",
    sold: {
      food: '“That was a YES! ...I had nine more slides. Can I do the slides? I\'m doing the slides.”',
      bottle: "“Yes? YES! Sign here. It isn't a contract. I'd just like to have it in writing.”",
      swap: '“Done! So that\'s how it goes. You ask, and then the other person says yes. ...Huh.”',
    },
    notNow: {
      full: "“You have three spares already. So it's a no? That's fine! I know what to do with a no.”",
      noParts: '“No parts on you? Two scrap each, when you do. I\'ll call back Tuesday. I always call back.”',
    },
    about: {
      bat: { about: "It was a fence post at the last house on her route. They said no, but they said it nicely, and gave her the post.", note: 'In your hand: 15 hits instead of 10' },
      bag: { about: 'It has been to every door in the county, and to some of them twice. The strap knows the way.', note: 'Every raid: 6 slots in your bag instead of 5' },
      coat: { about: 'She wore it for a whole winter of knocking. One house gave her soup. She still talks about that house.', note: 'In a loop on your belt: one extra heart, the yellow one' },
      rod: { about: 'For ringing the bell from the gate, at the house with the goose.', note: 'In a loop on your belt: 3 casts, up to 3 steps away. High shelves and vending machines too, for no heart' },
      lamp: { about: 'She left it on in the window every night, in case somebody wanted to come in and ask about it. Somebody did.', note: 'In a loop on your belt: you see 2 steps farther at night' },
      poles: { about: 'They went up every driveway in the county with her. That includes the one with the goose.', note: 'In your hand instead of the bat: a shove sends a zombie 2 steps back and flat for 4 turns, silently' },
    },
  },
  wreck: {
    title: 'The haystack',
    about: "There's a needle in there somewhere. Everybody in Burns has had a look. You always find something, and it's never the needle.",
    finds: {
      scrap: [
        'Thin, and shiny, and sharp at one end! ...A nail.',
        'A thimble. You must be getting close.',
        'A horseshoe. It brings luck. It was lucky that you didn\'t sit on it.',
        'A pitchfork with one tooth left. That is nearly a needle. Everybody agrees: nearly.',
      ],
      food: [
        'A lunch box, from somebody else who came to look for the needle.',
        'Three eggs, and a hen with a few questions.',
        'A jar of peaches. Somebody hid it here so well that they never found it again.',
      ],
    },
  },
  road: {
    blocked: "A crowd of zombies, asleep under the only billboard for miles. By day it's for the shade. By night it's for the company.",
    packed: 'Packed. Under the billboard, one of them rolls over, and then all of them do.',
  },
  pitch: 'East, where the trees give up, and then the towns do. They say you can see tomorrow from there.',
  ride: [
    { who: 'Moose', text: (_, t) => (t.fitted.includes('heater') ? "“There is ONE socket in this car. One. And it's for my heater. We're done here. Good freaking talk.”" : "“There is ONE socket in this car. One. It's for my heater. I don't freaking even HAVE a heater. It's the principle.”") },
    { who: 'Wren', text: () => "“My drill's on four percent. My drill built this SEAT. Has anybody else's thing built a seat? No? Then plug in the drill.”" },
    { who: 'Cumin', text: (_, t) => (t.fitted.includes('helmet') ? '“Plug in my helmet! It doesn\'t do anything! Maybe that\'s WHY!”' : "“Plug in my TAIL! It never stops! It must be nearly EMPTY!”") },
    { who: 'You', text: () => "“It's for the radio. Nobody unplugs Dad.”" },
    { who: 'Cumin', text: () => "“PERSON! In the middle of NOTHING! He's smiling! He has a SIGN! What does it say? I can't read! What does it SAY?”", cue: 'hitcher' },
    { who: 'Wren', text: () => "“No. ...I know what it means. I'm not explaining it. No.”" },
    { who: 'Moose', text: () => "“Six miles or seven? If he can't pick a freaking NUMBER, he's not picking a seat. No.”" },
    { who: 'Cumin', text: () => "“I like EVERYBODY! I've never not liked anybody! I like him, too! ...No.”" },
    { who: 'You', text: () => "“That's the first thing you three have ever agreed on.”", cue: 'onward' },
    { who: 'Cumin', text: () => "“He's THERE again! The same him! With a chair! Did we drive in a circle? Is the road ROUND?”", cue: 'again' },
    { who: 'Hitchhiker', text: () => `“${MINUS}”`, cue: 'melt' },
    { who: 'Wren', text: () => "“Okay, that's not how it goes. I know how it goes. That's not how ANY of it goes.”", tip: 'hitchhiker' },
    { who: 'You', text: () => "“He has a chair and a cooler. He's fine. He's doing better than we are.”", cue: 'sober' },
    { who: 'Moose', text: () => "“What was that? That clunk. We've had clunks. That was a freaking GOODBYE clunk.”" },
  ],
  arrive: 'Your camp, in a barn with no corners. The radio is crackling.',
};
