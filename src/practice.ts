// Practice links for the end of a town. The rest of what a link can ask for is in src/save.ts.
import { TOWNS } from './rules/journey.ts';
import { practising, saveTrip, theTrip } from './save.ts';

const q = new URLSearchParams(location.search);

/** `?at=road&town=portland`: in the street with everything done, and someone waiting at the road out to clear it. */
export const atRoadOut = practising && q.get('at') === 'road';

/** `?at=town&town=bend&belt`: you clank down the street, and Wren makes the belt. */
export const askedForBelt = practising && q.has('belt');

/** `&cards=portland`, at Portland's camp: the postcard of the very town you're in hangs on the tent too, as if you'd just ridden on. Nothing of it is saved. */
export function hangPostcard() {
  const t = theTrip();
  if (!practising || !t || t.stops.length !== t.town || q.get('cards')?.toLowerCase() !== TOWNS[t.town].name.toLowerCase()) return;
  saveTrip({ ...t, stops: [...t.stops, { half: t.half, raids: t.raids }] });
}
