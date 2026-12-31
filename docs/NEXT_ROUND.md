# Handoff for the next round

Written at the end of the twelfth round, on 2026-12-31. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Bend's still**, on practice links: Wren builds it from the kettle, it brews the car's fuel, Dad calls, and later it makes jars for the workbench.
- **The drive to Bend**, on practice links: tumbleweeds.
- **A new screen for making your hero**, on real trips, and **a mirror in your tent** to change her later, with a piece from each town up to Burns. Matt asked for both mid-round.
- **Nobody at camp is boxed in any more**, on real trips. Matt found it. In about a third of camps from Astoria on, somebody stands somewhere new. The camps themselves didn't change.

Nothing is unfinished on a branch.

## What Matt decided
- **The hero is always a girl:** the story is about a girl, her dad and the people she meets.
- **Heroes from older trips keep their old face.** The mirror is there for whoever wants a new one.
- **The towns' clothes are only for looks,** and stay light: nothing to collect or keep track of.
- **Salt Lake City (9)** is the fashion and design town, with the cult of beige. See `docs/JOURNEY.md`. An invented cult, not a real religion.
- **The round check runs every 30 minutes,** and when several things wait for him, he wants them in one message.

## The next round
Two picks that can run together:
1. **The fuel gadgets**, the bottle rocket and the toy car, and the shop's bear bell. The road out needs the toy car, so this comes first. Each gadget needs a line in `RECIPES`, and its `NOT_YET` line goes. Fuel is already on the bench.
2. **The ride to Burns, driven yourself.** Its trick isn't designed: bring Matt a proposal with the picks. The hitchhiker stays in it.

**Who owns what:** the gadgets have `src/rules/bench.ts`, `src/rules/gadgets.ts`, `src/bench.ts`, `src/talks/bench.ts`, `src/scenes/Raid.ts`, the shop and Bend's town file. The ride has `src/scenes/Drive.ts`, `src/rules/drive.ts`, `src/rides/`, `src/talks/drive.ts` and the `ride` lines of Burns' town file. Both add to `src/sounds.ts` and `scripts/check.ts`: keep both sides.

**The round after:** Bend's road out, which opens Bend for real trips by taking `noRoad` off it. Before that, the still should show behind the car on rides, the map and the title screen, or it vanishes whenever you leave camp. That touches `src/rides/`, so it goes after the ride to Burns, not beside it.

If Matt has played by then, what he found comes first.

## Still waiting for his playtest
The list is under "Next playtest" in `ROADMAP.md`. Also:
- **Losing the steering in the puddles** is the riskiest of the driving tricks, and the easiest to soften.
- **Packing:** the belt scene's words.
- **Burns:** the ride and the barn on his phone.
- **New sounds nobody has judged yet:** the still, the tumbleweeds, the gadgets, the engine dying on the ride to Bend, the TVs and the rewinding, the kettle, the rolling shelves, the music, the traps, the hum at the solar farm, and driving's gusts and hedges.
- **Words:** the still's, the brewery's, and Bend's ride, camp and street.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **Who sits where at camp** goes by `roomFor()` in `src/rules/camp.ts`. The test "Nobody at camp is ever boxed in" repeats the seating order of `src/scenes/Camp.ts`, so someone new at camp has to be added to both.
- **Styles for one screen belong under that screen's class.** The hero screen's first version changed the shop's tabs and the raid's bag bar, because it reused their class names.
- **`npm run economy` doesn't count what you find while driving.** A perfect ride is 2 food and 3 scrap, about one raid less in the next town.
- **Bend takes the bots about 5 raids**, the still included. Check again once the road out is in.
- **Burns' foil blanket** may be too strong together with the quiet bat.

## Coordinating
- **Start every session before the round check.** While Matt works from his phone, the app refuses to start a session as long as a scheduled check is running, or when his message arrives in the middle of a turn. To add one mid-round, delete the check, end the turn, and let him ask again in a new message.
- **Checking a branch before Matt's yes, and reserving its turn, worked well:** each ship started as soon as he agreed.
- **A yes he gives the coordinator doesn't reach the session.** Send him there, with the words to reply.
- **While one ship deploys, the next session can already take in `main` and test.** It only waits for the deploy before it ships.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`. Sessions have to put that file back first.
- Sessions' previews used ports 5174 to 5176 and 5178 to 5182. Look for free ones before writing the briefs.
- Files synced by iCloud can make a dev server reload in the middle of a test. A build served from outside the folder doesn't.
