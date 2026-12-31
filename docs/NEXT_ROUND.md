# Handoff for the next round

Written at the end of the seventh round of 2026-12-30. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Batteries in Portland**, for real trips, from whoever slept in the daytime hammock. Trips have a new field, `batteries`.
- **Moose's word** after a visit to Wren with an empty bag. His long line in Astoria already fitted.
- **The ride to Bend, its camp and Dad's first call**, on practice links only.
- **The video store**, “Kindly Rewind”, on a practice link.

Nothing is unfinished on a branch.

## What Matt decided
- **The video store:** 3 TVs, 8 turns a tape, and rewinding takes 3 turns, as often as you like.
- **Batteries:** 1 step farther for 2 scrap. You carry up to 3 sets, they go in by themselves, and anyone can buy them.
- **The workbench** is running before Bend's first raid, and Wren gives you the scrap and the part for the first alarm clock.
- **The still is for gas. The battery is for Burns:** a solar panel on the sidecar.
- **A hitchhiker** everyone refuses, as a soft introduction. The ride to Burns is Claude's suggestion for where.

## The next round
Matt asked for three things this time. These can run together:
1. **Bend's street**, by day and night, with the video store on it. Leave out the trekking poles, because they change how raids work.
2. **Wren's workbench**, with the first gadgets and two upgrades. It's the one that changes the save and the raids.
3. **Designing Burns with Matt**, with his two ideas above. Only docs, as Bend was.

**Who owns what:** the street has `src/scenes/Town.ts`, `src/towns/bend.ts` and `bend-art.ts`, and Bend's entry in `src/rules/journey.ts`. The raid's card that scrolls on shorter phones fits there too. The workbench has `src/save.ts`, `src/rules/trip.ts`, `src/rules/raid.ts`, `src/scenes/Raid.ts`, `src/scenes/Camp.ts` and `src/wren.ts`. Burns has only its own sections in `docs/DESIGN.md` and `docs/JOURNEY.md`.

**For the street's brief:** `src/towns/bend.ts` has to become a full `TownLook`. Add `video` to Bend's `raids` and write its town card. From then on, raise `RAID_RULES` for any change to that raid. Bend stays `closed` until its road out is done. The camp keeps room for the workbench, and the tile behind the car free for the still.

**The round after:** packing, then the brewery. Both change raids, so not together.

## Ask Matt first
- **Packing, before anyone builds it. He put this off until then.** Clumsy bots without a bat get home only 20 to 58% of the time, at all nine sites (they never hide or throw, so people do better). The bat would take a spot nearly every time. Claude suggests one hand, for the bat or the trekking poles, plus 3 loops for the rest. A bat that always comes along would make the poles useless, since you only shove without a working bat.
- **The workbench:** what the first gadgets cost and how many you can keep (2 of each was the suggestion).

## Still waiting for his playtest
- **New sounds nobody has judged yet:** the engine dying on the ride to Bend, and the TVs and the rewinding in the video store. Also the rolling shelves, the rides, the music and the traps.
- **Words:** Bend's ride and camp, and the clerk's late fee.
- **The end of Portland on a real trip.** The bots have the parts after 7 raids and the food after 8. If that's a grind, Wren's bike goes to 1 and 2 parts first.
- **Wren's visits:** whether 12 turns of overtime is tense or just long, and whether her lines sound like her. And whether the workshop raid is too easy.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Watch out for
- **Packing makes raids harder**, so Bend's zombies may have to start gentler.
- **Brewing takes 6 food** on top of the road's 16. The brewery is meant to supply it, so check that with `npm run economy`.

## Coordinating
- When two sessions wait for Matt at the same time, name the order right away. “Whoever gets his yes first” had both ready to ship at once, and the order had to change twice.
- Giving one session its turn in advance, “ship as soon as Matt says yes to you”, worked well again.
- Older sessions' previews can hold ports 5174 to 5176. Tell new sessions to take a free one, not to stop them.
- Practice links on the home network stop working once a session ends its server. Give Matt the live ones after a ship.
