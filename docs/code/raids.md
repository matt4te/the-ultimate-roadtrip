# Raids

Rules: `src/rules/raid.ts`. Screen: `src/scenes/Raid.ts`. Bots: `scripts/bot.ts`.

## How a raid is saved
Only its seed, its conditions, and the list of what you did (`RaidLog` in `src/rules/trip.ts`). Loading plays it again from the start. So:
- **Any change to the rules or the layouts must raise `RAID_RULES`.** A raid under way from older rules is then called off and its food given back.
- Nothing in the rules may be random except through `dice()`.
- Every act is saved before it's shown, and so is the end of a raid, so closing the game undoes nothing.

## What you bring
Every raid starts with 3 free bottles, a fresh 10-hit bat and a bag for 5. `kit` in the raid's setup adds to that: `bottles` (bought ones, `trip.bottles`), `hits` and `room` (upgrades, `trip.gear`). `kitOf()` in `trip.ts` works it out as you set out, and it's saved with the raid. No `kit` means nothing extra, so bots and older raids needn't give one.
- The bag's size is `r.room`, not `BAG`.
- The free bottles go first. Bought ones you didn't throw come home with you, won or lost. Found ones stay behind.
- Practice links: `&bottles=2&gear=bat,bag`.

## A turn
1. You act. A step, a wait, a throw, a hit, or finding something takes a turn. Dropping things, bumping into walls, and searching something empty don't.
2. Any zombie whose view you're now in spots you. The red tiles are exactly these views, so what's shown is what counts.
3. The zombies move, except those that just spotted you. They move every other turn, those hurrying to a bottle every turn, and at night those after something two turns in three. So you can always outrun a chaser.
4. Every so often another arrives (every 50 turns, 40 at night, up to `tier` + 1 of them). Then they look again.

## Zombies
- `calm`: paces or stands and turns. Sees a cone ahead: 4 tiles by day, 2 at night. Blind to the side and behind.
- `curious`: walks to a noise, looks around, then calms down.
- `lured`: curious because of a bottle, which carries 9 tiles. Sees only 1 tile ahead until it calms down. Works on chasers too, unless they're next to you. One shut in the stock room doesn't react.
- `chase`: sees all around, 1 tile farther. Bites when it moves while next to you, then is stunned for 3 turns. Loses you after 3 of its moves without seeing you, and goes to `search`.
- `knows`: it was right next to you when you got into a hiding place, so hiding doesn't help. Every other chaser loses you and wanders off.
- `braced`: a shove with a broken bat won't move it again for 8 turns. Without this you could hold off a crowd for ever.

## The site
Three plans in `PLANS`, mirrored or not, with random tires, loot and zombies. The whole bottom row is the road, and you can leave from any of it. `fairRaid()` rejects any site where:
- one zombie could cut you off (`chokes()`), with the stock room shut or open. Every room needs two ways in
- something can't be reached, the stock room is open without power, or you're seen at the start

There's always one fuse in the front, and one food.

## How hard it is
`tier` comes from raids won (`tierFor` in `trip.ts`): 0 until the first win, 1 until the third, then 2. It adds zombies and arrivals, and at 2 a guard in the stock room. `&wins=3` on a practice link sets it.

## Throwing on a phone
While aiming, `Swipes.tapsOnly` makes a finger that slides count as a tap where it lifts. Without it, a slightly sloppy tap was read as a swipe and quietly cancelled the throw. Test touch with a finger that moves, not only with clicks.

## Balance
`npm run sim 150` on 2026-12-28 (the `clumsy` bot slips up on one turn in five):

| | Clumsy gets home | Reckless gets home | Ever cut off from the road (clumsy) |
|---|---|---|---|
| Tier 0, day / night | 100% / 100% | 100% / 99% | 3% / 7% |
| Tier 1, day / night | 100% / 99% | 99% / 97% | 11% / 9% |
| Tier 2, day / night | 100% / 99% | 99% / 93% | 23% / 18% |

**Bots do far better than people.** They know every rule and see every zombie. When they got home about half the time, Matt never did. Trust what he says over these numbers, and use them to compare one version with another.
