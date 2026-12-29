# Foundations

## Rules and visuals
- `src/rules/` holds what happens. It can't import Phaser, the page or the save, so `scripts/check.ts` runs it in Node. Imports there need the `.ts` ending. Add a check with every new rule.
- `src/rules/dice.ts`: anything random in the rules comes from `dice(seed, 'a name')`, never `Math.random`. Use a new name for each new use, so older places stay the same.
- `src/rules/camp.ts`: the first camp, its layout from a seed, steps, and time. Time is counted in half days: even is day, odd is night. A raid takes a half, and `sleep()` in `trip.ts` skips one for food.

## Saves
- `src/save.ts` is the only file that touches the browser's storage. `change({...})` updates the trip and saves it. A save that can't be read is kept under `rt.unreadable`.
- The trip's shape is in `src/rules/trip.ts`. For a new field, give it a default in `readTrip()`. For a changed shape, raise `v` and convert older ones there. Old saves and backup codes must keep working: `scripts/check.ts` tests them.
- A look is eight choices (`src/rules/look.ts`), each saved by its place in its list: only add to the end of a list. The first saves (`v` 1) held the number of a ready-made hero, and `readLook()` turns that into parts. `paintHero()` draws them. On a practice link any part can be set: `&look=4&hat=2&glasses=1`.
- `place` in the trip says whether you're at camp or in town. `whereYouAre()` turns that, or a raid under way, into the scene to open.
- A page with `?at=` is practice: it neither reads nor writes the real save.

## Art and layout
- `src/art.ts` draws everything on canvases, in `DAY` or `NIGHT` colors, with a tile 50 units wide. Scenes turn those into textures as they start.
- The game is at least 1080x1920 and grows with the screen's shape (`Scale.EXPAND`). A new screen size restarts the scene (`src/main.ts`), so a scene must be able to start again from the save at any moment.
- Text and buttons are page elements (`src/ui.ts`, `src/style.css`). The camp measures its header and message card, and fits the board between them.

## The town
- `src/scenes/Town.ts` lays out Forks between the header and the card, as parts of the height left over, and says what each place does when tapped. `src/town-art.ts` draws the buildings. The camp's road sign leads in, raids start here, and you come back here if you made it out (or to camp if you didn't).
- Each place is a `tapSpot()` (`src/ui.ts`): an unseen button over the picture. It counts where the finger lifts, so a finger that slides still works. Use it for anything drawn that can be tapped.
- The mechanic: the repairs, their order and cost are in `src/rules/bike.ts`, and everything he says is in `src/mechanic.ts`. `trip.bike` counts the repairs done, and `paintBike()` in `src/art.ts` draws each stage, at camp and outside the garage. Lines on the card have to fit in three rows at 375 wide.
- The shop: stock, prices and what can be bought when are in `src/rules/shop.ts`, and everything said there is in `src/shopkeeper.ts`. Goods are painted by `GOODS` in `src/art.ts`. Buying something small puts the menu straight back up; an upgrade shows its item card.
- The wreck, for free scavenging: `src/rules/scavenge.ts`, with its lines in `src/wreck.ts`. What's found hangs on the trip's seed and the time, so it can't be tried again for something better.
- Buying is `pickMenu()` in `src/pick-menu.ts`: pick a thing, hear about it, get it. The mechanic and the shop use it. With more than three things it goes two to a row.
- Anyone you talk to is a `Person` in `src/people.ts`: a name and a portrait. `talk()` puts them beside a bubble with their words. Words have to fit beside the portrait at 375 wide.
- Every new upgrade gets an item card: `itemCard()` in `src/item-card.ts`. The bike's pictures are `UPGRADES` in `src/art.ts`.
- The header and menu it shares with the camp are in `src/hud.ts`.
- The milestones: `src/rules/milestones.ts` says what they are and what the road takes, from `trip.moose`, `trip.bike` and `trip.packed`. `openMilestones()` in `src/milestones.ts` lists them, with the button to pack only at the road itself. After anything in town that can finish one, call `progress()` in `Town.ts`: it updates the count and shows the card when the road opens. If the last one is finished elsewhere, as Moose is, the card shows when you next see the street. `trip.opened` is set when it closes, so it shows once, and the logs stay until then.
- Check a new town at 375x553 too: that's a small iPhone with Safari's bars showing.

## The map
- `src/scenes/Map.ts`, painted by `src/map-art.ts`. The open road leads there. It isn't a `place` in the save: closing the game on the map brings you back in town.
- Towns are in `src/rules/journey.ts` by their real latitude and longitude, and the coasts and roads are drawn from the same, so a new town lands where it belongs. The close-up only covers the coast between Forks and Aberdeen: `projection()` decides what's in view.

## Input
`src/swipe.ts`: a swipe is a step, and holding it keeps walking. Bumping into something lets go of it, so you never use a thing twice by accident. In camp, a tap on the tent or the road sign uses it from anywhere.

Nothing on the page can be selected except in fields (`src/style.css`). Handle keys with `addEventListener`: an `onkeydown` that returns false cancels the key, which once made the name field refuse every letter.

## Testing in the preview pane
A hidden pane runs at about 12 frames a second, so wait a full second between scripted steps. If steps still get lost, run `window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16)` in the page, then take a screenshot to set it going.
