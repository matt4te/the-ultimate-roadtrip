# Handoff for the next round

Written at the end of the nineteenth round, on 2027-01-01. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
Nothing is unfinished on a branch.
- **Learning by using,** in Bend and Burns: ten items, each with its own cupboard and character. Also the shop's mark and reminder, from Bend on.
- **A dress rehearsal,** Forks to the end of Burns, raids played by script: no dead ends or errors. Its fixes are in, and Bend and Burns were played again with the lessons.
- **Playtest notes:** “Write a note” in the menu. “Copy all” adds a part for Claude that lets a raid be replayed.
- **Music for the desert,** from Bend on.

## What Matt decided
- **Lessons:** the guarded spot holds loot only, never something you need. Any number of items can have one, but never two on one raid. The newest item goes first. Items from a shop have to be bought first, and an item that can't work on that raid waits.
- **His playtest is a new trip,** Forks to the end of Burns, after the next round. Tell him when to start. He was asked to hold off until then.
- **Left until after it:** Wren on raids, raid twists, a 4th loop, harsher barking at the docks, rethinking raids, stopover towns.

## The next round: the last before his playtest
Everything is under “Before the playtest” in `ROADMAP.md`. In this order:
1. **Favors in Portland.** They rework the trip and the street, and change the save. How many a town is still open: Claude suggests 2 or 3.
2. **The small extras,** beside it in a second session: the backup-code reminder (most important), the overdue tape, and maybe the car stickers. The tape and the stickers probably need the save too, so decide who changes it first.
3. **One last full rehearsal,** once both are live. Bug fixes only after that.
4. **The playtest checklist for Matt:** short, by town, made from “Next playtest”, which is far too long to hand him as it is.

## The round after: Boise, while he plays
1. **A session kept free for fixes** from his playtest notes. Bugs go out right away. Changes to balance or feel wait until he's finished, so the game doesn't shift under him.
2. **Boise's street,** by day and night.
3. **The State Capitol raid.** The football field, the launcher and the road out come the round after.

Boise's new items get lessons too: `src/rules/lessons.ts` says how to add one.

## Watch out for
- **Raids under way have to survive a ship.** `scripts/raids-under-way.json` holds old ones, and `check.ts` replays them. Changing how a raid plays out needs that test, or a higher `RAID_RULES`.
- **Practice links teach nothing** unless they have `&learn=`.
- **Bend's economy:** 6 raids, with or without the lessons. Burns: 9 or 10 with them, 8 or 9 without.
- **Not tested on a real phone:** the note box, and the fix for the intro picture sitting too high.
- **Not measured:** how many of Burns' lessons you see if you leave as soon as you can. The rest should come up in Boise.
- **The note button isn't on rides or the title screen,** on purpose.
- **Fire cans draw zombies only where a site is marked `desert`** in `src/rules/sites.ts`, so not in Boise.
- **Boise's goal “Reach the potato”** is in `LATER` in `src/rules/milestones.ts` until the launcher can be built.
- **The dead battery is a surprise.** `GIVEAWAY` in `check.ts` has the words that would spoil it.
- **Names in the code:** the toy car is `toy`, the bottle on a string `yoyo`, the solar tile `flash`, the blanket `foil`, Wren's scenes are `errands`, Moose and Cumin's are `scenes`, and Burns' road out is `Shade.ts`.

## Coordinating
- **Four sessions testing at once overloaded the Mac.** Ask each for at most 2 test processes, and have whoever waits for a turn save the full build for that turn. `check.ts` takes a site's name, so it can run in parts.
- **Start every session before the round check.** The app refuses to start one while a scheduled check is running.
- **A yes to ship has to come from Matt in the session.** Checking the work before his yes, and reserving its turn, worked well again.
- **Let the next one take in `main` while the deploy still runs.** It only ships once the deploy has passed.
- **Links to the Mac only work on his home Wi-Fi.** Send him live ones after the ship.
- **`npm run ship` stops at any uncommitted change,** and a stray file in the main folder keeps that folder from being updated.
- **Ports:** 5182, 5183 and 5185 may still be taken by this round's sessions. Look for free ones before writing the briefs.
