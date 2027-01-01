// Out of Bend to Burns, as a scene to tap through. You drive it yourself now (`basin` in routes.ts), and `&tap` on a practice link shows this one: sagebrush, flat-topped hills, and a road with nobody on it but one man with a sign. A few miles on he's ahead of you again, and the sky has opinions about that.
import Phaser from 'phaser';
import { box, dot, grain, line, sheet, type Ctx } from '../art.ts';
import { DYE, paintBus, paintHitchhiker, paintSign, paintSwirl } from '../hitchhiker-art.ts';
import { dice } from '../rules/dice.ts';
import { play } from '../sound.ts';
import { desertPalette, paintStars, sage } from '../towns/bend-art.ts';
import { paintRim } from '../towns/burns-art.ts';
import { carload } from './car.ts';
import type { Way } from './index.ts';

const W = 1440; // each strip repeats after this
const FAST = 0.6; // how fast the road goes by, in pixels a millisecond
const FAR = 0.62; // how big the car is while you've stopped for him, so there's room for both

export const basin: Way = (scene, trip, night, road, top) => {
  const { width: w, height: h } = scene.scale;
  const p = desertPalette(night);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint = (key: string, c: HTMLCanvasElement) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c);
    return key;
  };
  const deck = road + 24; // the top of the tarmac
  const foot = road - 210; // of everything far off
  const manX = w * 0.755; // where he is once you've stopped

  // ---- Far off ----
  scene.add.image(0, 0, paint('basin-sky', sheet(w, h, 1, (g) => {
    p.sky.forEach((color, i) => {
      g.fillStyle = color;
      g.fillRect(0, (foot * i) / 5, w, h);
    });
    if (night) paintStars(g, w, foot, 2.4);
    else dot(g, p.halo, w * 0.2, foot - 190, w * 0.17), dot(g, p.orb, w * 0.2, foot - 190, w * 0.105);
    grain(g, w, h);
  }))).setOrigin(0);
  // What it turns into, from right behind him
  const far = Math.hypot(manX, foot) * 1.12;
  const swirl = scene.add.image(manX, foot - 60, paint('swirl', sheet(2000, 2000, 1, (g) => {
    g.translate(1000, 1000);
    paintSwirl(g, 925);
  }))).setScale(far / 850).setAlpha(0);
  if (!still) scene.tweens.add({ targets: swirl, angle: 360, duration: 90000, repeat: -1 });
  // The very top stays as it was, so you can still read where you're going
  scene.add.image(0, 0, paint('basin-top', sheet(w, top, 1, (g) => {
    const c = g.createLinearGradient(0, top * 0.28, 0, top * 0.62);
    c.addColorStop(0, p.sky[0]);
    c.addColorStop(1, `${p.sky[0]}00`);
    g.fillStyle = c;
    g.fillRect(0, 0, w, top);
  }))).setOrigin(0);
  const bus = scene.add.image(-w * 0.4, foot - 250, paint('bus', sheet(130, 60, 3.4, (g) => {
    g.translate(65, 55);
    paintBus(g);
  }))).setAlpha(0);
  scene.add.image(0, 0, paint('rims', sheet(w, h, 1, (g) => paintRim(g, p, w, foot, 2.4)))).setOrigin(0);

  // ---- What goes by ----
  const strip = (key: string, tall: number, bottom: number, art: (g: Ctx) => void) => scene.add.tileSprite(0, bottom - tall, w, tall, paint(key, sheet(W, tall, 1, (g) => {
    for (const dx of [-W, 0, W]) { // what's near one end is painted again past the other
      g.save();
      g.translate(dx, 0);
      art(g);
      g.restore();
    }
  }))).setOrigin(0);
  const brush = strip('basin-brush', 300, road + 28, (g) => {
    box(g, p.mid, 0, 74, W, 226);
    box(g, p.floor2, 0, 112, W, 188);
    box(g, p.floor, 0, 190, W, 110);
    const d = dice(21, 'basin');
    for (let x = 10; x < W; x += 34 + d.next() * 30) sage(g, p, x, 92 + d.next() * 46, 0.9 + d.next() * 0.6);
    for (let x = 10; x < W; x += 80 + d.next() * 60) sage(g, p, x, 168 + d.next() * 30, 1.9 + d.next() * 0.9);
    for (let x = 60; x < W; x += 210 + d.next() * 140) sage(g, p, x, 270 + d.next() * 16, 4 + d.next() * 2);
    // One wire, on poles, going the same way as you
    for (const x of [200, 680, 1160]) box(g, p.near, x, 20, 10, 210, 2), box(g, p.near, x - 24, 34, 58, 8, 2);
    line(g, p.near, 2.5, () => { for (const x of [200, 680, 1160]) { g.moveTo(x + 5, 36); g.quadraticCurveTo(x + 245, 84, x + 485, 36); } });
  });
  scene.add.rectangle(0, deck, w, h, Phaser.Display.Color.HexStringToColor(p.road).color).setOrigin(0);
  const dashes = strip('dashes', 16, road + 230, (g) => {
    for (let x = 0; x < W; x += 240) box(g, p.line, x, 0, 140, 16);
  });

  // ---- Him, on the far side of the road ----
  const K = Math.min(5, (w * 0.44) / 100, (deck - top) / 185);
  for (const sits of [false, true])
    paint(sits ? 'hitch-sits' : 'hitch-stands', sheet(110, 100, K, (g) => {
      g.translate(50, 94);
      paintHitchhiker(g, sits);
    }));
  paint('hitch-sign', sheet(110, 74, K, (g) => {
    g.translate(55, 37);
    paintSign(g);
  }));
  // More of him, once there is more of him
  const more = [3, 2, 1].map((n) => scene.add.image(0, deck + 26, 'hitch-sits').setOrigin(50 / 110, 94 / 100).setTint(Phaser.Display.Color.HexStringToColor(DYE[[2, 1, 5][n - 1]]).color).setAlpha(0).setData('n', n));
  const man = scene.add.image(0, 0, 'hitch-stands').setOrigin(50 / 110, 94 / 100);
  const sign = scene.add.image(0, -109 * K, 'hitch-sign');
  const him = scene.add.container(w * 1.5, deck + 26, [man, sign]);
  if (!still) scene.tweens.add({ targets: sign, angle: { from: -1.5, to: 1.5 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  // ---- The car ----
  const { rider, roll, x: usual, size: big } = carload(scene, paint, trip, night, p, w * 0.52, deck + 118, Math.min(1, (deck + 118 - top) / (124 * 7.4)));

  const pace = { now: 1 }; // of the road
  const to = (targets: object, props: object, duration: number, ease = 'Sine.inOut') => scene.tweens.add({ targets, ...props, duration, ease });
  let melting: Phaser.Time.TimerEvent | null = null;
  /** You come up to him, and stop. */
  const meet = (sits: boolean, crawl: number) => {
    scene.tweens.killTweensOf([him, pace]);
    man.setTexture(sits ? 'hitch-sits' : 'hitch-stands');
    sign.setY(sits ? -104 * K : -109 * K);
    him.setX(w * 1.5);
    to(him, { x: manX }, 1700, 'Quad.easeOut');
    to(pace, { now: crawl }, 1700, 'Quad.easeOut');
    to(rider, trip.still ? { x: w * 0.36, scale: 0.4 / big } : { x: w * 0.265, scale: FAR }, 1500);
  };
  const leave = () => {
    scene.tweens.killTweensOf([him, pace]);
    to(him, { x: -w * 0.6 }, 1900, 'Quad.easeIn');
    to(pace, { now: 1 }, 1400, 'Quad.easeIn');
    to(rider, { x: usual, scale: 1 }, 1700);
  };
  /** One of his numbers, on its way up. */
  const said = ['6', '7', 'minus', '2', '3', 'bussssss'];
  let n = 0;
  const rise = () => {
    const word = said[n % said.length];
    const o = scene.add.text(manX - w * 0.05 + ((n * 37) % 11) * w * 0.012, deck - 150 * K, word, { fontFamily: 'Jost, sans-serif', fontStyle: '800', fontSize: `${Math.round(w * (word.length > 2 ? 0.075 : 0.13))}px`, color: DYE[n % DYE.length], stroke: '#2f2635', strokeThickness: w * 0.012 }).setOrigin(0.5).setDepth(1).setAlpha(0);
    n++;
    scene.tweens.add({ targets: o, alpha: { from: 0, to: 1 }, duration: 500, yoyo: true, hold: 2200, onComplete: () => o.destroy() });
    scene.tweens.add({ targets: o, y: top + w * 0.08, x: o.x - w * (0.12 + (n % 4) * 0.13), angle: n % 2 ? 14 : -14, scale: 1.35, duration: 3300, ease: 'Sine.out' });
  };

  return {
    loops: ['engine'],
    cue(what) {
      if (what === 'hitcher') meet(false, 0);
      if (what === 'onward') leave();
      if (what === 'again') meet(true, 0.12);
      if (what === 'melt') {
        scene.tweens.killTweensOf([swirl, bus]);
        if (!still) scene.tweens.add({ targets: swirl, angle: swirl.angle + 360, duration: 90000, repeat: -1 });
        to(swirl, { alpha: 0.92 }, 1800);
        bus.setAlpha(0.85).setX(-w * 0.4);
        if (still) bus.setX(w * 0.3);
        else {
          scene.tweens.add({ targets: bus, x: w * 1.4, duration: 11000, delay: 1500, repeat: -1 });
          scene.tweens.add({ targets: bus, y: bus.y - 40, angle: { from: -5, to: 5 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        }
        for (const o of more) {
          const k = o.getData('n') as number;
          o.setX(manX).setAlpha(0.5);
          to(o, { x: manX - k * w * 0.035, y: deck + 26 - k * w * 0.055, scale: 1 + k * 0.16 }, 1600);
        }
        melting?.remove();
        rise();
        melting = scene.time.addEvent({ delay: 850, loop: true, callback: rise });
      }
      if (what === 'sober') {
        melting?.remove();
        melting = null;
        scene.tweens.killTweensOf([bus, ...more]);
        to([bus, ...more], { alpha: 0 }, 400);
        to(swirl, { alpha: 0 }, 1200);
        leave();
      }
    },
    // It has given all it had
    last() {
      const cough = () => {
        play('sputter', { vol: 0.4 });
        scene.tweens.add({ targets: rider, angle: { from: -0.9, to: 0.9 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => rider.setAngle(0) });
        const o = scene.add.circle(rider.x + 300 * rider.scale, deck - 130, 34, 0x4a4350).setAlpha(0.7);
        scene.tweens.add({ targets: o, x: o.x - 330, y: o.y - 340, scale: 3.2, alpha: 0, duration: 1700, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
      };
      scene.time.delayedCall(600, cough);
      scene.time.addEvent({ delay: 2600, loop: true, callback: cough });
    },
    update(ms) {
      const step = Math.min(ms, 100) * FAST * pace.now;
      brush.tilePositionX = (brush.tilePositionX + step * 0.5) % W;
      dashes.tilePositionX = (dashes.tilePositionX + step) % W;
      roll(step);
    },
  };
};
