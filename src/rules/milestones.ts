// What each town asks of you before the road out opens (src/rules/journey.ts says which). In any order, and each is done for good.
import { JOBS } from './bike.ts';
import { YOURS } from './cumin.ts';
import { LAST_OPEN, TOWNS } from './journey.ts';
import { WON_OVER } from './moose.ts';
import { carGoes } from './suv.ts';
import type { Trip } from './trip.ts';
import { RIDDEN } from './wren.ts';

export type Goal = 'moose' | 'bike' | 'car' | 'crank' | 'dog' | 'room' | 'mechanic' | 'sidecar' | 'kettle' | 'fuel' | 'newcar' | 'power' | 'launcher' | 'supplies';

/** The game ends here for now: the next town can't be reached. */
export const endOfTheRoad = (t: Trip) => t.town === LAST_OPEN;
/** For a town that opens before it can be finished: goals that nothing in the game can do yet. The road stays blocked in a town that asks for one. `launcher`: in Boise, until its raids are in. */
const LATER: readonly Goal[] = ['launcher'];
/** Not listed until it comes up: until then it would give away that the new car won't start. What it hides isn't done either, since 'newcar' only is once you've tried to start it. */
const isSecret = (t: Trip, id: Goal) => id === 'power' && !t.dead;
/** Or all its goals can be done, but its road out isn't built (`noRoad` in src/rules/journey.ts). None is like that now. */
export const canFinish = (t: Trip) => !TOWNS[t.town].noRoad && !TOWNS[t.town].goals.some((id) => LATER.includes(id));

export const suppliesFor = (t: Trip) => TOWNS[t.town].supplies;
/** You've been further than this town, so its road stays open. `packed` and `opened` are about the furthest one. */
export const movedOn = (t: Trip) => t.town < t.reached;
export const isPacked = (t: Trip) => movedOn(t) || t.packed;
/** You've seen the card that says the road is open, or in Astoria, watched Cumin clear it. */
export const hasOpened = (t: Trip) => movedOn(t) || t.opened;

/** In the order they're listed. `n` of `of`: how far along each one is. */
export function milestones(t: Trip): { id: Goal; n: number; of: number; done: boolean }[] {
  const along: Record<Goal, [number, number]> = {
    moose: [t.moose, WON_OVER], bike: [t.bike, JOBS.bike.length], car: [t.car, JOBS.car.length], crank: [t.crank ? 1 : 0, 1], dog: [t.cumin, YOURS], room: [t.fitted.includes('seat') ? 1 : 0, 1],
    mechanic: [t.wren, RIDDEN], sidecar: [t.fitted.includes('sidecar') ? 1 : 0, 1],
    kettle: [t.kettle ? 1 : 0, 1],
    fuel: [t.fueled ? 1 : 0, 1],
    newcar: [t.dead ? 1 : 0, 1], // built, and everybody has been in it
    power: [Number(t.panel) + Number(carGoes(t)), 2], // the panel is home, and it's on the sidecar, so the car goes
    launcher: [0, 1], // Boise's, once Wren can build it
    supplies: [isPacked(t) ? 1 : 0, 1],
  };
  return TOWNS[t.town].goals.filter((id) => !isSecret(t, id)).map((id) => {
    const [n, of] = along[id];
    return { id, n, of, done: n >= of };
  });
}
export const goalsDone = (t: Trip) => milestones(t).filter((m) => m.done).length;
export const allDone = (t: Trip) => milestones(t).every((m) => m.done);
export const roadOpen = (t: Trip) => allDone(t) && !TOWNS[t.town].noRoad;

export const canPack = (t: Trip) => !isPacked(t) && t.stash.food >= suppliesFor(t).food && t.stash.scrap >= suppliesFor(t).scrap;
/** Packs the supplies, or null if you're short of something or it's done already. */
export function pack(t: Trip): Trip | null {
  if (!canPack(t)) return null;
  const { food, scrap } = suppliesFor(t);
  return { ...t, packed: true, stash: { ...t.stash, food: t.stash.food - food, scrap: t.stash.scrap - scrap } };
}
