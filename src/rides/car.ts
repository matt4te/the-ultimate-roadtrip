// The car on the road, the hatchback or the SUV after it, with everybody in it, for the rides from Portland on and the title screen: you at the wheel, Moose beside you, Cumin on his bed with his head out of the window, and Wren up on the sidecar. Whoever hasn't joined isn't there. The still comes along behind, once it's built.
import type Phaser from 'phaser';
import { box, dot, line, paintHero, paintMoose, sheet, type Palette } from '../art.ts';
import { cuminHead } from '../cumin-art.ts';
import { helmetOn } from '../rules/bike.ts';
import { YOURS } from '../rules/cumin.ts';
import { WON_OVER } from '../rules/moose.ts';
import { towed } from '../rules/still.ts';
import { RIDDEN } from '../rules/wren.ts';
import type { Trip } from '../rules/trip.ts';
import { paintTowed, paintTowedWheel, puff, TOW_BACK, TOW_TOP, TOW_WHEEL } from '../still-art.ts';
import { paintSpokes, paintYourCar } from '../suv-art.ts';

const SIZE = 7.4; // how big it's drawn
const FRONT = 52; // how far it reaches ahead of its middle

/** Stands with its wheels on `y`. `size`: smaller, where there isn't room for Wren above it. With the still behind it, it's farther to the right, and smaller if it has to be, so all of it fits: `x` is where it ended up, and `size` how big. `roll()` turns the wheels, by as far as the road went by. */
export function carload(scene: Phaser.Scene, paint: (key: string, c: HTMLCanvasElement) => string, trip: Trip, night: boolean, p: Palette, x: number, y: number, size = 1) {
  const tow = towed(trip);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tow) {
    const w = scene.scale.width;
    size = Math.min(size, (w * 0.94) / ((TOW_BACK + FRONT) * SIZE));
    x = Math.max(x, w * 0.03 + TOW_BACK * SIZE * size);
  }
  const CAR = SIZE * size;
  const riding = trip.wren === RIDDEN && trip.fitted.includes('sidecar');
  const rider = scene.add.container(x, y);
  const turning: { pic: Phaser.GameObjects.Image; r: number }[] = [];
  if (tow) {
    const still = scene.add.container(0, 0);
    still.add(scene.add.image(0, 0, paint('towed', sheet(TOW_BACK, 80, CAR, (g) => {
      g.translate(TOW_BACK, 74);
      paintTowed(g, p, tow);
    }))).setOrigin(1, 74 / 80));
    const wheel = scene.add.image(TOW_WHEEL.x * CAR, TOW_WHEEL.y * CAR, paint('towed-wheel', sheet(20, 20, CAR, (g) => paintTowedWheel(g, p))));
    still.add(wheel);
    rider.add(still);
    turning.push({ pic: wheel, r: 9.6 });
    if (!calm) {
      scene.tweens.add({ targets: still, y: -0.9 * CAR, duration: 230, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); // it has bumps of its own
      if (tow.fire) scene.time.addEvent({ delay: 420, loop: true, callback: () => rider.addAt(puff(scene, TOW_TOP.x * CAR, TOW_TOP.y * CAR, 3.5 * CAR, -(14 + Math.random() * 16) * CAR, -(16 + Math.random() * 10) * CAR), 0) });
    }
  }
  rider.add(scene.add.image(0, 0, paint('driving', sheet(140, 136, CAR, (g) => {
    g.translate(70, 124);
    // The bike, on the back, over the end of the bed
    box(g, p.ink, -67, -48, 5, 34, 2.5);
    box(g, p.red, -65, -44, 5, 5, 1);
    line(g, p.metal, 2.2, () => { g.moveTo(-50, -16); g.lineTo(-66, -16); g.moveTo(-46, -40); g.lineTo(-66, -40); });
    paintYourCar(g, p, trip, () => {
      if (night) box(g, 'rgba(255,190,90,.45)', -47, trip.suv ? -57 : -52, 74, 20);
      g.save();
      g.beginPath();
      if (trip.suv) g.translate(5, -4); // its front window
      else {
        g.moveTo(-13, -34); g.lineTo(-13, -51); g.lineTo(5, -51); g.lineTo(19, -34);
        g.closePath();
        g.clip();
      }
      g.save();
      g.translate(trip.suv ? 1 : -5, -31);
      g.scale(trip.suv ? 0.68 : 0.78, trip.suv ? 0.68 : 0.78);
      paintHero(g, trip.look);
      g.restore();
      g.translate(trip.suv ? 11 : 7.5, trip.suv ? -31 : -34);
      g.scale(trip.suv ? 0.48 : 0.62, trip.suv ? 0.48 : 0.62);
      if (trip.moose >= WON_OVER) paintMoose(g);
      g.restore();
    }, riding);
  }))).setOrigin(70 / 140, 124 / 136));
  const hub = paint('hub', sheet(14, 14, CAR, (g) => {
    g.translate(1.5, 1.5);
    if (trip.suv) return void (dot(g, '#2b2636', 5.5, 5.5, 6.7), paintSpokes(g, 5.5, 5.5));
    dot(g, p.rock2, 5.5, 5.5, 5);
    dot(g, p.metal, 5.5, 5.5, 2);
    for (let i = 0; i < 4; i++) dot(g, p.metal, 5.5 + Math.cos(i * 1.571) * 3.4, 5.5 + Math.sin(i * 1.571) * 3.4, 0.7);
  }));
  const wheels = [-30, 31].map((at) => scene.add.image(at * CAR, -9.5 * CAR, hub));
  rider.add(wheels);
  for (const pic of wheels) turning.push({ pic, r: 9.5 });
  // Cumin, once he's yours and has his bed
  if (trip.cumin >= YOURS && trip.fitted.includes('seat')) {
    const dog = scene.add.image((trip.suv ? -36 : -28.5) * CAR, (trip.suv ? -46 : -42) * CAR, paint('dog-head', sheet(44, 44, CAR * 0.78, (g) => {
      g.translate(22, 20);
      cuminHead(g, night ? 'scared' : 'happy', helmetOn(trip));
    }))).setOrigin(0.5, 20 / 44);
    rider.add(dog);
    scene.tweens.add({ targets: dog, y: dog.y - 9, angle: { from: -5, to: 4 }, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  scene.tweens.add({ targets: rider, y: rider.y - 5, duration: 170, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return { rider, x, size, roll: (step: number) => { for (const { pic, r } of turning) pic.rotation += step / (r * CAR); } };
}
