// The hatchback on the road, with everybody in it, for the rides from Portland on and the title screen: you at the wheel, Moose beside you, Cumin on his bed with his head out of the window, and Wren up on the sidecar. Whoever hasn't joined isn't there.
import type Phaser from 'phaser';
import { box, dot, line, paintHero, paintMoose, sheet, type Palette } from '../art.ts';
import { cuminHead } from '../cumin-art.ts';
import { helmetOn } from '../rules/bike.ts';
import { YOURS } from '../rules/cumin.ts';
import { WON_OVER } from '../rules/moose.ts';
import { RIDDEN } from '../rules/wren.ts';
import type { Trip } from '../rules/trip.ts';
import { paintCar } from '../towns/aberdeen-art.ts';

const SIZE = 7.4; // how big it's drawn

/** Stands with its wheels on `y`. `size`: smaller, where there isn't room for Wren above it. `roll()` turns the wheels, by as far as the road went by. */
export function carload(scene: Phaser.Scene, paint: (key: string, c: HTMLCanvasElement) => string, trip: Trip, night: boolean, p: Palette, x: number, y: number, size = 1) {
  const CAR = SIZE * size;
  const riding = trip.wren === RIDDEN && trip.fitted.includes('sidecar');
  const rider = scene.add.container(x, y);
  rider.add(scene.add.image(0, 0, paint('driving', sheet(140, 136, CAR, (g) => {
    g.translate(70, 124);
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
      if (trip.moose >= WON_OVER) paintMoose(g);
      g.restore();
    }, riding);
  }))).setOrigin(70 / 140, 124 / 136));
  const hub = paint('hub', sheet(11, 11, CAR, (g) => {
    dot(g, p.rock2, 5.5, 5.5, 5);
    dot(g, p.metal, 5.5, 5.5, 2);
    for (let i = 0; i < 4; i++) dot(g, p.metal, 5.5 + Math.cos(i * 1.571) * 3.4, 5.5 + Math.sin(i * 1.571) * 3.4, 0.7);
  }));
  const wheels = [-30, 31].map((at) => scene.add.image(at * CAR, -9.5 * CAR, hub));
  rider.add(wheels);
  // Cumin, once he's yours and has his bed
  if (trip.cumin >= YOURS && trip.fitted.includes('seat')) {
    const dog = scene.add.image(-28.5 * CAR, -42 * CAR, paint('dog-head', sheet(44, 44, CAR * 0.78, (g) => {
      g.translate(22, 20);
      cuminHead(g, night ? 'scared' : 'happy', helmetOn(trip));
    }))).setOrigin(0.5, 20 / 44);
    rider.add(dog);
    scene.tweens.add({ targets: dog, y: dog.y - 9, angle: { from: -5, to: 4 }, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  scene.tweens.add({ targets: rider, y: rider.y - 5, duration: 170, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return { rider, roll: (step: number) => { for (const s of wheels) s.rotation += step / (9.5 * CAR); } };
}
