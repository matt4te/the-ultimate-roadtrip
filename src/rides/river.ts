// By car, to Astoria: over Aberdeen's drawbridge in the rain, through the woods until it stops, and over the long green bridge.
import Phaser from 'phaser';
import { box, dot, grain, line, paintHero, paintMoose, pine, poly, sheet, type Ctx, type Palette } from '../art.ts';
import { addRain } from '../rain.ts';
import { goOn, play } from '../sound.ts';
import { paintCar, wetPalette } from '../towns/aberdeen-art.ts';
import { GREEN, hillPalette } from '../towns/astoria-art.ts';
import type { Way } from './index.ts';

const CAR = 7.4; // how big it's drawn
const HUB = 9.5 * CAR;
const W = 1440; // each strip repeats after this
const FAST = 0.6; // how fast the road goes by, in pixels a millisecond
const CROSSING = 0.3; // and how much of that on the drawbridge

export const river: Way = (scene, trip, night, road) => {
  const { width: w, height: h } = scene.scale;
  const [wet, sun] = [wetPalette(night), hillPalette(night)];
  const paint = (key: string, c: HTMLCanvasElement) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c);
    return key;
  };
  const deck = road + 24; // the top of the tarmac

  // ---- The sky and the water: once gray, and once with the sun out ----
  const back = (key: string, p: Palette) => scene.add.image(0, 0, paint(key, sheet(w, h, 1, (g) => {
    p.sky.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, (road * 0.72 * i) / 5, w, h);
    });
    if (night && p === sun) for (let i = 0; i < 90; i++) dot(g, `rgba(255,255,255,${0.3 + Math.random() * 0.6})`, Math.random() * w, Math.random() * road * 0.55, 1.2 + Math.random() * 2.4);
    const [x, y] = [w * 0.7, road * 0.44];
    dot(g, p.halo, x, y, w * 0.24);
    dot(g, p.orb, x, y, w * 0.17);
    const sea = road - 330;
    poly(g, p.far, 0, sea + 6, 0, sea - 70, w * 0.2, sea - 130, w * 0.42, sea - 60, w * 0.66, sea - 105, w * 0.86, sea - 50, w, sea - 90, w, sea + 6);
    poly(g, p.mid, 0, sea + 6, 0, sea - 25, w * 0.35, sea - 45, w * 0.7, sea - 20, w, sea - 38, w, sea + 6);
    box(g, p.teal, 0, sea, w, h - sea);
    g.globalAlpha = p === sun ? 0.7 : 0.25;
    for (let i = 0; i < 9; i++) box(g, night ? p.orb : '#fbe3a0', x - 150 + ((i * 67) % 90), sea + 14 + i * 24, 120 + ((i * 53) % 130), 7, 3.5);
    g.globalAlpha = 1;
    grain(g, w, h);
  }))).setOrigin(0);
  back('gray', wet);
  const bright = back('sunny', sun).setAlpha(0);

  // ---- What goes by. Each strip comes in from the right when it's its turn, and leaves to the left ----
  type Strip = { pic: Phaser.GameObjects.TileSprite; speed: number; came: number; left: number | null };
  const strips: Strip[] = [];
  const strip = (key: string, tall: number, bottom: number, speed: number, art: (g: Ctx) => void): Strip => {
    const pic = scene.add.tileSprite(w, bottom - tall, w, tall, paint(key, sheet(W, tall, 1, (g) => {
      for (const dx of [-W, 0, W]) { // what's near one end is painted again past the other
        g.save();
        g.translate(dx, 0);
        art(g);
        g.restore();
      }
    }))).setOrigin(0);
    return { pic, speed, came: 0, left: null };
  };
  const woods = (key: string, p: Palette) => strip(key, 480, road + 26, 0.45, (g) => {
    box(g, p.leaf, 0, 404, W, 76);
    for (const [x, s] of [[40, 310], [150, 400], [270, 270], [420, 350], [560, 430], [700, 300], [830, 390], [980, 280], [1090, 440], [1220, 330], [1350, 380]]) pine(g, x % 4 ? p.leaf : p.leaf2, x, 424, s);
  });
  const wetWoods = woods('wet-woods', wet);
  const dryWoods = woods('dry-woods', sun).pic.setAlpha(0);
  const girders = strip('girders', 560, road + 30, 1, (g) => {
    const c = GREEN[night ? 'night' : 'day'];
    // Behind you, and big: one side of the long green bridge
    box(g, c, 0, 26, W, 26);
    line(g, c, 17, () => { for (let x = 0; x < W; x += 360) { g.moveTo(x, 40); g.lineTo(x + 180, 520); g.lineTo(x + 360, 40); } });
    for (let x = 0; x < W; x += 360) box(g, c, x - 13, 26, 26, 534);
    box(g, c, 0, 440, W, 13);
    box(g, c, 0, 500, W, 60);
  });
  // The drawbridge: down, for once, with a tower at each end
  const LONG = 2300;
  const draw = scene.add.image(-160, road + 30, paint('drawbridge', sheet(LONG, 720, 1, (g) => {
    const p = wet;
    for (const x of [330, LONG - 480]) {
      box(g, p.metal, x, 90, 130, 630, 4);
      for (const y of [200, 330, 460]) { box(g, night ? '#ffcf73' : p.ink, x + 40, y, 50, 62, 4); }
      box(g, p.red, x - 24, 62, 178, 44, 6);
      poly(g, p.trunk, x - 10, 64, x + 65, 10, x + 140, 64);
      dot(g, '#8fd08a', x + 65, 152, 15);
    }
    line(g, p.rock2, 9, () => { g.moveTo(460, 120); g.lineTo(1040, 612); g.moveTo(LONG - 480, 120); g.lineTo(1260, 612); }); // what holds it up
    box(g, p.rock2, 0, 610, LONG, 20);
    for (let x = 0; x < LONG; x += 90) box(g, p.rock2, x, 610, 12, 90);
    box(g, p.teal, 0, 676, LONG, 44);
  }))).setOrigin(0, 1);

  scene.add.rectangle(0, deck, w, h, Phaser.Display.Color.HexStringToColor(wet.road).color).setOrigin(0);
  const dashes = strip('dashes', 16, road + 214, 1, (g) => {
    for (let x = 0; x < W; x += 240) box(g, wet.line, x, 0, 140, 16);
  });
  dashes.pic.setX(0);

  // ---- The car, with both of you in it ----
  const rider = scene.add.container(w * 0.46, deck + 118);
  rider.add(scene.add.image(0, 0, paint('driving', sheet(140, 90, CAR, (g) => {
    g.translate(66, 78);
    // The bike, on the back
    box(g, wet.ink, -61, -44, 5, 34, 2.5);
    box(g, wet.red, -59, -40, 5, 5, 1);
    line(g, wet.metal, 2.2, () => { g.moveTo(-50, -18); g.lineTo(-60, -18); g.moveTo(-48, -36); g.lineTo(-60, -36); });
    paintCar(g, wet, 4, trip.fitted, () => {
      if (night) box(g, 'rgba(255,190,90,.45)', -41, -52, 62, 19);
      g.save();
      g.beginPath();
      for (const s of [[-40, -34, -32, -51, -17, -51, -17, -34], [-13, -34, -13, -51, 5, -51, 19, -34]]) { g.moveTo(s[0], s[1]); for (let i = 2; i < 8; i += 2) g.lineTo(s[i], s[i + 1]); g.closePath(); }
      g.clip();
      g.save();
      g.translate(-1, -31);
      g.scale(0.78, 0.78);
      paintHero(g, trip.look);
      g.restore();
      line(g, wet.ink, 1.8, () => { g.moveTo(11, -34); g.lineTo(9, -40); }); // the wheel
      g.translate(-26, -33);
      g.scale(0.72, 0.72);
      paintMoose(g);
      g.restore();
    });
  }))).setOrigin(66 / 140, 78 / 90));
  const hub = paint('hub', sheet(11, 11, CAR, (g) => {
    dot(g, wet.rock2, 5.5, 5.5, 5);
    dot(g, wet.metal, 5.5, 5.5, 2);
    for (let i = 0; i < 4; i++) dot(g, wet.metal, 5.5 + Math.cos(i * 1.571) * 3.4, 5.5 + Math.sin(i * 1.571) * 3.4, 0.7);
  }));
  const wheels = [-30, 31].map((x) => scene.add.image(x * CAR, -9.5 * CAR, hub));
  rider.add(wheels);
  scene.tweens.add({ targets: rider, y: rider.y - 5, duration: 170, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  const rain = addRain(scene, 50, night);
  strips.push(dashes);

  let pace = CROSSING;
  const enter = (s: Strip) => {
    if (!strips.includes(s)) strips.push(s);
  };
  let onBridge = false;
  let started = 0;
  return {
    loops: ['engine', 'drizzle'],
    cue(what) {
      if (what === 'dry') {
        goOn(['engine']);
        scene.tweens.add({ targets: rain, alpha: 0, duration: 1800 });
        scene.tweens.add({ targets: bright, alpha: 1, duration: 3000, ease: 'Sine.inOut' });
        scene.tweens.add({ targets: dryWoods, alpha: 1, duration: 3000, ease: 'Sine.inOut' });
      } else if (what === 'bridge') {
        onBridge = true;
        goOn(['engine', 'seams']);
        enter(girders);
      }
    },
    // What's that noise? A long way off yet
    last() {
      for (const [at, vol] of [[500, 0.22], [2300, 0.3]]) scene.time.delayedCall(at, () => play('bark', { vol }));
      scene.time.addEvent({ delay: 5200, loop: true, callback: () => play('bark', { vol: 0.26 }) });
    },
    update(ms) {
      // Slowly over the drawbridge, then off into the woods
      started += ms;
      if (started > 5000) pace = Math.min(1, pace + ms / 2500);
      const step = Math.min(ms, 100) * FAST * pace;
      if (draw.visible) {
        draw.x -= step;
        if (draw.x < -LONG) draw.setVisible(false);
      }
      if (!onBridge && draw.x + LONG < w * 1.4 && !strips.includes(wetWoods)) enter(wetWoods);
      for (const s of strips) {
        const by = step * s.speed;
        const leaving = onBridge && s === wetWoods && girders.pic.x < w * 0.5;
        if (leaving || s.pic.x > 0) s.pic.x -= by;
        else s.pic.tilePositionX = (s.pic.tilePositionX + by) % W;
        if (!leaving && s.pic.x < 0) s.pic.x = 0;
      }
      dryWoods.setPosition(wetWoods.pic.x, wetWoods.pic.y).tilePositionX = wetWoods.pic.tilePositionX;
      for (const s of wheels) s.rotation += step / HUB;
    },
  };
};
