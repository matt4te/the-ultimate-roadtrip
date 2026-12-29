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

## Along on a raid
`trip.bring` is whether he comes, set on the raid's card in town and kept. `setOut()` then puts `withMoose` in the raid's setup, and he's `r.pal` (never `r.cat`, which is him before he's won over). A raid without it plays out as before, so adding this didn't raise `RAID_RULES`. **Changing `pal.ts` now does.**
- `palTurn()` comes last in a turn. He takes the tile you just left, or the nearest free one (`besideYou()`). Zombies ignore him and walk onto his tile, so he moves off it.
- `senses()` is `lit()` plus what he sees at night: 7 tiles, not through walls, only while he's at your side. The screen shows those zombies and their red tiles faintly. Use `lit()` for what only the flashlight shows, such as cans.
- The act `fetch`, once a raid, from beside a shut stock room door (`canFetch()`): he's gone 6 turns and brings food, scrap or a part from the crates. It leaves its crate as he's sent, so nothing is found twice. If your bag is full he holds it until there's room. Leaving before he hands it over loses it.
- At the cannery he goes into the sealed crate beside you instead (`hasGap()`, `within()`), and brings what's in it. It's left open and empty.
- Any noise makes him hide for 4 turns, or adds 4 if he's in the stock room.
- Balance on 2026-12-28, with `MOOSE=1 npm run sim 150`: full raids bring home the same as without him. `MOOSE=grab`, where bots only send him in and leave: 1 part at the gas station in about half the turns (a full raid by day gets 2.2).

## The friendship
Made for every companion: rules in `src/rules/friends.ts`, the panel in `src/friends.ts`, and each one's words in `src/talks/`. Moose is the first.
- `trip.friends.moose` holds his level (1 to 5), the points towards the next one, the half-day of the last conversation and the last snack, and the conversations you've had, by id. A save without it starts at level 1. It means nothing until he's won over (`joined()`).
- Points come from `talked()`, `feed()` and, for a raid with him, `comeBack()`. `closer()` adds them only while the next level is open (`canGrow()`: `opens` in `BONDS` says which town opens each). Points past a full level are lost, on purpose.
- With enough points he's `isReady()`: a "!" over him, and tapping him tells the level's story. `levelUp()` comes at its end, so closing it halfway only means hearing it again.
- `nextTalk()` picks the conversation: this town's first, then new ones in the order of the list, then the one from longest ago. A new one needs an id of its own, and an id can never change. `check.ts` tests that they fit and that he likes one reply in each.
- `sleep()` puts what he leaves (`leftFor()`) in the stash. It hangs on the trip's seed and the time, so trying again changes nothing.
- **To open level 4 or 5:** write its story in `STORIES` and its card in `MOOSE.cards` (`src/moose.ts`), then put the town in `opens`.
- **A new companion:** add them to `Companion`, `COMPANIONS`, `BONDS` and `newTrip()`, write a file in `src/talks/` and a `FriendLook`, and call `openFriend()` from the camp.

## At camp
Once he's back, he doesn't talk until you've heard Dad's call about it (`holds(t, 'moose')`, in `src/rules/calls.ts`).

`seat()` finds a free tile that blocks nothing: by the radio at level 1, halfway to the tent at 2, and by the tent from 3. It isn't part of the camp's layout, so old camps stay as they were. `inBasket()` says when he naps in the bike instead.

## Practice links
`&moose=0` to `3`: how far you've got. `?at=raid&time=night&seed=13&moose=0` (glimpse), the same with `&moose=1` (gift), `?at=raid&site=grocery&time=night&seed=8&moose=2` (blink), `?at=raid&time=night&seed=3&moose=3` (along, seeing in the dark), `?at=raid&seed=2&moose=3` (along by day; the stock room door is up the left side), `&bring=0` to leave him behind, and `?at=camp&moose=3&bike=3` (in the basket).

`&friend=1` to `5`: how close you are, which also wins him over. `&ready` fills it up, so he has something to tell you if this town opens the next level: `?at=camp&friend=1&ready` and `?at=camp&town=aberdeen&friend=2&ready`. `?at=camp&friend=2&seed=4`, then rest: he leaves you scrap.
