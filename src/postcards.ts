// The postcards: getting one as you ride on, and looking through them at your tent. Which you have is in src/rules/postcards.ts, Moose's lines are in src/talks/postcards.ts, and the pictures in src/postcard-art.ts.
import { copyReminder } from './backup.ts';
import { dealCard } from './item-card.ts';
import { paintPicture, paintStamp, PICTURE, STAMP } from './postcard-art.ts';
import { sheet } from './art.ts';
import { helmetOn } from './rules/bike.ts';
import { TOWNS } from './rules/journey.ts';
import { postcards, type Postcard } from './rules/postcards.ts';
import type { Trip } from './rules/trip.ts';
import { theTrip } from './save.ts';
import { Swipes } from './swipe.ts';
import { hasCard, POSTCARDS } from './talks/postcards.ts';
import { button, el, panel } from './ui.ts';

const some = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** The whole card: its picture, and below it what's written on it. */
function paper({ town, days, raids }: Postcard) {
  const { name } = TOWNS[town];
  if (!hasCard(name)) return null;
  const picture = sheet(PICTURE.w, PICTURE.h, 3, (g) => paintPicture(g, name, theTrip()!.look, helmetOn(theTrip())));
  picture.setAttribute('role', 'img');
  picture.setAttribute('aria-label', `Greetings from ${name}`);
  const stamp = sheet(STAMP.w, STAMP.h, 4, (g) => paintStamp(g, name));
  stamp.setAttribute('aria-hidden', 'true');
  return el('div', { class: 'postcard' }, picture,
    el('div', { class: 'back' }, el('p', { text: POSTCARDS[name] }, el('b', { text: 'Moose' })), stamp),
    days === null || raids === null ? null : el('p', { class: 'count', text: `${some(days, 'day')} · ${some(raids, 'raid')}` }));
}

/** The one for the town you're leaving, which you get once. So the reminder to copy the backup code is on it too. */
export function dealPostcard(card: Postcard, onClose: () => void) {
  const it = paper(card);
  if (!it) return onClose();
  dealCard(`Goodbye, ${TOWNS[card.town].name}`, 'Hit the road', onClose, it, el('p', { class: 'note', text: card.town ? 'It goes up on your tent' : 'It goes up on your tent. Tap the tent to see it again' }), ...[copyReminder()].filter((k) => k !== null));
}

/** All of them, one at a time, from the newest. Swipe, or use the buttons. */
export function openPostcards(t: Trip) {
  const cards = postcards(t).filter((c) => hasCard(TOWNS[c.town].name));
  let i = cards.length - 1;
  const place = el('div', { class: 'album' });
  const count = el('span');
  const turn = (by: number) => {
    if (!cards[i + by]) return;
    i += by;
    place.replaceChildren(paper(cards[i])!);
    count.textContent = `${i + 1} of ${cards.length}`;
    before.disabled = i === 0;
    after.disabled = i === cards.length - 1;
  };
  const before = el('button', { class: 'do', text: '‹', label: 'The one before', click: () => turn(-1) });
  const after = el('button', { class: 'do', text: '›', label: 'The next one', click: () => turn(1) });
  const close = panel('Your postcards', place, cards.length > 1 ? el('div', { class: 'leaf' }, before, count, after) : null,
    button('Done', () => {
      swipes.destroy();
      close();
    }, 'plain'));
  const swipes = new Swipes(place, (d) => {
    if (d === 'W') turn(1);
    if (d === 'E') turn(-1);
    swipes.release();
  });
  turn(0);
}
