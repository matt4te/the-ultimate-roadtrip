# The Ultimate Roadtrip

A mobile-first road trip video game. Matt builds it mostly from his phone, steering Claude Code sessions on his Mac through Remote Control. He can't see the Mac screen, run a simulator or open devtools during those sessions, so every change has to be testable from a phone browser.

## Where things stand
The project, workflow and deploy are set up. **There is no game yet, and the design and engine aren't chosen.** The next step is hearing Matt's game details: see "Next" in `ROADMAP.md`. Don't pick an engine or build game code before that. Update this section once it's out of date.

## Stack
- TypeScript (strict) + Vite. Engine: undecided (`docs/DESIGN.md`)
- Deployed to GitHub Pages: https://matt4te.github.io/the-ultimate-roadtrip/
- Design for touch first; keyboard is a bonus for desktop

## Layout
- `src/main.ts`: entry point, only a placeholder page for now
- `scripts/`: shipping, packages, cleaning up
- `docs/DESIGN.md`: what the game is. Only what Matt has said or approved goes in as decided
- `ROADMAP.md`: what to build, in order
- `.github/workflows/deploy.yml`: builds and publishes to Pages on every push to `main`

## Commands
- `npm run dev`: dev server on the LAN (the preview pane uses port 5174, from `.claude/launch.json`)
- `npm run build`: typecheck + production build (must pass before any commit)
- `npm run typecheck`: types only
- `npm run ship`: once Matt has approved and the work is committed, takes in anything new on `main`, builds, pushes, waits for the deploy and updates the main folder. Use it instead of pushing by hand. It takes a minute or two
- `npm run tidy`: lists old session copies and the space they take; `-- --clear` deletes the packages and builds of those not in use. Ask Matt before clearing
- Packages: don't run `npm ci` by hand. The commands above first check that every package is there (`scripts/deps.mjs`) and install what's missing. A session's worktree uses the main folder's `node_modules`

## Phone workflow (how Matt tests)
1. Claude makes the change, runs `npm run build`, and checks it in the preview pane at phone size.
2. When Matt approves, Claude commits and runs `npm run ship`, which reports when it's live.
3. Matt reloads the Pages URL on his phone.

## Working rules for remote sessions
- Keep replies short and scannable. Matt is reading on a phone.
- Say what changed in game terms, not just file names.
- After each meaningful change, give one line on what to try on the phone to verify it.
- Commit in small, working increments so a bad change is easy to roll back.
- Never leave `main` broken. If a build fails, fix it before pushing.
- For a design decision (mechanics, art direction, controls), give a recommendation and ask rather than guessing.

## Session habits
- One session per feature; follow-up tweaks stay in the same session. Run one session at a time, since each ships straight to `main`.
- Sessions usually run in a git worktree: `npm run ship` pushes to `main` from there.
- Tick roadmap items off as they ship. Name sections by their subject, not by number, and ask Matt before restructuring it.
- This file is read in full at the start of every session, so keep it short. Details of each system go in `docs/code/`, one file per system, updated in the same commit as the code.

## Notes
- The project sits in an iCloud-synced folder. `node_modules` and `dist` are marked with the `com.apple.fileprovider.ignore#P` xattr so iCloud skips them. If either is deleted and recreated in the main folder, re-mark it:
  `xattr -w 'com.apple.fileprovider.ignore#P' 1 node_modules dist`
- The folder name has spaces: quote paths in shell commands.
- On this Mac `ls` is an alias for `eza`, which hangs forever in a session's shell if it's given no path. Use `/bin/ls`, or always give a path.
- The repo is public. Git commits use the GitHub noreply email (set in the repo's local git config).
- The previous game, `../mazes_and_magic`, uses the same workflow and is a good reference for how things were solved there.
