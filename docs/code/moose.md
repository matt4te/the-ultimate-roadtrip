# Moose

Rules: `src/rules/moose.ts` for winning him over, `src/rules/pal.ts` for raids with him. His words and cards: `src/moose.ts`. Drawing: `paintMoose()` and the rest under "Moose" in `src/art.ts`.

`trip.moose` is how far you've got: 0 not met, 1 glimpsed, 2 took your gift, 3 won over. Milestones use it too, so keep its name and meaning.

## The story his words tell
You were travelling together, and the outbreak split you up in Forks. So you know him on sight, and Dad, who sees both your trackers, asks about him from the first call. He's mad at Dad, whose idea the trip was, and happy to see you. The first radio lines and the scene of finding camp in `src/towns/forks.ts`, the hints in `src/milestones.ts`, his cards in `src/moose.ts` and his stories in `src/talks/moose.ts` all tell it.

## Winning him over, in a raid
- `setOut()` puts `trip.moose` in the raid's setup until he's won over. A raid without it, such as one begun before he existed, has no Moose and plays out as before. That's why adding him didn't raise `RAID_RULES`. **Changing his rules now does have to raise it**, like any other raid rule.
- `r.moose` goes up when a step is done, and `comeBack()` keeps it, won or lost. `r.cat` is where he is, and null once he's gone for that raid.
- He's added last, with dice of his own, so he changes nothing about a site. `check.ts` tests that, and `npm run sim` came out the same before and after.
- By day he's at the plan's `den`, in the stock room below a wall, where his gap is drawn. A new site needs a `den` in each of its plans, and then he turns up there too. By night he prowls everywhere else, and stops to watch once you're in sight.
- He's in nobody's way: `slipAside()` moves him off a tile someone steps on. The gift is an act of its own (`gift`). Walking into him with food asks first, and "Keep it" just walks on.
- `mooseTurn()` comes after everyone else's part of a turn. Steps 1 and 2: a noise makes him hide. Step 3: it only starts the count again.

## The scare
Zombies end the first two visits, but only on screen: `mooseScared()` in `src/scenes/Raid.ts` plays it after the `glimpse` or `gift` event, and the raid's rules know nothing of it. That's why it didn't raise `RAID_RULES`. Nothing it needs may change the raid: `groaner()` and `flees()` in `src/rules/moose.ts` only read it, and `check.ts` tests that.
- By day, an arm comes through the gap over his `den`, and he runs for the road, past you. Only where that wall is the back of the building (`den.y === 1`), since nobody can be seen behind it. The grocery's middle stock room has the shop all round it, so there it's a groan by day too.
- By night, `groaner()` groans: the nearest zombie that's up, or else the nearest sleeper. If it's out in the dark it shows for a moment, and he runs the other way.
- With everyone dead, the groan comes from outside, past the road, and no zombie shows. The visit counts as usual.

## Along on a raid
`trip.mate` is who comes, picked from the row of faces on the raid's card in town and kept (see "Cumin along" in `raids.md`). If it's him, `setOut()` puts `withMoose` in the raid's setup, and he's `r.pal` (never `r.cat`, which is him before he's won over). A raid without it plays out as before, so adding this didn't raise `RAID_RULES`. **Changing `pal.ts` now does.**
- `palTurn()` comes last in a turn. He takes the tile you just left, or the nearest free one (`heel()`, `nearYou()`, which Cumin uses too). Zombies ignore him and walk onto his tile, so he moves off it.
- `senses()` is `lit()` plus what he sees at night: 7 tiles, not through walls, only while he's at your side. The screen shows those zombies and their red tiles faintly. Use `lit()` for what only the flashlight shows, such as cans.
- The act `fetch`, once a raid, from beside a shut stock room door (`canFetch()`): he's gone 6 turns and brings food, scrap or a part from the crates. It leaves its crate as he's sent, so nothing is found twice. If your bag is full he holds it until there's room. Leaving before he hands it over loses it.
- At the cannery he goes into the sealed crate beside you instead (`hasGap()`, `within()`), and brings what's in it. It's left open and empty.
- At the docks he jumps to the boat adrift, from the planks beside it.
- At the film museum, by night, he knows which figures near you are real (`figuresTurn()` in `src/rules/figures.ts`).
- Any noise but the saw and barking makes him hide for 4 turns, or adds 4 if he's in the stock room.
- In the bookstore he doesn't bolt at the wheels of a shelf, or he'd never be there. There's nothing for him to fetch.
- Balance on 2026-12-28, with `MOOSE=1 npm run sim 150`: full raids bring home the same as without him. `MOOSE=grab`, where bots only send him in and leave: 1 part at the gas station in about half the turns (a full raid by day gets 2.2).

## The friendship
Made for every companion: rules in `src/rules/friends.ts`, the panel in `src/friends.ts`, and each one's words in `src/talks/`. Moose is the first. What's different for Cumin is in `cumin-camp.md`, and for Wren in `wren-camp.md`.
- `trip.friends.moose` holds his level (1 to 5), the points towards the next one, the half-day of the last conversation and the last snack, and the conversations you've had, by id. A save without it starts at level 1. It means nothing until he's won over (`joined()`).
- Points come from `talked()`, `feed()` and, for a raid with him, `comeBack()`. `closer()` adds them only while the next level is open (`canGrow()`: `opens` in `BONDS` says which town opens each). Points past a full level are lost, on purpose. Not those of `headStart()`, for the heater in the car (`HEATER_PUSH`): what doesn't fit counts for the next level, and waits if that one isn't open yet. So `points` can be more than `needed()`.
- With enough points he's `isReady()`: a "!" over him, and tapping him tells the level's story. `levelUp()` comes at its end, so closing it halfway only means hearing it again.
- `nextTalk()` picks the conversation: one about something new in the car (`fitted`) first, then this town's, then new ones in the order of the list, then the one from longest ago. `until` is the last town where it still makes sense: he doesn't say Dad can't hear you once he can. A new one needs an id of its own, and an id can never change. `check.ts` tests that they fit and that he likes one reply in each.
- `sleep()` puts what he leaves (`leftFor()`) in the stash. How often, and from what, is `gives` in `BONDS`. It hangs on the trip's seed and the time, so trying again changes nothing.
- From level 4 he leaves something one sleep in two, instead of one in three.
- **To open level 5:** write its story in `STORIES` and its card in `MOOSE.cards` (`src/moose.ts`), then put the town in `opens`.
- **A new companion:** add them to `Companion`, `COMPANIONS`, `BONDS` and `newTrip()`, write a file in `src/talks/` and a `FriendLook`, and call `openFriend()` from the camp.

## At camp
Once he's back, he doesn't talk until you've heard Dad's call about it (`holds(t, 'moose')`, in `src/rules/calls.ts`).

`seat()` finds a free tile that blocks nothing and that you can walk up to: by the radio at level 1, halfway to the tent at 2, and by the tent from 3. It isn't part of the camp's layout, so old camps stay as they were. `inBasket()` says when he naps in the bike instead. Once Cumin is there, he gives up the basket and sits nearer and nearer to him: see `cumin-camp.md`.

## The book from the bookstore
Once you've won at Portland's bookstore, its book lies at every camp from then on, and Moose sleeps on it. Rules: `src/rules/book.ts`. Drawing and words: `paintBookFlat()` and `ON_BOOK` in `src/bookstore.ts`, and `paintMooseAsleep()` in `src/art.ts`.
- `hasBook()` reads `winsAt()`, so the save holds nothing about it. `asleepOnBook()`: always until your second win there, so nobody misses it when it's new, and after that two half-days in three.
- It lies on his own tile, so it's never in the way and goes wherever he sits, nearer to Cumin too. Asleep, he leaves the bike's basket for it. Awake, he sits on it, or by day he's in the basket and it lies on his `seat()` by itself, and you can tap it.
- Being asleep hides nothing: his bubble and "!" show, a tap opens the usual panel, and for a scene with Cumin he sits up (`moose-up`). His lines on it come before the camp's own.
- In the car, out of the rain, there's no book to see.
- Practice links: `?at=camp&town=portland&seed=5&book` (add `&scene=7` for right beside Cumin), `&book=2` for two wins, so he isn't always on it: with `&scene=3` he's awake on it, and with `&cards` he's in the basket.

## In the rain
Where a town has `rain`, he's never out in it. Only pictures: no raid rule knows of it, so `RAID_RULES` stayed as it was.
- At camp, `restsAt()` in `src/rules/moose.ts` says where: in the car by day, and by night too until level 3. From then on he's by your tent at night, on his usual `seat()`, under `paintTarp()`. A rainy town whose camp has no car with a `moose` picture (`camp.car` in its file) gets the tarp.
- In the car he's on the first of its two tiles: that one talks to him, and the other is about the car. His lines there are `car` in the town's `moose` lines, `open` until its last job, the doors, is done, and `shut` after.
- On a raid, `inPack()` in `pal.ts` says when he's in your backpack: until you're both on indoor rows (`inside` in `SITES`). `pal.at` stays a step behind you all the while.

## Practice links
In the rain: `?at=camp&town=aberdeen&friend=1` (in the car; add `&car=4` for doors), `?at=camp&town=aberdeen&friend=3&time=night` (under the tarp), and `?at=raid&site=cannery&seed=5&friend=1` (in your backpack: up twice, right, then up twice to go in).

`&moose=0` to `3`: how far you've got. One swipe from each of the first two meetings (these only hold for the current rules):

| | Glimpse, `&moose=0` | Gift, `&moose=1` |
|---|---|---|
| Gas station, day | `?at=raid&seed=53&moose=0&did=NNESEEEENENNWNNN`, left | `?at=raid&seed=53&moose=1&did=NNESEEEENENNWNNNWNNN`, up |
| Gas station, night | `?at=raid&time=night&seed=13&moose=0&did=NN`, up | `?at=raid&time=night&seed=13&moose=1&did=NNNNNNE`, up |
| Grocery, day | `?at=raid&site=grocery&seed=22&moose=0&did=WNNNNENE..NNWNWNEEENNEN`, right | `?at=raid&site=grocery&seed=22&moose=1&did=WNNNNENE..NNWNWNEEENNENENN`, up |
| Grocery, night | `?at=raid&site=grocery&time=night&seed=58&moose=0&did=ENNN`, up | `?at=raid&site=grocery&time=night&seed=58&moose=1&did=ENNNNENN`, up |

`?at=raid&site=grocery&seed=9&moose=0&did=ENENNSSWWWNWNN.E..W.E.WWWNNNNNENNNEEE`, then down, is the groan by day. Others: `?at=raid&site=grocery&time=night&seed=8&moose=2` (blink), `?at=raid&time=night&seed=3&moose=3` (along, seeing in the dark), `?at=raid&seed=2&moose=3` (along by day; the stock room door is up the left side), `&with=nobody` or `&bring=0` to leave him behind, and `?at=camp&moose=3&bike=3` (in the basket).

`&friend=1` to `5`: how close you are, which also wins him over. `&ready` fills it up, so he has something to tell you if this town opens the next level: `?at=camp&friend=1&ready`, `?at=camp&town=aberdeen&friend=2&ready` and `?at=camp&town=astoria&friend=3&ready`. `?at=camp&town=astoria&friend=3&fitted=heater`: what he says about the heater. `?at=camp&friend=2&seed=4`, then rest: he leaves you scrap.
