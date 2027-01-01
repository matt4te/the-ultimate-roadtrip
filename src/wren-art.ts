// How Wren looks, and her tall bike. The rules are in src/rules/wren.ts, and her words in src/wren.ts. Matt picked the red bandana.
import { box, dot, line, oval, poly, shape, type Ctx, type Palette } from './art.ts';
import { paintMounted } from './farm.ts';

const TAU = Math.PI * 2;
const INK = '#2f2635';
const [SKIN, SHADE, HAIR, SUIT, SUIT2, SHIRT, RED, STEEL] = ['#d99a6a', '#bd7f52', '#2f2230', '#7d5a86', '#64476b', '#f4ead6', '#d9573f', '#dfe4ea'];

/** A wrench, with the end at (0, 0) and the jaws `long` above it. */
function wrench(g: Ctx, long: number, w: number, c: string) {
  line(g, c, w, () => { g.moveTo(0, 0); g.lineTo(0, -long); });
  line(g, c, w, () => g.arc(0, -long - w * 1.3, w * 1.4, -0.75, Math.PI + 0.75));
}

/** On her feet, about as tall as you. Without `legs`, to sit on something. */
export function paintWren(g: Ctx, legs = true) {
  if (legs) oval(g, 'rgba(40,25,50,.28)', 0, 19, 14, 4.5);
  poly(g, HAIR, -10, -20, 10, -20, 13, -3.5, -13, -3.5);
  if (legs) for (const x of [-7, 1]) box(g, SUIT2, x, 8, 6, 9, 2), box(g, '#8a5a3c', x - 0.5, 15.5, 7.5, 4, 2);
  for (const x of [-12, 7]) box(g, SHIRT, x, -4, 5, 11, 2.5);
  box(g, SUIT, -8.5, -6, 17, 17, 4.5);
  box(g, SUIT2, -8.5, 6, 17, 2.4);
  box(g, '#fff6dc', 0.5, -2.5, 6.5, 3.6, 1);
  line(g, RED, 1, () => { g.moveTo(1.8, -0.8); g.lineTo(5.8, -0.8); });
  dot(g, SKIN, -9.5, 8, 2.6);
  g.save();
  g.translate(10, 9);
  g.rotate(0.42);
  wrench(g, 13, 2.6, INK);
  wrench(g, 13, 1.5, STEEL);
  g.restore();
  dot(g, SKIN, 9.5, 8, 2.6);
  dot(g, SKIN, 0, -13, 9.5);
  poly(g, HAIR, -10, -17, 1, -18.5, -6, -14.5, -9.6, -10);
  shape(g, RED, () => { g.arc(0, -14, 10.4, Math.PI * 0.98, TAU + 0.06); g.quadraticCurveTo(0, -19, -10.4, -13); });
  poly(g, RED, -9, -16, -17, -20, -16, -12);
  for (const [x, y] of [[-4, -20], [2, -22], [6, -18.5]]) dot(g, '#fff6dc', x, y, 1);
  dot(g, INK, -1, -12, 1.5);
  dot(g, INK, 5, -12, 1.5);
  line(g, INK, 1.1, () => { g.moveTo(-3.2, -14.6); g.lineTo(0.4, -14.2); g.moveTo(3.6, -14.8); g.lineTo(7, -16); }); // one brow up
  oval(g, 'rgba(47,38,53,.5)', -4, -8.2, 2.4, 1.1, -0.4); // grease
}

/** From the chest up, in front of tools with her name on them. She ran out of paint at the last. */
export function paintWrenUp(g: Ctx, p: Palette) {
  box(g, '#a9bba6', -52, -62, 104, 124);
  box(g, '#8da28b', -52, 12, 104, 50);
  box(g, '#c98f5a', -49, -57, 98, 46, 3);
  g.font = '800 6px Jost, sans-serif';
  g.textBaseline = 'middle';
  for (const [x, name] of [[-41, 'WREN'], [41, 'WR']] as const) {
    g.save();
    g.translate(x, -18);
    line(g, SHIRT, 9, () => { g.moveTo(0, 0); g.lineTo(0, -24); });
    wrench(g, 24, 5, '#8d97a5');
    g.rotate(-Math.PI / 2);
    g.fillStyle = RED;
    g.fillText(name, 1.5, 0.4);
    g.restore();
  }
  poly(g, HAIR, -28, -30, 28, -30, 34, 24, -34, 24);
  // Shirt, coveralls, and a name tag, in case you missed the tools
  box(g, SHIRT, -42, 28, 84, 50, 21);
  box(g, SUIT, -28, 40, 56, 40, 5);
  for (const s of [-1, 1]) { line(g, SUIT, 9, () => { g.moveTo(21 * s, 46); g.lineTo(15 * s, 27); }); dot(g, p.gold, 20 * s, 42, 3); }
  box(g, '#fff6dc', -13, 47, 26, 12, 2);
  g.fillStyle = RED;
  g.font = '800 7.6px Jost, sans-serif';
  g.textAlign = 'center';
  g.fillText('WREN', 0, 53.4);
  g.textAlign = 'left';
  box(g, SHADE, -8, 13, 16, 19, 6);
  for (const x of [-23, 23]) dot(g, SHADE, x, -4, 5.4);
  box(g, SKIN, -23, -34, 46, 55, 21);
  shape(g, RED, () => { g.moveTo(-26, -17); g.bezierCurveTo(-28, -50, 28, -50, 26, -17); g.quadraticCurveTo(0, -30, -26, -17); });
  poly(g, RED, -23, -22, -41, -32, -38, -14);
  for (const [x, y] of [[-15, -30], [-4, -36], [8, -31], [18, -25]]) dot(g, '#fff6dc', x, y, 2);
  shape(g, HAIR, () => { g.moveTo(-25, -18); g.quadraticCurveTo(-10, -29, 4, -26); g.quadraticCurveTo(-8, -18, -17, -8); g.closePath(); });
  oval(g, SHADE, 0, 1, 4.2, 3.6);
  // Not impressed: one brow up, and half a smile she'd deny
  for (const s of [-1, 1]) {
    oval(g, '#fff6dc', 10.5 * s, -7, 5.2, 4.4);
    dot(g, INK, 10.5 * s + 1, -6.6, 2.8);
    dot(g, '#fff6dc', 10.5 * s + 2, -7.6, 0.9);
    line(g, SHADE, 2.4, () => { g.moveTo(10.5 * s - 5.4, -9.4); g.lineTo(10.5 * s + 5.4, -9.4); });
  }
  line(g, HAIR, 3, () => { g.moveTo(-16.5, -13.6); g.lineTo(-5.5, -12.6); g.moveTo(5.5, -15.5); g.quadraticCurveTo(12, -20.5, 17, -17); });
  line(g, '#5b2f2a', 2.4, () => { g.moveTo(-6, 11.6); g.quadraticCurveTo(2, 13, 8, 9); });
  g.save();
  g.globalAlpha = 0.5;
  oval(g, INK, -14, 5, 5, 2, -0.4);
  oval(g, INK, -11, 8.4, 3, 1.3, -0.4);
  g.restore();
}

/** The tall bike, from the side: two frames, one on top of the other. (0, 0) is on the floor between the wheels, and the saddle is 78 up. `done`: one wheel, two of them, or finished. `down`: it stands on the ground, and has a shadow. */
export function paintTallBike(g: Ctx, p: Palette, done: 0 | 1 | 2 = 2, down = true) {
  const wheel = (x: number) => {
    line(g, INK, 4.4, () => g.arc(x, -13, 12, 0, TAU));
    line(g, STEEL, 1.2, () => { for (let i = 0; i < 4; i++) { const [a, b] = [Math.cos(i * 0.785) * 10.5, Math.sin(i * 0.785) * 10.5]; g.moveTo(x - a, -13 - b); g.lineTo(x + a, -13 + b); } });
    dot(g, '#ff9d3c', x + 5, -18, 2.2);
  };
  if (down) oval(g, p.shade, 2, 0, 32, 4.5);
  wheel(-19);
  if (done) wheel(20);
  else box(g, p.trunk, 9, -12, 22, 12, 2); // a crate, for now
  const frame = (c: string, y: number) => line(g, c, 3.8, () => { g.moveTo(-19, y); g.lineTo(-6, y - 24); g.lineTo(13, y - 24); g.lineTo(1, y); g.closePath(); g.moveTo(1, y); g.lineTo(-7, y - 27); });
  frame('#3f8a86', -13);
  line(g, '#8d97a5', 3.4, () => { g.moveTo(20, -13); g.lineTo(11, -66); });
  frame(RED, -40);
  if (done > 1) line(g, '#8d97a5', 1.6, () => { g.moveTo(1, -13); g.lineTo(1, -40); g.moveTo(-3, -13); g.lineTo(-3, -40); }); // a very long chain
  box(g, INK, -15, -72, 16, 5, 2.5);
  if (done) line(g, INK, 3, () => { g.moveTo(11, -66); g.lineTo(9, -75); g.lineTo(17, -78); });
  if (done > 1) { dot(g, p.gold, 14, -73, 3); line(g, INK, 1.6, () => { g.moveTo(-13, -69); g.lineTo(-20, -86); }); poly(g, p.gold, -20, -87, -34, -86, -29, -81, -33, -75, -17, -77); }
}
/** Up on it, over everybody's heads. The same (0, 0). */
export function paintWrenRiding(g: Ctx, p: Palette, done: 0 | 1 | 2 = 2, down = true) {
  paintTallBike(g, p, done, down);
  line(g, SUIT2, 5, () => { g.moveTo(-6, -73); g.lineTo(5, -58); g.lineTo(0, -45); });
  box(g, '#8a5a3c', -3, -46, 9, 4, 2);
  g.save();
  g.translate(-4, -83);
  g.rotate(0.1);
  paintWren(g, false);
  g.restore();
}
/** Her bike as the sidecar, on the far side of the car, which paintCar() paints over it: only what's above the roof shows, and she rides higher than that (`riding`). About 90 tall, or 114 with her on it. `solar`: with the panel from Burns behind the saddle, which is no taller. */
export function paintSidecar(g: Ctx, p: Palette, riding = false, solar = false) {
  g.save();
  g.translate(8, -7);
  g.scale(0.94, 0.94);
  if (riding) paintWrenRiding(g, p, 2, false);
  else paintTallBike(g, p, 2, false);
  if (solar) paintMounted(g, p, -14, -60, -38, -84); // over its flag
  g.restore();
}
/** At camp, on a tile of 50 around (0, 0): on her feet, with her toolbox beside her, and by night a lamp. */
export function paintWrenAtCamp(g: Ctx, night: boolean) {
  oval(g, 'rgba(40,25,50,.28)', 17, 20, 15, 3.5);
  g.save();
  g.translate(-10, 0);
  paintWren(g);
  g.restore();
  g.save();
  g.translate(24, 28);
  paintToolbox(g);
  g.restore();
  if (!night) return;
  dot(g, 'rgba(255,207,115,.35)', 24, 1, 9);
  box(g, INK, 20.5, -4, 7, 11, 2);
  box(g, '#ffe3a0', 22, -2, 4, 6, 1);
}
/** The same without her, for while she walks: as paintWrenAtCamp() by day. */
export function paintToolboxAtCamp(g: Ctx) {
  oval(g, 'rgba(40,25,50,.28)', 17, 20, 15, 3.5);
  g.translate(24, 28);
  paintToolbox(g);
}
/** One she left lying by it, about 30 wide around (0, 0). */
export function paintLooseWrench(g: Ctx) {
  oval(g, 'rgba(40,25,50,.25)', 0, 5, 14, 3);
  g.translate(-11, 3);
  g.rotate(1.25);
  for (const [w, c] of [[6, INK], [3.4, '#e3e7ee']] as const) {
    line(g, c, w, () => { g.moveTo(0, 0); g.lineTo(0, -14); });
    line(g, c, w, () => g.arc(0, -19, 5, -0.75, Math.PI + 0.75));
  }
}
/** Red, and too small for all of it. */
export function paintToolbox(g: Ctx) {
  for (const [x, a] of [[-16, -0.5], [-10, -0.2], [-4, 0.15], [2, 0.5]]) { g.save(); g.translate(x, -12); g.rotate(a); wrench(g, 9, 2.2, '#8d97a5'); g.restore(); }
  box(g, RED, -21, -20, 28, 12, 2);
  box(g, '#fff6dc', -15, -17, 16, 5, 1);
}

// ---- For the cards, around (0, 0) ----
export const WREN_CARDS: Record<'sidecar' | 'solar' | 'helmet' | 'flashlight' | 'wrench', (g: Ctx, p: Palette) => void> = {
  sidecar(g, p) {
    // The bike, and just enough of the car to bolt it to
    g.save();
    g.beginPath();
    g.arc(0, 0, 40, 0, TAU);
    g.clip();
    g.translate(-3, 37);
    g.scale(0.78, 0.78);
    paintSidecar(g, p);
    shape(g, '#d08a3e', () => { g.moveTo(-60, -12); g.lineTo(-60, -56); g.lineTo(4, -56); g.quadraticCurveTo(9, -56, 12, -52); g.lineTo(26, -34); g.lineTo(60, -28); g.lineTo(60, -12); });
    poly(g, p.cream, -13, -34, -13, -51, 5, -51, 19, -34);
    g.restore();
  },
  solar(g, p) {
    // The same on the new car, with the sun where it should be
    g.save();
    g.beginPath();
    g.arc(0, 0, 40, 0, TAU);
    g.clip();
    dot(g, 'rgba(255,214,94,.45)', -25, -27, 15);
    dot(g, '#ffc93c', -25, -27, 9);
    g.translate(11, 50);
    g.scale(0.82, 0.82);
    g.translate(0, -5);
    paintSidecar(g, p, false, true);
    g.translate(0, 5);
    shape(g, '#2b2636', () => { g.moveTo(-60, -35); g.lineTo(-48, -62); g.lineTo(10, -62); g.quadraticCurveTo(15, -62, 18, -58); g.lineTo(33, -35); });
    shape(g, '#fbf8f1', () => { g.moveTo(-70, -12); g.lineTo(-70, -37); g.lineTo(60, -37); g.lineTo(60, -12); });
    for (const [a, b, c, d] of [[-48, -45, -29, -32], [-21, -21, -4.5, -4.5], [-1.5, -1.5, 12, 25]]) poly(g, '#b7cfd0', a, -38, b, -57, c, -57, d, -38);
    g.restore();
  },
  helmet(g) {
    line(g, INK, 2.4, () => { for (const s of [-1, 1]) { g.moveTo(s * 20, 6); g.quadraticCurveTo(s * 17, 24, 0, 28); } });
    dot(g, STEEL, 0, 28, 3);
    shape(g, '#3f8a86', () => { g.moveTo(-28, 9); g.bezierCurveTo(-29, -33, 29, -33, 28, 9); g.quadraticCurveTo(0, 0, -28, 9); });
    shape(g, '#ffc93c', () => { g.moveTo(-5, 4.6); g.lineTo(-3.6, -22); g.lineTo(3.6, -22); g.lineTo(5, 4.6); });
    for (const s of [-1, 1]) { oval(g, '#2f6b69', s * 14, -8, 3.6, 8, s * 0.35); oval(g, '#fff6dc', s * 24, 1, 4.4, 5.4); oval(g, '#2f6b69', s * 24, 1, 2.8, 3.8); } // and its holes for the ears
  },
  /** Pointed where she's looking: at a wrench with her name on it. */
  flashlight(g) {
    dot(g, '#33324f', 0, 0, 40);
    g.save();
    g.beginPath();
    g.arc(0, 0, 40, 0, TAU);
    g.clip();
    poly(g, 'rgba(255,212,94,.5)', -21, 14, -13, 22, 44, 4, 14, -44);
    dot(g, 'rgba(255,240,190,.55)', 13, -10, 20);
    g.save();
    g.translate(3, 8);
    g.rotate(0.6);
    wrench(g, 25, 8.4, INK);
    wrench(g, 25, 6.4, STEEL);
    g.rotate(-Math.PI / 2);
    g.fillStyle = RED;
    g.font = '800 7px Jost, sans-serif';
    g.textBaseline = 'middle';
    g.fillText('WREN', 1, 0.4);
    g.restore();
    g.translate(-17, 18);
    g.rotate(0.72);
    box(g, INK, -5, 2, 10, 24, 3);
    box(g, RED, -8, -5, 16, 9, 2);
    box(g, '#ffe3a0', -7, -7, 14, 3, 1);
    g.restore();
  },
  /** Lent, so it has a label on a string too, in case you missed the name. */
  wrench(g) {
    g.save();
    g.translate(-16, 24);
    g.rotate(0.6);
    for (const [w, c] of [[13, INK], [9.6, STEEL]] as const) {
      line(g, c, w, () => { g.moveTo(0, 0); g.lineTo(0, -34); });
      line(g, c, w - 2, () => g.arc(0, -45, 11, -0.75, Math.PI + 0.75));
    }
    dot(g, INK, 0, 0.5, 1.7);
    g.rotate(-Math.PI / 2);
    g.fillStyle = RED;
    g.font = '800 9px Jost, sans-serif';
    g.textBaseline = 'middle';
    g.fillText('WREN', 5, 0.5);
    g.restore();
    line(g, INK, 1.4, () => { g.moveTo(-15.7, 24.4); g.bezierCurveTo(-12, 36, -2, 34, 3, 25); });
    g.save();
    g.translate(3, 25);
    g.rotate(-0.12);
    box(g, INK, -5, -8, 38, 16, 3);
    box(g, '#fff6dc', -3.5, -6.5, 35, 13, 2);
    dot(g, INK, 0, 0, 1.7);
    g.fillStyle = RED;
    g.font = '800 8px Jost, sans-serif';
    g.textBaseline = 'middle';
    g.fillText('WREN', 5, 0.5);
    g.restore();
  },
};
/** One of her wrenches, for how close you are: `full` from 0 to 1, filled from the bottom. */
export function paintMark(g: Ctx, x: number, full: number) {
  const one = (c: string) => {
    g.save();
    g.translate(x - 5.5, 21);
    g.rotate(0.52);
    wrench(g, 13, 4.6, c);
    g.restore();
  };
  one('rgba(248,227,184,.25)');
  g.save();
  g.beginPath();
  g.rect(x - 13, 24 - 22 * full, 26, 24);
  g.clip();
  one('#efb765');
  g.restore();
}
/** Her shopping list, which is short. */
export function paintList(g: Ctx) {
  g.save();
  g.rotate(-0.06);
  box(g, 'rgba(40,25,50,.2)', -19, -28, 42, 60, 2);
  box(g, '#fffbee', -21, -31, 42, 60, 2);
  for (const y of [-14, -6, 2, 10, 18]) box(g, '#c9dcdc', -17, y, 34, 1);
  g.fillStyle = RED;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '800 9px Jost, sans-serif';
  g.fillText('WREN', 0, -22);
  g.fillStyle = INK;
  g.font = '800 9.5px Jost, sans-serif';
  g.fillText('2 PARTS', 0, -4);
  line(g, INK, 1.6, () => { g.moveTo(-17, 4); g.lineTo(17, 3); g.moveTo(-14, 7); g.lineTo(15, 6); });
  g.fillStyle = '#4f6f9c';
  g.font = '600 7px Jost, sans-serif';
  g.fillText('(please)', 0, 20);
  g.restore();
}
/** The bike with both its wheels, in the light of one lamp. */
export function paintOvertime(g: Ctx, p: Palette) {
  dot(g, '#33324f', 0, 0, 40);
  g.save();
  g.beginPath();
  g.arc(0, 0, 40, 0, TAU);
  g.clip();
  poly(g, 'rgba(255,212,94,.35)', -4, -40, 6, -40, 34, 40, -32, 40);
  g.translate(0, 34);
  g.scale(0.78, 0.78);
  paintTallBike(g, p, 1);
  g.restore();
}
/** Her on the finished bike, and the grade, in red pen. */
export function paintGraded(g: Ctx, p: Palette, mark: string) {
  g.save();
  g.translate(-14, 41);
  g.scale(0.7, 0.7);
  paintWrenRiding(g, p);
  g.restore();
  g.save();
  g.translate(34, 4);
  g.rotate(0.14);
  box(g, 'rgba(40,25,50,.2)', -15, -17, 34, 38, 2);
  box(g, '#fffbee', -17, -19, 34, 38, 2);
  g.fillStyle = RED;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${mark.length > 2 ? 10 : 20}px Jost, sans-serif`;
  const words = mark.split(' ');
  words.forEach((w, i) => g.fillText(w, 0, (i - (words.length - 1) / 2) * 11 - 1));
  line(g, RED, 1.6, () => g.ellipse(0, -1, 14, 13, 0.2, 0.3, TAU + 0.1));
  g.restore();
}
