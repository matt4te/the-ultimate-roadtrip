// The campfire at camp: a ring of stones, cold by day and lit at night. Where it lies is withFire() in src/rules/camp.ts.
// It's only there to look at: walking into it does nothing, and nobody sits on its tile.
import type Phaser from 'phaser';
import { box, dot, line, oval, type Ctx, type Palette } from './art.ts';

type Make = (key: string, w: number, h: number, paint: (g: Ctx) => void) => void;

/** Around (0, 0), with its middle a little below that. By day there's only last night's ash and half a log. */
export function paintFirePit(g: Ctx, p: Palette, night: boolean) {
  oval(g, p.shade, 2, 12, 23, 11);
  const stones = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2 + 0.25;
    return { x: Math.cos(a) * 17.5, y: 9 + Math.sin(a) * 9, r: 4.6 + ((i * 7) % 4) * 0.5 };
  }).sort((a, b) => a.y - b.y);
  const stone = ({ x, y, r }: (typeof stones)[number]) => {
    oval(g, night ? '#8a5a62' : p.rock, x, y, r, r * 0.82);
    oval(g, night ? '#d99a6c' : p.rock2, x - 0.6, y - 1.3, r * 0.68, r * 0.45);
  };
  for (const s of stones.filter((s) => s.y < 9)) stone(s);
  oval(g, night ? '#3a1f33' : '#5b4a50', 0, 9, 14.5, 7);
  if (night) oval(g, '#e0654a', 0, 9, 10, 4.6);
  else {
    oval(g, '#8d7d7c', 1, 9.6, 10, 4.4);
    oval(g, '#b7a79f', 3, 10, 5, 2.1);
  }
  // Logs, leaning in. The cold ones are burnt through
  const wood = night ? '#5a3340' : '#3a2c33';
  line(g, wood, 5, () => { g.moveTo(-10, 12); g.lineTo(night ? 6 : 1, 4); });
  line(g, wood, 5, () => { g.moveTo(10, 12.5); g.lineTo(night ? -5 : 4, 6); });
  dot(g, night ? '#efb765' : '#a58a72', -10, 12, 1.9);
  dot(g, night ? '#efb765' : '#a58a72', 10, 12.5, 1.9);
  if (!night) box(g, '#e8dccb', -3, 7.4, 5, 1.4, 0.7); // ash on top
  for (const s of stones.filter((s) => s.y >= 9)) stone(s);
}

/** One layer of flame, standing on (0, 0): three tongues, the middle one tallest. */
function paintFlame(g: Ctx, c: string, k: number) {
  g.scale(k, k);
  g.beginPath();
  g.moveTo(-11, -2);
  g.bezierCurveTo(-15, -11, -9, -15, -9.5, -23);
  g.bezierCurveTo(-5, -20, -4, -17, -4, -14);
  g.bezierCurveTo(-4, -23, 2, -27, 1, -37);
  g.bezierCurveTo(8, -30, 7, -21, 6.5, -16);
  g.bezierCurveTo(8, -17, 9.5, -20, 9.5, -23);
  g.bezierCurveTo(14, -16, 14, -9, 11, -2);
  g.quadraticCurveTo(0, 5, -11, -2);
  g.fillStyle = c;
  g.fill();
}

/** Lights it, at the middle of its tile: flames, now and then an ember, and a warm glow over the dark. */
export function lightFire(scene: Phaser.Scene, make: Make, tile: number, { x, y }: { x: number; y: number }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  make('fire-glow', 260, 260, (g) => {
    const c = g.createRadialGradient(130, 130, 6, 130, 130, 130);
    c.addColorStop(0, 'rgba(255,176,92,.62)');
    c.addColorStop(0.3, 'rgba(240,132,78,.34)');
    c.addColorStop(0.65, 'rgba(200,90,80,.12)');
    c.addColorStop(1, 'rgba(200,90,80,0)');
    g.fillStyle = c;
    g.fillRect(0, 0, 260, 260);
  });
  const glow = scene.add.image(x, y + tile * 0.1, 'fire-glow').setDepth(100.4).setBlendMode('ADD').setAlpha(0); // over the dark, and under a view
  const size = glow.scale;
  scene.tweens.add({ targets: glow, alpha: 0.85, duration: 500, onComplete: () => {
    if (!still) scene.tweens.add({ targets: glow, alpha: 0.68, scale: size * 0.96, duration: 640, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  } });

  const foot = y + tile * 0.24;
  for (const [i, [c, k, ms]] of ([['#e0654a', 0.92, 430], ['#efb765', 0.64, 310], ['#fff0c4', 0.36, 230]] as const).entries()) {
    make(`flame${i}`, 40, 50, (g) => {
      g.translate(20, 42);
      paintFlame(g, c, k);
    });
    const o = scene.add.image(x, foot, `flame${i}`).setOrigin(0.5, 42 / 50).setDepth(101 + i * 0.01);
    if (i === 1) o.setFlipX(true);
    const [sx, sy] = [o.scaleX, o.scaleY];
    o.setScale(0);
    scene.tweens.add({ targets: o, scaleX: sx, scaleY: sy, duration: 420, ease: 'Back.easeOut', onComplete: () => {
      if (still) return;
      scene.tweens.add({ targets: o, scaleY: sy * 1.13, scaleX: sx * 0.93, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      scene.tweens.add({ targets: o, angle: { from: -2.5, to: 2.5 }, duration: ms * 2.3, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } });
  }
  if (!still) for (const i of [0, 1, 2]) {
    const e = scene.add.circle(x, foot, tile * 0.028, i % 2 ? 0xffcf73 : 0xe0654a).setDepth(101.1).setAlpha(0);
    const from = x + (i - 1) * tile * 0.13;
    scene.tweens.add({ targets: e, x: { from, to: from + (i - 0.6) * tile * 0.2 }, y: { from: foot - tile * 0.45, to: foot - tile * 1.15 }, alpha: { from: 0.95, to: 0 }, duration: 1500 + i * 250, delay: 900 + i * 800, repeat: -1, repeatDelay: 1300 + i * 500, ease: 'Sine.out' });
  }
  return true;
}
