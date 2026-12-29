// Rain, falling over a scene for as long as it's open.
import Phaser from 'phaser';
import { line, sheet } from './art.ts';

const SIZE = 512; // the picture repeats after this many pixels, both ways
const SLANT = 0.16;

/** `heavy`: a downpour, thicker and faster. */
export function addRain(scene: Phaser.Scene, depth: number, night: boolean, heavy = false) {
  const key = `rain-${night ? 'night' : 'day'}${heavy ? '-heavy' : ''}`;
  const speed = heavy ? 2.3 : 1.5;
  if (!scene.textures.exists(key))
    scene.textures.addCanvas(key, sheet(SIZE, SIZE, 1, (g) => {
      for (let i = 0; i < (heavy ? 110 : 46); i++) {
        const [x, y, long] = [Math.random() * SIZE, Math.random() * SIZE, 34 + Math.random() * 46];
        // Drawn again past each edge, so the joins don't show
        for (const dx of [-SIZE, 0, SIZE]) for (const dy of [-SIZE, 0, SIZE])
          line(g, night ? 'rgba(190,200,240,.34)' : 'rgba(255,250,238,.5)', 3, () => { g.moveTo(x + dx, y + dy); g.lineTo(x + dx - long * SLANT, y + dy + long); });
      }
    }));
  const { width: w, height: h } = scene.scale;
  const rain = scene.add.tileSprite(0, 0, w, h, key).setOrigin(0).setDepth(depth);
  const fall = (_: number, ms: number) => {
    // Whole turns are dropped: a big number would make it jerky on a phone
    rain.tilePositionY = (rain.tilePositionY - ms * speed) % SIZE;
    rain.tilePositionX = (rain.tilePositionX + ms * speed * SLANT) % SIZE;
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, fall);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, fall));
  return rain;
}
