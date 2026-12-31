// The intro's shots, in order: each builds its picture and sets it going. What's said over them is in src/talks/intro.ts, and src/scenes/Intro.ts plays them.
// A shot has to stand on its own, since a tap can cut to it at any time.
import type Phaser from 'phaser';
import { box, dot, grain, line, NIGHT, paintBike, paintEyes, paintHero, paintMoose, paintVista, paintZombie, DAY, pine, poly, sheet, type Ctx, type Palette } from './art.ts';
import { clipWindows, paintBiter, paintClerk, paintInside, paintLog, paintLuggage, paintMooseRunning, paintReaching, paintReader, paintRental, paintSnacks, paintSnackSign, paintStation, paintTruck } from './intro-art.ts';
import { dice } from './rules/dice.ts';
import { shuffled, type Look } from './rules/look.ts';
import type { Loop, Sound } from './sounds.ts';
import { paintSite } from './town-art.ts';

export type Stage = {
  scene: Phaser.Scene;
  look: Look;
  w: number;
  h: number;
  /** What the words above and the buttons below leave free. */
  top: number;
  foot: number;
  /** Paints a texture that lasts as long as the shot, and gives its key. When the shot replays, it's the one from before: so always ask for the same ones, in the same order. */
  paint: (make: () => HTMLCanvasElement) => string;
  /** Plays a sound `at` so many ms into the shot. It's cut off if you tap on. `once`: not again when the shot starts over. */
  sound: (name: Sound, how?: { at?: number; vol?: number; once?: boolean }) => void;
  /** Without shaking, for whoever asked their phone for less motion. */
  still: boolean;
};
/** `again`: when it starts over, in ms, until you tap. Without it, it just keeps going. `fade`: it starts over somewhere else, so it blinks first. `loops`: what goes on all through it. `play` returns what has to move by hand, if anything. */
export type Shot = { night: boolean; again?: number; fade?: boolean; loops?: readonly Loop[]; play: (s: Stage) => ((ms: number) => void) | void };

const FEET = 19; // where people's feet are, below their middle
const W = 1440; // scenery that goes by repeats after this
/** Where the ground starts, as on the ride (src/scenes/Ride.ts). */
const groundOf = (s: Stage) => Math.round(s.foot - Math.min(330, s.h * 0.17));

/** A picture `wide` by `tall` units with (0, 0) at `ox`, `oy` in it, which is also where it's placed. */
const pic = (s: Stage, wide: number, tall: number, scale: number, ox: number, oy: number, art: (g: Ctx) => void) =>
  s.scene.add.image(0, 0, s.paint(() => sheet(wide, tall, scale, (g) => {
    g.translate(ox, oy);
    art(g);
  }))).setOrigin(ox / wide, oy / tall);
/** Someone, placed by their feet. */
const person = (s: Stage, scale: number, art: (g: Ctx) => void) => pic(s, 56, 60, scale, 26, 35, art).setOrigin(26 / 56, (35 + FEET) / 60);
const moose = (s: Stage, scale: number) => pic(s, 60, 60, scale, 28, 40, paintMoose).setOrigin(28 / 60, 58 / 60);
/** Someone who isn't you. The same ones every time. */
const strangers = dice(3, 'intro');
const LOOKS = Array.from({ length: 6 }, () => shuffled(() => strangers.next(), true));

/** Up and down, as everyone here walks and runs. */
const hop = (s: Stage, targets: object | object[], high: number, ms: number) =>
  [targets].flat().forEach((t, i) => s.scene.tweens.add({ targets: t, y: `-=${high}`, duration: ms, delay: (i * 67) % ms, yoyo: true, repeat: -1, ease: 'Sine.out' }));

const vista = (s: Stage, p: Palette, ground: number, night = false) =>
  s.scene.add.image(0, 0, s.paint(() => sheet(s.w, s.h, 1, (g) => {
    paintVista(g, s.w, s.h, ground, p, night);
    grain(g, s.w, s.h);
  }))).setOrigin(0);

/** Something that goes by over and over. */
const strip = (s: Stage, tall: number, bottom: number, art: (g: Ctx) => void) =>
  s.scene.add.tileSprite(0, bottom - tall + 2, s.w, tall, s.paint(() => sheet(W, tall, 1, (g) => {
    g.beginPath();
    g.rect(0, 0, W, tall - 2); // or its bottom edge shows as a line along the top
    g.clip();
    for (const dx of [-W, 0, W]) { // what's near one end is painted again past the other
      g.save();
      g.translate(dx, 0);
      art(g);
      g.restore();
    }
  }))).setOrigin(0);

const rental = (s: Stage, scale: number, full: boolean) => pic(s, 140, 80, scale, 70, 72, (g) => paintRental(g, DAY, full ? () => {
  g.save();
  clipWindows(g);
  g.save();
  g.translate(4, -30);
  g.scale(0.78, 0.78);
  paintHero(g, s.look);
  g.restore();
  g.translate(-26, -32);
  g.scale(0.74, 0.74);
  paintMoose(g);
  g.restore();
} : undefined));
const luggage = (s: Stage, scale: number, p = DAY) => pic(s, 40, 34, scale, 20, 30, (g) => paintLuggage(g, p));
/** The bike as you find it, with a wheel bent like a taco. Paler than at camp, or it's lost on the road and in the dark. */
const junk = (s: Stage, scale: number, p: Palette) => pic(s, 70, 50, scale, 33, 28, (g) => paintBike(g, { ...p, shade: 'transparent', ink: p.rock2 }, 0));
/** Where it goes when you carry it, behind you in your container. */
const CARRIED = { x: -34, y: -245, angle: -14 };
const ROOF = { x: -9, y: -58 }; // where the luggage rides

/** Outside the gas station: where everything stands, the same in each shot there. */
function station(s: Stage, open: boolean) {
  const ground = groundOf(s);
  vista(s, DAY, ground);
  const size = Math.min(4.4, (ground - s.top - 20) / 165);
  // Woods behind it, or its pale walls would be lost in the sky
  s.scene.add.image(0, ground - 700, s.paint(() => sheet(s.w, 716, 1, (g) => {
    for (const [i, x] of [0.38, 0.95, 0.5, 0.82, 0.62, 0.74, 0.06, 0.2].entries()) pine(g, i % 2 ? DAY.leaf : DAY.leaf2, x * s.w, 716, i < 6 ? 470 + ((i * 53) % 90) : 300);
    box(g, DAY.leaf, 0, 660, s.w, 56);
  }))).setOrigin(0);
  pic(s, 210, 180, size, 105, 165, (g) => (open ? paintStation(g, DAY) : paintSite(g, 'gas', DAY, false))).setPosition(s.w / 2, ground + 14);
  return { ground, size, door: { x: s.w / 2 + 71 * size, y: ground + 22 }, car: { x: s.w * 0.33, y: ground + 130, scale: 4.7 } };
}

/** At the counter: before, when the clerk turns, and when they come in. */
function counter(s: Stage, now: 'fine' | 'turned' | 'smashed') {
  const turned = now !== 'fine';
  const { scene, w, top, foot } = s;
  const p = DAY;
  const floor = foot - 100;
  const size = Math.min(9.4, (floor - top) / 118);
  const pane = { x: w * 0.06, y: Math.max(top + 60, floor - size * 122), w: w * 0.52, h: 0 };
  pane.h = floor - size * 34 - pane.y;
  const shelf = { x: w * 0.68, y: pane.y - 30, w: w * 0.3, h: floor - size * 14 - pane.y + 30 };

  // The street, and who's in it
  scene.add.image(pane.x, pane.y, s.paint(() => sheet(pane.w, pane.h, 1, (g) => paintVista(g, pane.w, pane.h, pane.h * 0.8, p, false)))).setOrigin(0);
  const street = pane.y + pane.h + 30;
  if (turned) {
    for (const [i, at] of [0.2, 0.52, 0.82].entries()) {
      const z = person(s, size * 0.86, (g) => (now === 'smashed' ? paintBiter(g, p) : paintZombie(g, p, false))).setPosition(pane.x + pane.w * at, street + 30 + i * 8).setFlipX(i === 2);
      scene.tweens.add({ targets: z, x: `+=${i === 2 ? -18 : 18}`, angle: i === 2 ? -5 : 5, duration: 420 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  } else
    // One in a hurry, then more, then what they were running from
    for (const [i, wait] of [700, 1500, 1800, 2050, 2900].entries()) {
      const last = i === 4;
      const who = person(s, size * 0.66, (g) => (last ? paintZombie(g, p, false) : paintHero(g, LOOKS[i]))).setPosition(pane.x - 220, street);
      scene.tweens.add({ targets: who, x: pane.x + pane.w + 220, duration: last ? 2600 : 850, delay: wait });
      hop(s, who, last ? 8 : 34, last ? 300 : 120);
    }

  scene.add.image(0, 0, s.paint(() => sheet(w, s.h, 1, (g) => {
    paintInside(g, p, w, s.h, pane, shelf, floor, now === 'smashed');
    if (shelf.y - top > 260) paintSnackSign(g, p, w / 2, (top + shelf.y) / 2, top);
    grain(g, w, s.h);
  }))).setOrigin(0);
  const clerk = person(s, size, (g) => paintClerk(g, p, turned)).setPosition(w * 0.83, floor - 30).setFlipX(true);
  const bar = floor - size * 23; // the top of the counter
  scene.add.image(w * 0.36, bar, s.paint(() => sheet(w * 0.64, s.h - bar, 1, (g) => {
    box(g, p.teal, 14, 20, w, s.h);
    for (let x = 60; x < w; x += 150) box(g, 'rgba(255,240,210,.14)', x, 60, 100, floor - bar - 80, 8);
    box(g, p.trunk, 14, floor - bar - 6, w, s.h);
    box(g, p.cream, 0, 0, w, 34, 8);
  }))).setOrigin(0);
  const hero = person(s, size, (g) => (now === 'smashed' ? paintReaching(g, s.look) : paintHero(g, s.look))).setPosition(w * 0.19, floor + 34);
  const cat = moose(s, size * 0.66).setPosition(w * 0.45, bar + 14);
  pic(s, 60, 30, size * 0.62, 30, 28, (g) => paintSnacks(g, p)).setPosition(w * 0.62, bar + 12);
  const reader = pic(s, 20, 20, size * 0.8, 9, 18, (g) => paintReader(g, p)).setPosition(w * 0.735, bar + 12);
  return { hero, cat, clerk, reader, size, bar, floor };
}

export const SHOTS: readonly Shot[] = [
  // The road to Forks
  { night: false, loops: ['engine'], play(s) {
    const p = DAY;
    const road = groundOf(s);
    vista(s, p, road);
    const woods = strip(s, 480, road + 26, (g) => {
      box(g, p.leaf, 0, 404, W, 76);
      for (const [x, tall] of [[40, 310], [150, 400], [270, 270], [560, 430], [700, 300], [980, 280], [1090, 440], [1220, 330]]) pine(g, x % 4 ? p.leaf : p.leaf2, x, 424, tall);
    });
    const dashes = strip(s, 16, road + 214, (g) => { for (let x = 0; x < W; x += 240) box(g, p.line, x, 0, 140, 16); });
    const size = 6.6;
    const all = s.scene.add.container(s.w / 2, road + 130);
    all.add([rental(s, size, true), luggage(s, size).setPosition(ROOF.x * size, ROOF.y * size)]);
    s.scene.tweens.add({ targets: all, y: '-=6', duration: 170, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return (ms) => {
      woods.tilePositionX = (woods.tilePositionX + ms * 0.32) % W;
      dashes.tilePositionX = (dashes.tilePositionX + ms * 0.75) % W;
    };
  } },

  // On vacation
  { night: false, again: 4600, loops: ['waves'], play(s) {
    const { scene, w } = s;
    s.sound('gulls', { at: 350, vol: 0.5, once: true });
    s.sound('shutter', { at: 1690 });
    const p = DAY;
    const ground = groundOf(s);
    scene.add.image(0, 0, s.paint(() => sheet(w, s.h, 1, (g) => {
      p.sky.forEach((c, i) => box(g, c, 0, (ground * 0.72 * i) / 5, w, s.h));
      dot(g, p.halo, w * 0.3, ground * 0.5, w * 0.22);
      dot(g, p.orb, w * 0.3, ground * 0.5, w * 0.155);
      const sea = ground - 330;
      poly(g, p.far, w * 0.45, sea + 6, w * 0.62, sea - 90, w * 0.8, sea - 60, w, sea - 150, w, sea + 6);
      box(g, p.teal, 0, sea, w, s.h - sea);
      g.globalAlpha = 0.7;
      for (let i = 0; i < 8; i++) box(g, '#fbe3a0', w * 0.3 - 90 + ((i * 67) % 90) - 60, sea + 14 + i * 24, 110 + ((i * 53) % 120), 7, 3.5);
      g.globalAlpha = 1;
      // Sea stacks, each with a hopeful tree
      for (const [x, k] of [[0.56, 1.5], [0.94, 1.15], [0.08, 0.8]]) {
        const [cx, foot] = [x * w, sea + 170];
        poly(g, p.near, cx - 60 * k, foot, cx - 42 * k, foot - 110 * k, cx - 8 * k, foot - 150 * k, cx + 34 * k, foot - 120 * k, cx + 58 * k, foot);
        pine(g, p.near, cx - 6 * k, foot - 130 * k, 80 * k);
      }
      // The viewpoint, with its railing
      box(g, p.leaf2, 0, ground - 20, w, s.h);
      box(g, p.leaf, 0, ground + 190, w, s.h);
      for (let x = 40; x < w; x += 170) box(g, p.trunk, x, ground - 120, 18, 120, 3);
      box(g, p.trunk, 0, ground - 124, w, 20, 4);
      box(g, p.trunk, 0, ground - 66, w, 14, 4);
      grain(g, w, s.h);
    }))).setOrigin(0);
    const gulls = pic(s, 300, 60, 1, 150, 30, (g) => line(g, p.cream, 5, () => {
      for (const [x, y] of [[-110, 6], [0, -12], [96, 12]]) { g.moveTo(x - 24, y); g.quadraticCurveTo(x - 12, y - 14, x, y); g.quadraticCurveTo(x + 12, y - 14, x + 24, y); }
    })).setPosition(w * 0.66, s.top + (ground - s.top) * 0.26);
    scene.tweens.add({ targets: gulls, x: '+=60', y: '-=18', duration: 2300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const at = { x: w * 0.7, y: s.foot - 60 };
    luggage(s, 7).setPosition(at.x, at.y);
    const seat = at.y - 23 * 7 + 6;
    const cat = moose(s, 6.4).setPosition(at.x, seat);
    const blink = pic(s, 60, 60, 6.4, 28, 40, (g) => paintMoose(g, true)).setOrigin(28 / 60, 58 / 60).setPosition(at.x, seat).setVisible(false);
    const you = person(s, 8, (g) => paintReaching(g, s.look, true)).setPosition(w * 0.24, at.y + 10);
    scene.tweens.add({ targets: you, scaleY: 1.02, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    // Click. He blinked
    const flash = scene.add.rectangle(0, 0, w, s.h, 0xfffbe8).setOrigin(0).setAlpha(0);
    scene.time.delayedCall(1700, () => {
      cat.setVisible(false);
      blink.setVisible(true);
      if (s.still) return;
      flash.setAlpha(0.75);
      scene.tweens.add({ targets: flash, alpha: 0, duration: 450 });
    });
    scene.time.delayedCall(2700, () => { cat.setVisible(true); blink.setVisible(false); });
  } },

  // In for snacks
  { night: false, again: 4200, fade: true, play(s) {
    const { scene } = s;
    const { car, door } = station(s, true);
    s.sound('parks', { vol: 0.8 });
    s.sound('door', { at: 1400, vol: 0.7 });
    s.sound('shopbell', { at: 2700, vol: 0.6 });
    const all = scene.add.container(-420, car.y);
    const full = rental(s, car.scale, true);
    const empty = rental(s, car.scale, false).setVisible(false);
    all.add([full, empty, luggage(s, car.scale).setPosition(ROOF.x * car.scale, ROOF.y * car.scale)]);
    const you = person(s, 4.6, (g) => paintHero(g, s.look)).setPosition(car.x + 330, car.y + 20).setVisible(false);
    const cat = moose(s, 3.4).setPosition(car.x + 210, car.y + 34).setVisible(false);
    scene.tweens.add({ targets: all, x: car.x, duration: 1100, ease: 'Quad.easeOut', onComplete: () => {
      scene.tweens.add({ targets: all, angle: 1.4, duration: 110, yoyo: true });
      scene.time.delayedCall(300, () => {
        full.setVisible(false);
        empty.setVisible(true);
        for (const [i, who] of [you, cat].entries()) {
          who.setVisible(true);
          const to = { x: door.x - i * 34, y: door.y + 6 };
          scene.tweens.add({ targets: who, x: to.x, duration: 1100, delay: 250 + i * 220 });
          // Steps, on the way up to the door
          const from = who.y;
          scene.tweens.addCounter({ from: 0, to: 1, duration: 1100, delay: 250 + i * 220, onUpdate: (t) => {
            const v = t.getValue() ?? 0;
            who.setY(from + (to.y - from) * v - Math.abs(Math.sin(v * Math.PI * 5)) * 20).setScale(1 - v * 0.2);
          }, onComplete: () => scene.tweens.add({ targets: who, alpha: 0, duration: 140 }) });
        }
      });
    } });
  } },

  // At the counter
  { night: false, again: 6200, play(s) {
    const { hero, cat, clerk } = counter(s, 'fine');
    s.sound('beep', { at: 600 });
    s.sound('beep', { at: 1250 });
    // Outside, through the glass: people running, and then what they ran from
    for (const at of [1500, 1720, 1950, 2160, 2370, 2600]) s.sound('floor', { at, vol: 0.55 });
    s.sound('groan', { at: 3700, vol: 0.4 });
    s.scene.tweens.add({ targets: [hero, clerk], scaleY: 1.015, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    s.scene.tweens.add({ targets: cat, scaleX: 1.03, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  } },

  // Have a nice d...
  { night: false, again: 4200, play(s) {
    const { hero, cat, clerk, reader, size, bar } = counter(s, 'turned');
    s.sound('chomp');
    s.sound('hiss', { at: 170, vol: 0.8 });
    const { scene } = s;
    reader.setPosition(clerk.x - size * 9, bar - size * 5).setAngle(-70).setDepth(1);
    scene.tweens.add({ targets: clerk, angle: -7, duration: 130, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: reader, angle: -92, y: '+=10', duration: 130, yoyo: true, repeat: -1 });
    if (!s.still) scene.cameras.main.shake(220, 0.006);
    // Everyone else jumps, and Moose gets bigger
    scene.tweens.add({ targets: hero, y: '-=70', x: '-=30', duration: 150, yoyo: true, ease: 'Quad.easeOut', onComplete: () => void scene.tweens.add({ targets: hero, x: '+=6', duration: 50, yoyo: true, repeat: -1 }) });
    scene.tweens.add({ targets: cat, y: '-=110', duration: 170, yoyo: true, ease: 'Quad.easeOut' });
    scene.tweens.add({ targets: cat, scaleX: 1.22, scaleY: 1.12, duration: 170 });
  } },

  // They're in
  { night: false, again: 3600, play(s) {
    const { hero, cat, clerk, reader, size, bar, floor } = counter(s, 'smashed');
    s.sound('bottle', { vol: 0.8 });
    s.sound('snarl', { at: 450, vol: 0.7 });
    s.sound('hiss', { at: 1300, vol: 0.6 });
    s.sound('snarl', { at: 2200, vol: 0.55 });
    const { scene, w } = s;
    reader.setVisible(false);
    clerk.setVisible(false);
    // Moose, as far away as the counter goes, and as big as he gets
    cat.setPosition(w * 0.89, bar + 14).setScale(1.25, 1.15);
    scene.tweens.add({ targets: cat, x: '+=7', duration: 45, yoyo: true, repeat: -1 });
    hero.setX(w * 0.13);
    scene.tweens.add({ targets: hero, x: '+=46', angle: 7, duration: 330, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    // Between the two of you: some want you, and some want him
    for (const [i, [x, left]] of ([[0.67, 0], [0.44, 1], [0.56, 0]] as const).entries()) {
      const z = person(s, size * 0.96, (g) => (i === 2 ? paintClerk(g, DAY, true) : paintBiter(g, DAY))).setPosition(w * x, floor + 30 + i * 22).setFlipX(!!left);
      const to = left ? -1 : 1;
      scene.tweens.add({ targets: z, x: `+=${to * 62}`, angle: to * 13, duration: 210 + i * 45, hold: 70, yoyo: true, repeat: -1, repeatDelay: 110 + i * 70, ease: 'Back.easeOut' });
    }
    scene.children.bringToTop(cat);
    const glass = Array.from({ length: 9 }, (_, i) => scene.add.triangle(w * (0.12 + i * 0.05), bar - size * 30 - (i % 3) * 70, 0, 44, 20, 0, 40, 38, 0xcfe3dc));
    glass.forEach((o, i) => scene.tweens.add({ targets: o, x: o.x + (i - 3) * 60, y: floor + 90 + (i % 3) * 24, angle: 300 + i * 40, duration: 620 + i * 30, ease: 'Quad.easeIn' }));
    const red = scene.add.rectangle(0, 0, w, s.h, 0xc23c27).setOrigin(0).setAlpha(0.1);
    if (s.still) return;
    scene.tweens.add({ targets: red, alpha: 0.3, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    scene.cameras.main.shake(3400, 0.0035);
  } },

  // One way, and the other
  { night: false, again: 4000, fade: true, play(s) {
    const { scene, w } = s;
    const { car, door } = station(s, false);
    const parked = scene.add.container(car.x, car.y);
    s.sound('yowl', { at: 400, vol: 0.6 });
    for (let at = 300; at < 2600; at += 130) s.sound('gravel', { at, vol: 0.5 * Math.min(1, (2700 - at) / 900) });
    s.sound('groan', { at: 2300, vol: 0.6 });
    parked.add([rental(s, car.scale, false), luggage(s, car.scale).setPosition(ROOF.x * car.scale, ROOF.y * car.scale)]);
    // The crowd, with you on top of it
    const y = car.y + 30;
    const crowd = scene.add.container(w * 0.36, y);
    const them = [-250, -150, -40, 70, 180, 280].map((x, i) => person(s, 5, (g) => paintHero(g, LOOKS[i])).setPosition(x, i % 2 ? 22 : 0));
    const you = person(s, 5, (g) => {
      // Without a shadow: you're in the air
      g.beginPath();
      g.rect(-40, -40, 80, 54.5);
      g.rect(-7, 8, 6, 11);
      g.rect(1, 8, 6, 11);
      g.clip();
      paintHero(g, s.look);
    }).setOrigin(0.5).setPosition(20, -300).setAngle(-78);
    crowd.add([you, ...them]);
    hop(s, them, 30, 130);
    scene.tweens.add({ targets: you, y: '-=34', angle: -100, duration: 210, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    scene.tweens.add({ targets: crowd, x: w + 520, duration: 2900, delay: 250, ease: 'Quad.easeIn' });
    for (const i of [0, 1, 2]) {
      const z = person(s, 5, (g) => paintBiter(g, DAY)).setPosition(i ? -160 - i * 130 : door.x - 40, i ? y + 14 : door.y + 60);
      scene.tweens.add({ targets: z, x: `+=${w * 0.5}`, duration: 3600, delay: 500 });
      scene.tweens.add({ targets: z, angle: 6, duration: 260 + i * 40, yoyo: true, repeat: -1 });
    }
    // Moose, very much not with you
    const [far, near] = ([0, 1] as const).map((step) => pic(s, 90, 56, 5.4, 46, 36, (g) => paintMooseRunning(g, step)).setFlipX(true));
    const cat = scene.add.container(w * 0.72, s.foot - 125, [far, near]);
    scene.tweens.add({ targets: cat, x: -300, duration: 2100, delay: 350, ease: 'Quad.easeIn' });
    hop(s, cat, 26, 130);
    let t = 0;
    return (ms) => {
      t += ms;
      far.setVisible(t % 260 < 130);
      near.setVisible(!far.visible);
    };
  } },

  // The insurance
  { night: false, again: 5600, fade: true, play(s) {
    const { scene, w } = s;
    const { car, ground } = station(s, false);
    s.sound('horn', { at: 350, vol: 0.75 });
    s.sound('truck', { at: 420, vol: 0.8 });
    s.sound('crush', { at: 1430 });
    for (const [i, vol] of [0.5, 0.7, 0.6, 0.5].entries()) s.sound('log', { at: 1410 + i * 150, vol });
    s.sound('bump', { at: 2430 }); // your luggage
    const truck = pic(s, 290, 120, 5, 145, 112, (g) => paintTruck(g, DAY, true)).setPosition(-760, ground + 70);
    const auto = rental(s, car.scale, false).setPosition(car.x, car.y);
    const bag = luggage(s, car.scale).setPosition(car.x + ROOF.x * car.scale, car.y + ROOF.y * car.scale);
    const you = person(s, 5.2, (g) => paintHero(g, s.look)).setPosition(w * 0.86, car.y + 40).setFlipX(true);
    scene.tweens.add({ targets: you, y: '-=26', duration: 140, yoyo: true, repeat: 1 });
    const honk = scene.add.text(w * 0.42, s.top + 90, 'HOOONK!', { fontFamily: 'Jost, sans-serif', fontStyle: '800', fontSize: '110px', color: '#fff6dc', stroke: '#2f2635', strokeThickness: 24 }).setOrigin(0.5).setAngle(-6).setAlpha(0);
    scene.tweens.add({ targets: honk, alpha: 1, scale: { from: 0.6, to: 1 }, duration: 160, delay: 350, hold: 800, yoyo: true });
    scene.tweens.add({ targets: truck, x: w + 860, duration: 1900, delay: 400 });
    scene.tweens.add({ targets: truck, angle: -2.5, duration: 160, delay: 400, yoyo: true, repeat: 6 });
    // The load, one log after another
    const LOGS = [[-60, -20, -6], [70, -14, 8], [10, -78, -3], [-20, -132, 12]];
    for (const [i, [x, y, turn]] of LOGS.entries()) {
      const log = pic(s, 130, 24, 4.4, 65, 12, (g) => paintLog(g, DAY, 0, 0, 120)).setPosition(car.x - 140, ground - 250).setAngle(-40 - i * 20).setVisible(false);
      const wait = 1250 + i * 130;
      scene.time.delayedCall(wait, () => log.setVisible(true));
      scene.tweens.add({ targets: log, x: car.x + x, angle: turn, duration: 420, delay: wait });
      scene.tweens.add({ targets: log, y: car.y - 90 + y, duration: 420, delay: wait, ease: 'Bounce.easeOut' });
    }
    scene.time.delayedCall(1430, () => {
      if (!s.still) scene.cameras.main.shake(420, 0.011);
      scene.tweens.add({ targets: auto, scaleY: 0.5, scaleX: 1.07, duration: 110, ease: 'Quad.easeIn' });
      for (let i = 0; i < 7; i++) {
        const puff = scene.add.circle(car.x + (i - 3) * 90, car.y - 10, 44, 0xf8e3b8, 0.8);
        scene.tweens.add({ targets: puff, x: puff.x + (i - 3) * 50, y: puff.y - 60 - (i % 3) * 40, scale: 1.7, alpha: 0, duration: 800, ease: 'Quad.easeOut', onComplete: () => puff.destroy() });
      }
      // Your luggage has other plans
      const down = you.y + 14;
      scene.tweens.add({ targets: bag, x: you.x - 170, angle: 360, duration: 1000 });
      scene.tweens.add({ targets: bag, y: s.top + 260, duration: 480, ease: 'Quad.easeOut', onComplete: () => void scene.tweens.add({ targets: bag, y: down, duration: 520, ease: 'Quad.easeIn', onComplete: () => {
        scene.tweens.add({ targets: bag, y: down - 40, duration: 120, yoyo: true, ease: 'Quad.easeOut' });
        scene.tweens.add({ targets: you, y: '-=50', duration: 140, yoyo: true, ease: 'Quad.easeOut' });
      } }) });
    });
  } },

  // Free to a good home
  { night: false, again: 4600, fade: true, play(s) {
    const { scene, w } = s;
    const p = DAY;
    const ground = groundOf(s);
    vista(s, p, ground);
    // Round the back of the gas station
    const wall = Math.min(760, ground - s.top - 60);
    scene.add.image(0, 0, s.paint(() => sheet(w, s.h, 1, (g) => {
      for (const [x, high] of [[0.05, 560], [0.17, 640], [0.29, 520]]) pine(g, high > 600 ? p.leaf2 : p.leaf, x * w, ground, Math.min(high, wall));
      box(g, p.cream, w * 0.34, ground - wall, w, wall);
      box(g, p.red, w * 0.32, ground - wall - 16, w, 44, 6);
      box(g, p.mid, w * 0.34, ground - 90, w, 90);
      box(g, p.metal, w * 0.42, ground - 400, 190, 400, 6);
      dot(g, p.gold, w * 0.42 + 160, ground - 190, 11);
      box(g, p.road, 0, ground, w, s.h);
      grain(g, w, s.h);
    }))).setOrigin(0);
    const y = s.foot - 70;
    const size = 6.4;
    for (const at of [120, 400, 680, 960]) s.sound('gravel', { at, vol: 0.7 });
    s.sound('clank', { at: 1700 });
    s.sound('groan', { at: 2150, vol: 0.55 });
    for (const at of [2840, 3120, 3400, 3680]) s.sound('gravel', { at, vol: 0.6 - (at - 2840) / 2400 });
    pic(s, 80, 60, 5, 40, 56, (g) => {
      box(g, p.trunk, -3, -30, 6, 30, 1);
      box(g, p.cloth2, -34, -52, 68, 28, 2);
      g.font = '800 21px Jost, Futura, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#a33d2c';
      g.fillText('FREE', 0, -37);
    }).setPosition(w * 0.82, ground + 60);
    const bike = junk(s, size, p).setPosition(w * 0.7, y - 90);
    const you = scene.add.container(-180, y, [person(s, size, (g) => paintHero(g, s.look)), luggage(s, 5.4).setPosition(76, -10)]);
    const step = scene.tweens.add({ targets: you, y: y - 34, duration: 140, yoyo: true, repeat: -1, ease: 'Sine.out' });
    scene.tweens.add({ targets: you, x: w * 0.36, duration: 1000 });
    scene.time.delayedCall(1000, () => {
      step.pause();
      you.setY(y);
    });
    // Up on your back, and off
    scene.time.delayedCall(1700, () => {
      you.addAt(bike.setPosition(bike.x - you.x, bike.y - you.y), 0);
      scene.tweens.add({ targets: bike, x: CARRIED.x, y: CARRIED.y, angle: CARRIED.angle, duration: 380, ease: 'Back.easeOut' });
      scene.tweens.add({ targets: you, scaleY: 0.9, duration: 120, delay: 330, yoyo: true });
    });
    scene.time.delayedCall(2700, () => {
      step.resume();
      scene.tweens.add({ targets: you, x: w + 420, duration: 1500, ease: 'Quad.easeIn' });
    });
    for (const i of [0, 1]) {
      const z = person(s, 6, (g) => paintBiter(g, p)).setPosition(-150 - i * 190, y + 10 + i * 24);
      scene.tweens.add({ targets: z, x: `+=${w * 0.62}`, duration: 2700, delay: 1700 });
      scene.tweens.add({ targets: z, angle: 8, duration: 230 + i * 40, yoyo: true, repeat: -1 });
    }
  } },

  // Into the woods
  { night: true, play(s) {
    const { scene, w } = s;
    const p = NIGHT;
    const ground = groundOf(s);
    vista(s, p, ground, true);
    const row = (tall: number, bottom: number, c: string[], trees: number[][]) => strip(s, tall, bottom, (g) => {
      box(g, c[0], 0, tall - 90, W, 90);
      for (const [i, [x, high]] of trees.entries()) pine(g, c[i % c.length], x, tall - 76, high);
    });
    const far = row(760, ground + 20, [p.near], [[70, 520], [230, 640], [400, 480], [590, 610], [780, 520], [930, 660], [1130, 500], [1310, 600]]);
    const mid = row(700, ground + 60, [p.leaf, p.leaf2], [[150, 480], [420, 560], [760, 440], [1020, 590], [1290, 470]]);
    scene.add.rectangle(0, ground + 56, w, s.h, 0x2c4659).setOrigin(0);
    for (const i of [0, 1, 2]) {
      const z = person(s, 5.4, (g) => paintZombie(g, p, false)).setPosition(w * (0.08 + i * 0.12), ground + 130 + i * 34);
      scene.tweens.add({ targets: z, x: `-=${w * 0.13}`, duration: 1500 + i * 370, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); // never far behind
      scene.tweens.add({ targets: z, angle: 7, duration: 240 + i * 30, yoyo: true, repeat: -1 });
    }
    const bag = luggage(s, 5.4, p).setPosition(76, -10).setAngle(-10);
    const you = scene.add.container(w * 0.6, ground + 190, [junk(s, 6.4, p).setPosition(CARRIED.x, CARRIED.y).setAngle(CARRIED.angle), person(s, 6.4, (g) => paintHero(g, s.look)), bag]);
    hop(s, you, 44, 150);
    scene.tweens.add({ targets: you, angle: { from: -3, to: 5 }, duration: 300, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: bag, angle: 14, duration: 150, yoyo: true, repeat: -1 });
    // It has no end, so what you hear doesn't either: your feet, the bike on your back, and them
    scene.time.addEvent({ delay: 300, loop: true, callback: () => s.sound('gravel', { vol: 0.45 }) });
    scene.time.addEvent({ delay: 2400, loop: true, callback: () => s.sound('bump', { vol: 0.5 }) });
    s.sound('groan', { at: 900, vol: 0.5 });
    scene.time.addEvent({ delay: 6500, loop: true, callback: () => s.sound('groan', { vol: 0.4 }) });
    // Trees between you and us
    const front = strip(s, 1000, s.h, (g) => {
      for (const [x, high] of [[200, 430], [960, 520]]) pine(g, '#1b1836', x, 1000 - (s.h - s.foot) + 40, high);
      box(g, '#1b1836', 0, 1000 - (s.h - s.foot) + 30, W, 1000);
    });
    return (ms) => {
      for (const [layer, speed] of [[far, 0.12], [mid, 0.34], [front, 1.25]] as const) layer.tilePositionX = (layer.tilePositionX + ms * speed) % W;
    };
  } },

  // Two eyes
  { night: true, again: 5600, fade: true, loops: ['crickets'], play(s) {
    const { scene, w } = s;
    const p = NIGHT;
    const ground = groundOf(s);
    vista(s, p, ground, true);
    const size = Math.min(4, (ground - s.top - 20) / 150);
    pic(s, 210, 150, size, 105, 138, (g) => paintSite(g, 'grocery', p, true)).setPosition(w * 0.3, ground + 14);
    // The dark beside it: crates, a bin, and a gap between them
    const den = { x: w * 0.76, y: ground - 40 };
    pic(s, 110, 100, 5, 55, 88, (g) => {
      box(g, '#0f0c1e', -40, -52, 80, 56, 6);
      box(g, p.trunk, -54, -34, 26, 40, 2);
      box(g, p.cloth2, -51, -30, 20, 4, 1);
      box(g, p.trunk, -50, -62, 24, 27, 2);
      box(g, p.metal, 24, -48, 30, 54, 3);
      box(g, p.rock, 21, -55, 36, 8, 3);
      box(g, p.wall, -30, -58, 62, 9, 2);
    }).setPosition(den.x, ground + 40);
    const dark = scene.add.rectangle(-w, -s.h, w * 3, s.h * 3, 0x0f0c1e).setOrigin(0).setAlpha(0.25);
    const eyes = pic(s, 24, 12, 8, 12, 6, (g) => paintEyes(g)).setPosition(den.x, den.y - 20).setScale(1, 0);
    const blink = (at: number) => scene.tweens.add({ targets: eyes, scaleY: 0, duration: 80, delay: at, yoyo: true, hold: 60 });
    scene.tweens.add({ targets: eyes, scaleY: 1, duration: 260, delay: 1000, ease: 'Quad.easeOut' });
    blink(1900);
    blink(2150);
    // He looks one way, then the other
    scene.tweens.add({ targets: eyes, x: den.x - 34, duration: 220, delay: 2700 });
    scene.tweens.add({ targets: eyes, x: den.x + 30, duration: 320, delay: 3400 });
    scene.tweens.add({ targets: dark, alpha: 1, duration: 2400, delay: 2000 });
    scene.cameras.main.zoomTo(1.5, 4600, 'Sine.easeInOut');
    scene.cameras.main.pan(w * 0.66, Math.min(den.y - 150, s.h * 0.66), 4600, 'Sine.easeInOut');
    scene.tweens.add({ targets: eyes, scaleY: 0, duration: 160, delay: 4900 });
  } },
];
