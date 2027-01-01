# Handoff for the next round

Written at the end of the seventeenth round, on 2027-01-01. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Nothing is unfinished on a branch.
- **Burns is open.** Real trips ride there from Bend, can finish it, and then wait for Boise. Nothing was rebalanced.
- **Boise is designed,** in `docs/DESIGN.md`, with 11 build steps under “Seventh town” in `ROADMAP.md`. Only docs so far.

## What Matt decided
- **Wren never counts as a seat.** She rides her bike wherever possible. In the SUV: you drive, Moose has the passenger seat, Cumin the trunk, and two back seats are open.
- **The minivan stays in Amarillo** (13).
- **No new companion in Boise.** The raccoon needs another town.
- **Boise:** the potato launcher, which you aim yourself, on the car's hood (`docs/look/boise-launcher.png`). It's the first weapon once there's fighting. Wren's level 4 opens there.
- **Companion raids** are friends who go out on their own while you raid. They never fail, and mustn't bring too much. Two along on one raid, and Wren on raids, come later.
- **Car battles** in one of the next towns. Which one is open.

## The next round
What he finds in Burns comes first. Otherwise, lean toward these two together:
1. **String in Burns,** with its gadgets, the two upgrades, the foil blanket and the solar tile. Boise's potatoes need it. It changes the save, the bench and the raids.
2. **Boise's ride and camp,** the first build step. It should need nothing new in the save. Boise moves from `AHEAD` into `TOWNS`, as `closed`, so both touch `check.ts`.

**After that,** Boise's street, then its two raids. They can be built side by side if they agree who edits the shared raid files. The save changes ship one at a time. Portland's favors rework the trip and the street, so not beside string or a street.

## Still waiting for his playtest
The list is under “Next playtest” in `ROADMAP.md`. Also:
- **Food in Burns:** the bots count on buying it. If it feels tight, the raids there bring more.
- **Losing the steering in the puddles** is the riskiest of the driving tricks, and the easiest to soften.
- **New sounds nobody has judged yet:** the fan on Burns' road out, the SUV's click, the dance hall's songs, stomps and claps, the gadgets, the still, the tumbleweeds, the TVs, the kettle, the rolling shelves, the traps, and the hum at the solar farm.
- **Words:** most of Bend's and Burns', packing, and Wren's level 3.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **Real trips are in Burns now,** so a change to what is saved there has to load older saves.
- **The dead battery is a surprise.** `GIVEAWAY` in `check.ts` has the words that would spoil it.
- **“Five seats, and one to spare!”** in `src/talks/suv.ts` is right: Wren is at the wheel in that scene.
- **Burns' foil blanket** may be too strong together with the quiet bat.
- **Who sits where at camp** goes by `roomFor()` in `src/rules/camp.ts`. Someone new at camp also goes into the test “Nobody at camp is ever boxed in”.
- **Names in the code:** the toy car is `toy`, Wren's scenes are `errands`, Moose and Cumin's are `scenes`, and Burns' road out is `Shade.ts`.

## Coordinating
- **Start every session before the round check.** The app refuses to start one while a scheduled check is running.
- **A yes to ship has to come from Matt in the session.** Checking the work before his yes, and reserving its turn, worked well again.
- **A design session beside a building one** worked: they shared only `docs/DESIGN.md`, and nothing clashed.
- **To wait for a ship,** look for its process id or use `gh run watch`. Searching for `scripts/ship.mjs` by name in a loop finds the loop itself.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`, or a copy that iCloud made, such as “foundations 2.md”. Compare such a copy with the original before moving it away.
- **Ports:** 5174, 5175, 5176, 5178 and 5180 were taken by older sessions. 5181 was free. Look for free ones before writing the briefs.
