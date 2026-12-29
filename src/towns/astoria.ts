// Astoria: sea lions, a steep hill, and Dad, who can hear you. Only the way there and its camp so far. How it's drawn is in astoria-art.ts, and its rules are in src/rules/journey.ts.
// Matt has approved some of these lines (docs/DESIGN.md); the rest are first drafts. Words in the strip have to fit at 375 wide.
import { inTurn, isNight } from '../rules/camp.ts';
import { paintCar } from './aberdeen-art.ts';
import { hillPalette, paintHilltop, paintHilltopThing, paintLookout } from './astoria-art.ts';
import type { CampLook } from './index.ts';

export const ASTORIA: CampLook = {
  state: 'Oregon',
  palette: hillPalette,
  rain: false,
  camp: {
    title: 'Camp above Astoria',
    thing: paintHilltopThing,
    view: paintLookout,
    floor: paintHilltop,
    bike: () => 'Your bike. It rode here on the back of the car, and thinks this is how it should always be.',
    car: { paint: (g, p) => paintCar(g, p, 4), about: () => 'Your car. It made it up the hill. It would like you to know that it was a big hill.' },
    settle: {
      enter: "There's a strange noise down by the water. So you drive the other way: up, until the road runs out.",
      look: 'A tower on top of the hill, painted all the way round. You could see anything coming from here. You look down.',
      seen: 'Sea lions. Hundreds of them. On the docks, in the street, on a parked car. Moose: “No. Freaking no.”',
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
        '“That car has no heater. This basket has the stinking sun. You do the math.”',
      ],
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
