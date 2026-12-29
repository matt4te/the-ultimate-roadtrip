# Moose

Rules: `src/rules/moose.ts` for winning him over, `src/rules/pal.ts` for raids with him. His words and cards: `src/moose.ts`. Drawing: `paintMoose()` and the rest under "Moose" in `src/art.ts`.

`trip.moose` is how far you've got: 0 not met, 1 glimpsed, 2 took your gift, 3 won over. Milestones use it too, so keep its name and meaning.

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

## At camp
`seat()` finds a free tile by the radio that blocks nothing. It isn't part of the camp's layout, so old camps stay as they were. `inBasket()` says when he naps in the bike instead.

## Practice links
`&moose=0` to `3`: how far you've got. `?at=raid&time=night&seed=13&moose=0` (glimpse), the same with `&moose=1` (gift), `?at=raid&site=grocery&time=night&seed=8&moose=2` (blink), `?at=raid&time=night&seed=3&moose=3` (along, seeing in the dark), `?at=raid&seed=2&moose=3` (along by day; the stock room door is up the left side), `&bring=0` to leave him behind, and `?at=camp&moose=3&bike=3` (in the basket).
