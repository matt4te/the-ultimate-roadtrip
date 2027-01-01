// The dance hall in Burns: how it looks, and what's said about its songs, its jukebox and the coat check. The rules are in src/rules/dance.ts.
// All the words are first drafts. That the new car won't start is a surprise: nothing here may hint at it.
import { box, dot, line, oval, poly, type Ctx, type Palette } from './art.ts';
import type { Beat } from './rules/dance.ts';

const INK = '#2f2635';
/** The dance floor. Pale, so the red shows on it. */
export const BOARDS = { day: ['#f0d9a8', '#e4c68e'], night: ['#a89cc4', '#998db8'] };
const TRIM = { day: '#a8563c', night: '#5d3f6c' };

/** On the raid's card in town. */
export const DANCE_CARD = {
  title: 'Dance hall',
  day: 'A jukebox plays a line dance, and every zombie in there knows the steps. Do the same steps, and nobody looks at you twice.',
  night: "The floor is fuller by night, and there's more to find. Do the same steps as they do, and nobody looks at you twice.",
  key: "The coat check is on the far side of the floor. That's where anybody who came by car left the key.",
};

/** What's on the jukebox, in the order of SONGS. */
export const TITLES = ['Sidewinder', 'Up and Back', 'Four Corners'];
export const STEP_NAMES: Record<Beat, string> = { N: 'Up', E: 'Right', S: 'Down', W: 'Left', '*': 'Clap' };

export const HALL = {
  HINT: {
    day: "Do their steps, and nobody minds you. On the floor, press Dance for the next one. On a clap, you can move any way you like.",
    night: 'In step, nobody minds you. On the floor, press Dance for the next step. On a clap, you can move any way you like.',
  },
  /** The first time you're in step. */
  IN: "You're in the line. Nobody looks twice. The footprints show where the next steps take you.",
  /** The first clap you're there for. */
  CLAP: 'Clap! Nobody was watching anybody. Move any way you like on every clap.',
  STAMPED: ["No room that way, so you stamp on the spot. Very convincing.", 'You stamp on the spot. Somebody beside you nods. Or loses his neck a little.'],
  /** Out of step, and right beside one. */
  NOTICED: 'That was NOT the step. It noticed. Get away, or fight.',
  ARRIVED: 'Another one comes in off the road. It came for you, but it stays for the music.',
  JUKEBOX: 'The jukebox. It takes scrap now. Walk into it to pick the next song.',
  COATS: "The coat check. Lots of coats, and nobody has come back for one.",
  COATS_BARE: "The coat check. You leave the coats. It's the last one of its kind with any manners.",
  SONG: 'Clunk. “{}” comes on. They all stop, turn, and wait for the first step.',
  /** What the jukebox asks. */
  ASK: { title: 'The jukebox', now: 'On now', next: 'Next up', pay: 'Play it: −1 scrap', broke: 'It takes one scrap, and you have none on you.', stay: 'Keep this one' },
  /** Whoever came along, the first time you dance. */
  MOOSE: { day: 'Moose: “I\'m not dancing. I\'m WALKING. The music is freaking following me.”', night: 'Moose: “Everybody here is dead, and they STILL have better rhythm than you.”' },
  CUMIN: { day: "Cumin: “I don't know ANY of the steps! Best night of my LIFE!” It's the middle of the day.", night: "Cumin: “I don't know ANY of the steps! I'm pARFect at it! Best night of my LIFE!”" },
  FOUND: 'A denim jacket with a lot of fringe, and in its pocket, a car key. You leave the jacket.',
};
export const CARKEY = {
  name: 'A car key',
  about: 'It was in the coat check, in a jacket with a lot of fringe. The ticket on it says “Back by nine”, too.',
  note: "Get it out of here, and it's yours. It takes no room in your bag",
  paint: (g: Ctx, p: Palette) => paintCarKey(g, p),
};

// ---- The hall ----
/** One tile of the dance floor, from its top left corner. `edge`: on which sides it ends. */
export function paintBoards(g: Ctx, x: number, y: number, night: boolean, odd: number, edge: { n: boolean; e: boolean; s: boolean; w: boolean }) {
  const time = night ? 'night' : 'day';
  g.fillStyle = BOARDS[time][odd];
  g.fillRect(x, y, 50, 50);
  g.fillStyle = 'rgba(70,30,40,.10)';
  for (const d of [12.5, 25, 37.5]) odd ? g.fillRect(x + d, y, 1.2, 50) : g.fillRect(x, y + d, 50, 1.2);
  g.fillStyle = TRIM[time];
  if (edge.n) g.fillRect(x, y, 50, 4);
  if (edge.s) g.fillRect(x, y + 46, 50, 4);
  if (edge.w) g.fillRect(x, y, 4, 50);
  if (edge.e) g.fillRect(x + 46, y, 4, 50);
  // Bulbs all around it, lit by night
  const bulb = (bx: number, by: number) => { if (night) dot(g, 'rgba(255,214,120,.35)', x + bx, y + by, 5.5); dot(g, night ? '#ffe9a8' : '#ffd98a', x + bx, y + by, 2.2); };
  for (const d of [12.5, 37.5]) {
    if (edge.n) bulb(d, 2);
    if (edge.s) bulb(d, 48);
    if (edge.w) bulb(2, d);
    if (edge.e) bulb(48, d);
  }
}
/** A shoe's print, pointing up: a sole and a heel. Two make a pair. */
export function paintPrint(g: Ctx, c: string) {
  for (const s of [-1, 1]) {
    oval(g, INK, s * 6.5, -4.5 - s * 2, 5.6, 9);
    box(g, INK, s * 6.5 - 4.8, 5.4 - s * 2, 9.6, 8, 3.4);
    oval(g, c, s * 6.5, -4.5 - s * 2, 3.9, 7.2);
    box(g, c, s * 6.5 - 3.2, 7 - s * 2, 6.4, 4.8, 2);
  }
}
/** The jukebox, with its arch of lights. It shows in the dark. */
export function paintJukebox(g: Ctx, p: Palette) {
  oval(g, p.shade, 3, 20, 23, 6);
  g.beginPath();
  g.roundRect(-20, -34, 40, 55, [20, 20, 3, 3]);
  g.fillStyle = INK;
  g.fill();
  for (const [c, n] of [['#d9573f', 17.4], ['#ffc93c', 13.8], ['#58b7ad', 10.2]] as const) {
    g.beginPath();
    g.roundRect(-n, -34 + (20 - n), n * 2, 52 - (20 - n), [n, n, 2, 2]);
    g.fillStyle = c;
    g.fill();
  }
  box(g, '#fff3d2', -7.4, -21, 14.8, 13, 2);
  for (const y of [-18, -14.6, -11.2]) box(g, '#b4543e', -5.4, y, 10.8, 1.4);
  box(g, INK, -11, -4, 22, 21, 2);
  for (const x of [-8.2, -3.4, 1.4, 6.2]) box(g, '#c9853f', x, -1.6, 2.2, 16.4, 1);
  dot(g, '#fff6dc', 0, 5, 3.6);
  dot(g, INK, 0, 5, 1.4);
}
/** The coat check: a counter, a bell, and what's hanging behind it. */
export function paintCoats(g: Ctx, p: Palette, bare: boolean) {
  box(g, INK, -25, -35, 50, 56);
  box(g, '#6a3f4f', -25, -33, 50, 34);
  line(g, '#d8d5dd', 2, () => { g.moveTo(-25, -27); g.lineTo(25, -27); });
  const coat = (x: number, c: string, long: number) => {
    line(g, INK, 1.4, () => { g.moveTo(x, -28); g.lineTo(x, -24); });
    poly(g, c, x - 2.5, -25, x + 2.5, -25, x + 6.4, -21, x + 5.4, -23 + long, x - 5.4, -23 + long, x - 6.4, -21);
    line(g, 'rgba(30,15,35,.35)', 1, () => { g.moveTo(x, -24); g.lineTo(x, -24 + long); });
  };
  coat(-18, '#c9853f', 21);
  coat(-6, '#4d7f86', 24);
  if (bare) line(g, '#d8d5dd', 1.6, () => { g.moveTo(1, -21); g.lineTo(6, -25); g.lineTo(11, -21); g.closePath(); }); // its hanger
  else {
    coat(6, '#4f74b3', 19); // the denim one, with its fringe
    line(g, '#f1d9a0', 1.3, () => { for (const x of [1.5, 4.5, 7.5, 10.5]) g.moveTo(x, -5), g.lineTo(x, 0); });
  }
  coat(18, '#a8403a', 23);
  box(g, INK, -25, -2, 50, 23, 1);
  box(g, p.gold, -25, 0, 50, 5);
  box(g, '#a2572f', -25, 5, 50, 14);
  box(g, '#fff3d2', -13, 7.4, 26, 8.6, 1);
  for (const [x, w] of [[-10, 8], [0, 9]]) box(g, '#a8402c', x, 10.6, w, 2.2);
  dot(g, INK, 17, -2, 4.6);
  dot(g, '#ffe27a', 17, -2.4, 3.1);
}
/** A table with a checked cloth, and what people left on it. */
export function paintTable(g: Ctx, p: Palette, bare: boolean) {
  oval(g, p.shade, 3, 20, 24, 6);
  box(g, INK, -23, -15, 46, 35, 4);
  box(g, '#fff3d2', -20.6, -12.6, 41.2, 30.2, 3);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) box(g, '#d9573f', -20.6 + x * 10.3, -12.6 + y * 10.07, 10.3, 10.07);
  if (bare) return dot(g, '#c9a877', 5, -2, 4.5), dot(g, '#fff3d2', 5, -2, 3);
  box(g, INK, -14, -27, 11, 22, 3);
  box(g, '#58b7ad', -12, -25, 7, 18, 2);
  box(g, INK, 1, -19, 16, 15, 2);
  box(g, '#ffc93c', 3, -17, 12, 11, 1);
  for (const x of [3, 9]) box(g, '#d9573f', x, -17, 3, 11);
  for (const [x, y] of [[4, -19], [8, -21], [13, -19]]) dot(g, '#fff6dc', x, y, 3.2); // popcorn, of a certain age
}
/** A speaker as tall as you are, in the middle of everything. */
export function paintSpeaker(g: Ctx, p: Palette) {
  oval(g, p.shade, 3, 20, 25, 6);
  box(g, INK, -23, -36, 46, 57, 3);
  box(g, '#5d4450', -20.6, -33.6, 41.2, 52, 2);
  for (const [y, r] of [[-20, 9], [4, 13]]) {
    dot(g, INK, 0, y, r);
    dot(g, '#8a7686', 0, y, r - 2.4);
    dot(g, INK, 0, y, r * 0.36);
  }
}
/** Over a zombie that's here to dance: a hat with a wide brim. */
export function paintCowboyHat(g: Ctx) {
  oval(g, INK, 0, -18.6, 16, 5);
  oval(g, '#b5793f', 0, -19.4, 14, 3.6);
  poly(g, INK, -9.4, -19, -8, -31, -2.5, -28.6, 3, -31, 8, -30, 9.4, -19);
  poly(g, '#c98a4a', -7.4, -20, -6.4, -28.4, -2.4, -26.2, 2.8, -28.6, 6.4, -27.8, 7.4, -20);
  box(g, '#8d3f30', -7.9, -22.6, 15.8, 3);
}
/** The key, about 60 across, on a tag. */
export function paintCarKey(g: Ctx, p: Palette) {
  g.save();
  g.rotate(-0.5);
  line(g, p.ink, 12, () => { g.moveTo(-2, 0); g.lineTo(27, 0); });
  box(g, p.ink, 12, 0, 6, 11, 1);
  box(g, p.ink, 21, 0, 6, 9, 1);
  line(g, '#d8d5dd', 7.4, () => { g.moveTo(-2, 0); g.lineTo(27, 0); });
  box(g, '#d8d5dd', 13.6, 1, 3, 7.6);
  box(g, '#d8d5dd', 22.6, 1, 3, 5.6);
  box(g, p.ink, -29, -13, 31, 26, 9);
  box(g, '#4a4458', -26.4, -10.4, 25.8, 20.8, 7);
  dot(g, p.ink, -20, 0, 4.4);
  dot(g, '#fff3d2', -20, 0, 2.6);
  for (const y of [-4, 4]) box(g, '#fff6dc', -12, y - 1.6, 7, 3.2, 1);
  g.restore();
  line(g, p.ink, 2, () => { g.moveTo(-17, 10); g.quadraticCurveTo(-24, 18, -14, 20); });
  box(g, p.ink, -15, 12, 24, 15, 2);
  box(g, '#ffc93c', -13, 14, 20, 11, 1);
  for (const y of [17, 20.6]) box(g, '#a8402c', -10, y, 14, 1.6);
}
