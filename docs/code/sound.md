# Sound

Everything is made in code with Web Audio, the music too: no files to download or license.

- `src/sounds.ts`: what each sound is made of. `SOUNDS` play once, `LOOPS` go on (rain, the saw, the campfire, the radio, an engine).
- `src/sound.ts`: plays them, and deals with what phones allow.
- `src/guitar.ts`: one plucked guitar string, as numbers. `src/tunes.ts`: the music, written down. `src/music.ts`: plays it.
- `src/raid-sounds.ts`: which sounds a turn of a raid makes, from what the rules say happened.

## Rules
- **Sound never tells you something the screen doesn't.** The game has to be just as playable on mute. A zombie you can't see is silent, and nothing may depend on whether a figure is `real`.
- **What carries is loud.** Footsteps and groans sit low. A bottle, a bark, the saw and the downpour are loud, since loudness goes by how far zombies hear it.
- Sound and music start on. Each has a switch, both in `soundSwitch()` in `src/hud.ts`, in the menus of the camp, the town and raids. They're kept under `rt.sound` and `rt.music`, apart from the trip, by `src/save.ts`. Practice links go by them too.

## To add a sound
1. A line in `SOUNDS`: a recipe from `tone()` (a note), `puff()` (noise through a filter) and `voice()` (a throat). Use `rnd()` for a little pitch and timing, so one you hear often isn't the same each time. Phone speakers lose what's below 300 Hz, so a low sound needs something higher in it too.
2. `play('its name')` where it happens, with `vol`, `at` (seconds from now) or `gap` (not again within that many seconds) if needed.
3. On a raid, don't call `play()`: add the event to `EVENTS` in `src/raid-sounds.ts`, or the noise to `NOISES`. Each is then heard once a turn however often it happens, quieter the farther off it is, and only one zombie speaks at a time.

Something that goes on is a line in `LOOPS`. A scene names its own with `ambience(this, [...])` in `create()`, and they end with the scene. `goOn()` changes them, as each turn of a raid does. Its end has to join up with its start: `rings()` wraps round, and waves need a whole number of turns.

**In the intro** a shot names its loops in `loops`, and plays the rest with `s.sound(name, { at, vol, once })`, `at` in ms. Never call `play()` there: `s.sound()` is cut off when you tap on (`cuttable()` in `src/sound.ts`), waits on the scene's clock, and gets quieter each time the shot replays, down to half. `once` leaves it out of the replays. A shot that never starts over repeats its sounds itself, so keep those low.

**On the rides** a `Way` names the `loops` it starts with, and its cues change them with `goOn()`: the rain that comes to the coast, or stops on the way to Astoria, and the seams of the long bridge. `last()` comes with the last line, for the sea lions far ahead. The radio crackles whenever Dad speaks. Loops there stay under the music, at about -30 dB on average.

Buttons made with `el()` or `button()`, and every `tapSpot()`, make the tap by themselves.

## Music
Steel strings, which Matt picked over nylon and an old electric. There are four moods in `TUNES`, `camp`, `town`, `raid` and `ride`, each with a tune for the day and one for the night. The dance hall's jukebox has one for each song, `song0` to `song2`, the same day and night, and `playSong()` in `Raid.ts` changes them. Its steps are the sounds `stomp` and `clap`, once a turn, never to the music's beat. The title screen has the ride's, and the map the town's. The intro has none.
- **A scene names its music** with `music('camp', night)` in `create()`, or `music(null)` for none. It isn't tied to the scene: it goes on until another scene asks for something else, so nothing breaks off if both ask for the same. A change fades, and the new one waits two seconds.
- **Each stretch of the country has its own set**, in `REGIONS` in `src/tunes.ts`: the coast from Forks, the desert from Bend. A region goes on until the next one starts, so a new town has music by itself. To add one: the town it starts `from`, and its `tunes`. Whatever is missing is played as on the coast, and so are the jukebox's songs. Scenes don't ask for it: `music()` looks at the trip's town. On a ride that's where you're going, so the music changes as you leave. Without a trip it's the coast.
- **The desert** is the same guitar tuned to a D chord (`open`), with a glass bottleneck (`=`) and a faint echo (`echo`), and fewer notes. Matt picked it on 2027-01-01.
- **In Burns the dead battery stops it** (`src/suv.ts`), and no tune may hint at that.
- **It only knows the region, and day from night.** Never pass it anything about a raid, or it could give away a zombie you can't see.
- **So it doesn't wear thin:** a tune is a few parts, and each time through takes another way through them (`ways`), with bars that can go more than one way, a few notes left out and a hand that's never quite even. Then it's quiet for a while (`rest`). Going away and back picks up at the start of the part you were in.
- **Keep it under the sounds.** At its loudest it's about -22 dB, and -24 on raids: above the footsteps, or level with them on raids, but below a groan. Set it with `vol`.
- To write one: strings and frets, as at the top of `src/tunes.ts`. `npm run check` finds bars that can't be read or played.
- Notes are made as they're needed, a few milliseconds each, and kept while the tune plays. They're lined up 1.8 seconds ahead, so a busy moment doesn't make it stumble.

## What phones do
- Nothing can play before the first touch, so `wake()` runs on every one. Touches before that make no sound, and nothing piles up to play later.
- Hiding the page stops all sound. It comes back with the first touch afterwards, on a new connection: an iPhone can say the old one is running while nothing comes out.
- `audioSession.type = 'ambient'` lets a podcast or music play on, and means the iPhone's silent switch mutes the game. Only Safari's engine has it, which is what every iPhone browser uses. On Android the browser decides.
- Without audio, or if the browser refuses it, everything here does nothing. Keep it that way: `safely()`.

## Checking one without hearing it
Render it offline in the preview pane's page, then look at its length, peak and loudness: `import('/src/sounds.ts')`, an `OfflineAudioContext`, `desk(ctx)` for where to play. For the loudest 50 ms, footsteps are around -26 dB, groans -20, and a bottle or a bark -14. That says whether it can be heard, not whether it's any good: only Matt can. For music, `perform(tune)` gives the notes of one time through, and `player()` in `src/music.ts` plays them into an `OfflineAudioContext`.

Practice links: `&at=raid&site=docks&seed=1&did=EEN` has sea lions near. `&site=cannery&seed=0&bring=0`: Wait until the rain comes. `&site=grocery` has cans, `&site=sawmill` the saw. Cumin: `&site=docks&seed=57&did=NE`, then up, for his woof, `&site=docks&time=night&seed=18&cumin=1&did=NNNNNWW&tier=0` for his whimper, and `?at=camp&town=astoria&cumin=3`. `?at=intro` and `?at=ride` (also with `&town=astoria`) have theirs from the first touch. `?at=camp&time=night` has the campfire, and `&call=hello` the radio.
