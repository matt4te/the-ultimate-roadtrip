// The list of what opens the road out: at the road itself, where you also pack, and in the menu. First drafts: Matt hasn't approved these lines yet.
import { TOWNS } from './rules/journey.ts';
import { canPack, endOfTheRoad, isPacked, milestones, NOT_BUILT, pack, roadOpen, suppliesFor, type Goal } from './rules/milestones.ts';
import { canRideBack } from './rules/travel.ts';
import type { Trip } from './rules/trip.ts';
import { saveTrip, theTrip } from './save.ts';
import { lookOf } from './towns/index.ts';
import { button, el, panel } from './ui.ts';

const NAMES: Record<Goal, string> = { moose: 'Find Moose', bike: 'Fix the bike', car: 'Build the hatchback', crank: "Find the bridge's crank", dog: 'Find someone loud', room: 'Make room in the car', supplies: 'Pack supplies' };
const need = (t: Trip) => `${suppliesFor(t).food} food and ${suppliesFor(t).scrap} scrap`;
const HINTS: Record<Goal, (t: Trip) => string> = {
  moose: (t) => ["He's in Forks somewhere. Look where you raid.", 'You saw his eyes. Bring him some food.', 'He took your food. Now wait near him, quietly.', 'Back with you, and happy about it.'][t.moose],
  bike: (t) => ['The mechanic needs bike parts.', 'It rolls. That was the easy part.', 'Just the rack and basket to go.', 'Good as new.'][t.bike],
  car: (t) => ['There is one at the mechanic, sort of. It needs parts.', 'It rolls. Nothing else happens yet.', 'The lights work. Now for an engine.', 'It goes! It could use some doors.', 'A car. With a roof and everything.'][t.car],
  crank: (t) => (t.crank ? 'Heavy, rusty, and exactly the right shape.' : 'Someone locked it in the sawmill office, for safekeeping.'),
  dog: (t) => ['Louder than you. Try the docks by day, and bring Moose.', "There's a dog at the docks. Go by night, with Moose.", 'Go by day, with Moose, and lead him to the road.', 'Cumin. Loud, and yours.'][t.cumin],
  room: () => 'For whoever it turns out to be. The back seat is full of life jackets.',
  supplies: (t) => (isPacked(t) ? 'Packed, and mostly not eaten.' : `${need(t)}, for the road.`),
};

function list(t: Trip) {
  return el('div', { class: 'goals' }, ...milestones(t).map(({ id, n, of, done }) => {
    const tick = el('i', { text: done ? '✓' : '' });
    tick.setAttribute('aria-hidden', 'true');
    return el('div', { class: `goal ${done ? 'done' : ''}` }, tick,
      el('strong', { text: NAMES[id] }), el('b', { text: NOT_BUILT.includes(id) ? 'Later' : done ? 'Done' : of > 1 ? `${n}/${of}` : '' }), el('span', { text: HINTS[id](t) }));
  }));
}

/** `atRoad`: given at the road itself, where you can pack, and look at the map if there's a way back. Elsewhere it's only a list. `afterCall`: Dad has just told you about it. */
export function openMilestones(atRoad?: { onPack: () => void; onMap: () => void }, afterCall?: { tip: string; onClose: () => void }) {
  const t = theTrip()!;
  const { food, scrap } = t.stash;
  const packing = atRoad && !isPacked(t);
  const get = packing ? button(canPack(t) ? `Pack ${need(t)}` : 'Not enough to pack yet', () => {
    const packed = pack(theTrip()!);
    if (!packed) return;
    saveTrip(packed);
    close();
    atRoad!.onPack();
  }) : null;
  if (get) get.disabled = !canPack(t);
  const close = panel(afterCall ? `The way out of ${TOWNS[t.town].name}` : 'The road out',
    el('p', { text: roadOpen(t) ? `Clear, all the way out of ${TOWNS[t.town].name}.` : atRoad ? lookOf(t).road.blocked : 'Blocked, until you have all of these.' }),
    list(t),
    endOfTheRoad(t) ? el('p', { class: 'note', text: `The game stops here for now. What's marked “Later” comes in a later version, and your trip will carry on from ${TOWNS[t.town].name}. Until then you can keep raiding.` }) : null,
    afterCall ? el('p', { class: 'note', text: afterCall.tip }) : packing ? el('p', { class: 'note', text: `You have ${food} food · ${scrap} scrap` }) : !isPacked(t) ? el('p', { class: 'note', text: 'Pack your supplies at the road out, in town' }) : null,
    get, atRoad && canRideBack(t) ? button('Look at the map', () => { close(); atRoad.onMap(); }, 'gold') : null, button(afterCall ? 'Got it' : atRoad ? 'Not now' : 'Close', () => {
      close();
      afterCall?.onClose();
    }, afterCall ? '' : 'plain'));
}
