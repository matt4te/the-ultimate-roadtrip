# Handoff for the next round

Written at the end of the eleventh round, on 2026-12-31. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Wren's friendship up to level 2**, on real trips.
- **Driving the rides** to Aberdeen, Astoria and Portland yourself, on real trips. Matt asked for it mid-round.
- **The title screen** shows the vehicle you have.
- **Burns' solar farm**, by day and by night, on practice links.

Nothing is unfinished on a branch.

## What Matt decided
- **Finishing Bend comes before more of Burns:** the still first, then the road out.
- **Driving:** steering, talk and wind on the way to Astoria are good, and he had the car sped up. He put Aberdeen's and Portland's rides on real trips without playing them first.
- **The solar farm** went in without changes. That the panel doesn't show at camp yet is on purpose, until the SUV.
- **Wren's words:** he read 4 of the 13 conversations, and reads the rest in his playtest.

## The next round
Two picks that can run together:
1. **The still**, Bend's main milestone: Wren builds it from the kettle and 3 parts, it brews the car's fuel, and Dad calls. It takes the kettle's place at camp, in every town: right now the kettle stands behind the car, in Burns too.
2. **The ride to Bend, driven yourself.** It needs a trick of its own, which isn't designed: bring Matt a proposal with the picks. Its ending is fixed: the engine dies.

**Who owns what:** the still has `src/save.ts`, `src/rules/trip.ts`, `src/rules/bench.ts`, `src/scenes/Camp.ts`, Dad's calls and Bend's town files, except the `ride` lines. The ride has `src/scenes/Drive.ts`, `src/scenes/Ride.ts`, `src/rules/drive.ts`, `src/rides/` and `src/talks/drive.ts`. Only the still may change saves.

**The round after:** the fuel gadgets with the toy car, then the road out, which opens Bend for real trips. They build on the still and on each other.

If Matt has played by then, what he found comes first.

## Still waiting for his playtest
The list is under "Next playtest" in `ROADMAP.md`. Also:
- **Losing the steering in the puddles** is the riskiest of the three driving tricks, and the easiest to soften.
- **Packing:** the belt scene's words.
- **Burns:** the ride and the barn on his phone.
- **New sounds nobody has judged yet:** the gadgets, the engine dying on the ride to Bend, the TVs and the rewinding, the kettle, the rolling shelves, the music, the traps, the hum at the solar farm, and driving's gusts and hedges.
- **Words:** the brewery's, and Bend's ride, camp and street.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **`npm run economy` doesn't count what you find while driving.** A perfect ride is 2 food and 3 scrap, about one raid less in the next town.
- **Bend takes about 6 raids** for everything it asks, brewing included, with 4 scrap to spare. The workbench's upgrades come on top. Check again once the still is in.
- **Burns' foil blanket** may be too strong together with the quiet bat.

## Coordinating
- **Start every session before the round check.** While Matt works from his phone, the app refuses to start a session as long as a scheduled check is running, or when his message arrives in the middle of a turn. To add one mid-round, delete the check, end the turn, and let him ask again in a new message.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`. Sessions have to put that file back first.
- **Checking a branch before Matt's yes saves a wait:** the session can then ship as soon as he gives it, if nothing has changed since.
- Sessions' previews used ports 5174 to 5176 and 5178 to 5181. Look for free ones before writing the briefs.
- Files synced by iCloud can make a dev server reload in the middle of a test. A build served from outside the folder doesn't.
