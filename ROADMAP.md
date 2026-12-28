# Roadmap

In build order. Each section should become small commits that can be tested on a phone.

## Setup
- [x] Project, workflow scripts, docs, and automatic deploy to GitHub Pages
- [x] Shipping from a session copy (worktree) works

## Next: game design
- [ ] Matt shares the details of the game
- [ ] Claude revises its open questions (`docs/DESIGN.md`) to fit those details, then asks them
- [ ] Write the agreed design in `docs/DESIGN.md` and choose the engine
- [ ] Plan the sections after "Early fixes" from the design

## Starter build
- [ ] Title screen and one placeholder scene with touch controls, in the chosen engine, checked on Matt's phone

## Early fixes
Easier to add at the start than later. Review them against the design first.
- [ ] Versioned saves that go through one file, with a backup code
- [ ] Seeded randomness, so any run can be replayed
- [ ] Practice links that jump to any point in the game and save nothing
- [ ] Game rules kept separate from the visuals, so they can be tested and balanced without a screen
- [ ] Build number on the title screen, to see whether the phone has the latest version
