// The buildings of Forks. Each is drawn standing on (0, 0), up to about 200 wide and 165 tall, in the style of src/art.ts.
import { box, dot, line, oval, paintThing, paintTile, pine, poly, type Ctx, type Palette } from './art.ts';

export type Site = 'gas' | 'grocery' | 'garage' | 'shop' | 'camp' | 'road' | 'wreck';

function words(g: Ctx, text: string, x: number, y: number, size: number, color: string) {
  g.font = `800 ${size}px Jost, Futura, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, x, y);
}
const LIT = '#ffcf73';

const PAINT: Record<Site | 'open', (g: Ctx, p: Palette, night: boolean) => void> = {
  gas(g, p) {
    oval(g, p.shade, 4, 0, 98, 8);
    box(g, p.trunk, -88, -120, 6, 120);
    box(g, p.red, -98, -158, 62, 38, 4);
    words(g, 'GAS', -67, -138, 23, p.cream);
    box(g, p.cream, 8, -66, 84, 66);
    box(g, p.mid, 8, -14, 84, 14);
    box(g, p.ink, 16, -50, 34, 26, 2);
    poly(g, p.cream, 24, -50, 30, -38, 26, -30, 33, -24, 36, -50); // broken glass
    box(g, p.ink, 60, -50, 22, 50, 2);
    for (const x of [-52, 40]) box(g, p.metal, x, -88, 6, 88);
    box(g, p.red, -66, -100, 134, 16, 2);
    box(g, p.cream, -66, -94, 134, 4);
    for (const x of [-36, -8]) {
      box(g, p.red, x, -40, 20, 40, 3);
      box(g, p.cream, x + 4, -35, 12, 10, 1);
    }
    box(g, p.metal, -44, -4, 64, 6, 2);
  },
  grocery(g, p) {
    oval(g, p.shade, 0, 0, 100, 8);
    box(g, p.teal, -96, -92, 192, 92, 2);
    box(g, p.cream, -96, -100, 192, 12, 2);
    box(g, p.teal, -66, -132, 132, 40, 5);
    words(g, 'GROCERY', 0, -111, 22, p.cream);
    box(g, p.mid, -96, -10, 192, 10);
    for (const x of [-88, 30]) box(g, p.ink, x, -70, 58, 52, 2);
    poly(g, p.cream, -88, -70, -66, -70, -74, -52, -88, -46);
    poly(g, p.cream, 88, -18, 66, -18, 74, -36, 88, -40);
    for (const y of [-62, -44]) box(g, p.cloth2, 28, y, 62, 8, 1); // boarded up
    box(g, p.ink, -22, -72, 44, 72, 2);
    box(g, p.metal, -2, -72, 4, 72);
    // A cart nobody brought back
    line(g, p.metal, 3, () => { g.moveTo(-92, -26); g.lineTo(-84, -24); g.lineTo(-78, -4); g.lineTo(-52, -4); g.moveTo(-83, -22); g.lineTo(-48, -22); g.lineTo(-54, -10); g.lineTo(-79, -10); });
    dot(g, p.ink, -74, 1, 3.5);
    dot(g, p.ink, -55, 1, 3.5);
  },
  garage(g, p, night) {
    oval(g, p.shade, 0, 0, 98, 8);
    box(g, p.wall, -80, -88, 150, 88);
    poly(g, p.trunk, -92, -84, -5, -140, 82, -84);
    poly(g, p.wallTop, -92, -84, -5, -140, -5, -84);
    box(g, p.ink, -54, -68, 82, 68, 2);
    if (night) for (let y = -68; y < -2; y += 14) box(g, p.metal, -54, y, 82, 11, 1); // the door's down
    else {
      box(g, p.metal, -54, -68, 82, 12, 1);
      dot(g, p.gold, -13, -48, 5);
      line(g, p.metal, 3, () => { g.moveTo(-40, -30); g.lineTo(-4, -30); g.moveTo(-36, -30); g.lineTo(-36, 0); g.moveTo(-8, -30); g.lineTo(-8, 0); });
      line(g, p.metal, 3, () => { g.arc(12, -14, 11, 0, Math.PI * 2); }); // a wheel waiting its turn
    }
    box(g, night ? p.ink : p.cream, 40, -62, 20, 20, 2);
    box(g, p.gold, -48, -106, 86, 22, 3);
    words(g, 'REPAIRS', -5, -94, 17, '#3a2838');
    // He was a logger, after all. Your bike stands on the other side of the door (src/scenes/Town.ts)
    for (const [x, y] of [[-83, -9], [-65, -9], [-74, -24]]) {
      dot(g, p.trunk, x, y, 9.5);
      dot(g, p.cloth2, x, y, 7);
      dot(g, p.trunk, x, y, 2.5);
    }
  },
  shop(g, p, night) {
    oval(g, p.shade, 0, 0, 100, 8);
    line(g, p.metal, 3, () => { g.moveTo(58, -96); g.lineTo(58, -158); g.moveTo(44, -150); g.lineTo(72, -150); g.moveTo(48, -140); g.lineTo(68, -140); });
    box(g, p.cloth, -78, -100, 156, 100, 2);
    box(g, p.trunk, -86, -108, 172, 14, 2);
    box(g, p.cream, -70, -134, 116, 28, 3);
    words(g, 'TOLD YOU SO', -12, -119, 14.5, '#a33d2c');
    const glass = night ? LIT : p.ink;
    box(g, glass, -66, -66, 56, 40, 2);
    if (!night) [p.red, p.gold, p.cream, p.teal].forEach((c, i) => box(g, c, -61 + i * 12, -42 - (i % 2) * 5, 9, 16 + (i % 2) * 5, 1));
    else [0, 1, 2, 3].forEach((i) => box(g, p.wall, -61 + i * 12, -42 - (i % 2) * 5, 9, 16 + (i % 2) * 5, 1));
    box(g, glass, 14, -66, 34, 66, 2);
    // An awning
    for (let i = 0; i < 8; i++) box(g, i % 2 ? p.cream : p.red, -72 + i * 16, -80, 16, 16, 2);
    // Ready for anything: sandbags
    for (const [x, y] of [[-76, -8], [-54, -8], [-32, -8], [-65, -19], [-43, -19], [66, -8], [86, -8], [76, -19]]) oval(g, y < -10 ? p.floor : p.rock2, x, y, 12.5, 7);
    if (night) {
      line(g, p.ink, 1.5, () => { g.moveTo(-86, -92); g.quadraticCurveTo(0, -72, 86, -92); });
      for (const x of [-70, -44, -16, 14, 42, 70]) dot(g, LIT, x, -82 - (x / 86) ** 2 * 9 + 5, 4.5);
    }
  },
  camp(g, p, night) {
    pine(g, p.leaf, -66, 0, 104);
    pine(g, p.leaf2, 60, -4, 90);
    g.save();
    g.scale(1.7, 1.7);
    g.translate(0, -18);
    paintThing(g, 'tent', p, night);
    g.restore();
  },
  wreck(g, p) {
    g.save();
    g.scale(2, 2);
    g.translate(0, -21);
    paintTile(g, 't', p);
    g.restore();
    // What earlier visitors didn't want
    for (const y of [-6, -15]) { oval(g, p.ink, 66, y, 17, 8); oval(g, p.metal, 66, y - 2, 14, 5.5); }
    oval(g, p.ink, 66, -17, 7, 3);
    box(g, p.trunk, -76, -18, 28, 18, 2);
    poly(g, p.gold, -78, -18, -46, -18, -42, -26, -74, -26);
  },
  open(g, p) {
    // The logs are stacked by the roadside, and the sign points the way
    for (const [x, y] of [[-58, -6], [-44, -6], [-51, -17]]) {
      dot(g, p.trunk, x, y, 7);
      dot(g, p.cloth2, x, y, 5);
    }
    box(g, p.trunk, 50, -52, 4, 52);
    poly(g, p.teal, 28, -58, 68, -58, 80, -47, 68, -36, 28, -36);
    line(g, p.cream, 4, () => { g.moveTo(36, -47); g.lineTo(64, -47); g.moveTo(57, -53); g.lineTo(64, -47); g.lineTo(57, -41); });
  },
  road(g, p) {
    // Logs and a wreck across the only way out
    box(g, p.cloth, -44, -34, 40, 20, 6);
    box(g, p.ink, -38, -31, 28, 10, 3);
    box(g, p.cloth, -52, -20, 58, 16, 4);
    for (const x of [-40, -8]) dot(g, p.ink, x, -4, 6);
    for (const [x, y] of [[4, -8], [10, -22]]) {
      box(g, p.trunk, x - 10, y - 7, 60 - y / 2, 14, 7);
      dot(g, p.cloth2, x - 3, y, 6);
    }
    box(g, p.trunk, 56, -44, 4, 44);
    poly(g, p.red, 40, -56, 76, -56, 76, -36, 40, -36);
    box(g, p.cream, 45, -49, 26, 6, 1);
  },
};

/** `open`: the road out once it's clear. */
export const paintSite = (g: Ctx, site: Site | 'open', p: Palette, night: boolean) => PAINT[site](g, p, night);
