// Packing for a raid, on screen: the belt on the raid's card, the panel where you pick what goes on it, and the belt you wear. The rules are in src/rules/pack.ts, the words in src/talks/pack.ts.
import { box, DAY, dot, GOODS, sheet, type Ctx, type Palette } from './art.ts';
import { BETTER_ART, GADGET_ART } from './bench-art.ts';
import { handsOf, holdThis, keepPick, loopsOf, MAX_LOOPS, packs, pickOf, toggleLoop, type Hand, type LoopId, type Packs } from './rules/pack.ts';
import type { Trip } from './rules/trip.ts';
import { change, theTrip } from './save.ts';
import { HAND_NAMES, handLine, loopLine, loopName, PACK } from './talks/pack.ts';
import { button, el, panel } from './ui.ts';

type Paint = (g: Ctx, p: Palette) => void;
function pictureOf(t: Trip, id: Hand | LoopId): Paint {
  if (id === 'bat' || id === 'rod' || id === 'foil') return t.better.includes(id) ? BETTER_ART[id] : GOODS[id];
  if (id === 'light') return t.gear.includes('lamp') ? GOODS.lamp : GOODS.light;
  if (id === 'bottles') return GOODS.bottle;
  return id === 'coat' || id === 'poles' ? GOODS[id] : GADGET_ART[id];
}
const art = (t: Trip, id: Hand | LoopId) => {
  const c = sheet(80, 80, 2, (g) => {
    g.translate(40, 40);
    pictureOf(t, id)(g, DAY);
  });
  c.setAttribute('aria-hidden', 'true');
  return c;
};

/** Your hand and the three loops, with what's in them. */
const slots = (t: Trip) => {
  const { hand, loops } = pickOf(t);
  return [el('i', { class: 'hand' }, art(t, hand)), ...Array.from({ length: MAX_LOOPS }, (_, i) => el('i', { class: loops[i] ? 'loop' : 'loop none' }, loops[i] ? art(t, loops[i]) : null))];
};

/** On the raid's card: what you'd set out with. Tap it to change that. */
export function beltRow(t: Trip, onTap: () => void) {
  const { hand, loops } = pickOf(t);
  const names = [HAND_NAMES[hand], ...loops.map((id) => loopName(t, id))].join(', ');
  return el('button', { class: 'belt', label: `You're bringing: ${names}. Change it`, click: onTap }, ...slots(t), el('span', { text: 'Change' }));
}

/** Picks are kept at once, like who comes along. `onGo`: off to the raid. `onBack`: not yet. */
export function openPack(onGo: () => void, onBack: () => void) {
  const from = performance.now();
  const belt = el('div', { class: 'belt' });
  const grid = el('div', { class: 'stuffs packing' });
  const about = el('p', { class: 'about' });
  about.setAttribute('aria-live', 'polite');
  const keep = (pack: Packs, line: string) => {
    change({ pack });
    draw();
    about.textContent = line;
  };
  const thing = (t: Trip, id: Hand | LoopId, name: string, on: boolean, tap: () => void) => {
    const b = el('button', { class: 'stuff', click: tap }, art(t, id), el('span', { text: name }));
    b.setAttribute('aria-pressed', String(on));
    return b;
  };
  const draw = () => {
    const t = theTrip()!;
    const { hand, loops } = pickOf(t);
    belt.replaceChildren(...slots(t), el('span', { text: `${loops.length} of ${MAX_LOOPS}` }));
    grid.replaceChildren(
      ...handsOf(t).map((id) => thing(t, id, HAND_NAMES[id], id === hand, () => keep(holdThis(theTrip()!, id), handLine(t, id)))),
      ...loopsOf(t).map((id) => thing(t, id, loopName(t, id), loops.includes(id), () => {
        const pack = toggleLoop(theTrip()!, id);
        if (!pack) return void (about.textContent = PACK.FULL);
        keep(pack, !loops.includes(id) ? loopLine(t, id) : id === 'light' && t.half % 2 ? PACK.DARK : PACK.HOME);
      })),
    );
  };
  draw();
  about.textContent = PACK.START;
  const close = panel(PACK.TITLE, belt, grid, about, button('Go', () => {
    if (performance.now() - from < 400) return; // a double tap on the button before this one
    change({ pack: keepPick(theTrip()!, pickOf(theTrip()!)) });
    close();
    onGo();
  }), button('Not now', () => {
    close();
    onBack();
  }, 'plain'));
}

/** Over paintHero(): the belt you wear once Wren has made it, with what hangs on it. */
export function wearBelt(g: Ctx, t: Trip) {
  if (!packs(t)) return;
  box(g, '#6b4630', -10, 5.2, 20, 3.4, 1.5);
  box(g, DAY.gold, -1.8, 4.8, 3.6, 4.2, 1);
  const colors: Record<LoopId, string> = { light: '#ffe7a6', coat: '#f2b632', rod: '#b07b4f', bottles: '#6fb3a4', alarm: '#d9573f', marbles: '#86b8c4', soup: '#e08a4a', foam: '#fff6dc', rocket: '#8f7cc4', toy: '#5aa9dc', bell: '#efc24a', cans: '#aeb6c2', yoyo: '#8fcabd', fire: '#e8703a', foil: '#dfe6ec', flash: '#3d6a9c' };
  pickOf(t).loops.forEach((id, i) => {
    dot(g, '#3a2838', [-7.4, 5, 8.6][i], 10, 2.7);
    dot(g, colors[id], [-7.4, 5, 8.6][i], 10, 1.9);
  });
}
/** On its card. */
export function paintBelt(g: Ctx, p: Palette) {
  box(g, p.ink, -36, -8, 72, 16, 5);
  box(g, '#8a5a3a', -34, -6, 68, 12, 4);
  box(g, p.ink, -10, -12, 20, 24, 4);
  box(g, p.gold, -8, -10, 16, 20, 3);
  box(g, '#8a5a3a', -4, -5, 8, 10, 1);
  for (const x of [-24, 18, 29]) {
    dot(g, p.ink, x, 14, 8);
    dot(g, p.teal, x, 14, 6);
    dot(g, p.cream, x, 14, 3.4);
  }
}
