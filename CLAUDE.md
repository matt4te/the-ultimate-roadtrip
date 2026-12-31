# The Ultimate Roadtrip

A mobile-first road trip video game. Matt builds it mostly from his phone, steering Claude Code sessions on his Mac through Remote Control. He can't see the Mac screen, run a simulator or open devtools during those sessions, so every change has to be testable from a phone browser.

## Where things stand
"Foundations" is built: title screen, hero picker, saves, and a camp to walk around by day and night. Two raids, the gas station (don't be seen) and the grocery (don't be heard), are playable from the town, which the camp's road sign leads into. Matt finds the first workable, and wants to reconsider how raids play after a few towns ("Rethink how raids play" in `ROADMAP.md`). Dad's radio calls give each town's goals, and some things wait until you've heard them. Moose the cat can be won over on raids, and then lives at camp, where you talk with him and a friendship grows, and can come along on raids. The milestones open the road out of Forks, and you can ride to Aberdeen, the second town, and walk around its camp and street. Its two raids are playable: the cannery (be loud while it pours) and the sawmill (be loud while it's quiet), which holds the drawbridge's crank, Aberdeen's third milestone. The ride to Astoria, the third town, its camp, its street and its first raid, the docks (sea lions bark, and zombies go to the barking), are playable, with the first two-way talk with Dad. So is its second raid, the film museum (some of the wax figures are zombies, and a noise makes those turn their heads). Cumin the dog can be won over at the docks in three visits with Moose, and then lives at Astoria's camp, with conversations, a friendship up to its second level and scenes with Moose, and can come along on raids instead of Moose: he charges by day, and whines near zombies by night. Astoria's mechanic fits a heater for Moose, a roof rack and a bed for Cumin. Each town's shop has goods of its own: Astoria's are fish heads, a fishing rod and a lamp. Astoria can be finished: Cumin clears the sea lions off the road out. Portland, the fourth town, is open and can be finished, and the game ends there for now: its ride, the rose garden camp, its street, where you stand in line at a food cart, and both raids, the bookstore (push and pull shelves on wheels) and the school's bike workshop (lure zombies into traps, or push things onto them), are playable. Wren, the teen mechanic, can be won over at the workshop in three visits, and then lives at camp, where she builds the sidecar for her tall bike, Cumin's helmet and the roof rack. On the road out she clears a bridge full of bikes. The bookstore's book comes to camp, and Moose sleeps on it. A night trader there sells batteries, which make your light reach farther for one night raid. Bend, the fifth town, is designed, with crafting and packing for raids. On practice links only, you can ride there, walk around its camp by the river and its street, hear Dad's first call, put things together at Wren's workbench for gadgets to use on raids and two upgrades, pack for raids (one hand, for the bat or the trekking poles, and 3 loops on a belt), and play both raids: the video store (TVs hold the zombies' attention until the tape runs out) and the brewery (open a tap and hide in the foam), which has the copper kettle, Bend's first milestone, and teaches Wren to make foam bottles. A new trip starts with an intro. The game has sound and guitar music, both made in code, each with a switch. Matt has played the first three towns from start to finish, and his feedback is in: every raid has a vending machine that costs a heart, bites knock loot out of your bag, raids are harder from Aberdeen on, a countdown shows where the next zombie will come in, and each ends with turns, bites, times spotted and a word from whoever came along. Riding on from a town gives you its postcard, and they hang on your tent. The fishing rod empties vending machines without costing a heart, and the camps where it doesn't rain have a campfire. The shape of the journey is agreed (`docs/JOURNEY.md`). Burns, the sixth town, is designed: zombies look for shade by day and warmth by night. Its ride, with a hitchhiker nobody lets in, its camp in a round barn and its street, with the solar saleswoman's shop, are on practice links too. It has no raids yet. Wren's friendship is designed, and not built yet. Next are Wren's friendship and Burns' solar farm. Update this section once it's out of date.

## Stack
- TypeScript (strict) + Vite. Engine: Phaser 4, portrait. Text, buttons and menus are page elements over it
- Deployed to GitHub Pages: https://matt4te.github.io/the-ultimate-roadtrip/
- Design for touch first; keyboard is a bonus for desktop

## Layout
- `src/rules/`: the game's rules, with no visuals or browser code, tested by `scripts/check.ts`
- `src/scenes/`: one file per Phaser scene. What you read goes at the top (`src/readouts.ts`), and the bottom is for what you touch
- `src/rides/`: what goes by on the ride to each town
- `src/towns/`: what each town looks like and what's said there, one file for each
- `docs/code/`: how each system works. Read `foundations.md` before changing saves, art, input, layout or towns, `raids.md` before changing raids, `moose.md` before changing Moose, `cumin-camp.md` before changing Cumin at camp, and `sound.md` before adding a sound
- `scripts/`: shipping, packages, cleaning up
- `docs/DESIGN.md`: what the game is. Only what Matt has said or approved goes in as decided
- `docs/JOURNEY.md`: the 30 towns, vehicles, companions and milestones
- `docs/VIBE.md`: how the early game feels, and a check for anything new. Go through it before showing Matt a new mechanic, town or character
- `docs/look/`: mockups of the agreed look
- `ROADMAP.md`: what to build, in order
- `docs/NEXT_ROUND.md`: the coordinator's handoff to the next round
- `.github/workflows/deploy.yml`: builds and publishes to Pages on every push to `main`

## Commands
- `npm run dev`: dev server on the LAN (the preview pane uses port 5174, from `.claude/launch.json`, where `game-2` and `game-3` are for sessions running side by side)
- `npm run build`: typecheck + production build (must pass before any commit)
- `npm run typecheck`: types only
- `npm run check`: tests the rules. Every build runs it too
- `npm run sim`: bots play hundreds of raids, for balancing (`npm run sim 60 grocery` for fewer, at one site). Run it before and after changing a raid's rules
- `npm run economy`: bots play whole towns, to see how many raids it takes to get what each one asks for
- `npm run ship`: once Matt has approved and the work is committed, takes in anything new on `main`, builds, pushes, waits for the deploy and updates the main folder. Use it instead of pushing by hand. It takes a minute or two
- `npm run tidy`: lists old session copies and the space they take; `-- --clear` deletes the packages and builds of those not in use. Ask Matt before clearing
- Packages: don't run `npm ci` by hand. The commands above first check that every package is there (`scripts/deps.mjs`) and install what's missing. A session's worktree uses the main folder's `node_modules`

## Phone workflow (how Matt tests)
1. Claude makes the change, runs `npm run build`, and checks it in the preview pane at phone size.
2. When Matt approves, Claude commits and runs `npm run ship`, which reports when it's live.
3. Matt reloads the Pages URL on his phone.

Practice link: `/?at=camp&time=night&seed=5&look=4&name=Riley` (or `at=town`, `at=road` for a town's road out with everything done, in Astoria or Portland, `at=map`, `at=ride`, `at=raid`, `at=raid&site=grocery` `site=cannery`, `site=sawmill`, `site=docks`, `site=museum`, `site=bookstore`, `site=workshop`, `site=video` or `site=brewery`; `at=intro`; also `&food=0`, `&parts=4`, `&bike=2` for repairs done, `&scrap=9`, `&bottles=2`, `&gear=bat,bag,light,coat,rod,lamp,poles`, `&heads=4` for fish heads, `&batteries=1` to `3`, `&alarm=2`, `&marbles=2`, `&soup=2` and `&foam=2` for gadgets (`&foam=0`: Wren knows how to make foam bottles, and you have none), `&kettle` for having the brewery's kettle, `&better=bat,rod` for Wren's upgrades, `&pack=poles,light,rod` for what's packed (`&pack` alone: the belt, and nothing picked yet), `&belt` with `at=town&town=bend` for the scene that introduces packing, `&gifted` for having had her present at the workbench, `&crates=3` for unmarked crates opened, `&looked` for nothing in the shops being new, `&tier=0` to `2` for how hard a raid is, `&rested=1`, `&moose=2` for how far you've got with him, `&with=cumin`, `moose` or `nobody` for who comes along, `&friend=2` for how close you are and `&ready` for his next story, `&dog=2` for how close you are to Cumin (also with `&ready`), `&scene=1` to `7` for his scenes with Moose (`7`: all seen), `&settle` for the scene of finding camp, `&packed=1` for the road's supplies, `&did=NNE.` for steps already taken on a raid (`w` is a whistle, in the museum, `f81` tosses food to tile 81, at the docks, `r75` casts the rod at tile 75, `cN`, `cE`, `cS` or `cW` is Cumin's charge, `h` hands Wren her parts, `ga`, `gm`, `gs` and `gf` use the alarm clock, the marbles, the soup and the foam bottle, and in the bookstore `pN`, `pE`, `pS` or `pW` steps that way pulling a shelf), `&cumin=2` for how far you've got with him, `&wren=1` to `3` for how far you've got with her (at the right time of day and with the parts, unless you say otherwise), `&handed` for her having the parts already, `&grade=A`, `A-` or `see` for her grade, `&book` for the book at camp (`&book=2`: Moose isn't always on it), `&fitted=heater,rack,seat,sidecar,helmet` for the mechanics' jobs in Astoria and Portland, `&crank` for having the drawbridge's crank, `&call=hello`, `goals`, `moose`, `dog` or `wren` for one of Dad's calls waiting, `&tip=camp`, `raid`, `spotted`, `town` or `food,scrap,parts` for a tutorial card, `&town=aberdeen`, `astoria`, `portland`, `bend` or `burns` (with `at=ride`, where the ride goes; Bend has its ride, camp, map, street and both raids, and Burns its ride, camp and street), `&cards` for days and raids on the postcards (`&cards=portland`: Portland's too), `&queued` for having stood in Portland's line, `&car=2` for the hatchback's jobs done, or any part of a look, like `&hat=2`) opens a place directly and saves nothing. Give Matt one whenever a change isn't on the way in, and add options for what's new.

## Working rules for remote sessions
- Keep replies short and scannable. Matt is reading on a phone.
- Say what changed in game terms, not just file names.
- After each meaningful change, give one line on what to try on the phone to verify it.
- Commit in small, working increments so a bad change is easy to roll back.
- Never leave `main` broken. If a build fails, fix it before pushing.
- For a design decision (mechanics, art direction, controls), give a recommendation and ask rather than guessing.

## Session habits
- When Matt asks for anything like roadmap coordination (what's next, the next round, parallel sessions), use the `roadmap-coordinator` skill. That session picks the work, starts the sessions, and coordinates shipping and the roadmap. It never builds features.
- One session per feature; follow-up tweaks stay in the same session. At most two sessions at once, or three in a coordinated round, on parts that share little code. Each ships straight to `main`, so only one ships at a time, and the others take in `main` and test again before they ship.
- Sessions usually run in a git worktree: `npm run ship` pushes to `main` from there.
- Tick roadmap items off as they ship. In a coordinated round only the coordinator edits `ROADMAP.md` and this file. Name sections by their subject, not by number, and ask Matt before restructuring it.
- This file is read in full at the start of every session, so keep it short. Details of each system go in `docs/code/`, one file per system, updated in the same commit as the code.

## Notes
- The project sits in an iCloud-synced folder. `node_modules` and `dist` are marked with the `com.apple.fileprovider.ignore#P` xattr so iCloud skips them. If either is deleted and recreated in the main folder, re-mark it:
  `xattr -w 'com.apple.fileprovider.ignore#P' 1 node_modules dist`
- The folder name has spaces: quote paths in shell commands.
- On this Mac `ls` is an alias for `eza`, which hangs forever in a session's shell if it's given no path. Use `/bin/ls`, or always give a path.
- The repo is public. Git commits use the GitHub noreply email (set in the repo's local git config).
- The previous game, `../mazes_and_magic`, uses the same workflow and is a good reference for how things were solved there.
