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

/** She sells fish in Astoria, over the back of a huge sea lion who she's sure is the manager. */
export const FISHMONGER: Person = {
  name: 'Fresh Enough',
  paint(g, p) {
    const [skin, shade, hair] = ['#e6b493', '#cf9474', '#b5532f'];
    // Tiles, and today's catch on hooks
    box(g, '#a9d3c4', -52, -62, 104, 124);
    line(g, '#8fbdae', 1.4, () => { for (let y = -50; y < 62; y += 13) { g.moveTo(-52, y); g.lineTo(52, y); } for (let x = -46; x < 52; x += 13) { g.moveTo(x, -62); g.lineTo(x, 62); } });
    line(g, p.metal, 3, () => { g.moveTo(-52, -54); g.lineTo(52, -54); });
    for (const [x, c] of [[-41, '#6f94a8'], [40, '#d98d86']] as const) {
      oval(g, c, x, -32, 6.5, 16);
      poly(g, c, x - 8, -9, x, -20, x + 8, -9);
      dot(g, p.ink, x + 2, -42, 1.6);
    }
    // Overalls over a striped jersey
    box(g, p.cream, -42, 22, 84, 50, 20);
    for (const y of [28, 38, 48]) box(g, p.red, -41, y, 82, 4);
    box(g, p.gold, -24, 32, 48, 34, 4);
    for (const x of [-22, 15]) box(g, p.gold, x, 20, 7, 18, 2);
    // A big red braid, and a face that has never once been worried
    line(g, hair, 13, () => { g.moveTo(24, -12); g.quadraticCurveTo(33, 8, 28, 30); });
    for (const y of [4, 14, 24]) line(g, '#96411f', 2, () => { g.moveTo(24, y); g.lineTo(35, y + 3); });
    box(g, shade, -9, 10, 18, 16, 6);
    for (const x of [-24, 24]) dot(g, shade, x, -12, 5.5);
    box(g, skin, -24, -42, 48, 58, 23);
    shape(g, '#7a2f35', () => { g.moveTo(-10, 1); g.quadraticCurveTo(1, 4, 13, -1); g.quadraticCurveTo(10, 11, 1, 11); g.quadraticCurveTo(-7, 11, -10, 1); });
    box(g, '#fff6dc', -6, 2.4, 14, 3.4, 1.5);
    oval(g, shade, 0, -7, 5, 4.6);
    for (const s of [-1, 1]) {
      dot(g, 'rgba(217,87,63,.4)', 15.5 * s, -4, 5.5);
      dot(g, p.ink, 10 * s, -16, 2.9);
      dot(g, '#fff6dc', 10 * s + 1, -17, 1);
      line(g, hair, 3.2, () => { g.moveTo(5 * s, -24); g.quadraticCurveTo(11 * s, -28, 17 * s, -23); });
    }
    // A fisherman's hat, with a lure in it
    shape(g, p.teal, () => { g.moveTo(-23, -31); g.bezierCurveTo(-22, -62, 22, -62, 23, -31); });
    shape(g, '#2f6b69', () => { g.moveTo(-33, -27); g.quadraticCurveTo(0, -40, 33, -27); g.quadraticCurveTo(0, -29, -33, -27); });
    oval(g, p.gold, 11, -40, 6, 2.6, -0.4);
    poly(g, p.red, 16, -43, 21, -47, 20, -40);
    // The manager, lying right across the counter
    const [fur, light, dark] = ['#6a4a40', '#8f6a55', '#4d342f'];
    box(g, p.trunk, -52, 56, 104, 8);
    shape(g, fur, () => { g.moveTo(-54, 60); g.lineTo(-54, 44); g.bezierCurveTo(-38, 25, -8, 32, 6, 36); g.bezierCurveTo(8, 21, 20, 16, 30, 19); g.bezierCurveTo(41, 22, 47, 31, 50, 38); g.bezierCurveTo(52, 45, 43, 47, 37, 48); g.lineTo(34, 60); });
    oval(g, light, -20, 55, 24, 5);
    oval(g, light, 42, 40, 8, 5.4, 0.2);
    dot(g, p.ink, 48, 37, 2.6);
    line(g, dark, 2.2, () => { g.moveTo(26, 30); g.quadraticCurveTo(30, 33, 34, 30); g.moveTo(37, 45); g.quadraticCurveTo(43, 46, 47, 43); }); // asleep, or thinking it over
    line(g, p.cream, 0.9, () => { for (const y of [38, 41, 44]) { g.moveTo(39, 41); g.lineTo(27, y); } });
    shape(g, dark, () => { g.moveTo(6, 50); g.quadraticCurveTo(18, 50, 24, 61); g.lineTo(4, 61); });
    // His name tag
    box(g, '#fff6dc', -14, 40, 17, 9, 1.5);
    box(g, p.red, -14, 40, 17, 3, 1);
    line(g, p.ink, 1.2, () => { g.moveTo(-11, 46); g.lineTo(0, 46); });
  },
};

/** He drove Astoria's riverfront trolley for thirty-one years, and has never needed a steering wheel. */
export const TROLLEY_DRIVER: Person = {
  name: 'Trolley driver',
  paint(g, p) {
    const [skin, shade, hair] = ['#a96f4e', '#8f593c', '#e4ddd2'];
    // The front of the trolley: its windows, and the bell
    box(g, '#7d2f2f', -52, -62, 104, 124);
    box(g, p.gold, -52, 12, 104, 5);
    for (const x of [-48, 22]) { box(g, p.cream, x, -52, 27, 52, 4); box(g, '#9cc4c0', x + 3, -49, 21, 46, 3); poly(g, 'rgba(255,255,255,.35)', x + 6, -10, x + 16, -46, x + 21, -46, x + 11, -10); }
    // Uniform, pressed this morning, for nobody
    box(g, '#2f4560', -44, 27, 88, 50, 18);
    poly(g, '#fff6dc', -11, 26, 11, 26, 0, 48);
    poly(g, p.ink, -4, 31, 4, 31, 3, 47, 0, 51, -3, 47);
    poly(g, '#243650', -14, 26, 0, 54, -22, 42);
    poly(g, '#243650', 14, 26, 0, 54, 22, 42);
    for (const y of [55, 61]) dot(g, p.gold, 0, y, 2);
    line(g, p.gold, 1.8, () => { g.moveTo(14, 50); g.quadraticCurveTo(24, 60, 34, 49); }); // a watch chain
    box(g, shade, -9, 14, 18, 16, 6);
    for (const x of [-24, 24]) { dot(g, shade, x, -6, 6); dot(g, hair, x * 0.98, -15, 5); }
    box(g, skin, -24, -36, 48, 58, 19);
    // A white mustache, as level as his track
    line(g, shade, 2.2, () => { g.moveTo(-6, 15); g.lineTo(6, 15); });
    shape(g, hair, () => { g.moveTo(0, 3); g.bezierCurveTo(9, 1, 19, 5, 22, 11); g.bezierCurveTo(13, 14, 5, 13, 0, 10); g.bezierCurveTo(-5, 13, -13, 14, -22, 11); g.bezierCurveTo(-19, 5, -9, 1, 0, 3); });
    oval(g, shade, 0, 0, 5.5, 5.5);
    for (const s of [-1, 1]) {
      dot(g, p.ink, 10 * s, -9, 2.7);
      line(g, hair, 4, () => { g.moveTo(4.5 * s, -17); g.lineTo(17 * s, -16 - s * 2.5); }); // one eyebrow has doubts
      line(g, shade, 1.5, () => { g.moveTo(15 * s, -5); g.lineTo(20 * s, -3); });
    }
    // His cap
    shape(g, '#2f4560', () => { g.moveTo(-31, -40); g.bezierCurveTo(-32, -60, 32, -60, 31, -40); g.lineTo(25, -28); g.lineTo(-25, -28); });
    box(g, p.gold, -25, -33, 50, 5, 1);
    shape(g, p.ink, () => { g.moveTo(-26, -28); g.quadraticCurveTo(0, -20, 26, -28); g.quadraticCurveTo(0, -31, -26, -28); });
    box(g, p.gold, -8, -47, 16, 10, 3);
    line(g, '#2f4560', 1.8, () => { g.moveTo(-4, -42); g.lineTo(4, -42); });
  },
};

/** He runs a food cart in Portland, with a long line that nobody is in. The wait is what makes it good. */
export const CART_COOK: Person = {
  name: 'Worth the Wait',
  paint(g, p) {
    const [skin, shade, hair] = ['#8f5f45', '#774c36', '#2a2030'];
    // Inside the cart: string lights, one pot, and the menu, which is short
    box(g, '#c4705a', -52, -62, 104, 124);
    box(g, '#a95a4b', -52, 10, 104, 52);
    line(g, p.ink, 1.4, () => { g.moveTo(-52, -52); g.quadraticCurveTo(0, -40, 52, -54); });
    for (const [x, y] of [[-42, -47], [-26, -44], [28, -46], [43, -49]]) { dot(g, 'rgba(255,207,115,.4)', x, y, 6); dot(g, '#ffe3a0', x, y, 3); }
    box(g, p.ink, -49, -32, 21, 28, 2);
    line(g, p.cream, 1.8, () => { g.moveTo(-45, -26); g.lineTo(-32, -26); });
    line(g, p.metal, 1.3, () => { for (const y of [-20, -15, -10]) { g.moveTo(-45, y); g.lineTo(-32, y); } });
    // A roll of numbered tickets. It's on 1
    dot(g, p.red, 41, -18, 9);
    dot(g, '#fff6dc', 41, -18, 3);
    poly(g, '#fff6dc', 33, -14, 43, -10, 41, 4, 31, 1);
    line(g, p.ink, 1.8, () => { g.moveTo(37.5, -7); g.lineTo(36, -1); });
    // A green shirt, and an apron ironed for the occasion
    box(g, p.leaf2, -44, 28, 88, 50, 21);
    box(g, '#fff6dc', -23, 36, 46, 40, 5);
    for (const x of [-17, -5, 7, 18]) box(g, p.teal, x, 36, 3, 40);
    line(g, '#fff6dc', 5, () => { g.moveTo(-20, 38); g.lineTo(-13, 25); g.moveTo(20, 38); g.lineTo(13, 25); });
    box(g, shade, -9, 15, 18, 16, 6);
    for (const x of [-24, 24]) dot(g, shade, x, -6, 5.5);
    // His hair is up, out of the soup
    dot(g, hair, 2, -50, 9);
    box(g, skin, -24, -38, 48, 58, 22);
    shape(g, hair, () => { g.moveTo(-26, -12); g.bezierCurveTo(-30, -50, 30, -52, 26, -12); g.bezierCurveTo(22, -28, 10, -30, 0, -30); g.bezierCurveTo(-10, -30, -22, -28, -26, -12); });
    box(g, p.red, -9, -46, 22, 5, 2.5);
    // A curled mustache over a very patient smile
    line(g, '#5b2f2a', 2.4, () => { g.moveTo(-8, 10); g.quadraticCurveTo(0, 16, 8, 10); });
    line(g, hair, 4.6, () => { g.moveTo(0, 4); g.quadraticCurveTo(-9, 9, -16, 4); g.moveTo(0, 4); g.quadraticCurveTo(9, 9, 16, 4); });
    line(g, hair, 2.4, () => { g.moveTo(-15, 5); g.quadraticCurveTo(-22, 3, -20, -2); g.moveTo(15, 5); g.quadraticCurveTo(22, 3, 20, -2); });
    oval(g, shade, 0, -3, 5.4, 4.8);
    for (const s of [-1, 1]) {
      dot(g, 'rgba(217,87,63,.3)', 16 * s, 0, 4.6);
      line(g, p.ink, 2.4, () => { g.moveTo(5.5 * s, -12); g.quadraticCurveTo(10.5 * s, -16.5, 15.5 * s, -12); }); // eyes shut: he's enjoying it
      line(g, hair, 3, () => { g.moveTo(5 * s, -21); g.quadraticCurveTo(11 * s, -26, 17 * s, -21); });
    }
  },
};

/** The one asleep in the hammock by day, in the same hat. She tests every battery on her tongue. */
export const BATTERY_SELLER: Person = {
  name: 'The Battery Cellar',
  paint(g, p) {
    const [skin, shade, hair, straw, band] = ['#b97a56', '#9c6243', '#4a2b3a', '#efb765', '#d08f3f'];
    // Her racks: batteries on their sides, like good bottles
    box(g, '#5a3a4a', -52, -62, 104, 124);
    for (const [row, y] of [-46, -24, -2].entries()) {
      box(g, '#7a5058', -52, y + 9, 104, 3);
      for (const [i, x] of [-43, -27, 27, 43].entries()) {
        dot(g, [p.red, p.gold, p.teal][(row + i) % 3], x, y, 7);
        dot(g, p.metal, x, y, 2.8);
      }
    }
    // A teal wrap, and a medal for tasting
    box(g, '#3f8a86', -44, 28, 88, 50, 22);
    poly(g, '#2f6f6c', -20, 28, 20, 28, 0, 52);
    box(g, shade, -9, 14, 18, 18, 6);
    line(g, p.gold, 2.4, () => { g.moveTo(-14, 28); g.quadraticCurveTo(0, 50, 14, 28); });
    // Long hair, under the hat
    shape(g, hair, () => { g.moveTo(-26, -24); g.bezierCurveTo(-34, 6, -33, 28, -22, 36); g.lineTo(22, 36); g.bezierCurveTo(33, 28, 34, 6, 26, -24); });
    box(g, shade, -9, 14, 18, 18, 6);
    box(g, skin, -23, -36, 46, 56, 22);
    oval(g, band, 0, -29, 41, 8);
    shape(g, straw, () => { g.moveTo(-23, -30); g.bezierCurveTo(-23, -62, 23, -62, 23, -30); g.quadraticCurveTo(0, -24, -23, -30); });
    line(g, p.red, 4.5, () => { g.moveTo(-22.5, -34); g.quadraticCurveTo(0, -28, 22.5, -34); });
    oval(g, shade, 0, -2, 4.4, 4);
    for (const s of [-1, 1]) dot(g, 'rgba(217,87,63,.3)', 14 * s, 3, 4.4);
    // One eye shut, the other on you
    line(g, p.ink, 2.4, () => { g.moveTo(-15, -11); g.quadraticCurveTo(-10, -7, -5, -11); });
    dot(g, '#fff6dc', 10, -10, 4.6);
    dot(g, p.ink, 10, -10, 2.7);
    line(g, hair, 2.8, () => { g.moveTo(-16, -18); g.quadraticCurveTo(-10, -20, -5, -17); g.moveTo(5, -20); g.quadraticCurveTo(11, -24, 16, -19); });
    // The tongue, and tonight's battery on it
    oval(g, '#6b2b34', 0, 9, 7, 3.6);
    oval(g, '#e07f7a', 1, 13, 4.6, 5.4);
    g.save();
    g.translate(6, 16);
    g.rotate(0.5);
    box(g, p.metal, -2, -4, 4, 6, 1);
    box(g, p.gold, -5, 0, 10, 8, 1.5);
    box(g, p.ink, -5, 7, 10, 19, 2);
    g.restore();
    dot(g, skin, 19, 36, 7.5);
    for (const [x, y] of [[13, 31], [12, 36]]) dot(g, skin, x, y, 3.6);
  },
};

/** In Portland: one mitten, held up, and one cold hand. */
export const MITTEN_TRADER: Person = {
  name: 'The mitten trader',
  paint(g, p) {
    const [skin, shade, hair, hair2, coat, coat2] = ['#c08a6a', '#a47154', '#8f97a8', '#747c90', '#7b3f58', '#642f47'];
    box(g, '#4a5a6c', -52, -62, 104, 124);
    line(g, '#33404f', 2, () => { g.moveTo(-52, -48); g.quadraticCurveTo(0, -38, 52, -50); });
    for (const [x, y] of [[-34, -45], [-12, -42], [32, -46]]) { dot(g, 'rgba(255,207,115,.25)', x, y + 4, 9); dot(g, p.gold, x, y + 4, 3.4); }
    shape(g, hair2, () => { g.moveTo(-26, -28); g.bezierCurveTo(-34, 0, -30, 20, -24, 26); g.lineTo(24, 26); g.bezierCurveTo(30, 20, 34, 0, 26, -28); });
    box(g, coat, -45, 28, 90, 50, 22);
    box(g, shade, -9, 12, 18, 18, 6);
    box(g, '#3f8a86', -24, 20, 48, 15, 7); // a scarf, one end of it very long
    box(g, '#357470', 6, 28, 13, 34, 4);
    box(g, skin, -23, -38, 46, 58, 22);
    shape(g, hair, () => { g.moveTo(-26, -18); g.bezierCurveTo(-32, -58, 32, -58, 26, -18); g.quadraticCurveTo(16, -34, 2, -33); g.quadraticCurveTo(-16, -33, -26, -18); });
    oval(g, shade, 0, -1, 4.2, 3.8);
    for (const s of [-1, 1]) {
      dot(g, '#fff6dc', 10 * s, -11, 4.6);
      dot(g, p.ink, 10 * s - 1, -11, 2.7);
      dot(g, 'rgba(217,87,63,.28)', 14 * s, 2, 4.4);
    }
    line(g, hair2, 2.8, () => { g.moveTo(-15, -20); g.lineTo(-5, -23); g.moveTo(15, -20); g.lineTo(5, -23); });
    line(g, p.ink, 2.4, () => { g.moveTo(-6, 11); g.quadraticCurveTo(0, 8, 6, 11); });
    // The left one
    box(g, coat2, 30, 30, 15, 32, 7);
    box(g, '#d99a2f', 29, 25, 17, 8, 2);
    oval(g, '#ffcf73', 28, 16, 3.8, 7, -0.5);
    box(g, '#ffcf73', 29, 2, 17, 24, 8);
    line(g, p.red, 2.4, () => { g.moveTo(29.5, 16); g.lineTo(45.5, 16); });
  },
};

/** In Portland too: he sings his records, drums and all. */
export const RECORD_TRADER: Person = {
  name: 'The record trader',
  paint(g, p) {
    const [skin, shade, hair, coat] = ['#7d5240', '#67412f', '#2a2036', '#a8854f'];
    box(g, '#5a3a4a', -52, -62, 104, 124);
    for (const [x, y, c] of [[-38, -44, p.red], [38, -40, p.teal], [-41, -6, p.gold]] as const) {
      dot(g, '#151228', x, y, 15);
      line(g, '#3a3348', 1, () => { g.moveTo(x + 11, y); g.arc(x, y, 11, 0, Math.PI * 2); });
      dot(g, c, x, y, 5);
      dot(g, '#151228', x, y, 1.4);
    }
    box(g, coat, -45, 28, 90, 50, 22);
    box(g, '#fff6dc', -9, 27, 18, 36, 3);
    for (const s of [-1, 1]) poly(g, '#8a6b3c', 7 * s, 26, 25 * s, 29, 9 * s, 54);
    box(g, shade, -9, 12, 18, 20, 6);
    for (const [x, y, r] of [[-20, -32, 12], [20, -32, 12], [0, -42, 16], [-13, -42, 13], [13, -42, 13], [-25, -18, 8], [25, -18, 8]]) dot(g, hair, x, y, r);
    box(g, skin, -23, -36, 46, 56, 22);
    shape(g, hair, () => { g.moveTo(-23, -22); g.quadraticCurveTo(-18, -42, 0, -41); g.quadraticCurveTo(18, -42, 23, -22); g.quadraticCurveTo(0, -33, -23, -22); });
    oval(g, shade, 0, -2, 4.6, 3.8);
    // Eyes shut: it's the good part
    line(g, p.ink, 2.4, () => { for (const s of [-1, 1]) { g.moveTo(10 * s - 5, -11); g.quadraticCurveTo(10 * s, -7, 10 * s + 5, -11); } });
    line(g, hair, 3, () => { g.moveTo(-16, -19); g.quadraticCurveTo(-10, -24, -4, -20); g.moveTo(16, -19); g.quadraticCurveTo(10, -24, 4, -20); });
    oval(g, '#5a2530', 0, 11, 6, 6.6);
    oval(g, '#e07f7a', 0, 14.5, 3.6, 2.4);
    // And the drums
    for (const s of [-1, 1]) {
      line(g, '#e0bd84', 3, () => { g.moveTo(33 * s, 40); g.lineTo(44 * s, 12); });
      dot(g, '#e0bd84', 44 * s, 11, 3);
      dot(g, skin, 33 * s, 42, 7);
    }
  },
};

/** The outdoor store in Bend. He set out for a weekend, and it's going so well. */
export const HIKER: Person = {
  name: 'Leave No Trace',
  paint(g, p) {
    const [skin, shade, beard, hat, hat2] = ['#d99a72', '#c07f5a', '#b5653f', '#e0bd84', '#b98d56'];
    // His wall: logs, a map with a very long line on it, and a coil of rope
    box(g, '#a87143', -52, -62, 104, 124);
    for (const y of [-46, -28, -10, 8]) box(g, '#8f5d37', -52, y, 104, 2);
    box(g, '#fff6dc', 25, -46, 24, 32, 1);
    line(g, p.red, 1.8, () => { g.moveTo(29, -40); g.quadraticCurveTo(45, -38, 36, -30); g.quadraticCurveTo(28, -24, 44, -19); });
    line(g, p.gold, 3, () => { g.arc(-41, -26, 7, 0, Math.PI * 2); g.moveTo(-36, -21); g.lineTo(-37, -6); });
    // Blue shirt, both straps, and a whistle he has never needed
    box(g, '#5f86a8', -45, 28, 90, 50, 22);
    for (const x of [-32, 21]) box(g, p.red, x, 27, 11, 40, 3);
    box(g, p.ink, -21, 45, 42, 4, 2);
    box(g, p.gold, -6, 42, 12, 10, 3);
    box(g, shade, -10, 14, 20, 18, 6);
    for (const x of [-24, 24]) dot(g, shade, x, -7, 5.5);
    box(g, skin, -24, -36, 48, 56, 22);
    // A beard with some of the trail in it, and the smile of somebody who slept outside
    shape(g, beard, () => { g.moveTo(-25, -8); g.bezierCurveTo(-29, 34, -10, 38, 0, 38); g.bezierCurveTo(10, 38, 29, 34, 25, -8); g.bezierCurveTo(18, 4, 8, 1, 0, 1); g.bezierCurveTo(-8, 1, -18, 4, -25, -8); });
    shape(g, '#fff6dc', () => { g.moveTo(-12, 8); g.quadraticCurveTo(0, 10, 12, 8); g.quadraticCurveTo(8, 20, 0, 20); g.quadraticCurveTo(-8, 20, -12, 8); });
    poly(g, p.leaf2, 13, 24, 20, 18, 21, 26);
    line(g, p.leaf, 1.4, () => { g.moveTo(-17, 27); g.lineTo(-11, 21); });
    oval(g, shade, 0, -3, 5.4, 4.8);
    for (const s of [-1, 1]) {
      dot(g, 'rgba(217,87,63,.45)', 16 * s, -1, 5.4); // sunburned, and glad of it
      dot(g, '#fff6dc', 10 * s, -13, 5);
      dot(g, p.ink, 10 * s, -13.5, 3);
      dot(g, '#fff6dc', 10 * s + 1.1, -14.8, 1);
      line(g, beard, 3, () => { g.moveTo(5 * s, -22); g.quadraticCurveTo(11 * s, -26, 16 * s, -21); });
    }
    // The hat, and a fishing fly in it
    oval(g, hat2, 0, -29, 38, 7);
    shape(g, hat, () => { g.moveTo(-22, -30); g.bezierCurveTo(-23, -61, 23, -61, 22, -30); g.quadraticCurveTo(0, -25, -22, -30); });
    line(g, p.teal, 4.5, () => { g.moveTo(-21.5, -34); g.quadraticCurveTo(0, -29, 21.5, -34); });
    poly(g, p.red, 10, -38, 19, -46, 16, -34);
  },
};
