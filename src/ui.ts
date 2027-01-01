// Text, buttons and menus are ordinary page elements over the game, so they're sharp, and the phone's keyboard works.
const root = document.querySelector<HTMLElement>('#ui')!;

let onTap = () => {};
/** Runs whenever a button is tapped. src/sound.ts makes the sound: this file can't ask for it, since the checks load it without a browser. */
export const whenTapped = (f: () => void) => void (onTap = f);

type Props = { class?: string; text?: string; click?: () => void; label?: string };
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, { class: c, text, click, label }: Props = {}, ...kids: (Node | null)[]) {
  const e = document.createElement(tag);
  if (c) e.className = c;
  if (text !== undefined) e.textContent = text;
  if (label) e.setAttribute('aria-label', label);
  if (click && e instanceof HTMLButtonElement) e.addEventListener('click', () => onTap());
  if (click) e.addEventListener('click', click);
  if (e instanceof HTMLButtonElement) e.type = 'button';
  e.append(...kids.filter((k) => k !== null));
  return e;
}
export const button = (text: string, click: () => void, kind = '') => el('button', { class: `btn ${kind}`, text, click });

/** Something in the picture to tap: an unseen button over it, with its name below. `box` is in screen pixels.
 *  It counts where the finger lifts, so one that slides a little still works, which a plain click doesn't promise. */
export function tapSpot(name: string, box: { x: number; y: number; w: number; h: number }, act: () => void) {
  const SLOP = 40;
  const b = el('button', { class: 'spot' }, el('span', { text: name }));
  Object.assign(b.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
  const tapped = () => {
    onTap();
    act();
  };
  let finger = -1;
  b.addEventListener('pointerdown', (e) => {
    finger = e.pointerId;
    b.setPointerCapture(finger);
    b.classList.add('down');
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== finger) return;
    finger = -1;
    b.classList.remove('down');
    const r = b.getBoundingClientRect();
    if (e.type === 'pointerup' && e.clientX > r.left - SLOP && e.clientX < r.right + SLOP && e.clientY > r.top - SLOP && e.clientY < r.bottom + SLOP) tapped();
  };
  b.addEventListener('pointerup', end);
  b.addEventListener('pointercancel', end);
  // Or the click that follows a tap could land on a button of the panel it just opened
  b.addEventListener('touchend', (e) => e.preventDefault());
  b.addEventListener('click', (e) => e.detail === 0 && tapped()); // from a keyboard
  return b;
}

/** The whole screen, even while the phone's keyboard covers part of it. `innerHeight` can leave that part out, so never lay a scene out by it. */
export const screenSize = () => {
  const { width, height } = root.getBoundingClientRect();
  return { width, height };
};

/** A phone pushes the page up to show the field you're typing in, and leaves it there if that field is taken away. */
const typing = () => document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement;
function stopTyping(within: HTMLElement) {
  if (!typing() || !within.contains(document.activeElement)) return;
  (document.activeElement as HTMLElement).blur();
  scrollTo(0, 0);
}
/** Puts the page back whenever the keyboard goes away, which takes a moment. */
export function watchKeyboard() {
  const back = () => void (typing() || scrollTo(0, 0));
  addEventListener('focusout', () => [0, 400].forEach((ms) => setTimeout(back, ms)));
  visualViewport?.addEventListener('resize', back);
}

let laidOut = '';
const measure = () => Object.values(screenSize()).join('x');
/** Whether the screen has another size than the one the scene was laid out for. */
export const outgrown = () => measure() !== laidOut;

/** Replaces what's over the game with this scene's own. Every scene calls it as it starts, so this is the size it was laid out for. */
export function show(...kids: (Node | null)[]) {
  stopTyping(root);
  laidOut = measure();
  root.replaceChildren(...kids.filter((k) => k !== null));
}

/** A panel over everything. Returns what closes it. */
export function panel(title: string, ...kids: (Node | null)[]) {
  const back = el('div', { class: 'panel' }, el('div', { class: 'sheet' }, el('h2', { text: title }), ...kids));
  back.setAttribute('role', 'dialog');
  back.setAttribute('aria-label', title);
  root.append(back);
  return () => {
    stopTyping(back);
    back.remove();
  };
}
/** Something of its own that fills the screen, as a panel does. Returns what closes it. */
export function cover(screen: HTMLElement, closed: () => void) {
  root.append(screen);
  return () => {
    stopTyping(screen);
    screen.remove();
    closed();
  };
}
export const panelOpen = () => !!root.querySelector('.panel');

/** Colors the page for day or night. */
export function setNight(night: boolean) {
  document.documentElement.dataset.time = night ? 'night' : 'day';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#2a2549' : '#5d4152');
}
