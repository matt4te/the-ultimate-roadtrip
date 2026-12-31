// Burns: sagebrush, flat-topped hills, and a round barn with somebody else's car in it. How it's drawn is in burns-art.ts, and its rules are in src/rules/journey.ts.
// It's still closed, and has no street yet: only practice links get here. First drafts: Matt hasn't approved these lines yet, except the hitchhiker's, which are his own (src/talks/hitchhiker.ts). Words in the strip have to fit at 375 wide.
// That the new car won't start stays a surprise, so nothing here may hint at its battery.
import { inTurn, isNight } from '../rules/camp.ts';
import { MINUS } from '../talks/hitchhiker.ts';
import { paintCar } from './aberdeen-art.ts';
import { barnPalette, paintAround, paintBarnDoor, paintBarnFloor, paintBarnThing, paintHayBed, paintPeek, STANDS } from './burns-art.ts';
import type { CampLook } from './index.ts';

export const BURNS: CampLook = {
  state: 'Oregon',
  palette: barnPalette,
  rain: false,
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
