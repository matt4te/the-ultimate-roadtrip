// What's on the road while you drive (src/scenes/Drive.ts), seen from behind the car. Each stands on y = 0, or lies around it.
import { box, dot, line, mooseHead, oval, poly, shape, type Ctx, type Palette } from '../art.ts';
import { CLOTH, HAIR, HAIR_COLORS, HATS, SKINS, type Look } from '../rules/look.ts';
import { GREEN } from '../towns/astoria-art.ts';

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

/** Yours, with the bike on the back. `looks`: Moose has turned round to look at you. */
export function paintBehind(g: Ctx, p: Palette, look: Look, night: boolean, looks: boolean) {
  paintTail(g, p, '#d08a3e', night ? '#8d6a4a' : '#f2d9a8', () => {
    // You, at the wheel
    const [hair, hat] = [HAIR[look.hair], HATS[look.hat]];
    const color = HAIR_COLORS[look.hairColor][1];
    box(g, CLOTH[look.shirt][1], -29, -52, 24, 14, 6);
    box(g, SKINS[look.skin][1], -20, -58, 6, 8, 2);
    dot(g, hair === 'Mohawk' || hair === 'Buzz cut' ? SKINS[look.skin][1] : color, -17, -62, 9);
    if (hair === 'Mohawk') box(g, color, -19.5, -76, 5, 18, 2);
    if (hair === 'Long' || hair === 'Bob') box(g, color, -26, -63, 18, 15, 4);
    if (hair === 'Ponytail') oval(g, color, -17, -54, 3.4, 8);
    if (hair === 'Bun') dot(g, color, -17, -72, 5);
    if (hair === 'Puffs') for (const s of [-1, 1]) dot(g, color, -17 + s * 9, -68, 5);
    if (hair === 'Braids') for (const s of [-1, 1]) box(g, color, -17 + s * 7 - 2, -60, 4, 14, 2);
    if (hat !== 'No hat') shape(g, CLOTH[look.hatColor][1], () => g.arc(-17, -63, 9.6, Math.PI, 0));
    // And Moose, in the front
    g.save();
    g.translate(16, -56);
    g.scale(0.92, 0.92);
    if (looks) mooseHead(g, false);
    else {
      for (const s of [-1, 1]) poly(g, '#9c7350', s * 11, -3, s * 11.5, -18, s * 2.5, -9);
      oval(g, '#9c7350', 0, 0, 12, 10.5);
      line(g, '#4d382f', 1.8, () => { for (const x of [-5, 0, 5]) { g.moveTo(x, -9); g.lineTo(x * 0.9, -2); } });
    }
    g.restore();
  });
  for (const [x, y, r] of [[-40, -38, 4], [38, -16, 5], [30, -80, 3], [-12, -14, 3.5]]) dot(g, '#8d4a35', x, y, r);
  box(g, p.metal, -50, -16, 100, 8, 3);
  for (const s of [-1, 1]) {
    box(g, p.red, s * 42 - 5, -40, 10, 12, 2.5);
    if (night) dot(g, 'rgba(255,90,60,.35)', s * 42, -34, 12);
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
