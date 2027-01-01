// What's on the road while you drive (src/scenes/Drive.ts), seen from behind the car. Each stands on y = 0, or lies around it.
import { box, dot, line, mooseHead, oval, poly, shape, trimOf, type Ctx, type Palette } from '../art.ts';
import { CLOTH, HAIR, HAIR_COLORS, HATS, PANTS, PANTS_COLORS, PATTERNS, SKINS, type Look } from '../rules/look.ts';
import { cuminHead } from '../cumin-art.ts';
import { helmetOn } from '../rules/bike.ts';
import { YOURS } from '../rules/cumin.ts';
import { RIDDEN } from '../rules/wren.ts';
import { dice } from '../rules/dice.ts';
import type { Trip } from '../rules/trip.ts';
import { paintMounted } from '../farm.ts';
import { paintSuvTail } from '../suv-art.ts';
import { GREEN } from '../towns/astoria-art.ts';
import { googly } from '../towns/bend-art.ts';

export function words(g: Ctx, text: string, x: number, y: number, size: number, color: string) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}

/** A hatchback from behind, 100 wide and 84 tall. `inside` paints who's in the back window, around (0, -52). */
function paintTail(g: Ctx, p: Palette, body: string, dark: string, inside: () => void) {
  oval(g, p.shade, 0, 0, 56, 8);
  for (const s of [-1, 1]) box(g, p.ink, s * 36 - 9, -17, 18, 18, 4);
  poly(g, body, -43, -42, -33, -80, -28, -84, 28, -84, 33, -80, 43, -42);
  g.save();
  g.beginPath();
  g.moveTo(-35, -46); g.lineTo(-28, -76); g.lineTo(28, -76); g.lineTo(35, -46);
  g.closePath();
  g.fillStyle = dark;
  g.fill();
  g.clip();
  inside();
  g.restore();
  box(g, body, -48, -46, 96, 36, 9);
  box(g, 'rgba(40,20,40,.16)', -48, -24, 96, 14, 7);
}

/** The back of your shirt. A heart, a star or mountains are on the front, so it's plain from here. */
function shirtBack(g: Ctx, look: Look, x: number, y: number, w: number, h: number, r: number) {
  const [pattern, trim] = [PATTERNS[look.pattern], trimOf(look)];
  box(g, CLOTH[look.shirt][1], x, y, w, h, r);
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.clip();
  if (pattern === 'Stripes') for (let at = y + 4; at < y + h; at += 6) box(g, trim, x, at, w, 2.6);
  if (pattern === 'Dots') for (let i = 0; 3 + i * 5 < h; i++) for (let at = i % 2 ? 6.5 : 3; at < w; at += 7) dot(g, trim, x + at, y + 3 + i * 5, 1.4);
  if (pattern === 'Checks') {
    for (let at = 2; at < w; at += 8) box(g, 'rgba(40,20,40,.3)', x + at, y, 4, h);
    for (let at = 3; at < h; at += 8) box(g, 'rgba(40,20,40,.3)', x, y + at, w, 4);
  }
  if (pattern === 'Sailor collar') box(g, trim, x + 3.5, y - 2, w - 7, 13, 1);
  if (pattern === 'Tie-dye') {
    const [cx, cy, colors] = [x + w / 2, y + h / 2, ['#dd8390', '#efb765', '#3f8a86', '#fff3d2', '#7d5a86', '#efb765', '#3f8a86']];
    colors.forEach((c, i) => {
      const [a, b] = [(i / 7) * Math.PI * 2, ((i + 1.05) / 7) * Math.PI * 2];
      poly(g, c, cx, cy, cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, cx + Math.cos(a + 0.7) * 26, cy + Math.sin(a + 0.7) * 26, cx + Math.cos(b + 0.7) * 26, cy + Math.sin(b + 0.7) * 26, cx + Math.cos(b) * 9, cy + Math.sin(b) * 9);
    });
  }
  g.restore();
}

/** Your head and shoulders from behind, with your head around (x, y). */
function yourBack(g: Ctx, look: Look, x: number, y: number) {
  const [hair, hat] = [HAIR[look.hair], HATS[look.hat]];
  const color = HAIR_COLORS[look.hairColor][1];
  const bare = hat === 'No hat' || hat === 'Headphones' || hat === 'Flower crown' || hat === 'Rose'; // these sit on the hair
  shirtBack(g, look, x - 12, y + 10, 24, 14, 6);
  box(g, SKINS[look.skin][1], x - 3, y + 4, 6, 8, 2);
  dot(g, hair === 'Mohawk' || hair === 'Buzz cut' ? SKINS[look.skin][1] : color, x, y, 9);
  if (hair === 'Mohawk') box(g, color, x - 2.5, y - 14, 5, 18, 2);
  if (hair === 'Long' || hair === 'Bob' || hair === 'Long with bangs' || hair === 'Side sweep' || hair === 'Half up' || hair === 'Waves') box(g, color, x - 9, y - 1, 18, 15, 4);
  if (hair === 'Waves') for (const s of [-1, 1]) for (const [a, b] of [[9, -2], [10.5, 4], [9.5, 10], [5, 14]]) dot(g, color, x + a * s, y + b, 3.8);
  if (hair === 'Half up' && bare) dot(g, color, x, y - 11, 4.8);
  if (hair === 'Afro') for (const [a, b, r] of bare ? [[0, -4, 13.5]] : [[-7, 2, 6.5], [7, 2, 6.5]]) dot(g, color, x + a, y + b, r);
  if (hair === 'Pigtails') for (const s of [-1, 1]) {
    oval(g, color, x + s * 12.5, y + 5, 3.8, 8, -0.3 * s);
    dot(g, '#efb765', x + s * 9.6, y - 1, 1.8);
  }
  if (hair === 'Side braid') {
    for (const [b, r] of [[5, 3.6], [9.5, 3.3], [13.5, 2.9]]) dot(g, color, x + 7.5, y + b, r); // the side it's on from the front
    dot(g, '#efb765', x + 7.5, y + 16.6, 1.6);
  }
  if (hair === 'Space buns') for (const s of [-1, 1]) dot(g, color, x + s * (bare ? 7 : 9), y + (bare ? -10 : 4), bare ? 4.8 : 4.2);
  if (hair === 'High ponytail') {
    oval(g, color, x, y + (bare ? 5 : 8), 4.4, bare ? 11 : 8);
    if (bare) dot(g, '#efb765', x, y - 7, 2.2);
  }
  if (hair === 'Curly bob') for (const [a, b] of [[-9, -4], [9, -4], [-10, 2], [10, 2], [-7, 7], [7, 7], [0, 8], [-5, -8], [5, -8]]) dot(g, color, x + a, y + b, 4.4);
  if (hair === 'Ponytail') oval(g, color, x, y + 8, 3.4, 8);
  if (hair === 'Bun') dot(g, color, x, y - 10, 5);
  if (hair === 'Puffs') for (const s of [-1, 1]) dot(g, color, x + s * 9, y - 6, 5);
  if (hair === 'Braids') for (const s of [-1, 1]) box(g, color, x + s * 7 - 2, y + 2, 4, 14, 2);
  const c = CLOTH[look.hatColor][1];
  const dome = (color: string) => shape(g, color, () => g.arc(x, y - 1, 9.6, Math.PI, 0));
  if (hat === 'Bucket hat') {
    poly(g, c, x - 8, y - 12, x + 8, y - 12, x + 10, y - 3, x - 10, y - 3);
    poly(g, c, x - 10, y - 4, x + 10, y - 4, x + 14.5, y + 1.5, x - 14.5, y + 1.5);
    poly(g, 'rgba(40,20,40,.18)', x - 10, y - 4, x + 10, y - 4, x + 14.5, y + 1.5, x - 14.5, y + 1.5);
  } else if (hat === 'Rain hat') {
    dome(c);
    poly(g, c, x - 10, y - 4, x + 10, y - 4, x + 14, y + 4, x, y + 8, x - 14, y + 4);
    poly(g, 'rgba(40,20,40,.18)', x - 10, y - 2.5, x + 10, y - 2.5, x + 14, y + 4, x, y + 8, x - 14, y + 4);
  } else if (hat === 'Rose') {
    poly(g, '#5f8a5a', x + 7, y - 7, x + 14.5, y - 8, x + 11, y - 3);
    dot(g, c, x + 7.5, y - 7, 4);
    line(g, 'rgba(40,20,40,.4)', 0.9, () => g.arc(x + 7.5, y - 7, 2.1, 0.4, 4.4));
  } else if (hat === 'Potato hat') {
    shape(g, '#a8713f', () => { g.moveTo(x - 10.8, y); g.bezierCurveTo(x - 14, y - 10, x - 9, y - 19, x - 2, y - 18.5); g.bezierCurveTo(x + 6, y - 21, x + 13, y - 15, x + 11.5, y - 8); g.quadraticCurveTo(x + 12.5, y - 3, x + 10.8, y); });
    shape(g, '#d8a25c', () => { g.moveTo(x - 10, y); g.bezierCurveTo(x - 13, y - 10, x - 8.6, y - 18, x - 2, y - 17.4); g.bezierCurveTo(x + 4, y - 19.4, x + 10, y - 15, x + 9, y - 8); g.quadraticCurveTo(x + 10, y - 3, x + 8.4, y); });
    for (const [a, b] of [[-5, -11], [3, -13], [5.6, -7], [-2, -7]]) oval(g, '#8a5a30', x + a, y + b, 1.8, 1.1);
    box(g, c, x - 11, y - 3, 22, 5, 2.5);
  } else if (hat === 'Sun hat') {
    dome('#ecd09a');
    oval(g, '#e2bf80', x, y - 1, 17.5, 3.6);
    box(g, c, x - 9.4, y - 5.4, 18.8, 3.6, 1);
  } else if (hat === 'Cowboy hat') {
    shape(g, c, () => { g.moveTo(x - 9, y - 1); g.lineTo(x - 7.8, y - 11.5); g.quadraticCurveTo(x - 4.5, y - 16, x, y - 12); g.quadraticCurveTo(x + 4.5, y - 16, x + 7.8, y - 11.5); g.lineTo(x + 9, y - 1); g.closePath(); });
    shape(g, c, () => { g.moveTo(x - 17, y - 5.5); g.quadraticCurveTo(x, y + 0.5, x + 17, y - 5.5); g.quadraticCurveTo(x + 12, y + 2.6, x, y + 2.4); g.quadraticCurveTo(x - 12, y + 2.6, x - 17, y - 5.5); });
    line(g, 'rgba(40,20,40,.45)', 1.8, () => { g.moveTo(x - 8.4, y - 4); g.quadraticCurveTo(x, y - 2, x + 8.4, y - 4); });
  } else if (hat === 'Bandana') {
    dome(c);
    poly(g, c, x - 9.6, y - 1.4, x + 9.6, y - 1.4, x, y + 4);
    for (const s of [-1, 1]) poly(g, c, x, y + 1.5, x + s * 7.5, y + 9, x + s * 2, y + 10.5);
    for (const [a, b] of [[-5, -4], [0, -7], [5, -4]]) dot(g, 'rgba(255,240,210,.8)', x + a, y + b, 1.1);
  } else if (hat === 'Headphones') {
    line(g, '#2f2635', 2.6, () => g.arc(x, y - 1, 10.6, Math.PI, 0));
    for (const s of [-1, 1]) box(g, c, x + s * 10.6 - 2.4, y - 4, 4.8, 9, 2.2);
  } else if (hat === 'Flower crown') {
    for (const [a, b] of [[-9, -2], [-4.6, -0.4], [0, 0], [4.6, -0.4], [9, -2]]) {
      for (let i = 0; i < 5; i++) dot(g, c, x + a + Math.cos(i * 1.257) * 1.6, y - 3 + b + Math.sin(i * 1.257) * 1.6, 1.4);
      dot(g, '#fff3d2', x + a, y - 3 + b, 1);
    }
  } else if (hat !== 'No hat') {
    dome(c);
    if (hat === 'Cat beanie') for (const s of [-1, 1]) poly(g, c, x + s * 1.5, y - 9, x + s * 8.5, y - 17, x + s * 9.6, y - 2);
  }
}
/** Moose's head from behind, or his face. */
function mooseBack(g: Ctx, x: number, y: number, size: number, looks: boolean) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  if (looks) mooseHead(g, false);
  else {
    for (const s of [-1, 1]) poly(g, '#9c7350', s * 11, -3, s * 11.5, -18, s * 2.5, -9);
    oval(g, '#9c7350', 0, 0, 12, 10.5);
    line(g, '#4d382f', 1.8, () => { for (const x of [-5, 0, 5]) { g.moveTo(x, -9); g.lineTo(x * 0.9, -2); } });
  }
  g.restore();
}

/** One of your legs from behind, 8 wide, from `y` down. */
function legBack(g: Ctx, look: Look, x: number, y: number, long: number) {
  const [pants, c, skin] = [PANTS[look.pants], PANTS_COLORS[look.pantsColor][1], SKINS[look.skin][1]];
  const short = pants === 'Shorts' || pants === 'Skirt';
  box(g, short ? skin : c, x, y, 8, long, 3);
  if (short) box(g, c, x, y, 8, 13, 2);
  if (pants === 'Flares') poly(g, c, x + 1, y + long - 14, x + 7, y + long - 14, x + 10.5, y + long, x - 2.5, y + long);
  if (pants === 'Striped leggings') for (let at = y + 9; at < y + long - 2; at += 6) box(g, 'rgba(255,243,210,.85)', x, at, 8, 2.6);
}

/** You on the bike from behind, 100 tall, with Moose in the basket: he looks past you. `looks`: he has turned round. `step`: which foot is down. */
export function paintBikeBehind(g: Ctx, p: Palette, look: Look, night: boolean, looks: boolean, step: 1 | -1) {
  oval(g, p.shade, 0, 0, 26, 5);
  mooseBack(g, 19, -68, 0.82, looks);
  box(g, p.gold, 6, -60, 26, 10, 3); // the edge of the basket
  line(g, p.ink, 4, () => { g.moveTo(-23, -56); g.lineTo(23, -56); });
  box(g, p.ink, -3.5, -36, 7, 36, 3.5);
  for (const s of [-1, 1] as const) {
    const down = s === step ? 0 : -9;
    legBack(g, look, s * 8 - 4, -44, 32 + down);
    box(g, p.ink, s * 9 - 5, -14 + down, 10, 6, 2.5);
  }
  line(g, PATTERNS[look.pattern] === 'Two-tone' ? trimOf(look) : CLOTH[look.shirt][1], 7, () => { for (const s of [-1, 1]) { g.moveTo(s * 10, -68); g.lineTo(s * 20, -58); } });
  for (const s of [-1, 1]) dot(g, SKINS[look.skin][1], s * 21, -57, 3.6);
  shirtBack(g, look, -12, -74, 24, 33, 8);
  const [pants, cloth] = [PANTS[look.pants], PANTS_COLORS[look.pantsColor][1]];
  if (pants === 'Skirt') poly(g, cloth, -11, -48, 11, -48, 16, -32, -16, -32);
  if (pants === 'Overalls') {
    line(g, cloth, 3, () => { g.moveTo(-8, -73); g.lineTo(5, -54); g.moveTo(8, -73); g.lineTo(-5, -54); });
    box(g, cloth, -12, -56, 24, 15, 4);
  }
  box(g, 'rgba(40,20,40,.14)', -12, -50, 24, 9, 4);
  yourBack(g, look, 0, -84);
  box(g, p.metal, -13, -40, 26, 4, 2); // the rack
  box(g, p.red, -4, -34, 8, 6, 2);
  if (night) dot(g, 'rgba(255,90,60,.35)', 0, -31, 11);
}

/** Wren from behind, up on her tall bike, which is bolted to the driver's side. About 136 tall. `solar`: the panel is beside her, over the roof. */
function wrenBeside(g: Ctx, p: Palette, night: boolean, solar: boolean) {
  g.save();
  g.translate(-63, 0);
  if (solar) paintMounted(g, p, 2, -88, 43, -122);
  oval(g, p.shade, 0, 0, 13, 5);
  line(g, p.metal, 4, () => { for (const y of [-22, -48]) { g.moveTo(0, y); g.lineTo(24, y + 3); } }); // the bolts, more or less
  line(g, '#8d97a5', 4, () => { g.moveTo(0, -18); g.lineTo(0, -56); });
  line(g, '#d9573f', 5, () => { g.moveTo(0, -52); g.lineTo(0, -92); });
  box(g, p.ink, -3.5, -36, 7, 36, 3.5);
  dot(g, '#ff9d3c', 0, -30, 2.6);
  line(g, p.ink, 3.4, () => { g.moveTo(-17, -103); g.lineTo(17, -103); });
  for (const s of [-1, 1]) {
    box(g, '#64476b', s * 7.5 - 3.5, -94, 7, 28, 3);
    box(g, '#8a5a3c', s * 8.5 - 4, -68, 8, 5, 2);
    line(g, '#f4ead6', 6, () => { g.moveTo(s * 8, -111); g.lineTo(s * 15, -104); });
    dot(g, '#d99a6a', s * 16, -103, 3);
  }
  box(g, p.ink, -9, -95, 18, 6, 3);
  box(g, '#7d5a86', -10, -116, 20, 24, 6);
  line(g, '#64476b', 2.6, () => { g.moveTo(-6, -115); g.lineTo(4, -100); g.moveTo(6, -115); g.lineTo(-4, -100); }); // the straps
  poly(g, '#2f2230', -9.5, -126, 9.5, -126, 11.5, -109, -11.5, -109);
  // Her bandana, and the knot in it
  shape(g, '#d9573f', () => { g.arc(0, -125, 10.4, Math.PI * 0.94, Math.PI * 2.06); g.quadraticCurveTo(0, -119, -10.4, -123); });
  poly(g, '#b8432f', 0, -122, -8, -113, -2, -112);
  poly(g, '#b8432f', 0, -122, 7, -111, 1, -111);
  for (const [x, y] of [[-5, -129], [1, -132], [6, -128]]) dot(g, '#fff6dc', x, y, 1.1);
  if (night) dot(g, 'rgba(255,157,60,.4)', 0, -30, 9);
  g.restore();
}

/** Yours, with the bike on the back, what's been added to it, and Cumin's head out of the window once he's with you. `looks`: Moose has turned round to look at you. */
export function paintBehind(g: Ctx, p: Palette, trip: Trip, night: boolean, looks: boolean) {
  const { look, fitted } = trip;
  const wren = trip.wren === RIDDEN && fitted.includes('sidecar');
  if (wren) wrenBeside(g, p, night, fitted.includes('solar'));
  if (trip.cumin >= YOURS) {
    g.save();
    g.translate(wren ? 49 : -49, -64); // her bike is in front of his window
    g.rotate(wren ? 0.12 : -0.12);
    if (looks) cuminHead(g, night ? 'scared' : 'happy', helmetOn(trip));
    else {
      for (const s of [-1, 1]) oval(g, '#8a5a34', s * 13, -2, 5, 9, s * -0.3);
      oval(g, helmetOn(trip) ? p.gold : '#c99258', 0, -2, 12.5, 12);
      if (!helmetOn(trip)) line(g, '#8a5a34', 3, () => { g.moveTo(0, -13); g.lineTo(0, 3); });
    }
    g.restore();
  }
  const up = trip.suv ? 10 : 0; // how much higher its roof is
  if (fitted.includes('rack')) {
    g.save();
    g.translate(0, -up);
    line(g, p.ink, 3, () => { g.moveTo(-27, -87); g.lineTo(27, -87); });
    box(g, p.teal, -24, -99, 26, 11, 3);
    box(g, p.red, 4, -97, 19, 9, 3);
    g.restore();
  }
  const glass = night ? '#8d6a4a' : '#f2d9a8';
  const inside = () => {
    yourBack(g, look, -17, -62 - up);
    mooseBack(g, 16, -56 - up, 0.92, looks);
  };
  if (trip.suv) paintSuvTail(g, p, glass, inside);
  else {
    paintTail(g, p, '#d08a3e', glass, inside);
    for (const [x, y, r] of [[-40, -38, 4], [38, -16, 5], [30, -80, 3], [-12, -14, 3.5]]) dot(g, '#8d4a35', x, y, r);
  }
  if (!trip.suv) box(g, p.metal, -50, -16, 100, 8, 3);
  for (const s of [-1, 1]) {
    if (!trip.suv) box(g, p.red, s * 42 - 5, -40, 10, 12, 2.5); // the SUV has one all the way across
    if (night) dot(g, 'rgba(255,90,60,.35)', s * 42, trip.suv ? -43 : -34, 12);
  }
  // The bike
  line(g, p.ink, 3, () => { for (const x of [-19, 19]) { g.moveTo(x + 13, -24); g.arc(x, -24, 13, 0, Math.PI * 2); } });
  line(g, '#c23c27', 3.4, () => { g.moveTo(-19, -24); g.lineTo(-8, -41); g.lineTo(12, -41); g.lineTo(-1, -24); g.closePath(); g.moveTo(12, -41); g.lineTo(19, -24); g.moveTo(-1, -24); g.lineTo(-9, -44); });
  line(g, p.ink, 3, () => { g.moveTo(-14, -45); g.lineTo(-5, -45); g.moveTo(8, -46); g.lineTo(16, -46); });
}

/** Someone else's car, for some years now. */
export function paintWreck(g: Ctx, p: Palette, kind: number) {
  const body = ['#6f9a98', '#a7a08c', '#b0706a'][kind % 3];
  g.save();
  g.rotate(kind % 2 ? 0.05 : -0.06);
  paintTail(g, p, body, p.ink, () => {
    line(g, 'rgba(255,246,220,.4)', 1.6, () => { g.moveTo(-10, -76); g.lineTo(-3, -62); g.lineTo(-14, -55); g.moveTo(-3, -62); g.lineTo(12, -58); });
  });
  for (const [x, y, r] of [[-36, -36, 7], [22, -18, 6], [33, -72, 5], [-8, -30, 4]]) dot(g, '#8d4a35', x, y, r);
  box(g, p.ink, -47, -40, 10, 10, 2);
  box(g, p.red, 37, -40, 10, 10, 2);
  box(g, p.cream, -12, -33, 24, 10, 1.5);
  g.restore();
  // It has been here long enough for things to grow
  for (const [x, h] of [[-46, 24], [-38, 16], [-30, 20], [30, 14], [40, 26], [47, 18]]) poly(g, p.leaf2, x - 4, 3, x - 2 + (x % 3), -h, x + 4, 3);
}

/** A hole in the road, about 100 wide. On a bridge you see the river through it. */
export function paintHole(g: Ctx, p: Palette, through: boolean) {
  const rim = (c: string, k: number, dy = 0) => poly(g, c, ...[-50, -2, -38, -12, -18, -11, -4, -16, 16, -12, 34, -14, 50, -3, 42, 9, 22, 10, 6, 15, -16, 11, -36, 13].map((v, i) => v * k + (i % 2 ? dy : 0)));
  rim(p.line, 1.06);
  rim(p.ink, 0.94);
  if (through) {
    g.save();
    rim(p.teal, 0.8, 3);
    g.restore();
    for (const [x, y, w] of [[-22, 2, 20], [6, 6, 16], [12, -3, 14]]) box(g, 'rgba(255,240,205,.75)', x, y, w, 2.4, 1.2);
  } else {
    oval(g, '#8fb0b8', 2, 3, 28, 6);
    oval(g, 'rgba(255,255,255,.45)', -6, 1.5, 9, 1.8);
  }
}

/** A cone that someone has put by a hole, 40 tall. Flat holes cast no shadow, and this does. */
export function paintCone(g: Ctx) {
  poly(g, '#b8432f', -15, 2, 15, 2, 12, -4, -12, -4);
  poly(g, '#e8542f', -10, -3, 10, -3, 3, -40, -3, -40);
  poly(g, '#fff3d2', -7.6, -12, 7.6, -12, 5.4, -23, -5.4, -23);
}

/** What's worth stopping for stands out: a sunny disc behind it. About 40 across, around (0, 0). */
export function paintFind(g: Ctx, p: Palette, loot: () => void) {
  dot(g, 'rgba(255,214,120,.35)', 0, 0, 25);
  dot(g, '#fff3d2', 0, 0, 19.5);
  dot(g, p.gold, 0, 0, 17.5);
  dot(g, '#fff3d2', 0, 0, 15.5);
  g.save();
  g.scale(0.86, 0.86);
  loot();
  g.restore();
}

/** One tower of Aberdeen's drawbridge, with the road through it. `half`: half of the road's width. */
export function paintGate(g: Ctx, p: Palette, night: boolean, half: number) {
  for (const s of [-1, 1]) {
    box(g, p.metal, s * (half + 60) - 48, -1000, 96, 1000, 4);
    for (const y of [-250, -480, -710]) box(g, night ? '#ffcf73' : p.ink, s * (half + 60) - 18, y - 60, 36, 60, 4);
  }
  box(g, p.metal, -half - 110, -1080, half * 2 + 220, 130, 6);
  box(g, p.red, -half - 130, -1110, half * 2 + 260, 40, 6);
  dot(g, '#8fd08a', 0, -1015, 30);
}

/** One frame of the long green bridge, where it goes up and over. */
export function paintFrame(g: Ctx, night: boolean, half: number) {
  const c = GREEN[night ? 'night' : 'day'];
  for (const s of [-1, 1]) box(g, c, s * (half + 40) - 19, -1500, 38, 1500);
  box(g, c, -half - 60, -1500, half * 2 + 120, 48);
  box(g, c, -half - 60, -1290, half * 2 + 120, 26);
  line(g, c, 22, () => { for (let i = 0; i < 4; i++) { const x = -half - 40 + ((half * 2 + 80) / 4) * i; g.moveTo(x, i % 2 ? -1280 : -1480); g.lineTo(x + (half * 2 + 80) / 4, i % 2 ? -1480 : -1280); } });
}

/** A windsock on a post, 150 tall. With wind in it, it points right. */
export function paintSock(g: Ctx, p: Palette, blown: boolean) {
  box(g, p.cream, -3, -150, 6, 150, 2);
  g.save();
  g.translate(0, -143);
  g.rotate(blown ? 0.06 : 1.4);
  for (let i = 0; i < 5; i++) {
    const at = (k: number) => 15 - k * 1.7;
    poly(g, i % 2 ? '#fff3d2' : '#e8542f', i * 18, -at(i), i * 18 + 18, -at(i + 1), i * 18 + 18, at(i + 1), i * 18, at(i));
  }
  g.restore();
}

export function paintSign(g: Ctx, p: Palette, night: boolean, top: string, below: string, wide: number, color = GREEN[night ? 'night' : 'day']) {
  box(g, p.trunk, -wide * 0.32, -60, 5, 60);
  box(g, p.trunk, wide * 0.32 - 5, -60, 5, 60);
  box(g, p.cream, -wide / 2, -112, wide, 60, 6);
  box(g, color, -wide / 2 + 3, -109, wide - 6, 54, 4);
  const ink = color === p.gold ? p.ink : '#fff6dc';
  words(g, top, 0, -93, 21, ink);
  words(g, below, 0, -70, 16, ink);
}

/** A rock in the sea, with a hopeful tree, about 400 tall. */
export function paintStack(g: Ctx, p: Palette) {
  poly(g, p.near, -180, 0, -140, -210, -60, -320, 60, -290, 130, -170, 180, 0);
  poly(g, p.mid, -180, 0, -140, -210, -60, -320, -40, -180, -90, 0);
  box(g, 'rgba(255,246,220,.55)', -195, -8, 390, 12, 6);
  poly(g, p.leaf, -45, -300, -5, -470, 38, -290);
}

/** A house with a porch, about 400 tall. `kind`: which of three. */
export function paintHouse(g: Ctx, p: Palette, night: boolean, kind: number) {
  const wall = (night ? ['#37506b', '#4a4a70', '#3a5a5e'] : ['#e6b45e', '#7fa6b0', '#cf7f63'])[kind];
  const [roof, trim, glass] = night ? ['#1b2c48', '#7f93a4', '#132339'] : ['#6b5560', '#fbf0d2', '#56606a'];
  const lit = night && kind !== 1 ? '#ffcf73' : glass;
  box(g, wall, -145, -280, 290, 280);
  poly(g, roof, -180, -264, 0, -420, 180, -264);
  box(g, lit, -27, -350, 54, 50, 4);
  for (const x of [-115, 51]) { box(g, trim, x - 7, -247, 78, 88, 4); box(g, x < 0 ? lit : glass, x, -240, 64, 74, 3); }
  poly(g, roof, -171, -118, -141, -154, 141, -154, 171, -118);
  for (const x of [-153, -57, 39, 135]) box(g, trim, x, -118, 14, 118);
  box(g, trim, -27, -102, 54, 102, 3);
  for (let x = -170; x < 170; x += 22) dot(g, x % 4 ? p.leaf : p.leaf2, x, -8, 22); // the garden, coming in
}

/** A piece of hedge, 700 by 330, growing in from the right: its rounded end is at x = 20, and it stands on y = 320. `flower` paints a rose. */
export function paintHedge(g: Ctx, p: Palette, night: boolean, seed: number, flower: ((x: number, y: number, size: number, color: number) => void) | null) {
  const d = dice(seed, 'hedge');
  box(g, p.shade, 24, 306, 670, 18, 9);
  box(g, p.edge, 34, 90, 666, 226, 60);
  for (let x = 70; x < 690; x += 50) dot(g, p.edge, x, 96 + d.next() * 22, 46);
  for (let i = 0; i < 230; i++) {
    const [x, r] = [50 + d.next() * 640, 11 + d.next() * 15];
    dot(g, i % 5 < 3 ? p.leaf : p.leaf2, x, 72 + (x < 90 ? 30 : 0) + d.next() * (x < 90 ? 190 : 226), r);
  }
  // Its end is lighter, so the gap is easy to see
  line(g, night ? '#8fc0a0' : '#cfe08a', 7, () => { g.moveTo(78, 88); g.quadraticCurveTo(26, 120, 30, 200); g.lineTo(32, 300); });
  if (flower) for (let i = 0; i < 17; i++) flower(60 + d.next() * 610, 80 + d.next() * 210, 15 + d.next() * 13, d.below(4));
}

/** A tumbleweed, 100 across, around (0, 0). `eyes`: Bend's sculptures aren't the only ones. */
export function paintWeed(g: Ctx, night: boolean, seed: number, eyes: boolean) {
  const d = dice(seed, 'tumbleweed');
  const [dark, mid, light] = night ? ['#55465f', '#8f7a86', '#c9b3a8'] : ['#6f4c2c', '#b07f45', '#ecc887'];
  g.save();
  g.globalAlpha = night ? 0.75 : 0.62;
  dot(g, dark, 0, 0, 41);
  g.restore();
  // Twigs that all curl round the same way, and a few that stick out
  for (const [c, n, w] of [[dark, 26, 3.4], [mid, 34, 3], [light, 22, 2.4]] as const) line(g, c, w, () => {
    for (let i = 0; i < n; i++) {
      const [a, r, turn] = [d.next() * Math.PI * 2, 10 + d.next() * 34, 0.7 + d.next() * 1.1];
      const at = (b: number, k: number) => [Math.cos(b) * k, Math.sin(b) * k] as const;
      const out = Math.min(48, r + 4 + d.next() * 9);
      g.moveTo(...at(a, r));
      g.quadraticCurveTo(...at(a + turn / 2, out * 1.12), ...at(a + turn, i % 6 ? r * 0.92 : 49));
    }
  });
  if (!eyes) return;
  googly(g, night, -16, -8, 14, 0.7, 0.5);
  googly(g, night, 15, -10, 17, -0.4, 0.8);
}
