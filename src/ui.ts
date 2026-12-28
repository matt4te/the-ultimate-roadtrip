// Text, buttons and menus are ordinary page elements over the game, so they're sharp, and the phone's keyboard works.
const root = document.querySelector<HTMLElement>('#ui')!;

type Props = { class?: string; text?: string; click?: () => void; label?: string };
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, { class: c, text, click, label }: Props = {}, ...kids: (Node | null)[]) {
  const e = document.createElement(tag);
  if (c) e.className = c;
  if (text !== undefined) e.textContent = text;
  if (label) e.setAttribute('aria-label', label);
  if (click) e.addEventListener('click', click);
  if (e instanceof HTMLButtonElement) e.type = 'button';
  e.append(...kids.filter((k) => k !== null));
  return e;
}
export const button = (text: string, click: () => void, kind = '') => el('button', { class: `btn ${kind}`, text, click });

/** Replaces what's over the game with this scene's own. */
export function show(...kids: (Node | null)[]) {
  root.replaceChildren(...kids.filter((k) => k !== null));
}

/** A panel over everything. Returns what closes it. */
export function panel(title: string, ...kids: (Node | null)[]) {
  const back = el('div', { class: 'panel' }, el('div', { class: 'sheet' }, el('h2', { text: title }), ...kids));
  back.setAttribute('role', 'dialog');
  back.setAttribute('aria-label', title);
  root.append(back);
  return () => back.remove();
}
export const panelOpen = () => !!root.querySelector('.panel');

/** Colors the page for day or night. */
export function setNight(night: boolean) {
  document.documentElement.dataset.time = night ? 'night' : 'day';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#2a2549' : '#5d4152');
}
