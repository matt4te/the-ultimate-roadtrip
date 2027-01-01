# Cumin at camp

Winning him over is in `src/rules/cumin.ts`, and raids with him are in `raids.md`. This is what happens once he's yours (`trip.cumin` is 3).

## His friendship
It's the same as Moose's (see "The friendship" in `moose.md`), as `cumin` in `COMPANIONS`. His words are in `src/talks/cumin.ts`, and his portrait and cards are `CUMIN` in `src/cumin.ts`.
- `trip.friends.cumin` is his. A save without it starts at level 1. Points come from talks, snacks and raids he came on (`comeBack()`).
- Astoria opens level 2, which takes 8 points. The rest are `null` in `opens`. **To open the next:** its story in `STORIES`, its card in `CUMIN.cards`, then the town in `opens`.
- Wren's helmet for him is worth `HELMET_PUSH` points, as the heater was for Moose. He wears it wherever he's drawn ("Wren at camp" in `foundations.md`).
- `below` on a talk drops it from that level on: he's only scared of the tent at level 1.
- From level 2 he leaves you something one sleep in four. Two times in three it's `silly`: only words (`LEFT_SILLY`), and nothing in the stash.

## Scenes with Moose
Words and moves: `SCENES` in `src/talks/together.ts`. When: `src/rules/together.ts`. Playing one: `src/together.ts`.
- `trip.scenes` holds the half-day you saw each one. They come in order, once each, so only add to the end.
- `sceneDue()`: by day, once Moose talks, and at least two days after the last (`SCENE_EVERY`).
- A ball bounces by Cumin while one waits. Tapping it plays the scene, a tap for each line. A tap goes to whichever is nearest: the ball, Cumin or Moose. It's saved at the end, so closing the game halfway means seeing it again.
- A line has to fit on two rows of the strip, above "Tap to go on": 92 letters with the name. `check.ts` tests that.
- A new move needs a case in `next()` in `src/together.ts`. `rest()` puts everyone back before each line.

## How near they sit
**No line in the game may mention it.** `nearness()` goes from 0 to 3: one for every other scene, from the next half-day on, and one for Cumin's story.
- At 0 Moose sits where he always does. From 1 he gives up the bike's basket, and `sitBy()` puts him 3, 2, then 1 step away, in the same row if there's room. At 3 he leans in a little.
- `dogSeat()` picks a tile for Cumin that has room beside it, so there's always a place for Moose. He keeps out from behind the car and the still (`behindCar()` in `src/rules/camp.ts`), where you'd only see his head.
- Not in a town where it rains: there Moose stays under cover.

## In Bend
He sleeps in an inner tube by day (`camp.dogBed` in the town's file), unless a ball waits, and sits in it otherwise. Moose's seat isn't changed by it.

## Practice links
All with `?at=camp&town=astoria`:
- `&dog=1` (or `2`): how close you are to Cumin, which also makes him yours. `&ready` with it fills it up, so he has his story to tell. With `&friend=` it does the same for Moose, and with both, for both.
- `&scene=1` to `6`: that scene is waiting, and you've seen those before it. `7`: you've seen them all, and Moose sits as near as he gets.
- `&seed=27&dog=2&friend=2`, then rest: both leave you something.
