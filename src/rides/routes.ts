// What each ride you drive looks like (src/scenes/Drive.ts): the sky, the ground, what stands along the road, and what you're in. The rules don't know about any of it.
import type Phaser from 'phaser';
import { dot, grain, palette, pine, poly, shape, sheet, type Ctx, type Palette } from '../art.ts';
import { paintHitchhiker, paintSign as paintBoard } from '../hitchhiker-art.ts';
import { dice } from '../rules/dice.ts';
import { gapAt, lineAt, stretches, trickAt, windAt, type Road } from '../rules/drive.ts';
import type { Trip } from '../rules/trip.ts';
import { towed } from '../rules/still.ts';
import type { Loop } from '../sounds.ts';
import { paintTowedBehind } from '../still-art.ts';
import { wetPalette } from '../towns/aberdeen-art.ts';
import { GREEN, hillPalette } from '../towns/astoria-art.ts';
import { desertPalette, paintStars, peak, ponderosa, sage } from '../towns/bend-art.ts';
import { greenPalette, parked, rose, tree } from '../towns/portland-art.ts';
import { paintRim } from '../towns/burns-art.ts';
import { fieldPalette, paintSpud, plant } from '../towns/boise-art.ts';
import { gauge, needleAt } from './gauge.ts';
import { melt } from './melt.ts';
import { paintBehind, paintBikeBehind, paintFrame, paintGate, paintHedge, paintHouse, paintSign, paintSock, paintStack } from './road-art.ts';

export type Prop = { pic: Phaser.GameObjects.Image; at: number; x: number; size: number; under?: boolean; n?: number; way?: number; /** Its shadow on the road, where the sun or moon is ahead: `half` of its width, in halves of the road, and `long` meters. */ cast?: { half: number; long: number } };
export type Kit = {
  scene: Phaser.Scene; road: Road; trip: Trip; night: boolean;
  /** Half of the road at your wheels, and the scale of anything drawn for a road 497 wide on each side. */
  R: number; PX: number; horizon: number; wide: number; far: number;
  /** Where the words end. */
  top: number;
  paint: (key: string, c: HTMLCanvasElement) => string;
  /** Stands something on the road, `x` halves of its width to the side. */
  add: (key: string, at: number, x: number, size: number, more?: Partial<Prop>) => Prop;
  /** Where a line of the talk starts, by its cue. */
  cue: (what: string) => number;
};
/** One stripe of the ground: the land or water on both sides, what edges the road, and a railing on either side. */
export type Stripe = { land: [string, string]; water: [boolean, boolean]; glint: string; edge: string; edgeAt: number; road: string; line: string; rails: [boolean, boolean]; steel: string };
export type Route = {
  /** One over the other, each as clear as it says at that point of the road. */
  skies: { pic: Phaser.GameObjects.Image; alpha: (at: number) => number }[];
  stripe: (z: number, odd: boolean) => Stripe;
  rain: (at: number) => number;
  loops: (at: number, moving: boolean) => Loop[];
  colors: (z: number) => Palette;
  /** You, from behind: the last picture is Moose looking round at you, and it steps through the others as you go. */
  you: { pics: string[]; size: number; foot: number; /** What the car pulls, drawn at the same size, and whether there's a fire in it. */ tow?: { pic: string; foot: number; fire: boolean } };
  /** Holes from here on show what's under the road. */
  through: (z: number) => boolean;
  /** Whatever else changes on the way. `aside`: how far the sky has moved over, `clock`: ms so far. */
  tick?: (at: number, aside: number, clock: number) => void;
  /** Where the engine has its doubts. */
  coughs?: number[];
  /** The light is low and ahead of you, so everything real throws a long shadow toward you, this dark. */
  shade?: { color: number; alpha: number };
};

const smooth = (from: number, to: number, v: number) => {
  const k = Math.max(0, Math.min(1, (v - from) / (to - from)));
  return k * k * (3 - 2 * k);
};
const mix = (a: string, b: string, k: number) => {
  const [x, y] = [a, b].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

/** A sky with its sun or moon, and two rows of hills. `more` paints over it, down to the horizon. */
function sky(kit: Kit, key: string, p: Palette, stars: boolean, more?: (g: Ctx) => void) {
  const { scene, horizon, wide, R } = kit;
  return scene.add.image(scene.scale.width / 2, 0, kit.paint(key, sheet(wide, horizon + 4, 1, (g) => {
    p.sky.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, (horizon * i) / 5.4, wide, horizon);
    });
    const r = dice(7, 'stars');
    if (stars) for (let i = 0; i < 110; i++) dot(g, `rgba(255,255,255,${0.3 + r.next() * 0.6})`, r.next() * wide, r.next() * horizon * 0.8, 1.2 + r.next() * 2.4);
    const [x, y] = [wide * 0.56, horizon - R * 0.3];
    dot(g, p.halo, x, y, R * 0.44);
    dot(g, p.orb, x, y, R * 0.32);
    more?.(g);
    const hills = (c: string, tall: number, step: number, off: number) => {
      const pts = [0, horizon + 4];
      for (let i = 0; i * step <= wide + step; i++) pts.push(i * step, horizon - tall * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.1 + off))));
      poly(g, c, ...pts, wide + step, horizon + 4);
    };
    hills(p.far, R * 0.24, wide / 9, 0.4);
    hills(p.mid, R * 0.12, wide / 14, 1.7);
    grain(g, wide, horizon);
  }))).setOrigin(0.5, 0);
}

/** Both colors of pine, for a palette. */
const pines = ({ paint }: Kit, name: string, p: Palette) => [p.leaf, p.leaf2].map((c, k) => paint(`drive-pine-${name}${k}`, sheet(400, 700, 1, (g) => {
  poly(g, p.trunk, 190, 700, 193, 560, 207, 560, 210, 700);
  pine(g, c, 200, 664, 650);
})));
/** Trees from one point to another, on the sides asked for. */
function woods({ road, trip, add, PX }: Kit, from: number, to: number, sides: number[], pick: (z: number) => string[], tall = 1) {
  const r = dice(trip.seed, `trees${from}`);
  for (let z = from; z < Math.min(to, road.long + 200); z += 8) for (const s of sides) for (const row of [0, 1]) {
    if (r.next() < 0.18) continue;
    add(pick(z)[r.below(2)], z + r.next() * 6, s * (1.42 + row * 1.1 + r.next() * 0.8), (0.85 + r.next() * 0.6) * PX * tall).pic.setOrigin(0.5, 0.985);
  }
}
function sign({ paint, add, PX, night }: Kit, z: number, x: number, p: Palette, top: string, below: string, long: number, color?: string) {
  const post = add(paint(`drive-sign-${Math.round(z)}`, sheet(long + 8, 116, 2.4, (g) => (g.translate(long / 2 + 4, 114), paintSign(g, p, night, top, below, long, color)))), z, x, PX * 1.15);
  post.pic.setOrigin(0.5, 114 / 116);
  return post;
}
/** The long green bridge's frames, from one point to another. */
function frames({ paint, add, PX, night }: Kit, from: number, to: number) {
  const frame = paint('drive-frame', sheet(1160, 1510, 0.8, (g) => (g.translate(580, 1505), paintFrame(g, night, 510))));
  for (let z = from; z < to; z += 26) add(frame, z, 0, PX / 0.8).pic.setOrigin(0.5, 1505 / 1510);
}
/** Your car from behind, the hatchback or the SUV. */
function car({ paint, PX, trip, night }: Kit, p: Palette): Route['you'] {
  const size = (PX * 270) / 100;
  const [wide, tall] = trip.fitted.includes('sidecar') ? [168, 154] : [136, trip.suv ? 124 : 114]; // room for Wren
  const how = towed(trip);
  const tow = how ? { fire: how.fire, foot: 74 / 82, pic: paint('drive-towed', sheet(76, 82, size * 1.1, (g) => (g.translate(38, 74), paintTowedBehind(g, p, how)))) } : undefined;
  return { tow, size: 1 / 1.1, foot: (tall - 10) / tall, pics: [false, true].map((looks) => paint(`drive-car-${looks}`, sheet(wide, tall, size * 1.1, (g) => (g.translate(wide / 2, tall - 10), paintBehind(g, p, trip, night, looks))))) };
}

// ---- To Aberdeen: down the coast by bike, until it rains ----
const coast = (kit: Kit): Route => {
  const { night, paint, add, PX, cue, road, trip } = kit;
  const [dry, wet] = [palette(night), wetPalette(night)];
  const rain = cue('rain');
  const wetness = (z: number) => smooth(rain - 50, rain + 30, z);
  const TREES = [pines(kit, 'dry', dry), pines(kit, 'wet', wet)];
  woods(kit, 8, Infinity, [-1], (z) => TREES[z > rain - 20 ? 1 : 0]);
  // Stacks in the sea, each with a hopeful tree
  const r = dice(trip.seed, 'stacks');
  const stacks = [dry, wet].map((p, i) => paint(`drive-stack-${i}`, sheet(420, 520, 1, (g) => (g.translate(210, 505), paintStack(g, p)))));
  for (let z = 60; z < road.long + 200; z += 46 + r.next() * 40) add(stacks[z > rain - 20 ? 1 : 0], z, 3 + r.next() * 4, PX * (1 + r.next() * 1.1)).pic.setOrigin(0.5, 505 / 520).setFlipX(r.next() < 0.5);
  sign(kit, 66, -1.6, dry, 'ABERDEEN', 'BRING A COAT', 170);
  sign(kit, rain + 34, -1.6, wet, 'PUDDLES', 'LINE UP FIRST', 170, wet.gold);
  const size = (PX * 230) / 80;
  return {
    skies: [{ pic: sky(kit, 'drive-sky-dry', dry, night), alpha: () => 1 }, { pic: sky(kit, 'drive-sky-wet', wet, false), alpha: wetness }],
    stripe: (z, odd) => {
      const k = wetness(z);
      return {
        land: [odd ? mix(dry.floor, wet.floor, k) : mix(dry.floor2, wet.floor2, k), mix(dry.teal, wet.teal, k)], water: [false, true], glint: night ? dry.orb : '#fbe3a0',
        edge: mix(dry.rock, wet.rock, k), edgeAt: 1.12, road: mix(dry.road, wet.road, k), line: mix(dry.line, wet.line, k), rails: [false, true], steel: mix(dry.rock2, wet.rock2, k),
      };
    },
    rain: (at) => smooth(rain - 8, rain + 20, at),
    loops: (at, moving) => [...(moving ? ['pedals' as const] : []), at < rain ? 'waves' : 'drizzle'],
    colors: (z) => (z > rain - 20 ? wet : dry),
    you: { size: 1 / 1.1, foot: 104 / 108, pics: [[0, false], [1, false], [0, true]].map(([step, looks]) => paint(`drive-bike-${step}-${looks}`, sheet(80, 108, size * 1.1, (g) => (g.translate(40, 104), paintBikeBehind(g, dry, trip.look, night, !!looks, step ? 1 : -1))))) },
    through: () => false,
  };
};

// ---- To Astoria: over the drawbridge in the rain, through the woods, and up on the long green bridge ----
const river = (kit: Kit): Route => {
  const { night, paint, add, PX, cue, road, far } = kit;
  const [wet, sun] = [wetPalette(night), hillPalette(night)];
  const [dry, bridge, OVER] = [cue('dry'), trickAt(road), 118]; // the last: the end of the drawbridge
  const TREES = [pines(kit, 'wet', wet), pines(kit, 'sun', sun)];
  woods(kit, OVER + 8, bridge - 6, [-1, 1], (z) => TREES[z > dry ? 1 : 0]);
  const gate = paint('drive-gate', sheet(1300, 1120, 0.8, (g) => (g.translate(650, 1115), paintGate(g, wet, night, 520))));
  for (const z of [24, OVER - 6]) add(gate, z, 0, PX / 0.8).pic.setOrigin(0.5, 1115 / 1120);
  frames(kit, lineAt(road.talks - 2) + 60, road.long + far);
  const sock = [false, true].map((blown) => paint(`drive-sock-${blown}`, sheet(230, 180, 2, (g) => (g.translate(115, 176), paintSock(g, sun, blown)))));
  for (let z = bridge + 26, i = 0; z < road.long; z += 24, i++) {
    const wind = windAt(road, z + 10);
    add(sock[wind ? 1 : 0], z, i % 2 ? 1.16 : -1.16, PX * 1.15).pic.setOrigin(0.5, 176 / 180).setFlipX(wind < 0);
  }
  sign(kit, OVER + 50, 1.65, wet, 'ASTORIA', 'EVENTUALLY', 150);
  sign(kit, bridge - 14, -1.6, sun, 'BRIDGE', '4 MILES', 130);
  sign(kit, bridge + 38, 1.6, sun, 'SIDE WIND', 'HOLD YOUR HATS', 170, sun.gold);
  return {
    skies: [{ pic: sky(kit, 'drive-gray', wet, false), alpha: () => 1 }, { pic: sky(kit, 'drive-bright', sun, night), alpha: (at) => smooth(dry - 30, dry + 30, at) }],
    stripe: (z, odd) => {
      const k = smooth(dry - 20, dry + 60, z);
      const over = z < OVER || z >= bridge;
      const steel = z >= bridge ? GREEN[night ? 'night' : 'day'] : wet.metal;
      const land = over ? mix(wet.teal, sun.teal, k) : odd ? mix(wet.floor, sun.floor, k) : mix(wet.floor2, sun.floor2, k);
      return {
        land: [land, land], water: [over, over], glint: night ? (z > dry ? sun : wet).orb : '#fbe3a0',
        edge: over ? steel : mix(wet.leaf2, sun.leaf2, k), edgeAt: over ? 1.14 : 1.09, road: mix(wet.road, sun.road, k), line: mix(wet.line, sun.line, k), rails: [over, over], steel,
      };
    },
    rain: (at) => 1 - smooth(dry - 20, dry + 8, at),
    loops: (at, moving) => [...(moving ? ['engine' as const] : []), ...(at < dry ? ['drizzle' as const] : []), ...(at >= bridge && moving ? ['seams' as const] : [])],
    colors: (z) => (z > dry ? sun : wet),
    you: car(kit, sun),
    through: (z) => z > bridge,
  };
};

// ---- To Portland: off the green bridge, inland past the mountain, and into streets the hedges have taken back ----
const city = (kit: Kit): Route => {
  const { night, paint, add, PX, cue, road, trip, R, horizon, wide } = kit;
  const [sea, p] = [hillPalette(night), greenPalette(night)];
  const [ASHORE, town, roses] = [92, cue('city'), cue('hedges')];
  frames(kit, 18, ASHORE);
  const TREES = pines(kit, 'inland', p);
  woods(kit, ASHORE + 10, town - 20, [-1, 1], () => TREES);
  const r = dice(trip.seed, 'street');
  // The street: houses, round trees, and bikes against all of it
  const crowns = [0, 1].map((k) => paint(`drive-crown-${k}`, sheet(140, 160, 4, (g) => (g.translate(70, 156), tree(g, p, 0, 0, 1, `drive${k}`)))));
  const houses = [0, 1, 2].map((k) => paint(`drive-house-${k}`, sheet(380, 440, 1.5, (g) => (g.translate(190, 436), paintHouse(g, p, night, k)))));
  const bikes = [0, 1, 2, 3].map((k) => paint(`drive-parked-${k}`, sheet(56, 50, 5, (g) => (g.translate(28, 45), parked(g, p, 0, 0, 1, k)))));
  for (let z = town - 24, i = 0; z < road.long + 200; z += 30, i++) for (const s of [-1, 1]) {
    add(houses[(i + (s > 0 ? 1 : 0)) % 3], z + r.next() * 6, s * (3.1 + r.next() * 0.3), (PX * 2.6) / 1.5).pic.setOrigin(0.5, 436 / 440);
    add(crowns[r.below(2)], z + 14, s * (2 + r.next() * 0.3), (PX * (5 + r.next() * 1.5)) / 4).pic.setOrigin(0.5, 156 / 160);
  }
  // What has grown over the road. Its inner edge is where you'd touch it, and the car is about as wide as 0.27 of the road's half
  const hedge = [false, true].map((bloom) => [0, 1].map((k) => paint(`drive-hedge-${bloom}-${k}`, sheet(700, 330, 1, (g) => paintHedge(g, p, night, k, bloom ? (x, y, size, c) => rose(g, night, x, y, size, c) : null)))));
  for (const h of road.hedges) for (let z = h.from + 2, i = 0; z < h.to; z += 5, i++) {
    const { x, half } = gapAt(road, z)!;
    for (const s of [-1, 1]) {
      const edge = x + s * (half + 0.24);
      if (Math.abs(edge) > 1.5) continue;
      add(hedge[z > roses ? 1 : 0][(i + (s > 0 ? 1 : 0)) % 2], z, edge, PX * 0.95).pic.setOrigin(20 / 700, 320 / 330).setFlipX(s < 0).setOrigin(s < 0 ? 680 / 700 : 20 / 700, 320 / 330);
      if (i % 5 === (s > 0 ? 1 : 3)) add(bikes[r.below(4)], z - 0.4, edge + s * 0.26, (PX * 4.6) / 5).pic.setOrigin(0.5, 0.9).setAngle(s * 8);
    }
  }
  sign(kit, ASHORE + 34, 1.65, p, 'PORTLAND', 'MOSTLY LEAVES', 170);
  sign(kit, town + 30, -1.6, p, 'MOWING', 'STARTS MONDAY', 170, p.gold);
  const mountain = (g: Ctx) => {
    // With snow on it all year
    const [x, top, s] = [wide * 0.36, horizon - R * 0.46, R / 460];
    poly(g, p.far, x - 420 * s, horizon, x - 170 * s, horizon - 130 * s, x - 30 * s, top, x + 30 * s, top + 5 * s, x + 190 * s, horizon - 120 * s, x + 460 * s, horizon);
    poly(g, night ? '#9fb3c4' : '#fff6e2', x - 88 * s, top + 60 * s, x - 30 * s, top, x + 30 * s, top + 5 * s, x + 92 * s, top + 56 * s, x + 50 * s, top + 44 * s, x + 22 * s, top + 78 * s, x - 10 * s, top + 42 * s, x - 44 * s, top + 80 * s);
  };
  return {
    skies: [{ pic: sky(kit, 'drive-sea', sea, night), alpha: () => 1 }, { pic: sky(kit, 'drive-inland', p, night, mountain), alpha: (at) => smooth(ASHORE - 40, ASHORE + 40, at) }],
    stripe: (z, odd) => {
      const over = z < ASHORE;
      const steel = GREEN[night ? 'night' : 'day'];
      const land = over ? sea.teal : odd ? p.floor : p.floor2;
      return {
        land: [land, land], water: [over, over], glint: night ? sea.orb : '#fbe3a0', edge: over ? steel : p.leaf2, edgeAt: over ? 1.14 : 1.1,
        road: over ? sea.road : p.road, line: over ? sea.line : p.line, rails: [over, over], steel,
      };
    },
    rain: () => 0,
    loops: (at, moving) => [...(moving ? ['engine' as const] : []), ...(at < ASHORE && moving ? ['seams' as const] : [])],
    colors: () => p,
    you: car(kit, p),
    through: (z) => z < ASHORE,
  };
};

// ---- To Bend: past the mountain with the snow on it, and then the trees stop all at once and it's sagebrush and sky ----
const desert = (kit: Kit): Route => {
  const { scene, night, paint, add, PX, R, cue, road, trip, horizon, wide, top } = kit;
  const [green, p] = [greenPalette(night), desertPalette(night)];
  const [seen, out] = [cue('mountain'), cue('desert')];
  const [w, middle] = [scene.scale.width, scene.scale.width / 2];

  // The last trees are ponderosas, which like it dry
  const TREES = pines(kit, 'pass', green);
  const tall = [0, 1].map((k) => paint(`drive-ponderosa-${k}`, sheet(400, 700, 1, (g) => ponderosa(g, green, 200, 690, 640 + k * 30))));
  woods(kit, 8, out - 8, [-1, 1], (z) => (z > (seen + out) / 2 ? tall : [TREES[0], TREES[1]]));
  const r = dice(trip.seed, 'sagebrush');
  const brush = [0, 1, 2].map((k) => paint(`drive-sage-${k}`, sheet(300, 170, 1, (g) => (sage(g, p, 150, 166, 7.4 + k * 0.6), k && sage(g, p, k > 1 ? 70 : 225, 166, 4.4)))));
  const rock = paint('drive-rock', sheet(260, 170, 1, (g) => (poly(g, p.rock, 10, 168, 40, 70, 110, 20, 190, 48, 250, 168), poly(g, p.rock2, 40, 70, 110, 20, 130, 90, 90, 168, 10, 168))));
  for (let z = out + 6; z < road.long + 200; z += 9) for (const s of [-1, 1]) for (const row of [0, 1, 2]) {
    if (r.next() < 0.25) continue;
    add(r.next() < 0.06 ? rock : brush[r.below(3)], z + r.next() * 8, s * (1.5 + row * 1.5 + r.next() * 1.4), (0.6 + r.next() * 0.6) * PX).pic.setOrigin(0.5, 0.98);
  }
  sign(kit, 66, -1.6, green, 'BEND', 'STAY STRAIGHT', 170);
  sign(kit, lineAt(4) + 34, 1.65, green, 'NEXT GAS', 'NOPE', 140);
  sign(kit, out + 26, -1.6, p, 'TUMBLEWEEDS', 'AIM BEHIND THEM', 200, p.gold);
  sign(kit, road.long - 40, 1.65, p, 'BEND', 'ALL DOWNHILL', 170);

  const skies = [
    { pic: sky(kit, 'drive-pass', green, night), alpha: () => 1 },
    { pic: sky(kit, 'drive-desert', p, false, (g) => {
      if (night) paintStars(g, wide, horizon, 2.4);
      else for (const [x, y, s] of [[0.4, 0.55, 1], [0.7, 0.72, 0.7]]) for (const [dx, dy, size] of [[-70, 0, 26], [-20, -12, 38], [40, 0, 28]]) dot(g, 'rgba(255,250,230,.75)', wide * x + dx * s, horizon * y + dy * s, size * s);
      if (night) dot(g, p.halo, wide * 0.56, horizon - R * 0.3, R * 0.44), dot(g, p.orb, wide * 0.56, horizon - R * 0.3, R * 0.32);
    }), alpha: (at: number) => smooth(out - 40, out + 30, at) },
  ];
  // It comes closer and closer, and then goes by on the right
  const big = scene.add.image(0, horizon + 3, paint('drive-mountain', sheet(1500, 760, 1, (g) => {
    peak(g, green, 750, 760, 700, 700);
    poly(g, green.mid, 0, 760, 60, 700, 260, 664, 480, 706, 720, 672, 980, 712, 1230, 668, 1450, 704, 1500, 760);
    grain(g, 1500, 760);
  }))).setOrigin(0.5, 1);

  const G = Math.min(w * 0.105, (horizon - top) * 0.44, R * 0.24);
  const { needle, light } = gauge(scene, paint, p, G * 1.4, top + G * 1.25, G, 1480);
  const last = lineAt(road.talks - 1);
  return {
    skies,
    stripe: (z, odd) => {
      const k = smooth(out - 14, out + 10, z);
      const land = odd ? mix(green.floor, p.floor, k) : mix(green.floor2, p.floor2, k);
      return {
        land: [land, land], water: [false, false], glint: p.orb, edge: mix(green.leaf2, night ? p.rock : '#c4a878', k), edgeAt: 1.1,
        road: mix(green.road, p.road, k), line: mix(green.line, p.line, k), rails: [false, false], steel: p.metal,
      };
    },
    rain: () => 0,
    loops: (_, moving) => (moving ? ['engine'] : []),
    colors: (z) => (z > out - 10 ? p : green),
    you: car(kit, p),
    through: () => false,
    tick(at, aside, clock) {
      const near = smooth(-80, out - 60, at);
      big.setScale((R / 760) * (0.42 + near * 0.95)).setX(middle + aside + w * (-0.06 + near ** 5 * 1.7)).setAlpha(1 - smooth(out - 60, out + 10, at));
      needle.setAngle(needleAt(Math.min(1, at / road.long)) + Math.sin(clock / 60) * 0.8);
      light.setAlpha(at > last ? 0.28 + 0.27 * Math.sin(clock / 210) : 0);
    },
    coughs: [last + 10, last + 72, last + 132],
  };
};

// ---- To Burns: sagebrush, flat-topped hills, and a man in the road with a sign. Then the sky melts, and only what has a shadow is real ----
const basin = (kit: Kit): Route => {
  const { scene, night, paint, add, PX, R, cue, road, trip, horizon, wide } = kit;
  const p = desertPalette(night);
  const middle = scene.scale.width / 2;
  const [again, melts, sober] = [cue('again'), cue('melt'), cue('sober')];

  const r = dice(trip.seed, 'sagebrush');
  const brush = [0, 1, 2].map((k) => paint(`drive-sage-${k}`, sheet(300, 170, 1, (g) => (sage(g, p, 150, 166, 7.4 + k * 0.6), k && sage(g, p, k > 1 ? 70 : 225, 166, 4.4)))));
  for (let z = 8; z < road.long + 200; z += 9) for (const s of [-1, 1]) for (const row of [0, 1, 2]) {
    if (r.next() < 0.3) continue;
    add(brush[r.below(3)], z + r.next() * 8, s * (1.6 + row * 1.5 + r.next() * 1.4), (0.5 + r.next() * 0.6) * PX).pic.setOrigin(0.5, 0.98);
  }
  // One wire's worth of poles, going the same way as you
  const pole = paint('drive-pole', sheet(160, 760, 1, (g) => (poly(g, p.near, 74, 760, 76, 10, 84, 10, 86, 760), poly(g, p.near, 20, 50, 140, 50, 140, 64, 20, 64))));
  for (let z = 30; z < road.long + 200; z += 46) add(pole, z, -2.3, PX, { cast: { half: 0.02, long: 26 } }).pic.setOrigin(0.5, 1);
  const post = (z: number, x: number, top: string, below: string, long: number, color?: string) => void (sign(kit, z, x, p, top, below, long, color).cast = { half: long * 0.0011, long: 9 });
  post(66, -1.6, 'BURNS', 'BRING SHADE', 170);
  post(melts - 26, -1.6, 'MIRAGES', 'NO SHADOW, NO WORRY', 236, p.gold);
  post(road.long - 40, 1.65, 'BURNS', 'PROBABLY', 150);

  const K = 4; // pixels to a unit of him
  const picture = (sits: boolean, there: boolean) => paint(`drive-man-${sits}-${there}`, sheet(150, 176, K, (g) => {
    g.translate(75, 170);
    paintHitchhiker(g, sits, there);
    g.translate(0, sits ? -112 : -116);
    g.scale(1.42, 1.42);
    paintBoard(g);
  }));
  const him = { stands: picture(false, true), sits: picture(true, true), gone: picture(true, false) }; // each only once: painting it again takes it away from whoever has it
  const stand = (key: keyof typeof him, z: number, x: number) => {
    const man = add(him[key], z, x, (PX * 4.1) / K, key === 'gone' ? {} : { cast: { half: 0.13, long: 15 } });
    man.pic.setOrigin(0.5, 170 / 176);
    return man;
  };
  // In the middle of the road, until the vote is over. Then he's ahead of you again, in his chair, and you pass him while he talks
  const first = stand('stands', road.halt! + 12, 0);
  stand('sits', melts + 48, 1.62);
  // After that there's more of him. None of them are there
  for (const [z, x] of [[melts + 118, -1.62], [melts + 196, 1.62], [melts + 262, -1.62], [road.long - 74, -1.62]]) stand('gone', z, x);

  const back = scene.add.image(middle, 0, paint('drive-basin', sheet(wide, horizon + 4, 1, (g) => {
    p.sky.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(0, (horizon * i) / 5, wide, horizon);
    });
    if (night) paintStars(g, wide, horizon, 2.4);
    dot(g, p.halo, wide * 0.5, horizon - R * 0.3, R * 0.44);
    dot(g, p.orb, wide * 0.5, horizon - R * 0.3, R * 0.32);
    grain(g, wide, horizon);
  }))).setOrigin(0.5, 0);
  const sky = melt(kit, p, melts, sober);
  const rims = scene.add.image(middle, 0, paint('drive-rims', sheet(wide, horizon + 4, 1, (g) => paintRim(g, p, wide, horizon + 2, R / 210)))).setOrigin(0.5, 0);

  const last = lineAt(stretches(road) - 1);
  // Bleached by the sun, so shadows are easy to see on it
  const [tar, paintwork] = night ? ['#6a6c94', '#a9a4b8'] : ['#b9a08f', '#f6e6c0'];
  return {
    skies: [back, rims].map((pic) => ({ pic, alpha: () => 1 })),
    stripe: (_, odd) => {
      const land = odd ? p.floor : p.floor2;
      return { land: [land, land], water: [false, false], glint: p.orb, edge: night ? p.rock : '#c4a878', edgeAt: 1.1, road: tar, line: paintwork, rails: [false, false], steel: p.metal };
    },
    rain: () => 0,
    loops: (at, moving) => [...(moving ? ['engine' as const] : []), ...(night && at < again ? ['crickets' as const] : [])],
    colors: () => p,
    you: car(kit, p),
    through: () => false,
    shade: night ? { color: 0x0b0d2a, alpha: 0.72 } : { color: 0x2c1830, alpha: 0.66 },
    tick(at, aside) {
      first.x = 1.75 * smooth(road.halt! + 0.5, road.halt! + 9, at);
      sky(at, aside);
    },
    coughs: [last + 10, last + 72, last + 132],
  };
};

// ---- To Boise: the last of the sagebrush, and then potato fields, with boxes coming down on the road. And at the end of it, what she has been waiting for ----
const field = (kit: Kit): Route => {
  const { night, paint, add, PX, R, cue, road, trip, horizon, wide } = kit;
  const [dry, p] = [desertPalette(night), fieldPalette(night)];
  const idaho = cue('idaho');
  const r = dice(trip.seed, 'potato fields');
  const brush = [0, 1].map((k) => paint(`drive-sage-${k}`, sheet(300, 170, 1, (g) => (sage(g, dry, 150, 166, 7.4 + k * 0.6), k && sage(g, dry, 225, 166, 4.4)))));
  for (let z = 8; z < idaho - 6; z += 9) for (const s of [-1, 1]) for (const row of [0, 1, 2]) {
    if (r.next() < 0.3) continue;
    add(brush[r.below(2)], z + r.next() * 8, s * (1.6 + row * 1.5 + r.next() * 1.4), (0.5 + r.next() * 0.6) * PX).pic.setOrigin(0.5, 0.98);
  }
  // Rows of them, as straight as a ruler, and a line of poplars now and then
  const green = [true, false].map((blooms) => paint(`drive-plants-${blooms}`, sheet(420, 110, 1, (g) => { for (const x of [60, 160, 260, 360]) plant(g, p, x, 104, 8, blooms); })));
  for (let z = idaho + 4; z < road.long + 200; z += 11) for (const s of [-1, 1]) for (const row of [0, 1, 2]) add(green[(row + Math.round(z)) % 2], z, s * (1.72 + row * 1.15), PX).pic.setOrigin(0.5, 0.97);
  const poplar = paint('drive-poplar', sheet(220, 700, 1, (g) => {
    poly(g, p.trunk, 100, 700, 104, 560, 116, 560, 120, 700);
    shape(g, p.leaf, () => g.ellipse(110, 320, 92, 312, 0, 0, Math.PI * 2));
    shape(g, p.leaf2, () => g.ellipse(82, 300, 42, 240, 0.05, 0, Math.PI * 2));
  }));
  for (let z = idaho + 30; z < road.long - 120; z += 210) for (let k = 0; k < 6; k++) add(poplar, z + k * 15, (Math.round(z / 210) % 2 ? 1 : -1) * 5.6, PX * 0.95).pic.setOrigin(0.5, 0.99);

  sign(kit, 66, -1.6, dry, 'BOISE', 'KEEP GOING', 160);
  sign(kit, idaho + 22, 1.65, p, 'IDAHO', 'YES, THOSE', 160);
  sign(kit, cue('boxes') - 30, -1.6, p, 'FALLING BEAVERS', 'THEY WILL NOT HURRY', 230, p.gold);
  sign(kit, lineAt(stretches(road) - 1) + 8, 1.65, p, 'GIANT POTATO', 'YOU CAN\'T MISS IT', 220);
  // There it is. On the right, since the road bends left there
  add(paint('drive-spud', sheet(170, 104, 5, (g) => (g.translate(85, 76), paintSpud(g, p, night)))), road.long + 30, 2.9, (PX * 8.2) / 5).pic.setOrigin(0.5, 96 / 104);

  const skies = [
    { pic: sky(kit, 'drive-dry', dry, night, (g) => paintRim(g, dry, wide, horizon + 2, R / 210)), alpha: () => 1 },
    { pic: sky(kit, 'drive-field', p, night), alpha: (at: number) => smooth(idaho - 60, idaho + 40, at) },
  ];
  return {
    skies,
    stripe: (z, odd) => {
      const k = smooth(idaho - 8, idaho + 8, z);
      const land = odd ? mix(dry.floor, p.floor, k) : mix(dry.floor2, p.floor2, k);
      // Pale enough to see a shadow on
      return { land: [land, land], water: [false, false], glint: p.orb, edge: mix(night ? dry.rock : '#c4a878', p.near, k), edgeAt: 1.14, road: night ? '#62648c' : '#a8948c', line: night ? '#a9a4b8' : '#f6e6c0', rails: [false, false], steel: p.metal };
    },
    rain: () => 0,
    loops: (at, moving) => [...(moving ? ['engine' as const] : []), ...(night && at < idaho ? ['crickets' as const] : [])],
    colors: (z) => (z > idaho ? p : dry),
    you: car(kit, p),
    through: () => false,
  };
};

/** By the town they go to, like COURSES. */
export const ROUTES: Partial<Record<number, (kit: Kit) => Route>> = { 1: coast, 2: river, 3: city, 4: desert, 5: basin, 6: field };
