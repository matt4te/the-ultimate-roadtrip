// The road out of Burns from up close: an ice cream billboard, its shade, and all of you in the car with the fan on. The scene is src/scenes/Shade.ts, and who lies where is in src/rules/billboard.ts. The billboard itself is in burns-street-art.ts.
import { box, dot, line, mooseHead, oval, paintHero, poly, type Ctx, type Palette } from '../art.ts';
import { cuminHead } from '../cumin-art.ts';
import { helmetOn } from '../rules/bike.ts';
import { ROAD } from '../rules/billboard.ts';
import { dice } from '../rules/dice.ts';
import type { Look } from '../rules/look.ts';
import type { Trip } from '../rules/trip.ts';
import { paintSuv } from '../suv-art.ts';
import { paintWren } from '../wren-art.ts';
import { sage } from './bend-art.ts';
import { paintFlatHills } from './burns-street-art.ts';
import { paintRim, streetPalette } from './burns-art.ts';

/** The colors as the sun comes up. */
const DAY = streetPalette(false);
const DAWN: Palette = {
  ...DAY, sky: ['#6f7fae', '#a890b0', '#dfa2a0', '#f5bf8f', '#fbdb9c'], far: '#a67f92', mid: '#a58a78', near: '#86806a',
  floor: '#e6b98a', floor2: '#deb080', road: '#6d5c6c', shade: 'rgba(70,45,80,.34)',
};

/** Straight on, as far as you can see, and nothing on either side of it. Without a sun in the sky: that one moves. */
export function paintFlatRoad(g: Ctx, w: number, h: number, horizon: number, foot: number, night: boolean, dawn = false) {
  const p = dawn ? DAWN : streetPalette(night);
  if (dawn) {
    p.sky.forEach((c, i) => box(g, c, 0, (horizon * 0.94 * i) / 5, w, h));
    // Coming up, on the left
    for (const r of [0.34, 0.24, 0.16]) dot(g, 'rgba(255,226,150,.3)', w * 0.03, horizon - 0.05 * w, r * w);
    dot(g, '#ffe08a', w * 0.03, horizon - 0.05 * w, w * 0.1);
    paintRim(g, p, w, horizon, w / 420);
  } else paintFlatHills(g, w, h, horizon, { ...p, orb: 'rgba(0,0,0,0)', halo: 'rgba(0,0,0,0)' }, night);
  const y = (d: number) => horizon + (foot - horizon) * d;
  const end = (h - horizon) / (foot - horizon);
  for (let i = 0; i < 6; i++) box(g, i % 2 ? p.floor2 : p.floor, 0, horizon + ((h - horizon) * i) / 6, w, (h - horizon) / 6 + 1);
  const across = (d: number, s: number) => (ROAD.mid + s * ROAD.half(d)) * w;
  poly(g, p.road, across(0, -1), horizon, across(0, 1), horizon, across(end, 1), h, across(end, -1), h);
  for (let d = 0.04; d < end; d = d * 1.34 + 0.03) {
    const [long, wide] = [0.02 + d * 0.13, (0.004 + d * 0.01) * w];
    box(g, p.line, ROAD.mid * w - wide / 2, y(d), wide, long * (foot - horizon), 2);
  }
  const u = w / 400;
  const d = dice(21, 'the road out of Burns');
  for (let i = 0; i < 110; i++) {
    const [x, part] = [d.next(), d.next() * end];
    if (Math.abs(x - ROAD.mid) < ROAD.half(part) + 0.03) continue;
    const tall = (2 + part * 8) * u;
    line(g, i % 3 ? (night && !dawn ? '#8a86a4' : '#b98f4c') : p.leaf2, (0.8 + part) * u, () => { g.moveTo(x * w - tall * 0.5, y(part) - tall); g.lineTo(x * w, y(part)); g.lineTo(x * w + tall * 0.5, y(part) - tall * 1.1); });
  }
  for (const [x, part, s] of [[0.03, 0.06, 0.5], [0.8, 0.05, 0.45], [0.95, 0.14, 0.7], [0.93, 0.5, 1.2], [0.02, 0.78, 1.5]]) sage(g, p, x * w, y(part), s * u * 1.5);
}

/** Inside the SUV, for its `inside`: Cumin in the back with his ears in the wind, you, Wren, and Moose, who has the fan. `doze`: Cumin is asleep. */
export function paintCool(g: Ctx, look: Look, helmet: boolean, doze = false) {
  const at = (x: number, y: number, size: number, paint: () => void) => {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    paint();
    g.restore();
  };
  at(-37, -44.5, 0.64, () => cuminHead(g, doze ? 'asleep' : 'happy', helmet));
  at(-13, -36.5, 0.74, () => paintHero(g, look));
  at(3.5, -36, 0.64, () => paintWren(g, false));
  at(12.5, -42.5, 0.52, () => mooseHead(g, true)); // eyes shut: he has never been this comfortable
}
/** Where the fan is, on the dashboard, in the car's own units. */
export const FAN = { x: 20.4, y: -41.6, r: 3.4 };
/** Its blades, around (0, 0), to turn. */
export function paintBlades(g: Ctx, r: number) {
  for (let i = 0; i < 3; i++) oval(g, '#3f8a86', Math.cos(i * 2.094) * r * 0.46, Math.sin(i * 2.094) * r * 0.46, r * 0.46, r * 0.26, i * 2.094 + 0.35);
}
/** And what it stands on, with the cage around it. */
export function paintFan(g: Ctx, r: number) {
  line(g, '#2f2635', r * 0.3, () => { g.moveTo(0, r * 0.9); g.lineTo(0, r * 1.7); });
  dot(g, 'rgba(255,246,220,.55)', 0, 0, r);
  line(g, '#2f2635', r * 0.2, () => g.arc(0, 0, r, 0, Math.PI * 2));
}

/** Waiting at the road out, in the street: the car, with everybody in it already. */
export function paintWaiting(g: Ctx, p: Palette, night: boolean, t: Trip) {
  g.scale(0.72, 0.72);
  paintSuv(g, p, t.fitted, () => paintCool(g, t.look, helmetOn(t)), false, night);
}
