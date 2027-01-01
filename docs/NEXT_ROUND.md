# Handoff for the next round

Written at the end of the fourteenth round, on 2026-12-31. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Nothing is unfinished on a branch. All of it only shows on practice links for now.
- **The still behind the car:** on the drive to Burns, the map and the title screen. With only the kettle, nothing shows away from camp. Bend's map fits both towns again.
- **Bend's road out and its postcard:** Wren's toy car leads the zombies off the roundabout.
- **Burns' dance hall:** in step nobody notices you, and on a clap you can move any way.

## What Matt decided
- **Wren brings a toy car of her own.** The road out never takes one of yours. It's a scene without a choice, on purpose.
- **Bend stays on practice links until he has played it.**
- **The dance hall:** some steps are a clap, the music drowns out anything farther than 3 steps, and the jukebox has three songs of 6 steps. He agreed that nothing shows at camp until the SUV is built.

He approved all three without notes on the words, the sounds or how they play, so that's still open.

## The next round
If Matt has played by then, what he found comes first. Otherwise, these two can run together:
1. **The SUV in Burns,** the biggest job so far. Both raids it needs are there. Claude suggests two sessions, one after the other: first the key, building it, the dead battery and the quiet radio, then the panel and the solar sidecar. Ask Matt. `docs/code/raids.md` says what to hook up for the key. It changes what is saved.
2. **Wren's friendship at level 3:** the big rig story, the gadgets she leaves you, and her second scene with Moose. Its words are in `docs/DESIGN.md`, and `docs/code/wren-camp.md` says how to open a level. It shouldn't need to change what is saved.

**Opening Bend** is a small third one, as soon as Matt has played it. The steps are in `docs/code/foundations.md`, under "To open Bend". It changes the tests for where the game ends, so ship it before the SUV.

**Who owns what:** the SUV has `src/rules/trip.ts`, `src/save.ts`, `src/rules/bike.ts`, `src/rules/milestones.ts`, the car's art, Burns' town file and Dad's calls. The friendship has Wren's talks and scenes. Both touch `src/scenes/Camp.ts` and `src/wren.ts`: the SUV only where she builds and where the car stands, and its words go in a file of their own.

**Not beside the SUV:** string, which also adds something to the save, and Portland's favors, which also rework the trip and the street.

## Still waiting for his playtest
The list is under "Next playtest" in `ROADMAP.md`. Also:
- **Losing the steering in the puddles** is the riskiest of the driving tricks, and the easiest to soften.
- **Packing:** the belt scene's words.
- **Burns:** the barn on his phone.
- **New sounds nobody has judged yet:** the dance hall's songs, stomps and claps, the gadgets, the still, the tumbleweeds, the engine dying on the ride to Bend, the TVs and the rewinding, the kettle, the rolling shelves, the music, the traps, the hum at the solar farm, and driving's gusts and hedges.
- **Words:** the dance hall's, the road out of Bend, the gadgets', the still's, the brewery's, and Bend's ride, camp and street.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **Who sits where at camp** goes by `roomFor()` in `src/rules/camp.ts`. The test "Nobody at camp is ever boxed in" repeats the seating order of `src/scenes/Camp.ts`, so someone new at camp has to be added to both.
- **The dead battery is a surprise.** `check.ts` looks for words that would give it away.
- **The dance hall's rules are live:** any change to them has to raise `RAID_RULES`, as for every raid.
- **`npm run economy` doesn't count what you find while driving.** A perfect ride is 2 food and 3 scrap, about one raid less in the next town.
- **Burns' foil blanket** may be too strong together with the quiet bat.
- **The toy car is `toy` in the code and on practice links:** `car` is the real one.

## Coordinating
- **Start every session before the round check.** While Matt works from his phone, the app refuses to start a session as long as a scheduled check is running, or when his message arrives in the middle of a turn. To add one mid-round, delete the check, end the turn, and let him ask again in a new message.
- **A yes to ship has to come from Matt in the session.** Design answers he gives the coordinator can be passed on, in his exact words.
- **Checking a branch before Matt's yes, and reserving its turn, works well,** also with two waiting for the same `main`. When the first one ships, tell the other at once what to take in, and again when the deploy has passed.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`. Sessions have to put that file back first.
- **Ports:** 5174 to 5176, 5178 and 5180 were taken by older sessions, and this round used 5181 to 5183. Look for free ones before writing the briefs.
- **iCloud:** it can make a dev server reload in the middle of a test, and it left copies of two new files in a worktree. Look for those before committing.
