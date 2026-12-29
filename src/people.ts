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

/** A cheerful doomsday prepper, in a colander, with nine thousand cans of beans. */
export const SHOPKEEPER: Person = {
  name: 'Told You So',
  paint(g, p) {
    const [skin, shade, hair] = ['#b97a56', '#a06444', '#e9e2d6'];
    // Shelves of cans, all the way up
    box(g, p.trunk, -52, -62, 104, 124);
    for (const [r, y] of [-36, -8, 20].entries()) {
      box(g, p.ink, -52, y - 22, 104, 22);
      for (let i = 0; i < 8; i++) {
        box(g, [p.red, p.gold, p.teal, p.cream][(i + r) % 4], -50 + i * 13, y - 16, 11, 16, 2);
        box(g, p.rock2, -50 + i * 13, y - 16, 11, 3, 1);
      }
    }
    // A fishing vest with too many pockets
    box(g, p.leaf2, -44, 30, 88, 50, 22);
    poly(g, p.cream, -12, 28, 12, 28, 0, 50);
    for (const x of [-35, 15]) { box(g, p.leaf, x, 46, 20, 20, 3); box(g, p.gold, x + 8, 49, 4, 4, 1); }
    line(g, p.ink, 1.8, () => { g.moveTo(-15, 29); g.quadraticCurveTo(-4, 50, 0, 52); g.quadraticCurveTo(4, 50, 15, 29); });
    box(g, p.red, -5, 50, 10, 7, 2.5); // a whistle
    // Curly white hair, ears and head
    for (const s of [-1, 1]) for (const [x, y, r] of [[27, -14, 9], [30, -2, 9], [27, 9, 8]]) dot(g, hair, x * s, y, r);
    box(g, shade, -9, 18, 18, 16, 6);
    box(g, skin, -25, -36, 50, 62, 23);
    // A huge, satisfied grin
    shape(g, '#7a2f35', () => { g.moveTo(-14, 8); g.quadraticCurveTo(0, 12, 14, 8); g.quadraticCurveTo(11, 21, 0, 21); g.quadraticCurveTo(-11, 21, -14, 8); });
    shape(g, '#fff6dc', () => { g.moveTo(-13, 8.4); g.quadraticCurveTo(0, 12, 13, 8.4); g.quadraticCurveTo(11, 14, 0, 14.5); g.quadraticCurveTo(-11, 14, -13, 8.4); });
    oval(g, shade, 0, 0, 5.5, 5);
    for (const s of [-1, 1]) {
      dot(g, 'rgba(217,87,63,.35)', 17 * s, 5, 5);
      // Big round glasses, and one eyebrow that knew all along
      dot(g, '#fff6dc', 11.5 * s, -10, 9);
      dot(g, p.ink, 11.5 * s + 1, -9, 3.2);
      line(g, p.ink, 2.4, () => g.arc(11.5 * s, -10, 9, 0, Math.PI * 2));
    }
    line(g, p.ink, 2.4, () => { g.moveTo(-3, -11); g.lineTo(3, -11); });
    line(g, hair, 3.6, () => { g.moveTo(-19, -21); g.lineTo(-6, -20.5); g.moveTo(5, -23); g.quadraticCurveTo(13, -30, 20, -23); });
    // The colander
    for (const s of [-1, 1]) line(g, p.metal, 3.5, () => g.arc(31 * s, -31, 4.5, 0, Math.PI * 2));
    shape(g, p.rock2, () => { g.moveTo(-30, -29); g.bezierCurveTo(-28, -65, 28, -65, 30, -29); });
    box(g, p.rock, -33, -33, 66, 6, 3);
    for (const [x, y] of [[-17, -40], [-6, -40], [6, -40], [17, -40], [-11, -48], [0, -49], [11, -48]]) dot(g, p.ink, x, y, 1.8);
  },
};

/** A cheerful boat builder in Aberdeen, who has never fixed a car and isn't worried. */
export const BOATBUILDER: Person = {
  name: 'Boat builder',
  paint(g, p) {
    const [skin, shade, hair] = ['#8d5a3f', '#74462f', '#2f2230'];
    // The ribs of a boat, going up behind her
    box(g, p.trunk, -52, -62, 104, 124);
    line(g, p.cloth2, 6, () => { for (const x of [-46, -26, 26, 46]) { g.moveTo(x, -64); g.quadraticCurveTo(x * 1.25, 0, x * 0.7, 64); } });
    line(g, p.cloth, 5, () => { for (const y of [-44, -14, 16]) { g.moveTo(-54, y); g.quadraticCurveTo(0, y + 10, 54, y); } });
    // A yellow raincoat over a striped shirt
    for (const s of [-1, 1]) dot(g, hair, 23 * s, 3, 13);
    box(g, p.gold, -45, 28, 90, 50, 22);
    poly(g, p.cream, -14, 27, 14, 27, 7, 64, -7, 64);
    for (const y of [36, 46, 56]) box(g, p.teal, -11, y, 22, 4);
    line(g, '#c98a35', 3, () => { g.moveTo(-15, 28); g.lineTo(-8, 64); g.moveTo(15, 28); g.lineTo(8, 64); });
    box(g, shade, -9, 16, 18, 16, 6);
    for (const x of [-25, 25]) dot(g, shade, x, -5, 6);
    box(g, skin, -25, -36, 50, 60, 23);
    // The widest smile on the harbor
    shape(g, '#5b2430', () => { g.moveTo(-15, 5); g.quadraticCurveTo(0, 9, 15, 5); g.quadraticCurveTo(11, 19, 0, 19); g.quadraticCurveTo(-11, 19, -15, 5); });
    shape(g, '#fff6dc', () => { g.moveTo(-14, 5.4); g.quadraticCurveTo(0, 9, 14, 5.4); g.quadraticCurveTo(11, 11.5, 0, 12); g.quadraticCurveTo(-11, 11.5, -14, 5.4); });
    oval(g, shade, 0, -2, 6, 5);
    for (const s of [-1, 1]) {
      dot(g, 'rgba(217,87,63,.35)', 17 * s, 3, 5);
      dot(g, p.ink, 10.5 * s, -10, 3);
      dot(g, '#fff6dc', 10.5 * s + 1, -11, 1);
      line(g, hair, 3.4, () => { g.moveTo(5 * s, -18); g.quadraticCurveTo(11 * s, -23, 18 * s, -18); });
    }
    oval(g, p.ink, 15, 0, 5, 2, 0.6); // a smudge of tar
    // A red bandana, knotted at the side
    shape(g, p.red, () => { g.moveTo(-27, -22); g.bezierCurveTo(-28, -54, 28, -54, 27, -22); g.quadraticCurveTo(0, -32, -27, -22); });
    poly(g, p.red, 24, -27, 41, -35, 35, -24, 42, -16);
    for (const [x, y] of [[-14, -34], [0, -40], [14, -34], [-4, -31]]) dot(g, p.cream, x, y, 2.2);
  },
};

/** A TV weatherman in Aberdeen, wrong for twenty years. Then he started saying rain. */
export const WEATHERMAN: Person = {
  name: 'Rain Today',
  paint(g, p) {
    const [skin, shade, hair] = ['#e2b08d', '#c98e6b', '#5a3b2e'];
    // His map: every sun crossed out
    box(g, p.teal, -52, -62, 104, 124);
    poly(g, p.floor, -52, -62, -14, -62, -24, -34, -12, -8, -30, 18, -22, 62, -52, 62);
    for (const [x, y] of [[-40, -42], [38, -44], [-40, 6]]) {
      dot(g, p.gold, x, y, 7);
      line(g, p.red, 3, () => { g.moveTo(x - 7, y - 7); g.lineTo(x + 7, y + 7); g.moveTo(x + 7, y - 7); g.lineTo(x - 7, y + 7); });
    }
    for (const [x, y] of [[-6, -7], [0, -10], [7, -7]]) dot(g, p.cream, 38 + x, 2 + y, 6);
    line(g, p.cream, 2.4, () => { for (const x of [31, 38, 45]) { g.moveTo(x, 4); g.lineTo(x - 3, 11); } });
    // A good suit
    box(g, '#4b5a78', -44, 29, 88, 50, 20);
    poly(g, '#fff6dc', -13, 28, 13, 28, 0, 60);
    poly(g, p.red, -4, 33, 4, 33, 6, 54, 0, 62, -6, 54);
    poly(g, '#3a4762', -15, 28, -4, 60, -20, 46);
    poly(g, '#3a4762', 15, 28, 4, 60, 20, 46);
    box(g, shade, -9, 17, 18, 16, 6);
    for (const x of [-25, 25]) dot(g, shade, x, -4, 6);
    box(g, skin, -25, -36, 50, 60, 21);
    // A smile for the camera, held a bit too long
    box(g, '#7a2f35', -13, 6, 26, 10, 4);
    box(g, '#fff6dc', -12, 6.5, 24, 6, 2);
    line(g, shade, 1.6, () => { g.moveTo(-17, 5); g.quadraticCurveTo(-19, 10, -16, 15); g.moveTo(17, 5); g.quadraticCurveTo(19, 10, 16, 15); });
    poly(g, shade, 0, -9, 5, 2, -5, 2);
    for (const s of [-1, 1]) {
      dot(g, '#fff6dc', 10.5 * s, -9, 5);
      dot(g, p.ink, 10.5 * s, -9, 2.7);
      line(g, hair, 3.6, () => { g.moveTo(5 * s, -19); g.quadraticCurveTo(12 * s, -23, 17 * s, -18); });
    }
    // Hair that no weather has ever moved
    shape(g, hair, () => { g.moveTo(-28, -12); g.bezierCurveTo(-36, -58, -4, -60, 10, -54); g.bezierCurveTo(32, -54, 32, -30, 27, -12); g.bezierCurveTo(25, -24, 20, -29, 10, -30); g.bezierCurveTo(-4, -30, -20, -32, -23, -22); g.closePath(); });
    line(g, '#7d5542', 2.4, () => { g.moveTo(-19, -40); g.bezierCurveTo(-8, -52, 10, -50, 21, -40); });
    // And a microphone that isn't plugged into anything
    line(g, p.ink, 6, () => { g.moveTo(30, 62); g.lineTo(26, 36); });
    dot(g, p.metal, 25, 29, 8.5);
    line(g, p.rock2, 1.4, () => { g.moveTo(18, 27); g.lineTo(32, 30); g.moveTo(24, 21); g.lineTo(26, 37); });
  },
};
