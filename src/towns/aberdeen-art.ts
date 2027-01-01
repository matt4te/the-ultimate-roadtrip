// How Aberdeen looks: the wet colors, the harbor, its buildings, the boatyard you camp in, and the hatchback. In the style of src/art.ts.
import { box, DAY, dot, line, mooseHead, NIGHT, oval, paintThing, pine, poly, shape, type Ctx, type Palette } from '../art.ts';
import { dice } from '../rules/dice.ts';
import { paintSidecar } from '../wren-art.ts';
import type { Fitting } from '../rules/bike.ts';
import type { Camp, Thing } from '../rules/camp.ts';

const WET_DAY: Palette = {
  ...DAY, sky: ['#8e939b', '#9fa2a5', '#b3b1ad', '#c7c0b3', '#d6ccb9'], orb: '#e6dcc4', halo: 'rgba(240,230,205,.3)', far: '#96979d', mid: '#74777f', near: '#4d4f5e', road: '#474352', line: '#dccfa8',
  floor: '#a9a18d', floor2: '#a19984', edge: '#4d4f5e', leaf: '#46695f', leaf2: '#5b8069',
};
const WET_NIGHT: Palette = {
  ...NIGHT, sky: ['#23264a', '#2d3057', '#3b3d65', '#4c4b72', '#5d587c'], orb: '#8b8aa6', halo: 'rgba(200,200,230,.12)', far: '#43456d', mid: '#343659', near: '#232543', road: '#1f1e39', floor: '#575a7f', floor2: '#505376', edge: '#232543',
};
export const wetPalette = (night: boolean) => (night ? WET_NIGHT : WET_DAY);

const LIT = '#ffcf73';
function words(g: Ctx, text: string, x: number, y: number, size: number, color: string) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}
const puddle = (g: Ctx, p: Palette, x: number, y: number, w: number) => {
  g.save();
  g.globalAlpha = 0.5;
  oval(g, p.far, x, y, w, w * 0.32);
  oval(g, p.sky[4], x - w * 0.2, y - w * 0.05, w * 0.5, w * 0.1);
  g.restore();
};

// ---- The street ----
/** The harbor: low hills, gray water and the cranes nobody works. */
export function paintHarbor(g: Ctx, w: number, h: number, road: number, p: Palette, night: boolean) {
  p.sky.forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(0, (road * 0.9 * i) / 5, w, h);
  });
  dot(g, p.halo, w * 0.36, road * 0.6, w * 0.17);
  dot(g, p.orb, w * 0.36, road * 0.6, w * 0.1);
  // Clouds, all the way across
  for (const [x, y, r] of [[0.05, 0.3, 0.13], [0.2, 0.36, 0.1], [0.42, 0.5, 0.09], [0.6, 0.36, 0.13], [0.78, 0.42, 0.11], [0.96, 0.33, 0.14]]) {
    const [cx, cy, s] = [x * w, y * road, r * w];
    g.save();
    g.globalAlpha = 0.55;
    shape(g, p.far, () => { g.ellipse(cx, cy, s * 1.6, s * 0.36, 0, 0, Math.PI * 2); g.ellipse(cx - s * 0.4, cy - s * 0.24, s * 0.7, s * 0.4, 0, 0, Math.PI * 2); g.ellipse(cx + s * 0.5, cy - s * 0.16, s * 0.6, s * 0.32, 0, 0, Math.PI * 2); });
    g.restore();
  }
  const land = (c: string, ...pts: number[]) => poly(g, c, 0, road, ...pts.map((v, i) => (i % 2 ? road - v * w : v * w)), w, road);
  land(p.far, 0, 0.16, 0.18, 0.21, 0.36, 0.15, 0.55, 0.19, 0.76, 0.14, 1, 0.2);
  land(p.mid, 0, 0.115, 0.25, 0.135, 0.5, 0.1, 0.75, 0.125, 1, 0.11);
  const sea = road - 0.085 * w;
  box(g, p.teal, 0, sea, w, 0.085 * w + 2);
  for (const [x, y, l] of [[0.06, 0.03, 0.07], [0.22, 0.055, 0.1], [0.4, 0.03, 0.06], [0.66, 0.05, 0.09], [0.84, 0.028, 0.1]]) box(g, p.far, x * w, sea + y * w, l * w, 4, 2);
  // Cranes, on their own docks
  const crane = (x: number, s: number, way: 1 | -1) => {
    const [y, t] = [road - 0.02 * w, w * s];
    box(g, p.near, x - t * 0.3, y - t * 0.06, t * 0.6, t * 0.1);
    line(g, p.near, 9, () => {
      g.moveTo(x - t * 0.15, y); g.lineTo(x - t * 0.09, y - t * 0.62);
      g.moveTo(x + t * 0.15, y); g.lineTo(x + t * 0.09, y - t * 0.62);
      g.moveTo(x - t * 0.13, y - t * 0.2); g.lineTo(x + t * 0.1, y - t * 0.46);
      g.moveTo(x - way * t * 0.3, y - t * 0.66); g.lineTo(x + way * t * 0.72, y - t * 0.92);
      g.moveTo(x, y - t * 0.64); g.lineTo(x, y - t);
    });
    line(g, p.near, 4, () => { g.moveTo(x - way * t * 0.3, y - t * 0.66); g.lineTo(x, y - t); g.lineTo(x + way * t * 0.72, y - t * 0.92); g.lineTo(x + way * t * 0.72, y - t * 0.5); });
    box(g, p.near, x - t * 0.12, y - t * 0.72, t * 0.24, t * 0.14, 4);
    if (night) dot(g, p.red, x, y - t, 7);
  };
  crane(w * 0.13, 0.3, 1);
  crane(w * 0.88, 0.25, -1);
  g.fillStyle = p.road;
  g.fillRect(0, road, w, h);
}

/** A few wet trees, and puddles. */
export function paintEdges(g: Ctx, p: Palette, w: number, at: (part: number) => number, span: number) {
  for (const [x, y, size] of [[0.03, 0.4, 0.17], [0.97, 0.4, 0.18], [0.02, 0.63, 0.2], [0.98, 0.62, 0.18], [0.97, 0.86, 0.18]]) pine(g, x < 0.5 ? p.leaf : p.leaf2, x * w, at(y), size * span * 0.62);
  for (const [x, y, s] of [[0.5, 0.45, 0.05], [0.44, 0.66, 0.07], [0.58, 0.83, 0.09], [0.13, 0.545, 0.06], [0.87, 0.79, 0.07], [0.3, 0.8, 0.05]]) puddle(g, p, x * w, at(y), s * w);
}

type Paint = (g: Ctx, p: Palette, night: boolean) => void;

export const paintCannery: Paint = (g, p) => {
  oval(g, p.shade, 0, 0, 100, 8);
  // On stilts, with a sawtooth roof
  for (const x of [-88, -50, -12, 26, 64, 84]) box(g, p.trunk, x - 3, -14, 6, 14);
  box(g, p.rock2, -96, -78, 192, 66, 2);
  for (let x = -90; x < 96; x += 12) box(g, p.rock, x, -78, 3, 66);
  for (let i = 0; i < 4; i++) {
    poly(g, p.metal, -96 + i * 48, -76, -96 + i * 48, -104, -48 + i * 48, -76);
    poly(g, p.teal, -93 + i * 48, -80, -93 + i * 48, -97, -88 + i * 48, -80);
  }
  box(g, p.ink, -86, -52, 40, 40, 2);
  line(g, p.gold, 3.5, () => { g.moveTo(-84, -50); g.lineTo(-48, -14); g.moveTo(-48, -50); g.lineTo(-84, -14); });
  box(g, p.ink, 46, -48, 38, 16, 2);
  for (const x of [54, 66]) box(g, p.cream, x, -48, 3, 16);
  // The sign: a fish that looks surprised to be one
  box(g, p.metal, -4, -124, 4, 50);
  box(g, p.metal, 32, -124, 4, 50);
  shape(g, p.red, () => { g.ellipse(12, -124, 58, 20, 0, 0, Math.PI * 2); });
  poly(g, p.red, -40, -124, -72, -144, -66, -124, -72, -104);
  words(g, 'CANNERY', 1, -123, 17, p.cream);
  dot(g, p.cream, 55, -127, 5);
  dot(g, p.ink, 56, -127, 2.4);
};

export const paintSawmill: Paint = (g, p) => {
  oval(g, p.shade, 0, 0, 100, 8);
  box(g, p.cloth, -70, -78, 140, 78);
  for (let x = -58; x < 70; x += 14) box(g, p.trunk, x, -78, 2, 78);
  poly(g, p.trunk, -82, -74, -44, -112, 44, -112, 82, -74);
  box(g, p.ink, -26, -56, 52, 56, 2);
  for (const y of [-46, -28]) box(g, p.cloth2, -32, y, 64, 9, 1); // boarded up
  // A saw blade for a sign
  g.save();
  g.translate(0, -118);
  g.fillStyle = p.metal;
  for (let i = 0; i < 14; i++) { g.rotate((Math.PI * 2) / 14); poly(g, p.metal, -7, -24, 2, -34, 7, -23); }
  dot(g, p.rock2, 0, 0, 27);
  g.restore();
  box(g, p.cream, -46, -129, 92, 22, 3);
  words(g, 'SAWMILL', 0, -117, 17, '#a33d2c');
  for (const [x, y] of [[-84, -9], [-66, -9], [-75, -24], [84, -9], [68, -9]]) {
    dot(g, p.trunk, x, y, 9.5);
    dot(g, p.cloth2, x, y, 7);
    dot(g, p.trunk, x, y, 2.5);
  }
};

export const paintBoatworks: Paint = (g, p, night) => {
  oval(g, p.shade, 0, 0, 98, 8);
  shape(g, p.teal, () => { g.moveTo(-88, 0); g.lineTo(-88, -70); g.quadraticCurveTo(-5, -146, 78, -70); g.lineTo(78, 0); });
  line(g, p.metal, 5, () => { g.moveTo(-92, -68); g.quadraticCurveTo(-5, -146, 82, -68); });
  box(g, p.ink, -64, -66, 90, 66, 2);
  if (night) for (let y = -66; y < -2; y += 13) box(g, p.metal, -64, y, 90, 10, 1); // the door's down
  else {
    // The bow of whatever she was doing before you came
    dot(g, p.gold, -19, -54, 5);
    shape(g, p.red, () => { g.moveTo(-54, -34); g.quadraticCurveTo(-19, -26, 16, -34); g.quadraticCurveTo(6, -10, -19, -6); g.quadraticCurveTo(-44, -10, -54, -34); });
    line(g, p.cream, 3, () => { g.moveTo(-50, -28); g.quadraticCurveTo(-19, -20, 12, -28); });
    line(g, p.trunk, 4, () => { g.moveTo(-38, -10); g.lineTo(-44, 0); g.moveTo(0, -10); g.lineTo(6, 0); });
  }
  box(g, p.cream, -60, -98, 110, 22, 3);
  words(g, 'BOATWORKS', -5, -86.5, 14.5, '#2c5a5c');
  line(g, p.red, 5, () => g.arc(54, -48, 10, 0, Math.PI * 2)); // a life ring
  line(g, p.cream, 5, () => { g.arc(54, -48, 10, 0, 0.7); g.moveTo(44, -48); g.arc(54, -48, 10, Math.PI, Math.PI + 0.7); });
};

export const paintStation: Paint = (g, p, night) => {
  oval(g, p.shade, 0, 0, 100, 8);
  // A mast, a dish, and a very small TV station
  line(g, p.metal, 3, () => { g.moveTo(-62, -92); g.lineTo(-54, -160); g.lineTo(-46, -92); g.moveTo(-60, -110); g.lineTo(-48, -110); g.moveTo(-58, -128); g.lineTo(-50, -128); });
  dot(g, night ? '#ff8a6a' : p.red, -54, -160, 4);
  box(g, p.metal, 54, -118, 5, 24);
  shape(g, p.rock2, () => { g.ellipse(58, -126, 22, 9, -0.6, 0, Math.PI * 2); });
  line(g, p.metal, 3, () => { g.moveTo(58, -126); g.lineTo(48, -142); });
  box(g, p.wall, -80, -94, 160, 94, 3);
  box(g, p.wallTop, -86, -100, 172, 12, 2);
  // The forecast
  box(g, p.cream, -62, -88, 108, 24, 3);
  words(g, 'RAIN TODAY', -8, -75, 16, '#a33d2c');
  const glass = night ? LIT : p.ink;
  box(g, glass, -68, -56, 72, 36, 3);
  if (!night) { dot(g, p.gold, -48, -40, 8); oval(g, p.rock2, -38, -36, 14, 7); oval(g, p.rock2, -20, -40, 12, 6); line(g, '#86b8c4', 2, () => { for (const x of [-42, -32, -22, -12]) { g.moveTo(x, -30); g.lineTo(x - 2, -24); } }); }
  else [0, 1, 2, 3].forEach((i) => box(g, p.wall, -62 + i * 16, -36 - (i % 2) * 6, 11, 16 + (i % 2) * 6, 1));
  box(g, glass, 20, -56, 32, 56, 2);
  // Umbrellas, mostly for show
  line(g, p.trunk, 3, () => { g.moveTo(72, -4); g.lineTo(72, -46); });
  shape(g, p.red, () => { g.moveTo(50, -40); g.quadraticCurveTo(72, -70, 94, -40); g.quadraticCurveTo(83, -46, 72, -40); g.quadraticCurveTo(61, -46, 50, -40); });
  shape(g, p.gold, () => { g.moveTo(64, -42); g.quadraticCurveTo(66, -54, 72, -55); g.quadraticCurveTo(78, -54, 80, -42); g.quadraticCurveTo(76, -45, 72, -40); g.quadraticCurveTo(68, -45, 64, -42); });
};

/** Your tent, under a boat turned upside down. In tiles of 50. */
function paintShelter(g: Ctx, p: Palette, night: boolean) {
  oval(g, p.shade, 3, 18, 26, 6);
  poly(g, night ? '#ffd98a' : p.ink, -15, 18, -9, -4, 12, -4, 17, 18);
  poly(g, p.cloth, -17, 18, -10, -5, -1, -5, -4, 18);
  poly(g, p.cloth2, 19, 18, 12, -5, 8, -5, 11, 18);
  for (const x of [-22, 20]) box(g, p.trunk, x, -4, 4, 22, 1);
  shape(g, p.red, () => { g.moveTo(-29, -2); g.quadraticCurveTo(-20, -25, 0, -26); g.quadraticCurveTo(22, -25, 30, -4); g.quadraticCurveTo(0, 2, -29, -2); });
  line(g, p.cream, 2.2, () => { g.moveTo(-25, -8); g.quadraticCurveTo(0, -3, 27, -9); });
  line(g, p.trunk, 3, () => { g.moveTo(-18, -20); g.quadraticCurveTo(0, -31, 20, -20); }); // the keel
}

export const paintBoatyard: Paint = (g, p, night) => {
  for (const x of [-78, -62]) { box(g, p.trunk, x - 6, -44, 12, 44, 3); oval(g, p.cloth2, x, -44, 6, 3); }
  line(g, p.gold, 3, () => { g.moveTo(-85, -28); g.lineTo(-55, -26); });
  g.save();
  g.scale(2.1, 2.1);
  g.translate(4, -18);
  paintShelter(g, p, night);
  g.restore();
};

/** A fishing boat, further from the sea than it would like. The free scavenging spot. */
export const paintTrawler: Paint = (g, p) => {
  oval(g, p.shade, 0, 0, 88, 7);
  g.save();
  g.rotate(-0.07);
  line(g, p.metal, 4, () => { g.moveTo(-34, -40); g.lineTo(-34, -96); g.lineTo(6, -44); });
  box(g, p.cream, -14, -72, 44, 34, 3);
  box(g, p.red, -18, -78, 52, 8, 2);
  box(g, p.ink, -8, -64, 14, 13, 2);
  box(g, p.ink, 11, -64, 14, 13, 2);
  shape(g, p.teal, () => { g.moveTo(-78, -40); g.lineTo(84, -48); g.quadraticCurveTo(70, -8, 46, -1); g.lineTo(-58, -1); g.quadraticCurveTo(-76, -12, -78, -40); });
  shape(g, p.cloth, () => { g.moveTo(-70, -16); g.lineTo(66, -16); g.quadraticCurveTo(58, -4, 46, -1); g.lineTo(-58, -1); g.quadraticCurveTo(-66, -6, -70, -16); });
  poly(g, p.ink, -50, -14, -44, -22, -37, -19, -31, -26, -24, -19, -15, -21, -17, -12, -10, -7, -21, -6, -28, -2, -35, -7, -45, -5); // why it's here
  words(g, 'UNSINKABLE', 16, -29, 13, p.cream);
  g.restore();
};

/** The drawbridge out of town. `open`, for the road, is down for the bridge. */
export const paintBridge = (g: Ctx, p: Palette, open: boolean) => {
  if (open) poly(g, p.rock2, -34, 0, 34, 0, 25, -14, -25, -14);
  else {
    // Straight up, and no way over the water
    poly(g, p.teal, -36, -1, 36, -1, 28, -14, -28, -14);
    // What you see is its underside
    box(g, p.trunk, -28, -64, 56, 50, 1);
    line(g, p.rock2, 3.5, () => { for (const y of [-62, -39, -16]) { g.moveTo(-26, y); g.lineTo(26, y); } for (const x of [-26, 0, 26]) { g.moveTo(x, -62); g.lineTo(x, -16); } });
    line(g, p.rock2, 2, () => { for (const y of [-62, -39]) for (const x of [-26, 0]) { g.moveTo(x, y); g.lineTo(x + 26, y + 23); g.moveTo(x + 26, y); g.lineTo(x, y + 23); } });
  }
  for (const x of [-46, 34]) {
    box(g, p.metal, x, -50, 12, 50, 1);
    box(g, p.red, x - 3, -56, 18, 9, 2);
    dot(g, open ? '#8fd08a' : p.gold, x + 6, -40, 3.2);
  }
  if (open) line(g, p.metal, 2.5, () => { for (const s of [-1, 1]) { g.moveTo(s * 36, -9); g.lineTo(s * 25, -19); } });
  else {
    box(g, p.cream, -34, -8, 68, 6, 1);
    for (const x of [-28, -8, 12]) poly(g, p.red, x, -2, x + 8, -2, x + 14, -8, x + 6, -8);
  }
};

// ---- The boatyard ----
export function paintYardThing(g: Ctx, thing: Thing, p: Palette, night: boolean, bike: number) {
  if (thing === 'water') return;
  if (thing === 'tent') return paintShelter(g, p, night);
  if (thing === 'tree') {
    // Old pilings, tied together
    oval(g, p.shade, 4, 19, 20, 6);
    for (const [x, y, h] of [[1, -20, 34], [-10, -10, 30], [10, -12, 32]]) {
      box(g, p.trunk, x - 7, y, 14, h, 4);
      oval(g, p.cloth2, x, y + 1, 7, 3.6);
      oval(g, p.trunk, x, y + 1, 3, 1.5);
    }
    line(g, p.gold, 2.6, () => { g.moveTo(-17, 4); g.quadraticCurveTo(0, 10, 17, 3); g.moveTo(-17, 8); g.quadraticCurveTo(0, 14, 17, 7); });
  } else if (thing === 'rock') {
    // Driftwood
    oval(g, p.shade, 3, 13, 23, 6);
    line(g, p.metal, 11, () => { g.moveTo(-19, 9); g.quadraticCurveTo(-2, 2, 18, 5); });
    line(g, p.metal, 6, () => { g.moveTo(2, 4); g.quadraticCurveTo(6, -8, 15, -13); g.moveTo(-10, 6); g.lineTo(-16, -5); });
    line(g, p.rock2, 4, () => { g.moveTo(-17, 6); g.quadraticCurveTo(0, 0, 16, 3); });
    line(g, p.rock, 1.8, () => { g.moveTo(-14, 10); g.quadraticCurveTo(0, 5, 14, 7); });
  } else if (thing === 'stump') {
    // A crate, with a net over the corner
    oval(g, p.shade, 3, 16, 21, 6);
    box(g, p.trunk, -18, -12, 36, 29, 2);
    box(g, p.cloth2, -18, -18, 36, 13, 2);
    for (const y of [-2, 7]) box(g, p.cloth, -15, y, 30, 6, 1);
    line(g, p.teal, 1.8, () => { for (const i of [0, 1, 2]) { g.moveTo(2 + i * 6, -18); g.lineTo(6 + i * 5, 4); g.moveTo(1, -12 + i * 6); g.lineTo(19, -14 + i * 6); } });
  } else paintThing(g, thing, p, night, bike);
}

/** The river along the top, the dock's edge, and puddles, in tiles of 50. */
export function paintYardFloor(g: Ctx, c: Camp, p: Palette, seed: number) {
  const w = c.w * 50;
  box(g, p.teal, 0, 0, w, 50);
  g.save();
  g.globalAlpha = 0.5;
  for (let x = 12; x < w; x += 74) for (const [dx, y] of [[0, 12], [36, 25]])
    line(g, p.cream, 2, () => { g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + 6, y - 6, x + dx + 12, y); g.quadraticCurveTo(x + dx + 18, y + 6, x + dx + 24, y); });
  g.restore();
  box(g, p.trunk, 0, 38, w, 14);
  for (let x = 0; x < w; x += 25) box(g, p.cloth2, x + 1, 37, 23, 8, 1);
  const d = dice(seed, 'puddles');
  for (let i = 0; i < 9; i++) puddle(g, p, 60 + d.next() * (w - 120), 110 + d.next() * (c.h * 50 - 180), 13 + d.next() * 13);
}

// ---- The hatchback ----
// What moves from car to car (the next one is in src/suv-art.ts), each where it is on this one
/** Moose's heater, from outside. */
export function paintStovepipe(g: Ctx, p: Palette) {
  // Its stovepipe goes out at the back, and up
  line(g, p.ink, 5, () => { g.moveTo(-40, -36); g.lineTo(-47, -38); g.lineTo(-47, -64); });
  poly(g, p.ink, -54, -64, -47, -70, -40, -64);
  dot(g, 'rgba(255,246,220,.55)', -53, -69, 3.6);
  dot(g, 'rgba(255,246,220,.35)', -58, -72, 2.6);
}
/** The roof rack, with what's on it. */
export function paintLoad(g: Ctx, p: Palette) {
  // What's strapped on it: a suitcase, a crate and a spare tire
  box(g, '#7d2f2f', -31, -71, 16, 11, 2);
  box(g, p.cream, -26, -71, 2, 11);
  box(g, p.cloth2, -13, -74, 12, 14, 1);
  line(g, p.trunk, 1.6, () => { g.moveTo(-13, -69.5); g.lineTo(-1, -69.5); g.moveTo(-13, -65); g.lineTo(-1, -65); });
  box(g, p.ink, 1, -67, 15, 7, 3.5);
  line(g, p.metal, 3, () => { g.moveTo(-34, -60); g.lineTo(18, -60); for (const x of [-29, -9, 5]) { g.moveTo(x, -60); g.lineTo(x, -55); } });
}
/** Cumin's. */
export function paintMattress(g: Ctx, x: number, y: number, wide: number, tall: number) {
  box(g, '#d98d86', x, y, wide, tall, 2.5);
  for (let s = x + 3; s < x + wide - 2; s += 6) box(g, '#fff6dc', s, y, 2.4, tall);
}
/** By how many of its jobs are done: 1 the tires, 2 the battery, 3 the engine, 4 the doors and seats. Stands on y = 0, about 100 across, facing right. `fitted`: what's been added since, up to 74 tall. `inside` paints who's in it, behind the doors. With the sidecar it's 90 tall, and 114 with Wren up there (`riding`). */
export function paintCar(g: Ctx, p: Palette, done: number, fitted: readonly Fitting[] = [], inside?: () => void, riding = false) {
  const [body, rust] = ['#d08a3e', '#8d4a35'];
  oval(g, p.shade, 0, 0, 52, 6);
  if (fitted.includes('sidecar')) paintSidecar(g, p, riding); // on the far side
  if (fitted.includes('heater')) paintStovepipe(g, p);
  if (fitted.includes('rack')) paintLoad(g, p);
  if (fitted.includes('seat')) {
    // The mattress is longer than the car, so it sticks out the back, with a flag on it
    paintMattress(g, -61, -33, 20, 9);
    line(g, p.ink, 1.4, () => { g.moveTo(-59, -25); g.lineTo(-59, -14); });
    poly(g, p.red, -59, -24, -51, -20.5, -59, -16);
  }
  // The far side shows through, until it has doors
  shape(g, body, () => { g.moveTo(-49, -12); g.lineTo(-47, -32); g.lineTo(-37, -53); g.quadraticCurveTo(-35, -56, -30, -56); g.lineTo(4, -56); g.quadraticCurveTo(9, -56, 12, -52); g.lineTo(26, -34); g.lineTo(44, -30); g.quadraticCurveTo(50, -28, 50, -20); g.lineTo(50, -12); g.closePath(); });
  if (done < 4) {
    poly(g, p.ink, -40, -33, -32, -51, 5, -51, 19, -33, 14, -14, -17, -14, -20, -33);
    line(g, body, 3.5, () => { g.moveTo(-14, -52); g.lineTo(-17, -14); });
  } else {
    poly(g, p.cream, -40, -34, -32, -51, -17, -51, -17, -34);
    poly(g, p.cream, -13, -34, -13, -51, 5, -51, 19, -34);
    if (fitted.includes('seat')) {
      g.save();
      g.beginPath();
      g.moveTo(-40, -34); g.lineTo(-32, -51); g.lineTo(-17, -51); g.lineTo(-17, -34);
      g.clip();
      paintMattress(g, -42, -40, 26, 8);
      box(g, p.teal, -25, -45, 9, 6, 2.5); // and the pillow
      g.restore();
    }
    if (fitted.includes('heater')) poly(g, 'rgba(255,150,60,.5)', -40, -34, -32, -51, -17, -51, -17, -34); // the glow of it
    box(g, p.teal, -11, -44, 9, 10, 3); // seats
    inside?.();
    box(g, '#3f8a86', -16, -33, 33, 20, 3); // a door from some other car
    box(g, p.cream, -12, -28, 8, 3, 1.5);
  }
  if (done < 3) {
    // The hood's up, over nothing much
    poly(g, p.ink, 26, -34, 45, -30, 45, -23, 26, -25);
    line(g, body, 4.5, () => { g.moveTo(26, -35); g.lineTo(43, -51); });
    line(g, p.metal, 1.8, () => { g.moveTo(40, -30); g.lineTo(39, -47); });
  }
  for (const [x, y, r] of [[-43, -20, 5], [-37, -16, 4], [44, -15, 3.6], [22, -17, 3.4]]) dot(g, rust, x, y, r);
  box(g, p.metal, -52, -16, 9, 5, 2);
  box(g, p.metal, 43, -16, 10, 5, 2);
  dot(g, done > 1 ? '#ffe08a' : p.ink, 46.5, -24, 3.8);
  if (done > 1) poly(g, 'rgba(255,224,138,.35)', 49, -26, 66, -34, 66, -12, 49, -21);
  box(g, done > 1 ? p.red : p.ink, -49, -28, 4, 7, 1.5);
  for (const x of [-30, 31]) {
    shape(g, p.ink, () => g.arc(x, -11, 13, Math.PI, 0));
    if (!done) {
      box(g, p.rock2, x - 9, -7, 18, 7, 1); // on blocks
      box(g, p.rock, x - 7, -13, 14, 6, 1);
    } else {
      dot(g, p.ink, x, -9.5, 10.5);
      dot(g, p.rock2, x, -9.5, 5);
      dot(g, p.metal, x, -9.5, 2);
    }
  }
}

/** Moose looking out of its back window, painted over paintCar(). Once it has doors, there's glass in front of him. */
export function paintMooseInCar(g: Ctx, _: Palette, done: number) {
  g.save();
  g.beginPath();
  if (done < 4) { g.moveTo(-40, -33); g.lineTo(-31, -66); g.lineTo(-8, -66); g.lineTo(-17, -14); g.lineTo(-20, -33); }
  else { g.moveTo(-40, -34); g.lineTo(-32, -51); g.lineTo(-17, -51); g.lineTo(-17, -34); }
  g.closePath();
  g.clip();
  g.translate(-26.5, -39);
  g.scale(0.72, 0.72);
  mooseHead(g, false);
  g.restore();
  if (done >= 4) line(g, 'rgba(255,255,255,.45)', 2, () => { g.moveTo(-36, -36); g.lineTo(-29, -50); });
}

/** What each job adds, for its item card and the menu. In the order of CAR_JOBS, about 60 across. */
export const CAR_CARDS: ((g: Ctx, p: Palette) => void)[] = [
  (g, p) => {
    for (const [x, y] of [[-15, 13], [15, 13], [0, -13]]) {
      dot(g, p.ink, x, y, 16);
      dot(g, p.metal, x, y, 9.5);
      dot(g, p.rock2, x, y, 7);
      for (let i = 0; i < 5; i++) dot(g, p.metal, x + Math.cos(i * 1.257) * 4, y + Math.sin(i * 1.257) * 4, 1.2);
    }
  },
  (g, p) => {
    box(g, p.ink, -27, -14, 54, 38, 4);
    box(g, p.red, -27, -14, 54, 10, 4);
    for (const x of [-17, 17]) box(g, p.metal, x - 5, -23, 10, 10, 2);
    line(g, p.cream, 3, () => { g.moveTo(-21, -9); g.lineTo(-13, -9); g.moveTo(-17, -13); g.lineTo(-17, -5); g.moveTo(13, -9); g.lineTo(21, -9); });
    poly(g, p.gold, 5, 0, -9, 11, -1, 11, -5, 21, 9, 9, 1, 9);
  },
  (g, p) => {
    line(g, p.metal, 4, () => { g.moveTo(16, -16); g.quadraticCurveTo(30, -14, 28, 8); });
    box(g, p.rock, -20, -10, 40, 34, 3);
    for (const x of [-13, 0, 13]) box(g, p.rock2, x - 4, -6, 8, 20, 2);
    box(g, p.red, -23, -21, 46, 13, 4);
    for (const x of [-13, 0, 13]) box(g, p.ink, x - 2.5, -29, 5, 9, 1.5);
    dot(g, p.ink, -22, 13, 10);
    dot(g, p.gold, -22, 13, 6);
    dot(g, p.ink, 10, 21, 6);
    dot(g, p.gold, 10, 21, 3);
  },
  (g, p) => {
    // A door, and a seat with a spring out
    shape(g, p.teal, () => { g.moveTo(-31, 25); g.lineTo(-31, -4); g.lineTo(-21, -27); g.lineTo(2, -27); g.lineTo(2, 25); g.closePath(); });
    poly(g, p.ink, -26, -5, -18, -22, -3, -22, -3, -5);
    box(g, p.cream, -13, 2, 10, 4, 2);
    box(g, p.cloth, 20, -24, 11, 36, 5);
    box(g, p.cloth, 7, 9, 24, 13, 5);
    line(g, p.metal, 2, () => { g.moveTo(13, 9); g.lineTo(10, 6); g.lineTo(15, 4); g.lineTo(10, 1); g.lineTo(15, -1); });
  },
];
