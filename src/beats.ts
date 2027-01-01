// The steps of the dance hall's songs as page elements: the bar at the top of the raid, and the jukebox's panel. Apart from src/dance.ts, which the checks load without a browser.
import { box, line, poly, sheet } from './art.ts';
import { STEP_NAMES, TITLES } from './dance.ts';
import { beatAt, SHOWN, SONGS, type Beat } from './rules/dance.ts';
import type { Raid } from './rules/raid.ts';
import { el } from './ui.ts';

/** An arrow, or two hands. */
const mark = (b: Beat, ink: string) => {
  const art = sheet(30, 30, 3, (g) => {
    g.translate(15, 15);
    if (b !== '*') {
      g.rotate((['N', 'E', 'S', 'W'].indexOf(b) * Math.PI) / 2);
      return poly(g, ink, 0, -12, 11, 0, 4.4, 0, 4.4, 11, -4.4, 11, -4.4, 0, -11, 0);
    }
    for (const s of [-1, 1]) {
      g.save();
      g.scale(s, 1);
      g.rotate(0.24);
      box(g, ink, 1.6, -6, 7.4, 16, 3.4);
      box(g, ink, 7, 0, 4.4, 7, 2);
      g.restore();
    }
    line(g, ink, 2, () => { g.moveTo(0, -13); g.lineTo(0, -9); g.moveTo(-7.5, -12); g.lineTo(-5, -9); g.moveTo(7.5, -12); g.lineTo(5, -9); });
  });
  art.setAttribute('aria-hidden', 'true');
  return art;
};
const [CREAM, INK] = ['#fff6dc', '#2f2635'];
/** The song that's on and its next four steps, the first one in gold. */
export function showSteps(bar: HTMLElement, r: Raid) {
  const next = Array.from({ length: SHOWN }, (_, n) => beatAt(r, n));
  bar.setAttribute('role', 'img');
  bar.setAttribute('aria-label', `“${TITLES[r.dance!.song]}” is on. Next steps: ${next.map((b) => STEP_NAMES[b].toLowerCase()).join(', ')}`);
  bar.replaceChildren(el('b', { text: TITLES[r.dance!.song] }), el('div', {}, ...next.map((b, n) => el('i', { class: `${n ? '' : 'now'}${b === '*' ? ' clap' : ''}` }, mark(b, n ? CREAM : INK), n ? null : el('span', { text: STEP_NAMES[b] })))));
}
/** All of a song's steps in a row, for the jukebox. */
export function songRow(song: number, about: string) {
  const row = el('div', { class: 'song' }, el('p', {}, el('span', { text: about }), el('strong', { text: `“${TITLES[song]}”` })), el('div', {}, ...SONGS[song].map((b) => el('i', { class: b === '*' ? 'clap' : '' }, mark(b, INK)))));
  row.lastElementChild!.setAttribute('role', 'img');
  row.lastElementChild!.setAttribute('aria-label', SONGS[song].map((b) => STEP_NAMES[b]).join(', '));
  return row;
}
