// Practice links for the end of a town. The rest of what a link can ask for is in src/save.ts.
import { TOWNS } from './rules/journey.ts';
import { practising, saveTrip, theTrip } from './save.ts';

const q = new URLSearchParams(location.search);

/** `?at=road&town=portland`: in the street with everything done, and someone waiting at the road out to clear it. */
export const atRoadOut = practising && q.get('at') === 'road';

/** `?at=town&town=bend&belt`: you clank down the street, and Wren makes the belt. */
export const askedForBelt = practising && q.has('belt');

/** `?at=ride&town=astoria&tap`: the ride as it was before you drove there yourself, to tap through. */
export const askedToTap = practising && q.has('tap');
/** `&from=800`: that many meters down the road already. The ride's own trick starts at 790, on the way to Bend at 940, and to Burns at 1090. */
export const driveFrom = practising ? Math.max(0, Number(q.get('from')) || 0) : 0;

/** `?at=title&town=astoria`: the title screen, with the vehicle that trip has. */
export const askedForTitle = practising && q.get('at') === 'title';

/** `&cards=portland`, at Portland's camp: the postcard of the very town you're in hangs on the tent too, as if you'd just ridden on. Nothing of it is saved. */
export function hangPostcard() {
  const t = theTrip();
  if (!practising || !t || t.stops.length !== t.town || q.get('cards')?.toLowerCase() !== TOWNS[t.town].name.toLowerCase()) return;
  saveTrip({ ...t, stops: [...t.stops, { half: t.half, raids: t.raids }] });
}
