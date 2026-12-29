# Handoff for the next round

Written at the end of the fourth round of 2026-12-29. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Cumin at camp:** 14 conversations, his friendship to its second level, his story, small gifts, and six scenes with Moose, which start with a tap on a bouncing ball.
- **Astoria's shop:** fish heads, the fishing rod and the lighthouse lamp, and two tabs, Supplies and Gear, in every town's shop. Aberdeen's bridge card is fixed too.

Nothing is unfinished on a branch.

## What Matt decided
- The lamp replaces the flashlight, and there are no batteries for now. They're an idea for Portland's shop.
- Fish heads are 2 for 1 scrap, and you can carry 4. The rod is 10 scrap for 3 casts a raid. The lamp is 8.
- Barking at the docks waits for the second playtest.

He approved both features. Their words are still marked as first drafts in `docs/DESIGN.md`.

## Next: the second playtest
Matt plays all three towns from start to finish, on a new trip, before anything new is built. The next round starts from his notes. If he hasn't played yet, ask him to, or whether he'd rather design Portland first. Worth asking about:
- **Pace:** where it dragged, where he ran short or had too much, and whether raids still hold up by the third town.
- **Fish heads:** with bots they save about 2 food a raid by day, so they may be too cheap, and may make the barking matter even less.
- **The rod:** is it worth 10 scrap? Bots gain very little from it, even at the docks.
- **Cumin:** does his whining help at night? Bots see every zombie, so only Matt can tell. Are the scenes with Moose too often, or too rare? By day in Astoria, Moose gives up the bike's basket after the first one.
- **Sounds nobody has confirmed:** the rod's reel, and the splash as the sea lions leave.
- **On an iPhone:** does a podcast play on, does the silent switch mute the game, does sound come back after switching apps?

## Added by Matt since
After the playtest, before more towns are designed: what each stretch of the country is about, and wildcard towns ("The shape of the journey" in `ROADMAP.md`). Portland falls in the raiding stretch either way. `docs/VIBE.md` is new, and the coordinator checks picks against it.

## Picks to lean toward after it
1. **Fixes from the playtest**, grouped by the files they touch: camp and talks in one session, raids and shops in another.
2. **Portland:** design it with Matt before any session starts. It's only a name and a spot on the map now (`AHEAD` in `src/rules/journey.ts`), and moves into `TOWNS` once it has a camp.
3. **Sound for the intro and the rides**, if a small pick is needed. It shares little code with the others.

Left off the roadmap: hiding by standing still among the wax figures. Bring it up when raids are rethought.

## Coordinating
- Having one session commit the save fields for both first, and the other merge that exact commit, worked. The later conflicts were small: `src/rules/trip.ts`, `src/save.ts` and the end of `docs/DESIGN.md`.
- An identical copy of a source file, `rod 2.ts`, turned up in a session's folder, probably from iCloud. Look for names like that before `git add -A`.
- A change to the rod's rules now has to raise `RAID_RULES`, or raids under way replay wrongly.
