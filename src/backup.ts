// The backup code panel. Progress lives only in this browser, so a code is the way to keep it safe or move it to another phone.
import { dayNumber } from './rules/camp.ts';
import { makeCode, readCode, type Trip } from './rules/trip.ts';
import { practising, saveTrip, theTrip } from './save.ts';
import { button, el, panel } from './ui.ts';

const about = (t: Trip) => `${t.name}, day ${dayNumber(t.half)}`;

export function openBackup(onRestore: () => void) {
  const trip = theTrip();
  const kids: Node[] = [];
  if (trip) {
    const mine = el('textarea', { label: 'Your backup code' });
    mine.readOnly = true;
    mine.value = makeCode(trip);
    mine.onfocus = () => mine.select();
    const copy = button('Copy code', async () => {
      try {
        await navigator.clipboard.writeText(mine.value);
        copy.textContent = 'Copied';
      } catch {
        mine.focus();
        copy.textContent = 'Press and hold the code to copy';
      }
    });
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
