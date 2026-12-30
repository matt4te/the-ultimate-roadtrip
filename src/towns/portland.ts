// Portland: green, overgrown, and with a garage that's shut. How it's drawn is in portland-art.ts, and its rules are in src/rules/journey.ts.
// Only the way there and its camp so far. First drafts: Matt hasn't approved these lines yet. Words in the strip have to fit at 375 wide.
// Dad only says to find a mechanic. Nothing here may give away who that turns out to be.
import { inTurn, isNight } from '../rules/camp.ts';
import { paintCar } from './aberdeen-art.ts';
import type { CampLook } from './index.ts';
import { greenPalette, HEDGES, paintBeyond, paintGarden, paintGardenThing, PETALS } from './portland-art.ts';

export const PORTLAND: CampLook = {
  state: 'Oregon',
  palette: greenPalette,
  rain: false,
  camp: {
    title: 'Camp in the roses',
    thing: paintGardenThing,
    trees: HEDGES,
    beyond: paintBeyond,
    floor: paintGarden,
    bike: () => 'Your bike. A rose has started up the back wheel. Nobody has paid it this much attention since Aberdeen.',
    car: {
      paint: (g, p, _, fitted) => paintCar(g, p, 4, fitted),
      about: ({ fitted }) => fitted.includes('rack') ? 'Your car. There are roses on the roof rack now. You did not pack those.'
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
    ] : [
      `“Morning, ${t.name}! You're closer than you were in Astoria. I measured. I had to use spaghetti.”`,
      "“I went out and smelled the roses. All right, the neighbor's roses. Now we're both in a garden.”",
      "“Any luck with the car? Don't let anybody sell you a new one. Unless it's nice. Is it nice?”",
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
