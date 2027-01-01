// What's on each town's postcard: the view, you, whoever was with you by then and what you drove. Always by day, in the style of src/art.ts.
import { box, DAY, dot, grain, line, oval, paintBike, paintHero, paintMoose, paintMooseInBasket, paintVista, pine, poly, shape, type Ctx } from './art.ts';
import { paintCumin } from './cumin-art.ts';
import { CAR_JOBS, REPAIRS } from './rules/bike.ts';
import type { Look } from './rules/look.ts';
import type { CardTown } from './talks/postcards.ts';
import { paintCannery, paintCar, paintHarbor, wetPalette } from './towns/aberdeen-art.ts';
import { hillPalette, paintRiverfront, paintSleeper } from './towns/astoria-art.ts';
import { desertPalette, paintPeaks, paintSteelDeer, sage } from './towns/bend-art.ts';
import { paintTowed } from './still-art.ts';
import { paintSuv } from './suv-art.ts';
import { streetPalette } from './towns/burns-art.ts';
import { FAN, paintBlades, paintCool, paintFan } from './towns/burns-road-art.ts';
import { paintFlatHills, paintIceCream } from './towns/burns-street-art.ts';
import { paintSite } from './town-art.ts';
import { greenPalette, paintGreenCity, parked, rose } from './towns/portland-art.ts';

export const PICTURE = { w: 300, h: 186 };
export const STAMP = { w: 62, h: 58 };
const { w: W, h: H } = PICTURE;

/** Paints with (0, 0) at a spot, `s` times as big. */
function at(g: Ctx, x: number, y: number, s: number, paint: () => void) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  paint();
  g.restore();
}
/** The towns' views are made for a street 1080 wide. `road`: where it starts, in the picture. */
const VIEW = W / 1080;

const SCENES: Record<CardTown, (g: Ctx, look: Look, helmet: boolean) => void> = {
  Forks(g, look) {
    const road = 126;
    at(g, 0, 0, VIEW, () => paintVista(g, 1080, H / VIEW, road / VIEW, DAY, false));
    box(g, DAY.leaf, 0, road - 2, W, H);
    poly(g, DAY.road, 96, H, 176, road - 2, 196, road - 2, 262, H);
    for (const [y, l, w] of [[133, 6, 2], [147, 9, 3], [167, 13, 4]]) box(g, DAY.line, 184 - (y - road) * 0.08 - w / 2, y, w, l, 1);
    at(g, 62, 139, 0.5, () => paintSite(g, 'gas', DAY, false));
    for (const [x, y, h] of [[6, 150, 58], [288, 152, 70], [262, 140, 44]]) pine(g, DAY.leaf2, x, y, h);
    at(g, 150, 152, 1.25, () => paintHero(g, look));
    at(g, 206, 150, 1.35, () => {
      paintBike(g, DAY, REPAIRS.length);
      paintMooseInBasket(g, DAY);
    });
  },
  Aberdeen(g, look) {
    const p = wetPalette(false);
    const road = 126;
    at(g, 0, 0, VIEW, () => paintHarbor(g, 1080, H / VIEW, road / VIEW, p, false));
    at(g, 62, 138, 0.52, () => paintCannery(g, p, false));
    for (const [x, y, w] of [[36, 164, 24], [84, 178, 20]]) {
      oval(g, p.far, x, y, w, w * 0.22);
      oval(g, p.sky[4], x - w * 0.2, y - 1, w * 0.5, w * 0.07);
    }
    at(g, 232, 168, 1.1, () => paintCar(g, p, CAR_JOBS.length));
    at(g, 122, 152, 1.25, () => paintHero(g, look));
    at(g, 160, 159, 1.05, () => paintMoose(g));
    g.save();
    g.globalAlpha = 0.45;
    for (let i = 0; i < 46; i++) {
      const [x, y] = [(i * 67) % 310, (i * 41) % 180];
      line(g, p.cream, 1, () => { g.moveTo(x, y); g.lineTo(x - 3, y + 11); });
    }
    g.restore();
  },
  Astoria(g, look) {
    const p = hillPalette(false);
    const road = 128;
    at(g, 0, 0, VIEW, () => paintRiverfront(g, 1080, H / VIEW, road / VIEW, p, false));
    paintSleeper(g, false, 32, 146, 0.95, 1, true, 0);
    paintSleeper(g, false, 268, 144, 0.8, -1, false, 1);
    at(g, 234, 169, 1.1, () => paintCar(g, p, CAR_JOBS.length, ['seat']));
    at(g, 126, 151, 1.25, () => paintHero(g, look));
    at(g, 84, 157, 1.1, () => paintCumin(g));
    at(g, 162, 160, 1.05, () => paintMoose(g));
    paintSleeper(g, false, 22, 180, 1.2, 1, false, 2);
  },
  Portland(g, look, helmet) {
    const p = greenPalette(false);
    const road = 122;
    at(g, 0, 0, VIEW, () => paintGreenCity(g, 1080, H / VIEW, road / VIEW, p, false));
    box(g, p.floor, 0, road - 1, W, H);
    poly(g, p.road, 130, road - 1, 170, road - 1, 262, H, 38, H);
    for (const [y, l, w] of [[127, 6, 2], [139, 9, 3], [158, 14, 4]]) box(g, p.line, 150 - w / 2, y, w, l, 1);
    // What was on the bridge, down both sides of it
    for (const [x, y, s, color, turn, way] of [[104, 128, 0.4, 3, 0.5, 1], [88, 132, 0.45, 0, -0.7, 1], [64, 133, 0.5, 4, 0.3, -1], [40, 138, 0.6, 2, -0.5, 1], [16, 141, 0.7, 1, 0.6, 1], [196, 128, 0.4, 2, -0.5, 1], [212, 131, 0.45, 5, 0.6, -1], [236, 134, 0.5, 1, -0.3, 1], [262, 138, 0.6, 3, 0.5, -1], [288, 142, 0.7, 0, -0.5, 1]] as const) parked(g, p, x, y, s, color, turn, way);
    at(g, 238, 172, 1.1, () => paintCar(g, p, CAR_JOBS.length, ['seat', 'sidecar'], undefined, true));
    at(g, 26, 157, 1.1, () => paintCumin(g, 'happy', helmet));
    at(g, 68, 151, 1.25, () => paintHero(g, look));
    at(g, 106, 160, 1.05, () => paintMoose(g));
    for (const [x, y, r, c] of [[4, 183, 7, 0], [17, 186, 5.5, 1], [296, 184, 7, 3], [284, 187, 5, 0]]) rose(g, false, x, y, r, c);
  },
  Bend(g, look, helmet) {
    const p = desertPalette(false);
    const road = 118;
    at(g, 0, 0, VIEW, () => paintPeaks(g, 1080, H / VIEW, road / VIEW, p, false));
    box(g, p.floor, 0, road - 1, W, H);
    poly(g, p.road, 148, road - 1, 168, road - 1, 300, H, 96, H);
    for (const [x, y, s] of [[8, 126, 0.5], [92, 123, 0.4], [206, 122, 0.4], [288, 128, 0.6]]) sage(g, p, x, y, s);
    at(g, 36, 146, 1, () => paintSteelDeer(g, false));
    at(g, 246, 172, 1, () => {
      paintTowed(g, p, { fire: true, full: 1 });
      paintCar(g, p, CAR_JOBS.length, ['seat', 'sidecar'], undefined, true);
    });
    at(g, 90, 150, 1.2, () => paintHero(g, look));
    at(g, 54, 163, 1, () => paintMoose(g));
    at(g, 120, 167, 0.9, () => paintCumin(g, 'happy', helmet));
  },
  // Everybody in the car, and the car in the shade
  Burns(g, look, helmet) {
    const [p, road] = [streetPalette(false), 118];
    at(g, 0, 0, VIEW, () => paintFlatHills(g, 1080, H / VIEW, road / VIEW, { ...p, sky: [p.sky[0], ...p.sky.slice(0, 4)] }, false));
    box(g, p.floor, 0, road - 1, W, H);
    poly(g, p.road, 0, 150, W, 144, W, H, 0, H);
    for (const x of [6, 78, 150, 222, 294]) box(g, p.line, x - 20, 180, 34, 3, 1);
    for (const [x, y, s] of [[10, 132, 0.5], [286, 126, 0.5], [262, 140, 0.8]]) sage(g, p, x, y, s);
    at(g, 88, 141, 1.2, () => paintIceCream(g, p, false));
    poly(g, 'rgba(60,35,55,.42)', 28, 128, 262, 128, 296, H, 40, H);
    at(g, 216, 175, 1.14, () => {
      paintTowed(g, p, { fire: true, full: 1 });
      paintSuv(g, p, ['seat', 'sidecar', 'solar'], () => {
        paintCool(g, look, helmet);
        at(g, FAN.x, FAN.y, 1, () => { paintFan(g, FAN.r); paintBlades(g, FAN.r); });
      }, false, false);
    });
  },
};

/** Letters with a shadow to one side, as on an old poster. */
function letters(g: Ctx, text: string, x: number, y: number, size: number, color: string, under: string, off: number) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = under;
  for (let i = off; i > 0; i -= 0.5) g.fillText(text, x + i, y + i);
  g.fillStyle = color;
  g.fillText(text, x, y);
}

export function paintPicture(g: Ctx, name: CardTown, look: Look, helmet: boolean) {
  g.save();
  g.beginPath();
  g.rect(0, 0, W, H);
  g.clip();
  SCENES[name](g, look, helmet);
  letters(g, 'Greetings from', 11, 21, 14, '#fff6dc', '#3a2838', 1);
  letters(g, name.toUpperCase(), 10, 52, 36, '#fff6dc', '#d9573f', 3);
  g.globalAlpha = 0.1;
  box(g, '#fff0c8', 0, 0, W, H); // left in the sun
  g.globalAlpha = 1;
  grain(g, W, H, 1.2);
  g.restore();
}

const INKS: Record<CardTown, string> = { Forks: '#4f7a63', Aberdeen: '#5f7f8c', Astoria: '#d99a3f', Portland: '#b9556a', Bend: '#b5653f', Burns: '#7d5a86' };
/** A stamp with a paw on it, in the town's own color, and the postmark over its corner. */
export function paintStamp(g: Ctx, name: CardTown) {
  const [x, y, w, h] = [20, 3, 38, 46];
  box(g, '#fffaf0', x, y, w, h);
  g.save();
  g.globalCompositeOperation = 'destination-out'; // its toothed edge
  for (let i = 0; i <= 6; i++) for (const e of [y, y + h]) dot(g, '#000', x + (w * i) / 6, e, 1.7);
  for (let i = 0; i <= 7; i++) for (const e of [x, x + w]) dot(g, '#000', e, y + (h * i) / 7, 1.7);
  g.restore();
  box(g, INKS[name], x + 4, y + 4, w - 8, h - 8, 1);
  const [cx, cy] = [x + w / 2, y + h / 2 + 5];
  oval(g, '#fff6dc', cx, cy, 8, 6.6);
  for (const [dx, dy] of [[-9.4, -8], [-3.5, -13], [3.5, -13], [9.4, -8]]) oval(g, '#fff6dc', cx + dx, cy + dy, 2.9, 3.8);
  g.save();
  g.globalAlpha = 0.6;
  line(g, '#3a2838', 1.3, () => { g.arc(17, 40, 14, 0, Math.PI * 2); g.moveTo(26.5, 40); g.arc(17, 40, 9.5, 0, Math.PI * 2); });
  line(g, '#3a2838', 1.3, () => { for (const dy of [-6, 0, 6]) { g.moveTo(31, 40 + dy); g.quadraticCurveTo(36, 37 + dy, 41, 40 + dy); g.quadraticCurveTo(46, 43 + dy, 51, 40 + dy); } });
  g.restore();
}

/** Pegged to a string across the front of the tent, one for each town up to five. `low`: Aberdeen's shelter, which is wider. `wide`: where the string is on something bigger, which has room for eight: how far it reaches to each side, how high it is, and how far it sags. */
export function paintPegged(g: Ctx, cards: number, low = false, wide?: readonly [number, number, number]) {
  if (!cards) return;
  const n = Math.min(cards, wide ? 8 : 5);
  const [x, y, sag] = wide ?? (low ? [25, -4, 7] : [21, -3, 7]);
  const string = (k: number) => y + sag * (1 - k * k); // `k`: -1 to 1
  line(g, '#fff6dc', 1.2, () => { g.moveTo(-x, y); g.quadraticCurveTo(0, y + sag * 2, x, y); });
  const inks = [...Object.values(INKS)];
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0 : ((i / (n - 1)) * 2 - 1) * Math.min(0.75, (wide ? 0.12 : 0.2) * n);
    at(g, k * x, string(k), 1, () => {
      g.rotate(-k * 0.25 + (i % 2 ? 0.08 : -0.08));
      box(g, '#fff6dc', -5.2, 0, 10.4, 8, 0.8);
      box(g, inks[i % inks.length], -4.2, 1, 8.4, 6, 0.4);
      shape(g, '#d9573f', () => g.rect(-0.9, -1.6, 1.8, 3.4));
    });
  }
}
