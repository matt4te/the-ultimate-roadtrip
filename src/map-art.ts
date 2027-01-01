// The map the road out leads to: the coast around you up close, and the whole country in small. Flat shapes, in the style of src/art.ts.
// Places are given as they are in the world, in degrees: north, then west (as a minus). The coasts are simplified by eye.
import { box, dot, line, oval, pine, poly, shape, type Ctx, type Palette } from './art.ts';
import { HOME, placeAfter, TOWNS, type Place } from './rules/journey.ts';

type Pts = readonly (readonly [number, number])[];
export type Project = (lat: number, lon: number) => [number, number];
const NARROW = 0.68; // a degree west is this much of a degree north, up here

/** The Olympic Peninsula and on down to the Columbia. */
const LAND: Pts = [
  [48.38, -124.72], [48.25, -124.26], [48.16, -123.7], [48.13, -123.42], [48.18, -123.12], [48.08, -123.02], [48.14, -122.77], [47.92, -122.62], [47.6, -122.48], [47.3, -122.5], [47.1, -122.7], [47, -121], [47, -113], [41, -113], [41, -124.3], [42.84, -124.55], [43.6, -124.2], [44.3, -124.11], [44.65, -124.06], [45, -124.01], [45.33, -123.97],
  [45.75, -123.97], [45.99, -123.93], [46.18, -123.98], [46.2, -123.8], [46.16, -123.4], [46.25, -123.45], [46.27, -123.75], [46.28, -124.06], [46.64, -124.06], [46.74, -124.09],
  [46.9, -124.12], [46.94, -124.17], [47.23, -124.22], [47.35, -124.29], [47.54, -124.35], [47.71, -124.41], [47.77, -124.48], [47.91, -124.64], [48.16, -124.73],
];
const VANCOUVER: Pts = [[48.31, -123.55], [48.4, -123.9], [48.55, -124.42], [48.72, -125.1], [50, -126.5], [50, -123], [48.75, -123.35], [48.41, -123.3]];
const EAST: Pts = [[50, -122.5], [48.4, -122.55], [48.1, -122.35], [47.6, -122.34], [47.25, -122.4], [47, -121], [50, -121]];
/** Willapa Bay, and the harbor Aberdeen is on. */
const BAYS: Pts[] = [[[46.71, -124.2], [46.72, -123.95], [46.66, -123.88], [46.42, -123.96], [46.44, -124.02], [46.64, -124.03], [46.66, -124.2]], [[46.94, -124.25], [47.0, -124.08], [46.985, -123.86], [46.95, -123.84], [46.88, -124.02], [46.905, -124.25]]];
/** The road out of each town, in the order of TOWNS: to the next one, or off toward the one after for the last. */
const ROADS: Pts[] = [
  [[47.95, -124.385], [47.86, -124.22], [47.78, -124.28], [47.71, -124.37], [47.6, -124.32], [47.53, -124.28], [47.55, -124.08], [47.46, -123.88], [47.23, -123.97], [47.03, -123.92], [46.975, -123.815]],
  [[46.975, -123.815], [46.82, -123.68], [46.67, -123.74], [46.5, -123.82], [46.36, -123.76], [46.285, -123.87], [46.188, -123.831]],
  [[46.188, -123.831], [46.12, -123.6], [46.13, -123.3], [46.05, -122.92], [45.85, -122.82], [45.55, -122.68]],
  [[45.52, -122.68], [45.42, -122.3], [45.37, -122.05], [45.28, -121.72], [45.08, -121.52], [44.8, -121.22], [44.55, -121.15], [44.27, -121.17], [44.058, -121.315]],
  [[44.058, -121.315], [43.97, -121.0], [43.82, -120.6], [43.73, -120.2], [43.6, -119.75], [43.56, -119.35], [43.586, -119.054]],
  [[43.586, -119.054], [43.72, -118.6], [43.78, -118.1], [43.75, -117.65], [43.98, -117.24], [44.02, -116.95], [43.8, -116.62], [43.66, -116.4], [43.615, -116.202]],
  [[43.615, -116.202], [43.45, -116.0], [43.14, -115.69], [43.0, -115.2], [42.95, -114.95], [42.78, -114.7], [42.563, -114.461]],
];
/** Where the road past the next town fades out, by the town you're in. */
const FADES: Pts = [[46.45, -123.815], [46.1, -122.95], [45.28, -121.9], [43.8, -120.55], [43.77, -118.2], [43.1, -115.5]];
/** The Columbia, further up than the coast shows. */
const COLUMBIA: Pts = [[46.205, -123.44], [46.15, -123.25], [46.14, -123.05], [46.05, -122.88], [45.85, -122.79], [45.65, -122.76], [45.6, -122.5], [45.56, -122.2], [45.7, -121.8], [45.7, -121.2], [45.65, -120.7], [45.8, -120], [45.93, -119.2], [46, -118.5]];
const PEAKS: [number, number, number][] = [[47.98, -123.62, 0.8], [47.93, -123.3, 0.75], [47.68, -123.32, 0.85], [47.8, -123.72, 1.25], [47.72, -123.52, 1],
  [45.37, -121.7, 1.7], [44.67, -121.8, 1.3], [44.17, -121.79, 1], [44.03, -121.72, 1.1], [43.95, -121.85, 0.9]]; // and the Cascades: Hood, Jefferson and the Sisters
const WOODS: [number, number][] = [
  [48.2, -124.5], [48.08, -124.5], [48.09, -124.18], [48.04, -123.95], [47.72, -124.08], [47.64, -123.88], [47.5, -123.6], [47.4, -123.42], [47.38, -124.12], [47.28, -123.75], [47.17, -123.5], [47.3, -123.2], [47.1, -123.7], [47.1, -123.2], [47.13, -124.09],
  [46.85, -123.42], [46.98, -122.98], [46.72, -123.5], [46.6, -123.2], [46.8, -123.05], [46.45, -123.55], [46.38, -123.2], [47.62, -122.68], [47.95, -122.9], [46.05, -123.5], [47.45, -122.75], [46.55, -122.8],
  [45.93, -123.75], [45.98, -123.25], [45.86, -123.5], [46.36, -122.9], [45.84, -123.12],
  [45.6, -123.7], [45.52, -123.35], [45.3, -123.6], [45.12, -123.75], [45.24, -122.95], [45.05, -123.3], [45.3, -122.35], [44.92, -122.6], [44.85, -123.55], [45.75, -122.45],
  [45.12, -122.35], [44.85, -122.2], [44.6, -122.35], [44.4, -122.1], [44.2, -122.4], [44, -122.2], [44.5, -122.8], [43.8, -122.6], [43.75, -121.95], [44.95, -121.85],
];
/** Past the mountains it's dry, and there's sagebrush instead. */
const SAGE: [number, number][] = [[45.4, -121.15], [45.2, -120.95], [44.95, -120.8], [44.7, -120.85], [44.45, -120.75], [44.2, -120.8], [43.9, -121.05], [43.8, -120.7], [45.45, -120.6], [44.1, -120.4], [43.6, -121.3], [44.9, -120.4],
  [43.95, -120.2], [43.45, -120.7], [43.35, -120.1], [43.85, -119.7], [43.3, -119.5], [44.05, -119.3], [43.85, -118.75], [43.35, -118.8], [44.3, -119.8], [43.1, -119.2], [42.95, -120.4], [43.6, -118.4],
  [42.72, -119.65], [42.5, -118.65], [42.35, -120.25], [42.62, -120.95], [42.2, -119.3], [44.95, -119.65], [44.62, -119.15], [44.75, -118.45], [45.25, -118.8],
  [43.4, -118], [44.15, -117.9], [43.1, -117.5], [43.5, -117.2], [42.8, -118.1], [44.4, -117.4], [43.25, -116.7], [42.9, -116.3], [44.25, -116.4], [43.95, -115.9], [43.3, -115.7], [42.6, -117], [44.6, -116.9]];

/** Fits the map to a frame, with the town you're in (by its place in TOWNS), the next one, and the sea around them. */
export function projection(x: number, y: number, w: number, h: number, town: number): { at: Project; k: number } {
  // What's in the middle
  const next = placeAfter(town) ?? TOWNS[town];
  const apart = (next.lon - TOWNS[town].lon) * NARROW;
  if (apart > 1.1) { // a long way east: you on the left, and it on the right, with room for its name
    const [left, right] = [0.14, 0.7];
    const k = Math.min(h / 1.6, (w * (right - left)) / apart);
    return { k, at: (lat, lon) => [x + w * left + (lon - TOWNS[town].lon) * NARROW * k, y + h * 0.5 - (lat - (TOWNS[town].lat + next.lat) / 2) * k] };
  }
  const north = town ? (TOWNS[town].lat + next.lat) / 2 : 47.42;
  const west = next === TOWNS[town] ? next.lon + 0.35 : next.lon > -123.2 ? next.lon - (next.lon > -122 ? 0.55 : 0.43) : -123.98; // the coast, until the road goes inland. Then there's room for the names of both
  const k = Math.min(h / Math.max(1.6, Math.abs(TOWNS[town].lat - next.lat) + 0.6), w / (2.05 * NARROW)); // farther out when the next one is a long way north or south
  return { k, at: (lat, lon) => [x + w * 0.5 + (lon - west) * NARROW * k, y + h * 0.5 - (lat - north) * k] };
}

const flat = (pts: Pts, at: Project) => pts.flatMap(([a, b]) => at(a, b));
function curve(g: Ctx, pts: [number, number][]) {
  g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  g.lineTo(...pts[pts.length - 1]);
}

/** The close-up, in a frame. `u` is the size of a screen pixel. */
export function paintMap(g: Ctx, x: number, y: number, w: number, h: number, u: number, p: Palette, night: boolean, town: number) {
  const { at, k } = projection(x, y, w, h, town);
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, 16 * u);
  g.clip();
  g.fillStyle = p.teal;
  g.fillRect(x, y, w, h);
  // Shallows, then the land
  g.save();
  g.globalAlpha = night ? 0.1 : 0.16;
  for (const wide of [0.16, 0.08]) for (const l of [LAND, VANCOUVER, EAST]) line(g, p.cream, wide * k, () => { const [first, ...rest] = l; g.moveTo(...at(...first)); for (const s of rest) g.lineTo(...at(...s)); g.closePath(); });
  g.restore();
  poly(g, p.floor, ...flat(LAND, at));
  for (const l of [VANCOUVER, EAST]) poly(g, p.floor2, ...flat(l, at));
  for (const b of BAYS) poly(g, p.teal, ...flat(b, at));
  line(g, p.teal, 0.045 * k, () => curve(g, COLUMBIA.map((s) => at(...s))));
  // Waves
  for (const [a, b] of [[47.62, -124.85], [47.3, -124.62], [46.98, -124.5], [46.62, -124.4], [47.95, -125.05], [46.85, -124.78], [48.3, -124.05], [48.05, -124.9], [46.3, -124.55], [46.05, -124.3], [45.9, -124.7], [45.6, -124.2], [45.2, -124.25]]) {
    const [wx, wy] = at(a, b);
    const r = 5 * u;
    g.save();
    g.globalAlpha = 0.45;
    line(g, p.cream, 1.6 * u, () => { g.moveTo(wx - 2 * r, wy); g.quadraticCurveTo(wx - r, wy - r, wx, wy); g.quadraticCurveTo(wx + r, wy + r, wx + 2 * r, wy); });
    g.restore();
  }
  // Something's tail, off the coast
  const [tx, ty] = at(47.42, -124.78);
  g.save();
  g.translate(tx, ty);
  g.scale(u * 0.8, u * 0.8);
  shape(g, p.near, () => { g.moveTo(-3, 4); g.quadraticCurveTo(-3, -8, -18, -16); g.quadraticCurveTo(-5, -19, 0, -11); g.quadraticCurveTo(5, -19, 18, -16); g.quadraticCurveTo(3, -8, 3, 4); });
  oval(g, p.cream, 0, 5, 10, 1.8);
  g.restore();
  // The Olympics, and the Cascades
  for (const [a, b, size] of [...PEAKS].sort((q, r) => r[0] - q[0])) {
    const [mx, my] = at(a, b);
    const s = size * k * 0.13;
    poly(g, p.far, mx - s, my + s * 0.7, mx, my - s * 0.8, mx + s, my + s * 0.7);
    poly(g, p.mid, mx, my - s * 0.8, mx + s, my + s * 0.7, mx + s * 0.15, my + s * 0.7);
    poly(g, p.cream, mx, my - s * 0.8, mx + s * 0.3, my - s * 0.35, mx + s * 0.08, my - s * 0.45, mx - s * 0.1, my - s * 0.28, mx - s * 0.3, my - s * 0.35);
  }
  WOODS.forEach(([a, b], i) => pine(g, i % 2 ? p.leaf : p.leaf2, ...at(a, b), k * (0.11 + (i % 3) * 0.015)));
  for (const [a, b] of SAGE) {
    const [sx, sy] = at(a, b);
    line(g, p.leaf2, 0.012 * k, () => { for (const [dx, dy] of [[-0.03, -0.028], [0, -0.045], [0.03, -0.028]]) { g.moveTo(sx, sy); g.lineTo(sx + dx * k, sy + dy * k); } });
  }
  // The road: broken for what you haven't driven, and fading where nobody can say
  const dashed = (pts: Pts, color: string, width: number) => {
    g.setLineDash([8 * u, 8 * u]);
    line(g, color, width, () => curve(g, pts.map((s) => at(...s))));
    g.setLineDash([]);
  };
  for (const road of ROADS.slice(0, town + 1)) {
    line(g, p.road, 7 * u, () => curve(g, road.map((s) => at(...s))));
    dashed(road, p.line, 2.5 * u);
  }
  const beyond = TOWNS[town + 1]?.closed ? undefined : ROADS[town + 1]; // nobody knows yet what's past a town that isn't open
  if (!beyond) return g.restore();
  const [from, to] = [at(...beyond[0]), at(...FADES[town])];
  const fade = document.createElement('canvas').getContext('2d')!.createLinearGradient(...from, ...to);
  fade.addColorStop(0, p.road);
  fade.addColorStop(1, `${p.road}00`);
  g.strokeStyle = fade;
  g.lineWidth = 7 * u;
  g.beginPath();
  curve(g, beyond.map((s) => at(...s)));
  g.stroke();
  g.restore();
}

/** A town on the map: where you are, or somewhere still to come. */
export function paintPin(g: Ctx, x: number, y: number, u: number, p: Palette, here: boolean) {
  dot(g, p.cream, x, y, 10 * u);
  dot(g, p.red, x, y, 7.5 * u);
  if (!here) dot(g, p.cream, x, y, 4 * u);
}

/** It always rains in Aberdeen. */
export function paintCloud(g: Ctx, p: Palette) {
  for (const x of [-12, -2, 8]) line(g, p.cream, 2, () => { g.moveTo(x, 10); g.lineTo(x - 4, 19); });
  for (const [x, y, r] of [[-12, 0, 8], [0, -5, 11], [12, 0, 8]]) dot(g, p.rock, x, y, r);
  box(g, p.rock, -20, -1, 40, 9, 4.5);
}

const USA: Pts = [
  [48.4, -124.7], [49, -123], [49, -95.2], [48, -89.6], [46.6, -90.5], [46.5, -84.5], [45.8, -84.8], [43, -86.4], [41.7, -87.4], [43, -82.5], [41.6, -83.2], [42.8, -79], [43.5, -76.5], [45, -74.8], [45, -71.5], [47.4, -69], [47.2, -67.8], [44.8, -67],
  [43.5, -70.4], [41.6, -70.3], [40.8, -73.2], [39, -74.8], [36.9, -76], [35.2, -75.6], [33.9, -78], [32, -81], [30.4, -81.4], [28.4, -80.6], [26.8, -80], [25.2, -80.5], [26, -81.8], [28, -82.8], [30, -84], [30.3, -87.5], [29.2, -89.5], [29.7, -93.8], [28.2, -96.8], [25.9, -97.2],
  [27.6, -99.5], [29.8, -101.5], [29, -103.2], [31.8, -106.5], [31.3, -111], [32.5, -114.8], [32.5, -117.1], [34, -118.5], [34.5, -120.6], [37.8, -122.5], [40.4, -124.4], [43, -124.5], [46.2, -124],
];
/** The whole country, `w` by `h`: you, and home. */
export function paintCountry(g: Ctx, w: number, h: number, p: Palette, you: Place) {
  const at: Project = (lat, lon) => [((lon + 125.5) / 59.5) * w, ((49.8 - lat) / 25.4) * h];
  poly(g, p.floor, ...flat(USA, at));
  const [a, b] = [at(you.lat, you.lon), at(HOME.lat, HOME.lon)];
  g.setLineDash([3, 3.5]);
  line(g, p.road, 1.6, () => { g.moveTo(...a); g.quadraticCurveTo(w * 0.45, h * 0.62, ...b); });
  g.setLineDash([]);
  dot(g, p.red, a[0] + 1, a[1] + 1, 3.6);
  // A little house for Dad
  const [x, y] = b;
  box(g, p.red, x - 5, y - 4, 10, 8);
  poly(g, p.cream, x - 7.5, y - 3, x, y - 10, x + 7.5, y - 3);
  dot(g, '#ffcf73', x, y + 0.5, 1.8);
}
