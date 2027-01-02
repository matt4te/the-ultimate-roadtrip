# Design

Only what Matt has said or approved is under "Decided". The rest is Claude's proposal until he agrees to it.

## Decided

**The game.** A zombie apocalypse hit while you were far from home. You cross the country one town at a time, building a clan and a better vehicle, to get back.

**Who's waiting.** Your dad is at home in St. Augustine, reaching out to you by radio. He's the reason for the trip home.

**How it starts.** You were travelling with Moose, Dad's cat, for no bigger reason than that, when the outbreak hit. It separated you in Forks. At first you're only trying to find each other; getting home comes after. An intro animation shows how it happened, with Moose in it, and why you're setting up camp in the woods.

**The intro.** Only for new trips, to tap through or skip. Each scene replays until you tap. You and Moose are on vacation in a rental car (you earn a van much later) and stop for snacks in Forks. The outbreak hits while you're at the counter: vicious zombies get between the two of you, Moose bolts one way, and the crowd pushes you the other. The car is lost, so you grab your luggage, find the broken bike and carry it from then on, and run for the woods, the only place with nobody in it. It ends with two eyes in the dark, somewhere in town. It never mentions the tracker, since Dad does.

**Tutorial cards.** Each once per trip, and only for new trips: your camp, right after finding it and before the radio; your first raid, before you move; the first time a zombie sees you; and Forks' street, once Dad's second call has opened all of it, which explains the places you can go. Resources are explained the first time you return to camp with them, now and for any added later. None goes on top of another card, or repeats what Dad's say. Their words, in `src/tips.ts`, are drafts Matt has seen.

**Radio calls.** Some things wait until you've listened to Dad: one call very early, to establish who's on the other end; one before you can talk with Moose for the first time; and one at each new camp, which introduces the town's goals. Each gets a tutorial card. It has to be clear that the radio is worth checking, especially at night.

**How Dad knows.** The radio only goes one way, until Astoria: you hear him, and he can't hear you. There's a tracker in your luggage and one in Moose's collar, so he sees two dots on a map and which town they're in. He knows you're listening because you do the first thing he asks: go to the gas station. So he never answers anything you say. In Astoria he hears you for the first time, and from then on he always does: the radio doesn't go back to one-way.

**What the radio calls hold back.** Tapping something that waits says why, and the radio hops.
- The first call, at the first camp: the road sign waits for it. Dad asks you to go to the gas station, and until you've been there, everything else in Forks waits. Going is enough, win or lose.
- The second, back at camp: he saw your dot move, and gives you Forks' goals. If you won and came out in town, the card there says he's calling, and a "!" over Camp points you back. The next raid and the road out wait for it. The shops don't.
- When Moose is back: talking with him waits, and so does leaving Forks for good.
- At each new camp: the road sign waits, and the call gives the town's goals. The list of milestones comes up right after, and isn't in the menu before.
- You tap through a call without replies. Astoria's is the first real conversation.

**Tutorial cards.** One the first time you land at camp, in town and on a raid.

**The world.** Towns are thin, and tech and resources are low. There are still people alive, and some are raiders or scammers.

**Tone.** Darkly funny, with real heart.

**Place.** The real USA, coast to coast: from the Pacific Northwest to home in St. Augustine, Florida.

**Sound.** On from the start, with a switch in the menu, and the game is just as playable on mute: sound never tells you something the screen doesn't. Quiet, with loud moments: footsteps and groans sit low, and what carries is loud, such as a bottle, a bark, the saw or a downpour. Made in code first, with nothing downloaded. Matt found the first five fine for now.

**Music.** Agreed on 2026-12-30: warm, dusty road-trip guitar, for camp, town, raids and rides, by day and by night. On raids it's sparse and tense. It has a switch of its own. Played on steel strings, which Matt picked over nylon and an old electric. Each stretch of the country gets tunes of its own. The desert, from Bend on, has the same guitar in an open tuning, with a bottleneck and a faint echo. Matt heard its first tune on 2027-01-01 and liked it.

**Shape.** One linear journey that always moves forward. The only loops are the raids within a town. It's long and slow to progress, a game to kill time with, so there are 30 towns, listed in `docs/JOURNEY.md`.

**The hero.** Always a girl: the story is about her, her dad and the people she meets (Matt, 2026-12-31). A new trip opens on a shuffled one, in colors that go together, and you change any part: hair, eyes, mouth, skin, hat, glasses, cheeks, the shirt and its pattern, what's on her legs, and the backpack. And you pick a name. She stands big at the top, and everything you tap is below. From the second town on there's a mirror in your tent, where you can change anything about her for free, and each new town adds something to wear: a rain hat in Aberdeen, a sailor collar in Astoria, a rose in Portland, a shirt with mountains in Bend and star shades in Burns (Matt wants that kept light: nothing to collect).

**Day and night.** Each raid takes half a day, so a day raid is followed by night. You can sleep through to the next half, which costs food and gives your next raid one extra heart. Nothing depends on the real clock.

| | Day | Night |
|---|---|---|
| You | See the whole site | See only as far as your flashlight |
| Zombies | Slow, but spot you from far off | Faster and more of them, but see less far |
| Raiders | Out on patrol | Asleep at camp, with a few guards |
| Loot | Normal | Better, with rare finds |
| Town | Shops and mechanic open | Night market: rare goods, more scammers |
| Companions | The dog is at its best | Moose and the raccoon are at their best |

**Look.** Sun-faded travel poster: flat shapes, no outlines, light grain (`docs/look/day.png`), with a night version. `docs/look/mockup.html` draws the mockups; `?l=a` is day and `?l=n` is night.

**Screen and engine.** Portrait, in Phaser 4.

**Messages.** A strip at the top says what just happened: cream when it's new, red when you're bitten or spotted, and dark once you've moved on. Raids show the rain just below it. The bottom is only for what you touch. No card to tap away for everyday messages: cards are for the big moments.

**Towns.** You unlock a town on the map and settle in for a while. Milestones must be met before you can move on: unlocking a vehicle, finding a companion, collecting enough of a resource, and so on. NPCs include shops for bartering, mechanics and weapon stores, with more of them in larger towns.

**Forks, the first town.** The camp stays as your home base on the edge of town, with Dad's radio, your bed and later Moose, and more to do there over time. Its road sign leads into town. The shopkeeper is a cheerful doomsday prepper, a little smug about being right. The mechanic is a gruff retired logger who only talks about the bike. Both are "for now". The raids are the gas station and a grocery store, and Moose can turn up at either.

**The grocery.** At the gas station you avoid being seen; here you avoid being heard. Most zombies are asleep on their feet until a noise wakes them. Spilled cans crunch underfoot, bottles wake sleepers, and every bat hit echoes, but there's always a quiet way round. The manager, in a tie, is awake and doing his rounds, and has the key to the stock room. It's mostly food; bike parts are only in the stock room. At night more of them are up, and the stock room is better. It gets harder only with wins there. It's open from the start, with a hint to try the gas station first.

**Finding Moose.** He's glad to see you, but in his first two meetings zombies scare him away. Noise brings zombies, and he knows it, so what you learn on raids wins him over. It takes three visits, at most one step on each, and each step gets a pop-up card. Each can happen at the gas station or the grocery, in any mix, so you needn't raid one place three times.
1. The glimpse: two eyes, low down. He sees it's you and starts to come over, until a zombie scares him off.
2. The gift: walk up to him and leave one food from your bag. He digs in, until it happens again, and he bolts with the last bite.
3. The slow blink: wait near him for three turns without a sound. This time nothing comes, and he does. Any noise, or moving, starts the three turns again.

The scare is a short scene, not a real threat, so it can't lose you a raid. By day an arm bursts through his gap in the wall. By night a zombie that's really there groans in the dark, and shows for a moment, without noticing you. If you've killed them all, the groan comes from outside, and the visit still counts.

By day he sleeps in the stock room, so you have to open it. By night he prowls the rest of the place, and his eyes show in the dark. Before the third step, a noise makes him hide for a few turns. Losing a raid never loses his trust, and he can't be hurt. He doesn't talk until he's won over. Afterwards he lives at camp: by Dad's radio, or by day in the bike's basket once it has one. He'll ride in it when you take the road. Finding him and fixing the bike open the road out.

**Moose himself.** Matt's real cat, a Maine Coon and tabby mix: a big, long-haired brown tabby with dark stripes, a tan belly, a white chin and a bushy, dark-tipped tail. He talks, and often says "freaking", "stinking" and "freaking even". He loves treats, exploring outside and long naps. In the story he's Dad's cat, and was travelling with you. When it rains, he stays under cover: at Aberdeen's camp in the hatchback, and at night, once he likes you, by your tent under a flap of tarp. On raids he rides in your backpack until you're indoors, which changes nothing about the raid. What he says about the car changes once it has doors.

**What Moose is mad about.** The trip was Dad's idea, so he's mad at Dad, and is going home to tell him so in person. He's happy to see you. Dad knows from the first call that Moose was with you, and freaking even loves him.

**A friendship that grows.** Agreed, and the pattern for all the companions. At camp you tap Moose and pick one of three replies. There's one new conversation each half-day.
- What brings you closer: a conversation, more so if he likes your reply; a raid together, even a lost one; and a snack, once each half-day. It never goes down.
- Five levels: Tolerates you, Used to you, Likes you (don't tell), Trusts you, Freaking family. The level shows by his name, with paw prints. Forks opens the second, Aberdeen the third, and later towns the rest.
- At each new level he tells you a bit of his story, and sits nearer to your tent.
- From the second level he leaves you food or scrap about one sleep in three, and from the third it can be a part. Later there will be a raid perk, such as a second trip into the stock room.

**Raids.** Each town has several raiding sites, which cost materials to enter. You avoid enemies, solve puzzles, fight, and collect resources, vehicle upgrade materials and other finds.
- Turn-based on a grid: you swipe a step, then the enemies step. Matt found the first raid workable, and wants to reconsider this later, after a few towns.
- If a raid goes badly, you lose the haul and the entry cost, but never your vehicle, companions or town progress.
- Bottles and the bat start fresh each raid. Bottles you buy come along on top until you throw them, and upgrades last. A bad raid never makes the next one harder.
- Food and scrap stack in the bag, two to a slot. Parts take a slot each. Dropping takes out one thing at a time.
- One poor scavenging spot is always free, so you can't get stuck broke.
- Harder raids, agreed on 2026-12-30, after Matt found all three towns too easy and hearts worth nothing. The numbers are still open:
  - You can spend hearts for loot: reaching through broken glass costs a heart, and gets you something good. That also makes sleeping and the storm coat worth it.
  - A bite knocks loot out of your bag. It stays on the ground, so you can go back for it.
  - Zombies get tougher sooner, from the second town on.
  - Wounds don't last between raids: a bad raid still never makes the next one harder.
  - The glass is a smashed vending machine, one on every raid, with 2 food or 2 scrap you can see. It asks before it takes the heart, and never takes your last. It's in every town on purpose, since hearts need a use everywhere.
  - A bite knocks out the last slot of your bag, whole. It lands about 2 steps away and stays marked, even in the dark.
  - From Aberdeen on, raids start at the middle difficulty, and are at their hardest after your first win. One zombie on each wears a hard hat, which the first hit only knocks off. Forks stays as gentle as it was.
  - In Aberdeen the parts, food and scrap should be done at about the same time, after about 6 raids. So its raids give fewer parts, and more food and scrap.

**Companions.** Friends and pets you find and unlock, each good at finding certain things. There's lots of dialogue and relationship building as the clan grows.
- One comes with you on your raid and brings an ability.
- Others can go out on their own while you raid, alone or together. How many you can send is limited, and the more who go together, the more they bring. They never fail (Matt, 2027-01-01). It starts in Boise.
- Moose the cat (early) and Gibbz the turtle (late) are among them. The rest will be refined later.
- They return when your own raid ends. No real-world timers.

**Vehicles.** Bike, then car, then van, then RV. The vehicle sets the clan's size. Cars, vans and RVs each have several tiers; the vans are a minivan, then a Sprinter.

**The ride between towns.** A short scene to tap through or skip. On the way to Aberdeen you pedal down the coast with Moose in the basket while he and Dad trade a few lines, and it starts dry and ends in rain. It takes half a day. Everything comes along, except that leftover parts become 2 scrap each, so nobody stockpiles parts for the next vehicle.

**Driving there yourself.** Matt chose a driving minigame for the rides on 2026-12-31, and agreed to this:
- Hold your thumb down to drive, and slide it to steer. Lift it and the car rolls to a stop, so you can put the phone down at any moment.
- Dodge potholes, wrecks and wandering zombies, and pick up food and scrap along the way.
- Failing is cheap: a bump costs some of what you picked up on this ride, and never the car, a friend or your supplies.
- Each ride has its own trick, such as rain on the coast to Aberdeen, where you pedal the bike with Moose in the basket, or the long bridge to Astoria.
- The talking stays: Dad and the others chat while you drive, and you can still skip the ride.
- The ride to Astoria came first, on a practice link. Once he liked it, the rides to Aberdeen and Portland followed, and he had all three turned on for real trips on 2026-12-31. Bend's and Burns' followed on 2027-01-01, when those towns opened.

**Finding where to camp.** Every new town starts with a short scene of you finding your camp there. In Aberdeen that's where you find the car, and it stands right by your tent from then on.

**Aberdeen, the second town.** It rains day and night. The camp is an old boatyard by the river, with the tent under an upturned boat, and the bike, the radio and a new message from Dad. The street runs to a gray harbor with cranes. The shopkeeper is a former TV weatherman, wrong for 20 years, who now says rain every day and is right. The mechanic is a cheerful boat builder who has never fixed a car and keeps calling yours a boat, there by day only. The free scavenging spot is a beached fishing boat. The raids are the cannery and the sawmill. The milestones are building the hatchback, packing 12 food and 8 scrap, and the drawbridge's missing crank, in the sawmill's locked office. The hatchback takes 8 parts: tires (2), battery (1), engine (3), doors and seats (2).

**The rain on raids.** Downpours come and go on a rhythm you can see, with a countdown. While it pours nobody hears anything; in the drizzle, noise carries as usual. They see just as well either way. The two raids use it in opposite ways.
- The cannery: be loud while it pours. The best loot is in sealed crates you have to pry open, which is noisy.
- The sawmill: be loud while it's quiet. Switching on the big saw pulls every zombie in earshot to it for a while, and in a downpour that's wasted.

**No riding back.** The way back to Forks was only open until Aberdeen had a raid. It's always forward now.

**Astoria is open, and can be finished.** Whoever has finished Aberdeen drives on from there. Its road out leads to Portland.

**The ride to Astoria.** In the hatchback, over Aberdeen's lowered drawbridge in the rain, with Moose at the window. Halfway the rain stops and the sky opens, and it ends on the long green bridge, with a strange noise ahead. Dad still can't hear you.

**Astoria, the third town.** Designed with Matt on 2026-12-28. Its ride, camp, street and docks raid are built. The people left and the sea lions moved in: they lie all over the docks, the street, a bench, a parked car. The rain is over.
- **The camp** is on the hill, at the foot of the Astoria Column, looking down on the town, the river and the long green bridge. The hatchback stands by the tent. You find the place by driving uphill, away from a strange noise, and from the top you see that it's hundreds of sea lions.
- **The street** by day has low golden sun, and Victorian houses in faded pink, mint and yellow stacked up a steep hill, down to a bright river. After gray Aberdeen it should feel like opening a window. By night it's deep blue, with moonlight on the water, the bridge as an outline, a few warm windows, and sea lions as dark lumps in the road. They change places between visits.
- **The shopkeeper** sells fish and whatever washes up. A huge sea lion lies across her counter. She's convinced he's the manager, and every deal goes through him.
- **The mechanic** drove the riverfront trolley, and works in its barn, by day only. He has never needed a steering wheel and doesn't trust them.
- **The free scavenging spot** is a tour bus that film fans left in a hurry, full of luggage.
- **The milestones:** win Cumin over, make room for him in the car, and pack food and scrap.
- **The road out** is blocked by about forty sleeping sea lions. Once the milestones are done, Cumin charges at them, barking, and they grumble off into the river. He waits at the road, and the scene plays when you tap it.

**Sea lions, Astoria's new idea.** Aberdeen was about when to be loud, and Astoria is about where the noise is. They're in the way, and bark when anyone comes close, you or a zombie. Zombies go to the barking. Toss food and the nearest ones shuffle over to it, which clears your path or blocks a zombie's. Nothing can hurt them, and they don't hurt you.

**The docks: let someone else be loud.** Narrow planks over water, with sheds and moored boats full of loot, and sea lions asleep across the best routes. By night they hardly bark, but are much harder to shift. All three steps with Cumin happen here. Once one has eaten, it goes back to its spot. There are no parts here. One boat has drifted out of reach, and Moose can jump to it, once a raid.

**The film museum: don't trust your eyes.** It's in the old jail, and had a zombie movie exhibit on when the real thing hit. The rooms are full of figures standing still. Most are wax, and some are zombies that lunge once you're close. A noise makes the real ones turn their heads. Cumin whines near one, and at night Moose can tell from across the room. The best loot, with the parts, is in the cells, and the keys are at the front desk.

**What the mechanic does in Astoria.** The hatchback runs already, so he fits it out. Only the first job is needed to move on.
- Cumin's seat, 4 parts: the back seat comes out and a mattress goes in, and sticks out of the back. You can buy it before you've met Cumin: the menu calls it “Bed in the back”, and the driver doesn't say who it's for.
- A heater for Moose, 2 parts, which brings you closer to him: 9 points, half of what his fourth level takes. What doesn't fit in the level you're at counts for the next.
- A roof rack, 3 parts: up to 3 leftover parts stay parts when you move on, and the rest become 2 scrap each, as before.
- The heater and the rack go in either order. Astoria also opens Moose's fourth level, “Trusts you”, which takes 18 points. He tells you that he saw you reach for him in Forks, and ran and hid, and that now he comes back every time. From then on he leaves you something about one sleep in two. Matt has approved that story's words. The driver's lines, and what Moose says about the heater, are first drafts.

**Astoria's shop.** Fish heads, day and night, to toss to the sea lions instead of real food, and only sold here. A fishing rod, day and night, an upgrade that lasts: a few times a raid, hook something from three steps away. A lighthouse lamp, at night only, an upgrade that lasts: you see farther at night. She needs it to run the shop by day. Matt chose the rest on 2026-12-29:
- The lamp (8 scrap) replaces the flashlight from Forks: it sees two steps farther where the flashlight sees one, and they don't add up. Astoria doesn't sell the flashlight. You can buy the lamp whether or not you have one, and keep yours until then. No batteries for now.
- The rod (10): 3 casts a raid, each for one thing up to three steps away, without a sound. It works on every raid, and reaches the boat adrift at the docks. With Moose along, that boat still costs no cast. One cast also takes both things out of a vending machine, from up to three steps away or right beside it, at no cost in hearts, even on your last one. Matt agreed to that on 2026-12-30, in every town, though it gives rod owners less reason to spend hearts.
- Fish heads: 2 for 1 scrap, and you can carry 4. They take no room in the bag, go before real food, and come home if you don't toss them.
- The shop's menu has two tabs in every town, Supplies and Gear, and fits the smallest phone without scrolling.

**Talking with Dad.** As with Moose, he speaks and you pick one of three replies, and he answers the one you picked. None is wrong, and it earns no points. In Astoria's first call you answer three times. He starts out thinking you can't hear each other. He goes on hearing you because he tapes his dial down. The list of goals says “Find someone loud”, so Cumin stays a surprise.

**Dad's calls in Astoria.** So high up, he's the clearest he's ever been, and it's the first real conversation with him. He has heard that the road to Portland is blocked by "something large, and a lot of it", and tells you to stock up and find someone loud. A second call comes once Cumin has joined: "A dog? How big? ...How big?? Does Moose know?" Only the road out waits until you've heard it.

**Cumin the dog.** The second companion, and a he. He's a big tan mutt of 100 lb, mostly ridgeback with a bit of lab, with the ridge down his back. He's a stranger you meet in Astoria, so Dad doesn't know him. He's a doofus: big and intimidating at times, nervous and anxious at others. As much as possible, he's Scooby-Doo meets a sea lion. He lives with the sea lions, and half believes he is one.

**Winning Cumin over.** It's really about him and Moose: he's torn between playing with Moose and staying with the sea lions, and the two have to become friends. Three steps, all on raids at the docks with Moose along. Without Moose you see Cumin among the sea lions, but nothing moves on. Losing a raid never undoes a step, and neither of them can be hurt.
1. The chase, by day: he thinks Moose is the best toy ever made. Moose goes up a post until he loses interest.
2. The dark, by night: he's wedged behind some crates, shaking. You make a safe way through, and Moose goes and sits with him, and denies it afterwards.
3. The tug of war, by day: each turn he goes toward whichever is more fun, Moose or the sea lions barking for him to come back. You lead Moose toward the road, and toss food to hush the sea lions. Reach the road together and he's yours.

**Cumin on raids.** Loud, blunt and best by day, where Moose is quiet, precise and best at night.
- By day, the charge: twice a raid you point him down a straight line. Zombies in the way are knocked flat for 5 turns, and one hit finishes one that's down. Sea lions shuffle aside. It's loud. You tap his button and his ways light up, then swipe or tap one.
- By night, the nerves: he won't charge. He presses against your leg and whines when a zombie is within 5 steps, and shakes when it's within 3, even through a wall, but can't tell you where. Sleeping ones don't bother him.
- Courage by snack: at night, one food makes him brave enough to charge anyway, once a raid.

**Choosing who comes along.** The raid's card has a row of faces instead of Moose's switch: Moose, Cumin or nobody, with a line on what each is good for right now. It remembers your last pick, and has room for more. Whoever stays home has something to say about it.

**Cumin's friendship.** It works as Moose's does, but he loves you from the first second, so his five levels are how brave he is: Scared of the tent, Scared of the dark, Scared, but goes anyway, Mostly brave, Good boy. Astoria opens the second, and later towns the rest. His story at the second: when everyone left in a hurry he hid from the noise, and came out to find nobody. The sea lions were big and loud and didn't mind him, so he stayed. He doesn't tell it as a sad story. Moose goes quiet, then moves over a few inches. At camp the two get short scenes together: Cumin wants to play, Moose sets rules that Cumin forgets, and over time Moose's spot gets closer to Cumin's, which nobody may mention.

**Portland, the fourth town.** Designed with Matt on 2026-12-30. Its ride, its camp, Dad's first call, its street and both raids are built, and real trips can go there. Wren can be won over, and then works on the car at camp, so all its milestones can be done. It's still a raiding town. The teen mechanic you rescue there leads into crafting, which starts in Bend.
- **The camp** is a rose garden gone wild, with hedges so tall they wall you in. Astoria's camp was all view, and this one is hidden and cozy, with a campfire.
- **The street** is leafy and green, with bikes parked on everything and food carts under the trees. By day it's half asleep. By night the string lights come on and there are more traders. It stays small, so that New Orleans can be the town that wakes at night.
- **The shopkeeper** runs a food cart with a roped-off line. You have to queue, though nobody else is there. He's sure the wait is why it's good. The first time you shuffle forward a bend at a time, about 5 taps, and he says something at each. If you duck under the rope, he kindly walks you back to the start. After that it's one tap.
- **The battery seller**, at night only, tests every battery on her tongue and describes it like wine.
- **The free scavenging spot** is a box on the curb marked “FREE”.
- **First drafts on the street:** all the words, somebody asleep in a hammock by day, and by night a trader with one mitten and one who sings his records. They sell nothing.
- **There's no mechanic** until you've found Wren. The garage is closed, which is the reason to look for her.
- **The milestones:** rescue Wren, fit the sidecar, and pack food and scrap.
- **The road out** is a bridge buried in abandoned bikes. Wren has never been happier. She finds the one to pull, and the whole heap slides apart. Built. She waits up on the sidecar, gets down to do it, and gets back up. It's a scene to tap through with no choice in it, on purpose: it's a reward. Then the map leads on to Bend. First drafts: all the words, that it's a kid's bike at the bottom that holds up all the others, and that the one on top rolls down by itself and parks.
- **The postcard** has all of you in front of the bridge, with Wren up on the sidecar, and Cumin in his helmet if he has it. Built. Moose's line is a first draft.
- **Dad's calls:** the first only says to find a mechanic, so Wren stays a surprise. The second is about her: “A person? Does she eat?”

**Moving things around, Portland's new idea.** Until now you've worked with each place as it is. Here you change it.

**The bookstore: build your own way.** It's giant, with rolling shelves. Push them to block a zombie's view, shut one in, or open a shortcut. You can pull them too, so you can't wall yourself in, and moving one makes a little noise. The best loot is on the high shelves, for the fishing rod. Built; Matt played it and liked it. He chose these on 2026-12-30:
- Walking into a shelf pushes it. To pull, tap it to grab it, or use the Grab button, then swipe away. An arrow and a ghost show where it would go.
- One step for each swipe, and zombies within 3 steps hear it.
- A zombie in the way is pushed back a step, unhurt. With a wall behind it, it's pinned and the shelf stops. Moose and Cumin hop out of the way.
- Only the fishing rod gets what's on the high shelves, and the game says so when you walk into one, tap one, or leave without what's up there.
- The book, “How to Sit Still, Volume Two”, comes home with your first win. At camp Moose sleeps on it, always until your second win there and often after that, and it comes along to later camps. Matt approved this and Moose's lines on it.
- First drafts: the raid's words. There's 1 part behind a shelf, and by night another up high.

**The school's bike workshop: let the traps do the work.** The class was building bikes. It's summer, so the school is empty and no zombie was a student. Wren has rigged the place with bike parts: chains, wheels, bells on tripwires. You can see every trap. Step around them, lure zombies in, or push something onto one to set it off. About 6 traps a raid, and each works once. No trap ever takes a heart: they're made for zombies, and being stuck with one coming is scary enough. Matt agreed to this table on 2026-12-30:

| Trap | What it does to a zombie | What it does to you |
|---|---|---|
| Bell on a tripwire | Everyone nearby comes to look | The same, so they come to you |
| Chain | Held for 5 turns | Held for 2 turns |
| Wheel | Knocks down a whole line of them | Knocks you back a step, loudly |

Built. It's the school on Portland's street. Matt agreed to the plan the same day:
- Three traps each stand in front of a locker, and the parts are in the lockers: 2 by day, 3 by night. The other three are out on the floor. There's always a way round to everything else.
- Tool carts roll like the bookstore's shelves. Rolling one onto a trap sets it off.
- Zombies that are after something step right in. Calm ones walk round. A bottle is too light to set a trap off, but the first one to come looking steps in.
- Cumin's charge sets off every trap in his way. Following you he sets off none, and Moose never does.
- A wheel sets off the traps it rolls over. One that's chained can't follow you, but still bites whoever is beside it.
- A line of chalk shows where a wheel goes, and a tap shows how far a bell is heard. Reflectors show the traps in the dark.
- Your first swipe towards a trap only shows what it would do. A second one steps in.
- The fishing rod can't open lockers.
- First drafts: all the words. Her bench is there, tidy, with something tall under a sheet, and nobody says whose it is until you've met her.

**Wren, the teen mechanic.** The third companion and the first person, 16, and a she. She isn't based on anyone. She doesn't think she needs rescuing: you wandered into her workshop, and you're touching things. She's still finishing the class project, a ridiculously tall bike due in September, because nobody said it wasn't due. Underneath, it's the last normal thing she has, and finishing it means admitting that nobody is coming to grade it. Her name is painted on every tool, so Cumin thinks all wrenches are called Wren and somebody ran out of paint. Moose respects her, because she doesn't fuss. Cumin sets off every trap. On raids she gets dead machines running. She's a kid you look out for, and good enough at the job to be a bit insufferable about it.

**Winning Wren over.** Three visits to the workshop. Losing a raid never undoes a step.
1. Don't touch anything, by day: you get through her traps to the bench. She's annoyed that you set one off, and gives you a shopping list of 2 parts.
2. Overtime, by night: you bring the parts, but zombies are coming in and most of the traps are sprung. You lead them into the last ones while she keeps working. She says she had it handled.
3. The test ride, by day: you bring 2 more parts, and the tall bike is finished. She rides it out over the zombies' heads while you clear the way. Then you grade it: A, A minus, or “See me.” She argues with all three.

Built. Matt decided the details on 2026-12-30:
- She wears a red bandana over a black bob, and purple coveralls.
- **The surprise is kept.** The street and the list of goals say nothing about her. By day, a few steps from the bench, you hear somebody hum. By night, before you've met, the lamp on her bench is still warm.
- **If no trap went off,** she's offended: what's wrong with them? You get the same list.
- **Overtime takes 12 turns of work.** The count stops while a zombie is within 2 steps of her bench, and never goes back. The three traps in front of the lockers have gone off, and the other three still work.
- **The test ride** follows a gold line to the road, a step a turn. She stops at every cart and trap on it, and rings her bell until it's out of the way. Zombies hear that. The line shows before you hand over the parts, so you can clear it first.
- **Parts are never lost.** If you don't get to hand them over, they come home, even from a lost raid. Once she has them she keeps them, and next time you only see the job through. Parts found on the raid count too.
- **The grade is remembered.** She brings it up later, and it changes nothing else.
- Afterwards she's at camp, with all her tools, and the workshop is empty but for her traps.
- First drafts: all the words, and the numbers for how far she's heard.

**The sidecar** (Matt's idea). Her tall bike is bolted to the driver's side of the hatchback, the far side as we see it, so only its top shows, and she rides up there, higher than the roof. Matt chose that on 2026-12-30, because on the near side it hid the whole car. Moose keeps the passenger seat, and Cumin his bed in the back. When you build the SUV in Burns, the sidecar moves over to it (Matt, 2026-12-30): it's her bike, and she wouldn't leave it.

**Wren at camp** (built, for Matt to try). All the words are first drafts.
- She stands by the car with her toolbox, day and night. Until the sidecar is on, her tall bike leans on the hood. A "!" shows when you have the parts for the sidecar, or when the bike still needs its grade. Portland's garage stays shut.
- Tap her for what she builds: the sidecar, Cumin's helmet, and the roof rack if you skipped it. Each shows on the car or on Cumin right away, wherever they're drawn.
- She has a few everyday lines, by day, by night, one about the grade you gave, and one about eating sitting down once Dad has called. Her friendship is below.
- If the game closed before you graded her bike, she asks at camp.
- Moose has something to say about the sidecar, and Cumin about his helmet, once each.
- Dad's second call: you answer three times. He asks whether she eats, and how old she is, and then whether anybody knows where she is. She has no dot, so he draws a bird. The card is “Two dots, a potato and a bird”. Only the road out waits for it.

**Wren's friendship: how much she lets you touch.** Designed with Matt on 2026-12-30. Levels 1 to 3 are built, for Matt to try. The rest isn't. It works as Moose's does: five levels, one new conversation each half-day with three replies, and it never goes down. The first thing she ever told you was “Don't touch that”, so her levels are about her tools. She's a kid you look out for, and it's never romantic.
- **Her voice is flat and practical** (Matt). She cares a lot, but only ever about wrenches, and there's no big sad secret in her stories. She watches the road for a big rig to strip for parts. Whether there's more to that stays open: “We will find out later.” So no line may explain it, or hint at someone she's waiting for.
- **Kevin** is ostensibly the name of her favorite tool (Matt). She talks about him as if he were a person.

| Level | Opens in | Her story |
|---|---|---|
| 1. Don't touch anything | Portland | None: it's how she starts |
| 2. Hold the flashlight | Portland | Why it says WREN on everything: one wrench went missing |
| 3. Borrow a wrench | Bend | The big rig, and the list of what she'd take. The horn is on it first, and also third |
| 4. Touch anything | A later town | You put a tool back in the wrong place, and she leaves it there |
| 5. Your own wrench | A later town | A wrench turns up, and she paints your name on it. The paint runs out halfway, so Cumin was right about that all along |

- **What brings her closer,** each once a half-day: a conversation, more so if she likes your reply; a plate of food, which she sits down for, as Dad asked; and having her build something, at the workbench or on the car. Building takes the place of raids, because she can't come on those yet.
- **What she gives you:** from level 2 she sometimes leaves you scrap, and from level 3 now and then a gadget she was “only testing”.
- **What you see at camp:** at level 4 a second stool stands at her bench, and at level 5 your wrench hangs there.

**What parts are for in Portland.** Wren's bike comes first, because nobody can work on the car until she joins. After that she works on it at camp. There's no rebuild here: the next car is the SUV, in Burns. The sidecar is needed to move on. A bike helmet for Cumin isn't: it's a present that brings him closer, as the heater did for Moose, and he wears it from then on. The roof rack is there for anyone who skipped it in Astoria.

**Batteries.** Cheap, sold in Portland at night. Your flashlight or lamp reaches farther for one night raid. Built, and approved by Matt on 2026-12-30. A set costs 2 scrap and adds 1 step.
- You can carry 3 sets. One goes in by itself on the next night raid, and the raid's card says so. They work in the light you start with too, so she sells to everyone. A set is used up however the raid ends, and a day raid uses none.
- She's whoever sleeps in the hammock by day, under the same hat, and her stall is The Battery Cellar.

**Ideas from other games.** Matt agreed to these on 2026-12-30, after a comparison with other games. How each one works in detail is still to be designed with him.
- **Postcards:** one for each town you finish, with your days, raids and a line from Moose. There's a place at camp to look through them all. Built. Matt chose these on 2026-12-30:
  - You get it as you ride on, before the ride.
  - They hang on a string across your tent, one more for each town. Tap the tent to look through them.
  - You're in the picture yourself, with whoever is with you by then and what you drive.
  - A town finished before the postcards has its card without the days and raids.
  - They're only a keepsake: they give nothing, and there's nothing to choose. Matt has approved Moose's lines, in `src/talks/postcards.ts`.
- **A warning before another zombie arrives** on a raid. Built: Matt chose a marker on the very tile where it will come in, counting down from 5 turns ahead, in the dark too, with a groan. The spot stays put, so you can plan for it, and it never comes in right on top of you.
- **A better end to a raid:** turns, bites, times spotted, and a word from whoever came along. Built. Matt agreed to this on 2026-12-30:
  - Never being spotted gets a mention, and no loot. On your own, it's the only thing that gets a line.
  - Each slip is one time spotted, even if two zombies see you at once. A figure that lunges in the film museum counts.
  - Moose or Cumin picks what stands out: never spotted, nothing brought home, 2 bites or more, spotted 5 times or more, one bite, very long (130 turns) or short (25), or just fine. After a lost raid they're kind about it. The lines, in `src/talks/recap.ts`, are approved.
- **Favors:** people in town ask you for something from a raid. The item can only be found once they've asked. After the first raid, a marker shows on the place of whoever has a favor to ask. Built in Portland first, for Matt to try. He agreed to this on 2027-01-01:
  - Two, one for each raid, and both optional: they never block the road out. The marker shows after your first raid in Portland, won or lost, and again once you have their thing.
  - The mitten trader wants the right-hand mitten, which somebody in the bookstore is using as a bookmark. Afterwards they're in the sock business, with a washing line of single socks. It pays 3 scrap.
  - The record trader wants a dynamo from the school's workshop. Afterwards he has a bike that plays records as he pedals. It pays 2 food.
  - Both are up by day too until it's done, too worried to sleep. After that they nap by day, next to what's new.
  - If you're about to ride on to Bend with one unfinished, Moose says so on the map, once. It never blocks the road. Approved on 2027-01-02, with his lines.
  - The thing shows on its shelf, takes one turn and no room in the bag. If the raid is lost or you miss it, it's there again next time.
  - First drafts: all the words.
  - Still to decide, after his playtest: whether the first three towns get them too.
- **Stopover towns:** short stops with one small challenge for the team you already have. See `docs/JOURNEY.md`.
- **Packing for a raid:** you pick a few pieces of gear instead of bringing it all. It starts in Bend: see Packing, below.
- **Supplies for the road** stop going up after Portland, at 16 food and 12 scrap. A town can ask for more as its own gimmick, if it also gives you a way to earn it.
- **Later in development:** raid twists, two companions on one raid, packing the trunk as a puzzle, a daily raid, and a sticker on the car for each town.
- **Not in this game:** companions dying, real-world timers, random bad luck, and an undo button.

**Crafting: put any two things together.** Designed with Matt on 2026-12-30. What Wren has from the start is built, for Matt to try: the alarm clock, marbles, soup, the sandwich, Bend's two upgrades, the bottle rocket and the toy car, and what Burns adds: string, the fire can and two more upgrades. The rest isn't. It starts in Bend and grows until Moab (10).
- **Who:** you pick two things at Wren's workbench at camp, and she builds it, with an opinion. You see what it makes before you agree, and it's ready at once.
- **From what:** food, scrap, a part or a bottle, one of each. Every town from 5 to 10 adds one new material, which opens new pairs. Bend's is the fuel you brew.
- **What:** gadgets, which are used up on a raid, and better versions of gear you own, which last.
- **Shop and mechanic:** the shop is where you get things, and Wren is where they get better. Each town's shop sells new gear, and one ready-made gadget of its own. Wren makes gadgets, improves your gear, and still works on the car.
- **How it grows:** she starts with a few pairs and gets more throughout the game, above all upgrades: at least two in every town after Bend. For a pair she can't make yet, she says she's working on it.
- **Things for camp** come later.
- **Learning by using** (Matt, 2027-01-01. Bend's and Burns' are built): the first raid after you unlock a new item has one spot that only it gets you past. You get one for free on that raid, and it takes no loop, so nobody gets stuck. It happens once for each item, and after that it's up to you. Only for items that work in a new way, not for upgrades or simple ones like soup. In Bend, Burns and every town after. Claude suggests the alarm clock, foam bottle, bottle rocket, toy car and bear bell in Bend, and the cans, the bottle on a string, the fire can, the foil blanket and the solar tile in Burns.
  - The spot only guards loot, and wasting the item only costs you that loot: the next raid has another go. Never two items in one raid (Matt, 2027-01-01).
  - Every item gets its own cupboard and its own character in front of it. When several items wait, the newest goes first. What a shop sells has to be bought before its lesson comes, and the raid still lends you one. An item that can't work on a raid waits, and another goes first (Matt, 2027-01-01).
  - Who's in front (shown to Matt, who approved shipping it, 2027-01-01): for the alarm clock, a zombie in a nightcap who has overslept by four years. For the foam bottle, a guard who never blinks. For the bear bell, a man waiting to photograph a bear. For the bottle rocket, one who came early for the fireworks. For the toy car, one who has wanted one since he was six.
  - For Burns (shown to Matt, who approved shipping it, 2027-01-01): for the fire can, a camper with a marshmallow and no fire. For the cans, a best man waiting for the wedding car. For the bottle on a string, a doorman who wants the secret knock, three times. For the foil blanket, one who won't lie down just anywhere. For the sample tile, one dressed up for picture day.
  - From Bend on, the shop has a mark until you've been in, and whoever is with you mentions it once you've come home from a raid there.

| Put together | You get | What it does | From when |
|---|---|---|---|
| Scrap + part | Alarm clock | Rings 3 turns after you put it down | The start |
| Scrap + bottle | Marbles | The next zombie to step there falls flat | The start |
| Food + bottle | Soup | One heart back during a raid | The start |
| Food + part | Nothing, and it costs nothing | “That's a sandwich with a bolt in it.” | The start |
| Bottle + part | Foam bottle | A small patch of foam to hide in | Your first win at the brewery |
| Fuel + bottle | Bottle rocket | A loud bang anywhere you point | Once you've brewed |
| Fuel + part | Toy car | Drives off in a line, and zombies follow it | Once you've brewed |
| Food + scrap | Snack tin | Whoever came along can use their trick once more on that raid | Boise |
| Fuel + scrap | Fire can | Lights up a room at night | Burns |
| Fuel + food | Chili | Two steps a turn, for 4 turns | After Burns |

Bend's two upgrades: bat + scrap makes your hits quiet, and rod + part gives one more cast.

**Packing: one hand and 3 loops.** Designed with Matt on 2026-12-30, and built. Matt approved publishing it on 2026-12-30. It starts with your first raid in Bend.
- Your hand holds the bat or the trekking poles, never both (Matt, 2026-12-30). Without a bat, raids are so much harder that it would have taken one of the 3 spots nearly every time.
- Everything else, gear and gadgets, shares the 3 loops on your belt. One loop holds all you have of one kind of gadget, and all your bought bottles (Matt, 2026-12-30). Batteries and fish heads need no loop, but batteries only help, and are only used up, if your light comes along.
- The game remembers your last pick, one for day and one for night (Matt, 2026-12-30). After the first time, the raid's card shows your belt, and Go leaves right away. Tap the belt to change it.
- **The trekking poles** (Matt, 2026-12-30): a shove sends a zombie two steps back, without a sound, and leaves it flat for 4 turns, after which it has forgotten you. Each zombie falls for it once in 8 turns, and they never knock one out for good. They're in Bend's shop for 8 scrap.
- An upgrade is the thing itself, not something on top: you own one bat, in its best version. Your light, the storm coat and the fishing rod take one loop each.
- What you leave behind, you really go without. With no bat you can only shove. With no light at night you see just the tiles beside you, so Moose is worth bringing. By day the light can stay home.
- The bag, in its best version, the 3 free bottles and one companion always come along, and don't count.
- **How it's introduced:** a short scene before that first raid. With everything on, you clank at every step, and Moose has had enough. Wren makes you a belt with 3 loops, and from then on you wear it, at camp, in the street and on raids. If Cumin comes along, or nobody, Moose complains from camp. The words, in `src/talks/pack.ts`, are first drafts.
- A 4th loop can be a reward in a later town.

**Bend, the fifth town: bring your own trick.** Designed with Matt on 2026-12-30. All of it is built, from the ride there to the road out, and Matt opened it for real trips on 2027-01-01. Until now each place had a trick of its own. Here you start bringing yours.
- **The ride:** past the snowy mountain, and then the forest stops all at once and it's sagebrush and big sky. The needle drops the whole way. Moose has noticed, and nobody wants to say it. You drive it yourself: see “Driving to Bend”.
- **The camp** is by the river, because that's where the car stopped: it dies, and rolls the last stretch. Inner tubes lie on the bank, and Cumin sleeps in one. Wren's workbench goes up here. It's running before your first raid in Bend, so that when packing starts, the 3 loops are already a choice between good things. Wren gives you the scrap and the part for your first alarm clock, so everyone can make something, even if they arrive with nothing.
- **The street** is wide and bright, with snowy peaks behind. Someone has stuck googly eyes on every sculpture, as really happened there in 2024. At night it's all stars, and the eyes shine.
- **The shopkeeper** has an outdoor store. He treats the apocalypse as a very long hike, and is having a wonderful time.
- **What he sells:** trekking poles, gear that lasts, which go in your hand instead of the bat: see Packing, above. And a bear bell, the ready-made gadget: clip it on a zombie from behind, and the others follow him around.
- **There's no town mechanic.** Wren does the work at camp.
- **The free scavenging spot** is the river's lost and found: hundreds of flip-flops, no pairs.
- **The milestones:** find the kettle, brew your own fuel, which is the main one, and pack 16 food and 12 scrap.
- **Dad's calls:** the first, “Your dot stopped. It's in a river. Are you in a river?” The second, once the still is running: “You put WHAT in the car?”
- **The road out:** Bend is full of roundabouts. In the last one, zombies have been going round for months, because none of them can find the exit. Wren sends a toy car round once and out the side, and they all follow it. Built, for Matt to try. He agreed on 2026-12-31 that she brings a toy car of her own, so it never takes one of yours, and that it's a scene to tap through with no choice in it, as in Portland. First drafts: all the words, that she has bent its axle so it goes round once, that she has to wait for a gap, that one of them wears a tie, and that the last one stops to read the sign and nods at you.
- **The postcard** has all of you under the mountains, with the still behind the car and the steel deer. Built. Moose's line, about a staring contest with the deer, is a first draft.

**Brewing the fuel.** The copper kettle is in the brewery's back room. It takes no room in your bag, and if you lose the raid it's back there. Wren builds a still at camp from the kettle and 3 parts. It takes 6 food, and bubbles until the next half-day, which fills the car. The 6 food is Bend's own extra, and the brewery's sacks of grain are the way to earn it. After that, 2 food makes 2 jars of fuel for gadgets, at every camp. The still rides along on a little bike trailer behind the car, puffing away, and moves to every later vehicle. The road never asks for fuel again, unless a town makes that its gimmick.

**The still, the details** (built, for Matt to try). Matt chose these on 2026-12-31: you tap the kettle itself, and Wren works too while she waits for the parts. When it's done you tap the still, she pours, and the engine starts while you watch, and then Dad calls. You can keep 4 jars. It takes the kettle's place behind the car. On the road it's behind the car too: on the drive, the map and the title screen, with its fire lit and puffing. It's only a picture, so driving is the same. The kettle on its own stays at camp, since it has no trailer yet. All the words, in `src/talks/still.ts` and Dad's second call, are first drafts. The bots still get everything Bend asks for in 5 raids.

**The last video store: don't stand in front of the TV.** It's called “Kindly Rewind”. Turn on a TV, and every zombie who hears it comes to watch, and sees nothing but the screen until the tape runs out. A countdown shows when. Walk between them and the screen, and they notice you. At night the screens also light up the room. A clerk is still behind the counter, charging late fees.

**The brewery: make your own hiding place.** Open a tap, and foam spreads across the floor, a bit more each turn, and you see where it's going. In the foam, zombies only notice you if they're right beside you, and you see them as moving lumps. After a while it sinks away. Cumin is in it up to his ears.

**Burns, the sixth town: everyone wants to be comfortable.** Designed with Matt on 2026-12-30. All of it is built, and it opened for real trips on 2027-01-01. Trips end there for now: the map marks Boise “not open yet”, and the trip waits in Burns, where you can keep raiding. By day the zombies want shade, and by night, when the desert gets cold, they want warmth. So do the people, and so does everyone in your car. There's no water to keep track of: that would be a timer in disguise.
- **The heart of it:** the sun is the problem, and it becomes the answer. The new car's battery is dead, and Wren gets it going with the one thing Burns has too much of.
- **The ride:** everyone argues about whose thing gets plugged in. A cheerful man stands in the middle of nowhere with a sign, in Matt's words: “6, 7... 6, 7... 6, 7 miles lift. No cap, these zombos chopped”. Moose, Wren and even Cumin, who likes everybody, say no: it's the first thing they've ever agreed on. A few miles on he's ahead of you again, with the same smile, and it gets psychedelic: the sky melts, and he says, in Matt's words (2026-12-30): “I said 6,7… now it’s not 6,7… it’s 6, 7… minus… it’s… 2, 3… bussssss”. He has a folding chair and a cooler, so nobody is left in trouble. Afterwards a card introduces hitchhikers. Then the hatchback gives out for good, right where the SUV is. Bend's ride ended with a dead car too, so Moose says: “Again.”
- **The camp** is a big round barn. There's a real one out in the county, built in the 1880s to train horses indoors through the winter. It's cool and dim, with one beam of sun, and the SUV stands in the middle under a sheet. When you arrive, Wren lifts one corner for a quick peek at a white bumper, and lets it down again (Matt, 2026-12-30). At night there's a campfire by the door, and more stars than anywhere so far.
- **The street** is wide and bright, with old painted storefronts and flat-topped hills behind. Everybody is squeezed into the shade of the awnings, and at night around one warm air vent.
- **The shopkeeper** sold solar panels door to door for years, in a town with nothing but sun, and nobody ever bought one. You're her first yes, and she does the whole pitch anyway. She sends you to the solar farm.
- **The town poet:** Burns is named after a poet, and he takes that seriously. He gives every warning in verse, so by the time he finds the rhyme, it has already happened.
- **The ice lady** has the last ice cube in the county, called Gerald. You may look, but not breathe on him.
- **The ball of string** is giant, and sits on a porch with a sign: “Take some. Add some.” You get your first piece there. The real one, in the county's museum, was wound by a mother who had lost her son in the war, so nobody jokes about who made it.
- **The free scavenging spot** is a haystack. You always find something, and never the needle.
- **The road out** is blocked by the only shade for miles: a huge old billboard, with a crowd of zombies asleep in its shadow. For once you do nothing. You sit in the car with the fan on, all comfortable at last, until the sun moves, and they shuffle off after the shade. Without the panel, the battery couldn't have run the fan that long. Built, and approved on 2027-01-01. Matt agreed on 2027-01-01 that there's no choice in it. You tap “Do nothing” three times, and each time the shade slides and they scoot along, asleep.
  - **At night** there's no shade, so they lie in a heap to keep warm. You sit with the heat on until the sun comes up, and they go and stand in it. Matt agreed to this, and to the words of both versions, on 2027-01-01. The last one sleeps on until the others make room for him.
  - **Afterwards** the map shows Boise, “not open yet”, as it does for every town that's still to come. Agreed on 2027-01-01.

**The quest in Burns.** Matt set its order on 2026-12-30: the SUV is only the way into the town, and solar power is the real quest. About 8 raids in all, like Portland. The bots take 8, and 7 in Portland.
1. **The SUV takes very little.** Its owner went dancing and never came back, so the key is in the dance hall's coat check, with 2 parts. Wren builds it, not a mechanic, and takes the hatchback apart for the rest.
2. **It won't start.** Everyone climbs in, Wren turns the key, and it clicks. The battery is dead, and Dad's radio goes quiet with it.
3. **The panel** is at the solar farm. It takes no room in your bag, and if you lose the raid it's back there. Once it leans against your tent, the radio works again, and Dad is still in the middle of his sentence. He never noticed.
4. **The solar sidecar** takes more parts and scrap than the SUV did. The panel goes on Wren's sidecar, which is its upgrade, and keeps the car charged for good. Then you pack 16 food and 12 scrap.

**The SUV** is white and boxy, with 5 places: you drive, Moose has the passenger seat, Cumin the trunk, and the two back seats are open. Wren never counts, because she rides her bike wherever possible (Matt, 2027-01-01). It isn't old or beat up. It looks like a Rivian, from photos Matt sent (2027-01-01): a dark roof, a slanted white pillar, black around the wheels, upright headlights and one red light across the back. There's no badge. It gets replaced later only because there are more of you. It takes the place of the sedan and the station wagon (Matt, 2026-12-30).
- **Built:** the key is kept, Wren builds the SUV for it and 2 parts, and everything on the hatchback moves over. It won't start, the radio goes quiet, and the shopkeeper's pitch opens the gate to the solar farm. Once the panel is home Dad finishes his sentence, and Wren builds the solar sidecar. The car starts, and its lights work at camp.
- First drafts (Claude's), until Matt has played it: all the words. The hatchback's shell gets the sheet and the sunny spot, with a note: “Gone driving. Back by nine.” The radio dies because it ran off the car.

**Everything moves from car to car** (Matt, 2026-12-30): the still, the roof rack, the solar sidecar, Moose's heater, Cumin's bed, and whatever comes later.

**The solar farm: move the shade.** Each row of panels tilts one of two ways, and you see where the shade will land before you do it. Dozing zombies shuffle over to the new shade, and only notice you if you're right beside them. At night the humming power boxes are the warm spots, and you switch them on and off. The panel is in a shed at the far end, with a crowd asleep in its shade.

**The dance hall: act like one of them.** It's at the county fair. A jukebox plays a line dance, and the zombies do the steps. The dance floor lies between you and the coat check. The steps repeat in a short pattern, by turns and never by rhythm, and the next four are always shown. In step nobody notices you, but the dance decides where you go. Step out whenever you like, and the ones beside you notice. One scrap in the jukebox changes the song, and with it the steps. At night the floor is fuller and the loot is better. Cumin can't dance, and is having the best night of his life.
- **Claps** (Matt, 2026-12-31): some steps are a clap, and on a clap you can move one tile any way and nobody notices. So the line is the slow, safe way, and breaking out is quick and seen. A step into something solid is a stamp, and counts.
- **Playing it:** on the floor, Wait becomes Dance and does the next step. Swiping that way does the same.
- **The music is loud:** dancers only hear what's within 3 steps. One who loses you goes back to dancing.
- **Three songs of 6 steps:** side to side, up and back, and round in a square. You see the next song's steps before you pay.

**Burns' shop** (built).
- **A foil blanket,** gear that lasts: spread it out, and the first zombie to reach it lies down for a nap until something makes a noise. In Burns they come to it by themselves, for shade or for warmth. In later towns you lead one onto it.
- **A sample solar tile,** the ready-made gadget: flash it at a zombie from across the room, and it can't see for 3 turns. No sound, and it works once. By night you bounce your own light off it.

**String, Burns' material** (built). Your first piece is from the ball of string. After that you find more on raids, in Burns and the towns after it: 1 piece by day and 2 by night. It takes no room in your bag, and is yours if you make it out (Matt, 2027-01-01).

| Put together | You get | What it does |
|---|---|---|
| String + scrap | Cans on a string | Put them down, walk off, and rattle them whenever you like, 3 times (Matt, 2027-01-01) |
| String + bottle | Bottle on a string | Throw it and pull it back: 3 throws |
| Fuel + scrap | Fire can | Lights up a room at night, and in Burns zombies gather round it |
| String + food | Nothing, and it costs nothing | “That's a necklace.” Cumin has eaten it. |

Wren is still working on string + part and string + fuel, for later towns. The snack tin waits for Boise, and chili for later.

Burns' two upgrades: bag + string is a drawstring, and the first bite of each raid no longer knocks loot out of your bag. Foil blanket + string is a leash, to pull the blanket back and use it again on the same raid. Whoever was napping on it sleeps on (Matt, 2027-01-01). Both are built.

**Boise, the seventh town: the potato town.** Designed with Matt on 2027-01-01. Its ride, its camp, Dad's first call and the potato hat are built, on practice links only. The rest of it is under “Boise, the details”, further down.
- **No new companion here.** Matt isn't ready for another one yet. The raccoon comes in a later town, which isn't picked.
- **She LOVES potatoes,** and Boise is where that gets its moment. She and Dad both know it.
- **The main quest is a potato launcher** (Matt's idea). Wren builds it, and you shoot something with it to open the road out. So the town carries on with crafting, and with your friendship with Wren.
- **You aim the shot yourself.** It isn't a scene to tap through.
- **It becomes your first weapon** once fighting is in the game (Matt). Until then it's bolted to the car's hood, too big to carry on a raid. Matt chose that from a picture on 2027-01-01: short and tilted up, with the potato showing (`docs/look/boise-launcher.png`). It mustn't block Wren's bike, and she rides up there.
- **Wren's fourth level,** “Touch anything”, opens here. The fifth still waits for a town.
- **The new idea: put something in its place.** Until now you only took things. Here somebody notices what's missing, so you leave a potato there instead.
- **Two raids:** the State Capitol, where you put something in its place, and the blue football field, where everybody wants the ball.
- **A road map** (Matt's idea), found at the Capitol's visitor desk. You can open it from then on, and see the towns behind you and the road ahead, with only the next town on it.
- **Friends go out on their own** while you're on a raid. They never fail, and only bring more or less. What they bring mustn't be too strong (Matt). This is all that “companion raids” means for now. Two along on one raid, and Wren on raids, come later.

## Proposed, not yet agreed

**Burns, the details** (Claude's. Matt approved them with the design on 2026-12-30, except the hitchhiker's second time, which he replaced with his own (see “The ride”). The numbers and words are still to be tried).
- **Dad's calls:** the first, “You've stopped again. Was there an argument? ...There was an argument.” The second is the one that breaks off, in the middle of a story about a canoe. It ends when the panel gets home: “...and that's why I don't own a canoe.” Only the road out waits for it.
- **The hitchhiker:** Wren, who is 16, is the only one who understands the sign, and she's the first to say no. While the sky melts, numbers float up and a rainbow bus drives by, and all of it is gone on the next line.
- **The note on the sheet** says “Gone dancing. Back by nine.” Wren reads it to Dad, and he works out where the key is.
- **The list of goals** says “Build the new car” at first, so the dead battery stays a surprise. Then it says “Find some power”.
- **The solar farm** (built) opens once the shopkeeper has told you about it, after the car won't start. Until then the dance hall is the only raid.
- **Charged batteries:** once the panel is up, sleeping through a day charges one set, if you have none. It works like a bought set, for one night raid. Built that way.
- **The sidecar's price:** the panel, 5 parts and 10 scrap. The solar farm has plenty of scrap, so it pays for its own quest. Built that way. “Find some power” is half done with the panel, and done once the sidecar is built and the car goes (Matt, 2027-01-01).
- **Parts:** about 1 by day and 2 by night at each raid, plus the 2 in the coat check.
- **The hatchback's shell** stays behind in the barn, after a short goodbye.
- **The postcard** has all of you in the SUV, in the billboard's shade. Built, and Matt likes Moose's line.
- **Gadgets** follow the bench's rules: one of each thing, 2 of each to keep, and using one takes a turn. The cans and the fire can are used where you stand. The bottle on a string is thrown like any bottle, and the solar tile needs a zombie to point at.
- **Upgrades** cost more, as the first two do: about 3 string for the drawstring, and 2 for the blanket's leash.
- **The foil blanket's limit:** it holds one zombie, and works once a raid, or twice with the leash. The worry was that a nap that lasts until there's a noise is too strong in quiet raids, on top of the quiet bat. The bots say it isn't: they don't get home more often with it, so there's no countdown (numbers in `docs/code/raids.md`). One that's after you runs right over it.
- Every number, price and word. The bots check the numbers before Matt plays.

**Burns' street** (built). Matt approved it with its words on 2026-12-31, and that nothing on it changes after you've been there until string, the raids and the farm are in:
- **By day:** four people under one awning made for three, who all move over when the shade does; the poet; and the ice lady, whose parasol is for Gerald.
- **At night:** the same four around the vent, and the poet. The ice lady stays well away from it with Gerald, who is having a wonderful night. Nobody knows where the warm air comes from, and they've voted not to ask.
- **The shop** is called “Bright Side”. She's out of solar panels, but not out of pitch. It sells the ordinary goods, and gear you skipped. Once your panel is home, she greets her first customer with other words: she never made slides for after.
- **Where the garage usually is:** the ball of string, on its porch. For now it only talks (Matt, 2026-12-31).
- **Where the solar farm will be:** a gate, chained twice, with no fence on either side of it, and a sign hanging the wrong way round.
- **The billboard** is for ice cream, 212 miles away.

**Still open after Burns.** Boise has no new companion, and the minivan stays in Amarillo (13) (Matt, 2027-01-01). Wren doesn't take a seat, so the SUV has room for two more: the nurse, who joins in Durango (11), and one other. Still open: where the raccoon joins. Claude suggests a town between 8 and 12, while there's a seat.

**Crafting, packing and Bend, the details** (Claude's, not agreed).
- Every number and price, to check with the bots before Matt plays. With so little packed, raids get harder than before, so Bend's zombies may have to start gentler.
- You can keep 2 of each gadget. Like bought bottles, those you didn't use come home, won or lost.
- Built, for Matt to try: every gadget is used where you stand and takes a turn. The alarm clock rings for 6 turns and is heard 9 steps off, like a bottle, also by zombies who are after you. The quiet bat takes 6 scrap, and the rod's extra cast 2 parts. Agreed with Matt on 2026-12-30: both prices, and that every gadget you own comes along until packing is there. Wren's words at the bench, in `src/talks/bench.ts`, are agreed too, after he played it.
- Prices: trekking poles about 8 scrap. The bear bell is 2 (Matt, 2026-12-31).
- **The bottle rocket, the toy car and the bear bell** (built, for Matt to try). Matt chose these on 2026-12-31: the rocket goes to any spot, over walls too, is heard 12 steps off, and shows who would come before you launch it. The toy car drives one tile a turn, zombies within 6 steps trail it, and where it stops it buzzes for 3 more turns. The bell rings for 12 turns with a countdown, zombies within 6 steps follow him, and if he spots you, they all come. All the words are first drafts.
- Parts are in both raids, about 1 by day and 2 by night, and the brewery has more food than the video store.
- The list of goals says “Get the car running”, so the still stays a surprise.

**Bend's street** (built). Matt chose to keep both people at night, on 2026-12-30. All the words are first drafts, and so is the rest:
- **At night** (agreed): the lady from Dad's radio, who names the stars after her cats, in a lawn chair with her radio. She knows who you are, because Dad talks about you, and she named a star after you. Once you've been on a raid in Bend, Dad says on the radio that she saw you go by (first draft). And somebody on a ladder who is putting up the googly eyes, and denies it. They sell nothing.
- **By day:** somebody in an inner tube in the middle of the road, waiting for the river.
- **The sculptures:** a deer, a ball called Doug, a salmon and a knot. Tap one and its eyes roll.
- **The shop** is called “Leave No Trace”. It sells the trekking poles and the bear bell.
- **Where the garage usually is:** gas pumps, dry, with a sign to wait for the attendant.
- **The road out:** the zombies are already going around the last roundabout. Once the road is open it's empty, and the first line in the street says so.

**Still open in Bend.** All the words. Which town brings things for camp, the 4th loop, and each new material after fuel.

**The reminder to copy the backup code** (built, for Matt to try). Agreed on 2027-01-01: at each road out the game reminds you, and you copy the code in one tap or skip it. Proposed: it's on the goodbye postcard, above “Hit the road”, so there's no extra card to close and it comes once for each town. In Burns, where the road ends for now, it's in what the map says about Boise. The words are first drafts.

**The video store's numbers and words** (built, for Matt to try). Agreed: 3 TVs a raid, and a tape runs 8 turns. Rewinding one takes 3 turns beside the TV and makes a little noise, and then it plays again, as often as you like. Proposed: walking into a TV turns it on, and zombies within 8 steps come. On their way they notice nobody, and in their seats only whoever is between them and the screen. When the tape ends they stay seated for 6 turns, in case there's a sequel, but they see you again. Parts are only in the two returns bins, 1 by day and 2 by night, with a zombie beside each. The clerk's joke: everybody has a late fee, yours is $4,380.50, and they can waive the 50 cents. All the words, in `src/video.ts`, are first drafts. Afterwards one of its tapes is at camp: see “The overdue tape”.

**The overdue tape** (built, for Matt to try). Agreed on 2027-01-01: after the video store, one of its tapes sits at Bend's camp with a late fee that keeps growing, and you tap it to read how much. It's only a joke, and gives and costs nothing, on purpose. Proposed: it's “A Fireplace: Three Hours”, and it lies by the campfire. It was due back the day you got to Bend. The fee starts at a dollar and doubles every day, until it's all the money there ever was. Moose, Wren and Cumin each have a line about it. It stays in Bend. All the words are first drafts.

**The brewery's numbers and words** (built, for Matt to try). Agreed: 3 taps a raid, each spreads for 4 turns, and then the foam stays for 8. Proposed: a tap works once, and opening it makes no noise. A foam bottle covers your tile and the 8 around it for 6 turns. Until the still is built, the kettle stands behind the car at camp, and goes BONG if you walk into it. Three layouts, with the back room across the top, in a corner or in the middle. All the words, in `src/brewery.ts` and `src/talks/bench.ts`, are first drafts.

**Boise, the details** (Claude's. Matt approved them with the design on 2027-01-01, except what friends bring home, which was lowered afterwards because he asked that it not be too strong). Every number, price and word is still a first draft, and the bots check the numbers before Matt plays.

*Getting there*
- **The ride's trick: watch for shadows.** In 1948 Idaho's Fish and Game really dropped beavers into the backcountry by parachute, in wooden boxes. Here nobody ever cancelled the order. A shadow on the road grows where the next box lands, so you steer out of it. In Burns only what had a shadow was real, and here it's the shadow that comes first. The box opens, and a beaver walks off with great dignity. Some boxes hold food instead. The last one lands on your roof and rides along without a word.
- **The camp** is a potato the size of a bus, in a field outside town, with a door and a bed in it. There's a real one south of Boise, 28 feet long. She sees it from the road and goes very quiet, and then she runs. It takes the tent's place, with the postcards strung across its front. Moose won't sleep in a vegetable. By the next morning he has.
- **Dad's first call:** “Are you there? Did you see one? Tell me EVERYTHING.” He has waited the whole trip for this town. He drew Cumin as a potato on his map, and now he says why: “What did you think I practice on?”

*The street*
- **By day** it's a wide avenue up to the Capitol's dome, with dry golden hills behind it. **By night** steam rises from the grates, because the town really is heated by hot water from underground, and the giant potato glows above the far end.
- **The shopkeeper** is an auctioneer. You're the only bidder, and he still gets carried away. “Do I hear two? I hear two! From the young lady in the hat!” The price never changes.
- **By day, a shepherd** who lost his sheep and minds zombies now. He counts them every evening, and has never got past nine without falling asleep.
- **By night, the host** of the New Year's party, with her microphone. She has been stuck at “three” ever since, because nobody says the next number until the potato drops.
- **The free scavenging spot** is a tipped-over potato truck. “It's all potatoes, until it isn't.”
- **Where the garage usually is:** the empty trailer your camp came on.

*The State Capitol: put something in its place*
- Zombie guards still walk their rounds, and the next steps of each are shown. They don't care about you as much as about the exhibits.
- The loot stands on pedestals, and taking it leaves an empty spot. A guard who sees one comes over and searches around it for 6 turns. If there's a potato on it, he nods and walks on.
- Potatoes lie around in baskets. You can carry 3, and they take no room in the bag. She says goodbye to each one.
- So the choice is which things to take, in what order, and where your potatoes go. A guard you lured to an empty spot is also a guard who isn't somewhere else.
- The pipe is in the boiler room, and what's left hisses until you plug it with a potato. The visitor desk is by the entrance, and has the map on your first visit, which comes home even if you lose the raid.
- At night there are more guards, with lanterns, so you see them coming, and they see farther than the others.

*The blue football field: everybody wants the ball*
- The field really is blue. Two teams of zombies are still playing, and go for whoever holds the ball, from 8 steps away.
- Pick it up and they come for you. Throw it, up to 4 steps, and they run after it. One of them picks it up, and for 6 turns the others chase him.
- Carry it into the end zone, and the scoreboard lights up and the mascot's locker opens. The T-shirt cannon is in there, and the parts. With the ball you have no hand free for the bat or the poles.
- The rest of the loot is in the stands, and the ball is how you keep them busy while you get it.
- The referee is a zombie too. He takes no side, and when you get bitten he calls it: “Holding.”
- By day Cumin can carry the ball up the field for you, which uses a charge. It's the greatest day of his life. At night the floodlights show half the field at a time.
- It's close to Bend's bear bell, where the others follow one zombie. What's different is that here you need the ball yourself.

*The launcher*
1. The road out shows the problem from the start: the giant New Year's potato hangs over the road on a crane, and a crowd of zombies stands under it, waiting for midnight. The list of goals says “Reach the potato”.
2. Wren needs the pipe, the T-shirt cannon, 4 parts and a jar of fuel from your still. The pipe and the cannon take no room in your bag, and if you lose the raid they're back in their places.
3. You build it together. In her second-level story you held the flashlight, and this time she holds it, and you build. She has opinions. It brings her 9 points closer, as the heater did with Moose.
4. Boise opens Wren's fourth level, “Touch anything”. Its story, where you put a tool back in the wrong place and she leaves it there, comes once you're close enough, so maybe not on the same day.
5. It's bolted to the car's hood and far too big to carry, so it can't come along on raids. Once fighting is in the game, Wren makes it into one you can carry.

*The road out*
- Drag back, see the arc, let go. There's no timer, and you have as many tries as you like. Each miss hits something silly, and after three the arc shows all the way to the hook.
- She has to shoot a potato with a potato. The big one comes down slowly and stops just above their heads. The host gets to say “two”. Everyone groans happily, and they all go home.
- **The postcard** has all of you under the glowing potato, and she's hugging it.

*The map*
- It lies on the car's hood at camp, and is in the menu. You see the road you drove, and each town behind you as a little drawing. Tap one for its postcard. Ahead, only the next town has a name, and then the road fades out. St. Augustine isn't on it: “That's another map.”
- **Dad's second call** comes once you have it: “Put your finger on Boise. Okay. Mine's there too.” Only the road out waits for it.

*Friends out on their own*
- It starts with your second raid in Boise, so nobody meets it on the same day as the Capitol's trick. The raid's card gets a second row of faces: who goes out. Up to two of those who stay home can go, and you pick food or scrap. The game remembers your last pick, so Go is still one tap.
- It costs nothing, and the card says what they'll bring: 1 food or scrap each, so 2 at most. Then everybody rests during your next raid, so it's every other raid. Over 6 raids that's about 6, out of the 28 the road takes.
- **The limit:** it may save you one raid in a town at the very most. The bots play every town from Boise on with and without it, and if it saves more, they bring less.
- Cumin won't go out alone at night. With someone else he will, and talks about it for days.
- They never bring parts or anything a quest needs, and they're back when you are, won or lost.
- They come home with a line about it, a different one for each pair. Moose and Cumin: “We've agreed not to talk about it.”
- It's all at camp and on the raid's card, so the raids themselves don't change. It works in every later town.

*Crafting: potatoes, Boise's material.* You find them on raids, and she would like it noted that she's against this.

| Put together | You get | What it does |
|---|---|---|
| Potato + scrap | A potato you | Put it down, and zombies who are after you go for it instead, for 6 turns. Wren gave it your hair |
| Potato + bottle | Potato glue | The next zombie to step there is stuck for 6 turns. He still bites whoever is beside him |
| Potato + fuel | Baked potato | Two hearts back during a raid. The only one she approves of |
| Potato + string | Nothing, and it costs nothing | “You've made a pet.” |

- With the snack tin that's four new gadgets.
- **Two upgrades:** poles + part puts springs in them, so a shove goes 3 steps instead of 2. Storm coat + string sews in an inside pocket: one thing from your bag comes home even if you lose the raid. That bends the rule that losing costs the haul, on purpose, and only by one thing.
- **The shop's gear: opera glasses.** 3 times a raid, look at a spot you can see and learn what's in it before you walk there.
- **The shop's ready-made gadget: a SOLD sticker.** Stick it on a zombie from behind, and he stands still for 8 turns, waiting to be collected.
- **At the mirror:** a knitted hat in the shape of a potato.

*How long it takes*
- **The milestones:** find the pipe and the cannon, build the launcher, and pack 16 food and 12 scrap.
- Both raids are open from the start, with about 1 part by day and 2 by night in each. That should come to 6 or 7 raids, a little less than Burns, because friends bring supplies too.

**What Boise changes for others** (Claude's). In Twin Falls (8) the launcher could shoot a rope across the canyon, to repair the bridge.

**Ideas from other games, the details** (Claude's, not agreed). All the postcards are on Dad's fridge in the finale.

**The cannery's numbers and words** (built, for Matt to try). 8 turns of drizzle, then 4 of downpour. A crate takes 2 turns to pry open, heard 6 steps off. 2 zombies by day and 3 by night, with more as you win. Parts are only in the crates, 1 by day and 2 by night, with now and then one more. Moose can slip into one crate, once, without a sound. If waiting for the rain gets dull, the drizzle gets shorter first.

**The sawmill's numbers and words** (built, for Matt to try). A red lever in the yard starts the saw for 8 turns, and there's fuel for 2 runs. It's heard everywhere, except in a downpour. 3 zombies by day and 4 by night, with more as you win. The office key is on a shelf indoors. Parts are only in the office, 1 by day and 2 by night. The crank is in one of its crates until you bring it home; it takes no room in your bag, and if you lose the raid it's back in the office. Moose puts up with the noise, and can slip into the office.

**The grocery's numbers** (built, for Matt to try). By day there are 3 sleepers and the manager; by night 2, the manager and one more awake; harder raids add sleepers. Noise wakes any within 3 steps, or 2 for a clean hit, and you get a move before they come round. The words in `src/scenes/Raid.ts` and `src/scenes/Town.ts` are first drafts.

**The first raid's numbers** (built; Matt found the first version far too hard, and this one workable). Going costs 1 food; with none you go hungry, with 3 hearts instead of 4. The bag has 5 slots. The bat lasts 10 hits: one kills a zombie that hasn't noticed you, silently, and two kill one that has. After that you can only shove each one once in a while. You start with 3 bottles, and their noise draws zombies, even ones chasing you. Hiding shakes off anything not right next to you, and 3 turns' rest there gives a heart back, once per hiding place. Raids start with 2 zombies and get harder after your 1st and 3rd wins. Nowhere can a single zombie cut you off. The bike needs 4 parts, and Forks' raids have 1 by day and 2 by night, all in the stock rooms: Matt found the first version gave way too many.

**Forks' street** (built; Matt likes it). Sleeping costs 1 food, and without any you can't. Making it out of a raid brings you back to town; losing means waking up at camp. The shop's sign says "Told You So". The lines in `src/scenes/Town.ts` and `src/towns/forks.ts` are first drafts.

**The mechanic's repairs.** Agreed: the front wheel (1 part), then the chain and brakes (1), then the rack and basket (2). You pick from a menu, where later repairs wait their turn. Every new upgrade shows an item card. Repairs cost bike parts only, and give no raid bonus: the reward is getting closer to opening the road out. He's there by day only. His lines, in `src/towns/forks.ts`, are first drafts. When you're short of parts he still says what the job is, and so does the boatbuilder in Aberdeen (`wants`, also first drafts).

**The shop's stock.** Agreed: prices are in scrap, and a part swaps for 2. Every town, day and night: food (1) and a bottle (1, up to 3 spare). Each upgrade is bought once and lasts.
- Forks, all day: a tough bat, 15 hits instead of 10 (5), and a big bag, with 6 slots instead of 5 (6). Only at night: a flashlight that sees one step farther on night raids (5).
- Aberdeen, all day: a storm coat, one extra heart on every raid, on top of the one from sleeping (10). Only at night: an unmarked crate (3), as often as you like.
- Every ten crates hold 3 duds, 3 with 3 food, 2 with a part, 1 with 2 parts and 1 with 6 scrap, in a shuffled order. A dud is a joke, and never costs more than the crate did.
- Later towns also sell the upgrades you skipped, but not the crate.

**What raids bring in, to pay for it.** A raid on the gas station brings back about 1 part and 1 to 2 scrap by day, and 2 parts and 3 scrap by night. The shopkeeper wears a colander. All the shops' lines, in `src/towns/`, are first drafts.

**Shops from here on** (Matt found that ordinary things sold only at night, and the same upgrades in both towns, don't make sense). Ordinary gear is sold all day. Night is for things that belong to it, such as a better flashlight, or a shady deal. Each town has upgrades of its own, and still sells any you skipped. By day, the shopkeeper says why something is only out at night: you couldn't tell if a flashlight works, and the crates come in on a boat with no lights on.

**The free scavenging spot.** Agreed: the wreck at the front of Forks' street. Searching it takes half a day, costs nothing, and always turns up one thing: scrap two times in three, otherwise food, never bike parts. The lines, in `src/towns/forks.ts`, are first drafts.

**Moose's numbers and words** (built, for Matt to try). You make him out within 4 tiles, and near means 2 steps. He hides for 6 turns after a noise. His lines and cards, in `src/moose.ts`, and what the raid says about him, in `src/scenes/Raid.ts`, are first drafts, except the words on his three cards, and the line when a noise makes him hide.

**Moose's friendship, numbers and words** (built, for Matt to try). A conversation is 1 point, or 2 for the reply he likes; a raid or a snack is 1. The second level takes 8, the third 14. Astoria opens the fourth, which takes 18. Which town opens the fifth isn't decided, and its story isn't written. All the conversations, in `src/talks/moose.ts`, are first drafts.

**Moose's story, in words** (built, for Matt to try). At the second level he tells his side: he had a couch, and nobody asked him. At the third, Dad says sorry over the radio, and that he puts treats on the porch every night for when you both get there, and Moose is a bit less mad. The lines, in `src/talks/moose.ts`, are first drafts.

**Moose along on raids.** Agreed: a switch on the raid's card, on at first and remembered, and bringing him costs nothing. He follows a step behind, is never in the way and can't be hurt. At night he sees zombies and what they're watching up to 7 tiles off, though not through walls. Once a raid, at the shut stock room door, you can send him through the gap: 6 turns later he brings one thing from the crates. Any noise makes him hide for 4 turns, or takes him 4 turns longer. The numbers are for Matt to try, and the lines, in `src/moose.ts`, are first drafts.

**The road out of Forks.** Agreed: three milestones, in any order, each done for good: find Moose, fix the bike, and pack 10 food and 6 scrap, which are used up. Tapping Road out lists them, its name counts them ("Road out 1/3"), and the menu has the list too. When all three are done the logs are cleared and the road leads to the map. The lines, in `src/milestones.ts`, are first drafts.

**The map.** Agreed: a close-up of the coast from Forks to Aberdeen, with the road fading out past it so later towns stay a surprise, and a strip with the whole country and how far it is to Dad. The lines, in `src/scenes/Map.ts`, are first drafts.

**The night look.** `docs/look/night.png`: the same poster style in dusk colors. In Forks and Astoria a campfire burns by the tent at night, and by day its stones are cold. Aberdeen has none, because it always rains there. It's only scenery.

**Dad's radio.** You can hear him from the first camp. The signal is clearer at night, as real AM radio is, and gets better the closer you are to home. Each town has messages of its own. A call you have to hear shows a red "!" and rings; something new at night, a bubble and a glow; by day, a faint flicker. The calls' lines, in `src/talks/dad.ts`, are agreed. His everyday lines, in `src/towns/`, are first drafts.

**The intro's words and pictures** (built; Matt approved them). The snacks are at the gas station. The clerk turns first, and bites the card reader. A logging truck drops its load on the rental, which is the orange of the wreck that blocks the road out. The lines are in `src/talks/intro.ts`.

**The scene of finding camp** (built, for Matt to try). You walk in from the road with Moose behind you, find what's there, and set up. It plays on the camp's own board, and you tap through or skip it. Forks has one too, at the start of a new trip. In Aberdeen the car is under a tarp. The lines, `settle` in `src/towns/`, are first drafts.

**Aberdeen's words** (built, for Matt to try). All of them, in `src/towns/aberdeen.ts`, are first drafts, and so is its drawbridge, stuck up until the milestones are done.

**Astoria's street** (built; Matt approved it). The hill and its houses are on the left, the river and the docks on the right. Eight sea lions lie in the road, on the docks, on the tour bus or on your car, and all of them move every half-day. The shop's sign says “Fresh Enough”. Tap a sea lion, and it barks at you. The docks and the film museum are open. All the lines are first drafts.

**Driving to Astoria** (built, and on real trips. Matt tried it: the steering and the talk are fine, the wind is fun, and it was too slow and too long, so the car goes half again as fast. The rest is Claude's proposal).
- Seen from behind the car, on a road that winds. About three quarters of a minute of driving. Each line comes at a point on the road, not after a time, and the road stays clear for over a second and a half after it.
- Everything goes by how far you've driven. While the car stands still, so do the zombies and the wind.
- 2 food and 3 scrap lie on the way, on every ride: about what one raid brings home. A bump costs one of them, and never more than you've found. Going slowly into something costs nothing.
- Skipping keeps what you've found so far, and gives nothing more.
- The trick, on the long green bridge: side wind. Windsocks on the railing show where it blows and which way, and you steer against it. The holes there show the river.
- Zombies you bump into roll to the side of the road. Moose sums up the ride at the end.

**Driving to Aberdeen and Portland** (built, and on real trips, for Matt to try. He asked for both on 2026-12-31, after trying the ride to Astoria; the tricks and all the numbers are Claude's proposal). Same rules, length and speed as Astoria.
- **Aberdeen, by bike:** the sea on the right, pines on the left, you on the bike with Moose in the basket. Its trick starts with the rain: puddles right across the road. In one the bike goes straight on whatever you do, and there's only one way past what stands in it, so line up first. What you can pick up between two puddles lies in the lane that's free in the next.
- **Portland, by car:** off the green bridge, past the snowy mountain, and into the overgrown city, with Cumin's head out of the window. Its trick starts with the city: hedges have grown over the road from both sides, and you follow the gap as it winds. Brushing one costs like a bump and turns you back. The last ones have roses.

**Driving to Bend** (built, for Matt to try. He agreed to tumbleweeds as its trick on 2026-12-31; the numbers and the new words are Claude's proposal). Same rules and speed as the others, and one line longer: 47 seconds.
- **The trick:** where the trees stop, big tumbleweeds bounce across the whole road, from either side. Steer for where one just was, not for where it's going. You see each one coming from far out in the sagebrush, and it takes under two seconds to cross.
- There are more of them with each line, from 2 to 4, and later some have a hole beside them. What you can pick up lies where it's safe.
- Hitting one costs what any bump does. It sticks to the roof until you get there, and Moose has a word about it. One of them has googly eyes.
- The fuel gauge hangs in the sky and sinks the whole way. On the last line its light comes on and the engine coughs, but it only dies in the scene of finding camp. Nothing you do saves fuel: lifting your thumb means “stop”, and the car runs dry whatever you do.

**Driving to Burns** (built, for Matt to try). On 2026-12-31 he agreed to the trick, the length, mirages until the end of the road and food among them, and said that you have to stop for the hitchhiker. The rest is Claude's proposal. Same rules and speed as the others, and about 70 seconds with the stop.
- **The hitchhiker:** he stands in the middle of the road with his sign, and you can't get past him. Lift your thumb to stop. If you don't, the car rolls up to him and stops anyway, and waits until you lift it. Each tap is the next “no” from the back seat, and then he steps aside and you drive on. A few miles on he sits by the road in his chair, and you drive past while he talks. His card waits until you've arrived.
- **The trick:** only what has a shadow is real. From the moment the sky melts to the end, some of the holes, wrecks and zombies are mirages. The sun or the moon is low and right ahead, so everything real throws a long shadow toward you, from the start of the ride on. Holes are flat, so each has a cone beside it. You drive straight through a mirage, and it's gone.
- Some rows are blocked all the way across, and the one without a shadow is the way through: one in the first stretch, three in the last. The last two stretches are under a normal sky.
- Three snacks are mirages. There's never anything real in the way of one, so the worst is that you miss a real one beside it. If you went for one, Moose has a word about it at the end.
- After you've passed him, more of him sit along the road, without a shadow.

**Astoria's words so far** (built, for Matt to try). The ride, the scene of finding camp and Dad's call follow the lines Matt approved. The other replies, Dad's everyday lines, Moose's lines there and the note that the game stops here for now are first drafts. The road out takes 14 food and 10 scrap for now.

**The docks' numbers and words** (built, for Matt to try). 3 or 4 sea lions, 2 zombies by day and 3 by night, one more after your 3rd win. By day they bark at anyone within 2 steps, shown in gold, heard 8 steps off; by night only if you walk into one. Food brings the nearest 2 from up to 6 steps away by day, and 1 from 3 steps by night. They eat for 8 turns. The words, in `src/scenes/Raid.ts` and `src/scenes/Town.ts`, are first drafts.

**The film museum's rules** (built; Matt chose the first four on 2026-12-28, and approved it).
- A Whistle button, free and unlimited, tests the figures close by, but any zombie walking about comes to it. Bottles test much farther, and draw them away from you.
- A real one that comes alive gives you one move to step away or hit it. If you're still beside it after that, it bites.
- Hit a wax one and it topples, loudly, and the way is clear.
- Gold tiles show where a figure you haven't tested could grab you. Wax loses its gold, and a real one's tiles turn red.
- They grab in front and beside them, not behind, so one quiet hit from behind kills a real one. 6 to 8 figures, 2 of them real by day and 3 by night, one more from the first win. 2 parts by day and 3 by night. The costumes and all the words are first drafts.

**Cumin at the docks** (built; Matt chose these on 2026-12-29, and approved it).
- The chase: get within 4 steps, Moose goes up a post, and Cumin barks at it for 8 turns while zombies come to the noise. So you can loot elsewhere.
- The dark is safe while no zombie is within 4 steps of his crates and nobody makes a noise. A ring of planks shows it, and turns red when a zombie is in there. Moose needs 4 safe turns with him, with you close by. A bad turn only pauses the count.
- The tug of war: he follows Moose, but on a gold tile he goes to the sea lion, until you feed it.
- His look: tan, a dark muzzle, soft ears, the ridge, and a collar of dock rope with an orange float. He sits up straight, like a sea lion.
- His voice: his barks land inside words that already have the sound. “I wasn't scARFed. The crates were. I was keeping them company.” The lines themselves are first drafts.

**Cumin's bed, Dad's second call and the road out** (built, for Matt to try). All the words are first drafts.
- The call: you answer three times. Cumin barks at the radio, and Dad draws him on his map, since he has no tracker. The card is “Two dots and a potato”.
- The road: a few lines from Moose and Cumin, then a button, “Go on, Cumin!”. He says goodbye to everyone, loudly, and they go into the river row by row. The biggest one sleeps through it, and leaves when he asks nicely.
- The roof rack says its parts ride along once Portland is open.

**Cumin on raids, the rest** (built, for Matt to try; he chose the numbers under Decided on 2026-12-29). The zombies he hits land beside his way if there's room. Sea lions roll into the water for 8 turns. In the film museum he whines at a real figure within 2 steps, day or night, and a charge topples wax and flattens real ones. By night the food for his courage comes out of your bag, so you have to find it on that raid. All his lines, and what he and Moose say when they stay home, are first drafts.

**Astoria's shop, the rest** (built, for Matt to try). All its lines and cards, in `src/towns/astoria.ts`, and what a raid says about the rod, are first drafts. The rod doesn't reach into sealed crates or locked cells, and a cast at something empty isn't used up. Walking into a vending machine with a cast left offers the rod first, then your arm.

**Cumin at camp** (built, for Matt to try; he chose these on 2026-12-29). All the words are first drafts.
- His second level takes 8 points, as Moose's does.
- Scenes with Moose: a ball bounces by Cumin when one is waiting, by day, at most every other day. Tap it to watch. There are six, each seen once.
- From his second level he leaves you something about one sleep in four. Mostly it's silly, such as a wet shoe, and one time in three it's food or scrap.
- After their first scene Moose gives up his basket and sits nearer to Cumin, and in the end right beside him. Nobody mentions it.

**Still open in Astoria.** Every number and price, and how much the road takes. Cumin's exact words, without borrowing any catchphrases from Scooby-Doo.

**Portland's ride, camp and first call** (built, for Matt to try). All the words are first drafts.
- The ride: off the long green bridge, inland through the trees with a snowy mountain behind them, past houses with bikes on everything, one of them up a tree, and along a tall hedge full of roses. You drive, Moose has the passenger seat, and Cumin has his head out of the back window.
- Finding camp: Cumin puts his head through the hedge, and that's the way in. The camp has a brick path, sundials and rose bushes, and there's hedge to the edges of the screen.
- The call: you answer twice. The next stretch is mountains, the car goes clunk, and the garage in Portland is shut, so find a mechanic.
- The list says “Find a mechanic” and “Get work done on the car”, so neither Wren nor the sidecar is given away. Supplies are 16 food and 12 scrap, one step up from Astoria.

**Portland's numbers.** The tall bike takes 2 parts and then 2 more (built: the bots have those after 4 raids, and the food after 8). The sidecar takes 3, Cumin's helmet 2 and the roof rack 3, so 7 are needed and 12 do everything. The bots have those 7 after 7 raids, and the food for the road still takes 8, so it isn't a grind, and the bike stays at 2 and 2. The helmet is worth 7 points of Cumin's friendship, half of what his third level takes. The workshop has about 2 parts by day and 3 by night, and the bookstore a few. Batteries cost about 2 scrap. Check it all with the bots before Matt plays.

**Wren's friendship, the details** (Claude's, for Matt to try: levels 2 and 3 and 22 conversations are built, in `src/talks/wren.ts`). All the words are first drafts.
- **As built:** if you have the parts for the sidecar, tapping her opens that menu first, once each half-day. The five signs for how close you are are wrenches, not paw prints. Work done by a garage in town doesn't bring her closer. The solar sidecar waits for Burns.
- **Numbers:** a conversation is 1 point, or 2 for the reply she likes. A plate of food costs 1 food and is 1 point, and so is something she built. The levels take 8, 14, 18 and 22, as Moose's do. Without building anything, her second level takes 3 or 4 half-days.
- **What she leaves:** from level 2, scrap about one sleep in four. From level 3, one time in three it's an alarm clock or marbles instead, and scrap if you have two of those already. From level 4, one sleep in two, and it can be a part.
- **What she likes in a reply:** being taken seriously, or argued with. She can't stand being called cute, or being told she's right too fast.
- **Tapping her** opens the talk, like the others, with a button for work on the car while there's any to do. The workbench keeps its own tap. Her everyday lines stay, as what she says once you've talked. A story that's ready shows a "!", but the sidecar goes first.
- **To start with:** about 12 conversations, with one of their own for Portland, Bend, the workbench and each thing she builds on the car. In Burns, one about the solar sidecar.
- **To build it:** she becomes a third `Companion` in `src/rules/friends.ts`, once `trip.wren` is `RIDDEN`. New for her are the point for building, which needs its own half-day in the save, and gadgets as something she leaves. Level 4 opens in Boise. Level 5 stays shut until its town is picked. Both need their stories written.
- **Kevin, as proposed here,** is the 10 mm wrench that went missing in March. That fits the three lines about him already in the game: the lockers full of his stuff, the noise in the car that's named after him, and what he said about the mountains, which she'll tell him “if I see him”.

Her story at level 2, “Hold the flashlight”:
1. “Forty-eight wrenches. I count them at night. It's not a problem, it's inventory.” (*How many today?* / *That's a lot of wrenches.*)
2. “Forty-seven. Kevin's missing. He's a ten. It's ALWAYS the ten. Everything on earth is held together by tens.” (*Kevin is a wrench?* / *Where did he go?*)
3. “He's the BEST wrench. I put him down in March, for one second. ONE. I've checked the box. I've checked the box's box.” (*And then?* / *Poor Kevin.*)
4. “So I painted my name on the other forty-seven. And then on the paint. Nobody's lost one since. I mean me.” (*Can I help look?* / *It works.*)
5. “You can hold the flashlight. It's not a wrench. We're not there yet. Point it where I'm LOOKING.” (*Like this?*)

Her story at level 3, “Borrow a wrench”:
1. “I'm not watching the road. I'm watching the road for a BIG RIG. That's different. That's shopping.” (*What for?* / *Where would we put it?*)
2. “Parts. I've got a list. The horn. The mirrors. The horn. The seat, it BOUNCES.” (*You said horn twice.* / *It bounces?*)
3. “They come in twos. If you see one, you yell ‘RIG’. Not ‘look’. Not ‘wow’. Go on. Practice.” (*Rig.* / *RIG!*)
4. “...We'll work on it. Here. You can borrow this one. BORROW. It says WREN on it, so you know where it lives.” (*I'll bring it back.*)

The direction for the last two:
- **Level 4:** you put the wrench back, in the wrong place. She sees it, and says so. She gets up to move it, stands there, and sits down again. “It can live there. For now. I've made a note.” Then there's a second stool. It was “in the way over there”.
- **Level 5:** she has Kevin back, and doesn't make a speech. The first letters of your name are big, the last are tiny, and the final one is only a dent. “I ran out of paint.” Cumin: “I KNEW it!” “He's still called Kevin. He's just yours now.” And you're not to put him down. In March, or ever.

Three sample conversations, with the reply she likes in bold:
- **The noise.** “Your car goes tick-tick-CLUNK. I fixed the tick. I need you to choose how you feel about the clunk.”
  - *Is the clunk dangerous?* “No. It's just rude.”
  - ***Keep it. It sounds like Kevin.*** “...It DOES. Okay. The clunk stays. But it's on thin ice.”
  - *Can't you fix both?* “I can fix ANYTHING. I'm asking what you want. Those are different departments.”
- **The horn,** by night, after her story at level 3. “A big rig has an air horn. Two, sometimes. I'm not saying I need two. I'm saying they come in twos.”
  - *What would you do with it?* “Honk it. Once. Then we'd have to move to another state.”
  - ***Zombies would hear that.*** “In three COUNTIES. That's how you know it's a good one.”
  - *You should get some sleep.* “I am. This is how I do it. Sitting up, with a list.”
- **The evaluation,** by day. “I wrote you an evaluation. It's one page. There's a graph.”
  - *Did I pass?* “It's not pass or fail. It's a graph. You're the dotted line.”
  - ***I want to dispute the graph.*** “In WRITING? ...Nobody ever disputes the graph. Okay. Okay! Sit down.”
  - *That's cute.* “It has AXES.”

**Wren's scenes with Moose and Cumin.** Three, seen once each, played like Moose and Cumin's own. A wrench lies by her toolbox while one waits, by day, never on the same day as one of theirs. The first two are built.
1. **The assistant,** from level 2: she asks Cumin for a wrench. He brings a stick, a shoe, and then Moose. She writes down “Moose: 1”.
2. **The meeting,** from level 3: Moose sits on the exact tool she needs. Neither says a word. She works around him for an hour, and both think it went very well.
3. **The ten,** held back until level 5 is ready, and right before its story: Cumin has had a wrench in his bed since Portland. It doesn't say WREN, so he was worried about it. “It doesn't know who it IS!” It's Kevin. She takes him, very calmly, and has to go and stand behind the car for a minute.

**Still open in Portland.** How many traps. All the words.
