// Plays a scene between Moose and Cumin on the camp's board, a tap for each line. The words are in src/talks/together.ts, and when there's one in src/rules/together.ts.
import type Phaser from 'phaser';
import { dot, line, oval, type Ctx } from './art.ts';
import { play as sound } from './sound.ts';
import type { Beat } from './talks/together.ts';

type Pic = Phaser.GameObjects.Image;
const NAMES = { moose: 'Moose', cumin: 'Cumin' };

/** `looks`: Cumin's textures, for sitting, running and with his eyes shut. `done` only comes at the end, so closing the game halfway means seeing it again. */
export function playTogether({ scene, tile, beats, moose, cumin, ball, looks, say, done }: {
  scene: Phaser.Scene;
  tile: number;
  beats: readonly Beat[];
  moose: Pic;
  cumin: Pic;
  ball: Pic;
  looks: { sit: string; run: string; shut: string };
  say: (text: string) => void;
  done: () => void;
}) {
  const home = { moose: { x: moose.x, y: moose.y }, cumin: { x: cumin.x, y: cumin.y, depth: cumin.depth } };
  const side = Math.sign(home.moose.x - home.cumin.x) || -1;
  // From paws to paws, so you can see it roll even when they sit side by side
  const spots = { give: { x: home.moose.x - side * tile * 0.12, y: home.moose.y + tile * 0.44 }, back: { x: home.cumin.x + side * tile * 0.12, y: home.cumin.y + tile * 0.44 } };
  let i = -1;
  let since = 0;

  /** Everyone back where they sit, whatever they were doing. */
  const rest = () => {
    scene.tweens.killTweensOf([moose, cumin]);
    moose.setPosition(home.moose.x, home.moose.y);
    cumin.setTexture(looks.sit).setFlipX(false).setPosition(home.cumin.x, home.cumin.y).setDepth(home.cumin.depth);
  };
  const hop = (o: Pic, high: number, repeat: number) => scene.tweens.add({ targets: o, y: o.y - tile * high, duration: 130, yoyo: true, repeat, ease: 'Quad.easeOut' });
  /** Two laps around Moose, coming in close on the way. */
  const run = () => {
    const [dx, dy] = [home.cumin.x - home.moose.x, home.cumin.y - home.moose.y];
    const [far, from] = [Math.hypot(dx, dy), Math.atan2(dy, dx)];
    const near = Math.min(far, tile * 1.1);
    cumin.setTexture(looks.run).setDepth(99);
    scene.tweens.addCounter({
      from: 0, to: 1, duration: 1700, ease: 'Sine.easeInOut',
      onUpdate: (tw) => {
        if (cumin.texture.key !== looks.run) return void tw.stop(); // you've tapped on
        const u = tw.getValue() ?? 1;
        const [a, r] = [from + u * Math.PI * 4, far + (near - far) * Math.min(1, Math.sin(u * Math.PI) * 1.6)];
        const x = home.moose.x + Math.cos(a) * r;
        if (Math.abs(x - cumin.x) > 0.5) cumin.setFlipX(x < cumin.x);
        cumin.setPosition(x, home.moose.y + Math.sin(a) * r * (0.6 + 0.4 * Math.abs(far - r) / Math.max(1, far)));
      },
      onComplete: () => cumin.texture.key === looks.run && rest(),
    });
  };

  const next = () => {
    if (scene.time.now - since < 250) return; // the second half of a double tap
    since = scene.time.now;
    rest();
    const beat = beats[++i];
    if (!beat) return done();
    say(`${beat.who ? `${NAMES[beat.who]}: ` : ''}${beat.line}`);
    const { does } = beat;
    if (does === 'shut') cumin.setTexture(looks.shut);
    if (does === 'give' || does === 'back') scene.tweens.add({ targets: ball, ...spots[does], angle: ball.angle + (does === 'give' ? side : -side) * 540, duration: 650, ease: 'Quad.easeOut' });
    if (does === 'hop' || does === 'run') sound('woof', { vol: 0.6, gap: 0.9 });
    if (does === 'run') run();
    else if (beat.who) hop(beat.who === 'moose' ? moose : cumin, does === 'hop' ? 0.34 : 0.07, does === 'hop' ? 3 : 0);
  };
  scene.tweens.killTweensOf(ball);
  scene.tweens.add({ targets: ball, ...spots.back, duration: 150 });
  since = -1000;
  next();
  return { tap: next };
}

/** A small red and cream ball, around (0, 0), 16 across. */
export function paintBall(g: Ctx) {
  dot(g, '#fff3d2', 0, 0, 8);
  g.save();
  g.beginPath();
  g.arc(0, 0, 8, 0, Math.PI * 2);
  g.clip();
  oval(g, '#d9573f', -7, 0, 6, 9);
  oval(g, '#4b8a86', 7.5, 0, 5.5, 9);
  g.restore();
  line(g, 'rgba(58,40,56,.55)', 1.4, () => g.arc(0, 0, 8, 0, Math.PI * 2));
  oval(g, 'rgba(255,255,255,.7)', -2, -4, 2.4, 1.5, -0.5);
}
