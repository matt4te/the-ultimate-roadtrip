// What whoever came along says once a raid is over, by how it went. When each is said is in src/rules/recap.ts. Matt has approved these.
// Losing never gets blame. Two lines or more for each, and only about what's true on every raid like that. At most 100 letters, or the panel doesn't fit on a small phone.
import type { Mood } from '../rules/recap.ts';

export const AFTER: Record<'moose' | 'cumin', Record<Mood, readonly string[]>> = {
  moose: {
    unseen: [
      '“Nobody saw us. That was all me. You were there too, I guess.”',
      '“Not one of them looked up. You walk like a freaking cat. That\'s the nicest thing I say.”',
      "“Never seen. Not once. Don't freaking tell anyone I'm impressed.”",
    ],
    ghost: ['“Nobody saw us. We didn\'t see any loot, either. One thing at a time.”', "“So quiet. So sneaky. Next time, let's freaking TAKE something.”"],
    empty: ['“All that, for nothing? I could have done nothing at camp.”', "“No loot. But we're both out. That's not freaking nothing.”"],
    chewed: [
      "“You got chewed on. More than once. Sit down for a stinking minute. I'll sit too.”",
      '“They bit you, and you kept going. Dumb. Brave. Come here.”',
      "“You must taste good. Rest. I'll keep watch. With my eyes open, even.”",
    ],
    chased: [
      '“I counted the times they saw us. Then I ran out of freaking paws.”',
      '“We said sneaky. That was not freaking even sneaky.”',
      '“They know us by now. I didn\'t give them my name. I gave them yours.”',
    ],
    nipped: ["“One bite. Let me see. Okay, that's freaking gross. You're fine.”", "“It only got you once. I've done worse to you over breakfast.”", "“Just the one bite. Don't pick at it. I lick mine.”"],
    long: ['“That was three naps long. You owe me three stinking naps.”', '“Did we move in? It felt like we freaking moved in.”'],
    short: ["“That's it? I'd only just freaking sat down.”", "“In and out. That's how a cat does it.”"],
    fine: [
      '“We have stuff, and I have all my legs. Good raid.”',
      '“Not bad. Some of that was freaking even on purpose.”',
      "“I've seen worse. I've seen YOU do worse. That was okay.”",
      '“Fine. That was fine. Is any of it for cats?”',
    ],
    // Nothing in the bag, but it was a visit to Wren, and she got something out of it.
    errand: [
      "“No loot. But the kid's fine, and so are we. Don't freaking tell her I checked.”",
      "“Empty bag. But she's glad we came. She'd freaking deny it. I respect that.”",
    ],
    lost: [
      '“You\'re heavy. I got you home anyway. Don\'t ask about your collar.”',
      "“We don't have to talk about it. We can just sit. I'm freaking great at sitting.”",
      "“It's only stuff. There's more stinking stuff. There's one of you.”",
    ],
    lostSoon: ["“That was quick. Let's call it a practice one. I won't tell your dad.”", "“Okay. So now we know where they are. That's freaking something.”"],
  },
  cumin: {
    unseen: [
      "“Nobody saw us! We were like two stARFish. They're very quiet. I've asked.”",
      '“We SNUCK! I\'ve never snuck before! It was so hARFd not to tell anyone!”',
      "“They never saw us! Not even me! And I'm THIS big!”",
    ],
    ghost: ["“Nobody saw us, and we took nothing. We're the nicest robbers in the world.”", '“So quiet! So empty! Next time I\'ll bring my mouth. It holds things.”'],
    empty: ['“We found nothing! But we found it TOGETHER.”', "“The bag is empty, so it's not heavy! That's so smARFt!”"],
    chewed: [
      "“They kept biting you! You're not even food! I checked.”",
      "“Lean on me. I'm big. I was going to lean on you, but we can take turns.”",
      '“You were so brave. I\'d have cried. I did cry. That pARFt was me.”',
    ],
    chased: ["“Everybody came to look at us! We're so populARF!”", "“So many of them came to say hi! I don't think it was hi.”", '“They saw us a LOT. I wagged. Was that wrong?”'],
    nipped: ["“It bit you! I'll lick it. That's medicine. It's wARFm medicine.”", "“One bite! I had one from a crab once. We're the same now.”", '“Does it hurt? Do you want to hold my ear? Everybody likes my ear.”'],
    long: ['“We were in there forever! I forgot what outside smells like. It smells like YOU!”', '“That was the longest one ever! Can we go again?”'],
    short: ["“Are we done? We hARFly stARFted! I'm ready for the next one!”", '“So fast! I was still saying hello to the door!”'],
    fine: [
      "“That was the pARFect raid! They're ALL the pARFect raid!”",
      "“You carry it, and I'll guARFd it. From behind. With my nose in it.”",
      '“Did you see us? I saw us! We were SO good!”',
      '“I smelled eleven things in there. One was you. Best one.”',
    ],
    errand: ['“No loot! But we saw the bike girl! She smells like a gARFage! That\'s the best smell!”', "“The bag's empty, but WE'RE not! We're full of visiting! I love visiting!”"],
    lost: [
      "“I pulled you home by your sleeve. It's longer now. The sleeve.”",
      "“You're awake! You're AWAKE! I guARFded you the whole time.”",
      "“The stuff's gone. But I've still got you, so I've got everything.”",
    ],
    lostSoon: ["“That one was hARFd. But short! Short is good when it's hARFd.”", "“They were rude. We'll go back when they're less rude.”"],
  },
};

/** On your own, only for never being spotted. */
export const ALONE: Partial<Record<Mood, readonly string[]>> = {
  unseen: ['Nobody saw you. Nobody to brag to, either, but still: nobody saw you.', 'You were never spotted. As far as they know, the shelves did that themselves.'],
  ghost: ['You were never spotted. Neither was any loot.', 'Nobody saw you, and nothing is missing. The perfect crime, minus the crime.'],
};
