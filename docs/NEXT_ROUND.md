# Handoff for the next round

Written at the end of the ninth round, on 2026-12-30. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Packing for raids**, on practice links, with the belt scene and the trekking poles.
- **Burns' ride and camp**, on practice links: the hitchhiker and his card, the round barn, Dad's first call.
- **The design of Wren's friendship.** Only docs.

Nothing is unfinished on a branch.

## What Matt decided
- **Packing:** one loop holds all you have of one gadget, and all bought bottles share one. Batteries and fish heads take none. Day and night each remember their own pick.
- **The poles:** 8 scrap. A shove is silent, sends a zombie two steps back and leaves it flat for 4 turns.
- **Wren's voice** is flat and practical, with no big sad secret. She watches the road for a big rig to strip, and no line explains more: "We will find out later."
- **Kevin** is ostensibly the name of her favorite tool, and she talks about him like a person. In her story he's the missing 10 mm wrench, so he can't turn up anywhere before her last level.
- **The hitchhiker's** sign and what he says the second time are both Matt's own words. Keep them exactly.

## The next round
Two picks that can run together:
1. **The brewery**, Bend's second raid: foam to hide in, the kettle in the back room, then the foam bottle at the bench. It's next in build order, and packing is in now.
2. **Burns' street**, by day and night. On practice links.

**Who owns what:** the brewery has the raid files, the bench's files, `src/save.ts`, `src/rules/trip.ts` and `src/towns/bend.ts`. The street has Burns' files in `src/towns/`. Both need `src/scenes/Town.ts` and `src/rules/shop.ts` a little: give those to the street, and have the brewery ask.

**For the brewery's brief:** the kettle takes no room in the bag, and is back there if you lose the raid. Run the bots with packed kits, the poles too. How long the foam lasts and how many taps there are is still open.

**For the street's brief:** the ball of string gives your first piece, but string as a material is a later item and would change the save. Decide with Matt whether the ball only talks for now. The shop needs words for the poles, and `scripts/check.ts` says which.

**Left for the round after:** Wren's friendship up to level 2. It changes the save and the camp, so not beside the brewery or the still.

## Still waiting for his playtest
- **Packing:** whether the poles are worth it, and the belt scene's words, which are first drafts.
- **Burns:** the ride and the barn on his phone.
- **New sounds nobody has judged yet:** the gadgets, the engine dying on the ride to Bend, the TVs and the rewinding. Also the rolling shelves, the rides, the music and the traps.
- **Words:** Bend's ride, camp and street, and the clerk's late fee.
- **The end of Portland on a real trip.** The bots have the parts after 7 raids and the food after 8. If that's a grind, Wren's bike goes to 1 and 2 parts first.
- **Wren's visits:** whether 12 turns of overtime is tense or just long, and whether the workshop raid is too easy.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Watch out for
- **Brewing takes 6 food** on top of the road's 16, and the workbench's upgrades cost another raid or two. Check Bend with `npm run economy` once the brewery is in.
- **Burns' foil blanket** may be too strong together with the quiet bat.

## Coordinating
- Letting the finished branch ship while the other still tested saved time, even though the other one changed the save.
- Messages to a busy session can arrive late. When one asks again, repeat the whole answer.
- A question about files another session owns got a quick yes because the two exact lines were in it. Ask for that in the briefs.
- Older sessions' previews held ports 5174 to 5176. New sessions took 5177 and up, with an entry in `.claude/launch.json` that isn't committed.
