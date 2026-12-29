# Handoff for the next round

Written at the end of the second round of 2026-12-29. `ROADMAP.md` is the plan; this is what it doesn't say.

## Shipped
- **Winning Cumin over** at the docks: the chase, the dark and the tug of war. Then he sits at Astoria's camp with a line or two.
- **The mechanic's heater and roof rack**, and Moose's fourth level, "Trusts you", with its story.
- **A first pass at sound**, made in code, Cumin included. It starts on, with a switch in the menu.

Nothing is unfinished on a branch.

## What Matt decided
- Prices in parts: heater 2, rack 3 (keeps up to 3 parts when you move on), Cumin's seat 4.
- The heater gives 9 points, half of Moose's fourth level. At that level he leaves you something one sleep in two.
- Sound: quiet, with loud moments. Music stays under Polish.
- How Cumin looks, how each step works, and his voice: his barks land inside words. The lines are first drafts.

## Still open
- Does barking matter enough at the docks? Matt hasn't said.
- Does the lighthouse lamp replace the flashlight? The coordinator leans yes.
- On an iPhone: does a podcast play on, does the silent switch mute the game, does sound come back after switching apps? The code is meant to do all three, but nobody has reported trying it.
- In the tug of war, wasting all your food means trying again on another raid. Matt was asked whether that's fair, and raised nothing.
- Left off the roadmap: hiding by standing still among the wax figures. Bring it up when raids are rethought.

## Picks to lean toward
1. **Cumin's seat and the road out.** Finishes Astoria, and makes the roof rack count. Mostly `src/rules/bike.ts`, `milestones.ts`, `calls.ts` and `src/scenes/Town.ts`. `docs/code/foundations.md` says how to open the seat in the menu. Settle with Matt first: Portland isn't built, so where does the road lead for now?
2. **Cumin on raids.** Mostly `src/rules/raid.ts`, `pal.ts`, `cumin.ts` and `src/scenes/Raid.ts`, and the raid card in `Town.ts`. Any change to his rules means raising `RAID_RULES`.

They share little code except `Town.ts`, in different parts of it. Only the second should need to change the save (who comes along); the seat can go in `fitted`.

Leave for later: Cumin at camp, which also adds to the save, and Astoria's shop goods, which rework the same raid screen as the second pick. After Astoria comes the second playtest.

## Coordinating
- Having the first session to ship add the save fields for both worked: no save conflicts.
- Sound was approved while Cumin waited for Matt, so it went first. Cumin's sounds followed as a small second version.
- The mechanic session shipped on Matt's word, as the shops did last time. The skill now allows that, with checks.
- Preview servers left by earlier sessions still hold ports 5175 and 5176, which `game-2` and `game-3` need. Archiving those sessions should free them.
