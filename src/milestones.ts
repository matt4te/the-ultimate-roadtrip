// The list of what opens the road out: at the road itself, where you also pack, and in the menu. First drafts: Matt hasn't approved these lines yet.
import { FITTINGS } from './rules/bike.ts';
import { holds, townWaits } from './rules/calls.ts';
import { YOURS } from './rules/cumin.ts';
import { placeAfter, TOWNS } from './rules/journey.ts';
import { allDone, canFinish, canPack, endOfTheRoad, hasOpened, isPacked, milestones, pack, roadOpen, suppliesFor, type Goal } from './rules/milestones.ts';
import { FIRST_FOOD, STILL_PARTS, stillState } from './rules/still.ts';
import { carGoes, SOLAR_PARTS, SOLAR_SCRAP, SUV_PARTS } from './rules/suv.ts';
import { canRideBack } from './rules/travel.ts';
import type { Trip } from './rules/trip.ts';
import { saveTrip, theTrip } from './save.ts';
import { lookOf } from './towns/index.ts';
import { button, el, panel } from './ui.ts';
import { RIDDEN } from './rules/wren.ts';
import { wrenHint } from './wren.ts';

const NAMES: Record<Goal, string> = { moose: 'Find Moose', bike: 'Fix the bike', car: 'Build the hatchback', crank: "Find the bridge's crank", dog: 'Find someone loud', room: 'Make room in the car', mechanic: 'Find a mechanic', sidecar: 'Get work done on the car', kettle: 'Find the kettle', fuel: 'Get the car running', newcar: 'Build the new car', power: 'Find some power', launcher: 'Reach the potato', supplies: 'Pack supplies' };
const need = (t: Trip) => `${suppliesFor(t).food} food and ${suppliesFor(t).scrap} scrap`;
const HINTS: Record<Goal, (t: Trip) => string> = {
  moose: (t) => ["He's in Forks somewhere. Look where you raid.", 'You saw his eyes. Bring him some food.', 'He took your food. Now wait near him, quietly.', 'Back with you, and happy about it.'][t.moose],
  bike: (t) => ['The mechanic needs bike parts.', 'It rolls. That was the easy part.', 'Just the rack and basket to go.', 'Good as new.'][t.bike],
  car: (t) => ['There is one at the mechanic, sort of. It needs parts.', 'It rolls. Nothing else happens yet.', 'The lights work. Now for an engine.', 'It goes! It could use some doors.', 'A car. With a roof and everything.'][t.car],
  crank: (t) => (t.crank ? 'Heavy, rusty, and exactly the right shape.' : 'Someone locked it in the sawmill office, for safekeeping.'),
  dog: (t) => ['Louder than you. Try the docks by day, and bring Moose.', "There's a dog at the docks. Go by night, with Moose.", 'Go by day, with Moose, and lead him to the road.', 'Cumin. Loud, and yours.'][t.cumin],
  room: (t) => t.fitted.includes('seat') ? (t.cumin >= YOURS ? 'A mattress, for Cumin. He has lent Moose a corner of it.' : 'A mattress, for whoever it turns out to be.')
    : `${t.cumin >= YOURS ? 'For Cumin' : 'For whoever it turns out to be'}. The mechanic can put in a bed, for 4 parts.`,
  // Who the mechanic is, and what the work is, stay a surprise until then
  mechanic: (t) => (t.wren ? wrenHint(t) : 'The garage in town is shut. Whoever ran it took the good tools.'),
  sidecar: (t) => (t.fitted.includes('sidecar') ? "Wren's bike is bolted to it. She says it's your car that is the sidecar." : t.wren === RIDDEN ? `Wren wants to bolt her bike to it. See her at camp, with ${FITTINGS.sidecar.parts} parts.` : 'It got you this far, noisily. First, find someone who can fix things.'),
  // What she wants it for stays a surprise
  kettle: (t) => t.still ? 'It has a fire under it now, and wheels. It has never looked happier.' : t.kettle ? "It's at camp, behind the car. Wren has already hugged it." : "A big copper one, in the brewery's back room. Wren wants it, and won't say why.",
  fuel: (t) => t.fueled ? 'It runs. On dinner.' : stillState(t) === 'ready' ? 'Something at camp has stopped bubbling. Go and see.' : t.brewing !== null ? "It's bubbling at camp. Go on a raid, or sleep, and it's done."
    : t.still ? `The still at camp makes fuel out of food. It takes ${FIRST_FOOD}.` : t.kettle ? `Wren wants ${STILL_PARTS} parts for the kettle at camp. She still won't say why.` : 'The needle is on E, and nobody here sells fuel. Wren says it is under control.',
  // That it won't start stays a surprise, until it does. Only then is there a `power` on the list
  newcar: (t) => carGoes(t) ? 'White, boxy, and all yours. And it GOES.' : t.dead ? 'White, boxy, and all yours. It does everything but go.' : t.suv ? "It's built! Everybody is standing around it at camp, waiting for you to get in."
    : t.carkey ? `You have the key. Wren needs ${SUV_PARTS} parts, and the rest comes out of your old one.` : "It's in the barn, under a sheet. Wren says some of it is missing, and so is the key.",
  power: (t) => carGoes(t) ? 'The car runs on the sun now. Nobody has told the sun.' : t.panel ? (holds(t, 'canoe') ? "The panel is home, and the radio at camp is crackling. Go and listen!" : `The panel runs the radio. For the car, Wren needs ${SOLAR_PARTS} parts and ${SOLAR_SCRAP} scrap. See her at camp.`)
    : t.gate ? "There's a solar farm behind the gate in town. Walk around the gate." : 'The battery is dead, and the radio with it. Somebody in town must know about power. Ask in the shop.',
  // How stays a surprise
  launcher: () => "Not yours: the other one. It hangs from a crane, over the road out, and a whole crowd is waiting under it.",
  supplies: (t) => (isPacked(t) ? 'Packed, and mostly not eaten.' : `${need(t)}, for the road.`),
};

function list(t: Trip) {
  return el('div', { class: 'goals' }, ...milestones(t).map(({ id, n, of, done }) => {
    const tick = el('i', { text: done ? '✓' : '' });
    tick.setAttribute('aria-hidden', 'true');
    return el('div', { class: `goal ${done ? 'done' : ''}` }, tick,
      el('strong', { text: NAMES[id] }), el('b', { text: done ? 'Done' : of > 1 ? `${n}/${of}` : '' }), el('span', { text: HINTS[id](t) }));
  }));
}

/** Where the road stands. In a town where someone has to clear it (`road.ready`), having done it all isn't enough. */
function state(t: Trip, atRoad: boolean) {
  const { blocked, ready } = lookOf(t).road ?? {}; // a town without a street has no road out yet
  if (allDone(t) && !roadOpen(t)) return "That's everything on the list. But the road is still blocked, and nobody has a plan for that yet.";
  if (!roadOpen(t)) return atRoad && blocked ? blocked : 'Blocked, until you have all of these.';
  if (hasOpened(t) || !ready) return `Clear, all the way out of ${TOWNS[t.town].name}.`;
  return townWaits(t, 'road') ? "That's everything. Now go and hear what Dad has to say: the radio at camp is going wild." : ready;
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
    el('p', { text: state(t, !!atRoad) }),
    list(t),
    endOfTheRoad(t) || !canFinish(t) ? el('p', { class: 'note', text: !canFinish(t) ? "This is as far as it goes for now. Your trip is safe here, and a later version picks it up from this very spot." : `${placeAfter(t.town)?.name ?? 'The next town'} isn't open yet. Once this road is, your trip waits in ${TOWNS[t.town].name} for now, and you can keep raiding.` }) : null,
    afterCall ? el('p', { class: 'note', text: afterCall.tip }) : packing ? el('p', { class: 'note', text: `You have ${food} food · ${scrap} scrap` }) : !isPacked(t) ? el('p', { class: 'note', text: 'Pack your supplies at the road out, in town' }) : null,
    get, atRoad && canRideBack(t) ? button('Look at the map', () => { close(); atRoad.onMap(); }, 'gold') : null, button(afterCall ? 'Got it' : atRoad ? 'Not now' : 'Close', () => {
      close();
      afterCall?.onClose();
    }, afterCall ? '' : 'plain'));
}
