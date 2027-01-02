# Handoff for the next round

Written at the end of the twentieth round, on 2027-01-02. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Nothing is unfinished on a branch.
- **Favors in Portland:** the mitten trader (bookstore) and the record trader (school). Another town needs a line in `src/rules/favors.ts`, its words in `src/favors.ts`, and who asks in the town's file.
- **The backup reminder,** on every goodbye postcard, and on the map in Burns.
- **The overdue tape** at Bend's camp. Nothing is saved for it.
- **A last rehearsal:** two whole new trips, Forks to the end of Burns, no dead ends or errors. It fixed two buttons that fell off the bottom of smaller phones.

## Where Matt is
He can start his playtest, a new trip from Forks to the end of Burns, and has a short checklist by town. His notes come from “Write a note” and “Copy all” in the menu, and the part for Claude in them lets a raid be replayed.

## What Matt decided
- **Favors:** 2 in Portland, one for each raid, never needed for the road out, paid in a little food or scrap. Other towns wait for his playtest.
- **Car stickers:** left out for now. Decide after the playtest.
- **While he plays:** bugs go out right away. Changes to balance or feel wait until he's finished, so the game doesn't shift under him.
- **Still waiting for his playtest:** Wren on raids, raid twists, a 4th loop, harsher barking at the docks, rethinking raids, stopover towns.

## The next round: Boise, while he plays
1. **A session kept free for fixes** from his playtest notes. If there are none yet, start it when they come.
2. **Boise's street,** by day and night.
3. **The State Capitol raid.** The football field, the launcher and the road out come the round after.

The street and the raid can run together if the raid stays on practice links and leaves `Town.ts` to the street. At most one of them changes the save. Boise stays closed to real trips, so neither touches what he's playing.

Ask him early whether Boise gets favors from the start, since its street is being built now. Claude suggests yes, if he liked Portland's. Its new items get lessons too: `src/rules/lessons.ts` says how to add one.

## Watch out for
- **Raids under way have to survive a ship,** above all now that he's in the middle of a trip. `scripts/raids-under-way.json` holds old ones, and `check.ts` replays them. Changing how a raid plays out needs that test, or a higher `RAID_RULES`.
- **There's no riding back.** An unfinished favor is lost when you leave Portland, and nothing says so.
- **Practice links teach nothing** unless they have `&learn=`.
- **Burns' lessons:** a trip that left as soon as it could took 7 raids, and still saw all five, with the blanket and the tile bought.
- **Not tested on a real phone:** the one-tap copy, the note box, and the fix for the intro picture sitting too high.
- **Swipes:** a finger that stays down about 0.2 seconds after a step means walking on. That's on purpose, and changing it is Matt's call. Above about 5 swipes a second, some are dropped.
- **Fire cans draw zombies only where a site is marked `desert`** in `src/rules/sites.ts`, so not in Boise.
- **Boise's goal “Reach the potato”** is in `LATER` in `src/rules/milestones.ts` until the launcher can be built.
- **The dead battery is a surprise.** `GIVEAWAY` in `check.ts` has the words that would spoil it.
- **Names in the code:** the toy car is `toy`, the bottle on a string `yoyo`, the solar tile `flash`, the blanket `foil`, Wren's scenes are `errands`, Moose and Cumin's are `scenes`, and Burns' road out is `Shade.ts`.

## Coordinating
- **Delete the round check before starting a session mid-round,** then ask Matt to say it again in a new message. That worked.
- **The round check can go while only Matt's yes is missing.** It ran for hours with nothing to report, and the sessions write by themselves when he answers.
- **Ask a long test run for reports at milestones only.** Every short turn it ends sends a note here.
- **Reading the work before his yes, and reserving its turn, worked well again:** each one shipped by itself once he answered.
- **A full build takes over 10 minutes when two sessions test at once.** Ask each for at most 2 test processes, and builds in the background.
- **A yes to ship has to come from Matt in the session.**
- **Links to the Mac only work on his home Wi-Fi.** Send him live ones after the ship.
- **Ports:** 5174 to 5176, 5178 and 5180 to 5182 were still taken by older sessions. 5177 and 5179 were used this round.
- **Stray copies ending in “ 2”,** made by iCloud, sit in two older worktrees, `rehearsal-c17032` and `region-music-8b6b5d`. They'd stop a ship from there.
