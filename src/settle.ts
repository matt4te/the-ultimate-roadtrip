// Finding where to camp, the first time you're in a town: you walk in, find the car if there's one here, and set up. Or you drive in, and look at the view.
// It plays on the camp's own board, so a new town only needs its lines (`settle` in its file in src/towns/).
import type Phaser from 'phaser';
import { line, oval, poly, sheet, type Palette } from './art.ts';
import { besideThing, pathTo, thingAt, DIRS, STEP, type Camp, type Spot, type Thing } from './rules/camp.ts';
import type { TownLook } from './towns/index.ts';

const STEP_MS = 190;
type Pic = Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
export type Settling = { tap: () => void; skip: () => void };

export function settle({ scene, place, tile, p, things, hero, dark, words, companion, keepOff, carries, middle, say, setUp, done }: {
  scene: Phaser.Scene;
  place: Camp;
  tile: number;
  p: Palette;
  things: Map<Thing | 'moose', Pic[]>;
  hero: Phaser.GameObjects.Image;
  dark: Phaser.GameObjects.Image | null;
  words: TownLook['camp']['settle'];
  /** The texture of whoever walks in behind you. */
  companion: string | null;
  /** Where they'll sit, so you don't end up there. */
  keepOff: Spot | null;
  /** You walk in with the bike on your back. */
  carries: boolean;
  middle: (s: Spot) => { x: number; y: number };
  say: (text: string) => void;
  /** Everything's up: time to light the fire. */
  setUp: () => void;
  done: (at: Spot) => void;
}): Settling {
  let over = false;
  let wake = () => {}; // what a tap does now
  const tapped = () => new Promise<void>((ok) => (wake = ok));
  const move = (targets: object, more: object) => new Promise<void>((ok) => scene.tweens.add({ targets, ...more, onComplete: () => ok() }));
  const all = (name: Thing | 'moose') => things.get(name) ?? [];

  // Everything you bring or set up isn't there yet
  const brought = ['tent', 'radio', 'bike', 'moose', 'fire'] as const;
  for (const t of brought) for (const o of all(t)) o.setVisible(false);

  // In from the road
  const sign = place.cells.indexOf('sign');
  const foot = { x: sign % place.w, y: Math.floor(sign / place.w) };
  const enter = DIRS.map((d) => ({ x: foot.x + STEP[d].x, y: foot.y + STEP[d].y })).find((s) => !thingAt(place, s)) ?? place.start;
  let at = enter;
  const put = (o: Phaser.GameObjects.Image, s: Spot, up: number) => o.setPosition(middle(s).x, middle(s).y).setDepth(s.y + up);
  put(hero, at, 0.5);
  dark?.setPosition(hero.x, hero.y);
  const pal = companion ? put(scene.add.image(0, 0, companion).setOrigin(0.5, 50 / 80), at, 0.4).setVisible(false) : null;

  // Until it's fixed you carry it, as in the intro. It goes where you go
  const [bike] = all('bike') as Phaser.GameObjects.Image[];
  const load = bike && carries ? scene.add.image(0, 0, bike.texture.key, bike.frame.name).setOrigin(bike.originX, bike.originY).setScale(bike.scaleX * 0.85, bike.scaleY * 0.85).setAngle(-14) : null;
  const shoulder = () => load?.setPosition(hero.x, hero.y - tile * 0.42).setDepth(hero.depth - 0.05);
  shoulder();

  const walk = async (to: Spot) => {
    for (const s of pathTo(place, at, to) ?? []) {
      if (over) return;
      const from = at;
      at = s;
      if (s.x !== from.x) hero.setFlipX(s.x < from.x);
      hero.setDepth(Math.max(from.y, s.y) + 0.5);
      const m = middle(s);
      if (pal) {
        // One step behind
        const b = middle(from);
        if (pal.visible) scene.tweens.add({ targets: pal, x: b.x, y: b.y, duration: STEP_MS });
        pal.setVisible(true).setDepth(from.y + 0.4);
      }
      if (dark) scene.tweens.add({ targets: dark, x: m.x, y: m.y, duration: STEP_MS });
      scene.tweens.add({ targets: hero, scaleY: 1.07, duration: STEP_MS / 2, yoyo: true });
      await move(hero, { x: m.x, y: m.y, duration: STEP_MS, onUpdate: shoulder });
    }
  };
  /** The nearest free tile beside a thing. */
  const nextTo = (t: Thing) => besideThing(place, t).filter((s) => !(keepOff && s.x === keepOff.x && s.y === keepOff.y))
    .map((s) => ({ s, way: pathTo(place, at, s)?.length ?? Infinity })).sort((a, b) => a.way - b.way)[0]?.s ?? at;

  const [car] = all('car') as Phaser.GameObjects.Image[];
  const driving = !!car && !words.hidden; // it's how you got here
  const camera = scene.cameras.main;
  let tarp: Phaser.GameObjects.Image | null = null;
  if (driving) {
    hero.setVisible(false);
    at = nextTo('car');
    put(hero, at, 0.5);
    pal?.setPosition(hero.x, hero.y);
  } else if (car) {
    if (scene.textures.exists('tarp')) scene.textures.remove('tarp');
    scene.textures.addCanvas('tarp', sheet(140, 90, tile / 50, (g) => {
      g.translate(68, 68);
      oval(g, p.shade, 0, 0, 56, 6);
      poly(g, p.teal, -56, 0, -52, -30, -38, -60, 8, -61, 30, -39, 50, -33, 56, 0, 42, -4, 28, 1, 12, -4, -4, 1, -20, -4, -38, 1);
      poly(g, 'rgba(255,255,255,.14)', -38, -60, 8, -61, 30, -39, -46, -39);
      line(g, 'rgba(35,22,40,.3)', 2, () => { g.moveTo(-40, -56); g.lineTo(-34, -6); g.moveTo(6, -58); g.lineTo(2, -8); g.moveTo(30, -37); g.lineTo(33, -6); });
      line(g, p.gold, 2.4, () => { g.moveTo(-54, -14); g.quadraticCurveTo(0, -20, 55, -14); });
    }));
    tarp = scene.add.image(car.x, car.y, 'tarp').setOrigin(68 / 140, 50 / 90).setDepth(car.depth + 0.05);
    car.setVisible(false);
  }

  /** The free tile nearest to the middle of the top, where the view is. */
  const edge = () => place.cells.map((_, i) => ({ x: i % place.w, y: Math.floor(i / place.w) }))
    .filter((s) => !thingAt(place, s) && pathTo(place, at, s)).sort((a, b) => a.y * 3 + Math.abs(a.x - 4) - (b.y * 3 + Math.abs(b.x - 4)))[0] ?? at;
  const bark = () => {
    const [x, y] = [scene.scale.width * (0.38 + Math.random() * 0.36), middle({ x: 0, y: 0 }).y - tile * (0.1 + Math.random() * 1.1)];
    const word = scene.add.text(x, y, ['ARK!', 'ORK!', 'ARK ARK!'][Math.floor(Math.random() * 3)], { fontFamily: 'Jost, sans-serif', fontStyle: '800', fontSize: `${Math.round(tile * 0.24)}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: tile * 0.06 })
      .setOrigin(0.5).setDepth(103).setAngle(Math.random() * 24 - 12).setResolution(2);
    scene.tweens.add({ targets: word, y: y - tile * 0.35, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Quad.easeIn', onComplete: () => word.destroy() });
  };

  /** Up out of nothing, one after the other. */
  const pop = (o: Pic, wait: number) => {
    const [sx, sy] = [o.scaleX, o.scaleY];
    o.setVisible(true).setScale(0);
    scene.tweens.add({ targets: o, scaleX: sx, scaleY: sy, duration: 320, delay: wait, ease: 'Back.easeOut' });
  };

  const play = async () => {
    say(words.enter);
    let tap = tapped();
    if (driving) {
      const [x, y] = [car.x, car.y];
      const depth = car.depth;
      car.setDepth(99).setX(-tile * 2);
      dark?.setPosition(car.x, y);
      if (dark) scene.tweens.add({ targets: dark, x, duration: 1500, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: car, y: y - tile * 0.07, duration: 110, yoyo: true, repeat: 6 });
      await move(car, { x, duration: 1500, ease: 'Quad.easeOut' });
      if (over) return;
      car.setPosition(x, y).setDepth(depth);
      hero.setVisible(true).setFlipX(car.x < hero.x);
      dark?.setPosition(hero.x, hero.y);
    } else await walk(place.start);
    await tap;
    if (over) return;
    if (driving && words.look && words.seen) {
      say(words.look);
      tap = tapped();
      await walk(edge());
      await tap;
      if (over) return;
      say(words.seen);
      // A closer look, and they're all shouting
      camera.pan(scene.scale.width * 0.56, middle({ x: 0, y: 0 }).y - tile * 0.2, 900, 'Sine.easeInOut');
      camera.zoomTo(1.75, 900, 'Sine.easeInOut');
      const barks = scene.time.addEvent({ delay: 260, loop: true, callback: bark });
      await tapped();
      barks.remove();
      if (over) return;
      camera.pan(scene.scale.width / 2, scene.scale.height / 2, 500, 'Sine.easeInOut', true); // even if you tapped before it got there
      camera.zoomTo(1, 500, 'Sine.easeInOut', true);
    }
    if (tarp && car) {
      say(words.hidden ?? '');
      tap = tapped();
      await walk(nextTo('car'));
      if (over) return;
      hero.setFlipX(car.x < hero.x);
      scene.tweens.add({ targets: tarp, angle: 2, duration: 90, yoyo: true, repeat: 5 });
      await tap;
      if (over) return;
      car.setVisible(true);
      scene.tweens.add({ targets: tarp, x: tarp.x + tile * 2.2, y: tarp.y - tile * 3, angle: 50, alpha: 0, duration: 650, ease: 'Quad.easeOut' });
      scene.tweens.add({ targets: car, y: car.y - tile * 0.12, duration: 140, yoyo: true, delay: 200 });
      say(words.found ?? '');
      await tapped();
      if (over) return;
    }
    say(words.camp);
    tap = tapped();
    await walk(nextTo('tent'));
    if (over) return;
    hero.setFlipX(all('tent')[0].x < hero.x);
    load?.destroy();
    brought.forEach((t, i) => all(t).forEach((o) => pop(o, i * 260)));
    if (pal) scene.tweens.add({ targets: pal, alpha: 0, duration: 200, delay: 780 });
    scene.time.delayedCall(brought.length * 260 + 100, () => over || setUp());
    await tap;
    if (!over) skip();
  };
  const skip = () => {
    if (over) return;
    over = true;
    done(at);
  };
  void play();
  return { tap: () => wake(), skip };
}
