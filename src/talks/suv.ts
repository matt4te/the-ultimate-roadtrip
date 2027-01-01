// What's said about the SUV in Burns: building it, the hatchback that stays behind, the click, and who knows where there's power. The rules are in src/rules/suv.ts, the panels in src/suv.ts. Only words, so scripts/check.ts can go through them. All first drafts.
// Dad's part is CANOE in src/talks/dad.ts, and what Moose, Cumin and Wren say at camp afterwards is `built`, `dead`, `powered` and `going` in src/towns/burns.ts.
// That it won't start is a surprise: nothing in SUV_WORDS may hint at it. AFTER, PITCH and SOLAR_WORDS come later, and may say anything.
// What stands next to a picture has to stay under about 105 characters. The strip holds 125.
import type { Line } from '../converse.ts';
import { SUV_PARTS } from '../rules/suv.ts';

type Crew = 'wren' | 'moose' | 'cumin';

export const SUV_WORDS = {
  title: 'The new car',
  /** In the strip, once you have all it takes. */
  WAITS: "Wren has seen the key. She's holding out her hand, and she isn't blinking.",
  /** In the strip, when you walk up to the sheet with the key, but without the parts. */
  need: (parts: number) => `Wren: “The KEY! Now ${SUV_PARTS} parts. You have ${parts || 'none'}. The rest comes out of our old one. Don't tell it yet.”`,
  OFFER: `“The key, ${SUV_PARTS} parts, and everything good out of our old one. That's the whole list. Stand back. ...Further.”`,
  have: (parts: number) => `You have the key, and ${parts} ${parts === 1 ? 'part' : 'parts'}`,
  GIVE: `Give her the key and ${SUV_PARTS} parts`,
  /** In the strip, while she builds. */
  OFF: "The sheet comes off. It's white, it's boxy, and it smells like nobody has ever had lunch in it.",
  MOVES: 'Everything comes over from the old car. The bed, the still, all the bolts. Wren has labeled the bolts.',
  CARD: {
    name: 'The new car',
    about: 'Five seats, square corners, and hardly a scratch. Cumin has sat in all five. He is still in two of them.',
    note: 'Yours now, with everything that was on the old one',
  },
  BYE: {
    title: 'The old car',
    lines: [
      { who: 'wren', text: "“That's everything. I left it the horn, though. You don't take somebody's HORN.”" },
      { who: 'cumin', text: '“Goodbye, car! You were my favorite car! You were my ONLY car! I licked you goodbye! TWICE!”' },
      { who: 'moose', text: "“It smelled. It rattled. It got us over the freaking mountains. ...There's hay in my eye.”" },
    ] satisfies Line<Crew>[],
    last: 'Tuck it in',
  },
  /** In the strip, as the barn comes back. */
  TUCKED: 'You pull the sheet over it, and pin on a note: “Gone driving. Back by nine.” It can have the sunny spot.',
  /** The old car from then on. */
  SHELL: 'Your old car, tucked in. The note says “Gone driving. Back by nine.” You didn\'t say which nine.',
  /** In the strip, until you've been in the new one. */
  WAITING: "Everybody is standing around the new car, pretending not to hurry you. Tap it to get in.",
  IN: {
    text: 'Wren has the key, and both hands on the wheel. The radio is on the dashboard. Moose called the front seat, by sitting in it.',
    go: 'Get in',
  },
  /** In the strip, as they do. */
  CLIMB: 'Everybody in. Five seats, and one to spare!',
};

export const AFTER = {
  /** The moment itself: the radio's picture, gone dark. */
  CLICK: 'Click.',
  lines: [
    { who: 'radio', text: "And that's all. No engine. And no Dad." },
    { who: 'cumin', text: "“He stopped right in the MIDDLE! Is it a game? I'll be quiet too! ...Did we win?”" },
    { who: 'wren', text: "“The battery's dead. It's been standing here since nine, and we never knew WHICH nine.”" },
    { who: 'wren', text: '“And the radio runs off the car. I moved it over. I moved EVERYTHING over. ...Sorry.”' },
    { who: 'moose', text: "“He never stops a story halfway. I've freaking even TRIED. ...So somebody fix it.”" },
    { who: 'wren', text: "“We need power. I can build nearly anything, and I can't build THAT. I hate saying that.”" },
  ] satisfies Line<Crew | 'radio'>[],
  /** Under the list of goals, which comes up next. */
  TIP: "Dad is still in the middle of a sentence. Find some power, and he can finish it",
  /** In the strip, tapping the car. */
  CAR: "The new car. Five seats, square corners, and one click. Wren has told it that it isn't its fault.",
  /** The same, with the panel home, and once it goes. */
  CAR_HOPES: "The new car. It has seen the panel, and it's trying not to get its hopes up.",
  CAR_GOES: "The new car. It goes, it lights up, and it runs on dinner and sunshine. Wren has told it that she's proud.",
  /** The radio, in turn. */
  RADIO: [
    "Nothing. Not even the crackle. You turn it all the way up, and now you can hear the barn.",
    "Nothing. You tell it about your day anyway. Moose pretends that he isn't listening.",
    "Nothing. Cumin has put a stick next to it, for when Dad gets back.",
  ],
};

/** The panel is home. The radio first, and then the car. Dad's part is CANOE_END in src/talks/dad.ts, and what Wren says about the work is AT_CAMP.FITS.solar in src/wren.ts. */
export const SOLAR_WORDS = {
  /** In the strip, when you get home with it. */
  CRACKLES: "The radio is CRACKLING! Cumin is spinning. Moose says HE didn't jump, somebody moved the floor. Tap it.",
  /** Tapping any of the three before you've listened. */
  HUSH: "Shh! Everybody is staring at the radio. Nobody says a word until you answer.",
  /** In the strip, when you have all it takes. */
  WAITS: "Wren has measured the panel, and then her sidecar, and then your scrap. She's ready when you are.",
  /** At the tent, by day, without batteries. And when you wake up. */
  CHARGES: 'The solar panel charges a set of batteries while you rest: you see farther on your next night raid.',
  CHARGED: 'The panel has charged a set of batteries.',
  /** Once it's on the sidecar: she tries the key again. */
  TRIES: 'Wren turns the key. Nobody breathes. Even the hay is quiet.',
  GOES: 'Click. ...It coughs, it shakes, and it GOES! All the lights come on. Somewhere outside, a hen is very surprised.',
  lines: [
    { who: 'wren', text: "“It GOES. I only built the bracket. The sun did the rest. I'm giving the sun partial credit.”" },
    { who: 'cumin', text: "“It used to only know ‘click’! Now it says VROOM! It's been PRACTICING!”" },
    { who: 'moose', text: "“Fine. It's not a couch. ...I'd just freaking even got used to the couch.”" },
    { who: 'dad', text: "“I hear a car! A GOOD one! ...And I can hear that nobody's got a seatbelt on. I'll wait.”" },
  ] satisfies Line<Crew | 'dad'>[],
  /** Under the list of goals, which comes up next. */
  TIP: 'The panel keeps the car charged for good. It still charges your batteries, too',
};

/** The shopkeeper, with her first yes in thirty years. */
export const PITCH = {
  title: 'Bright Side',
  lines: [
    {
      line: "“That's the face of somebody with a QUESTION. Thirty years I've waited for that face.”",
      replies: [
        { say: "“Our car won't start.”", back: ['“It needs POWER! Say no more! ...No, say it again. Slower. I want to remember this.”'] },
        { say: "“Do you know where there's power?”", back: ['“Do I know where... Sit down. No, stand. I always pictured you standing.”'] },
        { say: '“Do you like the SUN?”', back: ["“...That's MY line. Nobody has ever done my line to ME. Give me a moment.”"] },
      ],
    },
    {
      line: '“What if I told you that power falls out of the SKY? Every day? And nobody picks it up?”',
      replies: [
        { say: '“Then yes.”', back: ['“YES? There are nine more slides! Nobody has ever let me get to slide two!”'] },
        { say: '“How much is it?”', back: ["“It's FREE! It's the SUN! ...Why did I never START with that? Thirty YEARS!”"] },
        { say: "“We'll talk it over.”", back: ["“They ALL say that. But you're smiling. That's a yes with a hat on. I'm counting it.”"] },
      ],
    },
    "“My first yes! And I'm sold out. They went to the solar farm, every one. It's behind the gate.”",
    "“Walk AROUND the gate. There's no fence. They had money for one or the other, and I said: GATE.”",
  ] satisfies Line<'her'>[],
  CARD: {
    name: 'Your yes, in writing',
    about: 'It says “YES”, and the date, and “thank you”. She has framed her copy already.',
    note: 'The gate in town leads to the solar farm. Somewhere in there is a panel with nothing to do',
  },
};
