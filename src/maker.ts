// The screen where you make your hero, from the title, and change her later, in the mirror in your tent.
import { grain, paintHero, paintVista, palette, sheet } from './art.ts';
import { CHEEKS, CLOTH, EYES, GLASSES, HAIR, HAIR_COLORS, HATS, MOUTHS, offered, PANTS, PANTS_COLORS, PATTERNS, PIECES, shuffled, SKINS, type Look, type Part } from './rules/look.ts';
import { NAME_MAX } from './rules/trip.ts';
import { button, cover, el } from './ui.ts';

/** The tabs where you make her: what's in pictures on top (one part in two rows, or two parts in a row each), and the colors below. */
const TABS: [name: string, shapes: Part[], colors: Part][] = [
  ['Hair', ['hair'], 'hairColor'], ['Face', ['eyes', 'mouth'], 'skin'], ['Hat', ['hat'], 'hatColor'],
  ['Shirt', ['pattern'], 'shirt'], ['Legs', ['pants'], 'pantsColor'], ['Extras', ['glasses', 'cheeks'], 'pack'],
];
const SHAPES: Partial<Record<Part, readonly string[]>> = { hair: HAIR, hat: HATS, glasses: GLASSES, eyes: EYES, mouth: MOUTHS, cheeks: CHEEKS, pattern: PATTERNS, pants: PANTS };
const COLORS: Partial<Record<Part, typeof CLOTH>> = { hairColor: HAIR_COLORS, hatColor: CLOTH, skin: SKINS, shirt: CLOTH, pantsColor: PANTS_COLORS, pack: CLOTH };
/** What a picture shows of her: the middle of it, and how much of her fits from top to bottom. */
const CROP: Partial<Record<Part, [x: number, y: number, tall: number]>> = {
  hair: [0, -14, 37], hat: [0, -17, 37], glasses: [1, -13, 24], eyes: [2, -12.5, 15], mouth: [2, -9, 15], cheeks: [1.5, -10, 18], pattern: [0, 2, 27], pants: [0, 11, 24],
};

/** `named`: she gets a name too. `reached`: the furthest town you've been to, whose pieces she can wear. `fresh`: that town's piece is marked as new. It has the class `panel` too, so a new screen size doesn't start the scene over (src/main.ts). */
export function openMaker({ title, look, night, named = false, reached = 0, fresh = false, note = '', go, done }: {
  title: string; look: Look; night: boolean; named?: boolean; reached?: number; fresh?: boolean; note?: string; go: string; done: (look: Look, name: string) => void;
}) {
  let tab = 0;
  const isNew = (part: Part, i: number) => fresh && PIECES.some((p) => p.town === reached && p.part === part && p.at === i);
  const press = (b: Element, on: boolean) => b.setAttribute('aria-pressed', String(on));
  const picture = (part: Part, l: Look) => {
    const [x, y, tall] = CROP[part]!;
    return sheet(tall * 3, tall, 170 / tall, (g) => {
      g.translate(tall * 1.5 - x, tall / 2 - y);
      paintHero(g, l);
    });
  };
  const her = el('div', { class: 'her' });
  const wear = (l: Look) => {
    look = l;
    draw();
  };
  const option = (part: Part, i: number) => {
    const color = COLORS[part]?.[i];
    const swatch = el('i');
    if (color) swatch.style.background = color[1];
    // Pictures of her face are clearer without what would cover it
    const bare = part === 'hair' ? { hat: 0 } : part === 'eyes' ? { hat: 0, glasses: 0 } : part === 'cheeks' ? { glasses: 0 } : {};
    const b = el('button', {
      class: color ? 'swatch' : 'tile', label: color ? color[0] : SHAPES[part]![i],
      // A hat's color puts one on, or nothing would seem to happen
      click: () => wear({ ...look, ...(part === 'hatColor' && !look.hat ? { hat: 1 } : {}), [part]: i }),
    }, color ? swatch : picture(part, { ...look, ...bare, [part]: i }), !color && isNew(part, i) ? el('span', { class: 'new', text: 'New' }) : null);
    press(b, look[part] === i && !(part === 'hatColor' && !look.hat));
    return b;
  };
  const shapes = el('div', { class: 'shapes' });
  const colors = el('div', { class: 'colors' });
  const draw = (hop = true) => {
    const me = sheet(46, 56, 14, (g) => {
      g.translate(23, 34);
      paintHero(g, look);
    });
    if (hop) me.className = 'hop';
    her.replaceChildren(me);
    const [, parts, color] = TABS[tab];
    const slid = [...shapes.children].map((r) => r.scrollLeft);
    shapes.replaceChildren(...parts.map((p) => el('div', { class: parts.length > 1 ? 'row' : 'row two' }, ...offered(p, reached).map((i) => option(p, i)))));
    if (hop) [...shapes.children].forEach((r, i) => (r.scrollLeft = slid[i] ?? 0));
    colors.className = `colors ${color}`;
    colors.replaceChildren(...offered(color).map((i) => option(color, i)));
    tabs.forEach((b, i) => press(b, i === tab));
  };
  const tabs = TABS.map(([text, parts], i) => el('button', {
    class: parts.some((p) => offered(p, reached).some((at) => isNew(p, at))) ? 'fresh' : '', text,
    click: () => {
      tab = i;
      draw(false);
    },
  }));
  const name = el('input', { label: 'Your name' });
  name.maxLength = NAME_MAX;
  name.placeholder = 'Your name';
  name.autocomplete = 'off';
  name.enterKeyHint = 'done';
  // Not `onkeydown = (e) => ... && ...`: a handler set that way that returns false cancels the key
  name.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') name.blur();
  });
  const stage = el('div', { class: 'stage' }, her,
    el('div', { class: 'who' }, el('button', { text: '‹', label: 'Back', click: () => close() }), named ? name : null),
    el('button', { class: 'shuffle', text: 'Shuffle', click: () => wear(shuffled(Math.random, false, reached)) }));
  const screen = el('div', { class: 'panel maker' }, el('div', { class: 'making' }, stage, el('div', { class: 'under' },
    el('div', { class: 'tabs' }, ...tabs), shapes, colors,
    note ? el('p', { class: 'note', text: note }) : null,
    button(go, () => {
      close();
      done(look, name.value);
    }))));
  screen.setAttribute('role', 'dialog');
  screen.setAttribute('aria-label', title);
  // The view behind her, painted again whenever its size changes. A pale sun, so red hats and hair stand out
  const p = palette(night);
  let view: HTMLCanvasElement | null = null;
  const watch = new ResizeObserver(() => {
    const { width: w, height: h } = stage.getBoundingClientRect();
    if (!w || !h) return;
    view?.remove();
    view = sheet(w, h, 2, (g) => {
      paintVista(g, w, h, h - 34, night ? p : { ...p, orb: '#fbe6b4', halo: 'rgba(251,230,180,.4)' }, night);
      grain(g, w, h, 1.5);
    });
    view.className = 'view';
    stage.prepend(view);
  });
  const close = cover(screen, () => watch.disconnect());
  watch.observe(stage);
  draw(false);
}
