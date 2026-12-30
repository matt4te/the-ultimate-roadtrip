# Handoff for the next round

Written at the end of the third round of 2026-12-30. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Portland's design**, agreed with Matt one question at a time. It's in `docs/DESIGN.md`.
- **The ride to Portland, its camp** in an overgrown rose garden, and Dad's first call.
- **The bookstore**, Portland's first raid: shelves on wheels to push and pull.

All of Portland is on practice links only. Real trips still end in Astoria. Nothing is unfinished on a branch.

## What Matt decided
- **Moving things around** is Portland's new idea, with pulling as well as pushing, and a little noise.
- **The second raid is a school's bike workshop**, empty for the summer.
- **Wren**, 16, she, based on nobody. She's won over in three visits, and you grade her bike.
- **The sidecar** is his own idea: her tall bike is bolted to the car's passenger side, and she rides there.
- **In the bookstore:** tap a shelf to grab it, one quiet step for each swipe, and a zombie in the way gets pushed back.

## Picks to lean toward
1. **Portland's street**, with the shopkeeper's queue, the free box, and the bookstore on it. The camp it builds on is live. Batteries could go with it, but they change the light on raids and probably the save, so they're better on their own later.
2. **The school's bike workshop**, the raid only, from a practice link. `src/rules/rolling.ts` was written so that it can push things onto traps. Wren's three visits come after, by themselves: they change the save.

These share little: one is towns, the other raids, as the camp and the bookstore were. Only the street session should touch Portland's `raids` in `src/rules/journey.ts`.

## Ask Matt first
- **Open Portland early?** With its street and one raid, real trips could go there before it can be finished, as Astoria did. Lean: yes, since the roof rack starts to matter. The road out stays blocked.
- **What the traps do:** how many, what each kind does to a zombie and to you, and whether they work twice.

## Still waiting for his playtest
He said the sessions are good, but hasn't said how these play:
- **The bookstore:** is there a real reason to move shelves, and is it too easy? Bots often fill their bags without moving one, and careful ones nearly always get home. The workshop uses the same moving, so ask before building it.
- **Sounds:** the rolling shelves, the rides and the music. Sessions can only measure them.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Coordinating
- A town's street builds on its camp, so the camp has to be live first. The last handoff said they could run side by side. The log showed that Astoria's didn't.
- One question at a time worked well for design, with a recommendation each time.
- The bookstore session took in `main` before it showed Matt the last version, and that turned up a crash. Keep asking for that.
- Scripted key presses get lost in a hidden preview pane. To check a raid quickly, open a practice link with the steps in `&did=`.
