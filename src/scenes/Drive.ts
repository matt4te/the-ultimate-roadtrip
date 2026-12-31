// Driving to a new town, seen from behind the car: hold a thumb down to drive, slide it to steer. The rules are in src/rules/drive.ts, and what's on the road is painted in src/rides/road-art.ts.
// You've already arrived, as far as the save knows. What you found goes into it once, at the end or when you skip the rest.
import Phaser from 'phaser';
import { dot, grain, paintLoot, paintZombie, pine, poly, sheet, type Palette } from '../art.ts';
import { face } from '../mates.ts';
import { driveFrom } from '../practice.ts';
import { addRain } from '../rain.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { paintBehind, paintFind, paintFrame, paintGate, paintHole, paintSign, paintSock, paintWreck } from '../rides/road-art.ts';
import { isNight } from '../rules/camp.ts';
import { dice } from '../rules/dice.ts';
import { bridgeAt, COURSES, drive, isLoot, layRoad, lineAt, rideMood, setOff, START, talkAt, unload, where, windAt, type Drive as Driving, type Road } from '../rules/drive.ts';
import { TOWNS } from '../rules/journey.ts';
import { change, theTrip } from '../save.ts';
import { ambience, goOn, music, play } from '../sound.ts';
import type { Loop } from '../sounds.ts';
import { Thumb } from '../steer.ts';
import { AFTER_DRIVE, HOW_TO } from '../talks/drive.ts';
import { wetPalette } from '../towns/aberdeen-art.ts';
import { GREEN, hillPalette } from '../towns/astoria-art.ts';
import { lookOf } from '../towns/index.ts';
import { button, el, panel, panelOpen, setNight, show } from '../ui.ts';

const FAR = 250; // how many meters you can see
const DEEP = 26; // how quickly things get smaller: at this many meters ahead, they're half as big
const GAIN = 1.5; // how much farther the car goes to the side than your thumb
const BAND = 7; // meters to each stripe of the ground
const STANDING = 1000; // the car's place in the pile. What's ahead is under it, and what you've passed is over it

const smooth = (from: number, to: number, v: number) => {
  const k = Math.max(0, Math.min(1, (v - from) / (to - from)));
  return k * k * (3 - 2 * k);
};
const hex = (c: string) => Phaser.Display.Color.HexStringToColor(c);
const mix = (a: string, b: string, k: number) => {
  const [x, y] = [hex(a), hex(b)];
  const m = (p: number, q: number) => Math.round(p + (q - p) * k);
  return (m(x.red, y.red) << 16) | (m(x.green, y.green) << 8) | m(x.blue, y.blue);
};
/** The road winds. How far to the side it is at `z`, in halves of its width. */
const winding = (z: number) => 5 * Math.sin(z / 95) + 1.6 * Math.sin(z / 41 + 1);
const leaning = (z: number) => (5 / 95) * Math.cos(z / 95) + (1.6 / 41) * Math.cos(z / 41 + 1);

type Prop = { pic: Phaser.GameObjects.Image; at: number; x: number; size: number; under?: boolean; n?: number; way?: number };

export class Drive extends Phaser.Scene {
  // Kept if the screen changes size
  private road: Road | null = null;
  private d: Driving = setOff();
  private going = false; // you've tapped Drive
  private saved = false; // what you found is in the trip
  private leaving = false;

  private thumb!: Thumb;
  private top!: Readouts;
  private draw: () => void = () => {};
  private said = -1;
  private loops = '';
  private clock = 0;

  constructor() {
    super('drive');
  }

  create() {
    const trip = theTrip();
    const course = trip && COURSES[trip.town];
    if (!trip || !course) return void this.scene.start('title');
    if (!this.road) {
      this.road = layRoad(trip.seed, course);
      this.d.at = Math.min(driveFrom, this.road.long - 1);
      this.d.met = this.road.things.filter((t) => t.at <= this.d.at).length;
    }
    this.leaving = false;
    this.said = -1;
    this.loops = '';
    const [road, d, look] = [this.road, this.d, lookOf(trip)];
    const lines = look.ride ?? [];
    const night = !isNight(trip.half); // it was the other half of the day when you left
    setNight(night);
    music('ride', night);

    // ---- The page parts ----
    const found = el('span');
    const count = () => void (found.textContent = `Found: ${d.haul.food} food · ${d.haul.scrap} scrap`);
    count();
    const skip = el('button', { class: 'menu', text: 'Skip', click: () => this.arrive() });
    const head = el('div', { class: 'head poster' }, el('div', {}, el('strong', { text: `To ${TOWNS[trip.town].name}` }), found), skip);
    this.top = readouts(head);
    this.top.all.classList.add('ride');
    const hint = el('p', { class: 'thumb', text: HOW_TO.hint });
    const start = el('div', { class: 'row' }, el('button', { class: 'do wait', text: 'Skip the ride', click: () => this.arrive() }), el('button', { class: 'do', text: 'Drive', click: () => setOut() }));
    const dock = el('div', { class: 'dock' }, start, hint);
    show(this.top.all, dock);
    const setOut = () => {
      this.going = true;
      start.hidden = true;
      start.style.display = 'none';
      skip.style.visibility = '';
      hint.style.display = '';
    };
    if (this.going) setOut();
    else {
      skip.style.visibility = 'hidden';
      hint.style.display = 'none';
      this.top.say(HOW_TO.first);
    }

    // ---- Where everything is on the screen ----
    const { width: w, height: h } = this.scale;
    const u = w / this.scale.displaySize.width;
    const words = this.top.space().top * u;
    const feet = words + (h - words) * 0.62; // where the car's wheels are. Your thumb goes below
    const horizon = words + (feet - words) * 0.24;
    const NEAR = DEEP * ((feet - horizon) / (h - horizon) - 1) - 0.5; // how far behind the car's wheels the screen ends
    const R = Math.min(w * 0.46, (feet - horizon) * 0.62); // half of the road, at the car
    const [wet, sun] = [wetPalette(night), hillPalette(night)];
    const paint = (key: string, c: HTMLCanvasElement) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, c);
      return key;
    };
    const cue = (what: string) => {
      const n = lines.findIndex((l) => l.cue === what);
      return n < 0 ? Infinity : lineAt(n);
    };
    const [dry, bridge] = [cue('dry'), bridgeAt(road)];
    const RIVER = 118; // the end of the drawbridge

    // ---- Behind it all ----
    const wide = w * 1.5;
    const back = (key: string, p: Palette) => this.add.image(w / 2, 0, paint(key, sheet(wide, horizon + 4, 1, (g) => {
      p.sky.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(0, (horizon * i) / 5.4, wide, horizon);
      });
      const r = dice(7, 'stars');
      if (night && p === sun) for (let i = 0; i < 110; i++) dot(g, `rgba(255,255,255,${0.3 + r.next() * 0.6})`, r.next() * wide, r.next() * horizon * 0.8, 1.2 + r.next() * 2.4);
      const [x, y] = [wide * 0.56, horizon - R * 0.3];
      dot(g, p.halo, x, y, R * 0.44);
      dot(g, p.orb, x, y, R * 0.32);
      const hills = (c: string, tall: number, step: number, off: number) => {
        const pts = [0, horizon + 4];
        for (let i = 0; i * step <= wide + step; i++) pts.push(i * step, horizon - tall * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.1 + off))));
        poly(g, c, ...pts, wide + step, horizon + 4);
      };
      hills(p.far, R * 0.24, wide / 9, 0.4);
      hills(p.mid, R * 0.12, wide / 14, 1.7);
      grain(g, wide, horizon);
    }))).setOrigin(0.5, 0);
    const gray = back('drive-gray', wet);
    const bright = back('drive-bright', sun);
    const ground = this.add.graphics().setDepth(1);

    // ---- What stands along the road, and lies on it ----
    const props: Prop[] = [];
    const add = (key: string, at: number, x: number, size: number, more: Partial<Prop> = {}) => {
      const pic = this.add.image(0, 0, key).setVisible(false);
      const prop: Prop = { pic, at, x, size, ...more };
      props.push(prop);
      return prop;
    };
    const tree = (key: string, c: string, trunk: string) => paint(key, sheet(400, 700, 1, (g) => {
      poly(g, trunk, 190, 700, 193, 560, 207, 560, 210, 700);
      pine(g, c, 200, 664, 650);
    }));
    const TREES = [wet, sun].map((p, i) => [p.leaf, p.leaf2].map((c, k) => tree(`drive-tree-${i}${k}`, c, p.trunk)));
    const r = dice(trip.seed, 'trees');
    const woods = Math.min(bridge, road.long) - 6;
    for (let z = RIVER + 8; z < woods; z += 8) for (const s of [-1, 1]) for (const row of [0, 1]) {
      if (r.next() < 0.18) continue;
      add(TREES[z > dry ? 1 : 0][r.below(2)], z + r.next() * 6, s * (1.42 + row * 1.1 + r.next() * 0.8), (0.85 + r.next() * 0.6) * (R / 497)).pic.setOrigin(0.5, 0.985);
    }
    const PX = R / 497; // everything's drawn for a road this wide
    const gate = paint('drive-gate', sheet(1300, 1120, 0.8, (g) => (g.translate(650, 1115), paintGate(g, wet, night, 520))));
    for (const z of [24, RIVER - 6]) add(gate, z, 0, PX / 0.8).pic.setOrigin(0.5, 1115 / 1120);
    if (bridge < Infinity) {
      const frame = paint('drive-frame', sheet(1160, 1510, 0.8, (g) => (g.translate(580, 1505), paintFrame(g, night, 510))));
      for (let z = lineAt(road.talks - 2) + 60; z < road.long + FAR; z += 26) add(frame, z, 0, PX / 0.8).pic.setOrigin(0.5, 1505 / 1510);
      const sock = [false, true].map((blown) => paint(`drive-sock-${blown}`, sheet(230, 180, 2, (g) => (g.translate(115, 176), paintSock(g, sun, blown)))));
      for (let z = bridge + 26, i = 0; z < road.long; z += 24, i++) {
        const wind = windAt(road, z + 10);
        add(sock[wind ? 1 : 0], z, i % 2 ? 1.16 : -1.16, PX * 1.15).pic.setOrigin(0.5, 176 / 180).setFlipX(wind < 0);
      }
    }
    const sign = (key: string, z: number, x: number, p: Palette, a: string, b: string, long: number, c?: string) => add(paint(key, sheet(long + 8, 116, 2.4, (g) => (g.translate(long / 2 + 4, 114), paintSign(g, p, night, a, b, long, c)))), z, x, PX * 1.15).pic.setOrigin(0.5, 114 / 116);
    sign('drive-sign-1', RIVER + 50, 1.65, wet, 'ASTORIA', 'EVENTUALLY', 150);
    if (bridge < Infinity) {
      sign('drive-sign-2', bridge - 14, -1.6, sun, 'BRIDGE', '4 MILES', 130);
      sign('drive-sign-3', bridge + 38, 1.6, sun, 'SIDE WIND', 'HOLD YOUR HATS', 170, sun.gold);
    }

    const HOLES = [false, true].map((through) => paint(`drive-hole-${through}`, sheet(112, 40, 3, (g) => (g.translate(56, 20), paintHole(g, through ? sun : wet, through)))));
    const WRECKS = [0, 1, 2].map((k) => paint(`drive-wreck-${k}`, sheet(130, 104, 3, (g) => (g.translate(65, 94), paintWreck(g, wet, k)))));
    const ZOMBIE = paint('drive-zombie', sheet(50, 56, 6, (g) => (g.translate(23, 30), paintZombie(g, sun, false))));
    const FINDS = { food: '', scrap: '' };
    for (const what of ['food', 'scrap'] as const) FINDS[what] = paint(`drive-${what}`, sheet(52, 52, 4, (g) => (g.translate(26, 26), paintFind(g, sun, () => paintLoot(g, what, sun)))));
    road.things.forEach((t, n) => {
      if (n < d.met) return;
      if (t.kind === 'hole') add(HOLES[t.at > bridge ? 1 : 0], t.at, t.x, (PX * 200) / 336, { n, under: true });
      else if (t.kind === 'wreck') add(WRECKS[n % 3], t.at, t.x, (PX * 245) / 300, { n }).pic.setOrigin(0.5, 94 / 104);
      else if (t.kind === 'zombie') add(ZOMBIE, t.at, t.x, (PX * 230) / 300, { n, way: Math.sign(t.drift) }).pic.setOrigin(0.46, 49 / 56).setFlipX(t.drift < 0);
      else add(FINDS[t.kind], t.at, t.x, (PX * 150) / 208, { n }).pic.setOrigin(0.5, 1.15);
    });

    // ---- The car ----
    const CAR = (PX * 270) / 100;
    const car = this.add.container(w / 2, feet).setDepth(STANDING);
    const tails = [false, true].map((looks) => this.add.image(0, 0, paint(`drive-car-${looks}`, sheet(120, 100, CAR * 1.1, (g) => (g.translate(60, 90), paintBehind(g, sun, trip.look, night, looks))))).setOrigin(0.5, 0.9).setScale(1 / 1.1));
    car.add(tails);
    let glance = 0; // for how long Moose keeps looking back, in ms
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rain = addRain(this, STANDING + 500, night);
    const streaks = Array.from({ length: 9 }, (_, i) => this.add.rectangle(0, horizon + (feet - horizon) * (0.05 + i * 0.13), 130 + (i % 3) * 70, 6, 0xfff6dc).setDepth(STANDING + 400).setAlpha(0).setData('at', (i * 397) % 1000));

    /** Where a spot on the road is on the screen, and how big things are there. */
    const place = (z: number, x: number) => {
      const s = DEEP / (DEEP + z - d.at);
      const bend = winding(z) - winding(d.at) - leaning(d.at) * (z - d.at);
      return { x: w / 2 + (x - d.x * 0.3 + bend) * R * s, y: horizon + (feet - horizon) * s, s };
    };

    this.draw = () => {
      const under = smooth(dry - 30, dry + 30, d.at);
      bright.setAlpha(under);
      gray.x = bright.x = w / 2 - leaning(d.at) * wide * 1.1;
      rain.setAlpha(1 - smooth(dry - 20, dry + 8, d.at));

      // The ground, from the far end to right behind you
      ground.clear();
      const four = (l1: number, r1: number, y1: number, l2: number, r2: number, y2: number) => ground.fillTriangle(l1, y1, r1, y1, r2, y2).fillTriangle(l1, y1, r2, y2, l2, y2);
      const quad = (c: number, a: ReturnType<typeof place>, b: ReturnType<typeof place>, l: number, m: number, alpha = 1) => {
        ground.fillStyle(c, alpha);
        four(a.x + l * R * a.s, a.x + m * R * a.s, a.y, b.x + l * R * b.s, b.x + m * R * b.s, b.y);
      };
      const last = Math.floor((d.at + NEAR) / BAND);
      const first = Math.floor((d.at + FAR) / BAND);
      for (let i = first; i >= last; i--) {
        const [far, near] = [place((i + 1) * BAND, 0), place(Math.max(i * BAND, d.at + NEAR), 0)];
        const z = i * BAND;
        const k = smooth(dry - 20, dry + 60, z);
        const water = z < RIVER || z >= bridge;
        const p = z > dry ? sun : wet;
        ground.fillStyle(water ? mix(wet.teal, sun.teal, k) : i % 2 ? mix(wet.floor, sun.floor, k) : mix(wet.floor2, sun.floor2, k));
        const top = i === first ? horizon : far.y; // what's too far off to draw is all one color
        ground.fillRect(0, top, w, near.y - top + 1);
        if (water && i !== first) for (const [n, way] of [[3, -1], [5, 1]]) {
          // The light on the river
          ground.fillStyle(night ? hex(p.orb).color : 0xfbe3a0, 0.4);
          ground.fillRect(far.x + (way * (1.9 + ((i * n) % 7) * 0.5) - 0.3) * R * far.s, far.y, 0.6 * R * far.s, 0.03 * R * far.s);
        }
        const steel = z >= bridge ? hex(GREEN[night ? 'night' : 'day']).color : hex(wet.metal).color;
        if (water) quad(steel, far, near, -1.14, 1.14);
        else quad(mix(wet.leaf2, sun.leaf2, k), far, near, -1.09, 1.09);
        quad(mix(wet.road, sun.road, k), far, near, -1, 1);
        const paintwork = mix(wet.line, sun.line, k);
        for (const s of [-1, 1]) quad(paintwork, far, near, s * 0.95 - 0.014, s * 0.95 + 0.014);
        if (i % 2) for (const s of [-0.32, 0.32]) quad(paintwork, far, near, s - 0.012, s + 0.012, 0.75);
        if (water) {
          // The railing, seen from the road
          for (const s of [-1, 1]) {
            const [a, b] = [far.x + s * 1.12 * R * far.s, near.x + s * 1.12 * R * near.s];
            const [up, bar] = [0.24 * R, 0.05 * R];
            ground.fillStyle(steel);
            const [a1, a2, b1, b2] = [far.y - up * far.s, far.y - (up - bar) * far.s, near.y - up * near.s, near.y - (up - bar) * near.s];
            ground.fillTriangle(a, a1, b, b1, b, b2).fillTriangle(a, a1, b, b2, a, a2);
            ground.fillRect(b - 0.02 * R * near.s, near.y - up * near.s, 0.04 * R * near.s, up * near.s);
          }
        }
      }
      if (night) {
        // Your headlights
        const [a, b] = [place(d.at + 75, d.x), place(d.at + 3, d.x)];
        quad(0xffe08a, a, b, -0.75, 0.75, 0.09);
        quad(0xffe08a, a, b, -0.5, 0.5, 0.1);
      }

      for (const o of props) {
        const ahead = o.at - d.at;
        const out = ahead > FAR || ahead < NEAR + 1 || o.size < 0;
        o.pic.setVisible(!out);
        if (out) continue;
        const t = o.n === undefined ? null : road.things[o.n];
        const { x, y, s } = place(o.at, t?.kind === 'zombie' ? where(t, Math.min(d.at, t.at)) : o.x);
        const bob = t && isLoot(t.kind) ? Math.sin(this.clock / 260 + o.at) * 9 * s : 0;
        o.pic.setPosition(x, y + bob).setScale(o.size * s).setAlpha(Math.min(1, (FAR - ahead) / 40)).setDepth(o.under ? 2 + s : STANDING - ahead);
        if (t?.kind === 'zombie') o.pic.setAngle(Math.sin(this.clock / 330 + o.at) * 6);
      }

      const lean = d.aim + windAt(road, d.at) - d.x;
      car.setPosition(w / 2 + d.x * 0.7 * R, feet - (still ? 0 : Math.abs(Math.sin(this.clock / 85)) * 5 * d.speed) - hop.up).setAngle(Math.max(-5, Math.min(5, lean * 9)));
      tails[1].setVisible(glance > 0);
      tails[0].setVisible(glance <= 0);
      const wind = windAt(road, d.at);
      for (const line of streaks) {
        const at = ((line.getData('at') + this.clock * Math.sign(wind || 1) * 1.5) % 1400 + 1400) % 1400;
        line.setX((at / 1400) * (w + 300) - 150).setAlpha(Math.abs(wind) * d.speed);
      }
    };

    // ---- What happens ----
    const hop = { up: 0 };
    const float = (text: string, color: string) => {
      const t = this.add.text(car.x, feet - 250 * PX, text, { fontFamily: 'Jost, Futura, sans-serif', fontStyle: '800', fontSize: '58px', color, stroke: '#3a2838', strokeThickness: 12 }).setOrigin(0.5).setDepth(STANDING + 600);
      this.tweens.add({ targets: t, y: t.y - 130, alpha: { from: 1, to: 0 }, ease: 'Cubic.easeIn', duration: 1100, onComplete: () => t.destroy() });
    };
    const propOf = (n: number) => props.find((o) => o.n === n);
    const fly = (o: Prop, to: { x: number; y: number }, turn: number) => {
      o.size = -1; // from here on it's on its own
      const pic = this.add.image(o.pic.x, o.pic.y, o.pic.texture.key).setOrigin(o.pic.originX, o.pic.originY).setScale(o.pic.scaleX, o.pic.scaleY).setFlipX(o.pic.flipX).setDepth(STANDING + 550);
      this.tweens.add({ targets: pic, ...to, angle: turn, duration: 520, ease: 'Quad.easeOut', onComplete: () => pic.destroy() });
      return pic;
    };
    let windy = false;
    this.happen = (ms, slide) => {
      const was = d.speed;
      for (const e of drive(d, road, ms, this.thumb.held && this.going && !panelOpen(), (slide * u * GAIN) / (0.7 * R))) {
        if (e.t === 'got') {
          const o = propOf(e.n);
          if (o) this.tweens.add({ targets: fly(o, { x: car.x, y: feet - 190 * PX }, 0), scale: 0.15, duration: 420 });
          float(`+1 ${e.what}`, '#ffe9ad');
          play('pop', { vol: 0.7 });
          count();
        } else if (e.t === 'bump' || e.t === 'gentle') {
          const { kind } = road.things[e.n];
          const o = propOf(e.n);
          // Nobody gets hurt: it sits down at the side of the road for a while
          if (o && kind === 'zombie') fly(o, { x: car.x + (o.pic.x < car.x ? -1 : 1) * R * 1.5, y: feet - 120 * PX }, o.pic.x < car.x ? -200 : 200);
          if (e.t === 'gentle') {
            play('bump', { vol: 0.5 });
            continue;
          }
          glance = 1500;
          play(kind === 'wreck' ? 'clank' : kind === 'zombie' ? 'groan' : 'bump', { vol: 0.9 });
          play('hit', { vol: 0.5 });
          float(e.lost ? `-1 ${e.lost}` : 'Bump!', '#ff9d7a');
          if (!still) {
            this.cameras.main.shake(160, 0.008);
            this.tweens.add({ targets: hop, up: { from: 0, to: 46 }, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
          }
          if (e.lost) {
            const pic = this.add.image(car.x, feet - 170 * PX, FINDS[e.lost]).setScale(PX * 0.55).setDepth(STANDING + 550);
            const way = d.x > 0 ? -1 : 1;
            this.tweens.add({ targets: pic, x: car.x + way * R * 0.9, angle: way * 260, duration: 700 });
            this.tweens.add({ targets: pic, y: feet - 420 * PX, duration: 300, ease: 'Quad.easeOut', onComplete: () => this.tweens.add({ targets: pic, y: h + 100, duration: 420, ease: 'Quad.easeIn', onComplete: () => pic.destroy() }) });
          }
          count();
        } else return this.finish();
      }
      glance -= ms;

      const n = talkAt(road, d.at);
      if (n >= 0 && n !== this.said) {
        const l = lines[n];
        this.said = n;
        this.top.say(l.text(trip.name, trip), { who: l.who === 'You' ? trip.name : l.who });
        if (l.who === 'Dad') play('crackle', { vol: 0.45 }); // he's on the radio
        if (l.who === 'Moose') glance = 2600;
        if (n === road.talks - 1) for (const [at, vol] of [[0.5, 0.2], [2.6, 0.28], [5, 0.34]]) play('bark', { at, vol, gap: 0 }); // what's that noise?
      }
      const wind = !!windAt(road, d.at);
      if (wind && !windy) play('gust', { vol: 0.8 });
      windy = wind;
      if (!!was !== !!d.speed || !this.loops) this.around(dry, bridge);
      else if (this.clock % 500 < ms) this.around(dry, bridge);
    };

    ambience(this, []);
    this.thumb = new Thumb(document.querySelector<HTMLElement>('#game')!, (held) => {
      if (!this.going) return;
      hint.textContent = d.at < START ? HOW_TO.hint : HOW_TO.stopped;
      hint.classList.toggle('held', held);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.thumb.destroy());
    this.cameras.main.fadeIn(350, 21, 18, 40);
    if (d.over) this.finish();
    this.draw();
  }

  private happen: (ms: number, slide: number) => void = () => {};

  /** What you hear while it moves. Parked, it's only the rain. */
  private around(dry: number, bridge: number) {
    const { at, speed } = this.d;
    const loops: Loop[] = [...(speed ? ['engine' as const] : []), ...(at < dry ? ['drizzle' as const] : []), ...(at >= bridge && speed ? ['seams' as const] : [])];
    if (`${loops} ` === this.loops) return;
    this.loops = `${loops} `;
    goOn(loops);
  }

  update(_: number, ms: number) {
    if (!this.road || !this.thumb || this.leaving) return;
    this.clock += ms;
    const slide = this.thumb.take(ms);
    if (this.going && !this.d.over) this.happen(ms, slide);
    this.draw();
  }

  /** Puts what you found with the rest, once. */
  private bank() {
    const trip = theTrip();
    if (!trip || this.saved) return;
    this.saved = true;
    change(unload(trip, this.d));
  }

  private finish() {
    this.bank();
    goOn([]);
    play('parks', { vol: 0.6 });
    const trip = theTrip()!;
    const { haul, bumps } = this.d;
    const tell = (n: number, what: string, good = false) => el('p', { class: good ? 'good' : '' }, el('strong', { text: `${n} ` }), el('span', { text: what }));
    const close = panel(`Into ${TOWNS[trip.town].name}`,
      el('div', { class: 'tally' }, tell(haul.food, 'food'), tell(haul.scrap, 'scrap'), tell(bumps, bumps === 1 ? 'bump' : 'bumps', !bumps)),
      el('div', { class: 'word' }, face('moose', trip), el('p', { class: 'bubble', text: AFTER_DRIVE[rideMood(this.d)] })),
      button('Find a place to camp', () => {
        close();
        this.arrive();
      }));
  }

  private arrive() {
    if (this.leaving) return;
    this.leaving = true;
    this.bank();
    // The next ride starts from nothing
    Object.assign(this, { road: null, d: setOff(), going: false, saved: false });
    this.scene.start('camp', { news: lookOf(theTrip()!).arrive, settle: true });
  }
}
