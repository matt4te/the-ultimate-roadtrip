// What each town asks of you before the road out opens (src/rules/journey.ts says which). In any order, and each is done for good.
import { JOBS } from './bike.ts';
import { YOURS } from './cumin.ts';
import { TOWNS } from './journey.ts';
import { WON_OVER } from './moose.ts';
import type { Trip } from './trip.ts';

export type Goal = 'moose' | 'bike' | 'car' | 'crank' | 'dog' | 'room' | 'supplies';

/** Astoria's: nobody can do this yet. Take it out, and count it in milestones(), once it's built. */
export const NOT_BUILT: readonly Goal[] = ['room'];
/** The game ends here for now: the road out needs something that isn't built. */
export const endOfTheRoad = (t: Trip) => TOWNS[t.town].goals.some((g) => NOT_BUILT.includes(g));

export const suppliesFor = (t: Trip) => TOWNS[t.town].supplies;
/** You've been further than this town, so its road stays open. `packed` and `opened` are about the furthest one. */
export const movedOn = (t: Trip) => t.town < t.reached;
export const isPacked = (t: Trip) => movedOn(t) || t.packed;
/** You've seen the card that says the road is open. */
export const hasOpened = (t: Trip) => movedOn(t) || t.opened;

/** In the order they're listed. `n` of `of`: how far along each one is. */
export function milestones(t: Trip): { id: Goal; n: number; of: number; done: boolean }[] {
  const along: Record<Goal, [number, number]> = {
    moose: [t.moose, WON_OVER], bike: [t.bike, JOBS.bike.length], car: [t.car, JOBS.car.length], crank: [t.crank ? 1 : 0, 1], dog: [t.cumin, YOURS], room: [0, 1], // NOT_BUILT
    supplies: [isPacked(t) ? 1 : 0, 1],
  };
  return TOWNS[t.town].goals.map((id) => {
    const [n, of] = along[id];
    return { id, n, of, done: n >= of };
  });
}
export const goalsDone = (t: Trip) => milestones(t).filter((m) => m.done).length;
export const roadOpen = (t: Trip) => milestones(t).every((m) => m.done);

export const canPack = (t: Trip) => !isPacked(t) && t.stash.food >= suppliesFor(t).food && t.stash.scrap >= suppliesFor(t).scrap;
/** Packs the supplies, or null if you're short of something or it's done already. */
export function pack(t: Trip): Trip | null {
  if (!canPack(t)) return null;
  const { food, scrap } = suppliesFor(t);
  return { ...t, packed: true, stash: { ...t.stash, food: t.stash.food - food, scrap: t.stash.scrap - scrap } };
}
