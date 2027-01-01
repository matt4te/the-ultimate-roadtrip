// Several people talking, one bubble at a time: you tap through it, and answer where you're asked. Closing the game halfway only means missing the rest.
import { talk, type Person } from './people.ts';
import { button, el, panel } from './ui.ts';

/** `who` is a name in the cast. Just text is the first one in it. With `replies` it's your turn: `pick` runs as you choose, and `back` is what comes of it. `does` runs as the line comes up. */
export type Line<Who extends string> = string | { who: Who; text: string; does?: () => void } | { who?: Who; line: string; replies: readonly { say: string; pick?: () => void; back: readonly Line<Who>[] }[] };

/** `last`: what the button says on the last line. */
export function converse<Who extends string>(title: string, cast: Record<Who, Person>, lines: readonly Line<Who>[], night: boolean, onClose: () => void, last = 'Go on') {
  const names = Object.keys(cast) as Who[];
  const rows = new Map(names.map((id) => [id, talk(cast[id], night)]));
  const replies = el('div', { class: 'replies' });
  const todo = [...lines];
  let from = 0;
  const tooSoon = () => performance.now() - from < 300; // a double tap
  const next = () => {
    const now = todo.shift()!;
    const who = (typeof now !== 'string' && now.who) || names[0];
    for (const [id, { row }] of rows) row.hidden = id !== who;
    rows.get(who)!.say(typeof now === 'string' ? now : 'text' in now ? now.text : now.line);
    const asks = typeof now !== 'string' && 'replies' in now ? now.replies : [];
    replies.replaceChildren(...asks.map(({ say, pick, back }) => el('button', { class: 'reply', text: say, click: () => {
      if (tooSoon()) return;
      pick?.();
      todo.unshift(...back);
      next();
    } })));
    replies.hidden = !asks.length;
    go.hidden = !!asks.length;
    go.textContent = todo.length ? 'Go on' : last;
    from = performance.now();
    if (typeof now !== 'string' && 'text' in now) now.does?.();
  };
  const go = button('Go on', () => {
    if (tooSoon()) return;
    if (todo.length) return next();
    close();
    onClose();
  });
  const close = panel(title, ...[...rows.values()].map(({ row }) => row), replies, go);
  next();
}
