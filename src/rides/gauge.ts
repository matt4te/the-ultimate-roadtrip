// The fuel gauge that hangs in the sky on the way to Bend, where everyone can see it and nobody wants to say so.
import type Phaser from 'phaser';
import { box, dot, line, poly, sheet, type Palette } from '../art.ts';

const [FULL, EMPTY] = [28, -62]; // where the needle starts, and ends, in degrees from straight up
/** Where it points, `along` from 0, setting off, to 1. */
export const needleAt = (along: number) => FULL + (EMPTY - FULL) * along;

/** `R` is a little more than half of its width, and (x, y) its middle. `light` comes on when there's next to nothing left. */
export function gauge(scene: Phaser.Scene, paint: (key: string, c: HTMLCanvasElement) => string, p: Palette, x: number, y: number, R: number, depth = 0) {
  const dial = scene.add.image(x, y, paint('gauge', sheet(240, 240, R / 100, (g) => {
    g.translate(120, 120);
    dot(g, 'rgba(47,38,53,.3)', 4, 7, 108);
    dot(g, p.ink, 0, 0, 108);
    dot(g, '#fbf0d2', 0, 0, 96);
    const arc = (c: string, a: number, b: number) => line(g, c, 11, () => g.arc(0, 26, 82, ((a - 90) * Math.PI) / 180, ((b - 90) * Math.PI) / 180));
    arc('#3f8a86', -44, 62);
    arc('#d9573f', -62, -46);
    g.font = '800 38px Jost, Futura, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#d9573f';
    g.fillText('E', -48, 34);
    g.fillStyle = p.ink;
    g.fillText('F', 48, 34);
    // A pump, in case anybody wasn't sure what this is about
    box(g, p.ink, -11, 50, 17, 26, 2.5);
    box(g, '#fbf0d2', -7.5, 54, 10, 8, 1);
    line(g, p.ink, 3, () => { g.moveTo(6, 64); g.lineTo(12, 64); g.lineTo(12, 55); g.lineTo(8, 51); });
  })));
  const needle = scene.add.image(x, y + R * 0.26, paint('needle', sheet(24, 100, R / 100, (g) => {
    poly(g, '#d9573f', 8, 82, 11, 6, 13, 6, 16, 82);
    dot(g, '#2f2635', 12, 82, 11);
  }))).setOrigin(0.5, 82 / 100).setAngle(FULL);
  const light = scene.add.circle(x - R * 0.02, y + R * 0.62, R * 0.3, 0xff7a3c).setAlpha(0);
  for (const o of [dial, needle, light]) o.setDepth(depth);
  return { needle, light };
}
