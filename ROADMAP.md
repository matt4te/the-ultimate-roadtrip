# Roadmap

In build order. Each section should become small commits that can be tested on a phone. The first five sections test the core of the game before anything is scaled up. Details of the design are in `docs/DESIGN.md`.

## Setup
- [x] Project, workflow scripts, docs, and automatic deploy to GitHub Pages
- [x] Shipping from a session copy (worktree) works

## Design
- [x] Matt shares the details of the game
- [x] Core design agreed: raids, companions, failure, setting, tone
- [x] Look (travel poster, with day and night), portrait, Phaser 4, 30 towns
- [x] The journey (`docs/JOURNEY.md`), and how day and night work
- [x] Who's waiting at home: Dad, on the radio
- [ ] Refine the companions

## Foundations
- [x] Phaser 4, portrait, and the poster look in day and night colors
- [x] Title screen with a build number, to see whether the phone has the latest version
- [x] Touch controls: swipe to step, tap for buttons
- [x] New game: pick a look, boy or girl, and a name
- [x] Versioned saves that go through one file, with a backup code
- [x] Seeded randomness, so any raid can be replayed
- [x] Practice links that jump to any point in the game and save nothing
- [x] Game rules kept separate from the visuals, so they can be tested and balanced without a screen
- [x] A camp to walk around by day and night, with Dad on the radio
- [x] Checked on Matt's phone

## One great raid
We don't move on until this is fun on the phone.
- [x] A grid site to walk around: you step, then the zombies step
- [x] Sneaking: enemies show what they can see, and hiding and distractions work
- [x] Fighting: a melee weapon, a thrown one, health
- [x] Loot, limited bag space, and an exit: leave now or push on
- [x] One puzzle: getting the power back on to open a door
- [x] Losing: the haul and the entry cost are gone, nothing else
- [x] Layouts that vary, so a second visit plays differently
- [x] The same site at night: a flashlight, faster zombies, better loot
- [ ] Tune it with Matt until it's fun
- [ ] Decide with Matt: keep turn-based, or change it?

## First town
- [ ] A town screen with places to tap, by day and by night
- [ ] Time passes with each raid, and you can sleep
- [ ] Two paid raid sites and one free scavenging spot
- [ ] A shop for bartering
- [ ] A mechanic who upgrades the bike
- [ ] Milestones that open the road out

## First companion
- [ ] Moose the cat, to find and win over
- [ ] Moose joins raids: sees in the dark and slips through gaps
- [ ] Dialogue, and a friendship that grows

## The road
- [ ] The map, and travelling between towns
- [ ] A second town, which earns you the first car
- [ ] The dog, in the third town
- [ ] Play it start to finish and tune the pace. This is the first complete slice of the game

## Car towns (up to town 13)
Each town from here on is mostly data, plus one new idea of its own, so that 30 of them is practical.
- [ ] The car tiers, each with room for more companions
- [ ] Raiders, who fight differently from zombies
- [ ] Weapon stores
- [ ] Companion raids: a limited number go, and bigger groups do better
- [ ] New site types, puzzles and companions

## Van towns (14 to 18)
- [ ] The minivan, then the Sprinter
- [ ] Scammers, and deals that may be too good to be true
- [ ] Clan stories: companions talk to each other, not just to you
- [ ] Larger towns with more NPCs

## RV towns and home (19 to 30)
- [ ] Gibbz the turtle
- [ ] The RV tiers
- [ ] The largest towns and hardest sites
- [ ] The finale in St. Augustine: home to Dad

## Polish
Sound and effects also get a first pass in the sections above.
- [ ] Music for each stretch of the country
- [ ] Balance over the whole journey
- [ ] In-game help
