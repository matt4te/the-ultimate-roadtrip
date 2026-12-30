# Handoff for the next round

Written at the end of the round of 2026-12-30, which came out of Matt's second playtest. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Music:** eight guitar tunes made in code, day and night for camp, town, raids and rides, with a switch.
- **Harder raids:** a vending machine on every raid (a heart for 2 food or 2 scrap), bites that knock loot loose, and from Aberdeen on a harder start and a zombie in a hard hat.
- **Aberdeen's balance:** its raids give fewer parts, and more food and scrap. For bots it's all done in about 6 raids.
- **Fixes:** the bike by the tent, Cumin's last step made clear, and the camera that stuck at Astoria's camp.
- **Shops:** new goods are marked, and everything says what it does even when you're short.

Nothing is unfinished on a branch.

## What Matt decided
- Hearts can be spent, but wounds never last between raids.
- Steel strings for the guitar.
- Vending machines are in every town, on purpose, though the vibe check asks for things that belong to one place.
- Shop prices stay as they are until he has tried the goods. He finished the playtest without coming across the rod, fish heads or lamp.

## Ask Matt first
He hasn't said how any of this plays yet.
- **Hard nights:** are the sawmill and the museum unfair? Careful bots get home 82% and 78% of the time, and bots do better than people.
- **Hearts:** does he ever spend one at a vending machine? Does he notice the machine? Nothing points it out.
- **Aberdeen:** is the grind gone?
- **Rod, lamp and fish heads:** worth their price? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip? It couldn't be reproduced, and may have been the keyboard bug under Fixes.
- **Music:** does any tune grate after a while? Is the game still smooth, and the phone cool?
- The new lines for the shops are first drafts.

## Picks to lean toward
1. **The shape of the journey, then Portland:** design both with Matt before any session starts. Portland is only a name on the map (`AHEAD` in `src/rules/journey.ts`).
2. **Small fixes in town:** the mechanics' lines when you're short on parts, and the rod with vending machines. The first touches `Town.ts` and the town files, the second the raid rules, so it raises `RAID_RULES`.
3. **Sound for the intro and the rides**, and a campfire you can see. They share little code with the others.

2 and 3 can run together while Portland is being designed.

## Coordinating
- **Sessions don't take Matt's yes from the coordinator.** Auto mode blocked a ship he had approved only in the coordinator's session. Send him to each session with the exact words to reply, in the first message that says something is ready.
- Reviewing a session's changes before he approves, and giving it the turn in advance, saved a wait.
- When a playtest note says something was never seen, first check when it shipped and whether anything in the game points to it.
