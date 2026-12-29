// Everything you read during play, at the top of the screen: the header, then the strip that says what just happened.
// The bottom is only for what you touch. How it's meant to work is in docs/code/foundations.md ("Messages").
import { el } from './ui.ts';

/** `more` goes below the strip, such as the rain on a raid. */
export function readouts(head: HTMLElement, ...more: (HTMLElement | null)[]) {
  const words = el('p');
  words.setAttribute('aria-live', 'polite');
  const strip = el('div', { class: 'strip' }, words);
  const all = el('div', { class: 'readouts' }, head, strip, ...more);
  return {
    all,
    /** Says it in the strip, lit up. `danger` is red, `hint` a small line below it, and `who` whoever is talking. */
    say(text: string, { danger = false, hint = '', who = '' } = {}) {
      words.replaceChildren(...(who ? [el('strong', { text: who })] : []), text, ...(hint ? [el('span', { class: 'hint', text: hint })] : []));
      strip.className = `strip new${danger ? ' danger' : ''}`;
      if (words.offsetHeight > strip.clientHeight) strip.classList.add('long');
      // Every time, so the same words twice still show as new
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) strip.animate([{ transform: 'scale(.93)' }, { transform: 'scale(1.025)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
    },
    /** What it says is old news now. Call it before anything you do. */
    calm: () => strip.classList.remove('new', 'danger'),
    /** The height left between these and the bottom of the screen, in screen pixels. It never depends on what the strip says. */
    space: () => {
      const { top, height } = all.getBoundingClientRect(); // not innerHeight, which the phone's keyboard can shrink
      return { top: all.lastElementChild!.getBoundingClientRect().bottom - top, bottom: height - parseFloat(getComputedStyle(all).paddingBottom) };
    },
  };
}
export type Readouts = ReturnType<typeof readouts>;
