// Plays one of Wren's scenes with Cumin and Moose on the camp's board, a tap for each line. The words are in src/talks/errands.ts, and when there's one in src/rules/errands.ts.
import type Phaser from 'phaser';
import { box, line, oval, type Ctx } from './art.ts';
import { play as sound } from './sound.ts';
import type { Errand } from './talks/errands.ts';

type Pic = Phaser.GameObjects.Image;
type At = { x: number; y: number };
const NAMES = { moose: 'Moose', cumin: 'Cumin', wren: 'Wren' };

/** `moose`, `wren`: pictures only for this, which can walk. `wrench`: where he sits down. `front`, `back`: by Wren, for whoever brings her something. `off`: out of sight. `feet`: where a stick and a shoe end up.
 *  `done` comes after the last line, and `home` once everybody is back in place. */
export function playErrand({ scene, tile, beats, moose, cumin, wren, stick, shoe, wrench, front, back, off, feet, looks, say, done, home }: {
  scene: Phaser.Scene;
  tile: number;
  beats: readonly Errand[];
  moose: Pic;
  cumin: Pic;
  wren: Pic;
  stick: Pic;
  shoe: Pic;
  wrench: At;
  front: At;
  back: At;
  off: At;
  feet: { stick: At; shoe: At };
  looks: { sit: string; run: string };
  say: (text: string) => void;
  done: () => void;
  home: () => void;
}) {
  const from = { moose: { x: moose.x, y: moose.y }, cumin: { x: cumin.x, y: cumin.y, depth: cumin.depth } };
  let i = -1;
  let since = -1000;
  let over = false;
  let end: (() => void) | null = null; // puts whatever is moving where it's going
  let moving: Phaser.Tweens.Tween[] = [];

  /** Jumps to the end of whatever is still going on. */
  const settle = () => {
    for (const tw of moving) tw.stop();
    moving = [];
    const last = end;
    end = null;
    last?.();
  };
  /** Along these points, at an even pace, with a bit of a bounce. `step` gets where he is, and how far along, from 0 to 1. */
  const go = (o: Pic, points: At[], speed: number, step: (at: At, u: number, right: boolean) => void, arrive: () => void) => {
    const all = [{ x: o.x, y: o.y }, ...points];
    const long = all.slice(1).map((p, n) => Math.max(1, Math.hypot(p.x - all[n].x, p.y - all[n].y)));
    const total = long.reduce((a, b) => a + b, 0);
    end = arrive;
    moving.push(scene.tweens.addCounter({
      from: 0, to: 1, duration: Math.min(1900, Math.max(300, (total / tile) * speed)),
      onUpdate: (tw) => {
        let left = (tw.getValue() ?? 1) * total;
        let n = 0;
        while (n < long.length - 1 && left > long[n]) left -= long[n++];
        const [a, b, f] = [all[n], all[n + 1], Math.min(1, left / long[n])];
        const at = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
        o.setPosition(at.x, at.y - Math.abs(Math.sin((tw.getValue() ?? 1) * total / tile * 4)) * tile * 0.07);
        step(at, tw.getValue() ?? 1, b.x > a.x);
      },
      onComplete: settle,
    }));
  };
  const hop = (o: Pic, high: number, repeat: number) => {
    const { y } = o;
    end = () => o.setY(y);
    moving.push(scene.tweens.add({ targets: o, y: y - tile * high, duration: 130, yoyo: true, repeat, ease: 'Quad.easeOut' }));
  };
  const runs = (points: At[], carry: { o: Pic; after: number; lift: number; drop: At } | null, arrive: () => void) => {
    sound('woof', { vol: 0.6, gap: 0.9 });
    cumin.setTexture(looks.run).setDepth(99.7);
    go(cumin, points, 130, (at, u, right) => {
      cumin.setFlipX(!right);
      if (carry && u >= carry.after) carry.o.setVisible(true).setDepth(99.8).setPosition(at.x + (right ? 1 : -1) * tile * 0.45, at.y - tile * carry.lift);
    }, () => {
      const at = points.at(-1)!;
      cumin.setTexture(looks.sit).setFlipX(false).setPosition(at.x, at.y);
      carry?.o.setVisible(true).setPosition(carry.drop.x, carry.drop.y);
      if (carry && carry.o !== moose) sound('clank', { vol: 0.3 });
      arrive();
    });
  };

  const next = () => {
    if (scene.time.now - since < 250) return; // the second half of a double tap
    since = scene.time.now;
    settle();
    if (over) return;
    const beat = beats[++i];
    if (!beat) {
      over = true;
      done();
      // Back where they sit
      const [m, c] = [{ ...from.moose }, { ...from.cumin }];
      const away = (o: Pic, to: At) => Math.hypot(o.x - to.x, o.y - to.y) > 2;
      const last = () => {
        moose.setPosition(m.x, m.y);
        cumin.setTexture(looks.sit).setFlipX(false).setPosition(c.x, c.y).setDepth(c.depth);
        home();
      };
      if (!away(moose, m) && !away(cumin, c)) return last();
      const [m0, c0] = [{ x: moose.x, y: moose.y }, { x: cumin.x, y: cumin.y }];
      if (away(cumin, c)) cumin.setTexture(looks.run).setFlipX(c.x < cumin.x);
      end = last;
      moving.push(scene.tweens.addCounter({
        from: 0, to: 1, duration: 800, ease: 'Sine.easeInOut',
        onUpdate: (tw) => {
          const u = tw.getValue() ?? 1;
          moose.setPosition(m0.x + (m.x - m0.x) * u, m0.y + (m.y - m0.y) * u);
          cumin.setPosition(c0.x + (c.x - c0.x) * u, c0.y + (c.y - c0.y) * u);
        },
        onComplete: settle,
      }));
      return;
    }
    say(`${beat.who ? `${NAMES[beat.who]}: ` : ''}${beat.line}`);
    const { does, who } = beat;
    if (does === 'stick' || does === 'shoe') {
      const o = does === 'stick' ? stick : shoe;
      const there = Math.hypot(off.x - cumin.x, off.y - cumin.y);
      runs([off, front], { o, after: there / (there + Math.hypot(off.x - front.x, off.y - front.y)), lift: 0.05, drop: feet[does] }, () => {});
    } else if (does === 'moose') {
      const there = Math.hypot(from.moose.x - cumin.x, from.moose.y - cumin.y);
      runs([from.moose, back], { o: moose, after: there / (there + Math.hypot(from.moose.x - back.x, from.moose.y - back.y)), lift: 0.3, drop: front }, () => {});
    } else if (does === 'sit') {
      moose.setDepth(99.6);
      go(moose, [wrench], 260, () => {}, () => moose.setPosition(wrench.x, wrench.y));
    } else if (does === 'around') {
      // To his other side and back, and a few things get done on the way
      const { x, y, depth } = wren;
      const side = Math.sign(wrench.x - x) || 1;
      const beyond = { x: wrench.x + side * tile * 0.75, y };
      wren.setDepth(99.5);
      for (let n = 0; n < 4; n++) moving.push(scene.tweens.addCounter({ from: 0, to: 1, duration: 10, delay: 250 + n * 420, onStart: () => sound('clank', { vol: 0.3 + (n % 2) * 0.15 }) }));
      go(wren, [beyond, { x, y }, beyond, { x, y }], 480, () => {}, () => wren.setPosition(x, y).setDepth(depth));
    } else if (does === 'hop') {
      sound('woof', { vol: 0.6, gap: 0.9 });
      hop(cumin, 0.34, 3);
    } else if (who) hop({ moose, cumin, wren }[who], 0.07, 0);
  };
  next();
  return { tap: next };
}

// ---- What lies around, each about 30 wide around (0, 0) ----
/** His second-best one. */
export function paintStick(g: Ctx) {
  line(g, '#6b4630', 4, () => { g.moveTo(-14, 3); g.quadraticCurveTo(0, -3, 14, 1); });
  line(g, '#6b4630', 2.6, () => { g.moveTo(3, -1); g.lineTo(9, -7); });
}
/** Not one of Wren's. */
export function paintShoe(g: Ctx) {
  box(g, '#f8ead0', -11, 3, 23, 4, 2);
  box(g, '#d9573f', -11, -6, 11, 10, 2.5);
  oval(g, '#d9573f', 4, 0.5, 8, 4.5);
  for (const x of [-1, 2.5]) line(g, '#f8ead0', 1.3, () => { g.moveTo(x, -3.5); g.lineTo(x + 2, -0.5); });
}
