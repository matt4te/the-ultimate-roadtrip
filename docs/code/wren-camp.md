# Wren's friendship

Winning her over is in `raids.md`. How she works on the car, and where she stands, is under "Wren at camp" in `foundations.md`, and her workbench has a section there too. This is how you get closer once she's at your camp (`trip.wren` is 3).

It's the same as Moose's (see "The friendship" in `moose.md`), as `wren` in `COMPANIONS`. Her words are in `src/talks/wren.ts`, and her panel is `FRIEND` in `src/wren.ts`, with wrenches in place of paw prints (`mark`) and “A plate of food” for a snack (`snack`).

- `trip.friends.wren` is hers. A save without it starts at level 1.
- Points come from talks, plates of food, and what she builds you, each once a half-day. She can't come on raids. `builtYou()` in `src/rules/friends.ts` gives the point for building, and keeps its half-day in `built`. `make()` calls it for the workbench, and `fit()` for the car, but only at camp: a garage in town is somebody else's work. Cumin's helmet counts for both of them.
- Portland opens level 2, which takes 8 points, and Bend level 3, which takes 14. The rest are `null` in `opens`, so nothing adds up past it, no "!" shows and she takes no food. **To open level 4:** its story in `STORIES`, its card in `FRIEND.cards`, then the town in `opens`. What she leaves from then on is in `docs/DESIGN.md`.
- From level 2 she leaves scrap one sleep in four. From level 3, one time in three it's a gadget she was “only testing”: an alarm clock or marbles (`Tested`), or scrap if you have `MAX_GADGETS` of that one.
- `leftTonight()` says what everybody leaves. Ask it before `sleep()`, not after: by then the gadget is with your things, and a second one would read as scrap. `morning()` in `src/talks/left.ts` puts what everybody left in words. When that's too long for the strip, it only says who left what.
- `bench` on a talk keeps it for where the workbench is up. It comes first, like `fitted`. `still` does the same for once the still is built. `from: 3` keeps one for after that level's story, and those come next, before the town's.

## Tapping her
`openWren()` decides what comes first:
1. Her bike's grade, if it has none.
2. In Bend, what she gives you for the first alarm clock (`giftWaits()`, in `Camp.ts`).
3. In Bend, the kettle, if you have the parts for the still, once each half-day (also in `Camp.ts`).
4. In Burns, the new car, if you have its key and parts, once each half-day (`toSuv()` in `Camp.ts`).
5. The menu, if you have what the sidecar takes, or in Burns the solar sidecar, once each half-day (`roadJob()`). In Burns Dad's call comes before her, once the panel is home. After that she talks as usual.
6. The talk, or a story. While there's any work on the car, it has a button for the menu (`job` in `openFriend()`), but not during a story.

- `wantsYou()` is when the bubble is a "!": the grade, the sidecar, the kettle, the new car, or a story. Otherwise it shows that she has something to say. Building at the workbench can make a story ready without the scene starting again, so `benchMade()` looks again (`wrenBubble()`).
- Her everyday lines (`everyday()`) are what she says once you've talked.

## Scenes with Cumin and Moose
Words and moves: `ERRANDS` in `src/talks/errands.ts`, with what the strip says while each waits in `WAITS`. When: `src/rules/errands.ts`. Playing one: `src/errands.ts`. They work like Moose and Cumin's own (see `cumin-camp.md`), with a count of their own.
- `trip.errands` holds the half-day you saw each one. They come in order, once each, so only add to the end. A save without it has seen none.
- `errandDue()`: by day, once all three live at camp, Moose talks, her bike has its grade, and she's at the scene's level (`ERRAND_LEVELS`). At least two days after her last one, and never on the same day as one of Moose and Cumin's: theirs go first.
- A wrench lies by her toolbox while one waits, and Cumin stays awake. Tapping it plays the scene, a tap for each line. It's saved after the last line, so closing the game halfway means seeing it again. None wait while you're being shown a new camp, or in the rain, when Moose stays under cover.
- `bringWrench()` in `Camp.ts` hides the usual Moose, Wren and bubbles, and uses pictures of its own, since he may be in the basket or asleep. Everybody goes back to their place at the end (`home`).
- `byWren()` finds two free tiles by her for whoever brings her something.
- **To add one:** its lines in `ERRANDS`, a line in `WAITS`, and its level in `ERRAND_LEVELS`. Anything new they do is a `does`, played in `src/errands.ts`.

## What her lines may not say
- Why she watches the road, or that she's waiting for anybody.
- Before her story at level 2, that Kevin is a wrench. Until then she talks about him as a person.
- Before her story at level 3, the big rig. It's shopping, and that's all it is.

`check.ts` looks for all three.

## Practice links
All with `?at=camp&town=portland`:
- `&bird=1` to `5`: how close you are to Wren (Dad calls her the bird), which also means that she has joined, with an A. `&ready` fills it up, so at 1 she has her story to tell. With `&friend=` and `&dog=` it does the same for them.
- `&bird=1&parts=3`: she brings up the sidecar first. Add `&fitted=sidecar` to go straight to the talk.
- `&bird=2&fitted=sidecar&seed=1`, then rest: she leaves you scrap.
- `&town=bend&bird=1&gifted&fitted=sidecar&scrap=5&parts=5`: the workbench brings her closer too.
- `&town=bend&gifted&bird=2&ready`: the story at level 3.
- `&town=bend&gifted&bird=3&talk=borrowed` (or `bolt`, `list`, `testing`, `practice`, `deer`; with `&time=night` also `horn` and `pillow`): that conversation is next. It works for all of hers, by their id, at the right time and level.
- `&town=bend&gifted&bird=3&time=night&seed=2`, then sleep: an alarm clock. `&seed=4`: marbles, and `scrap` with `&marbles=2`. `&seed=370&friend=2&dog=2`: all three leave you something.
- `&town=bend&gifted&errand=1`: the first scene with Cumin and Moose is waiting. `2`: the second. `3`: you've seen both. Also in Portland and Burns.
