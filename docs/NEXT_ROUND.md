# Handoff for the next round

Written at the end of the thirteenth round, on 2026-12-31. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Both on practice links only. Nothing is unfinished on a branch.
- **The fuel gadgets and the bear bell:** the bottle rocket, the toy car, and the bell in Bend's shop. Each shows who would come before you use it.
- **The drive to Burns:** you have to stop for the hitchhiker, and once the sky melts, only what has a shadow is real.

## What Matt decided
- **The rocket** goes anywhere, over walls too. **The toy car** drives one tile a turn. **The bell** rings for 12 turns and costs 2 scrap.
- **You have to stop for the hitchhiker,** not only notice him and lift your thumb.
- **The mirages** last until the end of the road, with food among them that never leads into a bump. All 14 lines stay.
- **The film museum's cousin:** the shadow trick is close to "don't trust your eyes". He said yes to it knowing that.

He approved both features without notes on the words, the sounds or how they play, so all of that is still open.

## The next round
Three picks that can run together:
1. **The still behind the car** on the rides, the map and the title screen. Small, and it has to land before Bend opens, or the still vanishes whenever you leave camp.
2. **Bend's road out:** Wren's toy car leads the zombies off the roundabout. Then the postcard, taking `noRoad` off Bend in `src/rules/journey.ts`, opening the road from Portland, and `npm run economy` for the whole town. It opens Bend for real trips, so Matt should play all of Bend first. `paintToyCar()` in `src/bench-art.ts` draws the car outside a raid.
3. **Burns' dance hall:** do the zombies' line dance, and they take you for one of them. Practice links only.

**Who owns what:** the still has `src/rides/`, `src/scenes/Drive.ts`, the map and the title screen. The road out has Bend's town file and art, `src/rules/journey.ts`, the milestones and the postcards. The dance hall has `src/scenes/Raid.ts`, `src/rules/raid.ts`, `src/rules/sites.ts` and Burns' town file. Only the dance hall or the road out may change what is saved, not both. All three add to `scripts/check.ts`: keep both sides. If Bend's postcard shows the still, the road out takes the picture from the first pick.

If Matt has played by then, what he found comes first.

## Still waiting for his playtest
The list is under "Next playtest" in `ROADMAP.md`. Also:
- **Losing the steering in the puddles** is the riskiest of the driving tricks, and the easiest to soften.
- **Packing:** the belt scene's words.
- **Burns:** the barn on his phone.
- **New sounds nobody has judged yet:** the gadgets, the still, the tumbleweeds, the engine dying on the ride to Bend, the TVs and the rewinding, the kettle, the rolling shelves, the music, the traps, the hum at the solar farm, and driving's gusts and hedges.
- **Words:** the gadgets', the still's, the brewery's, and Bend's ride, camp and street.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it?

## Watch out for
- **Who sits where at camp** goes by `roomFor()` in `src/rules/camp.ts`. The test "Nobody at camp is ever boxed in" repeats the seating order of `src/scenes/Camp.ts`, so someone new at camp has to be added to both.
- **Styles for one screen belong under that screen's class.**
- **`npm run economy` doesn't count what you find while driving.** A perfect ride is 2 food and 3 scrap, about one raid less in the next town.
- **Bend takes the bots about 5 raids**, the still included. Check again once the road out is in.
- **Burns' foil blanket** may be too strong together with the quiet bat.
- **The toy car is `toy` in the code and on practice links:** `car` is the real one.

## Coordinating
- **Matt may answer a session's questions to the coordinator.** That's fine for design answers: pass on his exact words. The session's question card stays open until he answers or dismisses it there, and it can't read messages until then. A yes to ship still has to come from him in the session.
- **Start every session before the round check.** While Matt works from his phone, the app refuses to start a session as long as a scheduled check is running, or when his message arrives in the middle of a turn. To add one mid-round, delete the check, end the turn, and let him ask again in a new message.
- **Checking a branch before Matt's yes, and reserving its turn, works well.** Both sessions can have a reservation for the same `main`: whoever gets his yes first ships, and the other takes that in and tests again.
- **While one ship deploys, the next session can already take in `main` and test.** It only waits for the deploy before it ships.
- **`npm run ship` stops at any uncommitted change,** also in `.claude/launch.json`. Sessions have to put that file back first.
- Older sessions' previews keep their ports: 5174 to 5176, 5178 and 5180 were taken, and this round used 5181 and 5182. Look for free ones before writing the briefs.
- Files synced by iCloud can make a dev server reload in the middle of a test. A build served from outside the folder doesn't.
