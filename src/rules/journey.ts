// The towns along the way, where they really are. Only the ones that can be on the map so far (docs/JOURNEY.md has them all).
export type Place = { name: string; lat: number; lon: number };
export const TOWNS: Place[] = [
  { name: 'Forks', lat: 47.95, lon: -124.385 },
  { name: 'Aberdeen', lat: 46.975, lon: -123.815 },
];
export const HOME: Place = { name: 'St. Augustine', lat: 29.895, lon: -81.315 };

/** How far apart two places are in miles, as the crow flies. */
export function miles(a: Place, b: Place) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * 3959 * Math.asin(Math.sqrt(h));
}
