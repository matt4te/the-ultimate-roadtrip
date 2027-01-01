// The towns along the way: where they really are, and what each asks of you. Only the ones built so far (docs/JOURNEY.md has them all).
// Their looks and words are in src/towns/. The save holds a town's place in this list, so only add to the end.
import type { Vehicle } from './bike.ts';
import type { Goal } from './milestones.ts';
import type { Site } from './sites.ts';

export type Place = { name: string; lat: number; lon: number };
export type Town = Place & {
  /** What opens the road out, in the order it's listed. */
  goals: readonly Goal[];
  /** What the road takes. It's spent when you pack it. */
  supplies: { food: number; scrap: number };
  /** What the mechanic here works on (src/rules/bike.ts). */
  vehicle: Vehicle;
  /** Where you can raid. While a town has none, you can ride back to the one before (src/rules/travel.ts). */
  raids: readonly Site[];
  /** It has a street before it has any raids. */
  street?: true;
  /** Its camp is open along the top, to water or a view, where other camps have trees. */
  shore: boolean;
  /** A campfire by the tent (src/rules/camp.ts). Not where it always rains. */
  fire: boolean;
  /** Room is kept behind the car for the trailer it pulls from here on (`back` in src/rules/camp.ts). */
  trailer?: true;
  /** The camp is inside a barn: a car under a sheet stands in the middle, and the way out is along the top, with the campfire beside it (`door` in src/rules/camp.ts). */
  barn?: true;
  /** Instead of a tent there's a potato the size of a bus: three tiles wide, with its door in the middle one (`spud` in src/rules/camp.ts). */
  potato?: true;
  /** Its road out isn't built, so it stays blocked with every goal done. Take this away once it is. */
  noRoad?: true;
  /** Not finished: nobody can ride there, except on a practice link. Take this away to open it. */
  closed?: true;
};
export const TOWNS: readonly Town[] = [
  { name: 'Forks', lat: 47.95, lon: -124.385, goals: ['moose', 'bike', 'supplies'], supplies: { food: 10, scrap: 6 }, vehicle: 'bike', raids: ['gas', 'grocery'], shore: false, fire: true },
  { name: 'Aberdeen', lat: 46.975, lon: -123.815, goals: ['car', 'crank', 'supplies'], supplies: { food: 12, scrap: 8 }, vehicle: 'car', raids: ['cannery', 'sawmill'], shore: true, fire: false },
  { name: 'Astoria', lat: 46.188, lon: -123.831, goals: ['dog', 'room', 'supplies'], supplies: { food: 14, scrap: 10 }, vehicle: 'car', raids: ['docks', 'museum'], shore: true, fire: true },
  { name: 'Portland', lat: 45.52, lon: -122.68, goals: ['mechanic', 'sidecar', 'supplies'], supplies: { food: 16, scrap: 12 }, vehicle: 'car', raids: ['bookstore', 'workshop'], shore: false, fire: true },
  { name: 'Bend', lat: 44.058, lon: -121.315, goals: ['kettle', 'fuel', 'supplies'], supplies: { food: 16, scrap: 12 }, vehicle: 'car', raids: ['video', 'brewery'], shore: true, fire: true, trailer: true },
  { name: 'Burns', lat: 43.586, lon: -119.054, goals: ['newcar', 'power', 'supplies'], supplies: { food: 16, scrap: 12 }, vehicle: 'car', raids: ['dance', 'farm'], street: true, shore: true, fire: true, trailer: true, barn: true },
  { name: 'Boise', lat: 43.615, lon: -116.202, goals: ['launcher', 'supplies'], supplies: { food: 16, scrap: 12 }, vehicle: 'car', raids: [], shore: true, fire: true, trailer: true, potato: true, closed: true },
];
/** There's a street to walk into: a town with raids always has one. */
export const hasStreet = (town: number) => !!TOWNS[town].street || TOWNS[town].raids.length > 0;
/** The stop after the last town, while it's only a place on the map. Once it has a camp, it moves into TOWNS, and this is null or the one after it. */
export const AHEAD: Place | null = { name: 'Twin Falls', lat: 42.563, lon: -114.461 };
/** What comes after a town, by its place in TOWNS. */
export const placeAfter = (town: number): Place | null => TOWNS[town + 1] ?? (town === TOWNS.length - 1 ? AHEAD : null);
/** The furthest town there's a way to. Closed ones always come last. */
export const LAST_OPEN = TOWNS.filter((t) => !t.closed).length - 1;
export const HOME: Place = { name: 'St. Augustine', lat: 29.895, lon: -81.315 };

/** How far apart two places are in miles, as the crow flies. */
export function miles(a: Place, b: Place) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * 3959 * Math.asin(Math.sqrt(h));
}
