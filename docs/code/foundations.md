# Foundations

## Rules and visuals
- `src/rules/` holds what happens. It can't import Phaser, the page or the save, so `scripts/check.ts` runs it in Node. Imports there need the `.ts` ending. Add a check with every new rule.
- `src/rules/dice.ts`: anything random in the rules comes from `dice(seed, 'a name')`, never `Math.random`. Use a new name for each new use, so older places stay the same.
- `src/rules/camp.ts`: each town's camp, its layout from a seed, steps, and time. `campOf(trip)` is the one you're at. Forks' layouts can never change, since saves stand in them: `check.ts` compares them with a sum. The bike stands by the tent: `parkBike()` puts it there after everything else in every later town, and for Forks `seedForTrip()` picks a new trip's seed until the bike is near already, so practice links with a `&seed=` there may still have it far off. If a layout changes under a save, `readTrip()` puts whoever would stand in something back at the start, and `fair()` keeps everywhere in reach from there. The campfire is laid on top by `campOf()`, not by `makeCamp()`, so Forks' sum stays the same (see "The campfire"). Time is counted in half days: even is day, odd is night. A raid takes a half, and `sleep()` in `trip.ts` skips one for food.

## Saves
- `src/save.ts` is the only file that touches the browser's storage. `change({...})` updates the trip and saves it. A save that can't be read is kept under `rt.unreadable`.
- The trip's shape is in `src/rules/trip.ts`. For a new field, give it a default in `readTrip()`. For a changed shape, raise `v` and convert older ones there. Old saves and backup codes must keep working: `scripts/check.ts` tests them.
- A look is eight choices (`src/rules/look.ts`), each saved by its place in its list: only add to the end of a list. The first saves (`v` 1) held the number of a ready-made hero, and `readLook()` turns that into parts. `paintHero()` draws them. On a practice link any part can be set: `&look=4&hat=2&glasses=1`.
- `town` in the trip is the one you're in, by its place in `TOWNS`, and `reached` is the furthest one. `packed` and `opened` are about the furthest: anywhere before it, the road is open (`movedOn()`).
- `place` in the trip says whether you're at camp or in town. `whereYouAre()` turns that, or a raid under way, into the scene to open.
- A page with `?at=` is practice: it neither reads nor writes the real save.

## Art and layout
- `src/art.ts` draws everything on canvases, in `DAY` or `NIGHT` colors, with a tile 50 units wide. Scenes turn those into textures as they start.
- The game is at least 1080x1920 and grows with the screen's shape (`Scale.EXPAND`). A new screen size restarts the scene (`src/main.ts`), so a scene must be able to start again from the save at any moment.
- Text and buttons are page elements (`src/ui.ts`, `src/style.css`). The camp and the raids fit their board below what `readouts()` puts at the top.

## The town
- `src/scenes/Town.ts` lays out the street of the town you're in below the message strip, as parts of the height left over (its sky goes on up behind the strip), and says what each place does when tapped. The camp's road sign leads in, raids start here, and you come back here if you made it out (or to camp if you didn't).
- Each place is a `tapSpot()` (`src/ui.ts`): an unseen button over the picture. It counts where the finger lifts, so a finger that slides still works. Use it for anything drawn that can be tapped.
- The mechanic: the jobs, their order and cost are in `src/rules/bike.ts`, for the bike and the hatchback. Which one is worked on is the town's `vehicle`, and `trip.bike` and `trip.car` count the jobs done. `paintBike()` in `src/art.ts` and `paintCar()` in `src/towns/aberdeen-art.ts` draw each stage. What's said there goes in the strip (see "Messages"). When you're short of parts, the line is the job's `wants` followed by one of `short`, so keep prices and promises out of `wants`, and check every pair when you change either.
- Adding to a car that runs already, as in Astoria: that mechanic is a `Fitter` instead of a `Mechanic`. `FITTINGS` in `src/rules/bike.ts` has each thing's price, `FITS` which town has it, and `trip.fitted` lists what you have, in any order. `fit()` adds one. `paintCar()` draws them on the car from that list, wherever it shows. Its words are in `fits` in the town's file, and can be a function of the trip: Cumin's bed (`seat`) is talked about differently once he's yours. The bed is also Astoria's milestone `room`. The shop counts the parts for all of them before it tells you a part is spare. In Portland it's Wren who does it, at camp: see "Wren at camp". Practice links: `&fitted=heater,rack,seat,sidecar,helmet` (the last two mean that Wren has joined, with an A).
- The shop: `src/rules/shop.ts`. `WARES` has each thing's price, and whether it's only sold at `night`. `OWN` lists what each town has that the ones before it didn't. `BETTER` is for an upgrade that replaces an older one: the lamp takes the flashlight's place in `trip.gear`, and wherever the lamp is sold, or once you have it, the flashlight isn't on the shelves. `stockOf()` makes the shelves from that: food and bottles, upgrades you skipped in earlier towns, the town's own, and the swap. Goods are painted by `GOODS` in `src/art.ts`. Buying something small puts the menu straight back up; an upgrade shows its item card. The shopkeeper always says what a thing does, also when you're short: then the button says how much scrap you need.
- **What's new in a shop:** each of the town's own goods has a "New" tag until you tap it, and so does its tab while anything on it is new. `trip.looked` lists what you've tapped, in every town. `knows()` also counts what you own. Until you've tapped one of them, the shopkeeper's `fresh` line names them all instead of the usual hello (Forks has no such line: everything's new there). Moose tells you about fish heads on the docks' card (`FISH_HEADS` in `src/moose.ts`) until you know them, or Cumin is yours. Trips from before the tags get them once. Practice links: `?at=town&town=astoria&scrap=1` or `&town=aberdeen` for a shop with too little scrap, then Shop, or Docks for Moose's tip. `&looked`: nothing is new.
- **To add something to a shop:** its id in `Ware` (an upgrade goes in `Gear` and `GEAR` in `trip.ts` instead), its price in `WARES`, its town in `OWN`, its picture in `GOODS`, and its words in that town's file. An upgrade needs words in every later town too, since it's still sold there (unless a better one is), and `dark` says what it does and why it isn't out by day. Name it in the town's `fresh` line too. `check.ts` finds missing words. What an upgrade does on a raid goes in `kitOf()` (see "What you bring" in `raids.md`). The menu has two tabs, Gear for upgrades and Supplies for the rest. Each holds six on a small iPhone, which `check.ts` watches; more than that and it scrolls.
- The unmarked crate, in Aberdeen: `CRATES` is the mix that every ten of them hold, and `inCrate()` says what's in the next one. That hangs on the trip's seed and `trip.crates`, how many you've opened, so neither reloading nor waiting changes it. Its average has to stay under its price, or it's a way to make scrap. Practice links: `&crates=3` for having opened some.
- Fish heads are sold two at a time (`HEADS`), and you can own `MAX_HEADS`. `trip.heads` counts them, and `full` in their pitch is what's said when a pair won't fit. Practice link: `&heads=4`.
- The wreck, for free scavenging: `src/rules/scavenge.ts`. What's found hangs on the trip's seed and the time, so it can't be tried again for something better.
- **A shop you have to queue for**, as in Portland: `shop.queue` in the town's file has the words and the picture, and `src/queue.ts` plays it. Each tap goes on to the next bend, with a line from `waits`, and the last of those is at the front. Ducking under the rope puts you back at the start (`duck`). Nothing runs on a clock. Having done it is `queue` in `trip.tips` (`ONCE` in `src/rules/tips.ts`), kept when you reach the front, and after that the shop opens with one tap. Leaving halfway means starting over. It's the place for anything else that happens only once: it isn't a card, so `TIPS` doesn't have it, and a save from before the cards hasn't seen it. Practice links: `?at=town&town=portland`, then Shop, or `&queued` for having done it.
- **A garage with nobody in it**, as in Portland: `mechanic` is `{ nobody: { day, night } }`, the lines to say in turn, and `found` for once you've found a mechanic somewhere else. Nothing stands parked outside.
- `over` in the town's file paints over the street and its houses, but behind whoever is in it: Portland's string lights.
- Who lies about in the street, such as Astoria's sea lions: `loungers` in the town's file says who and where. `lying()` in `src/rules/street.ts` picks the places from the trip's seed and the time, so nothing is saved, and everyone has moved by the next half-day. Tapping one makes it bark (`bark()` in `Town.ts`), with a line from `barks` in the town's file, in turn. Their `tapSpot()`s have no name showing (`nameless`), and are small on a building so that the building can still be tapped. `Town.ts` sorts them and you by how far down the street your feet are. One with a `person` isn't a sea lion: it has a name, a height and lines of its own, said in turn when tapped. `turns()` counts for each name, so nobody repeats themselves when you tap others in between, and the sea lions share one count. Portland has somebody asleep by day and two traders by night, who sell nothing.
- Buying is `pickMenu()` in `src/pick-menu.ts`: pick a thing, hear about it, get it. The mechanic and the shop use it. With more than three things it goes two to a row. Choices with a `tab` go under tabs, always two to a row. The tabs lie over one another, so the menu is as tall as the longest and nothing moves when you switch.
- Anyone you talk to is a `Person` in `src/people.ts`: a name and a portrait. `talk()` puts them beside a bubble with their words. Words have to fit beside the portrait at 375 wide.
- Every new upgrade gets an item card: `itemCard()` in `src/item-card.ts`. The bike's pictures are `UPGRADES` in `src/art.ts`.
- The header and menu it shares with the camp are in `src/hud.ts`.
- The milestones: `src/rules/milestones.ts` works them out from the trip. Which ones a town has, and what the road takes, are in `TOWNS`. `openMilestones()` in `src/milestones.ts` lists them, with the button to pack only at the road itself. After anything in town that can finish one, call `progress()` in `Town.ts`: it updates the count and shows the card when the road opens. If the last one is finished elsewhere, as Moose is, the card shows when you next see the street. `trip.opened` is set when it closes, so it shows once, and what blocks the road stays until then.
- A road that someone has to clear, as Cumin does in Astoria and Wren in Portland: with `road.ready` in the town's file, no card comes up by itself. Whoever `road.clears` paints waits at the road with a "!", and tapping it plays the `scene` named there, then the card, then the map. `trip.opened` is set at the very end, so closing the game halfway means seeing it again.
- Those scenes extend `RoadOut` (`src/scenes/RoadOut.ts`), which has the lines before and after, the buttons and the way to the map. Each brings its words, its road (`paintRoad()`), who and what is on it (`cast()`, which with `sent` shows it as it is afterwards) and what happens (`act()`, which ends with `done()`). Astoria's is `Clear.ts`, on `paintRoadOut()` in `astoria-art.ts`. Portland's is `Heap.ts`, on `paintBridgeRoad()` in `portland-art.ts`. A new one also goes in the list in `src/main.ts`.
- Practice links: `?at=road&town=portland` (or `astoria`) is the street with everything done and someone waiting at the road, whatever the milestones say. In Portland the sidecar is on. It only works on a practice link (`atRoadOut` in `src/practice.ts`), so nothing in `milestones.ts` knows about it. `?at=town&town=astoria&cumin=3&fitted=seat&packed=1` gets there with the milestones really done.
- A raid's card has a tighter layout on phones shorter than 640 (`.sheet:has(.mates)` in `src/style.css`), so it fits 320x568 with everything you can bring along. What it takes and what you bring goes in its `notes`, which run on as one text there.
- Check a new town at 375x553 too: that's a small iPhone with Safari's bars showing. And its shop and mechanic at 320x568 and 360x568, with their longest lines and all four kinds of things in the purse: below 375 wide the portrait and the margins get smaller (the end of `src/style.css`), so they fit without scrolling.

## Messages
`readouts()` in `src/readouts.ts` puts everything you read during play at the top: the header, the strip that says what just happened, and the rain on a raid. **The bottom is only for what you touch**, since a thumb is often over it.
- `say()` lights the strip up: cream, or red with `danger` (bitten or spotted). `calm()` makes it dark again, which means old news. Call `calm()` at the start of anything the player does, before saying what came of it. There are no timers.
- The strip's height is fixed, so nothing below it ever moves or gets covered. Measure with `space()`.
- A line has to fit in three rows at 375 wide. One that doesn't (two at once, on a raid) gets smaller letters, which hold about 190 characters.
- Cards are for the few things worth stopping for: something new, a tutorial, a milestone.
- When Moose comes along, a raid opens with its hint, and what he says follows on the first quiet step (`hello` in `Raid.ts`).

## A new town
Most of a town is data, in two places, both in the order of the journey:
1. `TOWNS` in `src/rules/journey.ts`: where it is, its milestones, supplies, vehicle, raids, and whether its camp has a shore and a campfire.
2. A file in `src/towns/`, added to `LOOKS` in `index.ts`, whose `TownLook` type lists everything it needs: colors, the view, the street's buildings, the people and all their lines, the camp, Dad's everyday messages, and the ride there. Dad's call with the town's goals goes in `src/talks/dad.ts` (see "Dad's calls"). `forks.ts` and `aberdeen.ts` are the examples, and Aberdeen's drawing is in `aberdeen-art.ts` (Forks' buildings are in `src/town-art.ts`).

What isn't data yet: a new vehicle needs its jobs in `src/rules/bike.ts`, its count in the trip and a line in `src/milestones.ts`. A town also needs its road in `ROADS` in `src/map-art.ts`, and its scenery in `src/rides/`. A place on the street with no `raid` says its `shut` line. `rain: true` makes it rain there (`src/rain.ts`).

### A town that isn't finished
`closed: true` in `TOWNS` keeps everyone out: the map says it isn't open yet, and `canRide()` refuses. Only practice links get in: `ride()` with `early`, `&town=` in `src/save.ts`, and the camp's road sign (`practising` in `Camp.ts`). At first it needs just a `CampLook`, cast in `LOOKS`: the way there and its camp. Its street needs a full `TownLook`, and a building without a raid yet says its `shut` line. Closed towns come last. A backup code from a practice link in one is read as being back in the last open town, with its road done (`readTrip()`). **To open one:** give it a raid (in `TOWNS`, and as `raid` on a building in its file), then take `closed` away. Saves waiting in the town before need nothing.

No town is closed now.

Before even that, the next stop can be only a name and a place on the map: `AHEAD` in `src/rules/journey.ts`, now Bend. The map shows it as not open yet, and nobody can be there, not even with a practice link, so it needs no camp, street or goals. Once it has a camp, move it from `AHEAD` into `TOWNS`. `endOfTheRoad()` is true in the last open town, and the list of milestones says so there.

### A town that can't be finished yet
**None now.** Portland was, until Wren worked on the car. To open a town before its last milestone exists, put that goal in `LATER` in `src/rules/milestones.ts`: it always counts as not done, so the road never opens, whatever else is packed or fitted. `canFinish()` is false there, and the list of milestones says that this is as far as it goes for now. Whoever builds it counts it in `milestones()` and takes it out of `LATER`. `PARTS` in `scripts/economy.ts` has the parts each town asks for.

Portland's names and hints in `src/milestones.ts` keep the mechanic a surprise until you've met her, and so must every line on its street.

## Wren at camp
She moves in once `trip.wren` is `RIDDEN` (3), and is the mechanic from then on. Winning her over is in `raids.md`.
- **Rules:** `fitterIn()` in `src/rules/bike.ts` says whether somebody can add things now: a garage by day, or, in a town with the milestone `mechanic`, Wren, day and night. `fit()` does it. The milestone `sidecar` is `sidecar` in `trip.fitted`, so nothing was added to the save.
- **Where she stands:** `benchAt()` in `src/rules/wren.ts`, within 3 steps of the car nearly always, never cutting anything off. It isn't saved.
- **Words, menu and cards:** `AT_CAMP` and `openWren()` in `src/wren.ts`. The hello takes turns by the day and by how often you've asked. An offer has to fit with `SHORT` after it, on a 320 wide phone. `wantsYou()` is when she has the "!". Without a `grade` she asks for it first.
- **Art:** `paintWrenAtCamp()`, `paintToolbox()` and `paintSidecar()` in `src/wren-art.ts`. `paintCar()` draws the sidecar first, from `trip.fitted`, since it's on the far side: only what's above the roof shows. **The back stays free**, for Cumin's bed and Bend's trailer. Its `riding` puts Wren on it, for when the car is on the road. It's taller than the car: allow about 95 above the ground, or 120 with her on it, in units of a 50 tile.
- **Cumin's helmet** is `helmet` in `trip.fitted` too, though it isn't on the car. Ask `helmetOn(trip)`, and pass it to `cuminHead()`, `paintCumin()` or `paintCuminSide()` anywhere he's drawn.
- **On the road out:** the car waits there with her on it (`road.clears`), and in `Heap.ts` she gets down from it and back up. The map draws her riding too, and so does Portland's postcard, which always has the sidecar, and the helmet if he has it now.
- Practice links: `?at=camp&town=portland&wren=3&grade=A&parts=8` (`A-`, `see`, or no grade, and then she asks), `&call=wren` for Dad's call, `&fitted=sidecar,helmet` for having them.

## Travelling
- `ride()` in `src/rules/travel.ts` takes you to the next town, from its map. It takes half a day, and everything comes along except parts, which turn into scrap: they don't fit the next vehicle. With the roof rack, `partsKept()` of them stay parts. The map says which. The rack is Astoria's, or Wren's if you skipped it there. A practice link shows it at work: `?at=map&town=aberdeen&fitted=rack&parts=5`.
- While a town has no `raids`, `canRideBack()` lets you return to the one before, so nobody is stuck without parts. **Giving Aberdeen raids ends that by itself.** Someone back in Forks by then can still ride forward.
- `src/scenes/Ride.ts` is the scene on the way, the first time only. What goes by is a `Way` in `src/rides/`, one for each town, and a line's `cue` changes it: rain, sun, the long bridge, the city, or the tall hedges. The trip is saved as arrived before it starts, so closing the game only skips it.

## Postcards
One for each town you've ridden on from, with your days and raids there and a line from Moose.
- Rules: `src/rules/postcards.ts`. `trip.stops` holds, for each town before the furthest, the half-day and the raids so far when you rode on. `ride()` adds one, and `postcard()` works out a town's own numbers from its stop and the one before.
- Trips from before the postcards have `null` there. Those cards leave the numbers out, and so does the next town's, since nobody knows when that trip got there. `readStops()` also turns anything that can't be right into `null`, so a card never shows a made-up number.
- `dealPostcard()` in `src/postcards.ts` shows a new one, from the map, before the trip is saved as moved on: closing the game there leaves you in the old town. `openPostcards()` goes through them all, from the tent. Out of food, the tent only opens for the cards.
- `paintPegged()` hangs them on the tent, up to five. They're part of the tent's picture, so no camp's layout changes.
- **A new town** needs its line in `POSTCARDS` (`src/talks/postcards.ts`), by its name, before you can ride on from it: `check.ts` says so. The types then ask for its picture in `SCENES` and its stamp's color in `INKS` (`src/postcard-art.ts`). Paint it by day, with you, whoever is with you by then and the vehicle.
- Practice links: `?at=camp&town=portland&cards` has three, with example numbers, and without `&cards` they're as in an older trip. `&cards=portland` there adds Portland's own, as if you'd just ridden on, and works for any town by its name (`hangPostcard()` in `src/practice.ts`). `?at=map&town=aberdeen&cards`, then Astoria and “Ride to Astoria”, gets you Aberdeen's.

## The intro
`src/scenes/Intro.ts` plays between "Hit the road" and finding where to camp, and only then: "Continue" never leads there. The trip is saved before it starts, so closing the game only skips it, and nothing about it is in the save.
- The words: `src/talks/intro.ts`. The shots, in the same order: `SHOTS` in `src/intro.ts`. What only they need drawn: `src/intro-art.ts`.
- A shot replays until you tap or press Next, and Skip leaves for the camp. `again` is when it starts over, with a blink if it has `fade`. A shot without `again` has to keep going by itself.
- Each shot paints its own textures, and the next cut throws them away along with everything that moves. A replay uses the ones already painted, by the order they're asked for, so a shot can't ask for different ones each time. So a shot has to stand on its own, and can't count on the one before having finished. A new screen size starts the current shot again.
- `top` and `foot` in a shot come from the page parts, as on the ride. Check a new one at 375x553 and 375x812.
- `?at=intro` plays it as a new trip, always in Forks, with `&name=` and any part of a look. It goes on into finding camp, with every card, as `&settle` does.
- To check a certain moment in the preview pane, take over `requestAnimationFrame`, `performance.now` and `Date.now` together: tweens go by `Date.now`.

## Finding where to camp
`src/settle.ts` plays it on the camp's board, after the ride or the intro (`settle: true` when starting the camp). The trip already has you there, so closing the game only skips it. `Camp.ts` hands it the pictures of each thing, and it hides them and brings them in. When it ends, you stand where you walked to. A town only needs its `settle` lines. While the bike can't stand up yet (`carries`), you walk in with it on your back, as at the end of the intro. With `hidden` and `found` you find the car there, as in Aberdeen. With `look` and `seen` you drive in, walk to the top and look at what's there up close, with `shouts` over it, as in Astoria, or `petals` coming down, as in Portland. Moose walks in behind you, and Cumin behind him, once they're yours. `&settle` on a practice link shows it.

A town whose `vehicle` isn't the bike has that car in its camp: `parkCar()` in `src/rules/camp.ts` puts it on two tiles by the tent, after everything else is laid out. How it looks and what's said about it is `camp.car` in the town's file.

`camp.view` paints what you look out over from the top of the board, up behind the header. The board then moves down to make room. It goes over the dark at night, so it ends above the first row's trees.

`camp.beyond` paints what's all around the board, over the whole screen: in Portland more hedge, so there's no way to see out. `trees` is how many different trees a camp has, and `thing` gets which one as `kind`. Portland's trees are pieces of hedge that join up, and their feet are painted on the floor, where nothing stands before them. What Cumin says at a camp of its own is `camp.cumin`, as `camp.moose` is for Moose.

## The campfire
Only to look at, by the tent where `fire` is true in `TOWNS`: lit at night, and cold stones by day. Aberdeen has none, since it always rains.
- `withFire()` in `src/rules/camp.ts` gives it a tile, the same by day and by night, so nobody walks through it, and Moose and Cumin find seats around it. It prefers a corner of the tent, in front. Nothing about it is saved: `readTrip()` puts whoever stands there back at the start.
- `src/campfire.ts` draws it. `paintFirePit()` is the stones, and `lightFire()` the flames, the embers and the glow, which go over the dark but under a `view`. They hold still for whoever asked their phone for less motion.
- When you've just got to a town, it's lit once the tent is up (`setUp` in `src/settle.ts`), and the `fire` loop starts then too.
- `?at=camp&time=night` and `?at=camp` show both, also with `&town=astoria`.

## Dad's calls
- Rules: `src/rules/calls.ts`. Words: `src/talks/dad.ts`. Playing one: `playCall()` in `src/radio.ts`. What he says when there's no call is `radio` in each town's file.
- `moose`, `dog` and `wren` are due once Moose, Cumin or Wren has joined, wherever you are. `dog` and `wren` hold back only the road out (`townWaits()`), so a trip that had Cumin before that call existed just gets it.
- `trip.calls` holds each call that's been heard (2), or that holds nothing back (1). **One that isn't there holds things back once it's due.** A save from before the calls gets a 1 for the town it's in, so nobody is locked out, before or after listening.
- `signWaits()`, `townWaits()` and `holds(t, 'moose')` say what waits. `knowsGoals()` is whether the milestones are shown.
- `trip.tuned` is the half-day you last listened, plus one. `onRadio()` turns that and the calls into what the radio shows. While a call waits, Camp on the town's street has the "!" too (`callFromCamp()` in `Town.ts`).
- **A new town** needs its call in `GOALS`, in the order of `TOWNS`. The rest follows: the "!", the sign that waits, and the list of milestones after it. `check.ts` tests that it's there and fits.
- Dad can't hear you before Astoria, so no line of his may answer you. From Astoria on he always can: a line in a call can have `replies`, three of them, each with what comes `back`, and Moose can say one too (`{ moose: … }`). He only knows what two dots on a map can tell him, and what others say on the radio.
- Practice links count every call as heard, except `&call=hello`, `&call=goals` (`&town=aberdeen` for that one's) `&call=moose`, `&call=dog` (with `&town=astoria`) and `&call=wren` (with `&town=portland`). `&town=portland` counts Cumin as yours and his bed as fitted. `&settle` and `?at=ride` lead to the town's call, as in the real game.

## Tutorial cards
- When: `src/rules/tips.ts`. Words and pictures: `src/tips.ts`. `trip.tips` lists those you've seen, and a save without it has seen them all, so nobody partway through gets beginners' cards.
- `camp` shows once the scene of finding it ends, `raid` before your first move, `spotted` the first time one sees you, and `town`, about the places there, once Dad's call has opened Forks' street. Each scene asks `wantsTip()` at its moment and calls `showTip()`, which never puts one on top of another panel: it waits for the next chance.
- **Every resource gets explained the first time you're at camp with some you've found**, never before: `newLoot()`, and `showLoot()` puts all that's new on one card. A new resource needs its id in `TIPS`, a rule in `wantsTip()` and its line in `LOOT` (`src/tips.ts`). Food counts from the first you find (`trip.foundFood`), since you set out with some.
- Don't repeat what a call's card says. A new card needs its id in `TIPS`: trips already under way will get it, unless `readTips()` says otherwise.
- Practice links count them all as seen, except `&tip=camp` (or `raid`, `spotted`, `town`, `food`, `scrap`, `parts`, or several with commas). `&settle` in Forks plays the whole start with every card. `?at=raid&seed=2&tip=spotted&did=N`, then up, gets you spotted.

## The map
- `src/scenes/Map.ts`, painted by `src/map-art.ts`. The open road leads there. It isn't a `place` in the save: closing the game on the map brings you back in town.
- Towns are in `src/rules/journey.ts` by their real latitude and longitude, and the coasts and roads are drawn from the same, so a new town lands where it belongs. The close-up shows the town you're in and the next one: `projection()` decides that. The road past the next one fades out (`FADES`). Once the next one is inland, as Portland is, it moves east, and it zooms out if the two are far apart north to south, as Portland and Bend are. The land is drawn down to 42° north and out to 118.5° west: past the Cascades it's sagebrush.

## Input
`src/swipe.ts`: a swipe is a step, and holding it keeps walking. Bumping into something lets go of it, so you never use a thing twice by accident. In camp, a tap on the tent, the radio, the road sign, Moose, Cumin or his ball uses it from anywhere.

Nothing on the page can be selected except in fields (`src/style.css`). Handle keys with `addEventListener`: an `onkeydown` that returns false cancels the key, which once made the name field refuse every letter.

**The phone's keyboard** can shrink `innerHeight`, and pushes the page up to show the field, where it may stay if the field is taken away. So lay scenes out by `screenSize()` or `space()`, never `innerHeight`. `show()` and closing a panel end the typing first, and `watchKeyboard()` puts the page back once the keyboard is gone (all in `src/ui.ts`). To test it on a computer, focus the field, make `innerHeight` return 476, give the page extra height, and scroll it down.

## Testing in the preview pane
A hidden pane runs at 2 to 12 frames a second, so wait a few seconds between scripted steps. Port 5174 may be another session's copy of the game: if so, run your own on another port. If steps still get lost, run `window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16)` in the page, then take a screenshot to set it going.
