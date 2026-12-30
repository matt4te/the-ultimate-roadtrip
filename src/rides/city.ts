// By car, to Portland: off the long green bridge, away from the river and through the trees, into a city that nobody has mown.
import Phaser from 'phaser';
import { box, dot, grain, line, paintBike, paintHero, paintMoose, pine, poly, sheet, type Ctx } from '../art.ts';
import { cuminHead } from '../cumin-art.ts';
import { dice } from '../rules/dice.ts';
import { goOn, play } from '../sound.ts';
import { paintCar } from '../towns/aberdeen-art.ts';
import { GREEN, hillPalette } from '../towns/astoria-art.ts';
import { greenPalette, rose } from '../towns/portland-art.ts';
import type { Way } from './index.ts';

const CAR = 7.4; // how big it's drawn
const HUB = 9.5 * CAR;
const W = 1440; // each strip repeats after this
const FAST = 0.6; // how fast the road goes by, in pixels a millisecond
const ON_BRIDGE = 3800; // how long you're still on it, in milliseconds
const LIT = '#ffcf73';

export const city: Way = (scene, trip, night, road) => {
  const { width: w, height: h } = scene.scale;
  const [coast, p] = [hillPalette(night), greenPalette(night)];
  const paint = (key: string, c: HTMLCanvasElement) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c);
    return key;
  };
  const deck = road + 24; // the top of the tarmac

  // ---- Far off: the river you're leaving, and then hills, with the mountain behind them ----
  const back = (key: string, c: typeof p, far: (g: Ctx, sea: number) => void) => scene.add.image(0, 0, paint(key, sheet(w, h, 1, (g) => {
    c.sky.forEach((color, i) => {
      g.fillStyle = color;
      g.fillRect(0, (road * 0.72 * i) / 5, w, h);
    });
    const d = dice(7, 'stars');
    if (night) for (let i = 0; i < 90; i++) dot(g, `rgba(255,255,255,${0.3 + d.next() * 0.6})`, d.next() * w, d.next() * road * 0.55, 1.2 + d.next() * 2.4);
    dot(g, c.halo, w * 0.7, road * 0.44, w * 0.24);
    dot(g, c.orb, w * 0.7, road * 0.44, w * 0.17);
    far(g, road - 330);
    grain(g, w, h);
  }))).setOrigin(0);
  back('river', coast, (g, sea) => {
    poly(g, coast.far, 0, sea + 6, 0, sea - 70, w * 0.2, sea - 130, w * 0.42, sea - 60, w * 0.66, sea - 105, w * 0.86, sea - 50, w, sea - 90, w, sea + 6);
    poly(g, coast.mid, 0, sea + 6, 0, sea - 25, w * 0.35, sea - 45, w * 0.7, sea - 20, w, sea - 38, w, sea + 6);
    box(g, coast.teal, 0, sea, w, h - sea);
    g.globalAlpha = 0.7;
    for (let i = 0; i < 9; i++) box(g, night ? coast.orb : '#fbe3a0', w * 0.7 - 150 + ((i * 67) % 90), sea + 14 + i * 24, 120 + ((i * 53) % 130), 7, 3.5);
    g.globalAlpha = 1;
  });
  const inland = back('inland', p, (g, sea) => {
    // The mountain, with snow on it all year
    const [mx, top] = [w * 0.27, sea - 400];
    poly(g, p.far, mx - 420, sea + 20, mx - 170, sea - 170, mx - 30, top, mx + 30, top + 6, mx + 190, sea - 160, mx + 460, sea + 20);
    poly(g, night ? '#9fb3c4' : '#fff6e2', mx - 118, sea - 254, mx - 30, top, mx + 30, top + 6, mx + 122, sea - 246, mx + 70, sea - 272, mx + 36, sea - 218, mx - 8, sea - 280, mx - 52, sea - 214, mx - 78, sea - 268);
    poly(g, p.mid, 0, h, 0, sea - 60, w * 0.25, sea - 20, w * 0.55, sea - 96, w * 0.82, sea - 30, w, sea - 74, w, h);
    const d = dice(4, 'crowns');
    for (const [y, c] of [[sea + 60, p.near], [sea + 150, p.leaf]] as const) {
      for (let x = -20; x < w + 40; x += 62) dot(g, c, x, y + d.next() * 26, 52 + d.next() * 22);
      box(g, c, 0, y + 20, w, h - y);
    }
  }).setAlpha(0);

  // ---- What goes by. Each strip comes in from the right when it's its turn, and leaves to the left once the next one is halfway in ----
  type Strip = { pic: Phaser.GameObjects.TileSprite; speed: number };
  const strips: Strip[] = [];
  const strip = (key: string, tall: number, bottom: number, speed: number, art: (g: Ctx) => void): Strip => ({
    speed,
    pic: scene.add.tileSprite(w, bottom - tall, w, tall, paint(key, sheet(W, tall, 1, (g) => {
      for (const dx of [-W, 0, W]) { // what's near one end is painted again past the other
        g.save();
        g.translate(dx, 0);
        art(g);
        g.restore();
      }
    }))).setOrigin(0),
  });
  /** A street tree: round, and overdue for a trim. */
  const crown = (g: Ctx, x: number, foot: number, s: number, seed: string) => {
    box(g, p.trunk, x - 13 * s, foot - 200 * s, 26 * s, 200 * s, 6);
    const d = dice(2, seed);
    for (const [dx, dy, r] of [[-70, -210, 62], [70, -205, 64], [0, -280, 82], [-34, -200, 60], [38, -250, 66]]) dot(g, p.leaf, x + dx * s, foot + dy * s, r * s);
    for (let i = 0; i < 16; i++) dot(g, p.leaf2, x + (d.next() - 0.55) * 190 * s, foot - (185 + d.next() * 150) * s, (9 + d.next() * 13) * s);
  };
  const girders = strip('girders', 560, road + 30, 1, (g) => {
    const c = GREEN[night ? 'night' : 'day'];
    box(g, c, 0, 26, W, 26);
    line(g, c, 17, () => { for (let x = 0; x < W; x += 360) { g.moveTo(x, 40); g.lineTo(x + 180, 520); g.lineTo(x + 360, 40); } });
    for (let x = 0; x < W; x += 360) box(g, c, x - 13, 26, 26, 534);
    box(g, c, 0, 440, W, 13);
    box(g, c, 0, 500, W, 60);
  });
  const woods = strip('woods', 500, road + 26, 0.45, (g) => {
    box(g, p.leaf, 0, 424, W, 76);
    for (const [x, s] of [[40, 310], [270, 280], [420, 380], [560, 430], [830, 390], [980, 290], [1220, 340], [1350, 400]]) pine(g, x % 4 ? p.leaf : p.leaf2, x, 444, s);
    for (const [x, s] of [[150, 1], [700, 1.15], [1100, 1.05]]) crown(g, x, 450, s, `wood${x}`);
  });
  const bikeAt = (g: Ctx, x: number, y: number, s: number, turn = 0) => { // standing on y
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(s, s);
    g.translate(0, -17);
    paintBike(g, p, 3);
    g.restore();
  };
  const streets = strip('streets', 620, road + 28, 0.6, (g) => {
    box(g, p.leaf, 0, 530, W, 90);
    const walls = night ? ['#37506b', '#4a4a70', '#3a5a5e'] : ['#e6b45e', '#7fa6b0', '#cf7f63'];
    const [roof, trim, glass] = night ? ['#1b2c48', '#7f93a4', '#132339'] : ['#6b5560', '#fbf0d2', '#56606a'];
    for (const [i, x] of [40, 520, 1000].entries()) {
      // A house with a porch, and grass up to the windows
      box(g, walls[i], x, 270, 290, 280);
      poly(g, roof, x - 34, 286, x + 145, 130, x + 324, 286);
      box(g, night && i === 1 ? LIT : glass, x + 118, 200, 54, 50, 4);
      for (const wx of [30, 196]) { box(g, trim, x + wx - 7, 303, 78, 88, 4); box(g, night && i === 2 && wx === 30 ? LIT : glass, x + wx, 310, 64, 74, 3); }
      poly(g, roof, x - 26, 432, x + 4, 396, x + 286, 396, x + 316, 432);
      for (const px of [-8, 88, 184, 280]) box(g, trim, x + px, 432, 14, 116);
      box(g, trim, x + 118, 448, 54, 100, 3);
      bikeAt(g, x + [54, 236, 60][i], 549, 2.5);
    }
    bikeAt(g, 665, 398, 2.4); // up on a porch roof. Nobody knows
    for (const [x, s] of [[420, 1.28], [905, 1.12], [1385, 1.32]]) crown(g, x, 575, s, `street${x}`);
    bikeAt(g, 432, 330, 2.4, -0.3); // and in a tree
    for (const [x, lean] of [[388, 0.12], [462, -0.1], [876, 0], [958, 0.14], [1350, -0.08]]) bikeAt(g, x, 588, 2.9, lean);
    const d = dice(6, 'verge');
    line(g, p.leaf2, 6, () => { for (let x = 6; x < W; x += 13) { g.moveTo(x, 620); g.lineTo(x + d.next() * 14 - 7, 578 + d.next() * 22); } });
  });
  const hedges = strip('hedges', 700, road + 30, 0.85, (g) => {
    box(g, p.edge, 0, 60, W, 640);
    const d = dice(5, 'hedges');
    for (let x = 0; x < W; x += 48) dot(g, p.edge, x, 64 + d.next() * 20, 40);
    for (let i = 0; i < 620; i++) dot(g, i % 5 < 3 ? p.leaf : p.leaf2, d.next() * W, 60 + d.next() * 610, 9 + d.next() * 13);
    for (let i = 0; i < 74; i++) rose(g, night, d.next() * W, 80 + d.next() * 560, 17 + d.next() * 13, d.below(4));
    box(g, p.edge, 0, 676, W, 24);
  });

  scene.add.rectangle(0, deck, w, h, Phaser.Display.Color.HexStringToColor(p.road).color).setOrigin(0);
  const dashes = strip('dashes', 16, road + 214, 1, (g) => {
    for (let x = 0; x < W; x += 240) box(g, p.line, x, 0, 140, 16);
  });
  for (const s of [dashes, girders]) {
    s.pic.setX(0);
    strips.push(s);
  }

  // ---- The car: you at the wheel, Moose in the passenger seat, and Cumin on his bed, with his head out of the window ----
  const rider = scene.add.container(w * 0.5, deck + 118);
  rider.add(scene.add.image(0, 0, paint('driving', sheet(140, 90, CAR, (g) => {
    g.translate(70, 78);
    // The bike, on the back, over the end of the bed
    box(g, p.ink, -67, -48, 5, 34, 2.5);
    box(g, p.red, -65, -44, 5, 5, 1);
    line(g, p.metal, 2.2, () => { g.moveTo(-50, -16); g.lineTo(-66, -16); g.moveTo(-46, -40); g.lineTo(-66, -40); });
    paintCar(g, p, 4, trip.fitted, () => {
      if (night) box(g, 'rgba(255,190,90,.45)', -41, -52, 62, 19);
      g.save();
      g.beginPath();
      g.moveTo(-13, -34); g.lineTo(-13, -51); g.lineTo(5, -51); g.lineTo(19, -34);
      g.closePath();
      g.clip();
      g.save();
      g.translate(-5, -31);
      g.scale(0.78, 0.78);
      paintHero(g, trip.look);
      g.restore();
      g.translate(7.5, -34);
      g.scale(0.62, 0.62);
      paintMoose(g);
      g.restore();
    });
  }))).setOrigin(70 / 140, 78 / 90));
  const hub = paint('hub', sheet(11, 11, CAR, (g) => {
    dot(g, p.rock2, 5.5, 5.5, 5);
    dot(g, p.metal, 5.5, 5.5, 2);
    for (let i = 0; i < 4; i++) dot(g, p.metal, 5.5 + Math.cos(i * 1.571) * 3.4, 5.5 + Math.sin(i * 1.571) * 3.4, 0.7);
  }));
  const wheels = [-30, 31].map((x) => scene.add.image(x * CAR, -9.5 * CAR, hub));
  rider.add(wheels);
  const dog = scene.add.image(-28.5 * CAR, -42 * CAR, paint('dog-head', sheet(44, 44, CAR * 0.78, (g) => {
    g.translate(22, 20);
    cuminHead(g, night ? 'scared' : 'happy');
  }))).setOrigin(0.5, 20 / 44);
  rider.add(dog);
  scene.tweens.add({ targets: dog, y: dog.y - 9, angle: { from: -5, to: 4 }, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  scene.tweens.add({ targets: rider, y: rider.y - 5, duration: 170, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  // In this order. Whichever is on comes in, and the ones before it make way
  const order = [girders, woods, streets, hedges];
  let on = 0;
  const enter = (i: number) => {
    if (i <= on) return;
    if (!on) goOn(['engine']); // off the bridge
    on = i;
    strips.push(order[i]);
    if (!inland.alpha) scene.tweens.add({ targets: inland, alpha: 1, duration: 3000, ease: 'Sine.inOut' });
  };
  scene.time.delayedCall(700, () => play('bark', { vol: 0.24 })); // they do say goodbye
  let started = 0;
  return {
    loops: ['engine', 'seams'],
    cue(what) {
      if (what === 'city') enter(2);
      else if (what === 'hedges') enter(3);
    },
    update(ms) {
      started += ms;
      if (started > ON_BRIDGE) enter(1);
      const step = Math.min(ms, 100) * FAST;
      for (const s of strips) {
        const by = step * s.speed;
        const i = order.indexOf(s);
        const leaving = i >= 0 && i < on && (!i || order[on].pic.x < w * 0.5);
        if (leaving || s.pic.x > 0) s.pic.x -= by;
        else s.pic.tilePositionX = (s.pic.tilePositionX + by) % W;
        if (!leaving && s.pic.x < 0) s.pic.x = 0;
      }
      for (const s of wheels) s.rotation += step / HUB;
    },
  };
};
