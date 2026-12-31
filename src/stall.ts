// Somebody in the street who sells something of their own, on the spot: Portland's battery seller. What's sold and when is in src/rules/shop.ts (STALL), and the words are in the town's file.
import { GOODS, type Ctx } from './art.ts';
import type { Person } from './people.ts';
import { pickMenu } from './pick-menu.ts';
import { isNight } from './rules/camp.ts';
import { buy, hearOf, knows, stallOf, WARES, wareState, type Ware } from './rules/shop.ts';
import type { Trip } from './rules/trip.ts';
import { change, saveTrip, theTrip } from './save.ts';
import { BATTERY_CELLAR } from './towns/portland.ts';

/** `x`, `y`, `tall` and `paint` are as for anyone in the street (Lounger in src/towns/index.ts). */
export type Stall = {
  id: Ware;
  /** Shown below them, as for a shop. */
  sign: string;
  who: Person;
  x: number; y: number; tall: number; paint: (g: Ctx) => void;
  name: string;
  /** What it does. It's also the first thing said, until you've heard it. `full`: when you can't carry more. */
  line: string; full: string;
  /** The next two are said in turn. */
  hello: string[];
  sold: string[];
  /** How many you have, in words. */
  have: (n: number) => string;
};

/** Who's out selling right now, or null. */
export const stallNow = (t: Trip): Stall | null => (stallOf(t).includes(BATTERY_CELLAR.id) && (!WARES[BATTERY_CELLAR.id].night || isNight(t.half)) ? BATTERY_CELLAR : null);

/** `next`: whose line is next (turns() in src/rules/street.ts). `bought`: runs after each. */
export function openStall(s: Stall, next: (who: string, lines: readonly string[]) => string, bought: () => void, hello?: string) {
  const trip = theTrip()!;
  const { scrap } = trip.stash;
  const { id } = s;
  const state = wareState(trip, id);
  const cost = WARES[id].scrap;
  const isNew = !knows(trip, id);
  const line = state === 'full' ? s.full : s.line;
  pickMenu(s.who, `You have ${scrap} scrap${trip.batteries ? ` · ${s.have(trip.batteries)}` : ''}`, [{
    name: s.name,
    price: `${cost} scrap`,
    line,
    paint: GOODS[id],
    action: state === 'full' ? "Can't carry more" : state === 'short' ? `You need ${cost - scrap} more scrap` : 'Buy it',
    buy: state === 'ready' ? () => {
      const got = buy(theTrip()!, id);
      if (!got) return;
      saveTrip(got);
      bought();
      openStall(s, next, bought, next(`${s.sign}: sold`, s.sold));
    } : null,
    fresh: isNew ? () => {} : undefined,
  }], 0, { hello: hello ?? (isNew ? line : next(s.sign, s.hello)), night: isNight(trip.half) });
  if (isNew) change({ looked: hearOf(trip, id) }); // there's only the one thing, and you've just been told
}
