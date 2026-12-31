# Handoff for the next round

Written at the end of the eighth round, on 2026-12-30. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Bend's street**, by day and night, on practice links, with the video store on it. The raid card fits without scrolling in every town.
- **Wren's workbench**, on practice links: three gadgets and two upgrades. Matt played it and said it's all good, its prices and Wren's words included.
- **The design of Burns.** Only docs.

Nothing is unfinished on a branch.

## What Matt decided
- **Packing:** one hand, for the bat or the trekking poles, plus 3 loops for the rest.
- **The workbench:** gadgets cost one of each thing, and you keep 2 of each. The quiet bat takes 6 scrap, the fourth cast 2 parts. Until packing is there, every gadget comes along.
- **Bend at night:** the lady who names stars after her cats, and the one on the ladder who denies the googly eyes.
- **Burns:** a white SUV with 5 seats instead of the sedan and the station wagon. The hitchhiker's sign is in his words, so keep it exactly. The minivan and new companions wait until he has played Burns.
- **Burns' open details** get settled with him in the sessions that build them, such as the hitchhiker's second time.

## The next round
These can run together:
1. **Packing**, with the clanking scene. It comes before the brewery, because both change raids.
2. **Burns' ride and camp:** the hitchhiker and his card, the round barn, Dad's first call. On practice links.
3. **Designing Wren's friendship with Matt:** her levels and stories. Only docs.

**Who owns what:** packing has `src/save.ts`, `src/rules/trip.ts`, `src/rules/raid.ts`, `src/scenes/Raid.ts`, `src/scenes/Town.ts`, `src/scenes/Camp.ts` and the bench's files. Burns has new files in `src/towns/` and `src/rides/`, its entry in `src/rules/journey.ts`, and its call in `src/talks/dad.ts`. The friendship has only its own section in `docs/DESIGN.md`.

**For packing's brief:** `kitOf` in `src/rules/trip.ts` is the only place that says what comes along. Decide with Matt whether the trekking poles come in the same session: until they're sold, the hand only ever holds the bat. Raids in the first four towns stay as they are. The raid card is nearly full on small phones, so picking needs a place of its own.

**For Burns' brief:** Bend is still `closed`, and closed towns have to come last, so Burns is too. The dead battery stays a surprise, so neither the call nor the list of goals mentions it.

**The round after:** the brewery, with the foam bottle. Then the still.

## Still waiting for his playtest
- **New sounds nobody has judged yet:** the gadgets, the engine dying on the ride to Bend, the TVs and the rewinding. Also the rolling shelves, the rides, the music and the traps.
- **Words:** Bend's ride, camp and street, and the clerk's late fee.
- **The end of Portland on a real trip.** The bots have the parts after 7 raids and the food after 8. If that's a grind, Wren's bike goes to 1 and 2 parts first.
- **Wren's visits:** whether 12 turns of overtime is tense or just long, and whether her lines sound like her. And whether the workshop raid is too easy.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Watch out for
- **Packing makes raids harder**, so Bend's zombies may have to start gentler.
- **Brewing takes 6 food** on top of the road's 16, and the workbench's upgrades cost another raid or two. Check Bend with `npm run economy` once the brewery is in.
- **Burns' foil blanket** may be too strong together with the quiet bat.

## Coordinating
- Naming the order early and still letting the approved session go first worked. The one behind took in the other's work and did the piece that needed both.
- Ask for the yes to commit and to ship in one question. The workbench split them, and Matt had to answer more often.
- When Matt answers a question about approval with a change, read his own words in that session before giving the turn.
- Older sessions' previews can hold ports 5174 to 5176. Tell new sessions to take a free one, not to stop them.
