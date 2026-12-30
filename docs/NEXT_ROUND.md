# Handoff for the next round

Written at the end of the third round of 2026-12-30, and updated the same day, after Matt went through ideas from other games and the roadmap was merged with them. `ROADMAP.md` is the plan; this is what it doesn't say.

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
- **In the bookstore:** tap a shelf to grab it, one quiet step for each swipe, and a zombie in the way gets pushed back. He has played it and liked it.

**From the comparison with other games** (the list is in `docs/DESIGN.md`, under "Ideas from other games"):
- Yes, soon: postcards, a warning before another zombie arrives, a better end to a raid, and favors.
- Yes, once designed with him: stopover towns, something to play on the rides, and packing for a raid. He wants to talk about the rides when we get to them, so don't settle on road stops.
- Later, and he asked not to forget them: raid twists and two companions on one raid. The rest is under "Later, not to be forgotten" in the roadmap.
- No: mixtapes to collect.
- **How raids play** isn't up for discussion until after his next playtest.

**The roadmap has moved around.** Portland has a section of its own, "Fourth town". Everything that waits for Matt to play it is in "Next playtest", and small things for any time are in "Small additions".

## The next round: all three together
Matt chose this on 2026-12-30, after playing the bookstore. One session each:
1. **Portland's street**, with the shopkeeper's queue, the free box, and the bookstore on it. The camp it builds on is live. Batteries come later, on their own: they change the light on raids and probably the save.
2. **The school's bike workshop**, the raid only, from a practice link. `src/rules/rolling.ts` was written so that it can push things onto traps. Wren's three visits come after, by themselves: they change the save. Ask Matt what the traps do before building it (below).
3. **Small additions**, postcards first: the save doesn't keep days and raids for each town yet, so trips played before that will have gaps on their cards. Then the menus on the narrowest phones.

**Who owns what**, so that they don't collide:
- Only the street session touches Portland's `raids` in `src/rules/journey.ts`, and the screen at the end of a raid.
- Only the workshop session touches how raids play and look (`src/rules/raid.ts`, `src/scenes/Raid.ts`), apart from that end screen. So the warning before another zombie arrives goes to it, once the workshop works.
- Only the postcards session changes the save.
- The better end to a raid and favors wait until the street has shipped.
- One ships at a time, and the others take in `main` and test again first.

## Ask Matt first
- **Open Portland early?** With its street and one raid, real trips could go there before it can be finished, as Astoria did. Lean: yes, since the roof rack starts to matter. The road out stays blocked.
- **Favors,** before building them: how many a town, what they pay, and whether Forks, Aberdeen and Astoria get them too. Lean: 2 or 3, tried in Portland first.
- **What the traps do:** how many, what each kind does to a zombie and to you, and whether they work twice.

## Still waiting for his playtest
He said the sessions are good, but hasn't said how these play:
- **Sounds:** the rolling shelves, the rides and the music. Sessions can only measure them.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Coordinating
- A town's street builds on its camp, so the camp has to be live first. The last handoff said they could run side by side. The log showed that Astoria's didn't.
- One question at a time worked well for design, with a recommendation each time.
- The bookstore session took in `main` before it showed Matt the last version, and that turned up a crash. Keep asking for that.
- Scripted key presses get lost in a hidden preview pane. To check a raid quickly, open a practice link with the steps in `&did=`.
