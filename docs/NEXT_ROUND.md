# Handoff for the next round

Written at the end of the sixth round of 2026-12-30. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Wren at camp**, as the mechanic: the sidecar, Cumin's helmet, the roof rack if you skipped it, and Dad's second call.
- **The road out of Portland**, with its postcard. Portland can be finished on a real trip, and the map shows Bend as not open yet.
- **Bend's design**, with crafting and packing. Only docs.
- **Two small fixes:** the end of a raid mentions a visit to Wren, and the school's card fits very short phones.

Nothing is unfinished on a branch.

## What Matt decided
- **The sidecar** is on the far side of the car. On the near side it was "way too prominent". It moves over to the sedan in Burns.
- **The back of the car stays free:** Cumin's bed is there, and Bend's still gets a trailer behind it.
- **Wren's friendship** comes later. For now she has everyday lines.
- **Portland's road out** is a scene you only watch, on purpose, as in Astoria.
- **Crafting:** hold some gadgets back at first, and add more all through the game, above all upgrades.
- **The video store** is called “Kindly Rewind”.

## The next round
Matt hasn't chosen yet. These can run together:
1. **The ride to Bend and its camp**, with Dad's first call. Everything else in Bend hangs on it.
2. **The video store**, on a practice link, as the bookstore was before Portland had a street.
3. **Batteries, and the two small bugs** about Moose's lines. Small, and it's the one that changes the save. Leave it out if two sessions are enough.

**Who owns what:** the camp has `src/scenes/Camp.ts`, a new file in `src/towns/` and one in `src/rides/`, and `src/rules/journey.ts`, where Bend starts out `closed`. The video store has `src/scenes/Raid.ts`, `src/rules/raid.ts` and `src/rules/sites.ts`. Batteries have `src/save.ts`, `src/rules/shop.ts` and Portland's shop, and need a small piece of the raid's light, so agree on that in the briefs.

**The round after:** the street, and Wren's workbench. The workbench, packing and the still all change the save, so only one of them at a time. The brewery shares raid rules with the video store, so build it after.

## Ask Matt first
- **The video store:** how many TVs a raid has and how long a tape runs. Lean: 3 TVs and about 8 turns, then let the bots check it.
- **Batteries:** how much farther the light reaches. Lean: 1 step, for about 2 scrap.

## Still waiting for his playtest
- **The end of Portland on a real trip.** The bots have the parts after 7 raids and the food after 8. If that's a grind, Wren's bike goes to 1 and 2 parts first.
- **Wren's visits:** whether 12 turns of overtime is tense or just long, and whether her lines sound like her.
- **The workshop:** too easy? Bots got home 87 to 100% of the time before she was in it.
- **Sounds:** the rolling shelves, the rides, the music and the traps. Sessions can only measure them.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Watch out for
- **Packing makes raids harder**, since you bring 3 things instead of everything. Bend's zombies may have to start gentler.
- **Brewing takes 6 food** on top of the road's 16. The brewery is meant to supply it, so check that with `npm run economy`.

## Coordinating
- When two sessions draw the same thing, the second one combines them, and Matt sees the result before it ships. This time that's how the sidecar got its better look.
- Once a branch is checked and nobody else is waiting, give the turn in advance: “ship as soon as Matt says yes to you”. It saves a round of messages.
- `git merge-tree --write-tree --name-only origin/main <branch>` shows conflicts without touching anything.
- Test trips made by hand in a later town need `stops`, one entry for each town left behind.
