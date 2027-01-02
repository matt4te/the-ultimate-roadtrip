# Raids

Rules: `src/rules/raid.ts`, the same for every site. Sites: `src/rules/sites.ts`. Screen: `src/scenes/Raid.ts`. Bots: `scripts/bot.ts`.

## How a raid is saved
Only its seed, its conditions, and the list of what you did (`RaidLog` in `src/rules/trip.ts`). Loading plays it again from the start. So:
- **Any change to the rules or the layouts must raise `RAID_RULES`.** A raid under way from older rules is then called off and its food given back.
- `site` says which place it is. Without one it's the gas station, as in older saves.
- Nothing in the rules may be random except through `dice()`.
- Every act is saved before it's shown, and so is the end of a raid, so closing the game undoes nothing.

## What you bring
Every raid starts with 3 free bottles, a fresh 10-hit bat and a bag for 5. `kit` in the raid's setup adds to that: `bottles` (bought ones, `trip.bottles`), `hits` and `room` (upgrades, `trip.gear`), `hearts` (1 if you've slept since your last raid, `trip.rested`), `light` (steps farther you see at night, 1 with the better flashlight and 2 with the lighthouse lamp, plus 1 with fresh batteries: `lit()`), `coat` (a heart from the storm coat, on top of `hearts`, and shown in yellow), `rod` (casts of the fishing rod) and `heads` (fish heads). The last four are left out when you don't have them, so adding one doesn't raise `RAID_RULES`. The most hearts you can have is `r.hearts`, not `HEARTS`. `kitOf()` in `trip.ts` works it out as you set out, and it's saved with the raid. From Bend on it only has what you packed: see "Packing" in `foundations.md`. No `kit` means nothing extra, so bots and older raids needn't give one.
- The bag's size in slots is `r.room`, not `BAG`.
- `r.bag` is a flat list, in the order you found things. `stacks()` works out the slots from it, with `STACK` of each kind in one, and `fits()` says whether one more would go in. Never compare `r.bag.length` with `r.room`. `d2` drops one thing from the third slot, and what's left closes up, so the slot that empties may be another.
- The free bottles go first. Bought ones you didn't throw come home with you, won or lost. Found ones stay behind.
- **The fishing rod**: rules in `src/rules/rod.ts`. The act `r75` casts at tile 75, `CASTS` times a raid (`r.casts`). It takes the first thing from anywhere you could search, 2 or 3 steps off (`REACH`), or from the boat adrift, with nothing tall in between. It's silent, takes a turn, and goes over water, zombies and sea lions. With nothing there, or no room in the bag, it costs neither a turn nor a cast. Not into sealed crates or cells. Out of a vending machine it takes the whole pair, from 1 to 3 steps off, for one cast and no heart, even on your last one (`pulled`). It needs room for both. **Changing its rules now raises `RAID_RULES`.**
- **Fish heads**: `r.heads`. What you don't toss comes home, won or lost, like bought bottles.
- **Wren's gadgets** (`src/rules/gadgets.ts`): `alarm`, `marbles` and `soup` in the kit, and what's left in `r.gadgets`. The acts are `ga`, `gm` and `gs`. Each is used where you stand and takes a turn. Not in a hiding place, nor on a tile that already has one, and no soup at full hearts: that costs nothing. Unused ones come home, won or lost. **Changing their rules raises `RAID_RULES`.**
  - The alarm clock rings on the third turn after, for `RINGS` (6) turns, `HEAR_ALARM` (9) steps far. It works like a bottle: they hurry, hardly look around, and even one that's after you goes, unless it's right beside you. A downpour drowns it out, and Moose doesn't get up for it.
  - Marbles put the next zombie on that tile flat for `FLAT` turns, however it got there, and it forgets what it was up to. So anything that moves a zombie has to go through `treads()` or call `slip()`, and mustn't count on `z.goal` afterwards. You can walk over them.
  - On screen they're behind one button at the end of the bag, the pouch. It swaps the buttons below for the gadgets and Back, so there's never a third row. With more than four kinds, which only happens before the belt, they take the bag's row as well.
- **The gadgets you point** (`isAimed()`, the same file): the bottle rocket, the toy car and the bear bell. The toy car's id is `toy`, since `&car=` is the hatchback's jobs. Tapping one in the pouch starts aiming, `point()` in `Raid.ts` shows what it would do and rings the zombies you can see who'd come, and only the button uses it up. `wouldCome()` and `wouldFollow()` are the same rules the turn uses, so the rings never lie.
  - The rocket (`b75`, to tile 75): any floor tile, over walls and in the dark (`canLaunch()`). One noise, `HEAR_BANG` (12) steps far. Moose bolts at it.
  - The toy car (`vN`): drives one tile a turn along `toyWay()`, until something's in the way, and needs 2 tiles at least. It makes a noise every turn, `HEAR_TOY` (6) steps far, then buzzes for `BUZZ` (3) turns where it stopped.
  - The bear bell (`jN`): on a zombie right beside you who's awake and not after you (`clipOn()`; with nobody there `cantUse()` says `'nobody'`). It rings every turn for `JINGLES` (12) turns, `HEAR_JINGLE` (6) steps far, and is heard by everybody but him. He keeps to his rounds, and one who never walked starts to. If he notices you, they all come along behind him. Then it falls off.
  - All three work like a bottle, so even one that's after you goes, unless it's right beside you. A downpour drowns them out. Moose doesn't get up for the car or the bell. `lureTurn()` runs them: bells first, then cars.
  - They came without raising `RAID_RULES`: a raid without them plays exactly as before. Changing them from here on raises it.
  - `paintToyCar()` and `paintRocket()` in `src/bench-art.ts` draw them anywhere, also outside a raid.
  - Practice links: `&rocket=2`, `&toy=2` and `&bell=2`, or `&pack=bat,rocket,toy,bell`. With those and `?at=raid&site=video&tier=1&with=moose`: `&seed=46&did=WNNN` has a zombie to the north to clip the bell on, `&seed=3&did=E` a long way north for the car, and `&time=night&seed=65&did=WEENNWNNNE` is the bell by night.
- **String and its gadgets** (`gadgets.ts`, in Burns and after). They came without raising `RAID_RULES`: a raid without them plays exactly as before. Changing them from here on raises it.
  - A piece of string is a find on top of a shelf, placed by a die of its own. It takes no room (`r.gotString`), and is only yours if you make it out.
  - The cans (`gc`, one lot out at a time): `gr` rattles them from anywhere, `RATTLES` (3) times, a turn each, `HEAR_RATTLE` (7) steps far. Tap them, or the pouch: it shows who'd come first.
  - The bottle on a string (`y75`, to tile 75, id `yoyo`) goes where any bottle would (`throwable()`), `THROWS` (3) times for one gadget. `r.yoyo` is what's left of the one you've started.
  - The fire can (`gl`) only by night. It lights up `FIRE_LIGHT` (3.6) steps, as far as nothing tall is in the way. At a site with `desert`, whoever is up with nowhere to lie, within `FIRE_CALLS` (6) steps, comes and dozes around it, like at the farm's warm boxes (`gather()` in `farm.ts`). Dancers stay in their line.
  - The drawstring: `tied` in the kit, used up by the first bite that would have cost you something.
  - Practice links, all with `?at=raid&town=burns&site=farm&look=4`: `&seed=7&string=0&did=NN`, then up, finds string. `&seed=5&cans=2&yoyo=2&pack=bat,cans,yoyo&did=EEENgcWW` has the cans down. `&time=night&seed=6&tier=2&fire=2&pack=bat,fire&did=NNglWWW` has two on their way to the fire.
- **The foil blanket** (`foil.ts`, from Burns' shop). `foil` in the kit is how many times it can be spread: 1, or `LEASHED` (2). It came without raising `RAID_RULES` too, and changing it from here on raises it.
  - `gb` spreads it where you stand (`cantSpread()`). The first zombie to step on it falls asleep, like any sleeper: a noise nearby wakes him. `foil.by` is who it was, and it doesn't work twice from one place. One that's after you runs over it (`trampled`), and then it still works.
  - At a site with `desert`, the nearest calm one within `FIRE_CALLS` (6) steps comes by himself, one at a time, even out of his own shade or warm spot (`foilTurn()`). Only one with a clear way comes: sleepers don't make room. `foil.from` is the place he left, so he can have it back if you pull the blanket away first. Dancers, belled ones and ones on their backs don't come. Anywhere else you break a bottle right on it.
  - `gp` pulls it back from anywhere, only with the leash and a spread left (`canPull()`). Whoever lay on it sleeps on, which is Matt's pick.
  - Anything that moves a zombie goes through `treads()`, which calls `lieDown()`.
- **The sample tile** (`l75`, at the zombie on tile 75, id `flash`, aimed like the rocket): one you can see within `FLASH_RANGE` (6) steps with nothing tall between, awake, and not from a hiding place (`canFlash()`). It sees nothing for `BLIND` (3) turns more (`z.blind`), with the number over its head, and one that was after you loses you. No sound. At night you need a light of your own, or `cantUse()` says `'dark'`.
  - Practice links, with `?at=raid&town=burns&look=4`: `&site=farm&seed=9&better=foil&pack=foil,flash&did=N`, then spread it and step right twice: one comes over. `&site=dance&seed=3&gear=foil&flash=2&pack=foil,flash&did=N` has a dancer in reach of the tile.
- **Her upgrades**: `quiet` in the kit (no hit with the bat makes a noise, but a shove still does) and one more in `rod`.
- **The trekking poles**: `poles` in the kit, instead of the bat, so `r.bat` is 0. Their numbers are `POLES` in `raid.ts`. Walking into a zombie shoves it `back` (2) steps, without a sound, and leaves it flat for `flat` (4) turns, with its goal forgotten (`flatten()`, and the event is `tipped`). It stops early at a wall, at an armed trap or at marbles. Like any shove it works once per zombie in 8 turns (`braced`). After that there's only the `shoved` event, and it stays put. **Changing their rules now raises `RAID_RULES`.**
- **No light**: `dark` in the kit means it stayed home, and `lit()` reaches just the tiles beside you, corners too. By day it changes nothing.
- **Batteries** (`trip.batteries`, up to `MAX_SETS`): on a night raid one set goes in by itself, whatever light you have, also the one you start with, but only if it's packed. `setOut()` takes it from the trip, adds it to the kit's `light` and marks the raid with `batteries`, so a raid that's called off gives it back. It's gone however the raid ends. A day raid takes none. Nothing in `raid.ts` knows about them.
- Practice links: `&batteries=2`. `&bottles=2&heads=4&gear=bat,bag,light,coat,rod,lamp`. `&did=NNE.` starts a raid with those steps taken, so it needs a `&seed`, and only holds for the current rules. `&pack=poles,coat,soup` is what you packed. `?at=raid&site=video&seed=120&tier=1&pack=poles,coat,soup&did=ENNN`, then up: a shove with the poles. `?at=raid&site=video&time=night&seed=87&tier=1&pack=bat,coat&did=WNN`: a night without a light. In `&did=`, `ga`, `gm` and `gs` are Wren's gadgets, `b75` is a rocket to tile 75, `vN` the toy car going north, `jN` the bell on the zombie to the north, `f81` is food tossed to tile 81, `t81` a bottle, `r81` the rod, and `pS` pulls a shelf down.

## Learning a new item by using it
Rules: `src/rules/lessons.ts`. Words and pictures: `src/lessons.ts`. The first raid after you unlock an item has a cupboard in a wall, with somebody in front whom only that item moves. Bend has five: the alarm clock, the foam bottle, the bear bell, the bottle rocket and the toy car. Burns has five: the fire can, the cans, the bottle on a string, the foil blanket and the sample tile.
- `setOut()` picks it with `lessonFor()` and saves it with the raid (`lesson`), one for each raid at most. The newest goes first: `trip.unlocked` has them in the order they came, as of your last raid, and `ready()` says when each does. What a shop sells counts only once you've bought it. `teaches()` is for an item that can't be taught somewhere: it waits, and another goes first. The foam waits at the brewery, where the taps would do it too, and the fire can waits for a night.
- `trip.learned` lists those you've got past, and `comeBack()` adds to it even if the raid was lost. If you wasted the item, the next raid has another go. Both lists are missing from older saves, where they're empty.
- `addLesson()` comes last in `newRaid()` and has a die of its own. It only swaps one wall (`#`) for a `z` tile you can walk up to, so nobody's view or way changes, and a raid without a lesson plays exactly as before. That's why it came without raising `RAID_RULES`. Changing a lesson's rules from here on raises it.
- The item is on loan: it's in `r.gadgets` but not in `kit`, so it takes no loop and isn't kept. On screen `brought()` counts it, not `kit`.
- `calls()` has what each one waits for, and from how many steps (`inEarshot()`): a noise, a fire can being lit or the blanket being spread. The doorman has to hear the bottle on a string three times (`knocks`). `lessonTurn()` looks for that noise among the turn's events, so it comes after `lureTurn()`. He waits until the tile in front is free, and then he's a zombie like any other (`late`), on his way to the noise. The cupboard becomes an `i` tile, which you search like a shelf: 2 food or 2 scrap.
- Two never leave (`STAYS_PUT`): stand right in front of them and walk into the cupboard (`canReachPast()`). The guard has to be in foam. The one dressed up for his picture sees spots for `BLIND` turns after a flash (`dazed`), and the sample tile can be aimed at him like at a zombie (`poses()`).
- The foil blanket is your own, as gear isn't used up. On its lesson's raid you have it without a loop, for one spread if you didn't pack it.
- Never on a dance floor, and not beside the vending machine if there's any other wall.
- While you aim the rocket, the toy car, the bell or the rattle, he gets a ring if he'd hear it, and the strip says so.
- The bots use the item for the cupboard and for nothing else. They get past him in most raids, least often with the bell and the sample tile. In `npm run economy` Bend takes as long as without lessons, and Burns about a raid longer. `LESSONS=none` leaves them out, and `FROM=40` starts at the 41st trip, to split a long run.
- The tests for each site's lessons run in that site's own process (`lessonsAt()` in `scripts/check.ts`).
- Practice links: `&learn=alarm`, `foam`, `bell`, `rocket`, `toy`, `fire` (with `&time=night`), `cans`, `yoyo`, `foil` or `flash` with any raid from Bend on. With several (`&learn=alarm,toy`), the last goes first. Without `&learn=`, practice raids have no lesson. `?at=raid&site=brewery&seed=38&learn=alarm&did=ENNNWN`, then the pouch: a good spot for the clock.

## Favors: something somebody in town asked for
Rules: `src/rules/favors.ts`. Words and pictures: `src/favors.ts`. Two people in Portland's street want one thing each: a mitten from the bookstore and a dynamo from the workshop.
- `trip.favors` has how far each is: nothing before your first raid in their town, then `open` (they'd like to ask), `asked`, `got` and `done`. `comeBack()` opens them after any raid there, lost ones too (`openFavors()`). In saves from before favors, winning a raid in that town counts as having been on one (`readFavors()`).
- `setOut()` puts the one that's `asked` at that site in the raid (`favor`). `addFavor()` lays it on top on one of the shelves (`s`) in the upper part of the plan, with a die of its own, so nothing else changes, a raid without one plays exactly as before, and a lesson's cupboard is never in its way. That's why it came without raising `RAID_RULES`.
- It takes a turn to pick up and no slot (`gotFavor`), and only counts if you make it out. Otherwise it's there on the next raid at that site. Going home with nothing else isn't a win: that's for the tiers and for the bookstore's book.
- On screen `showFavor()` has it stick out of its shelf. The dynamo's light (`lamp`) blinks above the dark, and a tap on either says what it is.
- In the street, a `Lounger` with a `favor` asks it (`favor()` in `Town.ts`), with a mark while `favorWaits()`. Portland's `about()` keeps the two up by day until it's done, and then swaps in the sock line and the record bike. `tunes` lets notes float up, and `wide` is for a picture wider than 64.
- **Another town's favor:** a line in `FAVORS`, its words in `FAVOR_WORDS`, its asker in the town's file, and what changes there once it's `done`. Its site needs shelves (`s`).
- **Leaving one unfinished:** there's no riding back, so Moose says so on the map, in the panel with “Ride to Bend” (`offer()` in `src/scenes/Map.ts`). `favorWarning()` picks the line from those `asked` or `got` in the town you're in, and the words are `WARNINGS` in `src/favors.ts`. Either button counts as an answer and puts `favors` in `trip.tips`, so he says it once per trip. Closing the game with the panel up doesn't. Practice link: `?at=map&town=portland&mitten=asked&dynamo=got`, then tap Bend. If another town gets favors, it needs an id of its own there, and its own lines.
- The bots pick it up like any loot. In `npm run economy 40 portland` the town takes 8 raids with or without them. `FAVORS=none` leaves them out. The tests for each site run in that site's own process (`favorsAt()` in `scripts/check.ts`).
- Practice links: `&mitten=open`, `asked`, `got` or `done`, and the same for `&dynamo`. `?at=town&town=portland&mitten=open&dynamo=got`, or `?at=raid&site=bookstore&seed=5&mitten=asked`. Almost home with the dynamo: `?at=raid&site=workshop&seed=2&dynamo=asked&with=moose&did=WNNNNWWNNNNSEEN.NENWNEESEEESWSSESWSWWWWEEESSSNNEENWNNNNWWNNEESSSWWSSSESSSS`, then swipe down and leave. Without these options nobody asks, until you come back from a raid.

## A turn
1. You act. A step, a wait, a throw, a hit, or finding something takes a turn. Dropping things, bumping into walls, and searching something empty don't.
2. Any zombie whose view you're now in spots you. The red tiles are exactly these views, so what's shown is what counts.
3. The zombies move, except those that just spotted you. They move every other turn, those hurrying to a bottle every turn, and at night those after something two turns in three. So you can always outrun a chaser.
4. Every so often another arrives (every 50 turns, 40 at night, up to `tier` + `late` of them). Then they look again.

**The warning.** `WARNING` (5) turns before one arrives, `arrivals()` has `summon()` settle where, at least 5 steps from you, and puts it in `r.coming`. Where that isn't possible, as in the middle of the narrow roads at the bookstore and the workshop, it comes in as far from you as it can. The screen counts down on that tile, in the dark too, and on the last turn shows in red what it will see as it comes in (`comer()`). With you on that tile or right beside it, it waits until you've moved off (`lurks`), and it waits for anyone standing there. Matt chose this on 2026-12-30, and it's the same on every raid. Practice links: `&at=raid&seed=3&wins=3&did=` and 44 dots, then wait. By night, 34 dots. With `npm run sim 60` before and after, nobody gets home more or less often at any site.

## Zombies
- `calm`: paces or stands and turns. Sees a cone ahead: 4 tiles by day, 2 at night. Blind to the side and behind.
- `curious`: walks to a noise, looks around, then calms down.
- `lured`: curious because of a bottle, which carries 9 tiles. Sees only 1 tile ahead until it calms down. Works on chasers too, unless they're next to you. One shut in the stock room doesn't react.
- `chase`: sees all around, 1 tile farther. Bites when it moves while next to you, then is stunned for 3 turns. Loses you after 3 of its moves without seeing you, and goes to `search`.
- `knows`: it was right next to you when you got into a hiding place, so hiding doesn't help. Every other chaser loses you and wanders off.
- `braced`: a shove with a broken bat won't move it again for 8 turns. Without this you could hold off a crowd for ever.

- `asleep`: sees nothing and stays put. Any noise within 3 tiles (`HEAR_ASLEEP`) wakes it for good, however loud, and it's stunned long enough for you to get a move. One hit kills it.
- The manager has `rounds`: he walks from one spot to the next. Killing him gives you the key.

## Hearts, bites and hard hats
Agreed with Matt on 2026-12-30, after he found raids too easy and hearts worth nothing.
- **The vending machine** (`J`): one at every site, in place of a wall in the top 8 rows that you can walk up to from below. So it changes nothing about sight, ways round or choke points. `behindGlass()` is what's in it: always a pair, food or scrap. Walking into it takes a heart and gives you both (`reached`). It costs nothing and does nothing on your last heart (`glass`), or without room for both (`full`). The screen asks first, in `reachIn()`. With a cast left it offers the rod there too, before your arm, and also on your last heart. When you aim the rod, the machine gets a frame instead of a dot, so what's in it still shows.
- **Bites** knock the last slot out of your bag, whole (`knock()`), onto `r.drops`. It lands 2 steps off if it can, always somewhere you can walk to, and never on a hiding place, cans, a gold tile, a sea lion's spot, Moose or Cumin, nor on the road while Cumin has to be brought there. Stepping there picks up what fits (`pickUp()`). It shows in the dark, too.
- **Hard hats** (`z.hat`): one awake zombie at every site with `tough` in `SITES`, which is all of them from Aberdeen on. The hat takes one point off the first hit: from behind, that's two hits instead of one, and three instead of two once it's after you. The same goes for one Cumin knocked flat.
- Practice links: `?at=raid&seed=135&did=NNNN`, then up: the machine. `?at=raid&site=cannery&seed=8&did=WWN.W`, then up: a bite, and your scrap on the ground. `?at=raid&site=museum&time=night&seed=43&did=WNNWWN`, then up: the same in the dark. `?at=raid&site=docks&seed=112&did=NWWNW`, then up: a hard hat.

## Sites
`SITES` holds each site's plans and what sets it apart: how much is indoors, where and how many late arrivals come, and how far a clean hit echoes. Its loot and zombies are in `build()`, in `raid.ts`. To add a site: an entry in `SITES`, its loot and zombies, its title and hint in `src/scenes/Raid.ts`, and its panel in `Town.ts`. `trip.wins` counts wins at the gas station, and `trip.won` those everywhere else.

**The grocery** has cans (`x`), locked doors (`K`) and checkouts (`R`). `quietWay()` makes sure everything can be reached without stepping on a can or passing through a sleeper. Practice links: `&at=raid&site=grocery`, with `&wins=3` for a harder one.

**The cannery**, in Aberdeen, has sealed crates (`B`) and belts (`V`, low). Prying a crate takes 2 turns (`PRY`), each heard 6 tiles off, and makes it an ordinary crate (`b`); `r.loose` holds those half open. Parts are only in the crates: 1 by day, 2 by night, more if you're lucky. Practice links: `&at=raid&site=cannery`, `&time=night`, `&wins=3`, and `&seed=0&bring=0`, where the middle crate can be reached just as the rain starts.

**The sawmill**, in Aberdeen, has a lever (`L`), the big saw (`S`, low) and logs (`W`). The lever runs the saw for `SAW_TURNS`, `SAW_LOADS` times a raid. `act()` makes its noise again every turn it runs, heard everywhere, so they stay with it; `drowned` in a downpour. They give up about 6 turns after it stops, or later if they were still on the way. The key to the office doors (`K`) is on a shelf, not on a manager. `setup.crank` puts the drawbridge's crank in one of the office's crates, and `setOut()` only asks for it until `trip.crank`. `r.gotCrank` isn't in the bag, and only counts if you make it out. Up to 3 more log piles land in the yard at random: without them too many raids came out alike. Practice links: `&at=raid&site=sawmill`, `&time=night`, `&wins=3`, and `&crank` for one where you already have it.

**The docks**, in Astoria, have sea lions: rules in `src/rules/lions.ts`. Planks (`,`) over water (`~`), sheds, moored boats (`M`, low) and crab pots (`N`) to search, and one boat adrift (`A`) that only Moose or the fishing rod can get to. No parts: in Astoria those are in the film museum.
- **Barking.** By day one barks when you or a zombie comes within 2 steps (`BARK_NEAR`), heard 8 steps off, once per arrival and not twice in 3 turns. `touchy()` is where it would bark at you, shown in gold. By night only when you walk into one. Nobody gets past them, zombies included.
- **Food.** The act `f61` tosses one food from your bag onto that tile. `comers()` says who'd come: by day the nearest 2 within 6 steps along the planks, by night 1 within 3, at half the speed. `canToss()` only allows tiles where someone would, so none is wasted. They eat for 8 turns (`MEAL`), then go back to their `home`, quiet all the while.
- **They always go home**, so they can't shut you in for good. `lionsFair()` treats every home as a wall, and everything must still be in reach with no choke point. So a plan needs plenty of loops, and a link can only take one if it leaves no more than one tile of dead end on either side: three planks long works, four doesn't.
- **Fish heads** count in `baits()`, and `toss()` uses them before real food. The act is the same.
- Practice links: `&at=raid&site=docks`, `&time=night`, `&wins=3`. `&seed=1&did=EEN` has food in the bag and two sea lions near. `&seed=24&did=N&tier=0`, then right: a zombie sets one off. `&seed=4&did=WNN`, then up: Moose and the boat. `&seed=1&did=N&gear=rod&heads=4`: the rod reaches that boat, a moored one and the crab pots, and there are sea lions to toss to. `&seed=1&time=night&did=ENN`, then up: walking into one.

**The film museum**, in Astoria, has figures: rules in `src/rules/figures.ts`. Glass cases (`C`) and the front desk (`F`, low) to search, and cells: a barred door (`K`) with a crate right behind it. The key is always at the desk, and parts are only in the cells: 2 by day, 3 by night.
- **Figures** are `r.figures`, 6 to 8 of them, wax or `real` (2, one more at night and one more from the first win). They block everyone's way, but not the view. Check `standing()`, which covers sea lions too, wherever something moves.
- **Their reach** is the tile in front and one on either side (`reach()`), not behind. Step there and a real one lunges: it becomes a zombie with the same number, and `lunging` lets it move on the next turn whichever that is. So you always get one move, and staying put always gets you bitten.
- **Finding out** sets `known`, for good. `grabs()` gives the tiles where one might grab you (gold) and will (red). `turnHeads()` runs on every noise: real ones turn to it each time, which moves their blind side.
- **The whistle** (the act `whistle`) is free, tests figures within 4 steps and is heard by zombies 8 steps off. A bottle tests all 9 steps it carries, and dazes a real one it hits for 4 turns.
- **Hitting one**: from behind, or dazed, a real one dies without a sound. Wax topples, heard 5 steps off, and leaves its tile free.
- **Moose**, by night and at your side, knows any within 4 steps that he can see. He goes between the bars as he does into a stock room.
- **Cumin**, day or night and at your side, knows any within 2 steps (`CUMIN_TELLS`), walls or not.
- `figuresFair()`: there's a way to everything round every real one, but none to the cells without crossing gold. `roomy()`: nobody can cut you off with all of them standing there. If a plan makes `newRaid()` slow, not enough layouts pass: aim for 20 ms.
- `costume` goes by a figure's number and says nothing about what it is. Never let anything on screen depend on `real` before it's `known`.
- Practice links: `&at=raid&site=museum`, `&time=night`, `&wins=3`. In `&did=`, `w` is a whistle. `&seed=1&did=ENN`, then Whistle: a head turns. `&seed=2&did=ENNN&tier=0`, then up: a lunge. `&seed=1&did=ENNN`, then right: wax topples. `&seed=1&did=ENNNN`, then left: a quiet hit from behind. `&seed=3&time=night&did=W`, then up: Moose tells.

**The bookstore**, in Portland, has shelves on wheels (`U`): rules in `src/rules/rolling.ts`, art, words and the book in `src/bookstore.ts`. It's the first on Portland's street.
- **Moving one.** `r.rollers` are the shelves, each with the tile it stands `on`, and `r.tiles` says `U` there, so sight, light, throwing and walking all work by themselves. Walking into one pushes it (`pushing()`), and the act `pS` steps down and pulls along the one above you (`pulling()`). Both say what would happen, and `roll()` does it. The screen draws its arrows from the same two.
- One step at a time, onto plain floor or ground only (`rollsOnto()`), heard 3 steps off (`HEAR_ROLL`). What won't go costs no turn and makes no noise.
- **You can't be trapped**, because every push can be undone by a pull and the other way round. Keep that true. `check.ts` moves shelves at random and then undoes it all, back to the road.
- **A zombie in the way** slides back a step. With something solid behind it, it's pinned and the shelf stops. Only when you have no other way to the road does it squeeze out to the nearest free tile (`backOff()`): otherwise it could keep you in for good.
- Loot under a shelf ends up at your feet. Moose and Cumin step aside (`heel()`), and Moose doesn't bolt at the wheels. A charge stops at a shelf.
- **Crates** (`b`) are each right behind a shelf in the plan. `shelvesFair()` makes sure they're out of reach at first, and that moving a single shelf will do (`wayRolling()`, which the bots use too). Two more shelves land at random. 1 part by day and by night.
- **High shelves** (`T`, `upHigh()`): 3 in place of a wall, as the vending machine is. Only the rod gets what's up there, all of it in one cast. A pair of food or scrap, and by night one has a part.
- **The book** needs nothing in the save: it's yours once `winsAt(trip, 'bookstore')` is over 0. `finish()` shows its card after that first win. What it does at camp is in `moose.md`.
- **Anything can be a roller.** What it covers is in `on`, and the `rolled` event says where it went. The workshop's carts are the same thing.
- On screen, tapping a shelf beside you or the Grab button holds it (`holding`, which isn't saved). Then a swipe away pulls, and one sideways lets go, as does being spotted or bitten.
- Practice links: `&at=raid&site=bookstore`, `&time=night`, `&tier=2`. `&seed=5&did=WNNN`, then right: a push. Tap it and swipe left: a pull. `&seed=5&did=ENNNNE`, then up: too high, and with `&gear=rod` the rod gets it. `&seed=61&with=nobody&did=ENNNWNNWNWNNNENEEESWSSWWSNSSSWNNNNNEEpSSWWNNE`, then right: a zombie is shoved back. `&seed=38&did=ENNNWNNEESWWWWWNNNEWNN`, then grab the one above and go down: a crate. `&seed=5&with=nobody&did=ENNNENNWNNNENWSSWWSWSSWSENNNNNNWNESSpENWSWWEEESSSSSS`, then down and leave: the book. In `&did=`, `pS` is backing down with the shelf above you.

**The bike workshop**, in Portland, has traps: rules in `src/rules/traps.ts`, art and words in `src/workshop.ts`. It's the school on Portland's street.
- **A trap** is in `r.traps`, not in `r.tiles`: the tile stays plain floor, so walking, seeing and rolling work by themselves. `trapAt()` only finds those that still work. `spring()` sets one off, whoever did it.
- **Who sets them off:** you (`stepOnto()`), a zombie on the move (`treads()`), a cart (`roll()`), Cumin's charge, and a wheel that rolls over one. A `calm` zombie treats a trap as a wall. A thrown bottle does nothing to one, but a zombie goes all the way onto a noise's tile if there's a trap on it.
- **The bell** (`HEAR_BELL`, 6 steps) makes them `curious`, not `lured`. They look around as long as after a bottle.
- **The chain:** `z.held` for 5 turns, `r.held` for 2. Held, you can still hit, throw, search and wait. Trying to walk takes a turn, so it always lets go. A held zombie still sees, and bites whoever is beside it.
- **The wheel** rolls along `track()`, from its own tile to anything solid, a cart included, and flattens as Cumin does. If you stepped in it, you go back where you came from. If you were only in its way, you go one step along with it. Either is heard 5 steps off. With no room, you stay. So rolling a cart onto one from in front gets you hit, and from the side it doesn't.
- `trapsTurn()`, last in a turn, keeps the counts the same whenever in the turn it happened.
- **You can't be trapped:** a trap blocks nothing, each works once, and carts follow the rules of the shelves. `check.ts` blunders about at random to make sure.
- **Lockers** (`P`) are put in a wall at random, each above a trap of a different kind. They open from below only (`side`), or you'd get round the trap. By hand only: `canCast()` leaves them out. The other three traps, one of each kind, go anywhere on the floor. `trapsFair()`: everything but the lockers is in reach without stepping in a trap, and something can be rolled onto each trap in front of one (`rollOnto()`, which the bots use too).
- **For Wren:** the bench (`Z`) is at the back of every plan, and holds 2 scrap. Her visits are below.
- **On screen**, `sure()` holds back the first swipe towards a trap, and any other within 350 ms (`SURE`). It isn't in the rules, so `&did=` steps right in. A held swipe stops there (`safe()`). `explain()` shows what a trap would do.
- Practice links: `&at=raid&site=workshop`, `&time=night`, `&tier=2`. In all of these the last step is yours. **A zombie:** `&seed=31&did=t69`, then wait: a bell. `&seed=16&did=t64`, then wait: a chain. `&seed=21&did=t74`, then wait: two wheels, and two go down. **A cart:** `&seed=34&did=ENNNN`, then up: a bell. `&seed=21&did=ENNW`, then up: a chain. `&seed=22&did=ENNN`, then left: a wheel. **You,** with two swipes: `&seed=2&did=ENN`, then up: a bell. `&seed=30&did=ENN`, then up: a chain. `&seed=6&did=ENN`, then up: a wheel. The last three work with `&time=night` as well.

**The last video store**, “Kindly Rewind”, is in Bend, on its street. Rules in `src/rules/tvs.ts`, art and words in `src/video.ts`.
- **A TV** (`I`) is in `r.tvs`, with where it is and which way it faces. Three in every plan. Walking into one from any side turns it on, which takes a turn. `HEAR_TV` (8) steps around, zombies who hear it come, also those after you unless they're right beside you. Then it runs for `TAPE` (8) more turns.
- **A seat** is a tile in front, at least `NEAREST` (2) from the screen and with it in view. Each picks one at once (`seats()`) and hurries there. **On its way it notices nobody.** Seated, it only notices who's on its `beam()`, the tiles between it and the screen. It hears nothing else, not even a bottle.
- **What's red stays true:** `watched()` gives the beam of a seated one, and nothing for one on its way. Gold tiles are the beams there will be once they sit.
- **After the tape** they stay in their seats for `HOPES` (6) turns, in case there's a sequel, and see as always. It's why getting away isn't a matter of the last turn.
- **Rewinding:** walk into it `REWIND` (3) times. Each is heard `HEAR_REWIND` (3) steps off. Then it plays again, as often as you like.
- **At night** a screen lights what's in front of it (`glows()`, `GLOW` 4.5 tiles), on top of your own light.
- **Parts are only in the returns bins** (`Q`), 1 by day and 2 by night, each with a zombie posted beside it. That's what the TVs are for.
- **The counter** (`Y`) is low: you see over it, and can't throw at it. Talking to the clerk takes no turn.
- **Companions:** Moose doesn't bolt from a TV or from rewinding. Cumin's charge works on watchers.
- `tvsFair()`: every TV can be reached from the side, and has enough seats.
- **Any change to its rules has to raise `RAID_RULES`**, now that it's in a town.
- Practice links: `&at=raid&site=video`, `&time=night`, `&tier=2`. `&seed=1&did=ENNEE`, then up: a TV that 3 come to. With `N.......` added, then wait: the credits, and up three times rewinds it. `&seed=1&did=ENNEEN....W`, then up: in front of the TV. `&seed=1&did=ENN`, then left: the clerk. `&time=night&seed=1&did=WNNWW`, then up: one at night.

**The brewery**, also in Bend. Rules in `src/rules/foam.ts`, art and words in `src/brewery.ts`.
- **A tank** (`X`) has a tap, good once. `TAPS` (3) in every plan. Walking into one opens it, which takes a turn and makes no noise. A used one costs nothing to try.
- **Foam** is in `r.foams`: `rings` has the tiles for each step from the tap, worked out when it opens (`flows()`), so what's shown is what comes. It covers the first ring at once and one more each turn, `SPREAD` (4) in all, then stays `STAYS` (8) turns and sinks at once. It goes round walls and furniture, and stops at the road. The number on the tank is `leftOf()`. `foamTurn()` comes last in a turn.
- **Hiding:** if you or the zombie is in foam, it only sees the tile in front of it (`veiled()`, in `sees()` and `seesYou()`). So red tiles stay true, and show which way a lump looks. They still hear, and follow what they heard.
- **The kettle** (`k`, on its stand) is there while `trip.kettle` is false: `setOut()` puts `kettle` in the raid. It takes no room, `r.gotKettle` says you have it, and `comeBack()` only keeps it if you get out. It counts as a win with an empty bag. The rod can't reach it.
- **What's where:** the first shelf is the back room's, and always has the day's part. The second one by night is on another shelf. Food is in the sacks (`O`), which are low, so you see over them. `moreRacks()` adds two shelves in the hall.
- `tapsFair()`: each tap covers at least 10 tiles you can reach.
- Moose isn't there as a stranger. Along on a raid, he and Cumin work as always. Cumin is drawn lower in foam.
- **The foam bottle** (`gf`) is a foam of one ring: your tile and the 8 around it, not through walls, for `SQUIRT` (6) turns. Not while you're already in foam, or in a hiding place. The recipe has `after: 'brewery'`, so it exists once you've won there. `recipeFor()` takes the trip for that.
- **Any change to its rules has to raise `RAID_RULES`** once it has shipped.
- Practice links: `&at=raid&site=brewery&town=bend`, `&time=night`, `&tier=2`. `&foam=2` for foam bottles on any raid, `&foam=0` for only knowing the recipe, `&kettle` for having it home, `&did=...gf` uses a bottle. With `&with=cumin&tier=1&gear=`: `&seed=6&did=ENNENNNENWSWWENEWWNNNWSSSWWNcNWNWS..` has three lumps in the foam.

**The solar farm**, in Burns. Rules in `src/rules/farm.ts`, art and words in `src/farm.ts`. It's outdoors, and by day its ground is sand.
- **A rack** is a row of panels (`a`, low) with a control (`w`) at one end and a power box (`h`) at the other. `r.racks` has three in every layout, and a crate stands in for one panel of each. Walking into a control works it, which takes a turn and makes no noise, so it needs no letter in `&did=`. Unlike a TV or a tap it can be worked as often as you like, and it stays that way.
- **By day** the control turns the rack over (`side`), and its shade lands on the other side (`shadeOf()`). **By night** it switches the box on or off (`on`), and the tiles around a box that's on are warm (`warmOf()`) and lit (`lamps()`).
- **Dozers** have a `bed`, the tile they lie on. `dozing()` means they have one and are calm, and then they only notice you from the tile right beside them. By day the bed goes over to the other side with the shade: a turn to notice (`drowsy`), one under the panels, and they're there. By night they walk to the nearest free warm tile (`settle()`). With every box off they have no bed, and wander like any other zombie until one is on again. After a noise or a chase they go back to bed.
- `afterwards()` says who would end up where, and the screen marks it with rings as you stand beside a control or tap it. By night it only shows those you can see.
- **The panel** is in the shed (`d`, searched from the tile in front). It takes no room, `r.gotPanel` says you have it, and the trip keeps it. It's only there while you lack it (`panel` in the setup, and `PANEL=none` leaves it out of the sim). The rod can't reach it. Someone always sleeps by the door, and `farmFair()` checks the layout.
- **What's where:** the racks' crates have the parts (1 by day, 2 by night) and most of the scrap.
- Nothing here, on its card or on the street may hint at the dead battery or at what the panel is for. `check.ts` looks for the words. The gate stays shut until the car won't start and the shopkeeper has told you about the farm (`siteOpen()` in `src/rules/suv.ts`), on practice links too. `?at=raid&site=farm` goes straight there, and `&suv=gate` opens the gate.
- **Any change to its rules has to raise `RAID_RULES`** once it has shipped.
- Practice links: `&at=raid&site=farm&town=burns`, `&time=night`, `&tier=2`. `&seed=0&did=NNWWW`, then up, works the first control, by day or by night. `&time=night&seed=0&did=NNWWWWNNNNNNNESSSSES`, then down, turns off the last box. `&seed=0&with=moose&tier=1&did=NWWWNEEEENEESWWWWWWWWNNNNNNEEENNEEESSS....NEW.EWEW....E...E.....EEEEEENNWW`, then up: the panel. `&gifted&seed=7&with=nobody&did=NNNEEESWSWWWWWNWWNNNNNNEEENNEEEEENS.WSSSWNNNWWWWSSSSSWSSSSS`, then down, brings it home, and Dad calls at camp.

**The dance hall**, in Burns. Rules in `src/rules/dance.ts`, art and words in `src/dance.ts`, the row of steps in `src/beats.ts`. `check.ts` loads the words, so anything that touches the page stays in `beats.ts`.
- **A song** is 6 steps in `SONGS`, a way to go or a clap (`*`), and ends where it began, so the line alone never gets you across. `r.dance` has the `song`, the `beat` that comes next, and whether what you just did was `inStep`. One step a turn, for everyone at once. The next `SHOWN` (4) are always on screen.
- **In step** (the act `s`, or going the step's way): nobody notices you, whichever way they look, except one that's already after you. With something in the way you stamp on the spot, and that counts.
- **Out of step** every dancer right beside you, after the step, notices. Those are the red tiles (`minds()`). `unminded()` is where you'd be in step, and nothing is red there.
- **On a clap** any move counts as in step. Only hitting somebody is noticed.
- **Dancers** (`dances`) each have a `slot`, where they stand as the song starts. They all move alike, so two never collide. One that's blocked stamps, and falls in again where it is (`fallIn()`). One that loses you walks back to the floor (`backInLine()`), and on its way only notices who's right beside it.
- **The music:** dancers hear nothing from farther than `HEAR_DANCING` (3) steps, however loud. The others hear as always.
- **The jukebox** (`j`) takes one scrap from the bag and starts the next song. Nobody steps or minds you that turn. Walking into it costs nothing and shows both songs (`askSong()`). In `&did=`, walking into it pays.
- **The coat check** (`q`) has the car key and 2 parts, until you've brought the key home. `hallFair()` checks that you can get to it, to the jukebox and to the floor.
- **At night** there are more dancers. The floor lights itself.
- **Moose** isn't minded. **Cumin** dances, badly, and isn't afraid of dancers at night (`nervesNow()`).
- **Any change to its rules has to raise `RAID_RULES`** once it has shipped.
- Practice links: `&at=raid&site=dance&town=burns`, `&time=night`, `&tier=2`. `&seed=3&did=E.NNN`, then up: you're in the line. `&seed=3&did=E.NNNNNNNNNN`, then left: the coat check. `&seed=3&did=E.NWEENNEE`, then down: the jukebox, without a scrap.

**The key is kept**, as the kettle is: `setOut()` puts `carkey` in the raid while `trip.carkey` is false, and only then are the key and its 2 parts in the coat check. After that it's bare (`HALL.COATS_BARE`). `comeBack()` saves it if you made it out, and a raid with nothing but the key counts as won. What it's for is in "The SUV" in `foundations.md`. `KEY=none npm run sim 60 dance` plays raids where you have it already, and `&suv=key` is a practice link for one.

**Wren**, the teen mechanic, is at the workshop: rules in `src/rules/wren.ts`, words, talks and cards in `src/wren.ts`, art in `src/wren-art.ts`. `trip.wren` is how far you've got: 0 not met, 1 she gave you the list, 2 her overtime is done, 3 (`RIDDEN`) the bike is finished, and she's at your camp ("Wren at camp" in `foundations.md`): a raid begun after that has her as `moved`, and the bench is empty. `setOut()` puts it in the raid as `wren`, and she's `r.maker`. A raid without it has no `maker`.
- `addWren()` runs once a layout is fair, and moves nothing. On the third visit it finds her line (`lineOut()`), past one cart and one trap at least, that can always be cleared. Without such a line, another layout is tried.
- **One step a raid**, at the right time of day (`isDue()`): 0 by day, 1 by night, 2 by day. `wrenTurn()` comes after everyone else in a turn, and before `trapsTurn()`. She's in nobody's way, and nothing can hurt her.
- **Parts:** `setOut()` takes `LIST` of them out of the stash into `raid.parcel`, outside the bag, so no bite knocks them loose. The act `hand` gives them to her, and tops them up from the bag. `comeBack()` returns a parcel she didn't get, won or lost, and `trip.handed` says she has them and isn't done. A raid called off for its rules gives the parcel back too.
- **Overtime:** `WORK` turns, which only count while no zombie is within `KEEP_OFF` steps (`elbowRoom()`). She hammers every fourth turn, heard `HEAR_CLANG` steps off, and calls one more zombie up the road at the start. That night is always tier `OVERTIME_TIER`.
- **The test ride:** a tile a turn along `maker.way`. At a cart or a working trap she waits and rings (`HEAR_RING`). `inHerWay()` says which.
- **The grade** is asked once `ridden` comes up, and saved in `trip.grade` as you pick it. If the game is closed before that, she asks when the raid opens again, or at camp.
- **On screen:** `showWren()`, and `handOver()` (walking into the bench) in `src/scenes/Raid.ts`. Her cards come before `finish()`.
- Practice links: `&at=raid&site=workshop` with `&wren=1`, `2` or `3`. Without `&time=` or `&parts=`, it's the right time of day and you have the parts. `&handed`: she has them already. `&grade=A`, `A-` or `see`: graded. In `&did=`, `h` hands them over. One or two swipes from each step, all with `&tier=1&with=nobody`: `&seed=3&did=WNNNNNWNWNNNE`, then right and up (you meet her). `&wren=1&seed=3&did=WNNNNNWNWNNNEEN`, then right (hand them over). `&wren=2&seed=1&did=WNNNNNNWWNNNNNNNENE`, then right (the same for the ride). `&wren=2&seed=1&did=WNNNNNNWWNNNNNNNENEhSSpNEENSSSSWSWS..N`, then wait (the end of the ride, and the grade).

**Cumin**, until he's yours, is at the docks: rules in `src/rules/cumin.ts`, words and cards in `src/cumin.ts`, art in `src/cumin-art.ts`. `trip.cumin` is how far you've got: 0 to 3, 3 being yours. `setOut()` puts it in the raid as `cumin`, and he's `r.dog`. Without it he isn't there, so adding him didn't raise `RAID_RULES`. **Changing his rules now does.**
- He's added last, needs no dice, and is in nobody's way: `slipAside()` moves him off a tile someone steps on. He isn't in `standing()`. `r.cumin` goes up when a step is done (`closer()`), once a raid, and `comeBack()` keeps it, won or lost. Without `withMoose` nothing moves on.
- Each docks plan has a `post`, for Moose to go up, and a `nook`, for his crates. Both are water beside two planks or more, so they change no layout.
- `pal.busy` is Moose with him, up the post or behind the crates. `palHere()` is false meanwhile, and only `cuminTurn()` ends it.
- **The chase**, by day: it starts once you're within 4 steps with Moose at your side. He barks up at the post for `CHASE` turns, on every third one, as loud as a sea lion.
- **The dark**, by night: `ring()` is the planks within `RING` steps of him, and `ringSafe()` whether no zombie is there. Beside him, with Moose, no zombie and no noise, Moose goes in by himself. `CALM` safe turns do it, with you within 2 steps. Anything else only pauses the count.
- **The tug of war**, by day: he follows Moose from up to 6 steps off, 2 tiles a turn if he's behind, and goes round gold tiles if that's hardly farther. On one, a sea lion calls him: he goes all the way to it and stays until it's after food (`dog.called`). It barks for him as for anyone who comes close, as number `DOG` in its `near`. Without that he ran back and forth at the edge of the gold, barking every time.
- On screen, that last step is `showTug()` in `Raid.ts`, from `tug()` and `keeper()` in the rules, which only read the raid: "Bring Cumin here" on the road, a sign over him with whom he's after (Moose, a sea lion, or nobody), and a gold ring round the sea lion that has him. On the road without him, a line says what's missing (`NOT_HERE` in `src/cumin.ts`).
- A simple bot does the first two on nearly every raid, in about 25 turns, and the third on 87 to 97% of them, in about 50. It misses when it has wasted all the food.
- Practice links: `&cumin=0` to `3` (without it, 0). One swipe or so from each: `&seed=57&did=NEN` (the chase starts, then wait), `&time=night&seed=18&cumin=1&did=NNNNNWW&tier=0`, then left and wait, and `&seed=57&cumin=2&did=WWWNNN`, then toss food to the bottom left, and go down twice and right: he's yours. All with `?at=raid&site=docks`. `&time=night&seed=5&cumin=1` starts with a zombie in the ring. `?at=camp&town=astoria&cumin=3` has him at camp, on `dogSeat()`.

**Cumin along**, once he's yours: rules in `src/rules/hound.ts`, words in `ALONG` in `src/cumin.ts`. `withCumin` in the raid's setup, and he's `r.hound` (never `r.dog`, which is him before he's won over). A raid without it plays out as before, so adding this didn't raise `RAID_RULES`. **Changing `hound.ts` now does.** Matt chose the numbers on 2026-12-29.
- **The charge** is the act `cN`, `cE`, `cS` or `cW`: 2 a raid by day. `lane()` is where he'd run, from you to whatever is solid or a hiding place. `canRun()` refuses a single empty step. It's heard 8 steps off, from where you stand, before anyone goes down.
- **Flat** zombies (`z.flat`, with `z.stun` counting down 5 turns) see nothing and have forgotten you, so one hit is a clean kill. They land beside his way if there's room, and otherwise stay on it. `flatten()` does it.
- **Sea lions** in his way go `aside`, into the water, for 8 turns, then home. **Figures** in his way: wax topples, and a real one becomes a zombie that's already flat (`bowlOver()`).
- He's `out` until he has run back to you, 4 tiles a turn, and can't sense or charge meanwhile.
- **The nerves**, by night: `nerves` is 1 with a zombie within 5 steps and 2 within 3, through walls. Sleepers and flat ones don't count. The screen never says where.
- **Courage**, by night: a charge takes one food from your bag, once a raid. No food, no charge.
- On screen, the Cumin button lights up his ways (`aim('charge')`). A swipe picks one, so `tapsOnly` stays off, and so does a tap on one.
- **Who comes** is `trip.mate`: `moose`, `cumin` or `nobody`. `mateOf()` says who really can, and `src/mates.ts` is the row of faces on the raid's card. Saves from before have `bring` instead, which `readTrip()` still reads. To add someone: `MATES`, `matesOf()` and `setOut()` in `trip.ts`, then a face, a name and lines in `mates.ts`.
- Practice links: `&with=cumin` (or `moose`, `nobody`) wins him over too. In `&did=`, `cN` is a charge up. `?at=raid&with=cumin&seed=7&did=NNNE`, then Cumin and up: two go flat. `&site=docks&seed=1&did=E`, then Cumin and up: a sea lion rolls off and a zombie goes flat. `&site=museum&seed=1&did=W`, then Cumin and up: wax topples, and a real one goes flat. `&site=museum&seed=1&did=ENN`, then up: he whines at one. `&time=night&seed=2&did=NN`, then left: he shakes. `&time=night&seed=42&did=NNW`, then Cumin and right: a snack, and a charge.

**The rain** falls at sites with `rain` in `SITES`: 8 turns of drizzle, then 4 of downpour, from the first turn (`rain()`). What's shown is what goes for your next act. In a downpour `noise()` does nothing but say `drowned`, so nobody hears it, Moose included. Sight stays the same.

**A plan with a choke point** never gets past `fairRaid()`. Everywhere but the gas station the same plan is tried again, so `newRaid()` would never end. At the gas station another is picked instead, so a bad one just never turns up, which is how its second plan was missing at first. `check.ts` looks at every plan before anything else.

**The gas station** has three plans, mirrored or not, with random tires, loot and zombies. Its fairness rules hold everywhere. The whole bottom row is the road, and you can leave from any of it. `fairRaid()` rejects any site where:
- one zombie could cut you off (`chokes()`), with the stock room shut or open. Every room needs two ways in
- something can't be reached, the stock room is open without power, or you're seen at the start

At the gas station there's always one fuse in the front, and one food.

**Practice links with steps in them**: from Aberdeen on, raids begin at tier 1. Those that only work at tier 0 say `&tier=0`.

**Parts in Forks** are only in the stock rooms: 1 by day and 2 by night, at either site. Matt found the first version gave far too many for a bike that takes 4. Bots bring home about 0.9 by day and 1.5 by night from the gas station. Aberdeen's rate is set on its own, for a car that takes 8: 1 by day and 2 by night, plus the odd one in the cannery's other crates.

## The end of a raid
`finish()` in `src/scenes/Raid.ts` shows the haul, then `recapParts()` (`src/recap.ts`): turns, bites and times spotted, and a word from whoever came along. Giving up from the menu skips the panel.
- **Counting**: `recap()` in `src/rules/recap.ts` plays the raid's log again and counts. Nothing more is saved, and closing the game halfway changes nothing. It needs the whole log, and `comeBack()` clears `trip.raid`, so the scene hands over its own copy.
- **Bites** come from the `bitten` events, never from hearts: the vending machine takes hearts too, and hiding gives them back.
- **Times spotted** are turns on which at least one more came after you: two at once is one time. A figure that lunges at the museum counts, and so does one you hit that hadn't seen you, if it survives. One that loses you and sees you again counts again.
- **The words** are in `src/talks/recap.ts`, by `Mood`. `moodOf()` picks what stands out, and never being spotted always comes first. `inTurn()` goes by `trip.raids`, so with two or more lines nobody says the same thing on two raids in a row. `check.ts` holds lines to 100 letters: at 320 by 568, the longest haul with the bookstore's high shelves then takes 526 of the 540 pixels there are.
- On your own there are only lines for never being spotted.
- **An empty bag** gets “nothing but your skin”, unless you got somewhere with Wren on that raid. Then the line is hers: `AT_SCHOOL.HOME` in `src/wren.ts`, by the step you finished, or `handed` if she only got her parts. Practice link, for the first visit: `?at=raid&site=workshop&tier=0&seed=17&did=WNNNNNSSSEENNENNNNWNWSESSSSWSSSS`, then swipe down and leave. Whoever came along knows it too: `helped` in `recapParts()` is true for both, so they never call it a raid for nothing. If nothing else stands out they say an `errand` line. Practice link: `?at=raid&site=workshop&wren=2&seed=9&did=............ENNNNNNWNWNNEhWSSESSSSWSSS` (also with `&with=cumin`), then the same.
- **For a new companion**: their lines in `AFTER`, and who it is in `recapParts()`.
- Practice links, all at `?at=raid`. Never spotted: `&seed=30&moose=3&with=moose&did=NWNWWWNNNNNEENENEEESESESSEESSSNNWNNWNNNENWWSWWWWEEEESSSESSSSSS`, then swipe down and leave. Two bites: `&seed=50&moose=3&with=moose&did=NNEWNNNNEENNEESWWWWWWWNNNENESSSSSEEEEESSSNNWNWSSSS`, then the same. Lost: `&seed=1&moose=3&with=moose&did=NNWWWWNNNNEENNWNNNSSSSSSSEEEWNNWESSEESEEEWENNNWNESSW....NNNNWNNENNWNWNSSSSWSSES.WNS`, then swipe right. Each also with `&with=cumin` or `nobody`.

## How hard it is
`tier` comes from raids won at that site (`tierFor` in `trip.ts`): 0 until the first win, 1 until the third, then 2. At `tough` sites, from Aberdeen on, it's 1 until the first win, then 2. It adds zombies and arrivals, and at 2 a guard in the stock room. `&wins=3` on a practice link sets it, or `&tier=0` to `2` whatever the wins.

## Throwing on a phone
While aiming, `Swipes.tapsOnly` makes a finger that slides count as a tap where it lifts. Without it, a slightly sloppy tap was read as a swipe and quietly cancelled the throw. Test touch with a finger that moves, not only with clicks.

## Moose
He turns up at every site until he's won over, and after that he can come along: see `moose.md`.

## Balance
Wren's gadgets and upgrades at the video store, on 2026-12-30, `GEAR=alarm,marbles,soup npm run sim 60 video` and so on. The average of all but the easiest day:

| What they bring | Careful home, hearts left | Clumsy | Reckless |
|---|---|---|---|
| Nothing | 96%, 2.6 | 95%, 2.5 | 85%, 2.5 |
| 2 alarm clocks | 98%, 2.9 | 95%, 2.6 | 85%, 2.5 |
| 2 marbles | 99%, 2.7 | 95%, 2.6 | 85%, 2.5 |
| 2 soups | 98%, 3.1 | 98%, 3.0 | 91%, 3.1 |
| All three | 99%, 3.2 | 98%, 3.1 | 92%, 3.0 |
| The quiet bat | 99%, 2.8 | 95%, 2.5 | 90%, 2.6 |
| The rod, 3 casts | 99%, 3.4 | 96%, 3.1 | 86%, 2.5 |
| The rod, 4 casts | 99%, 3.4 | 96%, 3.1 | 88%, 2.7 |
| All of it | 100%, 3.7 | 99%, 3.6 | 95%, 3.2 |

The rocket, the toy car and the bell, on 2026-12-31, 100 raids a case on the two harder settings, day and night:

| What they bring | Video store: careful, clumsy, reckless | Brewery |
|---|---|---|
| The bat, no gadgets | 97, 94, 83% | 96, 92, 88% |
| 2 alarm clocks | 98, 95, 83% | 98, 92, 88% |
| 2 rockets | 98, 96, 87% | 99, 96, 94% |
| 2 toy cars | 100, 97, 92% | 98, 97, 96% |
| 2 bells | 98, 94, 84% | 96, 89, 88% |
| All three | 100, 100, 97% | 100, 98, 98% |
| The poles | 64, 51, 56% | 67, 54, 54% |
| The poles and all three | 90, 82, 85% | 81, 75, 71% |

No one of them makes a raid safe, and the toy car helps most. Bots get nothing out of the bell, since they don't plan around where he walks.

String's gadgets, on 2027-01-01: 60 clumsy raids a case, hardest setting, day and night, how many got home:

| What they bring | Bookstore | Brewery | Dance hall | Solar farm |
|---|---|---|---|---|
| Nothing | 98, 93% | 95, 83% | 92, 80% | 87, 88% |
| 2 cans | 100, 95% | 98, 97% | 90, 73% | 97, 92% |
| 2 bottles on a string | 97, 98% | 100, 98% | 80, 70% | 68, 68% |
| 2 fire cans (night) | 92% | 83% | 72% | 80% |
| The drawstring | 97% (day) | 95, 85% | 87, 75% | 93, 90% |
| 2 rockets, to compare | 100% (day) | 97, 87% | 73, 70% | 83, 80% |

With 60 raids, 10 points either way can be luck. In Burns a noise gets sleepers and dancers up, and bots don't mind that, so there they do worse with it. Burns still takes them 8 raids, and brings 1.2 string a raid.

The foil blanket and the tile, on 2027-01-01, the same way (40 raids a case at the brewery and the grocery):

| What they bring | Grocery | Brewery | Dance hall | Solar farm |
|---|---|---|---|---|
| Nothing | 100, 88% | 95, 83% | 92, 80% | 87, 88% |
| The blanket | 95, 93% | 98, 85% | 83, 72% | 77, 83% |
| The blanket on a leash | 98, 93% | 95, 80% | 83, 70% | 77, 85% |
| The quiet bat | | | 92, 85% | 97, 98% |
| The quiet bat and the leash | | | 87, 83% | 93, 90% |
| 2 sample tiles | 93, 88% | 95, 98% | 80, 80% | 95, 88% |

So a nap that lasts isn't too strong, not even with the quiet bat, and there's no countdown. In Burns bots get home a little less often with the blanket: they only spread it when they're cornered, which brings a zombie to them. They never use it for what it's best at, getting one out of a doorway.

A few points either way mean nothing. Bots only use the rod on some things and never plan ahead with a clock, so people should get more out of both. Without any of it, every site plays exactly as before.

`npm run economy 40 bend` plays both of Bend's raids, on 2026-12-31. A raid brings about 0.9 parts, 3 food and 3.1 scrap, and the town's needs, with 3 parts for the still and 6 food for the fuel, take about 6 raids and leave 4 scrap. With only the video store it was 7. Both upgrades take 6 scrap and 2 parts on top: another raid or two.

`npm run economy 200 burns` plays Burns in the order of its quest, on 2027-01-01, before it opened. A raid brings about 1.1 parts, 1.7 food and 3.2 scrap, and clumsy bots get home from 84%. The raid after which each step is done, and for eight in ten:

| The key | The SUV | The panel | The solar sidecar | Ready to go, with the shop's help |
|---|---|---|---|---|
| 1 (1 to 2) | 1 (1 to 3) | 3 (3 to 7) | 6 (5 to 9) | 8 (7 to 11) |

That's one more than Portland (7), and longer than Bend (about 5). Nothing was changed for it. Food is the slowest: without the shop it alone would take 18 raids. About 3 scrap is left over.

Harder raids, on 2026-12-30, before and after, with `npm run sim 60` for each site. Clumsy bots:

| Before → after | Gets home, easiest day | Gets home, hardest night | Hearts left, easiest day | Hearts left, hardest night |
|---|---|---|---|---|
| Gas station | 100% → 100% | 97% → 95% | 3.6 → 2.7 | 2.9 → 2.1 |
| Grocery | 100% → 100% | 88% → 85% | 3.8 → 3.3 | 3.4 → 2.7 |
| Cannery | 100% → 100% | 93% → 97% | 3.5 → 2.5 | 3.0 → 2.3 |
| Sawmill | 100% → 97% | 93% → 82% | 3.7 → 2.6 | 2.9 → 2.0 |
| Docks | 100% → 100% | 100% → 92% | 3.8 → 2.9 | 3.5 → 2.7 |
| Film museum | 100% → 98% | 88% → 78% | 3.8 → 2.7 | 2.8 → 2.0 |

The easiest is tier 0 before, and after it tier 0 in Forks and tier 1 from Aberdeen on. With 60 raids each, a few points either way mean nothing. Reckless bots fall further: 55% home from the sawmill on the hardest night, where it was 87%. Careful and clumsy bots reach into the machine while they have more than 2 hearts, so part of what's missing was spent. Without the hard hat, clumsy ones got home from the museum on the hardest night 88% of the time instead of 79% (200 raids), and from the sawmill 86% instead of 80%. **If the nights are too hard for Matt, take the hat away there first.**

What a town takes, with `npm run economy 150`: a clumsy bot raids both sites in turn, by day and by night, starting with 3 food. Raids until there's enough for the vehicle and the road:

| Before → after | Parts | Food | Scrap | All of it, buying food and selling spare parts |
|---|---|---|---|---|
| Forks | 3 → 4 | 3 → 3 | 4 → 3 | 4 → 4 |
| Aberdeen | 3 → 6 | 16 → 8 | 4 → 3 | 5 → 6 |
| Astoria (parts for the bed only) | 3 → 5 | 10 → 8 | 4 → 3 | 5 → 6 |

In Aberdeen that leaves about 7 scrap over, towards the storm coat. Bots take whatever is nearest, and often have no room left for parts, so people should need fewer raids for those.

**Everything below is from before that**, so compare only within one table.

`npm run sim 150` on 2026-12-28 (the `clumsy` bot slips up on one turn in five):

| | Clumsy gets home | Reckless gets home | Ever cut off from the road (clumsy) |
|---|---|---|---|
| Tier 0, day / night | 100% / 100% | 100% / 99% | 3% / 7% |
| Tier 1, day / night | 100% / 99% | 99% / 97% | 11% / 9% |
| Tier 2, day / night | 100% / 99% | 99% / 93% | 23% / 18% |

The grocery, the same day, with `npm run sim 150 grocery`:

| | Clumsy gets home | Reckless gets home | Ever cut off from the road (clumsy) |
|---|---|---|---|
| Tier 0, day / night | 100% / 100% | 100% / 100% | 11% / 20% |
| Tier 1, day / night | 100% / 99% | 100% / 98% | 24% / 31% |
| Tier 2, day / night | 97% / 99% | 93% / 95% | 30% / 35% |

The cannery, the same day, with `npm run sim 100 cannery`:

| | Clumsy gets home | Reckless gets home | Ever cut off from the road (clumsy) |
|---|---|---|---|
| Tier 0, day / night | 100% / 99% | 100% / 100% | 16% / 26% |
| Tier 1, day / night | 100% / 98% | 100% / 100% | 30% / 36% |
| Tier 2, day / night | 100% / 97% | 100% / 99% | 32% / 36% |

They bring home about 1.5 parts by day and 2 by night, taking whatever is nearest. Reckless ones pry in the dry and are done in 40 turns, not 70, for hardly any more bites, so waiting for the rain may not pay enough yet.

The sawmill, on 28 December 2026, with `npm run sim 100 sawmill`:

| | Clumsy gets home | Reckless gets home | Ever cut off from the road (clumsy) |
|---|---|---|---|
| Tier 0, day / night | 100% / 100% | 100% / 100% | 24% / 39% |
| Tier 1, day / night | 100% / 96% | 99% / 94% | 31% / 46% |
| Tier 2, day / night | 100% / 91% | 99% / 90% | 45% / 54% |

They bring home about 1.9 parts by day and 2.4 by night. Clumsy ones use the saw and reckless ones never do: they're done in 50 turns, not 85, but get bitten more.

The docks, on 28 December 2026, with `npm run sim 100 docks`:

| | Clumsy gets home | Reckless gets home | Ever cut off from the road (clumsy) |
|---|---|---|---|
| Tier 0, day / night | 100% / 100% | 100% / 100% | 34% / 32% |
| Tier 1, day / night | 100% / 100% | 100% / 99% | 52% / 54% |
| Tier 2, day / night | 99% / 100% | 100% / 99% | 78% / 79% |

They bring home about 2 food by day and 3 by night, and 4 scrap. Clumsy ones toss 2 or 3 food by day. Reckless ones let them bark, and keep 4 to 5 food for hardly any more bites. Being cut off counts sea lions too, which move again. With Cumin there the odds are the same, on any of his steps (`MOOSE=1 CUMIN=0 npm run sim 40 docks`, or 1 or 2). With one more zombie from the first win and another latecomer, clumsy ones only got home 75% of the time at tier 2 by day.

The film museum, on 28 December 2026, with `npm run sim 100 museum`:

| | Clumsy gets home | Reckless gets home | Ever cut off from the road (clumsy) |
|---|---|---|---|
| Tier 0, day / night | 100% / 99% | 100% / 97% | 4% / 21% |
| Tier 1, day / night | 100% / 95% | 100% / 92% | 18% / 36% |
| Tier 2, day / night | 96% / 88% | 99% / 91% | 30% / 38% |

They bring home about 1.9 parts by day and 2.4 by night, with 2 food and 2 or 3 scrap. Clumsy ones whistle and go round, and reckless ones walk straight through: done in 60 turns, not 90, for hardly any more bites by day. With a third zombie walking about on the hardest nights, clumsy ones only got home 63% of the time.

Cumin along, on 29 December 2026, with `CUMIN=along npm run sim 60`, clumsy bots over all six sites. They charge at whatever is after them or in their way:

| | Gets home | Hearts left | Parts | Food |
|---|---|---|---|---|
| Day: nobody / Moose / Cumin | 99% / 99% / 99% | 3.5 / 3.5 / 3.6 | 1.3 / 1.3 / 1.3 | 2.6 / 2.6 / 2.6 |
| Night: nobody / Moose / Cumin | 97% / 97% / 97% | 3.3 / 3.3 / 3.3 | 1.8 / 1.9 / 2.0 | 2.4 / 2.5 / 1.7 |

So he doesn't make raids easier. Bots see every zombie, so his whining is worth nothing to them. With the noise at the far end of his run instead, the odds were the same.

In narrow aisles you're cut off more often, but rarely for long. Sleepers don't count, since one hit moves them. Run this again before adding walkers or narrowing a layout: an early version with more of both got the clumsy bot home only about 75% of the time on the hardest nights.

The storm coat, on 28 December 2026: a clumsy bot that slips up on every other turn gets home 1 to 5 points more often with it, 3 on average over the five sites, and with about one more heart. Without `light` or `coat`, every raid plays out as it did before them.

Astoria's shop goods, on 29 December 2026, with `GEAR=heads npm run sim 100 docks`, or `rod`, `lamp` or several with commas. Clumsy bots at the docks, over all tiers:

| | Gets home, day / night | Food, day / night | Scrap, day / night | Turns, day / night |
|---|---|---|---|---|
| Nothing | 100% / 100% | 1.8 / 3.1 | 3.8 / 4.2 | 126 / 101 |
| Fish heads | 100% / 100% | 3.7 / 4.4 | 3.7 / 4.1 | 119 / 99 |
| Rod | 100% / 100% | 2.1 / 3.6 | 4.2 / 4.5 | 124 / 99 |
| Both | 100% / 100% | 3.9 / 4.6 | 4.1 / 4.2 | 122 / 96 |

So the heads save about 2 food by day, and nobody gets home more often. Reckless ones, who let them bark, still bring home more (4.6 food). Away from the docks the rod hardly shows (`GEAR=rod npm run sim 60`): bots only cast where they can't walk safely. The lamp is worth nothing to them, since they see every zombie. With it, 38% of the zombies are in view at night, against 32% with the flashlight and 25% with neither.

The rod at vending machines, on 30 December 2026, with `GEAR=rod npm run sim 100` before and after, over all six sites. Bots now cast at the machine instead of reaching in: clumsy ones come home with 3.3 hearts instead of 2.6, about as often as before (96%), with 0.1 more food and 0.2 more scrap. Without the rod nothing changed.

The bookstore, on 30 December 2026, with `npm run sim 60 bookstore`, and with `GEAR=rod`:

| | Clumsy gets home | Reckless gets home | Clumsy, with the rod |
|---|---|---|---|
| Tier 0, day / night | 98% / 98% | 100% / 93% | 100% / 100% |
| Tier 1, day / night | 100% / 100% | 100% / 92% | 100% / 100% |
| Tier 2, day / night | 98% / 93% | 95% / 67% | 100% / 97% |

They bring home about 0.6 parts, 3.5 food and 3.7 scrap, in about 105 turns, or 70 with the rod. They only roll a shelf aside once there's nothing left they can walk to, so their bag is often full before they get to the crates. The rod's pairs fill it sooner still. People who want the part should go for the crates first. Every other raid came out exactly as before.

The bike workshop, on 30 December 2026, with `npm run sim 60 workshop`:

| | Careful gets home | Clumsy gets home | Reckless gets home | Clumsy's parts, day / night |
|---|---|---|---|---|
| Tier 0, day / night | 100% / 100% | 100% / 98% | 97% / 95% | 1.3 / 2.1 |
| Tier 1, day / night | 100% / 100% | 100% / 95% | 97% / 93% | 1.2 / 2.0 |
| Tier 2, day / night | 93% / 90% | 98% / 87% | 98% / 82% | 1.1 / 1.3 |

Careful and clumsy bots roll a cart onto the trap in front of a locker before anything else, in about 95 turns. Reckless ones step in every trap in their way, and are done in 50. Zombies set off 1 or 2 traps a raid by themselves, on their way to something. Nobody uses traps as a weapon, so people can do better. Every other raid came out exactly as before.

The video store, on 30 December 2026, with `npm run sim 60 video`:

| | Careful gets home | Clumsy gets home | Reckless gets home | Clumsy's parts, day / night |
|---|---|---|---|---|
| Tier 0, day / night | 100% / 98% | 100% / 98% | 95% / 95% | 0.8 / 1.3 |
| Tier 1, day / night | 98% / 98% | 95% / 97% | 90% / 87% | 0.7 / 1.2 |
| Tier 2, day / night | 98% / 90% | 95% / 92% | 77% / 77% | 0.7 / 1.2 |

They bring home about 2.5 food by day and 1.8 by night, and 4 scrap, in about 65 turns. Careful and clumsy bots turn on a TV only when zombies are in every safe way. `TAPES=` changes that: `eager` (whenever they can), `once` (never rewind), `none`, or `peace` (don't hit whoever is watching). In earlier versions, without TVs they got home as often, since they see every zombie and lean on the bat, but while a tape ran they were bitten about 7 times less a turn. Tapes of 5, 8 and 11 turns came out alike. **Without the bat only 22% to 43% got home**, with or without TVs. Every other raid came out exactly as before.

What you pack, on 30 December 2026, at the video store, with `GEAR=poles,coat npm run sim 100 video` and so on. How many get home on tiers 1 and 2, the lowest and highest of day and night:

| Hand and loops | Careful | Clumsy | Reckless |
|---|---|---|---|
| Bat, light, coat, 2 clocks | 94% to 100% | 93% to 99% | 81% to 98% |
| Quiet bat, coat, rod (4 casts), 2 clocks | 99% to 100% | 98% to 100% | 91% to 98% |
| Bat, 3 bought bottles, 2 clocks, 2 marbles | 98% to 100% | 92% to 97% | 64% to 97% |
| Poles, nothing else | 50% to 74% | 44% to 55% | 41% to 73% |
| Poles, coat, 2 soups, 2 marbles | 53% to 81% | 35% to 68% | 55% to 81% |

So with the bat, three loops are plenty, and Bend's zombies needn't be gentler. The poles are the hard way: bots walk into fights with them, where a person would shove and slip past. `HAND=none` is for bare hands, about 30% home. Bots don't know the dark: they see every zombie, so what a light is worth doesn't show here. With just the bat, all nine sites came out exactly as before packing.

The brewery, on 31 December 2026, with `npm run sim 150 brewery`, `GEAR=poles` and `TAPS=none`. How many get home on tiers 1 and 2, the lowest and highest of day and night. It never plays on tier 0, since Bend is `tough`:

| Hand and taps | Careful | Clumsy | Reckless | Kettle home |
|---|---|---|---|---|
| Bat | 95% to 99% | 85% to 98% | 79% to 97% | 49% to 91% |
| Bat, taps left shut | 96% to 100% | 85% to 97% | the same, they never open one | 49% to 91% |
| Poles | 52% to 73% | 43% to 63% | 46% to 63% | 22% to 57% |
| Poles, taps left shut | 51% to 64% | 44% to 59% | the same | 21% to 54% |

They bring home about 4.4 food, 0.6 parts by day and 1.3 by night with the bat. **With the bat, bots do as well without the taps**: careful and clumsy ones get home 95% of the time either way, and are done about 6 turns sooner without. With the poles, taps help the careful ones (67% against 59%) and hardly the clumsy ones (54% against 53%). Nothing you find depends on a tap. With 60 raids each, poles, coat and 2 soups got 30% to 77% home with 2 foam bottles, and 42% to 83% with 2 marbles. Bots see every zombie, so hiding is worth little to them, and whether foam is worth it is for Matt to say. Every other raid came out exactly as before.

The solar farm, on 31 December 2026, with `npm run sim 150 farm`, and 100 raids per case for `GEAR=poles` and `TILT=none`. How many get home on tiers 1 and 2, the lowest and highest of day and night:

| Hand and controls | Careful | Clumsy | Reckless | Panel home (careful) |
|---|---|---|---|---|
| Bat | 95% to 100% | 87% to 97% | 53% to 94% | 75% to 91% |
| Bat, controls left alone | 89% to 100% | 82% to 97% | the same, they never work one | 24% to 47% |
| Poles | 81% to 97% | 70% to 93% | 47% to 72% | 59% to 77% |
| Poles, controls left alone | 72% to 93% | 67% to 83% | the same | 2% to 32% |

They bring home about 4.6 scrap, 1 part by day and 1.6 by night with the bat. **Tilting is worth its turn**, unlike Bend's taps: with the bat, careful bots bring the panel home about 9 times in 10 by day with it and 3 in 10 without, and are done 45 turns sooner. By night it's 3 in 4 against 2 in 5. One control per raid is usually enough. At 90 to 115 turns it's longer than Bend's raids (55 to 90). Every other raid came out exactly as before.

The dance hall, on 31 December 2026, with 30 raids per case, so give or take 10 points. `LINE=none` makes bots ignore the line. How many get home on tiers 1 and 2, the lowest and highest of day and night:

| Hand and line | Careful | Clumsy | Reckless |
|---|---|---|---|
| Bat | 97% to 100% | 80% to 93% | 27% to 70% |
| Bat, never in line on purpose | 67% to 93% | 53% to 63% | 27% to 70% |
| Poles | 83% to 100% | 47% to 77% | 43% to 57% |

**Dancing pays**, for careful and clumsy ones alike. They take 55 to 75 turns, 13 to 18 of them in step, and bring home about 1.8 parts by day and 2.2 by night, counting the coat check's 2. Careful ones have the key 93% to 100% of the time.

**Bots do far better than people.** They know every rule and see every zombie. When they got home about half the time, Matt never did. Trust what he says over these numbers, and use them to compare one version with another.
