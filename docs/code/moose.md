# Moose

Rules: `src/rules/moose.ts`. His words and cards: `src/moose.ts`. Drawing: `paintMoose()` and the rest under "Moose" in `src/art.ts`.

`trip.moose` is how far you've got: 0 not met, 1 glimpsed, 2 took your gift, 3 won over. Milestones use it too, so keep its name and meaning.

## In a raid
- `setOut()` puts `trip.moose` in the raid's setup until he's won over. A raid without it, such as one begun before he existed, has no Moose and plays out as before. That's why adding him didn't raise `RAID_RULES`. **Changing his rules now does have to raise it**, like any other raid rule.
- `r.moose` goes up when a step is done, and `comeBack()` keeps it, won or lost. `r.cat` is where he is, and null once he's gone for that raid.
- He's added last, with dice of his own, so he changes nothing about a site. `check.ts` tests that, and `npm run sim` came out the same before and after.
- By day he's at the plan's `den`, in the stock room below a wall, where his gap is drawn. A new site needs a `den` in each of its plans, and then he turns up there too. By night he prowls everywhere else, and stops to watch once you're in sight.
- He's in nobody's way: `slipAside()` moves him off a tile someone steps on. The gift is an act of its own (`gift`). Walking into him with food asks first, and "Keep it" just walks on.
- `mooseTurn()` comes after everyone else's part of a turn. Steps 1 and 2: a noise makes him hide. Step 3: it only starts the count again.

## At camp
`seat()` finds a free tile by the radio that blocks nothing. It isn't part of the camp's layout, so old camps stay as they were. `inBasket()` says when he naps in the bike instead.

## Practice links
`&moose=0` to `3`: how far you've got. `?at=raid&time=night&seed=13&moose=0` (glimpse), the same with `&moose=1` (gift), `?at=raid&site=grocery&time=night&seed=8&moose=2` (blink), and `?at=camp&moose=3&bike=3` (in the basket).
