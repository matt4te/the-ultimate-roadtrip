// The list of what opens the road out: at the road itself, where you also pack, and in the menu. First drafts: Matt hasn't approved these lines yet.
import { canPack, milestones, pack, roadOpen, SUPPLIES, type Goal } from './rules/milestones.ts';
import type { Trip } from './rules/trip.ts';
import { saveTrip, theTrip } from './save.ts';
import { button, el, panel } from './ui.ts';

const NAMES: Record<Goal, string> = { moose: 'Find Moose', bike: 'Fix the bike', supplies: 'Pack supplies' };
const NEED = `${SUPPLIES.food} food and ${SUPPLIES.scrap} scrap`;
const HINTS: Record<Goal, (t: Trip) => string> = {
  moose: (t) => ['Something with two eyes hides where you raid.', 'You saw his eyes. He might like some food.', 'He took your food. Now wait near him, quietly.', 'He lives with you now. It was his idea.'][t.moose],
  bike: (t) => ['The mechanic needs bike parts.', 'It rolls. That was the easy part.', 'Just the rack and basket to go.', 'Good as new.'][t.bike],
  supplies: (t) => (t.packed ? 'Packed, and mostly not eaten.' : `${NEED}, for the road.`),
};
export const OPENED = {
  name: 'The road is open',
  about: 'The mechanic went through those logs like toast. He called it “clearing my throat.”',
  note: 'Tap Road out when you want to go',
};

function list(t: Trip) {
  return el('div', { class: 'goals' }, ...milestones(t).map(({ id, n, of, done }) => {
    const tick = el('i', { text: done ? '✓' : '' });
    tick.setAttribute('aria-hidden', 'true');
    return el('div', { class: `goal ${done ? 'done' : ''}` }, tick,
      el('strong', { text: NAMES[id] }), el('b', { text: done ? 'Done' : of > 1 ? `${n}/${of}` : '' }), el('span', { text: HINTS[id](t) }));
  }));
}

/** `onPack`: given at the road itself, where you can pack. Elsewhere it's only a list. */
export function openMilestones(onPack?: () => void) {
  const t = theTrip()!;
  const { food, scrap } = t.stash;
  const packing = onPack && !t.packed;
  const get = packing ? button(canPack(t) ? `Pack ${NEED}` : 'Not enough to pack yet', () => {
    const packed = pack(theTrip()!);
    if (!packed) return;
    saveTrip(packed);
    close();
    onPack();
  }) : null;
  if (get) get.disabled = !canPack(t);
  const close = panel('The road out',
    el('p', { text: roadOpen(t) ? 'Clear, all the way out of Forks.' : onPack ? "Blocked by logs and a wreck. Do all of these and it opens." : 'Blocked, until you have all of these.' }),
    list(t),
    packing ? el('p', { class: 'note', text: `You have ${food} food · ${scrap} scrap` }) : !t.packed ? el('p', { class: 'note', text: 'Pack your supplies at the road out, in town' }) : null,
    get, button(onPack ? 'Not now' : 'Close', () => close(), 'plain'));
}
