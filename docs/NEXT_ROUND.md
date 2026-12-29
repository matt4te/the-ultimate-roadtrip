# Handoff for the next round

Written at the end of the round of 2026-12-29. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **The shops.** Ordinary gear is sold all day. Forks has the bat and the bag, and a flashlight at night. Aberdeen has a storm coat (one more heart on every raid), and at night an unmarked crate with a surprise in it. Later towns also sell what you skipped.
- **The film museum**, Astoria's second raid: wax figures, some of them real, and parts in the cells. You can whistle to see whose head turns, and hit a real one from behind.
- Tapping a sea lion on Astoria's street makes it bark.

Nothing is unfinished on a branch.

## What Matt decided
- The upgrades above, with the coat at 10 scrap, the flashlight at 5 and the crate at 3.
- The mechanic's jobs move up, ahead of Cumin at camp and on raids.
- Batteries are an idea for a shop, not designed yet.

## Still open
- Does barking matter enough at the docks? Does the intro run smoothly on his phone? Matt hasn't said.
- Does the lighthouse lamp replace the flashlight? The coordinator leans yes.
- Left off the roadmap: hiding by standing still among the wax figures. Bring it up when raids are rethought.

## Picks to lean toward
1. **Winning Cumin over at the docks.** The main milestone, and what most of Astoria waits for. Mostly raid code: `src/rules/raid.ts`, `lions.ts`, `pal.ts`, `src/scenes/Raid.ts`. `docs/code/raids.md` lists what he needs there.
2. **The mechanic's heater and roof rack.** They give the museum's parts a use. Mostly `src/rules/bike.ts`, `travel.ts`, `friends.ts` and the garage in `src/scenes/Town.ts`. Cumin's seat waits until he's won over. Settle with Matt first: what each costs, and how many parts the rack keeps.

They share little code, but both add something to the save, and the skill allows only one pick to do that. Either have one session add both fields and ship first, or run them one after the other.

Leave Astoria's shop goods for later: the rod and fish heads rework the same raid screen as Cumin.

## Coordinating
- The shops session shipped as soon as Matt told it to, without waiting for its turn. It checked first that nobody else was shipping, and it went fine.
- Telling the museum session exactly what changed on `main` kept its merge to two small conflicts.
- Only one session raised `RAID_RULES`. Name which one in the briefs.
