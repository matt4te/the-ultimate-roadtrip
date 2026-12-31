# Wren's friendship

Winning her over is in `raids.md`. How she works on the car, and where she stands, is under "Wren at camp" in `foundations.md`, and her workbench has a section there too. This is how you get closer once she's at your camp (`trip.wren` is 3).

It's the same as Moose's (see "The friendship" in `moose.md`), as `wren` in `COMPANIONS`. Her words are in `src/talks/wren.ts`, and her panel is `FRIEND` in `src/wren.ts`, with wrenches in place of paw prints (`mark`) and “A plate of food” for a snack (`snack`).

- `trip.friends.wren` is hers. A save without it starts at level 1.
- Points come from talks, plates of food, and what she builds you, each once a half-day. She can't come on raids. `builtYou()` in `src/rules/friends.ts` gives the point for building, and keeps its half-day in `built`. `make()` calls it for the workbench, and `fit()` for the car, but only at camp: a garage in town is somebody else's work. Cumin's helmet counts for both of them.
- Portland opens level 2, which takes 8 points. The rest are `null` in `opens`, so nothing adds up past it, no "!" shows and she takes no food. **To open level 3:** its story in `STORIES`, its card in `FRIEND.cards`, then the town in `opens`. What she leaves from then on is in `docs/DESIGN.md`.
- From level 2 she leaves scrap one sleep in four. `morning()` in `src/talks/left.ts` puts what everybody left in words. When that's too long for the strip, it only says who left what.
- `bench` on a talk keeps it for where the workbench is up. It comes first, like `fitted`. `still` does the same for once the still is built.

## Tapping her
`openWren()` decides what comes first:
1. Her bike's grade, if it has none.
2. In Bend, what she gives you for the first alarm clock (`giftWaits()`, in `Camp.ts`).
3. In Bend, the kettle, if you have the parts for the still, once each half-day (also in `Camp.ts`).
4. The sidecar's menu, if you have its parts, once each half-day. After that she talks as usual.
5. The talk, or a story. While there's any work on the car, it has a button for the menu (`job` in `openFriend()`), but not during a story.

- `wantsYou()` is when the bubble is a "!": the grade, the sidecar, the kettle, or a story. Otherwise it shows that she has something to say. Building at the workbench can make a story ready without the scene starting again, so `benchMade()` looks again (`wrenBubble()`).
- Her everyday lines (`everyday()`) are what she says once you've talked.

## What her lines may not say
- Why she watches the road, or that she's waiting for anybody.
- Before her story at level 2, that Kevin is a wrench. Until then she talks about him as a person.

`check.ts` looks for both in her talks.

## Practice links
All with `?at=camp&town=portland`:
- `&bird=1` to `5`: how close you are to Wren (Dad calls her the bird), which also means that she has joined, with an A. `&ready` fills it up, so at 1 she has her story to tell. With `&friend=` and `&dog=` it does the same for them.
- `&bird=1&parts=3`: she brings up the sidecar first. Add `&fitted=sidecar` to go straight to the talk.
- `&bird=2&fitted=sidecar&seed=1`, then rest: she leaves you scrap.
- `&town=bend&bird=1&gifted&fitted=sidecar&scrap=5&parts=5`: the workbench brings her closer too.
