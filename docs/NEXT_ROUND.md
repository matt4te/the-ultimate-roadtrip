# Handoff for the next round

Written at the end of the fifteenth round, on 2027-01-01. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Nothing is unfinished on a branch.
- **Bend is open.** Real trips ride there from Portland, finish it, and wait there for Burns.
- **Wren's friendship at level 3,** and her first two scenes with Cumin and Moose. Both are on real trips.
- **The SUV, first half:** the key, building it, the click, the quiet radio and the farm's gate. Practice links only, like everything in Burns. Only `closed` in `TOWNS` keeps anything off real trips, and only Burns still has it.

## What Matt decided
- **The SUV looks like a Rivian,** from photos he sent. It costs the key and 2 parts, exactly what's in the coat check.
- **Wren's third scene, “The ten”,** waits until level 5 is ready.

He approved all of it without notes on the words.

## The next round
What he finds in Bend comes first. Otherwise, these two can run together:
1. **The SUV, second half:** the panel, the solar sidecar, Dad back on the radio, and charged batteries. What to hook up is under “The SUV” in `docs/code/foundations.md`. It changes what is saved, and raises `RAID_RULES`.
2. **Burns' road out and its postcard:** you wait for the billboard's shade to move. A scene of its own, on practice links, and nothing new to save.

Ship the SUV first: the road out needs `noRoad` handled and the finished car with its solar panel in the picture. **Opening Burns** comes after both, with the bots' check of the whole town, which `scripts/economy.ts` still skips.

**Who owns what:** the SUV has `src/rules/trip.ts`, `src/save.ts`, `src/rules/milestones.ts`, `src/rules/bike.ts`, the farm, `src/scenes/Camp.ts`, the car's art and Dad's calls. The road out has its own scene and words, the postcard, and the `road` part of `src/towns/burns.ts`.

**Not beside the SUV:** string, which also adds something to the save, and Portland's favors, which also rework the trip and the street.

## Still waiting for his playtest
The list is under “Next playtest” in `ROADMAP.md`. Also:
- **Losing the steering in the puddles** is the riskiest of the driving tricks, and the easiest to soften.
- **New sounds nobody has judged yet:** the SUV's click, the dance hall's songs, stomps and claps, the gadgets, the still, the tumbleweeds, the TVs, the kettle, the rolling shelves, the traps, and the hum at the solar farm.
- **Words:** most of Bend's and Burns', packing, and Wren's level 3.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **The dead battery is a surprise.** `GIVEAWAY` in `check.ts` has the words that would spoil it.
- **Real trips are in Bend now,** so a change to what is saved there has to load older saves.
- **Who sits where at camp** goes by `roomFor()` in `src/rules/camp.ts`. Someone new at camp also goes into the test “Nobody at camp is ever boxed in”.
- **Burns' foil blanket** may be too strong together with the quiet bat.
- **From Bend's map nobody can ride to Burns,** on practice links either. Use `&town=burns`.
- **Names in the code:** the toy car is `toy`, Wren's scenes are `errands`, and Moose and Cumin's are `scenes`.

## Coordinating
- **Start every session before the round check.** The app refuses to start one while a scheduled check is running.
- **A yes to ship has to come from Matt in the session.** Checking a branch before his yes, and reserving its turn, works well.
- **A feature that changes the save can be split:** Wren's level 3 shipped first, and her scenes waited for the SUV. That kept two sessions from changing the save at once.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`.
- **Ports:** this round used 5181 to 5183. Look for free ones before writing the briefs.
