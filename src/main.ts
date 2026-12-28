import '@fontsource/jost/latin-600.css';
import '@fontsource/jost/latin-800.css';
import Phaser from 'phaser';
import './style.css';
import { loadTrip, practising, whereYouAre } from './save.ts';
import { Camp } from './scenes/Camp.ts';
import { Raid } from './scenes/Raid.ts';
import { Title } from './scenes/Title.ts';

loadTrip();
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#5d4152',
  // At least 1080x1920, and more of whichever way the screen is longer
  scale: { mode: Phaser.Scale.EXPAND, width: 1080, height: 1920 },
  input: { mouse: false, touch: false, keyboard: false }, // src/swipe.ts reads the finger
  audio: { noAudio: true }, // until there's sound
  scene: practising ? (whereYouAre() === 'raid' ? [Raid, Camp, Title] : [Camp, Raid, Title]) : [Title, Camp, Raid],
});

// A new screen size lays the scene out again. The phone's keyboard also changes the size, so not while typing or in a panel.
let timer = 0;
let size = `${innerWidth}x${innerHeight}`;
const relayout = () => {
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (document.querySelector('.panel')) return relayout();
    const now = `${innerWidth}x${innerHeight}`;
    if (now === size) return;
    size = now;
    game.scale.refresh();
    for (const s of game.scene.getScenes(true)) s.scene.restart();
  }, 250);
};
addEventListener('resize', relayout);
