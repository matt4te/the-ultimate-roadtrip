// Bend: high desert, a slow river, and a car with nothing left in it. How it's drawn is in bend-art.ts, and its rules are in src/rules/journey.ts.
// Only the ride there and its camp so far. First drafts: Matt hasn't approved these lines yet. Words in the strip have to fit at 375 wide.
// What the kettle is for stays a surprise. Nothing here may say more than that Wren wants it.
import { HEARD } from '../rules/calls.ts';
import { inTurn, isNight } from '../rules/camp.ts';
import { paintCar } from './aberdeen-art.ts';
import type { CampLook } from './index.ts';
import { desertPalette, paintBank, paintBankThing, paintFlipFlop, paintRiverView, paintTubeBed, PINES } from './bend-art.ts';

export const BEND: CampLook = {
  state: 'Oregon',
  palette: desertPalette,
  rain: false,
  camp: {
    title: 'Camp by the river',
    thing: paintBankThing,
    trees: PINES,
    view: paintRiverView,
    floor: paintBank,
    bike: () => 'Your bike. It looks at the car, and then at you. It has never once asked anybody for fuel.',
    car: {
      paint: (g, p, _, fitted, riding) => paintCar(g, p, 4, fitted, undefined, riding),
      about: () => 'Your car. The needle is lying flat on E, like it came here to sunbathe. It did get you here. Nearly.',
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
