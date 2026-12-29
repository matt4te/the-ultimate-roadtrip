// The card that shows off something new: its picture, its name and a line about it. For every upgrade, wherever you get it.
import { DAY, NIGHT, sheet, type Ctx, type Palette } from './art.ts';
import { button, el, panel } from './ui.ts';

const [WIDE, TALL] = [150, 90]; // what a picture is painted in, around (0, 0) in the middle

export type Item = { name: string; about: string; note: string; paint: (g: Ctx, p: Palette) => void };

/** A picture on its poster: rays, and a pale disc. */
export function poster(paint: Item['paint'], night: boolean) {
  const p = night ? NIGHT : DAY;
  const art = sheet(WIDE, TALL, 5, (g) => {
    // Rays from behind it, like a poster
    g.fillStyle = p.sky[3];
    g.fillRect(0, 0, WIDE, TALL);
    g.translate(WIDE / 2, TALL / 2);
    g.fillStyle = p.sky[2];
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * 120, Math.sin(a) * 120);
      g.lineTo(Math.cos(a + Math.PI / 12) * 120, Math.sin(a + Math.PI / 12) * 120);
      g.fill();
    }
    g.fillStyle = p.cream;
    g.beginPath();
    g.arc(0, 0, 40, 0, Math.PI * 2);
    g.fill();
    paint(g, DAY); // always in day colors: it sits on a pale disc
  });
  art.setAttribute('aria-hidden', 'true');
  return art;
}

export function itemCard(item: Item, night: boolean, onClose: () => void) {
  dealCard(item.name, 'Nice', onClose, poster(item.paint, night), el('p', { text: item.about }), el('p', { class: 'note', text: item.note }));
}

/** A card with anything on it, and one button to close it. */
export function dealCard(name: string, ok: string, onClose: () => void, ...kids: HTMLElement[]) {
  const opened = performance.now();
  const close = panel(name, ...kids, button(ok, () => {
    if (performance.now() - opened < 400) return; // a double tap on the button before this one
    close();
    onClose();
  }));
  kids[0].closest('.sheet')!.classList.add('item');
}
