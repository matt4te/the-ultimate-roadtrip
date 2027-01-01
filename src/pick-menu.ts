// A menu of things to buy: tap one to hear about it, then the button to get it. For the mechanic, and anyone else who sells.
import { DAY, sheet, type Ctx, type Palette } from './art.ts';
import { talk, type Person } from './people.ts';
import { button, el, panel } from './ui.ts';

export type Choice = {
  name: string;
  price: string;
  /** What they say about it when it's picked. */
  line: string;
  paint: (g: Ctx, p: Palette) => void;
  /** What the button says. */
  action: string;
  /** Gets it, or null if you can't right now: then the button is off, and says why. */
  buy: (() => void) | null;
  /** The tab it's on, where there are any. All choices have one, or none do. */
  tab?: string;
  /** Marks it as new, and its tab, until it's picked. Then this is called. */
  fresh?: () => void;
};

/** `hello`: what they say until you pick something. With tabs, it opens on the one that `first` is on. `onLeave`: when you go without getting anything. */
export function pickMenu(who: Person, purse: string, choices: Choice[], first: number, { hello = '', night = false, onLeave = () => {} } = {}) {
  const { row, say } = talk(who, night);
  let picked = choices[first];
  const get = button('', () => {
    if (!picked.buy) return;
    close();
    picked.buy();
  });
  const rows = choices.map((c) => {
    const art = sheet(80, 80, 2, (g) => {
      g.translate(40, 40);
      c.paint(g, DAY);
    });
    art.setAttribute('aria-hidden', 'true');
    return el('button', { class: `pick ${c.buy ? '' : 'off'}`, click: () => tap(c) }, art, el('strong', { text: c.name }), el('span', { text: c.price }));
  });
  // Every tab is laid out at once, one over the other, so the menu is always as tall as the longest and nothing moves
  const tabs = [...new Set(choices.map((c) => c.tab))];
  const lists = tabs.map((tab) => {
    const here = rows.filter((_, i) => choices[i].tab === tab);
    return el('div', { class: `picks ${tab !== undefined || here.length > 3 ? 'many' : ''} ${here.length > 6 ? 'most' : ''}` }, ...here);
  });
  const heads = tabs.map((tab) => el('button', { text: tab, click: () => tab !== picked.tab && tap(choices.find((c) => c.tab === tab)!) }));
  const fresh = new Set(choices.filter((c) => c.fresh));
  const mark = (on: HTMLElement, is: boolean) => {
    const tag = on.querySelector('.new');
    if (!is) tag?.remove();
    else if (!tag) on.append(el('em', { class: 'new', text: 'New' }));
  };
  const marks = () => {
    rows.forEach((r, i) => mark(r, fresh.has(choices[i])));
    if (tabs.length > 1) heads.forEach((h, i) => mark(h, [...fresh].some((c) => c.tab === tabs[i])));
  };
  const tap = (c: Choice) => {
    if (fresh.delete(c)) c.fresh!(), marks();
    pick(c);
  };
  const pick = (c: Choice) => {
    picked = c;
    lists.forEach((l, i) => l.classList.toggle('away', tabs[i] !== c.tab));
    heads.forEach((h, i) => h.setAttribute('aria-pressed', String(tabs[i] === c.tab)));
    say(c.line);
    get.textContent = c.action;
    get.disabled = !c.buy;
    rows.forEach((r, i) => r.setAttribute('aria-pressed', String(choices[i] === c)));
  };
  pick(picked);
  marks();
  if (hello) say(hello);
  const close = panel(who.name, row, tabs.length > 1 ? el('div', { class: 'tabs shelves' }, ...heads) : null, el('div', { class: 'stacked' }, ...lists), el('p', { class: 'note', text: purse }), get, button('Leave', () => {
    close();
    onLeave();
  }, 'plain'));
}
