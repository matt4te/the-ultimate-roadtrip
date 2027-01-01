import '@fontsource/jost/latin-600.css';
import '@fontsource/jost/latin-800.css';
import Phaser from 'phaser';
import './style.css';
import { askedForTitle, hangPostcard } from './practice.ts';
import { askedFor, loadTrip, practising, whereYouAre } from './save.ts';
import { Camp } from './scenes/Camp.ts';
import { Clear } from './scenes/Clear.ts';
import { Drive } from './scenes/Drive.ts';
import { Heap } from './scenes/Heap.ts';
import { Intro } from './scenes/Intro.ts';
import { RoadMap } from './scenes/Map.ts';
import { Ride } from './scenes/Ride.ts';
import { Raid } from './scenes/Raid.ts';
import { Round } from './scenes/Round.ts';
import { Shade } from './scenes/Shade.ts';
import { Title } from './scenes/Title.ts';
import { Town } from './scenes/Town.ts';
import { initSound } from './sound.ts';
import { screenSize, watchKeyboard } from './ui.ts';

initSound();
loadTrip();
hangPostcard();
// The signs in town are painted in this font, and messages are measured in it (src/readouts.ts), so it has to be there first. If it's slow, go on without it
await Promise.race([Promise.all([document.fonts.load('800 20px Jost'), document.fonts.load('600 16px Jost')]).catch(() => {}), new Promise((ok) => setTimeout(ok, 1500))]);
const scenes = { title: Title, intro: Intro, camp: Camp, town: Town, raid: Raid, map: RoadMap, ride: Ride, drive: Drive, clear: Clear, heap: Heap, round: Round, shade: Shade };
const first = scenes[askedFor ? askedFor : practising && !askedForTitle ? whereYouAre() : 'title']; // Phaser starts with the first in the list
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#5d4152',
  // At least 1080x1920, and more of whichever way the screen is longer
  scale: { mode: Phaser.Scale.EXPAND, width: 1080, height: 1920 },
  input: { mouse: false, touch: false, keyboard: false }, // src/swipe.ts reads the finger
  audio: { noAudio: true }, // src/sound.ts does it
  scene: [first, ...Object.values(scenes).filter((s) => s !== first)],
});

// A new screen size lays the scene out again. The phone's keyboard also changes the size, so not while typing or in a panel.
let timer = 0;
const measure = () => Object.values(screenSize()).join('x');
let size = measure();
const relayout = () => {
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (document.querySelector('.panel')) return relayout();
    const now = measure();
    if (now === size) return;
    size = now;
    game.scale.refresh();
    for (const s of game.scene.getScenes(true)) s.scene.restart();
  }, 250);
};
addEventListener('resize', relayout);
watchKeyboard();
