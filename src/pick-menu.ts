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
};

/** `hello`: what they say until you pick something. */
export function pickMenu(who: Person, purse: string, choices: Choice[], first: number, { hello = '', night = false } = {}) {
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
    return el('button', { class: `pick ${c.buy ? '' : 'off'}`, click: () => pick(c) }, art, el('strong', { text: c.name }), el('span', { text: c.price }));
  });
  const pick = (c: Choice) => {
    picked = c;
    say(c.line);
    get.textContent = c.action;
    get.disabled = !c.buy;
    rows.forEach((r, i) => r.setAttribute('aria-pressed', String(choices[i] === c)));
  };
  pick(picked);
  if (hello) say(hello);
  const close = panel(who.name, row, el('div', { class: `picks ${choices.length > 3 ? 'many' : ''} ${choices.length > 6 ? 'lots' : ''}` }, ...rows), el('p', { class: 'note', text: purse }), get, button('Leave', () => close(), 'plain'));
}
