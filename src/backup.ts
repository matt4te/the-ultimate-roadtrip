// The backup code panel. Progress lives only in this browser, so a code is the way to keep it safe or move it to another phone.
import { dayNumber } from './rules/camp.ts';
import { makeCode, readCode, type Trip } from './rules/trip.ts';
import { practising, saveTrip, theTrip } from './save.ts';
import { button, el, panel } from './ui.ts';

const about = (t: Trip) => `${t.name}, day ${dayNumber(t.half)}`;

/** The trip's code, and a button that copies it. If the browser won't, the code is there to copy by hand. */
function codeOf(trip: Trip, kind = '', copied = () => {}) {
  const mine = el('textarea', { label: 'Your backup code' });
  mine.readOnly = true;
  mine.value = makeCode(trip);
  mine.onfocus = () => mine.select();
  const copy = button('Copy code', async () => {
    try {
      await navigator.clipboard.writeText(mine.value);
      copy.textContent = 'Copied';
      copied();
    } catch {
      mine.hidden = false;
      mine.focus();
      mine.select();
      copy.textContent = 'Press and hold the code to copy';
    }
  }, kind);
  return { mine, copy };
}

/** The reminder as you leave a town, for a card that has its own button to go on: it's as easy to skip as not tapping it. The code is the trip as it's saved right then. */
export function copyReminder() {
  const trip = theTrip();
  if (!trip) return null;
  const words = el('p', { text: 'Your trip lives only on this phone. Keep a copy in your notes.' });
  words.setAttribute('aria-live', 'polite');
  const { mine, copy } = codeOf(trip, 'gold', () => (words.textContent = 'Now paste it into your notes. “Backup code” in the menu brings it back.'));
  copy.textContent = 'Copy my backup code';
  mine.hidden = true; // only if the button can't copy it
  return el('div', { class: 'keep' }, words, mine, copy);
}

export function openBackup(onRestore: () => void) {
  const trip = theTrip();
  const kids: Node[] = [];
  if (trip) {
    const { mine, copy } = codeOf(trip);
    kids.push(el('p', { text: `Your trip so far (${about(trip)}). Keep this code somewhere safe, like your notes.` }), mine, copy);
  }
  const theirs = el('textarea', { label: 'A code to restore' });
  theirs.placeholder = 'Paste a code here';
  theirs.autocapitalize = 'off';
  theirs.spellcheck = false;
  const note = el('p', { class: 'note' });
  note.setAttribute('aria-live', 'polite');
  let sure = false;
  const use = button('Restore', () => {
    const t = readCode(theirs.value);
    if (!t) return void (note.textContent = "That isn't a whole code. Copy all of it and try again.");
    if (practising) return void (note.textContent = "That's a good code, but nothing is saved on a practice link.");
    if (trip && !sure) {
      sure = true;
      use.textContent = 'Yes, replace my trip';
      return void (note.textContent = `This replaces ${about(trip)} with ${about(t)}.`);
    }
    saveTrip(t);
    close();
    onRestore();
  }, 'gold');
  theirs.oninput = () => {
    sure = false;
    use.textContent = 'Restore';
    note.textContent = '';
  };
  const close = panel('Backup code', ...kids, el('p', { text: 'Restore a trip from a code:' }), theirs, note, use, button('Close', () => close(), 'plain'));
}
