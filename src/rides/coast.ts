// Down the coast by bike, to Aberdeen: the sea, stacks and pines go by, until it rains.
import Phaser from 'phaser';
import { box, dot, grain, line, paintBike, paintHero, paintMooseInBasket, palette, pine, poly, sheet, type Ctx } from '../art.ts';
import { addRain } from '../rain.ts';
import { REPAIRS } from '../rules/bike.ts';
import { goOn, play } from '../sound.ts';
import type { Way } from './index.ts';

const BIKE = 6.2; // how big it's drawn
const WHEEL = 9.5 * BIKE;

export const coast: Way = (scene, trip, night, road) => {
  const p = palette(night);
  const { width: w, height: h } = scene.scale;
  const paint = (key: string, c: HTMLCanvasElement) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c);
    return key;
  };
  scene.cameras.main.setBackgroundColor(p.road);
  scene.add.image(0, 0, paint('coast', sheet(w, h, 1, (g) => {
    p.sky.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, (road * 0.72 * i) / 5, w, h);
    });
    dot(g, p.halo, w * 0.7, road * 0.42, w * 0.24);
    dot(g, p.orb, w * 0.7, road * 0.42, w * 0.17);
    box(g, p.teal, 0, road - 330, w, 340);
    grain(g, w, h);
  }))).setOrigin(0);

  // Each strip repeats, so what's near one end is painted again past the other
  const W = 1440;
  const layers: { strip: Phaser.GameObjects.TileSprite; speed: number }[] = [];
  const strip = (key: string, tall: number, bottom: number, speed: number, art: (g: Ctx) => void) => {
    const s = scene.add.tileSprite(0, bottom - tall, w, tall, paint(key, sheet(W, tall, 1, (g) => {
      for (const dx of [-W, 0, W]) {
        g.save();
        g.translate(dx, 0);
        art(g);
        g.restore();
      }
    }))).setOrigin(0);
    layers.push({ strip: s, speed });
  };
  strip('headlands', 200, road - 328, 0.02, (g) => {
    poly(g, p.far, 0, 200, 0, 120, 200, 40, 380, 110, 620, 20, 860, 130, 1100, 70, 1300, 140, W, 120, W, 200);
    poly(g, p.mid, 160, 200, 420, 130, 640, 165, 900, 200);
  });
  strip('stacks', 260, road - 130, 0.07, (g) => {
    for (const [x, y] of [[120, 60], [430, 110], [760, 50], [1120, 95]]) line(g, p.cream, 4, () => { g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 12, x + 28, y); g.quadraticCurveTo(x + 42, y + 12, x + 56, y); });
    // Sea stacks, each with a hopeful tree
    for (const [x, s] of [[330, 1], [960, 1.35], [1060, 0.7]]) {
      poly(g, p.near, x - 60 * s, 260, x - 42 * s, 260 - 110 * s, x - 8 * s, 260 - 150 * s, x + 34 * s, 260 - 120 * s, x + 58 * s, 260);
      pine(g, p.near, x - 6 * s, 260 - 130 * s, 80 * s);
    }
  });
  strip('trees', 460, road + 4, 0.26, (g) => {
    box(g, p.leaf, 0, 400, W, 60);
    for (const [x, s] of [[60, 300], [190, 380], [290, 260], [640, 330], [760, 420], [1010, 280], [1180, 360], [1290, 250]]) pine(g, x % 4 ? p.leaf : p.leaf2, x, 420, s);
  });
  strip('rail', 96, road + 26, 0.55, (g) => {
    for (let x = 60; x < W; x += 180) box(g, p.near, x, 22, 16, 74);
    box(g, p.rock2, 0, 18, W, 24);
    box(g, p.rock, 0, 34, W, 8);
  });
  const tarmac = scene.add.rectangle(0, road + 24, w, h, Phaser.Display.Color.HexStringToColor(p.road).color).setOrigin(0);
  strip('dashes', 16, road + 214, 0.55, (g) => {
    for (let x = 0; x < W; x += 240) box(g, p.line, x, 0, 140, 16);
  });

  // The weather comes in over the scenery, but not over you
  const gray = scene.add.rectangle(0, 0, w, h, 0x59606f, 1).setOrigin(0).setAlpha(0);

  // ---- You, and Moose ----
  const [bx, by] = [w * 0.42, tarmac.y + 104];
  const rider = scene.add.container(bx, by);
  const art = sheet(76, 84, BIKE, (g) => {
    g.translate(34, 62);
    g.save();
    g.translate(-4, -20);
    g.beginPath();
    g.rect(-40, -60, 80, 74.5); // his shadow stays off the wheels
    g.clip();
    paintHero(g, trip.look);
    g.restore();
    paintBike(g, p, REPAIRS.length);
    paintMooseInBasket(g, p);
  });
  rider.add(scene.add.image(0, 0, paint('riding', art)).setOrigin(34 / 76, (62 + 17) / 84));
  const spokes = paint('spokes', sheet(19, 19, BIKE, (g) => {
    line(g, p.rock2, 0.7, () => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; g.moveTo(9.5 - Math.cos(a) * 8, 9.5 - Math.sin(a) * 8); g.lineTo(9.5 + Math.cos(a) * 8, 9.5 + Math.sin(a) * 8); } });
  }));
  const wheels = [-13, 13].map((x) => scene.add.image(x * BIKE, -10 * BIKE, spokes));
  rider.add(wheels);
  rider.sendToBack(wheels[0]);
  rider.sendToBack(wheels[1]);
  scene.tweens.add({ targets: rider, y: by - 7, duration: 210, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  const rain = addRain(scene, 50, night).setAlpha(0);
  // Now and then a gull goes over, until it rains
  const gulls = scene.time.addEvent({ delay: 11000, startAt: 9500, loop: true, callback: () => play('gulls', { vol: 0.4 }) });
  return {
    loops: ['pedals', 'waves'],
    cue() {
      gulls.remove();
      goOn(['pedals', 'drizzle']);
      scene.tweens.add({ targets: rain, alpha: 1, duration: 1800 });
      scene.tweens.add({ targets: gray, alpha: 0.42, duration: 2400 });
    },
    update(ms) {
      for (const { strip, speed } of layers) strip.tilePositionX = (strip.tilePositionX + ms * speed) % 1440;
      for (const s of wheels) s.rotation += (ms * 0.55) / WHEEL;
    },
  };
};
