// Writing down what you think while you play, from the menu, and copying all of it at once. A tool for playtests, not part of the game.
// The notes stay on this phone, under a key of their own: a new trip, a backup code or a new version leaves them alone. Practice links keep them too, marked as practice.
import { TOWNS } from './rules/journey.ts';
import { moreLine, notesText, readNotes, whereLine, type Note } from './rules/notes.ts';
import { practising, theTrip } from './save.ts';
import { button, el, panel } from './ui.ts';

const KEY = 'rt.notes';
const BROKEN = 'rt.notes.unreadable';

/** Read again every time, since a practice link may be open beside the game. */
function kept(): Note[] {
  let text: string | null = null;
  try {
    text = localStorage.getItem(KEY);
    return readNotes(JSON.parse(text ?? '[]'));
  } catch {
    try {
      if (text) localStorage.setItem(BROKEN, text);
    } catch {
      // nothing can be kept here at all, which keep() finds out too
    }
    return [];
  }
}
/** Whether it worked. */
function keep(notes: Note[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

let draft = ''; // what you'd typed when you closed it without saving

/** For the menus. */
export function noteButton() {
  const b = button('Write a note', () => {
    b.closest('.panel')?.remove(); // the menu, so that saving takes you straight back to the game
    writeNote();
  }, 'gold');
  return b;
}

function writeNote() {
  const trip = theTrip()!;
  const title = document.querySelector('.head strong')?.textContent ?? ''; // the camp, the map or the raid, by the name you see
  const where = whereLine(trip, title === TOWNS[trip.town].name ? 'street' : title, practising);
  const box = el('textarea', { label: 'Your note' });
  box.placeholder = 'What do you think?';
  box.value = draft;
  const trouble = el('p', { class: 'note' });
  trouble.setAttribute('aria-live', 'polite');
  trouble.hidden = true;
  const save = button('Save', () => {
    if (!keep([...kept(), { text: box.value.trim(), where, more: moreLine(trip, __BUILD__, practising ? location.search : '') }])) {
      trouble.textContent = "This browser won't keep notes. Copy what you wrote before you close this.";
      trouble.hidden = false;
      return;
    }
    draft = '';
    close();
  });
  const ready = () => void (save.disabled = !box.value.trim());
  box.oninput = () => {
    draft = box.value;
    ready();
  };
  ready();
  const n = kept().length;
  const close = panel('Write a note', el('p', { class: 'whence', text: where }), box, trouble, save,
    n ? button(n > 1 ? `Your ${n} notes` : 'Your note', () => {
      close();
      openNotes();
    }, 'gold') : null,
    button('Back to the game', () => close(), 'plain'));
  box.closest('.panel')!.classList.add('writing');
  box.focus(); // during the tap, or an iPhone doesn't bring up its keyboard
}

function openNotes() {
  const notes = kept();
  const again = () => {
    close();
    if (kept().length) openNotes();
  };
  const all = el('textarea', { label: 'All your notes' });
  all.readOnly = true;
  all.value = notesText(notes);
  all.onfocus = () => all.select();
  all.hidden = true;
  const copy = button(notes.length > 1 ? `Copy all ${notes.length}` : 'Copy it', async () => {
    try {
      await navigator.clipboard.writeText(all.value);
      copy.textContent = 'Copied';
    } catch {
      all.hidden = false;
      all.focus();
      copy.textContent = 'Press and hold the text to copy';
    }
  });
  const close = panel('Your notes', copy, all,
    ...notes.map((n, i) => el('div', { class: 'jotted' },
      el('p', { class: 'whence', text: `${i + 1}. ${n.where}` }),
      el('p', { text: n.text }),
      button('Delete', () => ask('Delete this note?', n.text, () => {
        keep(kept().filter((k) => k.text !== n.text || k.where !== n.where || k.more !== n.more));
        again();
      }), 'plain'))),
    button('Back to the game', () => close()),
    notes.length > 1 ? button('Delete all', () => ask(`Delete all ${notes.length} notes?`, "Copy them first, if you haven't. They can't be brought back.", () => {
      keep([]);
      again();
    }), 'plain') : null);
}

function ask(title: string, about: string, yes: () => void) {
  const close = panel(title, el('p', { class: 'about', text: about }),
    button('Delete', () => {
      close();
      yes();
    }), button('Keep', () => close(), 'plain'));
}
