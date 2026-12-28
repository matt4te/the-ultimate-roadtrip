// The people you talk to, from the chest up, with something of their place behind them. Each is painted around (0, 0),
// PORTRAIT units across, and shown beside what they say (talk() below).
import { box, DAY, dot, line, NIGHT, oval, poly, shape, sheet, type Ctx, type Palette } from './art.ts';
import { el } from './ui.ts';

const PORTRAIT = { w: 104, h: 124 };
export type Person = { name: string; paint: (g: Ctx, p: Palette) => void };

/** Someone and a bubble with their words. `say` changes the words. */
export function talk(who: Person, night = false) {
  const { w, h } = PORTRAIT;
  const face = sheet(w, h, 3, (g) => {
    g.translate(w / 2, h / 2);
    who.paint(g, night ? NIGHT : DAY);
  });
  face.setAttribute('role', 'img');
  face.setAttribute('aria-label', who.name);
  const words = el('p');
  words.setAttribute('aria-live', 'polite');
  return { row: el('div', { class: 'talk' }, face, el('div', { class: 'bubble' }, words)), say: (text: string) => void (words.textContent = text) };
}

/** A retired logger who only talks about the bike. */
export const MECHANIC: Person = {
  name: 'Mechanic',
  paint(g, p) {
    const [skin, shade, beard, beard2] = ['#dba17c', '#c4835f', '#d8d0c6', '#b9aeab'];
    // The garage: a wall of tools
    box(g, p.wall, -52, -62, 104, 124);
    for (const y of [-40, -16, 8]) box(g, p.wallTop, -52, y, 104, 2);
    line(g, p.metal, 4, () => { g.moveTo(-41, -50); g.lineTo(-41, -24); g.moveTo(40, -36); g.lineTo(40, -14); });
    line(g, p.metal, 3.5, () => g.arc(-41, -54, 5, Math.PI * 0.8, Math.PI * 2.2)); // a wrench
    poly(g, p.cream, 30, -50, 48, -50, 50, -35, 30, -35); // a saw's blade
    // Plaid shirt and suspenders
    box(g, p.red, -45, 28, 90, 50, 22);
    g.save();
    g.beginPath();
    g.roundRect(-45, 28, 90, 50, 22);
    g.clip();
    g.globalAlpha = 0.45;
    for (const x of [-38, -20, -2, 16, 34]) box(g, p.ink, x, 24, 6, 50);
    for (const y of [36, 50]) box(g, p.ink, -50, y, 100, 6);
    g.globalAlpha = 1;
    for (const x of [-27, 20]) box(g, p.gold, x, 24, 7, 50);
    g.restore();
    // Head and ears
    for (const x of [-25, 25]) dot(g, shade, x, -6, 6);
    box(g, skin, -25, -36, 50, 58, 20);
    // A big gray beard, with a frown somewhere in it
    shape(g, beard2, () => {
      g.moveTo(-27, -6);
      g.bezierCurveTo(-32, 26, -18, 46, 0, 48);
      g.bezierCurveTo(18, 46, 32, 26, 27, -6);
      g.bezierCurveTo(20, 6, -20, 6, -27, -6);
    });
    shape(g, beard, () => {
      g.moveTo(-27, -6);
      g.bezierCurveTo(-31, 22, -17, 41, 0, 42);
      g.bezierCurveTo(17, 41, 31, 22, 27, -6);
      g.bezierCurveTo(18, 7, -18, 7, -27, -6);
    });
    line(g, '#7d4a45', 3, () => { g.moveTo(-7, 20); g.quadraticCurveTo(0, 15, 7, 20); });
    poly(g, beard2, 0, 5, 17, 9, 14, 15, 0, 12, -14, 15, -17, 9);
    oval(g, shade, 0, 1, 7, 6.5);
    // Eyes under heavy brows
    for (const s of [-1, 1]) {
      dot(g, p.ink, 11 * s, -8, 2.6);
      line(g, beard, 5, () => { g.moveTo(4.5 * s, -13); g.lineTo(18 * s, -17); });
    }
    // Wool hat, and a pencil behind his ear
    shape(g, p.teal, () => { g.moveTo(-27, -26); g.bezierCurveTo(-28, -62, 28, -62, 27, -26); });
    box(g, '#2f6b69', -30, -33, 60, 12, 5);
    line(g, p.gold, 3, () => { g.moveTo(22, -14); g.lineTo(36, -22); });
  },
};
