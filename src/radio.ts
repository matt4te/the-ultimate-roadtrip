// Dad's calls, played: you tap through what he says, and answer once he can hear you. Then a card says what to do about it. The rules are in src/rules/calls.ts.
import { box, dot, line, oval, paintMoose, poly, type Ctx } from './art.ts';
import { itemCard } from './item-card.ts';
import { openMilestones } from './milestones.ts';
import { MOOSE } from './moose.ts';
import { talk, type Person } from './people.ts';
import { hear, type CallId } from './rules/calls.ts';
import { isNight } from './rules/camp.ts';
import { saveTrip, theTrip } from './save.ts';
import { hush, play } from './sound.ts';
import { callFor, DOG, HELLO, MOOSE_BACK, WREN_JOINED, type Ask, type Said } from './talks/dad.ts';
import { button, el, panel } from './ui.ts';

/** You only hear him, so it's the radio you see. */
export const DAD: Person = {
  name: 'Dad, on the radio',
  paint(g, p) {
    box(g, p.sky[2], -52, -62, 104, 124);
    dot(g, p.sky[3], 0, -8, 46);
    box(g, p.trunk, -52, 40, 104, 22);
    line(g, p.metal, 3, () => { g.moveTo(24, -18); g.lineTo(40, -54); });
    dot(g, p.red, 40, -54, 3.5);
    for (const [r, a] of [[10, 0.9], [17, 0.6]]) line(g, `rgba(217,87,63,${a})`, 2.4, () => { g.arc(40, -54, r, Math.PI * 0.75, Math.PI * 1.25); });
    line(g, p.ink, 4, () => { g.moveTo(-26, -18); g.lineTo(-26, -28); g.lineTo(14, -28); g.lineTo(14, -18); });
    box(g, p.teal, -40, -18, 80, 60, 9);
    box(g, p.cream, -34, -12, 68, 14, 4);
    line(g, p.ink, 1.4, () => { for (let x = -28; x <= 28; x += 8) { g.moveTo(x, -9); g.lineTo(x, -4); } });
    box(g, p.red, 8, -12, 2.6, 14);
    dot(g, p.ink, -17, 22, 15);
    for (const x of [-25, -17, -9]) for (const y of [14, 22, 30]) dot(g, p.rock2, x, y, 1.9);
    for (const y of [14, 31]) { dot(g, p.gold, 20, y, 6.5); line(g, p.ink, 2, () => { g.moveTo(20, y); g.lineTo(23, y - 4); }); }
  },
};

/** The same radio, with nobody on it. */
export const SILENT: Person = {
  name: 'The radio, silent',
  paint(g, p) {
    DAD.paint(g, p);
    box(g, 'rgba(36,26,58,.62)', -52, -62, 104, 124);
  },
};

/** His map: the whole country, and two dots at the far end of it. */
function paintDots(g: Ctx) {
  poly(g, '#3f8f8b', -31, -17, -8, -17, 4, -12, 14, -15, 30, -20, 25, -5, 20, 5, 25, 19, 19, 17, 13, 9, 3, 12, -3, 19, -9, 9, -22, 8, -31, -2);
  for (const [x, y] of [[-26, -12], [-13, -6]]) {
    dot(g, 'rgba(217,87,63,.35)', x, y, 5);
    dot(g, '#d9573f', x, y, 2.6);
  }
  dot(g, '#efb765', 22, 12, 3); // home
}

/** The same map, with somebody drawn on it in pen. */
function paintPotato(g: Ctx) {
  paintDots(g);
  const ink = '#3a2838';
  g.save();
  g.translate(-14, 5);
  oval(g, '#d9954f', 0, 0, 10, 7);
  line(g, ink, 1.5, () => {
    g.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2);
    for (const s of [-1, 1]) { g.moveTo(s * 5, -6); g.quadraticCurveTo(s * 15, -11, s * 14, 2); g.quadraticCurveTo(s * 11, 3, s * 9, -3); }
    for (const x of [-5, -2, 3, 6]) { g.moveTo(x, 6); g.lineTo(x, 11); }
    g.moveTo(-3, 2); g.quadraticCurveTo(0, 5, 3, 2);
  });
  for (const x of [-3, 3]) dot(g, ink, x, -1.5, 1.2);
  g.restore();
}

/** And a bird, holding a wrench, or possibly a fork. */
function paintBird(g: Ctx) {
  paintPotato(g);
  const ink = '#3a2838';
  g.save();
  g.translate(9, -8);
  oval(g, '#7d5a86', 0, 0, 7.5, 5.6);
  poly(g, '#7d5a86', -5, -1, -14, -7, -11, 2);
  poly(g, '#ffc93c', 6.5, -3, 12, -1, 6.5, 1);
  line(g, ink, 1.5, () => {
    g.ellipse(0, 0, 7.5, 5.6, 0, 0, Math.PI * 2);
    g.moveTo(-6, -3); g.lineTo(-14, -7); g.lineTo(-11, 2); g.lineTo(-6.5, 2);
    for (const x of [-2, 2]) { g.moveTo(x, 5); g.lineTo(x, 10); }
    g.moveTo(12, 6); g.lineTo(12, -10);
    for (const x of [9.5, 12, 14.5]) { g.moveTo(x, -10); g.lineTo(x, -15); }
    g.moveTo(9.5, -10); g.lineTo(14.5, -10);
  });
  dot(g, ink, 3, -1.6, 1.2);
  g.restore();
}

function paintHim(g: Ctx) {
  g.translate(0, 6);
  g.scale(1.45, 1.45);
  paintMoose(g, true);
}

/** `onClose` runs once it's heard to the end and its card is closed. Closing the game halfway only means hearing it again. */
export function playCall(id: CallId, onClose: () => void) {
  hush('radio'); // you've picked up
  const { name, half } = theTrip()!;
  const night = isNight(half);
  const { lines, tip } = callFor(id);
  const dad = talk(DAD, night);
  const moose = talk(MOOSE.person, night);
  moose.row.hidden = true;
  const replies = el('div', { class: 'replies' });
  const todo: (Said | Ask)[] = [...lines];
  let from = 0;
  const show = () => {
    const now = todo.shift()!;
    const isMoose = typeof now !== 'string' && 'moose' in now;
    dad.row.hidden = isMoose;
    moose.row.hidden = !isMoose;
    if (!isMoose) play('crackle');
    (isMoose ? moose : dad).say((typeof now === 'string' ? now : 'moose' in now ? now.moose : now.line).replace('{name}', name));
    const asks = typeof now !== 'string' && 'replies' in now ? now.replies : [];
    replies.replaceChildren(...asks.map(({ say, back }) => el('button', { class: 'reply', text: say, click: () => {
      if (tooSoon()) return;
      todo.unshift(...back);
      show();
    } })));
    replies.hidden = !asks.length;
    go.hidden = !!asks.length; // your turn
    from = performance.now();
  };
  const tooSoon = () => performance.now() - from < 300; // a double tap
  const go = button('Go on', () => {
    if (tooSoon()) return;
    if (todo.length) return show();
    saveTrip(hear(theTrip()!, id));
    close();
    if (id === 'hello') itemCard({ ...HELLO.card, note: tip, paint: paintDots }, night, onClose);
    else if (id === 'moose') itemCard({ ...MOOSE_BACK.card, note: tip, paint: paintHim }, night, onClose);
    else if (id === 'dog') itemCard({ ...DOG.card, note: tip, paint: paintPotato }, night, onClose);
    else if (id === 'wren') itemCard({ ...WREN_JOINED.card, note: tip, paint: paintBird }, night, onClose);
    else openMilestones(undefined, { tip, onClose });
  });
  // Once there's a call you can answer, he hears you
  const note = lines.some((l) => typeof l !== 'string' && 'replies' in l) ? null : el('p', { class: 'note', text: "He can't hear you, but he's there" });
  const close = panel('The radio', dad.row, moose.row, note, replies, go);
  show();
}
