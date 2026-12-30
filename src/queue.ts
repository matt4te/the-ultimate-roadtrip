// The roped-off line at Portland's food cart, which you stand in once. Nobody else is in it. There's no waiting in real time: each tap takes you to the next bend.
// Where you've got to isn't kept, only that you made it to the front ('queue' in `trip.tips`, src/rules/tips.ts).
import { paintHero, sheet } from './art.ts';
import { talk } from './people.ts';
import { isNight } from './rules/camp.ts';
import { sawTips } from './rules/tips.ts';
import { change, theTrip } from './save.ts';
import { lookOf } from './towns/index.ts';
import { button, el, panel } from './ui.ts';

const [W, H] = [340, 156];
const HALF = 128; // from the middle to a bend
const LANES = [48, 76, 104, 132]; // where your feet are in each, the one by the cart first
type At = readonly [number, number];
const COUNTER: At = [W / 2 - HALF, 36];
/** Where you stand after `n` bends: in at the back on the left, then there and back, up to the counter. */
const bend = (n: number): At => (n > LANES.length ? COUNTER : [W / 2 + (n % 2 ? HALF : -HALF), LANES[LANES.length - Math.max(n, 1)]]);

/** `served`: once you're at the front and step up to the cart. */
export function standInLine(served: () => void) {
  const trip = theTrip()!;
  const night = isNight(trip.half);
  const { who, queue } = lookOf(trip).shop;
  const { title, waits, duck, paint } = queue!;
  const { row, say } = talk(who, night);
  const last = waits.length - 1;
  let n = 0;
  let ducks = 0;

  const ropes = sheet(W, H, 3, (g) => paint(g, W, H, night, HALF, LANES));
  const you = sheet(44, 56, 3, (g) => {
    g.translate(22, 32);
    paintHero(g, trip.look);
  });
  const [tall, foot] = [40, 52 / 56]; // of you, and how far down that your feet are
  const put = ([x, y]: At) => ({ left: `${(100 * x) / W}%`, top: `${(100 * (y - tall * foot)) / H}%` });
  you.style.height = `${(100 * tall) / H}%`;
  const board = el('div', { class: 'queue' }, ropes, you);
  board.setAttribute('role', 'img');
  board.setAttribute('aria-label', 'A long roped-off line, with only you in it');

  /** Walks along these. A tap on the way just goes on from the end of it. */
  const walk = (...way: At[]) => {
    for (const a of you.getAnimations()) a.cancel();
    Object.assign(you.style, put(way[way.length - 1]));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (way.length < 2 || still) return;
    const far = way.map(([x, y], i) => (i ? Math.hypot(x - way[i - 1][0], y - way[i - 1][1]) : 0));
    const all = far.reduce((a, b) => a + b, 0);
    let sum = 0;
    you.animate(way.map((s, i) => ({ ...put(s), offset: (sum += far[i]) / all })), { duration: 250 + all * 2.2, easing: 'linear' });
  };

  const on = button('Shuffle forward', () => {
    if (n === last) {
      close();
      return served();
    }
    const from = bend(n);
    const to = bend(++n);
    walk(from, [from[0], to[1]], to);
    tell(waits[n]);
    if (n === last) change({ tips: sawTips(theTrip()!, ['queue']) });
  });
  const under = button('Duck under the rope', () => {
    const from = bend(n);
    n = 0;
    walk(from, [from[0], COUNTER[1]], COUNTER, bend(0));
    tell(duck[ducks++ % duck.length]);
  }, 'gold');
  const tell = (line: string) => {
    say(line);
    ahead.textContent = n === last ? 'Ahead of you: the food' : 'Ahead of you: nobody';
    on.textContent = n === last ? 'Step up to the cart' : 'Shuffle forward';
    under.disabled = n === last;
  };
  const ahead = el('p', { class: 'note' });
  const close = panel(title, row, board, ahead, on, under, button('Come back later', () => close(), 'plain'));
  walk(bend(0));
  tell(waits[0]);
}
