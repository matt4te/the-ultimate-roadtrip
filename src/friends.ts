// Talking to a companion at camp: their portrait, how close you are, and what you can say. The rules are in src/rules/friends.ts.
// The same for every companion: each brings a FriendLook (src/moose.ts has the first).
import { dot, oval, poly, sheet, type Ctx } from './art.ts';
import { itemCard, type Item } from './item-card.ts';
import { talk, type Person } from './people.ts';
import { isNight } from './rules/camp.ts';
import { canFeed, canGrow, feed, isReady, levelUp, needed, nextTalk, SNACK_FOOD, talked, TOP, type Companion, type Story, type Talk } from './rules/friends.ts';
import type { Trip } from './rules/trip.ts';
import { saveTrip, theTrip } from './save.ts';
import { button, el, panel } from './ui.ts';

export type FriendLook = {
  person: Person;
  /** What they think of you, by level. */
  levels: readonly string[];
  talks: readonly Talk[];
  /** What they tell you on reaching a level, and the card after it. */
  stories: Partial<Record<number, Story>>;
  cards: Partial<Record<number, Item>>;
  /** What they say after a snack. */
  fed: readonly string[];
  /** What the button for one says, if it isn't a snack. */
  snack?: string;
  /** Shows how close you are, five in a row, about 26 wide around `x`: `full` goes from 0 to 1. A paw print if there's none. */
  mark?: (g: Ctx, x: number, full: number) => void;
};

/** `line`: what they say when there's nothing new to talk about. `onClose` only runs if something changed. `job`: something else to see them about. It takes the panel's place, and then has to call `onClose` itself if something changed. */
export function openFriend(who: Companion, look: FriendLook, line: string, onClose: () => void, job?: { text: string; open: (changed: boolean) => void }) {
  const trip = () => theTrip()!;
  const night = isNight(trip().half);
  const { row, say } = talk(look.person, night);
  const bond = el('div');
  const replies = el('div', { class: 'replies' });
  const note = el('p', { class: 'note' });
  const snack = button('', () => {
    const t = feed(trip(), who);
    if (!t) return;
    keep(t);
    say(look.fed[t.half % look.fed.length]);
    idle('A bit closer.');
  }, 'gold');
  const leave = button('', () => shut(), 'plain');
  let changed = false;
  const opened = performance.now();
  const work = job ? button(job.text, () => {
    if (performance.now() - opened < 400) return; // a double tap on whoever it is
    close();
    job.open(changed);
  }, 'gold') : null;

  const keep = (t: Trip) => {
    saveTrip(t);
    changed = true;
    showBond();
  };
  const shut = () => {
    close();
    if (changed) onClose();
  };
  const showBond = () => {
    const { level, points } = trip().friends[who];
    const need = needed(level);
    const paws = sheet(130, 26, 3, (g) => {
      for (let i = 0; i < TOP; i++) (look.mark ?? paw)(g, 13 + i * 26, i < level ? 1 : i === level && need ? Math.min(1, points / need) : 0);
    });
    paws.setAttribute('role', 'img');
    paws.setAttribute('aria-label', `Friendship: ${level} of ${TOP}`);
    bond.className = `bond ${level === TOP ? 'top' : ''}`;
    bond.replaceChildren(paws, el('strong', { text: look.levels[level - 1] }));
  };
  /** Shows what you can say. A second tap from the same double tap doesn't count. */
  const offer = (says: readonly string[], pick: (i: number) => void) => {
    const from = performance.now();
    replies.replaceChildren(...says.map((text, i) => el('button', { class: 'reply', text, click: () => performance.now() - from > 300 && pick(i) })));
    replies.hidden = false;
    snack.hidden = note.hidden = true;
    leave.textContent = 'Not now';
  };
  /** Nothing to answer: only a snack to give, or leave. */
  const idle = (news = '') => {
    const t = trip();
    replies.hidden = true;
    note.hidden = false;
    note.textContent = isReady(t, who) ? `${look.person.name} has something to tell you.`
      : news || (canGrow(t, who) || t.friends[who].level === TOP ? '' : "That's as close as you get for now. It's a long road.");
    snack.hidden = !canFeed(t, who);
    snack.textContent = `${look.snack ?? 'Give a snack'} (${SNACK_FOOD} food)`;
    leave.textContent = 'Leave';
    if (isReady(t, who)) offerStory();
  };
  const offerStory = () => {
    replies.replaceChildren(el('button', { class: 'reply', text: 'What is it?', click: () => tell(0) }));
    replies.hidden = false;
  };
  const tell = (i: number) => {
    if (work) work.hidden = true; // not in the middle of that
    const next = trip().friends[who].level + 1;
    const story = look.stories[next] ?? [];
    if (i < story.length) {
      say(story[i].line);
      return offer(story[i].replies, () => tell(i + 1));
    }
    const t = levelUp(trip(), who);
    if (!t) return shut();
    saveTrip(t);
    close();
    const card = look.cards[next];
    if (card) itemCard(card, night, onClose);
    else onClose();
  };

  const close = panel(look.person.name, bond, row, replies, note, snack, work ? el('div', { class: 'job' }, work, leave) : leave);
  showBond();
  const topic = nextTalk(trip(), who, look.talks);
  if (isReady(trip(), who)) tell(0);
  else if (topic) {
    say(topic.line);
    offer(topic.replies.map((r) => r.say), (i) => {
      const { back, liked = false } = topic.replies[i];
      const before = canGrow(trip(), who);
      keep(talked(trip(), who, topic.id, liked));
      say(back);
      idle(before ? (liked ? 'Good answer. Quite a bit closer.' : 'A bit closer.') : '');
    });
  } else {
    say(line);
    idle();
  }
}

/** One paw print, `full` from 0 to 1, filled from the bottom. */
function paw(g: Ctx, x: number, full: number) {
  const print = (c: string) => {
    oval(g, c, x, 17.5, 6.6, 5.4);
    for (const [dx, y] of [[-7.6, 10.5], [-2.8, 6], [2.8, 6], [7.6, 10.5]]) oval(g, c, x + dx, y, 2.4, 3.1);
  };
  print('rgba(248,227,184,.25)');
  g.save();
  g.beginPath();
  g.rect(x - 13, 23 - 20.2 * full, 26, 24);
  g.clip();
  print('#efb765');
  g.restore();
}

/** Over their head at camp: they want to talk, or (`ready`) have something to tell you. */
export function paintBubble(g: Ctx, ready: boolean) {
  const [back, ink] = ready ? ['#d9573f', '#fff6dc'] : ['#fff3d2', '#3a2838'];
  poly(g, back, -9, 5, 1, 9, -11, 17);
  oval(g, back, 0, 0, 15, 12);
  if (ready) {
    poly(g, ink, -2.4, -8, 2.4, -8, 1.5, 2, -1.5, 2);
    dot(g, ink, 0, 5.6, 2);
  } else for (const x of [-6, 0, 6]) dot(g, ink, x, 0, 2);
}
