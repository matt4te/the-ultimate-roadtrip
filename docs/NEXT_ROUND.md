# Handoff for the next round

Written at the end of the round of 2026-12-28. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **The intro**, for new trips: a vacation in a rental car, a snack stop in Forks, zombies between you and Moose, a bike with a bent wheel, and the woods. Each scene replays until you tap. `/?at=intro` replays it.
- **Astoria's street**, by day and by night, with sea lions that move every half-day.
- **The docks raid**, with sea lions that bark, block the way and follow food.
- **The road to Astoria is open.** It's the end of the game for now: Cumin and his seat are marked "Later" in the list of milestones.

Nothing is unfinished on a branch.

## What Matt decided
- Sea lions go back to their spots after eating. The docks have no parts. Moose can jump to a boat that drifted off.
- The roadmap isn't updated until every session of the round is complete, follow-ups included. The skill has the checks.

## Still open
- Does barking matter enough? Bots that ignore it get home as often, and keep more food. Matt hasn't said how it feels.
- Does the intro run smoothly on his phone? The Mac's preview is too slow to tell.
- Which upgrades each town's shop sells, and what's only sold at night.

## Picks to lean toward
1. **The film museum raid.** Astoria has only one raid, and its parts are meant to be here. Mostly raid code: `src/rules/raid.ts`, `sites.ts`, `src/scenes/Raid.ts`. Until the mechanic's jobs are built, parts are only good for swapping.
2. **The shops.** Ordinary gear all day, goods that belong to the night, and upgrades of each town's own. Mostly `src/rules/shop.ts`, `src/scenes/Town.ts` and `src/towns/`. Matt chooses the upgrades first. If the save has to change, this is the pick that does it.

They share little: the museum needs only its card and its building on the street. Leave these for later:
- Cumin, until the museum is in: both rework the raid screen. `docs/code/raids.md` lists what he needs at the docks.
- Fish heads, the rod and the lamp, until the shops are settled.

## Coordinating
- The round was nearly closed when the first versions were live, while Matt was still asking for changes to the intro.
- Every session edits `scripts/check.ts`, and practice links make `src/save.ts` collide. Both conflicts were small. Tell the next session what to keep.
- Matt may tell a session to ship directly. That's fine if nobody else is shipping: check the result as usual.
