# Foundations

## Rules and visuals
- `src/rules/` holds what happens. It can't import Phaser, the page or the save, so `scripts/check.ts` runs it in Node. Imports there need the `.ts` ending. Add a check with every new rule.
- `src/rules/dice.ts`: anything random in the rules comes from `dice(seed, 'a name')`, never `Math.random`. Use a new name for each new use, so older places stay the same.
- `src/rules/camp.ts`: the first camp, its layout from a seed, steps, and time. Time is counted in half days: even is day, odd is night.

## Saves
- `src/save.ts` is the only file that touches the browser's storage. `change({...})` updates the trip and saves it. A save that can't be read is kept under `rt.unreadable`.
- The trip's shape is in `src/rules/trip.ts`. For a new field, give it a default in `readTrip()`. For a changed shape, raise `v` and convert older ones there. Old saves and backup codes must keep working: `scripts/check.ts` tests them.
- `HEROES` (`src/heroes.ts`) is saved by position: only add to the end, and raise `LOOKS`.
- A page with `?at=` is practice: it neither reads nor writes the real save.

## Art and layout
- `src/art.ts` draws everything on canvases, in `DAY` or `NIGHT` colors, with a tile 50 units wide. Scenes turn those into textures as they start.
- The game is at least 1080x1920 and grows with the screen's shape (`Scale.EXPAND`). A new screen size restarts the scene (`src/main.ts`), so a scene must be able to start again from the save at any moment.
- Text and buttons are page elements (`src/ui.ts`, `src/style.css`). The camp measures its header and message card, and fits the board between them.

## Input
`src/swipe.ts`: a swipe is a step, and holding it keeps walking. Bumping into something lets go of it, so you never use a thing twice by accident.

## Testing in the preview pane
A hidden pane runs at about 12 frames a second, so wait a full second between scripted steps.
