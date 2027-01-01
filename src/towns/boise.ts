// Boise: potato fields, golden hills, and a camp in a potato the size of a bus. How it's drawn is in boise-art.ts. Its rules are in src/rules/journey.ts, where it's still closed: only practice links get here.
// All first drafts. Words in the strip have to fit at 375 wide.
// She and Dad love potatoes, and this is where that pays off (docs/DESIGN.md). What the launcher is for stays a surprise until the street is built: nothing here may mention it.
import { inTurn, isNight } from '../rules/camp.ts';
import { paintBeaver } from '../rides/boxes-art.ts';
import { paintSuv } from '../suv-art.ts';
import { fieldPalette, paintCrateBed, paintFieldFloor, paintFieldThing, paintFieldView, WINDBREAK } from './boise-art.ts';
import type { CampLook } from './index.ts';

export const BOISE: CampLook = {
  state: 'Idaho',
  palette: fieldPalette,
  rain: false,
  camp: {
    title: 'Camp in the potato',
    thing: paintFieldThing,
    trees: WINDBREAK,
    view: paintFieldView,
    floor: paintFieldFloor,
    home: { name: 'Your potato', w: 170, h: 104, x: 85, y: 76, cards: [58, -33, 5] },
    bike: () => "Your bike. It has been parked next to a lot of things. This is the first one you could fry.",
    car: {
      paint: (g, p, _, fitted, riding, suv) => paintSuv(g, p, fitted, undefined, riding, suv === 'lit'),
      about: () => "Your car. White, boxy, and full of sun. There's a wet footprint on the roof. It's webbed.",
    },
    settle: {
      enter: 'You pull up by a field. The beaver climbs down, nods to each of you, and walks off.',
      look: "You've gone very quiet. You're looking at something, over there. You haven't blinked.",
      seen: "It's a potato. It's the size of a BUS. And then you run.",
      runs: true,
      rider: paintBeaver,
      camp: "It has a door. It has a BED. You hug as much of it as you can reach. “That's a VEGETABLE,” says Moose.",
    },
    dogBed: paintCrateBed,
    radio: (t) => inTurn(t, isNight(t.half) ? [
      '“You took one to bed once. You were four. You named it Doctor Lumpy, and nobody was allowed to cook.”',
      "“Ask me how many ways there are to make a potato. ...I'll tell you anyway. ALL of them. That's the answer.”",
      `“Go to sleep, ${t.name}. You're inside one. It doesn't get better than today. ...Well. There's breakfast.”`,
    ] : [
      "“I had a potato for lunch. I drew a little face on it first. Then I couldn't. So I had toast.”",
      '“Somebody drove that thing around the country on a truck. For YEARS. I had the wrong job, kid. All that time.”',
      "“How's the potato? ...No, I know. You told me. I just like asking.”",
    ]),
    // Until the first morning he won't hear of it
    fresh: {
      day: [
        "“I'm not sleeping in a vegetable. I've slept in a box. I've slept in a SINK. I have freaking standards.”",
        "“It's got EYES. It's a bedroom with EYES. Is nobody else going to say anything?”",
        "“I'll be out here. In the open. Like somebody who doesn't live in a freaking side dish.”",
      ],
      night: [
        "“I'm fine out here. Is it warm in there? I'm not asking. I'm freaking even WONDERING.”",
        "“You left the door open a bit. I'm not coming in. I'm just saying it's open. A bit.”",
      ],
      basket: [
        "“This is where I sleep. It's a BASKET. Nobody has ever freaking mashed a basket.”",
        "“I'm looking at it. It's looking at me. And it has more stinking eyes.”",
      ],
    },
    dawn: {
      wake: "Moose is asleep in the potato, right in the middle of the bed, on his back. He'll tell you he wasn't.",
      moose: [
        "“I was INSPECTING it. For eight hours, with my eyes shut. That's how you inspect a freaking vegetable.”",
        "“It was warm, okay? It was warm, and it smelled like fries. If you tell the dog, I'll deny it.”",
      ],
    },
    moose: {
      day: [
        "“Somebody has to keep the middle of the bed warm. I didn't ask for the job. I'm just freaking good at it.”",
        "“It's a potato. It's also the best place we've ever slept. Both can be true. Don't write it down.”",
        "“That beaver came by. We sat. Nobody said a word. Best talk I've had on this whole stinking trip.”",
      ],
      night: [
        "“Move over. No. MORE. This potato is as long as a bus, and you're still freaking even on my bit.”",
        '“If we get hungry in the night, we eat the DOOR first. I want everybody to agree on that now.”',
        "“It creaks. A potato shouldn't creak. I've decided it's snoring. Good night, potato.”",
      ],
      basket: [
        "“I sleep in there. I LIVE out here. It's called having two places. Very freaking fancy.”",
        "“The basket knows about the potato. We've talked. It's fine. It's not fine. It'll be fine.”",
      ],
    },
    cumin: {
      day: [
        '“We live in a SNACK! I licked the wall! It was MORE WALL! I\'ll try again TOMORROW!”',
        '“Dad calls ME potato! And this is a BIG potato! So that\'s my MOM! ARF! HI, MOM!”',
        "“I dug a hole and there was a potato in it! I dug ANOTHER hole! ANOTHER potato! Who keeps LOSING these?”",
      ],
      night: [
        "“The dARFk can't get in! The walls are all POTATO! The dark doesn't even LIKE potato!”",
        "“I heard something in the field! It was a potato, GROWING! I told it good job!”",
        "“I'm guarding the door! It's ROUND on top! Nothing round has ever been bad! BALLS are round!”",
      ],
    },
    wren: {
      day: [
        "“It's plaster, on a steel frame. I know that now. I've decided not to know it when you're around.”",
        '“Whoever hung that door planed it twice. It shuts with one finger. I\'ve been shutting it all morning.”',
        '“The beaver\'s box had dovetail joints. DOVETAIL. For something you throw out of a plane.”',
      ],
      night: [
        '“I measured it. Twenty-eight feet. I wrote it down, and then I wrote ‘potato’ next to it, so I\'d believe me.”',
        "“There's a plate by the door. ‘Sleeps two. No gravy.’ Somebody had to learn that the hard way.”",
      ],
      short: ['But I need more parts than that. I dug for some. It was potatoes, all the way down.”', "Bring me the parts first. You won't let me use the potato. I did ask.”"],
    },
  },
  pitch: "On past the last of the sagebrush, where the ground is good. You've been talking about it since breakfast.",
  ride: [
    { who: 'Wren', text: () => "“There are seats free in there, and I'm out here. I can hear the bolts better. They're fine. Most of them are fine.”" },
    { who: 'Moose', text: () => "“Front seat. FINALLY. I can see everything from up here. It's more of the same. It's freaking even MORE of the same.”" },
    { who: 'Cumin', text: () => "“I saw a COW! It saw ME! We had a MOMENT! Go BACK! I didn't get its NAME!”" },
    { who: 'You', text: () => "“That sign said Idaho. That's where potatoes are from. All of them. From HERE.”", cue: 'idaho' },
    { who: 'Moose', text: () => "“You've said that nine times since breakfast. In the same freaking voice. It's the voice people use in church.”" },
    { who: 'Cumin', text: () => "“The SKY has a PRESENT! It's coming DOWN! There's a shadow, and it's getting BIGGER! Is it for ME?”", cue: 'boxes' },
    { who: 'Wren', text: () => "“They dropped beavers here once. In boxes, with parachutes. That's real. ...I don't think anybody told them to stop.”" },
    { who: 'Moose', text: () => "“He got out. He looked at me. He WALKED. I've never seen anybody that freaking dignified. And I own a mirror.”" },
    { who: 'You', text: () => "“Stay out of the shadows, and be polite. And if one's full of food, that's ours. That's just the law.”" },
    { who: 'Wren', text: () => "“That shadow's on US. It's staying on us. I'd say steer, but it's... it's better at this than you are.”", cue: 'roof' },
    { who: 'Cumin', text: () => "“There's somebody on the ROOF! I said hello ELEVEN times! He just looks at the ROAD! I LOVE him!”" },
    { who: 'Moose', text: () => "“Now YOU'VE stopped talking. You read that sign, and you stopped. What does it mean, ‘giant’? Giant WHAT?”" },
  ],
  arrive: 'Your camp, in a potato. You keep patting the wall. The radio is crackling.',
};
