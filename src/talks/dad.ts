// Dad's calls: the ones you have to hear (src/rules/calls.ts). Only words, so scripts/check.ts can go through them. What he says on other days is `radio` in each town's file.
// Before Astoria he can't hear you, so he never answers you. There he hears you for the first time, and from then on he always does. He knows what the trackers show him: two dots, and which town they're in.
// Lines have to fit beside his picture at 375 wide: about 125 letters. `{name}` is yours.
import type { CallId } from '../rules/calls.ts';

/** Dad, unless it's Moose. */
export type Said = string | { moose: string };
/** What he says, and what you can answer: three things, none of them wrong. `back` is what comes of it. */
export type Ask = ({ line: string } | { moose: string }) & { replies: readonly { say: string; back: readonly Said[] }[] };
export type Call = { lines: readonly (Said | Ask)[]; tip: string };

export const HELLO: Call & { card: { name: string; about: string } } = {
  lines: [
    "“kssh... testing. This is Dad, at home in St. Augustine. I'm okay. I'm calling every channel there is.”",
    "“{name}, I put a tracker in your luggage. Don't be mad. My map says you're in Forks, Washington.”",
    "“Moose has one in his collar. He's in Forks too. But your dots aren't together, and I don't like that.”",
    "“I can't hear you. I don't know if you can hear me. So let's try something.”",
    "“There's a gas station in town. Go there. If your dot moves, I'll know.”",
  ],
  card: { name: 'Dad', about: "He's at home in St. Augustine, watching two dots on a map." },
  tip: 'Go to the gas station, so he knows you can hear him',
};

export const MOOSE_BACK: Call & { card: { name: string; about: string } } = {
  lines: [
    "“Your dots are together. They're TOGETHER! You found him!”",
    "“Moose! Buddy! If you're listening, I freaking even LOVE you!”",
    'Moose turns his back on the radio.',
    "“I bet he's ignoring me. He'll tell you why. Let him. He talks more than he lets on.”",
  ],
  card: { name: 'Moose has opinions', about: 'He has things to say, and most of them are complaints.' },
  tip: 'Tap Moose to talk. He has something new each day and each night, and it brings you closer.',
};

/** Once Cumin has joined, in Astoria. Dad has never met him: he isn't from home, and has no tracker. */
export const DOG: Call & { card: { name: string; about: string } } = {
  lines: [
    {
      line: "“{name}? There's breathing on the line. That's not Moose. Moose doesn't breathe like that. NOBODY breathes like that.”",
      replies: [
        { say: "“That's Cumin. He's a dog.”", back: ['“Cumin. Like the spice?”'] },
        { say: '“We found someone loud.”', back: ['“I meant a person! With a trumpet, or something!”'] },
        { say: "“Dad, don't panic.”", back: ["“I'm not panicking. I'm standing up. I was going to stand up anyway.”"] },
      ],
    },
    {
      line: '“A dog? How big?”',
      replies: [
        { say: '“Big.”', back: ['“...How big??”', '“...That big?? Okay. Okay. Good for him.”'] },
        { say: '“You know our couch?”', back: ['“I know our couch. ...HOW big??”', '“...With the CUSHIONS?”'] },
        { say: "“He thinks he's a sea lion.”", back: ['“Ha! Okay. And how big is a... ...How big??”'] },
      ],
    },
    {
      line: '“Does Moose know?”',
      replies: [
        { say: '“Moose found him.”', back: [{ moose: '“He found ME. I was up a freaking post, minding my own business.”' }, '“Oh, he LIKES him.”'] },
        { say: "“He says he's fine with it.”", back: [{ moose: "“I'm FINE. Everybody stop asking if I'm freaking fine.”" }, "“He's fine! I know that voice. That's his fine voice.”"] },
        { say: '“Ask him yourself.”', back: ["“Buddy? Listen. There's a dog.”", { moose: "“I KNOW there's a dog. I can freaking even SMELL that there's a dog.”" }] },
      ],
    },
    'Cumin barks at the radio. A second later the radio barks back, in your dad\'s voice. Cumin is beside himself.',
    "“HA! Now THAT'S loud. If something large is lying in that road, {name}, let him go and say good morning to it.”",
    "“He hasn't got a dot. I'll draw him on the map myself. ...How do you draw a dog? Never mind. He's a potato with ears.”",
  ],
  card: { name: 'Two dots and a potato', about: "Dad has drawn Cumin on his map, in pen. It's not to scale. He says it nearly is." },
  tip: 'Cumin is your someone loud. The list at the road out says what else it takes',
};

/** Once Wren has moved in, in Portland. She has no tracker either. He's the first to ask whether anybody knows where she is. */
export const WREN_JOINED: Call & { card: { name: string; about: string } } = {
  lines: [
    {
      line: "“{name}, somebody's humming on your end. That's not you. You hum flat. You get that from me.”",
      replies: [
        { say: "“That's Wren. She's a mechanic.”", back: ['“Wren. Like the bird?”'] },
        { say: '“You said to find a mechanic.”', back: ["“And you FOUND one? I've been looking for a good one for thirty years!”"] },
        { say: '“She says she found us.”', back: ['“Ha! That\'s a mechanic, all right.”'] },
      ],
    },
    {
      line: '“Hold on. A person? A whole PERSON? ...Does she eat?”',
      replies: [
        { say: '“Beans. Standing up.”', back: ['“Standing UP? Sit her down, {name}. Tell her a dad said so.”'] },
        { say: '“She says she forgets to.”', back: ["“Put a plate down next to her and walk away. That's how I got you through seventh grade.”"] },
        { say: '“More than Cumin does.”', back: ['“More than the POTATO? ...Good. Good for her. Pack extra.”'] },
      ],
    },
    {
      line: '“And how old is she?”',
      replies: [
        { say: '“Sixteen.”', back: ['“...Sixteen.”'] },
        { say: '“Old enough to be right.”', back: ['“So, sixteen.”'] },
        { say: '“She has homework.”', back: ['“She has... Oh. Oh, kid.”'] },
      ],
    },
    "“Does anybody know where she is? ...No. No, I guess not. Well. Somebody does now.”",
    'Wren has stopped hammering. She is looking very hard at a bolt.',
    "“I'm putting her on the map. She hasn't got a dot, so I drew a bird. It's holding a wrench. It came out as a fork.”",
    '“And tell her helmets. For everybody. I don\'t care who\'s driving. I don\'t care if it\'s the potato.”',
  ],
  card: { name: 'Two dots, a potato and a bird', about: 'Dad has drawn Wren on his map. He pressed hard, so nobody can rub her out.' },
  tip: 'Wren works on the car at camp, day and night. Tap her to see what she can build',
};

/** Once the car runs on what the still makes. He taught you to drive, and this wasn't in it. */
export const FUELED: Call = {
  lines: [
    {
      line: '“Is that an ENGINE? {name}, I can hear an engine. Whose engine is that?”',
      replies: [
        { say: '“Ours.”', back: ['“OURS? It was EMPTY! There\'s nothing out there to put in it! ...What did you put in it?”'] },
        { say: '“Guess.”', back: ["“I don't like ‘guess’. The last time you said ‘guess’, it was a raccoon. What did you put in it?”"] },
        { say: '“Moose, tell him.”', back: [{ moose: '“It eats BEANS. The car freaking even eats BEANS now. I\'m the only one here who still gets asked.”' }] },
      ],
    },
    {
      line: '“You put WHAT in the car?”',
      replies: [
        { say: '“Dinner, mostly.”', back: ["“DINNER? You put... And it RAN? ...What kind of dinner? No. Don't tell me. I've eaten that kind of dinner.”"] },
        { say: '“Wren built a still.”', back: ["“Out of the KETTLE? That's what the kettle was... She's SIXTEEN! ...Is it a good one? It sounds like a good one.”"] },
        { say: '“It\'s under control.”', back: ["“Oh, no. No, no. That's HER word. You've caught it. It's spreading.”"] },
      ],
    },
    "Wren leans in. “Nobody's allowed to drink it. I made a sign.”",
    "“...She made a sign. Okay. Good. My deck didn't have a sign. It should have had a sign.”",
    "“So the car eats now. Then listen, because this is the rule: you eat FIRST. All of you. Then the car.”",
    '“You\'ll never have to stop for gas again, kid. I\'d have driven you anywhere. ...Take the long way. It\'s free.”',
  ],
  tip: 'The still comes along from here, behind the car',
};

/** In the new car, in Burns, until Wren turns the key. It breaks off in the middle of the last line, so this isn't in callFor(): src/suv.ts plays it. The end of it, “...and that's why I don't own a canoe.”, is CANOE_END, for once the radio is back. */
export const CANOE: readonly (Said | Ask)[] = [
  {
    line: "“Everybody in? Seatbelts. I'll wait. ...I can hear that nobody is doing it. I'll wait.”",
    replies: [
      { say: '“Okay. NOW everybody is.”', back: ["“That's my kid. A new car! You know what this calls for? The canoe story.”"] },
      { say: '“There are FIVE, Dad.”', back: ['“FIVE seatbelts! We had one, and the cooler wore it. Did I ever tell you about the canoe?”'] },
      { say: '“Cumin ate his.”', back: ["“Then he's wearing it on the inside. That counts. Did I ever tell you about the canoe?”"] },
    ],
  },
  '“So my friend Gary finds a canoe by the road. It has a sign on it: ‘FREE’. And that, {name}, was the first sign.”',
  'Wren sits up very straight, and puts the key in.',
  "“So we're out in the middle of the lake. Gary stops paddling. And he looks down, and he says, ‘Is it supposed to—’”",
];

/** Once the solar panel is home, and the radio is back. He has been talking the whole time, and never notices that he was gone. Nobody ever finds out what happened in the middle. */
export const CANOE_END: Call = {
  lines: [
    {
      line: "“...and that's why I don't own a canoe.”",
      replies: [
        { say: "“Dad! You're BACK!”", back: ["“Back? I haven't gone anywhere. I've been sitting right here, telling you about the canoe.”"] },
        { say: '“Is WHAT supposed to WHAT?”', back: ["“Ha! That's just what Gary said. Word for word. You tell it better than I do.”"] },
        { say: '“What happened to the lake?”', back: ["“Oh, the lake's fine. They filled it back in.”"] },
      ],
    },
    { moose: "“He skipped the MIDDLE. Go back. What was in the freaking MIDDLE?”" },
    "“It's a long one, I know. I looked up and it was dark out. Then it was light again. You're all good listeners.”",
    'Cumin howls at the radio for a whole minute. “See, the potato liked it,” says your dad.',
    {
      line: '“So! How does the new car drive?”',
      replies: [
        { say: '“It clicks.”', back: ["“A car's allowed one click. Ask your mechanic. She's sixteen, she'll know.”"] },
        { say: "“Wren's working on it.”", back: ["“Then I'm not worried. Tell her to eat something first. THEN the car.”"] },
        { say: "“It's a very good couch.”", back: ["“...I'm going to need somebody to draw me this car.”"] },
      ],
    },
  ],
  tip: 'The panel runs the radio. And when you have no batteries, it charges a set while you sleep through a day',
};

/** Each town's goals, in the order of TOWNS (src/rules/journey.ts). The list of them comes up after it, with the tip. */
export const GOALS: readonly Call[] = [
  {
    lines: [
      "“You went! Your dot went to the gas station! You can HEAR me! ...Okay. I'm not crying. It's the static.”",
      "“Now find Moose. His dot goes round and round town. It only says ‘Forks’, so look anywhere there's food.”",
      '“Then find something with wheels, pack all the food you can, and come home. Both of you.”',
      "“I'll be on every night. That's when the signal's best. Love you, kid. Go find my cat.”",
    ],
    tip: 'Check the radio at night. A ! means Dad has something you need to hear.',
  },
  {
    lines: [
      "“Two dots in Aberdeen! You did it! It rains there, {name}. Keep Moose dry. He won't thank you.”",
      '“Someone on here says the drawbridge is stuck in the air, and the crank is somewhere in the sawmill.”',
      "“It's too far for a bike from there. Find something with a roof, and pack more food this time.”",
    ],
    tip: 'This list is in the menu, and at the road out',
  },
  // The first time he hears you
  {
    lines: [
      {
        line: "“Two dots, way up on a hill. Smart. I wish you could tell me how you are.”",
        replies: [
          { say: '“Hi, Dad.”', back: ['“...”', '“...Say that again.”'] },
          { say: "“We're okay. Both of us.”", back: ['“...”', '“...Say that again.”'] },
          { say: '“You should see this view.”', back: ['“...”', '“...Say that again.”'] },
        ],
      },
      {
        line: "“That's YOUR voice! {name}! I knocked my coffee over. I don't care. Are you eating?”",
        replies: [
          { say: '“Are you?”', back: ['“Toast. I keep making two plates.”'] },
          { say: '“Beans, mostly.”', back: ["“Beans are good. Beans are fine. I'm not crying. It's the coffee.”"] },
          { say: '“Moose eats better than I do.”', back: ["“That's how it should be. That's exactly how I raised you.”"] },
        ],
      },
      '“Is Moose there? Buddy?”',
      {
        moose: "“Tell him I'm not here.”",
        replies: [
          { say: "“He says he's not here.”", back: ["“I HEARD him! Oh, he's furious. He sounds great.”"] },
          { say: "“He's sitting on the radio.”", back: [{ moose: "“It's WARM. That's the only freaking reason.”" }, '“Course it is, buddy. You stay right there.”'] },
          { say: '“He missed you.”', back: [{ moose: '“I did NOT freaking even say that.”' }, "“...He didn't say he didn't.”"] },
        ],
      },
      "“Okay. Listen. I hear the road to Portland is blocked. ‘Something large, and a lot of it.’ That's all anyone will say.”",
      '“So stock up, and find someone loud. Louder than you. You were such a quiet kid.”',
      "“I've got your channel now. I'm taping the dial down. Any time you talk, {name}, I'm here.”",
    ],
    tip: 'Dad can hear you from now on',
  },
  // Only a mechanic to look for. Who it turns out to be stays a surprise
  {
    lines: [
      {
        line: "“You've all stopped moving. Is everybody all right? My map says you're in a... rose garden?”",
        replies: [
          { say: "“It's lovely, actually.”", back: ["“Oh, good. You were due a lovely. I'm writing that on the map. ‘Lovely.’”"] },
          { say: '“We can\'t see out.”', back: ["“Then nothing can see in! I couldn't have picked better. I'd have picked the same one, only slower.”"] },
          { say: '“It bit the dog.”', back: ["“The GARDEN did? ...Oh, thorns. Tell him I'm sorry. Tell him it wasn't personal.”"] },
        ],
      },
      {
        line: "“And how's the car? Don't say ‘fine’. I heard it when you pulled in. I heard it from FLORIDA.”",
        replies: [
          { say: '“...Fine.”', back: ["“{name}. That is my own ‘fine’. I invented that ‘fine’.”"] },
          { say: '“It goes clunk.”', back: ['“Do the clunk for me. ...Oh no. Oh, I knew a car that did that. I used to have a car that did that.”'] },
          { say: '“Moose, tell him.”', back: [{ moose: '“It goes clunk. EVERY freaking corner. I\'ve started leaning.”' }, '“Thank you, buddy. That\'s very clear.”'] },
        ],
      },
      "“It's mountains after this, and clunk is no good on a mountain. You need a mechanic. A real one.”",
      "“There's a garage in Portland, but folks on here say it's shut. So ask around. Somebody always knows a somebody.”",
      '“And pack more than last time. It goes up, and then it goes on being up.”',
      "“I'd fix it myself if I were there. You'd hold the flashlight. I'd say you're holding it wrong. ...I'd love that.”",
    ],
    tip: 'Dad wants you to find a mechanic. This list is in the menu, too',
  },
  // The kettle, but not what for: he doesn't know either, and Wren won't say
  {
    lines: [
      {
        line: "“Your dot stopped. It's in a river. Are you in a river?”",
        replies: [
          { say: '“Next to a river.”', back: ["“NEXT to it. Okay. Okay. That's my pen. I drew the river too wide. I'm sitting back down.”"] },
          { say: '“Only the dog is.”', back: ['“Oh, the potato\'s fine. He\'s mostly sea lion. ...And the rest of you? Dry? Good.”'] },
          { say: "“It's a very nice river.”", back: ["“That's not a NO, {name}! ...Next to it? Say ‘next to it’ first! Always say that part first!”"] },
        ],
      },
      {
        line: "“So why there? People don't just stop. I've driven a lot of people a lot of places. There's always a reason.”",
        replies: [
          { say: '“We liked the view.”', back: ['“Uh-huh. I\'ve ‘liked the view’. I liked it for two hours, till the tow truck came. What\'s the needle say?”'] },
          { say: '“The car picked it.”', back: ['“The CAR picked it. ...{name}. What does the little needle say?”'] },
          { say: '“Moose, do you want to say it?”', back: [{ moose: "“FINALLY. It's on E. It's been on E since the freaking MOUNTAIN. Nobody would freaking even LOOK.”" }] },
        ],
      },
      "“Empty. Okay. That's okay. But nobody out there has fuel to sell, {name}. I've been asking since you hit the trees.”",
      'Wren leans over your shoulder. “Ask him about a kettle. A BIG one. Don\'t ask me why. It\'s under control.”',
      {
        line: '“A kettle? There\'s a brewery in Bend. They say there\'s a copper one in the back, big as a bathtub. ...Why?”',
        replies: [
          { say: "“She won't tell us.”", back: ["“Ask her if it's safe. ...No. Don't ask her. I heard the ‘under control’. I know that ‘under control’.”"] },
          { say: '“Tea, I hope.”', back: ["“That's a LOT of tea. ...Save me a cup.”"] },
          { say: "“She's drawing on a napkin.”", back: ['“Oh no. I built a whole deck off a napkin once. You remember the deck. You remember the DAY of the deck.”'] },
        ],
      },
      '“So find that kettle, get the car running, and pack plenty. It\'s a long, dry way to anywhere from there.”',
      "“And {name}? If you have to break down, do it by a river. That's good breaking down. I couldn't have done it better.”",
    ],
    tip: 'Dad knows where there is a kettle. This list is in the menu, too',
  },
  // The key, but not that the new car won't start: nobody knows that yet, and nothing here may hint at it
  {
    lines: [
      {
        line: "“You've stopped again. Was there an argument? ...There was an argument.”",
        replies: [
          { say: '“About what gets plugged in.”', back: ['“Oh, the SOCKET. I lost a whole vacation to that socket. Nobody won. The cooler won.”'] },
          { say: '“Nobody argued.”', back: [{ moose: '“EVERYBODY freaking argued.”' }, '“Thank you, buddy. I could hear it from the way the dot was driving.”'] },
          { say: '“We agreed on one thing.”', back: ["“A whole thing? ALL of you? {name}, that's one more than your grandparents managed in fifty years.”"] },
        ],
      },
      {
        line: "“So where are you? My map just says ‘nothing’ there. It isn't blank. Somebody typed it.”",
        replies: [
          { say: '“In a barn. A round one.”', back: ['“ROUND? Then nobody can make you stand in the corner. Somebody really thought about that.”'] },
          { say: '“Somewhere with a roof.”', back: ["“A ROOF! Hold on, I'm writing it on the map. I'm crossing out ‘nothing’. There. ‘Roof.’”"] },
          { say: '“The dog is eating the walls.”', back: ["“The potato is WHAT? ...Oh, it's HAY? Hay's fine. Hay is salad.”"] },
        ],
      },
      {
        line: '“And the car? ...You went quiet. Oh, no. For good, this time?”',
        replies: [
          { say: '“For good.”', back: ["“It got you over the mountains, though. Go and thank it. I mean it. I'll wait.”"] },
          { say: "“It's resting.”", back: ["“{name}. That's what I told you about the hamster.”"] },
          { say: "“There's another one here.”", back: ['“In the BARN? You broke down NEXT to a car? I take it all back. That\'s the best breaking down I ever heard of.”'] },
        ],
      },
      'Wren reads him the note off the sheet. “‘Gone dancing. Back by nine.’ That\'s all it says. It doesn\'t say which nine.”',
      "“Dancing! That'll be the hall at the fairgrounds. Folks on here say it never closed. Nobody's come home from it, either.”",
      "“Then that's where the key is. In a coat. You never dance with your keys, {name}. They jingle on the wrong beat.”",
      '“So build that car, and pack plenty. And if you meet whoever wrote that note, say thank you. Then run.”',
    ],
    tip: 'Dad thinks the key is where the dancing is. This list is in the menu, too',
  },
  // He has waited the whole trip for this town. What hangs over the road, but not what to do about it
  {
    lines: [
      {
        line: "“Are you there? You've stopped. Did you see one? {name}. Did you SEE one? Tell me EVERYTHING.”",
        replies: [
          { say: "“I'm standing in one.”", back: ["“You're—” Something falls over in Florida. “...I'm fine. That was the chair. You're IN one?”"] },
          { say: '“It has a door, Dad.”', back: ['“A DOOR. A potato with a DOOR. Hold on. I have to put the radio down and walk around the table.”'] },
          { say: '“I hugged it.”', back: ["“Course you did. How far round did you get? ...Not even HALF? Oh, that's a good one.”"] },
        ],
      },
      "“I've been waiting for this town since Forks. I didn't say so. I thought, if I say it, you'll drive too fast.”",
      {
        line: "“You were three. I gave you a plate of dinner. You picked up the potato, you looked at me, and you said...”",
        replies: [
          { say: '“‘Mine.’”', back: ["“‘MINE.’ And you wouldn't eat it. You carried it around till Thursday. I've never been so proud.”"] },
          { say: "“I don't remember.”", back: ["“You said ‘mine’. You took it to bed. I checked on the both of you. I still think about that.”"] },
          { say: '“You tell everyone this.”', back: ['“I tell EVERYONE this! The dentist knows this! The dentist had to sit down!”'] },
        ],
      },
      'Cumin barks into the radio, from very close by, for quite a while.',
      {
        line: "“And there's MY potato! You know I drew him on the map as one. Nobody ever asks why it's such a GOOD potato.”",
        replies: [
          { say: '“Why is it so good?”', back: ['“What did you think I practice on?”'] },
          { say: "“It's an oval, Dad.”", back: ["“It's an oval with FEELING. What did you think I practice on? There's a drawer. There are two drawers.”"] },
          { say: '“Moose, tell him.”', back: [{ moose: '“It looks like a foot. You drew the dog as a freaking FOOT.”' }, "“What did you think I PRACTICE on, buddy? That's forty years of work, that foot.”"] },
        ],
      },
      '“Okay. The road. Folks on here say the way out of Boise is shut. A big crowd, and something hanging over them.”',
      "“It's the New Year's potato, {name}. On a crane. They drop it at midnight. Only it never got to midnight.”",
      '“So pack plenty, and go and reach that potato. I don\'t know how. But if anybody was born for this, it\'s you.”',
      "“And draw me yours. With the door. Draw it badly, I don't mind. It's going on the wall next to mine.”",
    ],
    tip: 'Dad wants to hear about every potato. This list is in the menu, too',
  },
];

export const callFor = (id: CallId): Call => (id === 'hello' ? HELLO : id === 'moose' ? MOOSE_BACK : id === 'dog' ? DOG : id === 'wren' ? WREN_JOINED : id === 'fuel' ? FUELED : id === 'canoe' ? CANOE_END : GOALS[Number(id.slice(4))]);
