// What stands on the title screen's road: the vehicle you have now, as it looks, with whoever travels with you. Without a trip it's the van, a long way off yet.
// One that can't be ridden yet stands still, with you beside it.
import type Phaser from 'phaser';
import { line, paintBike, paintHero, paintMooseInBasket, paintVan, sheet, type Ctx, type Palette } from './art.ts';
import { carload } from './rides/car.ts';
import { jobsDone, nextRepair, vehicleOf } from './rules/bike.ts';
import { WON_OVER } from './rules/moose.ts';
import type { Trip } from './rules/trip.ts';
import { paintCar } from './towns/aberdeen-art.ts';

/** `roll` turns the wheels, by as far as the road went by. `front`: how far its lights are from the middle, and how high, or null without any. */
export type TitleRide = { moves: boolean; roll: (step: number) => void; front: { x: number; up: number } | null };

/** Stands with its wheels on `y`. `x` is its middle. */
export function titleRide(scene: Phaser.Scene, trip: Trip | null, night: boolean, p: Palette, x: number, y: number): TitleRide {
  const paint = (key: string, c: HTMLCanvasElement) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c);
    return key;
  };
  const draw = (key: string, wide: number, tall: number, scale: number, art: (g: Ctx) => void) => paint(key, sheet(wide, tall, scale, art));
  const bob = (what: Phaser.GameObjects.Image | Phaser.GameObjects.Container) => scene.tweens.add({ targets: what, y: what.y - 5, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

  if (!trip) {
    bob(scene.add.image(x, y - 109, draw('title-van', 150, 100, 2.8, (g) => (g.translate(74, 54), paintVan(g, p, night)))));
    return { moves: true, roll: () => {}, front: { x: 172, up: 85 } };
  }
  const car = vehicleOf(trip) === 'car';
  if (nextRepair(trip)) {
    const K = car ? 4.1 : 5;
    scene.add.image(x, y, draw('title-parked', 170, 80, K, (g) => {
      g.translate(70, 70);
      if (car) paintCar(g, p, jobsDone(trip), trip.fitted);
      else (g.save(), g.translate(-4, -17), paintBike(g, p, jobsDone(trip)), g.restore());
      g.translate(car ? 72 : 36, -17);
      g.scale(car ? 1 : 1.1, car ? 1 : 1.1);
      paintHero(g, trip.look);
    })).setOrigin(70 / 170, 70 / 80);
    return { moves: false, roll: () => {}, front: null };
  }
  if (car) {
    const load = carload(scene, paint, trip, night, p, x, y, 0.56);
    return { moves: true, roll: load.roll, front: { x: load.x - x + 200, up: 95 } };
  }

  // By bike, with Moose in the basket once he has joined
  const BIKE = 4.6;
  const rider = scene.add.container(x, y);
  const spokes = draw('title-spokes', 19, 19, BIKE, (g) => line(g, p.rock2, 0.7, () => {
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; g.moveTo(9.5 - Math.cos(a) * 8, 9.5 - Math.sin(a) * 8); g.lineTo(9.5 + Math.cos(a) * 8, 9.5 + Math.sin(a) * 8); }
  }));
  const wheels = [-13, 13].map((at) => scene.add.image(at * BIKE, -10 * BIKE, spokes));
  rider.add(wheels);
  rider.add(scene.add.image(0, 0, draw('title-bike', 76, 84, BIKE, (g) => {
    g.translate(34, 62);
    g.save();
    g.translate(-4, -20);
    g.beginPath();
    g.rect(-40, -60, 80, 74.5); // your shadow stays off the wheels
    g.clip();
    paintHero(g, trip.look);
    g.restore();
    paintBike(g, p, jobsDone(trip));
    if (trip.moose >= WON_OVER) paintMooseInBasket(g, p);
  })).setOrigin(34 / 76, 79 / 84));
  bob(rider);
  return { moves: true, roll: (step) => { for (const s of wheels) s.rotation += step / (9.5 * BIKE); }, front: null };
}
