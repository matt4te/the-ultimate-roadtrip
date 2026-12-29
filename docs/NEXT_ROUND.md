# Handoff for the next round

Written at the end of the third round of 2026-12-29. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Cumin's bed, Dad's second call and the road out.** Astoria can be finished. The road leads to the map, where Portland is "not open yet", and the trip waits in Astoria.
- **Cumin on raids**, and the row of faces that chooses Moose, Cumin or nobody.

Nothing is unfinished on a branch.

## What Matt decided
- The road out stops at a Portland that isn't open, rather than building its ride and camp now.
- Cumin gets 2 charges by day, and zombies stay down for 5 turns. By night he whines within 5 steps and shakes within 3, and one food from the bag buys a charge.
- Sessions don't need archiving after a round.

He approved both features. Their words are still marked as first drafts in `docs/DESIGN.md`.

## Still open
- Does Cumin's whining help at night? Bots already see every zombie, so only Matt can tell. They get home as often with him as with Moose or alone.
- The splash as the sea lions leave: the session couldn't hear it, and Matt hasn't mentioned it.
- Does barking matter enough at the docks? Matt hasn't said.
- Does the lighthouse lamp replace the flashlight? The coordinator leans yes.
- On an iPhone: does a podcast play on, does the silent switch mute the game, does sound come back after switching apps? Nobody has reported trying it.
- Left off the roadmap: hiding by standing still among the wax figures. Bring it up when raids are rethought.

## Picks to lean toward
1. **Cumin at camp:** his conversations, his friendship and its second level, and his scenes with Moose. Mostly `src/rules/friends.ts`, `camp.ts`, `src/scenes/Camp.ts` and `src/talks/`.
2. **Astoria's shop goods:** fish heads, the fishing rod and the lamp. Mostly `src/rules/shop.ts`, `raid.ts`, `lions.ts`, `src/scenes/Raid.ts` and the shop in `Town.ts`. Settle with Matt first: whether the lamp replaces the flashlight, whether batteries are in, and how the menu fits more than eight goods.

They share little code except the save: the friendship needs a new field, and fish heads probably do too. Have one session add the fields for both and ship first. The Aberdeen card is one line in `src/towns/aberdeen.ts`, and can go along with the second pick.

After these comes the second playtest, then designing Portland. It's only a name and a spot on the map now (`AHEAD` in `src/rules/journey.ts`), and moves into `TOWNS` once it has a camp.

## Coordinating
- Auto mode blocked a ship that only the coordinator had asked for. It went through once Matt said "Ship it" in that session. The skill now has sessions ask him for that along with his approval.
- Both sessions changed the "Proposed" part of `docs/DESIGN.md`, which was the only conflict.
- The preview ports are free: two servers left by older sessions were stopped, with Matt's OK, and both sessions stopped their own.
