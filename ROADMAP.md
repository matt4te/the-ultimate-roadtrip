# Roadmap

In build order. Each section should become small commits that can be tested on a phone. The first five sections test the core of the game before anything is scaled up. Details of the design are in `docs/DESIGN.md`.

## Setup
- [x] Project, workflow scripts, docs, and automatic deploy to GitHub Pages
- [x] Shipping from a session copy (worktree) works

## Design
- [x] Matt shares the details of the game
- [x] Core design agreed: raids, companions, failure, setting, tone
- [x] Look (travel poster, with day and night), portrait, Phaser 4, 30 towns
- [x] The journey (`docs/JOURNEY.md`), and how day and night work
- [x] Who's waiting at home: Dad, on the radio
- [ ] Refine the companions

## Foundations
- [x] Phaser 4, portrait, and the poster look in day and night colors
- [x] Title screen with a build number, to see whether the phone has the latest version
- [x] Touch controls: swipe to step, tap for buttons
- [x] New game: make your hero, always a girl, and pick a name
- [x] Versioned saves that go through one file, with a backup code
- [x] Seeded randomness, so any raid can be replayed
- [x] Practice links that jump to any point in the game and save nothing
- [x] Game rules kept separate from the visuals, so they can be tested and balanced without a screen
- [x] A camp to walk around by day and night, with Dad on the radio
- [x] Checked on Matt's phone

## One great raid
Matt's verdict on 2026-12-28, after the rework: workable, so we move on. How raids play gets another look after a few towns.
- [x] A grid site to walk around: you step, then the zombies step
- [x] Sneaking: enemies show what they can see, and hiding and distractions work
- [x] Fighting: a melee weapon, a thrown one, health
- [x] Loot, limited bag space, and an exit: leave now or push on
- [x] One puzzle: getting the power back on to open a door
- [x] Losing: the haul and the entry cost are gone, nothing else
- [x] Layouts that vary, so a second visit plays differently
- [x] The same site at night: a flashlight, faster zombies, better loot
- [x] Tuned with Matt until it was good enough to build on

## First town
Forks, agreed with Matt on 2026-12-28 (details in `docs/DESIGN.md`). In build order, each one testable on the phone:
- [x] The town: a street with places to tap, by day and by night, reached from the camp's road sign
- [x] Sleep at camp until the next half-day, for food
- [x] The mechanic, who fixes up the bike with the parts you bring, and it shows
- [x] The shop, for bartering, with a few rarer things only at night
- [x] A free scavenging spot that pays little, so you can't get stuck
- [x] The second raid: a grocery store that plays differently from the gas station
- [x] Milestones, listed where you can see them, that open the road out

## First companion
- [x] Moose the cat, found on raids and won over in three visits, then living at camp
- [x] Moose joins raids: sees in the dark and slips through gaps
- [x] Dialogue, and a friendship that grows

## The road
- [x] The map, with the next town on it
- [x] Travelling between towns
- [x] Aberdeen, the second town: its camp, street, people and milestones
- [x] Raids in the rain in Aberdeen, which bring the parts for the first car, and close the way back to Forks
  - [x] The rain, and the cannery
  - [x] The sawmill, and the drawbridge's crank as the third milestone

## First playthrough's feedback
From Matt playing Forks and Aberdeen on 2026-12-28. In build order: the new story comes first, since the intro, the radio and Moose's scenes all tell it.
- [x] The new story everywhere it's told: you and Moose were travelling together, and the outbreak split you up in Forks. Dad's lines, Moose's own story and conversations, his cards, and finding him listed first in Forks
- [x] Moose's first two meetings: zombies scare him away
- [x] Radio calls you have to hear before going on: who Dad is, one before your first talk with Moose, and one at each new camp that gives the town's goals. Each with a tutorial card. The gas station is now the first mission, and the radio only goes one way
- [x] The radio shows when there's something to hear, most of all at night
- [x] Tutorial cards the first time you're at camp, in town and on a raid
- [x] The intro animation: how it all went wrong, with Moose in it, and why you're camping in the woods
- [x] Moose stays under cover when it rains
- [x] Messages you notice: a bright strip at the top instead of a dark box at the bottom, and red when you're bitten or spotted
- [x] Food and scrap stack in the bag, and parts don't. Then balance the raids, prices and road supplies again
- [x] The shops: a reason for whatever is only sold at night, and upgrades that differ from town to town

## Third town
Astoria, where Cumin the dog is. Designed with Matt on 2026-12-28 (details in `docs/DESIGN.md`). Done before the next big playtest.
- [x] Design it with Matt: its new idea, camp, street, people, two raids, milestones, and what the mechanic does in a town with no vehicle to build
- [x] The way there: the map reaches Astoria, and the ride shows the hatchback crossing the drawbridge, with Moose aboard
- [x] Its camp, at the foot of the Astoria Column: the scene of finding it, the hatchback parked there, and Dad's call with the town's goals
- [x] Its street and buildings, by day and by night, with sea lions that change places, the fish shop and its "manager", the trolley driver's barn, and the tour bus to scavenge
- [x] The first raid: the docks, with sea lions that bark, block the way and follow food
- [x] Open the road to Astoria
- [x] Aberdeen's “The bridge is down” card says the road to Astoria is open
- [x] Its shop: fish heads, the fishing rod, which also reaches the boat adrift at the docks, and the lighthouse lamp, which replaces the flashlight from Forks
- [x] Room in the shops' menu for more goods: two tabs, Supplies and Gear, in every town
- [x] The second raid: the film museum, where zombies stand among the wax figures, and the parts are in the cells
- [x] Winning Cumin over at the docks, with Moose along: the chase, the dark and the tug of war. The main milestone
- [x] The mechanic's first two jobs: Moose's heater and the roof rack. Astoria also opens Moose's fourth level, with its story
- [x] Cumin's seat, the mechanic's third job and the last milestone, and Dad's second call
- [x] The road out, where Cumin clears the sea lions. It leads to the map, where Portland isn't open yet
- [x] Cumin on raids: the charge by day and the nerves by night, a snack for courage, and the row of faces to choose who comes
- [x] Cumin at camp: his conversations, his friendship up to its second level, his story, and six scenes with Moose
- [x] A small extra: tap a sea lion on the street, and it barks at you

## Second playtest
- [x] Matt plays all three towns start to finish. This is the first complete slice of the game
- [x] Music: warm, dusty road-trip guitar for camp, town, raids and rides, by day and by night, with a switch of its own
- [x] Raids are too easy, and hearts are worth nothing: you nearly always leave with some to spare. So hearts can be spent on loot, bites knock loot out of your bag, and zombies get tougher sooner, from the second town on
- [x] Aberdeen's balance: the car's parts come quickly, and then it's a grind for food and scrap
- [x] The bike stands close to the tent at every camp. In Forks, only on new trips
- [x] Cumin's last step at the docks: make it clear that you lead Moose to the road with Cumin close behind, and when it has worked. Matt thinks he did it by accident
- [x] Each town's own shop goods are hard to miss: marked as new, always with what they do, and Moose brings up fish heads before the docks
- [x] The mechanics in Forks and Aberdeen say what a job is, even when you're short on parts

## Before the playtest
The last round before Matt plays from Forks to the end of Burns (agreed on 2027-01-01). It's done, and he can start since 2027-01-02. Until he's finished, only bug fixes go into the towns he's playing.
- [x] Favors, tried in Portland first: after your first raid there, the mitten trader and the record trader each ask for something from a raid, and the street changes once they have it
- [x] A reminder to copy the backup code, on the goodbye postcard of each town. In Burns, which has no postcard yet, it's on the map
- [x] After the video store, in Bend: an overdue tape at camp, with a late fee that doubles every day. Only a joke
- [x] One last full rehearsal, Forks to the end of Burns: two whole trips without a dead end, and two layout fixes for smaller phones

## Next playtest
What waits for Matt to play it, gathered from the sections above and below.
- [x] The first camp after making your hero showed up off the top of the screen. Matt checked it on his phone on 2026-12-31
- [ ] In the early animations, the text box covered what's going on, and the picture sat too high. It looks right in the preview, so it may be the same keyboard bug. Matt looks again in his next playtest
- [x] The bookstore: Matt played it and liked it, so the school workshop can use the same moving
- [ ] Check the hardest nights again once Matt has played them, at the sawmill and the film museum. If they feel unfair, the hard hat goes first
- [ ] Make barking matter at the docks: bots that ignore it still bring home the most food. Matt plays it first, now that there are fish heads, then decides how much harsher
- [ ] Portland on a real trip, now to the end: the line at the food cart, the bookstore, the warning before another zombie, Wren's three visits, the sidecar, and the road out. Whether the parts are a grind: bots have them after 7 raids, and the road's food after 8. Whether 12 turns of overtime feels tense or just long, whether her lines sound like her, and whether the workshop is too easy: bots got home 87 to 100% of the time before she was in it
- [ ] The trekking poles, in Bend: are they ever worth taking instead of the bat? Bots get home with only the poles in 41 to 74% of raids at the video store. If they're too weak, zombies stay down longer than 4 turns first
- [ ] The brewery's foam, in Bend: is a tap worth a turn? With the bat, bots get home 95% of the time with or without the taps. With only the poles, careful ones do in 67% of raids with foam and 59% without. If it isn't, the foam does more, and the zombies don't get tougher
- [ ] Driving, on a new trip: how it feels to lose the steering in the puddles on the way to Aberdeen, and to follow the gap between the hedges on the way to Portland. A perfect ride saves about one raid in the next town. If that's too much, there's less to find
- [ ] The solar farm, in Burns: does a raid feel too long, and is moving the zombies worth a turn? If it drags, the rows of panels come closer to the road before any zombies go
- [ ] Wren's friendship: nine of her 13 conversations, her lines for food and scrap, and the names of her levels are first drafts
- [ ] The still, in Bend: its new sounds (the glug, the bubbling, the engine starting), and everyone's lines about it, which are first drafts
- [ ] The tumbleweeds on the way to Bend, on a real trip
- [ ] The bear bell, in Bend: is it worth one of the 3 loops? It does almost nothing for the bots. If it isn't, it rings longer or is heard farther first
- [ ] The bottle rocket and the toy car, in Bend: do raids stay tense? At the video store, reckless bots get home in 92% of raids with the car and 83% without. With all three new gadgets and the bat, 97 to 100%
- [ ] The new gadgets' sounds (the bang, the car, the jingle), which nobody has judged yet, and everyone's lines about them, which are first drafts
- [ ] The mirages on the way to Burns: can you spot the shadows at full speed, above all at night? And is it right that you drive past the hitchhiker the second time?
- [ ] Bend from start to finish, now on a real trip: is food a grind? Bots have everything after 5 raids if they use the shop, and after 9 without it, because the fuel takes 6 food on top of the road's 16. And the words of its road out and its postcard, which are first drafts
- [ ] The dance hall, in Burns: does getting across on the claps feel clever or slow, and is it too easy? With the bat, careful bots get home in 97 to 100% of raids, and reckless ones in 27 to 70%. Also its words, its three songs, and the stomps and claps
- [ ] Wren at level 3, in Bend: whether the alarm clock or marbles she leaves now and then make raids too easy, and the words of her two scenes with Cumin and Moose
- [ ] The SUV, in Burns: the new car on his phone, the words, and whether the click comes as a surprise
- [ ] The solar sidecar, in Burns: how Dad comes back, whether 5 parts and 10 scrap is a fair price, and whether charged batteries make nights too easy
- [ ] Burns from start to finish, now on a real trip: does food feel tight? A raid brings about 1.7, against 3.1 in Bend. Bots take 8 raids with the shop's help, and 18 for the food alone without it. Also the new lines about the solar sidecar
- [ ] Burns' road out, by day and by night: whether doing nothing is funny, and how the fan sounds, which nobody has judged yet
- [ ] The string gadgets, in Burns: are the cans, the bottle on a string and the fire can worth their loop, and how do they sound? Nobody has judged the sounds yet. Bots that throw the bottle carelessly at the solar farm get home in 68% of raids, against 87% without it
- [ ] The foil blanket, in Burns: does it earn its loop? Bots get home a little less often with it, because they only spread it when cornered. If it feels weak, zombies notice it from farther away first. Also the solar tile, and the words of both
- [ ] The ten lessons, in Bend and Burns: are the solar tile's 3 turns too tight, and is sneaking up with the bear bell annoying? Both are easy to loosen. If you leave Burns early, do the ones you missed feel lost? They should come up in Boise once it opens
- [ ] Burns may take a raid longer with the lessons: bots take 9 or 10, from 8 or 9
- [ ] Before Bend's first raid: a card, the clanking scene, the belt, packing and the loan card come right after each other. Is that too much tapping?
- [ ] The desert music: does any tune wear thin over a long stay?
- [ ] The note box on his phone: does the keyboard come up by itself, and is the page straight after saving?
- [ ] Decide: should leaving Burns at night end in the morning? The sun comes up in the scene, but the map still says Night. Claude suggests yes
- [ ] The drive to Boise and its camp, on practice links: how steering out of the shadows feels, and the words
- [ ] The favors, in Portland: does being asked make you go back on a raid, and are the rewards and the new street worth it? Also their words, which are first drafts
- [ ] Decide: do favors come to other towns? Claude suggests Aberdeen and Astoria first, Boise from the start, Forks only lightly, and Bend and Burns last, because lessons and packing already fill those
- [ ] Copying the backup code in one tap, on his phone. It has only been tested in a browser on the Mac
- [ ] On raids, does she ever take one step too many? A finger that stays down about 0.2 seconds after a step means walking on. If it happens, that gets longer
- [ ] Then decide whether "Rethink how raids play" should come sooner. Not before

## Small additions
Any time, beside bigger work. The first three came from comparing the game with others, and Matt agreed to them on 2026-12-30.
- [x] A warning before another zombie arrives on a raid: a countdown from five turns ahead, on the spot where it will come in
- [x] Postcards: one for each town when you ride on, with you in the picture, your days, raids and a line from Moose. They hang on your tent
- [x] A better end to a raid: turns, bites, times spotted, and a word from whoever came along
- [x] On the narrowest phones (320 px wide), the shop, the mechanics' menus and the map's bottom strip fit
- [x] In the bookstore and the workshop, standing in the middle of the entrance no longer stops the next zombie from coming
- [x] Portland's two night traders each keep their own place in their lines
- [x] After a visit to Wren with an empty bag, the end of the raid mentions her
- [x] On very short phones, the school's card in town fits without scrolling
- [x] After you hand Wren her parts and come home with an empty bag, Moose's word at the end of the raid still complains about the loot
- [x] Moose's long last line on Astoria's road out fits on the narrowest phones (320 px wide). Measured, nothing to change
- [x] The card for a raid scrolled on shorter phones (375 x 667) with everything on it at once
- [x] The title screen shows the vehicle you have now, with its repairs and whoever has joined you. Without a trip it's still the van
- [x] Making your hero is a screen of its own: she stands big at the top, with six tabs below, a face, and many more things to choose
- [x] A mirror in your tent, from Aberdeen on: change anything about her for free. Each town adds something to wear, so far up to Burns
- [x] Nobody at camp is ever boxed in: you can always walk up to everyone, the workbench, the book and the still. A test checks it on every build
- [x] The still shows behind the car on the rides, the map and the title screen
- [x] On Portland's map, the label “Bend · not open yet” ran slightly past the frame. Bend is open now, so it's gone
- [x] On Portland's map, Portland's own name runs slightly past the frame on 375 px wide phones
- [x] On a raid, the line at the top wraps to two when it's long, such as “Bat 15 · Moose hiding”
- [x] Dad mentions on the radio that the lady who names the stars has met you, on Bend's street at night
- [x] Cumin can sit half hidden behind the still, at any camp that has one
- [x] Playtest notes: “Write a note” in the menu at camp, in town, on the map and in raids. Each note keeps where you were, and “Copy all” hands them over
- [x] In Burns, the solar saleswoman reacts once her first customer has a panel
- [x] Moose and Cumin each get a conversation about the solar sidecar
- [ ] A warning at Portland's road out if a favor isn't finished. There's no riding back, so it's lost, and nothing says so

## Fourth town
Portland, where Wren the teen mechanic is. Designed with Matt on 2026-12-30 (details in `docs/DESIGN.md`). Real trips can go there and finish it since 2026-12-30. Favors came on 2027-01-01. Wren on raids is still to come.
- [x] Design it with Matt
- [x] The ride there, its camp in the rose garden, and Dad's first call, on practice links only
- [x] The first raid: the bookstore, with shelves to push and pull, and high shelves for the fishing rod. Practice links only
- [x] The rod pulls things out of vending machines, without costing a heart. This one works in every town
- [x] Its street by day and night, with the food cart's queue, the free box, and the bookstore on it. Real trips can ride there
- [x] Batteries, from the seller who's there at night: your light reaches farther for one night raid
- [x] The second raid: the school's bike workshop, with traps you can see, lure zombies into, and push things onto
- [x] Winning Wren over at the workshop in three visits, and grading her bike. The main milestone. The workshop is open on Portland's street
- [x] Wren moves from the workshop to camp, as the mechanic: the sidecar, which is a milestone, Cumin's helmet, and the roof rack if you skipped it. Dad's second call
- [ ] Wren on raids: she gets dead machines running
- [x] The road out, where Wren pulls the right bike from the heap, and Portland's postcard
- [x] The book from the bookstore at camp, with Moose asleep on it
- [x] Design Wren's friendship with Matt: her levels and stories
- [x] Wren's friendship up to level 2: about 12 conversations, the car work in the same panel, a plate of food, a point when she builds something, scrap she leaves you, and the story about Kevin
- [x] Her first scene with Cumin and Moose: she asks Cumin for a wrench

## Fifth town
Bend, where crafting starts: bring your own trick. Designed with Matt on 2026-12-30 (details in `docs/DESIGN.md`). All of it is built, and real trips can go there and finish it since 2027-01-01.
- [x] Design it with Matt, with crafting and packing
- [x] The ride there, its camp by the river, where the car rolls to a stop, and Dad's first call
- [x] Its street by day and night: the hiker's shop, the flip-flop lost and found, two people at night, and the video store with its card
- [x] Wren's workbench, running before the first raid in Bend: put two things together. She gives you the scrap and the part for your first alarm clock. The alarm clock, marbles, soup, the sandwich joke, and the first two upgrades (a quiet bat, one more cast)
- [x] Packing: one hand, for the bat or the trekking poles, and a belt with 3 loops for everything else, with the clanking scene that introduces it. Run the bots before and after, because raids get harder, and check the video store's balance again
- [x] The trekking poles in the hiker's shop: the other thing for your hand, so together with packing or right after it
- [x] The first raid: the video store, “Kindly Rewind”, where TVs hold zombies' attention until the tape runs out
- [x] The second raid: the brewery, with foam to hide in, and the kettle in the back room. Then the foam bottle at the bench
- [x] The still, on its bike trailer: brew the fuel, the main milestone. Dad's second call, and fuel as a material. The still takes the kettle's place at camp, in every town
- [x] The ride to Bend, driven yourself like the three before it. Its trick: tumbleweeds bounce across the road, so you steer for where one just was
- [x] The fuel gadgets, the bottle rocket and the toy car, and the shop's bear bell
- [x] The road out, where Wren's toy car leads the zombies off the roundabout, and Bend's postcard
- [x] Open Bend for real trips
- [x] Wren's friendship at level 3: the big rig story, the gadgets she leaves you, and talks about Bend and the workbench. Then her second scene, where Moose sits on the tool she needs
- [x] A reminder to visit the gear shop, because Bend is a short stop (Matt, 2027-01-01): a mark on the shop until you've been in, and a line from whoever is with you. In every town from Bend on

## Sixth town
Burns: everyone wants to be comfortable. By day the zombies look for shade, and by night for warmth. Designed with Matt on 2026-12-30 (details in `docs/DESIGN.md`). All of it is built, and real trips can go there and finish it since 2027-01-01.
- [x] Design it with Matt
- [x] The ride there, with the hitchhiker nobody lets in and the card that introduces hitchhikers, its camp in the round barn, and Dad's first call
- [x] Its street by day and night: the solar saleswoman's shop, the town poet, the lady with the last ice cube, the ball of string, and the haystack to search. The shop also needs words for the trekking poles, which it sells to anyone who skipped them
- [x] Shade and warmth, and the solar farm: tilt the panels, and the zombies move with the shade. Practice links only, and since the SUV's second half the panel is kept
- [x] The dance hall: do the zombies' line dance, and they take you for one of them. Practice links only
- [x] The SUV, first half: the dance hall's key stays yours, and Wren builds the car from it, 2 parts and the hatchback. Then the dead battery, Dad's radio going quiet, and the shopkeeper's pitch, which opens the solar farm's gate. Practice links only
- [x] The SUV, second half: the solar panel comes home and is kept, Dad finishes his sentence, and Wren builds the solar sidecar for the panel, 5 parts and 10 scrap. The car starts, and sleeping through a day charges batteries. Practice links only
- [x] String, its material: its gadgets and two upgrades. And the shop's foil blanket and solar tile. The bots say the blanket isn't too strong
- [x] The ride to Burns, driven yourself. Its trick: once the sky melts, only what has a shadow is real. You have to stop for the hitchhiker
- [x] The road out, where you do nothing until the billboard's shade moves, and at night until the sun comes up. And Burns' postcard. Practice links only
- [x] Open Burns for real trips, after the bots' check of the whole town. They take about 8 raids
- [x] Decide where the minivan comes: it stays in Amarillo (13). Wren rides her bike and never takes a seat, so the SUV has two open back seats

## Seventh town
Boise, the potato town: put something in its place. Designed with Matt on 2027-01-01 (details in `docs/DESIGN.md`). In build order, one session each. Its ride and camp are in, on practice links only.
- [x] Design it with Matt
- [x] The ride there, where boxes of beavers land on their shadows, its camp in a giant potato, Dad's first call, and the potato hat for the mirror
- [ ] Its street by day and night: the auctioneer's shop with ordinary goods, the shepherd, the party host, the potato truck, and the giant potato hanging over the road out
- [ ] The first raid: the State Capitol, where guards notice what's missing, so you leave a potato in its place. The launcher's pipe and the road map are in there
- [ ] The second raid: the blue football field, where everybody wants the ball. The T-shirt cannon is in the mascot's locker
- [ ] The road map, to open at camp and from the menu, and Dad's second call. It needs the Capitol. At camp the launcher will be on the hood too, so the map needs a spot beside it
- [ ] Friends go out on their own while you raid, and never fail. What they bring mustn't be too strong: the bots check that it saves one raid a town at most
- [ ] The potato launcher, built with Wren and bolted to the hood (`docs/look/boise-launcher.png`), the main milestone. It needs both raids
- [ ] The road out, where you aim the launcher yourself, and Boise's postcard
- [ ] Potatoes, its material: the gadgets with the snack tin, two upgrades, the opera glasses and the SOLD sticker. String has to come first
- [ ] Wren's friendship at level 4, with its story and the second stool. It needs the launcher
- [ ] Open Boise for real trips, after the bots' check of the whole town: 6 or 7 raids is the aim

## The shape of the journey
From Matt on 2026-12-29, and settled with him on 2026-12-30. Details in `docs/JOURNEY.md`. Portland, in the section above, is a raiding town and comes before all of these.
- [x] Agree on what each stretch of the country is about: raiding, then crafting from Bend, then fighting, then farming. Towns or companions can still move to fit
- [x] Supplies for the road stop going up after Portland, at 16 food and 12 scrap. A town can ask for more as its own gimmick, if it also gives you a way to earn it
- [ ] Stopover towns, among the 30: short stops with one small challenge for the team you already have, such as a strange landmark or car trouble. No raid and no new character needed. Decide which towns, what it takes to leave one (Claude suggests little or nothing), and how they differ from wildcard towns. Claude suggests Twin Falls (8) first, then Macon (26) and Waycross (28)
  - [ ] Later on, one can be a hard fight, once fighting is in the game, or a hitchhiker who rides along for a while
- [x] Something to play on the rides: you drive there yourself. Hold to drive, slide to steer, lift to stop. In for Aberdeen (puddles), Astoria (wind on the bridge), Portland (hedges), Bend (tumbleweeds), Burns (mirages) and Boise (falling boxes)
- [ ] Every later ride is one you drive, with a trick of its own
- [ ] Every new town from Boise on adds one thing to wear at the mirror (`PIECES` in `src/rules/look.ts`)
- [x] Design crafting (towns 5 to 10)
  - [x] Packing for a raid, from Bend on: one hand and 3 loops
  - [x] Learn a new item by using it (Matt's idea, 2027-01-01), in Bend and Burns: the first raid after you get one has one cupboard that only it gets you past. Never two on one raid
  - [ ] The same for every new item from Boise on (`src/rules/lessons.ts`)
  - [ ] In each of towns 6 to 10: one new material, and at least two new upgrades
  - [ ] From Boise on: the snack tin, and chili later. The fire can is in, since Burns
  - [ ] Things for camp, made at the bench. Decide in which town they start
  - [ ] A 4th loop when packing, as a reward in a later town
- [ ] Salt Lake City (9): design it with Matt. It's the fashion and design town, with the cult of beige and their feud with the fashion shop owner. It still needs a milestone
- [ ] All equipment moves from car to car, always
- [ ] Memphis (18) needs its own take on music, because Burns' dance hall comes close
- [ ] Design fighting (towns 10 to 15). The first weapon is Boise's potato launcher
- [ ] A town about car battles, maybe one of the next ones. Claude suggests Moab (10), where fighting starts. It has to work without quick fingers
- [ ] Design farming (towns 15 to 20)
- [ ] Wildcard towns: design the first, Branson (16), and decide on the later ones. A different direction and loop, with its own intro and mini games, and no raids

## Car towns (up to town 13)
Each town from here on is mostly data, plus one new idea of its own, so that 30 of them is practical.
- [ ] The car tiers, each with room for more companions
- [ ] Raiders, who fight differently from zombies
- [ ] Weapon stores
- [ ] New site types, puzzles and companions
- [ ] Pick the raccoon's town. Claude suggests one between 8 and 12, while the SUV has a seat

## Rethink how raids play
Matt wants to get through a few towns first. It sits before the van towns because every site built until then would need reworking too.
- [ ] Decide with Matt: keep turn-based, or change it, for example to zombies that move in real time
- [ ] Rework the raids already built to match

## Van towns (14 to 18)
- [ ] The minivan, then the Sprinter
- [ ] Scammers, and deals that may be too good to be true
- [ ] Clan stories: companions talk to each other, not just to you
- [ ] Larger towns with more NPCs

## RV towns and home (19 to 30)
- [ ] Gibbz the turtle
- [ ] The RV tiers
- [ ] The largest towns and hardest sites
- [ ] The finale in St. Augustine: home to Dad. Idea: your postcards are on his fridge

## Later, not to be forgotten
From comparing the game with others. Matt wants these, but not yet.
- [ ] Wren's friendship at level 5, with a wrench of your own and her third scene. First pick its town with Matt
- [ ] Raid twists, shown before you go, such as a power cut
- [ ] Two companions along on one raid
- [ ] Packing the trunk as a small puzzle when you leave a town
- [ ] A daily raid, the same for everyone. Once the raid rules stop changing
- [ ] Maybe: a sticker on the car for each town. Decide after Matt's playtest, since the postcards already mark each town

## Polish
- [x] A first pass at sound, made in code: raids, the radio, the campfire and taps, with a switch in the menu
- [x] Sound for the intro and the rides
- [x] A campfire you can see at camp, lit at night, where it isn't raining
- [ ] Music for each stretch of the country. The coast and the desert have theirs. Boise plays the desert's until it gets its own
- [ ] Balance over the whole journey
- [ ] In-game help
