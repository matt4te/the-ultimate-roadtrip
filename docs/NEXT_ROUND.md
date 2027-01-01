# Handoff for the next round

Written at the end of the eighteenth round, on 2027-01-01. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Nothing is unfinished on a branch.
- **String, and all of Burns.** The ball of string, string on raids, the cans, the bottle on a string, the fire can, the drawstring, the foil blanket with its leash, and the solar tile. Live for real trips.
- **Boise's ride and camp,** on practice links only. Boise is in `TOWNS`, `closed`, and `AHEAD` is Twin Falls.

## What Matt decided
- **Learning by using:** the first raid after a new item is unlocked has one spot that only it gets you past. In Bend and Burns too, not only from Boise on. The details are under crafting in `docs/DESIGN.md`. He agreed with “most” of them, so show him the first one early.
- **A reminder to visit Bend's gear shop,** since Bend is a short stop.
- **String takes no room in the bag:** 1 piece by day and 2 by night, if you make it out. The cans rattle 3 times.

## The next round
What he finds while playing comes first. Otherwise, lean toward these two together:
1. **Learning by using,** in Bend and Burns, with the shop reminder. Ahead of Boise's raids, so those are built with it. It changes the raids and the save. Ten items may be too many for one session: one town first, then the other.
2. **Boise's street,** by day and night. Mostly files of its own. Both touch `Town.ts` and `check.ts` a little, and only the first changes the save.

**After that,** Boise's two raids. They can be built side by side if they agree who edits the shared raid files. Boise's potatoes have string now, so they can come once the raids are in. Portland's favors rework the trip and the street, so not beside either pick.

## Still waiting for his playtest
The list is under “Next playtest” in `ROADMAP.md`. Also:
- **Boise's drive:** he hasn't said how the steering feels, or what he thinks of the words.
- **Food in Burns:** the bots count on buying it. If it feels tight, the raids there bring more.
- **Losing the steering in the puddles** is the riskiest of the driving tricks, and the easiest to soften.
- **New sounds nobody has judged yet:** the rattle, the clonk, the fire can, the blanket and the tile, and all those from Bend and Burns before them.
- **Words:** most of Bend's, Burns' and Boise's, packing, and Wren's level 3.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **Raids under way have to survive a ship.** `scripts/raids-under-way.json` holds raids from before string, and `check.ts` replays them. Any change to how a raid plays out needs that test, or a higher `RAID_RULES`.
- **Burns' economy wasn't measured again** after the blanket and the tile. It was 8 raids before them.
- **Fire cans draw zombies only where a site is marked `desert`** in `src/rules/sites.ts`, so not in Boise.
- **Boise's goal “Reach the potato”** is in `LATER` in `src/rules/milestones.ts` until the launcher can be built.
- **The dead battery is a surprise.** `GIVEAWAY` in `check.ts` has the words that would spoil it.
- **Who sits where at camp** goes by `roomFor()` in `src/rules/camp.ts`. Someone new at camp also goes into the test “Nobody at camp is ever boxed in”.
- **Names in the code:** the toy car is `toy`, the bottle on a string `yoyo`, the solar tile `flash`, the blanket `foil`, Wren's scenes are `errands`, Moose and Cumin's are `scenes`, and Burns' road out is `Shade.ts`.

## Coordinating
- **Start every session before the round check.** The app refuses to start one while a scheduled check is running.
- **A yes to ship has to come from Matt in the session.** Checking the work before his yes, and reserving its turn, worked well again.
- **Let the next one take in `main` while the deploy still runs.** It saved a wait, and it only ships once the deploy has passed.
- **Keep bot runs short.** Matt had a long one stopped. Split them over processes, and run fewer raids first.
- **Links to the Mac only work on his home Wi-Fi.** Send him live ones after the ship.
- **To wait for a ship,** watch for the new commit on `main`, then use `gh run watch` with that commit's run. Right after a push, the newest run can still be the old one.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`, or a copy that iCloud made, such as “foundations 2.md”. Compare such a copy with the original before moving it away.
- **Ports:** 5174, 5175, 5176, 5178 and 5180 were taken by older sessions, and 5181 by string. 5182 was free again. Look for free ones before writing the briefs.
