# Handoff for the next round

Written at the end of the fifth round of 2026-12-30. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Winning Wren over**, in three visits, with the school open on Portland's street. Afterwards she's at the workshop, packing her tools.
- **A better end to a raid**, everywhere: turns, bites, times spotted, and a word from Moose or Cumin.
- **The bookstore's book at camp**, with Moose asleep on it.
- **Small fixes:** the entrance no longer keeps the next zombie away, and the night traders don't repeat themselves.

Nothing is unfinished on a branch.

## What Matt decided
- **Wren's look:** a red bandana over a black bob, and purple coveralls.
- **Her grade** is remembered and brought up later. It changes nothing else.
- **Parts for her are never lost**, even on a lost raid. The rest of her visits is in `docs/DESIGN.md`.
- **Never being spotted** gets a mention, and no loot.
- **The book** comes along to later camps. Moose's lines on it, and the lines at the end of a raid, are approved. Wren's are first drafts.

## The next round
Matt hasn't chosen yet. These three can run together:
1. **Wren at camp as the mechanic:** the sidecar, Cumin's helmet, the roof rack for anyone who skipped it, and Dad's second call. It's the one that changes the save.
2. **The road out of Portland:** the heap of bikes, and Portland's postcard. The two small fixes about Wren's raids can go with it.
3. **Designing Bend and crafting with Matt.** Only docs, no code. Nothing after Portland is designed yet, so without it the round after this has nothing to build.

**Who owns what:** Wren's session has `src/scenes/Camp.ts`, the save, `src/rules/bike.ts`, and Portland's goals and calls. The road out has `src/scenes/Clear.ts`, the postcards, `finish()` in `src/scenes/Raid.ts`, and the raid cards in `src/scenes/Town.ts`. Both touch `src/towns/portland.ts` and `src/rules/milestones.ts`, so say in the briefs who has which part.

**The road out ships first**, on practice links. The sidecar is what lets people finish Portland, so by then there has to be a road.

**Not together with Wren at camp:** favors and batteries, since both probably change the save. Wren on raids comes after she's at camp.

## Ask Matt first
- **The sidecar once you build the sedan,** in Burns: does it move over? Lean: yes. It's her bike, and she wouldn't leave it.
- **Her friendship:** does it start now, or in a later round? Lean: later, with a few everyday lines for now, one of them about her grade.
- **After Portland's road:** Bend isn't there yet. Lean: the map says so and the trip waits in Portland, as it did in Astoria.
- **Crafting:** what you make, from what, and whether Wren does it or you do. Also whether packing for a raid starts in Bend.

## Still waiting for his playtest
- **Wren's visits:** whether 12 turns of overtime is tense or just long, and whether her lines sound like her. Both are easy to change.
- **Portland's parts:** the bots have her 4 after about 4 raids, and the food for the road after about 8. The sidecar takes 3 more, so check with `npm run economy` again.
- **The workshop:** too easy? Bots got home 87 to 100% of the time before she was in it.
- **Sounds:** the rolling shelves, the rides, the music and the traps. Sessions can only measure them.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Coordinating
- **The app doesn't wake the coordinator while any of its sessions is working.** Two finished ones sat waiting until Matt asked. Now sessions message the coordinator themselves, and a check runs every 15 minutes. Both are in the skill.
- Messages can cross. Before answering a “ready to ship”, look at whether that session already has its turn.
- `git merge-tree --write-tree --name-only origin/main <branch>` shows conflicts without touching anything. `scripts/check.ts` is where they turn up.
- Asking the last session to test where the features meet paid off: it found Moose saying “All that, for nothing?” after Wren's bike was finished.
- Test trips made by hand in a later town need `stops`, one entry for each town left behind.
