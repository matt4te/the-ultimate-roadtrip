// What the sky does on the way to Burns once the hitchhiker has explained himself (`basin` in routes.ts): it melts, his numbers float up, and there may be a bus.
// All of it goes by how far you've driven, like everything on the road, so it waits when you stop.
import { sheet, type Palette } from '../art.ts';
import { DYE, paintBus, paintSwirl } from '../hitchhiker-art.ts';
import type { Kit } from './routes.ts';

const SAID = ['6', '7', 'minus', '2', '3', 'bussssss'];
const RISE = 75; // the meters a number takes to float up
const ramp = (from: number, to: number, v: number) => Math.max(0, Math.min(1, (v - from) / (to - from)));

/** From `from` to `to`, in meters. Add it after the sky and before the hills. Returns what moves it along. */
export function melt({ scene, paint, R, horizon, top }: Kit, p: Palette, from: number, to: number) {
  const w = scene.scale.width;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = Math.hypot(w * 0.68, horizon) * 1.12;
  const swirl = scene.add.image(0, horizon, paint('drive-swirl', sheet(r * 2, r * 2, 0.5, (g) => {
    g.translate(r, r);
    paintSwirl(g, r);
  }))).setScale(2);
  // The very top stays as it was, so you can still read where you're going
  const cap = scene.add.image(0, 0, paint('drive-cap', sheet(8, top, 1, (g) => {
    const c = g.createLinearGradient(0, top * 0.28, 0, top * 0.62);
    c.addColorStop(0, p.sky[0]);
    c.addColorStop(1, `${p.sky[0]}00`);
    g.fillStyle = c;
    g.fillRect(0, 0, 8, top);
  }))).setOrigin(0).setDisplaySize(w, top);
  const deep = horizon - top;
  const size = Math.min((deep * 0.62) / 60, (R * 0.5) / 120);
  const bus = scene.add.image(0, 0, paint('drive-bus', sheet(130, 60, 3.4, (g) => {
    g.translate(65, 55);
    paintBus(g);
  }))).setScale(size / 3.4);
  const numbers = Array.from({ length: Math.floor((to - from - 30) / 24) }, (_, i) => {
    const word = SAID[i % SAID.length];
    const o = scene.add.text(0, 0, word, { fontFamily: 'Jost, Futura, sans-serif', fontStyle: '800', fontSize: `${Math.round(R * (word.length > 2 ? 0.15 : 0.24))}px`, color: DYE[i % DYE.length], stroke: '#2f2635', strokeThickness: R * 0.022 }).setOrigin(0.5);
    return { o, at: from + 24 + i * 24, way: ((i * 37) % 11) / 5 - 1 };
  });
  return (at: number, aside: number) => {
    const on = ramp(from, from + 40, at) * (1 - ramp(to, to + 30, at));
    for (const o of [swirl, cap, bus]) o.setVisible(on > 0);
    swirl.setAlpha(0.92 * on).setPosition(w / 2 + aside, horizon).setAngle(still ? 0 : (at - from) * 0.14);
    cap.setAlpha(on);
    const along = ramp(from + 50, to - 10, at);
    bus.setAlpha(0.9 * on).setPosition(still ? w * 0.26 : w * (along * 1.5 - 0.25), top + deep * 0.5 + (still ? 0 : Math.sin(at / 11) * deep * 0.08)).setAngle(still ? 0 : Math.sin(at / 15) * 5);
    for (const { o, at: starts, way } of numbers) {
      const k = (at - starts) / RISE;
      o.setVisible(k > 0 && k < 1);
      if (!o.visible) continue;
      const up = still ? 0.6 : k;
      o.setAlpha(Math.min(1, k * 5, (1 - k) * 4) * (1 - ramp(to, to + 15, at))).setPosition(w / 2 + aside + way * w * (0.1 + up * 0.3), horizon - deep * (0.1 + up * 0.8)).setAngle(still ? 0 : way * 14 * k).setScale(0.7 + up * 0.5);
    }
  };
}
