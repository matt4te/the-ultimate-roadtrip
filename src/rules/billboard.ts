// The road out of Burns: a billboard by the road, its shade across it, and who sleeps in that. Rules only, no visuals. The scene is src/scenes/Shade.ts.
// Places are `x`, across the screen from 0 to 1, and `d`, from the horizon (0) down to where your car stands (1).
// By day the shade moves as the sun does, and they stay in it, asleep. By night there's no shade to follow: they lie in a heap until the sun comes up, and go where it's warm.

export type Spot = { x: number; d: number };
/** Half the road's width, and its middle. */
export const ROAD = { mid: 0.64, half: (d: number) => 0.03 + 0.24 * d };
/** Where the billboard stands, and how near its shade comes. */
export const BOARD = { from: 0.06, to: 0.53, d: 0.1, reach: 0.55 };
/** How far along the day is at each step: as you get there, after doing nothing once and twice, and once the road is clear. */
export const HOURS = [0, 0.28, 0.55, 1] as const;
/** As the sun comes up, low, the shade is as long as it gets, and lies right where they do. */
export const DAWN = -0.45;

/** How far to the right its near end is. The sun goes the other way. */
const lean = (hour: number) => 0.3 - 0.44 * hour;
/** In the shade: `u` from its left side to its right, `v` from the foot of the billboard to its near end. */
export function inShade(hour: number, u: number, v: number): Spot {
  const wide = (BOARD.to - BOARD.from) * (1 + 0.15 * v);
  return { x: BOARD.from + lean(hour) * v + wide * u, d: BOARD.d + (BOARD.reach - BOARD.d) * v };
}
/** Whether somebody there is in it. */
export function isShaded(hour: number, { x, d }: Spot) {
  const v = (d - BOARD.d) / (BOARD.reach - BOARD.d);
  if (v < 0 || v > 1) return false;
  return x >= inShade(hour, 0, v).x && x <= inShade(hour, 1, v).x;
}
export const onRoad = ({ x, d }: Spot) => Math.abs(x - ROAD.mid) < ROAD.half(d);

/** Who sleeps where in the shade, a row at a time from the far end. The last one sleeps through its moving away. */
const BEDS: readonly [number, number][] = [
  [0.2, 0.36], [0.44, 0.32], [0.68, 0.37], [0.91, 0.33],
  [0.3, 0.66], [0.51, 0.62], [0.72, 0.67], [0.92, 0.62],
  [0.38, 0.95], [0.57, 0.91], [0.75, 0.96], [0.93, 0.92],
];
export const SLEEPERS = BEDS.length;
export const bed = (i: number, hour: number) => inShade(hour, ...BEDS[i]);
/** At night they lie closer, in the middle of the road. */
export function heap(i: number): Spot {
  const { x, d } = bed(i, 0);
  return { x: ROAD.mid - 0.03 + (x - ROAD.mid + 0.03) * 0.66, d: 0.45 + (d - 0.45) * 0.8 };
}
/** And where each of them stands in the first sun, beside the road. */
const SUNNY: readonly [number, number][] = [
  [0.05, 0.32], [0.14, 0.3], [0.23, 0.33],
  [0.07, 0.45], [0.17, 0.43], [0.27, 0.46], [0.36, 0.43],
  [0.05, 0.58], [0.14, 0.6], [0.23, 0.57], [0.32, 0.6], [0.4, 0.57],
];
export const sunny = (i: number): Spot => ({ x: SUNNY[i][0], d: SUNNY[i][1] });
