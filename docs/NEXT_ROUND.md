# Handoff for the next round

Written at the end of the sixteenth round, on 2027-01-01. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Nothing is unfinished on a branch. Both are on practice links only, like everything in Burns.
- **The SUV, second half:** the panel is kept, Dad is back, the solar sidecar gets the car going, and sleeping through a day charges batteries.
- **Burns' road out and its postcard.** Burns can now be played to its end. Only `closed` in `TOWNS` keeps it off real trips.

## What Matt decided
- **“Find some power”** is done once the sidecar is built and the car goes, not with the panel.
- **The road out has no choice in it.** At night you wait for the sunrise, and the zombies go and stand in the sun. Afterwards the map and the town still say Night. He knows, and kept it.
- **The map shows Boise** after Burns, as “not open yet”.
- **The words** of the road out and its postcard are good.

## The next round
What he finds in Bend or Burns comes first. Otherwise, lean toward these two together:
1. **Open Burns for real trips.** First the bots' check of the whole town: `scripts/economy.ts` still skips it. It needs 7 parts (2 for the SUV, which are in the coat check, and 5 for the sidecar), 22 scrap and 16 food. The design says about 8 raids. Then take `closed` away, and fix the tests and words that go by the last open town. “Bend is open” in `docs/code/foundations.md` says what that took last time. Trips waiting in Bend have to ride on.
2. **Design Boise with Matt,** the seventh town, with the raccoon and companion raids. It only touches the design docs, so it can't collide. `docs/JOURNEY.md` has one line on it, and the snack tin is meant to start there.

**After that, string,** with its gadgets, the two upgrades, the foil blanket and the solar tile. Not beside opening Burns: both change the save and the tests around it. Nor beside Portland's favors, which rework the trip and the street.

**Once Matt has played Burns,** ask him where the minivan comes and where new companions join. Boise's design may need the answer.

## Still waiting for his playtest
The list is under “Next playtest” in `ROADMAP.md`. Also:
- **Losing the steering in the puddles** is the riskiest of the driving tricks, and the easiest to soften.
- **New sounds nobody has judged yet:** the fan on Burns' road out, the SUV's click, the dance hall's songs, stomps and claps, the gadgets, the still, the tumbleweeds, the TVs, the kettle, the rolling shelves, the traps, and the hum at the solar farm.
- **Words:** most of Bend's and Burns', packing, and Wren's level 3.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **The dead battery is a surprise.** `GIVEAWAY` in `check.ts` has the words that would spoil it.
- **Real trips are in Bend now,** so a change to what is saved there has to load older saves.
- **Who sits where at camp** goes by `roomFor()` in `src/rules/camp.ts`. Someone new at camp also goes into the test “Nobody at camp is ever boxed in”.
- **Burns' foil blanket** may be too strong together with the quiet bat.
- **From Bend's map nobody can ride to Burns,** on practice links either, until it opens. Use `&town=burns`.
- **Names in the code:** the toy car is `toy`, Wren's scenes are `errands`, Moose and Cumin's are `scenes`, and Burns' road out is `Shade.ts`.

## Coordinating
- **Start every session before the round check.** The app refuses to start one while a scheduled check is running.
- **A yes to ship has to come from Matt in the session.** Checking the code before his yes, and reserving its turn, worked well again: both shipped right after it.
- **Two picks where the second needs the first's art** worked, because the brief said who draws it and how to ask for it, and the second took in `main` before Matt's last look.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`, or a copy that iCloud made, such as “foundations 2.md”. Compare such a copy with the original before moving it away.
- **Ports:** 5174 to 5176 were taken by older sessions, and this round used 5181 and 5182. Look for free ones before writing the briefs.
