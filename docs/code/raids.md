# Raids

Rules: `src/rules/raid.ts`. Screen: `src/scenes/Raid.ts`. Bots: `scripts/bot.ts`.

## How a raid is saved
Only its seed, its conditions, and the list of what you did (`RaidLog` in `src/rules/trip.ts`). Loading plays it again from the start. So:
- **Any change to the rules or the layouts must raise `RAID_RULES`.** A raid under way from older rules is then called off and its food given back.
- Nothing in the rules may be random except through `dice()`.
- Every act is saved before it's shown, and so is the end of a raid, so closing the game undoes nothing.

## A turn
1. You act. A step, a wait, a throw, a hit, or finding something takes a turn. Dropping things, bumping into walls, and searching something empty don't.
2. Any zombie whose view you're now in spots you. The red tiles are exactly these views, so what's shown is what counts.
3. The zombies move, except those that just spotted you. They move every other turn. Those hurrying to a bottle move every turn, and at night so do all that are after something.
4. Every so often another arrives. Then they look again.

## Zombies
- `calm`: paces or stands and turns. Sees a cone ahead: 4 tiles by day, 2 at night. Blind to the side and behind.
- `curious`: walks to a noise, looks around, then calms down.
- `lured`: curious because of a bottle, which carries 9 tiles. Sees only 1 tile ahead until it calms down. One that is chasing falls for it only while it can't see you. One shut in the stock room does not react.
- `chase`: sees all around, 2 tiles farther. Bites when it moves while next to you, then needs a moment. Loses you after 4 of its moves without seeing you, and goes to `search`.
- `knows`: it saw you get into a hiding place, so hiding doesn't help.
- `braced`: a shove with a broken bat won't move it again for 8 turns. Without this you could hold off a crowd for ever.

## The site
Three plans in `PLANS`, mirrored or not, with random tires, loot and zombies. `fairRaid()` rejects any where something can't be reached, the stock room is open without power, or you're seen at the start. There's always one fuse in the front, and one food.

## Balance
`npm run sim` (or `npm run sim 1000`) on 2026-12-28, 600 raids each:

| | Gets home | Parts when it does |
|---|---|---|
| Day, careful | 56% | 0.9 |
| Day, reckless | 45% | 1.3 |
| Night, careful | 50% | 1.3 |
| Night, reckless | 26% | 1.7 |

The bots never hide or throw, so a person should do better. Careful should always beat reckless, night should pay more than day, and `stuck` should be close to 0.
