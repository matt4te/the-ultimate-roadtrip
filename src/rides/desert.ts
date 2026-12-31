// Over the mountains to Bend: through the pines, past the big one with the snow on it, and then the trees stop all at once and it's sagebrush and sky.
// The needle drops the whole way. It hangs in the sky where everyone can see it, and nobody wants to say so.
import Phaser from 'phaser';
import { box, dot, grain, line, pine, poly, sheet, type Ctx } from '../art.ts';
import { dice } from '../rules/dice.ts';
import { play } from '../sound.ts';
import { desertPalette, paintStars, peak, ponderosa, sage } from '../towns/bend-art.ts';
import { greenPalette } from '../towns/portland-art.ts';
import { carload } from './car.ts';
import type { Way } from './index.ts';

const W = 1440; // each strip repeats after this
const FAST = 0.6; // how fast the road goes by, in pixels a millisecond
const [FULL, EMPTY] = [28, -62]; // where the needle starts, and ends, in degrees from straight up

export const desert: Way = (scene, trip, night, road, top) => {
  const { width: w, height: h } = scene.scale;
  const [green, p] = [greenPalette(night), desertPalette(night)];
  const paint = (key: string, c: HTMLCanvasElement) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c);
    return key;
  };
  const deck = road + 24; // the top of the tarmac
  const foot = road - 210; // of everything far off

  // ---- Far off: the green side, and over it, once you're across, the dry one ----
  const back = (key: string, c: typeof p, art: (g: Ctx) => void) => scene.add.image(0, 0, paint(key, sheet(w, h, 1, (g) => {
    c.sky.forEach((color, i) => {
      g.fillStyle = color;
      g.fillRect(0, (foot * i) / 5, w, h);
    });
    art(g);
    grain(g, w, h);
  }))).setOrigin(0);
  back('green-sky', green, (g) => {
    const d = dice(7, 'stars');
    if (night) for (let i = 0; i < 90; i++) dot(g, `rgba(255,255,255,${0.3 + d.next() * 0.6})`, d.next() * w, d.next() * foot * 0.8, 1.2 + d.next() * 2.4);
    dot(g, green.halo, w * 0.82, foot - 260, w * 0.2);
    dot(g, green.orb, w * 0.82, foot - 260, w * 0.13);
  });
  const open = back('big-sky', p, (g) => {
    if (night) paintStars(g, w, foot, 2.4);
    if (!night) dot(g, p.halo, w * 0.82, foot - 150, w * 0.19), dot(g, p.orb, w * 0.82, foot - 150, w * 0.12);
    if (!night) for (const [x, y, s] of [[0.62, 0.42, 1], [0.93, 0.62, 0.7]]) for (const [dx, dy, r] of [[-70, 0, 26], [-20, -12, 38], [40, 0, 28]]) dot(g, 'rgba(255,250,230,.75)', w * x + dx * s, foot * y + dy * s, r * s);
  }).setAlpha(0);
  // The mountain. It takes its time
  const big = scene.add.image(w * 1.75, foot + 60, paint('mountain', sheet(1500, 760, 1, (g) => {
    peak(g, night ? green : p, 750, 760, 700, 700);
    if (night) poly(g, 'rgba(255,255,255,.25)', 740, 62, 660, 260, 700, 330, 745, 120);
    grain(g, 1500, 760);
  }))).setOrigin(0.5, 1);
  const hills = (key: string, c: typeof p, tall: number) => scene.add.image(0, 0, paint(key, sheet(w, h, 1, (g) => {
    poly(g, c.mid, 0, h, 0, foot - 20 * tall, w * 0.25, foot + 20, w * 0.55, foot - 38 * tall, w * 0.82, foot + 10, w, foot - 26 * tall, w, h);
    poly(g, c.near, 0, h, 0, foot + 66, w * 0.3, foot + 50, w * 0.7, foot + 78, w, foot + 56, w, h);
  }))).setOrigin(0);
  const lush = hills('green-hills', green, 2);
  const dry = hills('dry-hills', p, 0.6).setAlpha(0);

  // ---- What goes by ----
  const strip = (key: string, tall: number, bottom: number, art: (g: Ctx) => void) => scene.add.tileSprite(0, bottom - tall, w, tall, paint(key, sheet(W, tall, 1, (g) => {
    for (const dx of [-W, 0, W]) { // what's near one end is painted again past the other
      g.save();
      g.translate(dx, 0);
      art(g);
      g.restore();
    }
  }))).setOrigin(0);
  const brush = strip('brush', 300, road + 28, (g) => {
    box(g, p.mid, 0, 74, W, 226);
    box(g, p.floor2, 0, 112, W, 188);
    box(g, p.floor, 0, 190, W, 110);
    const e = dice(13, 'far brush');
    for (let x = 10; x < W; x += 34 + e.next() * 30) sage(g, p, x, 92 + e.next() * 46, 0.9 + e.next() * 0.6);
    const d = dice(12, 'brush');
    for (let x = 10; x < W; x += 64 + d.next() * 40) sage(g, p, x, 168 + d.next() * 30, 1.9 + d.next() * 0.9);
    for (let x = 40; x < W; x += 150 + d.next() * 110) sage(g, p, x, 270 + d.next() * 16, 4 + d.next() * 2);
    for (const x of [330, 1130]) poly(g, p.rock, x - 60, 226, x - 44, 190, x - 6, 172, x + 34, 186, x + 58, 226);
    // A fence, for nothing in particular
    for (let x = 0; x < W; x += 180) box(g, p.near, x + 20, 206, 10, 76, 2);
    line(g, p.near, 3, () => { for (const y of [222, 246]) { g.moveTo(0, y); g.lineTo(W, y); } });
  }).setVisible(false);
  const wood = (g: Ctx, x: number, tall: number, i: number) => (i % 3 ? pine(g, i % 2 ? green.leaf : green.leaf2, x, 640, tall) : ponderosa(g, green, x, 640, tall));
  const woods = strip('pines', 700, road + 28, (g) => {
    box(g, green.leaf, 0, 600, W, 100);
    for (const [i, [x, tall]] of [[40, 420], [170, 560], [290, 380], [400, 500], [520, 620], [650, 410], [770, 540], [890, 450], [1000, 600], [1130, 390], [1240, 520], [1360, 470]].entries()) wood(g, x, tall, i);
  });
  // The very last of them, which hides where the strip ends
  const edge = scene.add.image(w, road + 28, paint('last-pines', sheet(420, 700, 1, (g) => {
    poly(g, green.leaf, 0, 700, 0, 600, 230, 604, 330, 640, 372, 700);
    for (const [i, [x, tall]] of [[104, 500], [150, 600], [226, 470], [292, 300]].entries()) wood(g, x, tall, i + 1);
  }))).setOrigin(130 / 420, 1).setVisible(false);
  scene.add.rectangle(0, deck, w, h, Phaser.Display.Color.HexStringToColor(green.road).color).setOrigin(0);
  const dashes = strip('dashes', 16, road + 230, (g) => {
    for (let x = 0; x < W; x += 240) box(g, p.line, x, 0, 140, 16);
  });

  // ---- The car, and the needle ----
  const room = deck + 118 - top; // Wren is 122 up, in units of a tile
  const { rider, roll } = carload(scene, paint, trip, night, green, w * 0.52, deck + 118, Math.min(1, room / (124 * 7.4)));
  const R = Math.min(w * 0.135, room * 0.17);
  const [gx, gy] = [w * 0.19, top + R * 1.25];
  scene.add.image(gx, gy, paint('gauge', sheet(240, 240, R / 100, (g) => {
    g.translate(120, 120);
    dot(g, 'rgba(47,38,53,.3)', 4, 7, 108);
    dot(g, p.ink, 0, 0, 108);
    dot(g, '#fbf0d2', 0, 0, 96);
    const arc = (c: string, a: number, b: number) => line(g, c, 11, () => g.arc(0, 26, 82, ((a - 90) * Math.PI) / 180, ((b - 90) * Math.PI) / 180));
    arc('#3f8a86', -44, 62);
    arc('#d9573f', -62, -46);
    g.font = '800 38px Jost, Futura, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#d9573f';
    g.fillText('E', -48, 34);
    g.fillStyle = p.ink;
    g.fillText('F', 48, 34);
    // A pump, in case anybody wasn't sure what this is about
    box(g, p.ink, -11, 50, 17, 26, 2.5);
    box(g, '#fbf0d2', -7.5, 54, 10, 8, 1);
    line(g, p.ink, 3, () => { g.moveTo(6, 64); g.lineTo(12, 64); g.lineTo(12, 55); g.lineTo(8, 51); });
  })));
  const needle = scene.add.image(gx, gy + R * 0.26, paint('needle', sheet(24, 100, R / 100, (g) => {
    poly(g, '#d9573f', 8, 82, 11, 6, 13, 6, 16, 82);
    dot(g, '#2f2635', 12, 82, 11);
  }))).setOrigin(0.5, 82 / 100).setAngle(FULL);
  const light = scene.add.circle(gx - R * 0.02, gy + R * 0.62, R * 0.3, 0xff7a3c).setAlpha(0);
  scene.tweens.add({ targets: needle, x: gx + R * 0.012, duration: 90, yoyo: true, repeat: -1 });

  let told = false; // the first line you're shown sets it, and after that it sinks
  let passing = false;
  let out = false; // of the woods
  return {
    loops: ['engine'],
    line(along) {
      const to = FULL + (EMPTY - FULL) * along;
      scene.tweens.killTweensOf(needle);
      if (!told) needle.setAngle(to);
      else scene.tweens.add({ targets: needle, angle: to, duration: 1500, ease: 'Back.easeOut' });
      told = true;
    },
    cue(what) {
      if (what === 'mountain') passing = true;
      if (what === 'desert' && !out) {
        out = true;
        brush.setVisible(true);
        edge.setVisible(true);
        scene.tweens.add({ targets: lush, alpha: 0, duration: 500, delay: 1300 });
        scene.tweens.add({ targets: big, x: w * 0.2, scale: 0.46, duration: 9000, ease: 'Sine.inOut' }); // it's behind you now, and there's nothing else to look at but sky
        for (const o of [open, dry]) scene.tweens.add({ targets: o, alpha: 1, duration: 1300, ease: 'Sine.inOut' });
      }
    },
    // The little light comes on, and the engine has its first doubts
    last() {
      scene.tweens.add({ targets: light, alpha: 0.55, duration: 420, yoyo: true, repeat: -1 });
      const cough = () => {
        play('sputter', { vol: 0.4 });
        scene.tweens.add({ targets: rider, angle: { from: -0.9, to: 0.9 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => rider.setAngle(0) });
      };
      scene.time.delayedCall(600, cough);
      scene.time.addEvent({ delay: 4200, loop: true, callback: cough });
    },
    update(ms) {
      const step = Math.min(ms, 100) * FAST;
      // In quickly from the right, and then it hardly moves, like any mountain
      if (passing && !out && big.x > w * 0.5) big.x -= Math.min(ms, 100) * (big.x > w * 0.75 ? 0.24 : 0.008);
      const by = step * 0.5;
      if (!out) woods.tilePositionX = (woods.tilePositionX + by) % W;
      else if (woods.visible) {
        woods.x -= by * 1.6; // all at once
        edge.x = woods.x + w;
        if (edge.x < -420) woods.setVisible(false);
      }
      brush.tilePositionX = (brush.tilePositionX + by * (woods.visible ? 1.6 : 1)) % W;
      dashes.tilePositionX = (dashes.tilePositionX + step) % W;
      roll(step);
    },
  };
};
