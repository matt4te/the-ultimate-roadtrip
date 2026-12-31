# Handoff for the next round

Written at the end of the tenth round, on 2026-12-31. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Bend's brewery**, on practice links: taps and foam, the copper kettle, and the foam bottle at Wren's bench. Trips now remember the kettle.
- **Burns' street** by day and by night, on practice links.

Nothing is unfinished on a branch.

## What Matt decided
- **Foam:** 3 taps, each spreads for 4 turns, and then the foam stays for 8.
- **The ball of string** only talks for now. You get your first piece when string arrives as a material.
- **Burns' street:** he approved its people, names and words. It's fine that nothing on it changes yet. That was the vibe check's one "no", and string, the raids and the farm will fix it.

## The next round
Two picks that can run together:
1. **Wren's friendship up to level 2.** Real trips get it straight away, because she joins in Portland. It's designed.
2. **Burns' solar farm**, with shade and warmth: tilt the panels, and the zombies move with the shade. On practice links.

**Who owns what:** the friendship has `src/save.ts`, `src/rules/trip.ts`, `src/rules/friends.ts`, `src/scenes/Camp.ts` and Wren's files. The farm has the raid files, `src/scenes/Town.ts` and Burns' files in `src/towns/`.

**For the farm's brief:** only the friendship may change saves. So the panel can be found on the raid, but the trip doesn't remember it until the SUV's session. On a real trip the farm only opens after the new car won't start, so its card must not give that away. The street has a chained gate where the farm goes. `hasStreet` in `src/rules/journey.ts` is why Burns has a street without raids.

**The round after:** the still, then the dance hall. The still changes saves and the camp, so it can't go beside the friendship. It takes the kettle's place at camp, in every town: right now the kettle stands behind the car, in Burns too.

## Still waiting for his playtest
- **The foam:** is a tap worth a turn? With the bat, bots do as well without. If it isn't, the foam does more, and the zombies don't get tougher. The brewery's words are first drafts.
- **Packing:** whether the poles are worth it, and the belt scene's words.
- **Burns:** the ride and the barn on his phone.
- **New sounds nobody has judged yet:** the gadgets, the engine dying on the ride to Bend, the TVs and the rewinding, the kettle. Also the rolling shelves, the rides, the music and the traps.
- **Words:** Bend's ride, camp and street, and the clerk's late fee.
- **The end of Portland on a real trip.** The bots have the parts after 7 raids and the food after 8. If that's a grind, Wren's bike goes to 1 and 2 parts first.
- **Wren's visits:** whether 12 turns of overtime is tense or just long, and whether the workshop raid is too easy.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Watch out for
- **Bend takes about 6 raids** for everything it asks, brewing included, with 4 scrap to spare. The workbench's upgrades come on top. Check again once the still is in.
- **Burns' foil blanket** may be too strong together with the quiet bat.

## Coordinating
- Messages reach a busy session late, sometimes only when its turn ends. The Burns session waited on an answer it already had. Give the edits you can foresee in the brief: a new raid always needs its title, its words and its notes on the raid card in `src/scenes/Town.ts`.
- Questions with the exact lines in them got a quick yes. Keep asking for that.
- Older sessions' previews held ports 5174 to 5176 and 5178. Look for free ones before writing the briefs. The entry in `.claude/launch.json` isn't committed.
- Files synced by iCloud can make a dev server reload in the middle of a test. A build served from outside the folder doesn't.
