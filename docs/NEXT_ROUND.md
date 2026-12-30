# Handoff for the next round

Written at the end of the fourth round of 2026-12-30. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Portland's street**, and Portland is open to real trips. It can't be finished yet, and you can't ride back to Astoria.
- **The school's bike workshop**, the raid only, on practice links.
- **A warning before another zombie arrives**, on every raid.
- **Postcards**, and menus that fit narrow phones.

Nothing is unfinished on a branch.

## What Matt decided
- **The traps:** each works once, and none takes a heart. A bell draws everyone nearby. A chain holds a zombie for 5 turns and you for 2. A wheel knocks down a line of zombies, and pushes you back a step. The first swipe toward a trap only shows what it does.
- **The food cart's line:** the full wait happens the first time only, and ducking under the rope sends you back to the start.
- **The warning** shows the exact spot, five turns ahead.
- **Postcards** come when you ride on, hang on the tent, and have you in the picture. They give you nothing: they're a keepsake.
- **The workshop stays off the street** until Wren is in it.

## The next round
Matt hasn't chosen yet. These three can run together:
1. **Winning Wren over**, in three visits, with the workshop opening on Portland's street. It's the biggest piece, and nothing else in Portland moves without it. The design is settled in `docs/DESIGN.md`, and `docs/code/raids.md` has notes for her visits. It's the one that changes the save.
2. **A better end to a raid.** It can count turns, bites and times spotted from the raid itself, so it shouldn't need the save.
3. **The book from the bookstore at camp**, with Moose asleep on it, and the night traders' lines. Small, and it needs nothing in the save.

**Who owns what:** Wren's session has the raid rules, `src/scenes/Raid.ts` apart from `finish()`, the save, and Portland's `raids`, so the entrance trick on the roadmap goes to it. The raid ending has `finish()`. The book has `src/scenes/Camp.ts` and the traders in `src/towns/portland.ts`.

**Not together with Wren:** favors and batteries, since both probably change the save, and favors change what's found on raids too.

## Ask Matt first
- **Wren's grade:** does it change anything later, or is it only what she argues about? Lean: she remembers it and brings it up, and nothing else.
- **The end of a raid:** what whoever came along says, and whether never being spotted gets a mention. Lean: yes, but no loot for it.
- **Favors,** before building them: how many a town, what they pay, and whether the first three towns get them too. Lean: 2 or 3, tried in Portland first.

## Still waiting for his playtest
- **Portland on a real trip.** Parts have no use there until Wren is in, so they can pile up. If that spoils her prices, raise them or give less.
- **The workshop:** too easy? Bots got home 87 to 100% of the time.
- **Sounds:** the rolling shelves, the rides, the music, and now the traps. Sessions can only measure them.
- **Hard nights** at the sawmill and the museum: if they're unfair, the hard hat goes first.
- **Hearts and vending machines, Aberdeen's grind, and the rod, lamp and fish heads:** worth it? This also decides the barking at the docks.
- **Text over the early animations:** still there on a new trip?

## Coordinating
- Shipping the save change first worked: it had to be live before the street let people leave Astoria.
- `git merge-tree --write-tree --name-only origin/main <branch>` shows conflicts without touching anything. Run it before giving a turn, and tell the session what it will meet.
- Test trips made by hand in a later town need `stops`, one entry for each town left behind.
- Servers from old sessions can still hold the preview ports, so a session may end up on another one.
