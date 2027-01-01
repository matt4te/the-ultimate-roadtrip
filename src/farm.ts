// The solar farm outside Burns: how it looks, and what's said about its racks, its boxes and the shed. The rules are in src/rules/farm.ts.
// All the words are first drafts. That the new car won't start is a surprise, and so is what the panel is for: nothing here may hint at either.
import { box, dot, line, oval, poly, type Ctx, type Palette } from './art.ts';

const [CELL, CELL2, GLINT, FRAME, RIB] = ['#2f4f86', '#27426f', '#8fb7e0', '#dfe3ea', '#8a8794'];
export const SHADE = 0x2a1f45; // on the ground, beside a rack
export const WARM = 0xffa54a; // around a box that's on

/** On the raid's card in town. */
export const FARM_CARD = {
  title: 'Solar farm',
  day: 'Rows and rows of panels, and the only real shade for miles. Every zombie out here is dozing in it. Tilt a row, and its shade moves. So do they.',
  night: "It's freezing out here, so they doze around the power boxes, where it's warm. Switch one off, and they go and find another. There's more to find by night.",
  panel: "There's a shed at the back, with a crowd at its door.",
};

export const FARM = {
  HINT: {
    day: "They doze in the shade, and only notice you right beside them. Walk into a crank, and that row's shade moves over.",
    night: 'They doze where it\'s warm, and only notice you right beside them. Walk into a switch to turn its box off or on.',
  },
  /** Tapping a control, or a box. */
  ABOUT: {
    day: 'This cranks the row over. Its shade lands on the marked tiles, and whoever is dozing in it goes along.',
    on: 'This turns its box off. Whoever dozes around it goes to the rings.',
    onAll: "This turns off the last warm box. They won't like that: they'd all be up and about.",
    onNone: 'This turns its box off. Nobody is using it.',
    off: 'This turns its box on. Whoever has nowhere warm to be comes over.',
  },
  BOX: { day: "A power box. It's off, and as hot as everything else out here.", on: "A power box. It hums, and it's as warm as toast.", off: "A power box, off. It's as cold as a key." },
  SHED: 'The shed. Somebody painted KEEP OUT on it, and then, smaller, PLEASE.',
  SHED_BARE: "The shed. There's nothing left in it but a rake.",
  TILTED: ['Creeeak. The shade slides over, and so do they.', 'Creeeak. Everybody grunts, and shuffles after the shade.', 'Creeeak. Same nap, other side.'],
  TILTED_NONE: 'Creeeak. The shade slides over. Nobody was using it.',
  OFF: ['Clunk. The humming stops. They sniff, and set off for somewhere warmer.', 'Clunk. Off. You can hear them being disappointed.'],
  OFF_NONE: 'Clunk. The humming stops. Nobody seems to mind.',
  ON: 'Clunk. Hummmm. They come over to get warm.',
  ON_NONE: 'Clunk. Hummmm. Nice and warm, and nobody there yet.',
  COLD: "Clunk. Now there's no warm spot left, and they're all up. Oh no.",
  /** Whoever came along, the first time you work one. */
  MOOSE: { day: "Moose: “You moved the SUN. Can you freaking even put it on ME?”", night: "Moose: “You turned off the WARM box? What is stinking WRONG with you?”" },
  CUMIN: { day: "Cumin: “The dARFk moved! They're all chasing it! I ALSO want to chase it!”", night: 'Cumin: “The box stopped singing! I liked its song! It only had the one note!”' },
  FOUND: 'A solar panel, still in its wrapper. You carry it like a very big tray.',
};
export const PANEL = {
  name: 'A solar panel',
  about: 'Brand new, still in its wrapper. The sticker says “JUST ADD SUN”. Out here, that part is easy.',
  note: "Get it out of here, and it's yours. It takes no room in your bag",
  paint: (g: Ctx, p: Palette) => paintPanel(g, p),
};

/** The one from the shed, about 60 across, in what's left of its wrapper. */
export function paintPanel(g: Ctx, p: Palette) {
  g.save();
  g.rotate(-0.08);
  box(g, p.ink, -29, -23, 58, 46, 3);
  box(g, FRAME, -27, -21, 54, 42, 2);
  cells(g, -24, -18, 48, 36, 4, 3);
  poly(g, 'rgba(255,255,255,.28)', -24, 18, -24, 2, -6, -18, 12, -18);
  poly(g, 'rgba(251,240,210,.92)', 27, 21, 27, 0, 18, 6, 11, 21); // the wrapper, peeled back
  box(g, '#ffc93c', -21, 5, 17, 10, 2);
  for (const y of [8, 11]) box(g, p.ink, -18.5, y, 12, 1.3);
  g.restore();
}
/** The same, out of its wrapper and leaning on something, with its foot on y = 0. About 25 wide and 22 tall. */
export function paintLeaning(g: Ctx, p: Palette) {
  oval(g, p.shade, 1, 0, 15, 3);
  poly(g, p.ink, -13, 1, 11, 1, 15, -21, -9, -21);
  poly(g, FRAME, -11.4, -0.4, 9.8, -0.4, 13.2, -19.6, -7.8, -19.6);
  g.save();
  g.transform(1, 0, -0.18, 1, 0, 0); // it leans
  cells(g, -9.8, -18, 19, 16, 3, 2);
  g.restore();
  poly(g, 'rgba(255,255,255,.3)', -8, -5, -6.6, -12, 1, -18, 6, -18);
}
/** Mounted, and tipped up to the sun: its middle is at (`x`, `y`), on a bracket that starts at (`fromX`, `fromY`). About 46 wide and 32 tall. */
export function paintMounted(g: Ctx, p: Palette, fromX: number, fromY: number, x: number, y: number) {
  for (const [c, w] of [[p.ink, 5], ['#8d97a5', 2.4]] as const) line(g, c, w, () => { g.moveTo(fromX, fromY); g.lineTo(x, y + 2); });
  g.save();
  g.translate(x, y);
  g.transform(1, -0.26, 0.3, 1, 0, 0);
  box(g, p.ink, -21, -11.5, 42, 23, 2);
  box(g, FRAME, -19.4, -9.9, 38.8, 19.8, 1);
  cells(g, -17.6, -8.1, 35.2, 16.2, 4, 2);
  poly(g, 'rgba(255,255,255,.3)', -17.6, 5, -17.6, -3, -6, -8.1, 3, -8.1);
  g.restore();
}
function cells(g: Ctx, x: number, y: number, w: number, h: number, cols: number, rows: number) {
  box(g, CELL, x, y, w, h);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if ((c + r) % 2) box(g, CELL2, x + (c * w) / cols, y + (r * h) / rows, w / cols, h / rows);
  line(g, GLINT, 0.9, () => {
    for (let c = 1; c < cols; c++) g.moveTo(x + (c * w) / cols, y), g.lineTo(x + (c * w) / cols, y + h);
    for (let r = 1; r < rows; r++) g.moveTo(x, y + (r * h) / rows), g.lineTo(x + w, y + (r * h) / rows);
  });
}
/** One panel of a rack: turned to you, turned away, or from the side, leaning so its shade falls to the left. */
export function paintSolar(g: Ctx, p: Palette, how: 'face' | 'back' | 'side') {
  const legs = (...xs: number[]) => { for (const x of xs) box(g, p.ink, x - 1.8, 4, 3.6, 17, 1); };
  if (how === 'side') {
    for (const y of [-16, 12]) box(g, p.ink, -2, y - 4, 4, 13, 1);
    // Nearly edge on: high on the left, and low where the sun comes from
    poly(g, p.ink, -17, -36, 17, -23, 17, 27, -17, 14);
    poly(g, FRAME, -15, -33, 15, -21.5, 15, 24, -15, 12.5);
    poly(g, CELL, -12.5, -29, 12.5, -19.5, 12.5, 20.5, -12.5, 11);
    line(g, GLINT, 0.9, () => { g.moveTo(0, -24); g.lineTo(0, 16); for (const y of [-15.5, -2]) g.moveTo(-12.5, y), g.lineTo(12.5, y + 9.5); });
    return poly(g, 'rgba(255,255,255,.2)', 12.5, -19.5, 12.5, -2, 2, -24);
  }
  legs(-13, 13);
  if (how === 'face') {
    box(g, p.ink, -26, -27, 52, 40);
    box(g, FRAME, -26, -24.6, 52, 35);
    cells(g, -23.5, -22, 47, 30, 3, 2);
    return poly(g, 'rgba(255,255,255,.22)', -23.5, 8, -23.5, -4, -8, -22, 6, -22);
  }
  // Its back: ribs, a cable, and no blue at all
  box(g, p.ink, -26, -23, 52, 34);
  box(g, RIB, -26, -20.6, 52, 29);
  box(g, FRAME, -26, -20.6, 52, 4);
  for (const x of [-13, 13]) box(g, '#6d6a78', x - 2.4, -16.6, 4.8, 25);
  box(g, '#6d6a78', -26, -6, 52, 3.4);
  line(g, p.ink, 1.6, () => { g.moveTo(-26, 3); g.quadraticCurveTo(-7, 10, 6, 1); g.quadraticCurveTo(15, -4, 26, 3); });
}
/** What works a rack: by day a crank on a post, and by night the switch on it, with a lamp that says how its box is. */
export function paintControl(g: Ctx, p: Palette, how: 'crank' | 'on' | 'off') {
  oval(g, p.shade, 3, 20, 17, 5);
  box(g, p.ink, -8, -12, 16, 33, 2);
  box(g, '#c9853f', -5.6, -10, 11.2, 29, 1);
  if (how === 'crank') {
    dot(g, p.ink, 0, -12, 16);
    dot(g, '#d9573f', 0, -12, 13.4);
    dot(g, p.ink, 0, -12, 9.2);
    dot(g, '#f1c98a', 0, -12, 7.6);
    line(g, '#d9573f', 3.6, () => { for (const a of [0.5, 2.6, 4.7]) g.moveTo(0, -12), g.lineTo(Math.cos(a) * 11, -12 + Math.sin(a) * 11); });
    dot(g, p.ink, 10, -21, 5);
    return dot(g, '#fff6dc', 10, -21, 3.2);
  }
  box(g, p.ink, -14, -29, 28, 28, 4);
  box(g, '#d7d3dc', -11.6, -26.6, 23.2, 23.2, 2.5);
  const on = how === 'on';
  dot(g, p.ink, 5.5, -20.5, 4.6);
  dot(g, on ? '#ffb13c' : '#5b5669', 5.5, -20.5, 3);
  box(g, p.ink, -7, -23, 6, 17, 2);
  box(g, '#d9573f', -9, on ? -24 : -11, 10, 6.5, 2);
}
/** A power box, with its fins: humming, or not. */
export function paintBox(g: Ctx, p: Palette, on: boolean) {
  oval(g, p.shade, 3, 20, 24, 6);
  box(g, p.ink, -22, -29, 44, 50, 3);
  box(g, on ? '#d7a878' : '#a9a6b4', -19.6, -26.6, 39.2, 45, 2);
  box(g, on ? '#c08a58' : '#8d8a9b', -19.6, 10, 39.2, 8.4, 1);
  for (const x of [-15, -8, -1, 6]) box(g, on ? '#ff8f3c' : '#5b5669', x, -8, 4, 16, 1);
  poly(g, '#ffc93c', -8, -23, 3, -23, -2, -17.5, 4, -17.5, -7, -10.5, -4, -16, -10, -16); // the lightning on its lid
  dot(g, p.ink, 13, -18, 4.6);
  dot(g, on ? '#ffe27a' : '#5b5669', 13, -18, 3);
  if (on) line(g, 'rgba(255,214,140,.85)', 2, () => { for (const x of [-9, 3, 14]) g.moveTo(x, -31), g.quadraticCurveTo(x - 4, -34, x, -37), g.quadraticCurveTo(x + 4, -40, x, -43); });
}
/** The shed: its door, shut or hanging open, or a bit of its wall. */
export function paintShed(g: Ctx, p: Palette, how: 'shut' | 'open' | 'wall') {
  box(g, p.ink, -25, -31, 50, 56);
  box(g, '#a4603f', -25, -14, 50, 39);
  for (let x = -25; x < 25; x += 10) box(g, '#8a4c33', x, -14, 1.6, 39);
  box(g, '#d8d5dd', -25, -29, 50, 14); // a tin roof
  for (let x = -22; x < 25; x += 8) box(g, '#aeabb8', x, -29, 2, 14);
  if (how === 'wall') return;
  box(g, p.ink, -16, -13, 32, 38, 1);
  if (how === 'shut') {
    box(g, '#e0b45c', -13.6, -10.6, 27.2, 35, 1);
    line(g, '#b98a3e', 3, () => { g.moveTo(-12, -8); g.lineTo(12, 22); });
    box(g, '#fff6dc', -11, -5, 22, 10, 1);
    for (const y of [-2.6, 1]) box(g, '#d9573f', -8, y, 16, 1.8);
    return dot(g, p.ink, 10, 11, 2);
  }
  box(g, '#3a2434', -13.6, -10.6, 27.2, 35);
  line(g, '#c9853f', 2.4, () => { g.moveTo(4, 22); g.lineTo(1, -4); }); // the rake
  line(g, RIB, 2, () => { g.moveTo(-5, -4); g.lineTo(7, -5.4); });
}
/** The fence at the back: wire between posts, and the desert going on behind it. */
export function paintWire(g: Ctx, p: Palette) {
  box(g, p.shade, -25, 17, 50, 4);
  line(g, p.metal, 1.1, () => { for (let x = -25; x <= 25; x += 10) for (const s of [-1, 1]) g.moveTo(x, -20), g.lineTo(Math.max(-25, Math.min(25, x + s * 38)), 18); });
  for (const y of [-22, 16]) box(g, p.ink, -25, y, 50, 3);
  for (const x of [-22, 18]) box(g, p.ink, x, -29, 5, 49, 1);
}
/** A crate of spares, between two panels. */
export function paintSpares(g: Ctx, p: Palette, bare: boolean) {
  oval(g, p.shade, 3, 20, 24, 6);
  box(g, p.ink, -22, -12, 44, 33, 2);
  box(g, '#c9853f', -19.6, -9.6, 39.2, 28.2, 1);
  for (const y of [-1, 9]) box(g, '#a2672f', -19.6, y, 39.2, 1.8);
  for (const x of [-19.6, 14.6]) box(g, '#dd9f58', x, -9.6, 5, 28.2);
  if (bare) return box(g, '#4a2c2f', -17, -10, 34, 6, 1);
  // Cable, a cog and a bit of panel stick out
  box(g, CELL, -15, -25, 13, 16, 1);
  line(g, GLINT, 0.9, () => { g.moveTo(-8.5, -25); g.lineTo(-8.5, -9); g.moveTo(-15, -17); g.lineTo(-2, -17); });
  line(g, p.ink, 5.4, () => g.arc(8, -13, 7.5, Math.PI, 0));
  line(g, '#d9573f', 3, () => g.arc(8, -13, 7.5, Math.PI, 0));
}
