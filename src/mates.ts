// Who comes along on a raid: a row of faces on its card, with what whoever you pick is good for right now, and what whoever stays home says about it.
// To add someone: their id in MATES (src/rules/trip.ts), a face, a name and a line for each site here.
import { paintHero, paintMoose, sheet, type Ctx } from './art.ts';
import { STAYS } from './cumin.ts';
import { cuminHead } from './cumin-art.ts';
import { helmetOn } from './rules/bike.ts';
import { isNight } from './rules/camp.ts';
import { CHARGES, FLAT } from './rules/hound.ts';
import type { Site } from './rules/sites.ts';
import { mateOf, matesOf, type Mate, type Trip } from './rules/trip.ts';
import { change, theTrip } from './save.ts';
import { el } from './ui.ts';

const NAMES: Record<Mate, string> = { moose: 'Moose', cumin: 'Cumin', nobody: 'Nobody' };

export function face(who: Mate, trip: Trip) {
  const paint: Record<Mate, (g: Ctx) => void> = {
    moose: (g) => (g.translate(28, 41), g.scale(1.5, 1.5), paintMoose(g)),
    cumin: (g) => (g.translate(28, 30), g.scale(1.35, 1.35), cuminHead(g, 'happy', helmetOn(trip))),
    nobody: (g) => (g.translate(28, 45), g.scale(1.45, 1.45), paintHero(g, trip.look)),
  };
  return sheet(56, 56, 2, paint[who]);
}

/** What they're good for there, right now. */
function goodFor(who: Mate, site: Site, night: boolean) {
  if (who === 'nobody') return 'Just you. Quiet, at least.';
  if (who === 'moose') {
    if (site === 'museum') return night ? 'Moose can tell which are real, a few steps off. And he fits between the bars, for one thing.' : 'Moose fits between the bars of the cells, for one thing.';
    const eyes = night ? ' And he sees farther than your flashlight.' : '';
    if (site === 'docks') return `One boat has drifted out of reach. Moose can jump it.${eyes}`;
    if (site === 'cannery') return `Moose can slip into one sealed crate, without a sound.${eyes}`;
    if (site === 'bookstore') return `Nothing to slip into here. Moose has opinions about the cat section, though.${eyes}`;
    if (site === 'video') return `Moose had a couch once, and a show. He won't bolt at a TV, or at a tape rewinding.${eyes}`;
    if (site === 'brewery') return `Moose has heard there's foam in there. He'd like it known that he's against it.${eyes}`;
    if (site === 'farm') return `Moose is an expert on warm spots. He says these zombies are amateurs.${eyes}`;
    if (site === 'dance') return `Moose doesn't dance. Nobody in there will mind him, and he minds everybody.${eyes}`;
    if (site === 'workshop') return `Moose steps around every trap in there, and looks at you as if that were easy.${eyes}`;
    return `Moose can slip into the ${site === 'sawmill' ? 'office' : 'stock room'} for one thing.${eyes}`;
  }
  const nose = site === 'museum' ? ' He whines at figures that are real.' : '';
  if (site === 'dance' && night) return 'Cumin is no dancer, and nobody has told him. Too happy to be scared on the floor, he still whines at whoever isn\'t dancing. For one food, he\'ll charge, once.';
  if (night) return `Cumin whines when a zombie is close${site === 'museum' ? ', or a figure is real' : ''}. For one food you find in there, he'll charge, once.`;
  return `Cumin charges ${CHARGES.day === 2 ? 'twice' : `${CHARGES.day} times`}, and zombies in his way go flat for ${FLAT} turns. It's loud.${site === 'docks' ? ' Sea lions make way.' : site === 'workshop' ? ' He sets off every trap in his way.' : site === 'video' ? ' Whoever is watching TV goes flat too, then goes back to it.' : site === 'farm' ? ' Dozing ones too, and then they go back to their nap.' : site === 'brewery' ? ' In foam, too.' : site === 'dance' ? ' Right through the line, too.' : nose}`;
}

/** What whoever stays home says. Alone, it's Moose who has an opinion. */
function staying(who: Mate, trip: Trip, night: boolean) {
  const time = night ? 'night' : 'day';
  if (who === 'nobody') return `Moose: ${STAYS.alone[time]}`;
  if (who === 'cumin') return `Moose: ${STAYS.moose[time]}`;
  return matesOf(trip).includes('cumin') ? `Cumin: ${STAYS.cumin[time]}` : '';
}

/** The row, or null while there's nobody to pick. A pick is kept at once. `tip`: something Moose has to say first, whoever comes. */
export function pickMate(site: Site, tip: string | null = null) {
  const all = matesOf(theTrip()!);
  if (!all.length) return null;
  const about = el('p');
  const says = el('p', { class: 'stays' });
  about.setAttribute('aria-live', 'polite');
  const faces = all.map((who) => {
    const b = el('button', { class: 'face', click: () => (change({ mate: who }), update()) }, face(who, theTrip()!), el('span', { text: NAMES[who] }));
    return [who, b] as const;
  });
  const update = () => {
    const trip = theTrip()!;
    const picked = mateOf(trip);
    const night = isNight(trip.half);
    for (const [who, b] of faces) b.setAttribute('aria-pressed', String(who === picked));
    about.textContent = goodFor(picked, site, night);
    says.textContent = tip ? `Moose: ${tip}` : staying(picked, trip, night);
  };
  update();
  const row = el('div', { class: 'faces' }, ...faces.map(([, b]) => b));
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Who comes along');
  return el('div', { class: 'mates' }, row, about, says);
}
