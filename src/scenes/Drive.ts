// Driving to a new town, seen from behind the car: hold a thumb down to drive, slide it to steer. The rules are in src/rules/drive.ts, and what's on the road is painted in src/rides/road-art.ts.
// You've already arrived, as far as the save knows. What you found goes into it once, at the end or when you skip the rest.
import Phaser from 'phaser';
import { paintLoot, paintZombie, sheet } from '../art.ts';
import { puff } from '../still-art.ts';
import { face } from '../mates.ts';
import { driveFrom } from '../practice.ts';
import { addRain } from '../rain.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { paintBeaver, paintCrate, paintDrop, paintRider } from '../rides/boxes-art.ts';
import { paintCone, paintFind, paintHole, paintWeed, paintWreck } from '../rides/road-art.ts';
import { ROUTES, type Prop, type Route } from '../rides/routes.ts';
import { isNight } from '../rules/camp.ts';
import { beaverAt, casts, COURSES, drive, falling, inPuddle, isLoot, LANDS, layRoad, letThrough, lineAt, lineOn, rideMood, roofing, setOff, START, stretchOf, talkAt, unload, where, windAt, type Drive as Driving, type Road } from '../rules/drive.ts';
import { TOWNS } from '../rules/journey.ts';
import { wantsTip } from '../rules/tips.ts';
import { change, theTrip } from '../save.ts';
import { ambience, goOn, music, play } from '../sound.ts';
import { Thumb } from '../steer.ts';
import { AFTER_DRIVE, HOW_TO } from '../talks/drive.ts';
import { showTip } from '../tips.ts';
import { lookOf } from '../towns/index.ts';
import { button, el, panel, panelOpen, setNight, show } from '../ui.ts';

const FAR = 250; // how many meters you can see
const DEEP = 26; // how quickly things get smaller: at this many meters ahead, they're half as big
const GAIN = 1.5; // how much farther the car goes to the side than your thumb
const BAND = 7; // meters to each stripe of the ground
const STANDING = 1000; // the car's place in the pile. What's ahead is under it, and what you've passed is over it

/** The still on its trailer: how many meters behind the car's wheels, and how much bigger that makes it. */
const TOWED = { back: 1.6, size: DEEP / (DEEP - 1.6) };

const hex = (c: string) => parseInt(c.slice(1), 16);
/** The road winds. How far to the side it is at `z`, in halves of its width. */
const winding = (z: number) => 5 * Math.sin(z / 95) + 1.6 * Math.sin(z / 41 + 1);
const leaning = (z: number) => (5 / 95) * Math.cos(z / 95) + (1.6 / 41) * Math.cos(z / 41 + 1);

export class Drive extends Phaser.Scene {
  // Kept if the screen changes size
  private road: Road | null = null;
  private d: Driving = setOff();
  private going = false; // you've tapped Drive
  private saved = false; // what you found is in the trip
  private leaving = false;
  private heard = 0; // how many lines were said while you stood still for whoever is in the road
  private bush: number | null = null; // which tumbleweed is stuck to the car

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
      this.d.rider = this.road.roof !== null && this.d.at >= this.road.roof;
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
      this.top.say(HOW_TO.first[trip.town]!);
    }
    const halt = road.stop;
    /** What the pill at the bottom says, while your thumb is up. */
    const hints = () => {
      if (d.stop === 'there') return this.heard < halt!.says ? HOW_TO.listen : HOW_TO.free;
      if (halt && d.stop === 'ahead' && talkAt(road, d.at) === halt.line) return HOW_TO.closer;
      return d.at < START ? HOW_TO.hint : HOW_TO.stopped;
    };
    if (this.going) hint.textContent = hints(); // the screen changed size on the way

    // ---- Where everything is on the screen ----
    const { width: w, height: h } = this.scale;
    const u = w / this.scale.displaySize.width;
    const words = this.top.space().top * u;
    const feet = words + (h - words) * 0.62; // where the car's wheels are. Your thumb goes below
    const horizon = words + (feet - words) * 0.24;
    const NEAR = DEEP * ((feet - horizon) / (h - horizon) - 1) - 0.5; // how far behind the car's wheels the screen ends
    const R = Math.min(w * 0.46, (feet - horizon) * 0.62); // half of the road, at the car
    const paint = (key: string, c: HTMLCanvasElement) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, c);
      return key;
    };
    const cue = (what: string) => {
      const n = lines.findIndex((l) => l.cue === what);
      return n < 0 ? Infinity : lineAt(stretchOf(road, n));
    };

    // ---- What stands along the road, and lies on it ----
    const props: Prop[] = [];
    const add = (key: string, at: number, x: number, size: number, more: Partial<Prop> = {}) => {
      const pic = this.add.image(0, 0, key).setVisible(false);
      const prop: Prop = { pic, at, x, size, ...more };
      props.push(prop);
      return prop;
    };
    const PX = R / 497; // everything's drawn for a road this wide
    const wide = w * 1.5;
    const route = ROUTES[trip.town]!({ scene: this, road, trip, night, R, PX, horizon, wide, far: FAR, top: words, paint, add, cue });
    const ground = this.add.graphics().setDepth(1);

    const p = route.colors(road.long);
    const [near, end] = [route.colors(0), p];
    // With the light ahead of you, a shadow is what tells you that something is real. So it isn't in the picture: it's drawn on the road, or it's missing
    const { shade } = route;
    const clear = shade ? { ...p, shade: 'rgba(0,0,0,0)' } : p;
    const HOLES = [near, end].flatMap((c, i) => [false, true].map((through) => paint(`drive-hole-${i}-${through}`, sheet(112, 40, 3, (g) => (g.translate(56, 20), paintHole(g, c, through))))));
    const WRECKS = [0, 1, 2].map((k) => paint(`drive-wreck-${k}`, sheet(130, 104, 3, (g) => (g.translate(65, 94), paintWreck(g, shade ? clear : near, k)))));
    const CONED = shade ? paint('drive-hole-cone', sheet(124, 84, 3, (g) => {
      g.translate(62, 60);
      paintHole(g, p, false);
      g.translate(33, 17);
      paintCone(g);
    })) : '';
    const cast = (t: Road['things'][number], half: number, long: number) => (shade && casts(t) ? { cast: { half, long } } : {});
    const ZOMBIE = paint('drive-zombie', sheet(50, 56, 6, (g) => (g.translate(23, 30), paintZombie(g, clear, false))));
    // One of the tumbleweeds has met whoever sticks eyes on things in Bend
    const weeds = road.things.flatMap((t, n) => (t.kind === 'weed' ? [n] : []));
    const googly = weeds[Math.floor(weeds.length / 2)];
    const WEED = weeds.length ? [0, 1, 2].map((k) => paint(`drive-weed-${k}`, sheet(116, 116, 2.4, (g) => (g.translate(58, 58), paintWeed(g, night, k, k === 2))))) : [];
    const weedOf = (n: number) => WEED[n === googly ? 2 : n % 2];
    const ROUND = 108 * PX; // half of one
    const FINDS = { food: '', scrap: '' };
    for (const what of ['food', 'scrap'] as const) FINDS[what] = paint(`drive-${what}`, sheet(52, 52, 4, (g) => (g.translate(26, 26), paintFind(g, p, () => paintLoot(g, what, p)))));
    // What comes down by parachute: the box, and what's in it
    const K = 4; // pixels to a unit of them
    const drops: { n: number; crate: Prop; beaver?: Prop; find?: Prop }[] = [];
    const falls = road.things.some((t) => t.drop);
    const BOX = { whole: '', drop: '', open: '' };
    const BEAVER = ['', ''];
    if (falls) {
      const boxed = (key: string, high: number, draw: (g: CanvasRenderingContext2D) => void) => paint(key, sheet(124, high + 14, K, (g) => (g.translate(62, high), draw(g))));
      BOX.drop = boxed('drive-box-drop', 158, paintDrop);
      BOX.open = boxed('drive-box-open', 158, (g) => paintCrate(g, true));
      for (const step of [0, 1] as const) BEAVER[step] = paint(`drive-beaver-${step}`, sheet(70, 64, K, (g) => (g.translate(36, 58), paintBeaver(g, step))));
    }
    road.things.forEach((t, n) => {
      if (n < d.met) return;
      if (t.drop) {
        const crate = add(BOX.drop, t.at, t.x, (PX * 2.7) / K, t.kind === 'box' ? { n } : {});
        crate.pic.setOrigin(0.5, 158 / 172);
        const beaver = t.kind === 'box' ? add(BEAVER[0], t.at + 0.6, t.x, (PX * 2.7) / K) : undefined;
        beaver?.pic.setOrigin(36 / 70, 58 / 64).setFlipX(t.drop < 0);
        const find = isLoot(t.kind) ? add(FINDS[t.kind], t.at, t.x, (PX * 150) / 208, { n }) : undefined;
        find?.pic.setOrigin(0.5, 1.15);
        return void drops.push({ n, crate, beaver, find });
      }
      if (t.kind === 'hole' && shade) add(CONED, t.at, t.x, (PX * 200) / 336, { n, under: true, ...cast(t, 0.055, 9) }).pic.setOrigin(0.5, 60 / 84);
      else if (t.kind === 'hole') add(HOLES[(route.colors(t.at) === near ? 0 : 2) + (route.through(t.at) ? 1 : 0)], t.at, t.x, (PX * 200) / 336, { n, under: true });
      else if (t.kind === 'wreck') add(WRECKS[n % 3], t.at, t.x, (PX * 245) / 300, { n, ...cast(t, 0.22, 11) }).pic.setOrigin(0.5, 94 / 104);
      else if (t.kind === 'zombie') add(ZOMBIE, t.at, t.x, (PX * 230) / 300, { n, way: Math.sign(t.drift), ...cast(t, 0.085, 13) }).pic.setOrigin(0.46, 49 / 56).setFlipX(t.drift < 0);
      else if (t.kind === 'weed') add(weedOf(n), t.at, t.x, ROUND / (50 * 2.4), { n });
      else if (isLoot(t.kind)) add(FINDS[t.kind], t.at, t.x, (PX * 150) / 208, { n, ...cast(t, 0.08, 9) }).pic.setOrigin(0.5, 1.15);
    });

    // ---- The car ----
    const car = this.add.container(w / 2, feet).setDepth(STANDING);
    const you = route.you.pics.map((key) => this.add.image(0, 0, key).setOrigin(0.5, route.you.foot).setScale(route.you.size));
    car.add(you);
    // Up on the roof, for the rest of the ride
    const bush = this.add.image(route.you.size * 40 * PX, -272 * PX, WEED[0] ?? '__DEFAULT').setVisible(false);
    const stick = (n: number) => void bush.setTexture(weedOf(n)).setScale((ROUND * 0.62) / 120).setVisible(true);
    car.add(bush);
    if (this.bush !== null) stick(this.bush);
    // The last box, which comes down on the roof wherever you steer, and stays there
    const UP = (trip.suv ? 103 : 95) + (trip.fitted.includes('rack') ? 10 : 0);
    const rider = this.add.image(0, 0, BOX.drop || '__DEFAULT').setVisible(false);
    if (road.roof !== null) {
      paint('drive-rider', sheet(124, 172, K, (g) => (g.translate(62, 158), paintRider(g))));
      car.add(rider.setOrigin(0.5, 158 / 172).setScale((PX * 2.7 * 0.8) / K));
    }
    // The still is between the car and you, so it's lower on the screen. It's only a picture: nothing on the road ever touches it
    const { tow } = route.you;
    const UNIT = 2.7 * PX; // one unit of the car's picture
    const trailer = tow ? this.add.image(w / 2, feet, tow.pic).setOrigin(0.5, tow.foot).setScale(route.you.size * TOWED.size).setDepth(STANDING + TOWED.back) : null;
    const steam = this.add.container(0, 0).setDepth(STANDING + TOWED.back - 0.1); // its puffs, which move with it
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

    const propOf = (n: number) => props.find((o) => o.n === n);
    this.draw = () => {
      for (const { pic, alpha } of route.skies) pic.setAlpha(alpha(d.at)).setX(w / 2 - leaning(d.at) * wide * 1.1);
      rain.setAlpha(route.rain(d.at));
      route.tick?.(d.at, -leaning(d.at) * wide * 1.1, this.clock);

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
        const c = route.stripe(z, i % 2 !== 0);
        const top = i === first ? horizon : far.y; // what's too far off to draw is all one color
        const [land, sea] = c.land;
        if (land === sea) ground.fillStyle(hex(land)).fillRect(0, top, w, near.y - top + 1);
        else {
          // Split down the middle of the road, which is painted over it
          ground.fillStyle(hex(land)).fillRect(0, top, w, near.y - top + 1).fillStyle(hex(sea));
          four(i === first ? near.x + w * 0.3 : far.x, w * 1.4, top, near.x, w * 1.4, near.y + 1);
        }
        if (i !== first) for (const [n, way] of [[3, -1], [5, 1]]) {
          if (!c.water[way < 0 ? 0 : 1]) continue;
          // The light on the water
          ground.fillStyle(hex(c.glint), 0.4);
          ground.fillRect(far.x + (way * (1.9 + ((i * n) % 7) * 0.5) - 0.3) * R * far.s, far.y, 0.6 * R * far.s, 0.03 * R * far.s);
        }
        quad(hex(c.edge), far, near, -c.edgeAt, c.edgeAt);
        quad(hex(c.road), far, near, -1, 1);
        const paintwork = hex(c.line);
        for (const s of [-1, 1]) quad(paintwork, far, near, s * 0.95 - 0.014, s * 0.95 + 0.014);
        if (i % 2) for (const s of [-0.32, 0.32]) quad(paintwork, far, near, s - 0.012, s + 0.012, 0.75);
        // The railing, seen from the road
        for (const [n, s] of [-1, 1].entries()) {
          if (!c.rails[n]) continue;
          const [a, b] = [far.x + s * 1.12 * R * far.s, near.x + s * 1.12 * R * near.s];
          const [up, bar] = [0.24 * R, 0.05 * R];
          ground.fillStyle(hex(c.steel));
          const [a1, a2, b1, b2] = [far.y - up * far.s, far.y - (up - bar) * far.s, near.y - up * near.s, near.y - (up - bar) * near.s];
          ground.fillTriangle(a, a1, b, b1, b, b2).fillTriangle(a, a1, b, b2, a, a2);
          ground.fillRect(b - 0.02 * R * near.s, near.y - up * near.s, 0.04 * R * near.s, up * near.s);
        }
      }
      // Water all the way across, narrower at both ends
      for (const o of road.puddles) {
        if (o.from > d.at + FAR || o.to < d.at + NEAR) continue;
        const PARTS = 8;
        const half = (k: number) => 0.97 * Math.min(1, 0.55 + Math.sin((k / PARTS) * Math.PI) * 0.9);
        for (let k = PARTS - 1; k >= 0; k--) {
          const [z1, z2] = [k, k + 1].map((v) => Math.max(d.at + NEAR, o.from + ((o.to - o.from) * v) / PARTS));
          if (z2 <= d.at + NEAR) continue;
          const [a, b] = [place(z2, 0), place(z1, 0)];
          for (const [color, more, alpha] of [[night ? 0x8fa0cc : 0xe9eee6, 0.03, 0.9], [night ? 0x46538a : 0x86aab4, 0, 1]]) {
            ground.fillStyle(color, alpha);
            const [l, m] = [half(k + 1) + more, half(k) + more];
            four(a.x - l * R * a.s, a.x + l * R * a.s, a.y, b.x - m * R * b.s, b.x + m * R * b.s, b.y);
          }
          ground.fillStyle(0xffffff, 0.35).fillRect(b.x + (((k * 5) % 7) / 7 - 0.7) * R * b.s, (a.y + b.y) / 2, 0.45 * R * b.s, 0.018 * R * b.s);
        }
      }
      // What a tumbleweed is over, however high it bounces
      for (const n of weeds) {
        const t = road.things[n];
        if (t.at > d.at + FAR || t.at < d.at + NEAR + 1 || propOf(n)?.size === -1) continue;
        const { x, y, s } = place(t.at, where(t, d.at));
        ground.fillStyle(0x281930, 0.34).fillEllipse(x, y, ROUND * 1.9 * s, ROUND * 0.5 * s);
      }
      const shadow = (at: number, x: number, k: number, wide: number) => {
        if (k <= 0 || at > d.at + FAR || at < d.at + NEAR + 1) return;
        const o = place(at, x);
        const size = 0.3 + 0.7 * k;
        ground.fillStyle(0x1a1028, 0.25 + 0.4 * k).fillEllipse(o.x, o.y, wide * size * o.s, wide * 0.3 * size * o.s);
      };
      if (night) {
        // Your headlights
        const [a, b] = [place(d.at + 75, d.x), place(d.at + 3, d.x)];
        quad(0xffe08a, a, b, -0.75, 0.75, 0.09);
        quad(0xffe08a, a, b, -0.5, 0.5, 0.1);
      }
      // Where a box is going to land. Over the headlights too: it's all the warning there is
      for (const { n, crate } of drops) if (crate.size > 0) shadow(road.things[n].at, road.things[n].x, falling(road.things[n], d.at), 250 * PX);
      if (!d.rider) shadow(d.at + 0.5, d.x * 0.98, roofing(road, d.at), 440 * PX);
      // Long shadows, toward you and a little to the side. Over the headlights, which would hide them
      const dark = (at: number, x: number, { half, long }: NonNullable<Prop['cast']>) => {
        const fades = Math.min(1, (FAR - (at - d.at)) / 40);
        const PARTS = 3;
        ground.fillStyle(shade!.color, shade!.alpha * fades);
        for (let k = 0; k < PARTS; k++) {
          const [z1, z2] = [k, k + 1].map((v) => Math.max(d.at + NEAR, at - (long * v) / PARTS));
          if (z1 <= z2) break;
          const [a, b] = [place(z1, x + (at - z1) * 0.012), place(z2, x + (at - z2) * 0.012)];
          quad(shade!.color, a, b, -half, half, shade!.alpha * fades);
        }
      };
      if (shade) for (const o of props) {
        if (!o.cast || o.size < 0 || o.at > d.at + FAR || o.at < d.at + NEAR + 1) continue;
        const t = o.n === undefined ? null : road.things[o.n];
        dark(o.at, t?.kind === 'zombie' ? where(t, Math.min(d.at, t.at)) : t?.kind === 'hole' ? o.x + 0.13 : o.x, o.cast);
      }

      for (const o of props) {
        const ahead = o.at - d.at;
        const out = ahead > FAR || ahead < NEAR + 1 || o.size < 0;
        o.pic.setVisible(!out);
        if (out) continue;
        const t = o.n === undefined ? null : road.things[o.n];
        const side = t?.kind === 'zombie' ? where(t, Math.min(d.at, t.at)) : t?.kind === 'weed' ? where(t, d.at) : o.x;
        const { x, y, s } = place(o.at, side);
        const bob = t && isLoot(t.kind) ? Math.sin(this.clock / 260 + o.at) * 9 * s : 0;
        o.pic.setPosition(x, y + bob).setScale(o.size * s).setAlpha(Math.min(1, (FAR - ahead) / 40)).setDepth(o.under ? 2 + s : STANDING - ahead);
        if (t?.kind === 'weed') {
          // It's on the ground just as you get there, and comes down when you stop
          const up = Math.abs(Math.sin((ahead * Math.PI) / 17)) * R * 0.34 * Math.min(1, d.speed * 1.6);
          o.pic.setY(y - (ROUND * 0.9 + up) * s).setRotation((side * R) / ROUND);
        }
        if (t?.kind === 'zombie') o.pic.setAngle(Math.sin(this.clock / 330 + o.at) * 6);
      }

      for (const { n, crate, beaver, find } of drops) {
        const t = road.things[n];
        const ahead = t.at - d.at;
        const k = falling(t, d.at);
        const { s } = place(t.at, 0);
        if (crate.size > 0) {
          const sway = still ? 0 : Math.sin(ahead / 7 + n) * (1 - k);
          if (crate.pic.visible) crate.pic.setTexture(k < 1 ? BOX.drop : BOX.open).setOrigin(0.5, 158 / 172).setVisible(k > 0).setAlpha(Math.min(1, k * 8)).setAngle(sway * 7).setPosition(crate.pic.x + sway * R * 0.3 * s, crate.pic.y - (1 - k) * R * 1.05);
        }
        if (beaver?.pic.visible) {
          const x = beaverAt(t, d.at);
          const on = place(beaver.at, x);
          beaver.pic.setVisible(k >= 1).setTexture(BEAVER[still ? 0 : Math.floor(Math.abs(x) * 9) % 2]).setX(on.x).setDepth(crate.pic.depth + (x === t.x ? -0.01 : 0.01));
        }
        if (find?.pic.visible) find.pic.setVisible(k >= 1).setDepth(crate.pic.depth + 0.02);
      }

      const lean = d.aim + windAt(road, d.at) - d.x;
      car.setPosition(w / 2 + d.x * 0.7 * R, feet - (still ? 0 : Math.abs(Math.sin(this.clock / 85)) * 5 * d.speed) - hop.up).setAngle(Math.max(-5, Math.min(5, lean * 9)));
      if (road.roof !== null) {
        const k = d.rider ? 1 : roofing(road, d.at);
        rider.setVisible(k > 0).setTexture(d.rider ? 'drive-rider' : BOX.drop).setOrigin(0.5, 158 / 172).setAlpha(Math.min(1, k * 8)).setPosition(24 * UNIT, -UP * UNIT - (1 - k) * (feet - words)).setAngle(d.rider || still ? 0 : Math.sin(d.at / 7) * 6 * (1 - k));
      }
      if (trailer) {
        // It swings out behind as you steer, and gets to every bump a moment after you
        const swing = Math.max(-1, Math.min(1, lean * 1.6));
        const jolt = still ? 0 : Math.abs(Math.sin(this.clock / 85 - 1.1)) * 6 * d.speed;
        trailer.setPosition(w / 2 + d.x * 0.7 * R - swing * 13 * UNIT, feet + (feet - horizon) * (TOWED.size - 1) - jolt - hop.tow).setAngle(swing * 6);
        steam.setPosition(trailer.x, trailer.y);
      }
      const pic = glance > 0 ? you.length - 1 : Math.floor(d.at / 9) % (you.length - 1); // a push on the pedals every 9 meters
      you.forEach((o, i) => o.setVisible(i === pic));
      const near = road.halt !== null && d.stop !== 'done' && d.at > road.halt - 90 && d.at <= road.halt;
      lift.setVisible(near && this.thumb.held);
      const wind = windAt(road, d.at);
      for (const line of streaks) {
        const at = ((line.getData('at') + this.clock * Math.sign(wind || 1) * 1.5) % 1400 + 1400) % 1400;
        line.setX((at / 1400) * (w + 300) - 150).setAlpha(Math.abs(wind) * d.speed);
      }
    };

    // Somebody's in the road
    const lift = this.add.text(w / 2, words + (horizon - words) * 0.5, HOW_TO.lift, { fontFamily: 'Jost, Futura, sans-serif', fontStyle: '800', fontSize: `${Math.round(w * 0.066)}px`, color: '#ffe9ad', stroke: '#3a2838', strokeThickness: w * 0.014 }).setOrigin(0.5).setDepth(STANDING + 600).setVisible(false);

    // ---- What happens ----
    const hop = { up: 0, tow: 0 };
    /** Up and down again, and the still after it. */
    const jump = (up: number, duration: number, repeat = 0) => {
      this.tweens.add({ targets: hop, up: { from: 0, to: up }, duration, yoyo: true, repeat, ease: 'Quad.easeOut' });
      if (trailer) this.tweens.add({ targets: hop, tow: { from: 0, to: up * 1.2 }, delay: 110, duration: duration * 1.15, yoyo: true, repeat, ease: 'Quad.easeOut' });
    };
    if (trailer && tow?.fire && !still) {
      let n = 0;
      this.time.addEvent({ delay: 380, loop: true, callback: () => {
        if (!d.speed && ++n % 5) return; // it takes its time when you stand still
        steam.add(puff(this, -6 * UNIT, -58 * UNIT, 3 * UNIT, -(8 + Math.random() * 16) * UNIT, -(14 + Math.random() * 10) * UNIT));
      } });
    }
    const float = (text: string, color: string) => {
      const t = this.add.text(car.x, feet - 250 * PX, text, { fontFamily: 'Jost, Futura, sans-serif', fontStyle: '800', fontSize: '58px', color, stroke: '#3a2838', strokeThickness: 12 }).setOrigin(0.5).setDepth(STANDING + 600);
      this.tweens.add({ targets: t, y: t.y - 130, alpha: { from: 1, to: 0 }, ease: 'Cubic.easeIn', duration: 1100, onComplete: () => t.destroy() });
    };
    const fly = (o: Prop, to: { x: number; y: number }, turn: number) => {
      o.size = -1; // from here on it's on its own
      const pic = this.add.image(o.pic.x, o.pic.y, o.pic.texture.key).setOrigin(o.pic.originX, o.pic.originY).setScale(o.pic.scaleX, o.pic.scaleY).setFlipX(o.pic.flipX).setDepth(STANDING + 550);
      this.tweens.add({ targets: pic, ...to, angle: turn, duration: 520, ease: 'Quad.easeOut', onComplete: () => pic.destroy() });
      return pic;
    };
    let [windy, wet] = [false, false];
    this.happen = (ms, slide) => {
      const [was, from, met] = [d.speed, d.at, d.met];
      for (const e of drive(d, road, ms, this.thumb.held && this.going && !panelOpen(), (slide * u * GAIN) / (0.7 * R))) {
        if (e.t === 'got') {
          const o = propOf(e.n);
          if (o) this.tweens.add({ targets: fly(o, { x: car.x, y: feet - 190 * PX }, 0), scale: 0.15, duration: 420 });
          float(`+1 ${e.what}`, '#ffe9ad');
          play('pop', { vol: 0.7 });
          count();
        } else if (e.t === 'bump' || e.t === 'gentle') {
          const kind = e.n === null ? 'hedge' : road.things[e.n].kind;
          const o = e.n === null ? null : propOf(e.n);
          if (o && kind === 'weed' && e.t === 'bump') {
            if (this.bush !== googly) stick((this.bush = e.n!)); // the one with the eyes stays
            fly(o, { x: car.x + bush.x, y: feet + bush.y }, 200);
          }
          if (o && kind === 'box') fly(o, { x: car.x + (o.pic.x < car.x ? -1 : 1) * R * 1.4, y: feet - 260 * PX }, o.pic.x < car.x ? -160 : 160); // he's out already
          // Nobody gets hurt: it sits down at the side of the road for a while
          if (o && kind === 'zombie') fly(o, { x: car.x + (o.pic.x < car.x ? -1 : 1) * R * 1.5, y: feet - 120 * PX }, o.pic.x < car.x ? -200 : 200);
          if (e.t === 'gentle') {
            play('bump', { vol: 0.5 });
            continue;
          }
          glance = 1500;
          play(kind === 'hedge' || kind === 'weed' ? 'rustle' : kind === 'wreck' ? 'clank' : kind === 'box' ? 'planks' : kind === 'zombie' ? 'groan' : 'bump', { vol: 0.9 });
          play('hit', { vol: 0.5 });
          float(e.lost ? `-1 ${e.lost}` : 'Bump!', '#ff9d7a');
          if (!still) {
            this.cameras.main.shake(160, 0.008);
            jump(46, 130);
          }
          if (e.lost) {
            const pic = this.add.image(car.x, feet - 170 * PX, FINDS[e.lost]).setScale(PX * 0.55).setDepth(STANDING + 550);
            const way = d.x > 0 ? -1 : 1;
            this.tweens.add({ targets: pic, x: car.x + way * R * 0.9, angle: way * 260, duration: 700 });
            this.tweens.add({ targets: pic, y: feet - 420 * PX, duration: 300, ease: 'Quad.easeOut', onComplete: () => this.tweens.add({ targets: pic, y: h + 100, duration: 420, ease: 'Quad.easeIn', onComplete: () => pic.destroy() }) });
          }
          count();
        } else if (e.t === 'through') {
          const t = road.things[e.n];
          const o = propOf(e.n);
          if (o) {
            const pic = fly(o, { x: o.pic.x, y: o.pic.y }, 0);
            this.tweens.killTweensOf(pic);
            this.tweens.add({ targets: pic, alpha: { from: 0.8, to: 0 }, ...(still ? {} : { scaleX: pic.scaleX * 1.7, y: pic.y - 60 * PX }), duration: 420, ease: 'Quad.easeOut', onComplete: () => pic.destroy() });
          }
          float(HOW_TO.mirage, '#cdeef0');
          play('gust', { vol: t.kind === 'food' ? 0.4 : 0.25 });
        } else if (e.t === 'rider') {
          glance = 2600;
          play('bump', { vol: 0.9 });
          play('planks', { vol: 0.7 });
          if (!still) jump(40, 130);
        } else if (e.t === 'halt') {
          play('gravel', { vol: 0.4 });
          hint.textContent = hints();
        } else return this.finish();
      }
      glance -= ms;
      // One lands
      if (falls) for (const t of road.things) if (t.drop && from < t.at - LANDS && d.at >= t.at - LANDS) play('bump', { vol: 0.3, gap: 0 });
      // One goes by
      for (let n = met; n < d.met; n++) if (road.things[n].kind === 'weed') play('rustle', { vol: 0.22 });
      if (route.coughs?.some((at) => from < at && d.at >= at)) {
        play('cough', { vol: 0.5 });
        if (!still) jump(16, 65, 2);
      }

      const n = talkAt(road, d.at);
      const line = n < 0 ? -1 : lineOn(road, n) + (n === halt?.line ? this.heard : 0);
      if (line >= 0 && line !== this.said) {
        const l = lines[line];
        this.said = line;
        this.top.say(l.text(trip.name, trip), { who: l.who === 'You' ? trip.name : l.who });
        if (l.who === 'Dad') play('crackle', { vol: 0.45 }); // he's on the radio
        if (l.who === 'Moose') glance = 2600;
        if (l.cue === undefined && trip.town === 2 && n === road.talks - 1) for (const [at, vol] of [[0.5, 0.2], [2.6, 0.28], [5, 0.34]]) play('bark', { at, vol, gap: 0 }); // what's that noise?
      }
      const wind = !!windAt(road, d.at);
      if (wind && !windy) play('gust', { vol: 0.8 });
      windy = wind;
      const splashing = inPuddle(road, d.at) && d.speed > 0.2;
      if (splashing && !wet) {
        play('splash', { vol: 0.5 });
        for (let i = 0; i < 12; i++) {
          const way = i % 2 ? 1 : -1;
          const drop = this.add.circle(car.x + way * 60 * PX, feet, (10 + (i % 4) * 5) * PX, night ? 0x9fb0dc : 0xe9f3f1).setDepth(STANDING + 1);
          this.tweens.add({ targets: drop, x: drop.x + way * (60 + i * 26) * PX, duration: 520 });
          this.tweens.add({ targets: drop, y: feet - (90 + (i % 5) * 45) * PX, duration: 220, ease: 'Quad.easeOut', yoyo: true, onComplete: () => drop.destroy() });
        }
      }
      wet = splashing;
      if (!!was !== !!d.speed || !this.loops) this.around(route);
      else if (this.clock % 500 < ms) this.around(route);
    };

    ambience(this, []);
    this.thumb = new Thumb(document.querySelector<HTMLElement>('#game')!, (held) => {
      if (!this.going) return;
      // Standing in front of him, each tap is the next one's vote, and once they've all had theirs you drive on
      if (held && d.stop === 'there' && !panelOpen()) {
        if (this.heard < halt!.says) this.heard++;
        else letThrough(d);
      }
      hint.textContent = hints();
      hint.classList.toggle('held', d.over || (held && d.stop !== 'there')); // once you're there, it has nothing more to say
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.thumb.destroy());
    this.cameras.main.fadeIn(350, 21, 18, 40);
    if (d.over) this.finish();
    this.draw();
  }

  private happen: (ms: number, slide: number) => void = () => {};

  /** What you hear while it moves. Parked, it's only the rain. */
  private around(route: Route) {
    const loops = route.loops(this.d.at, this.d.speed > 0);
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
    const trip = theTrip()!;
    // A card would only get in the way while you drive, so it waits until you're there
    const tip = lookOf(trip).ride!.find((l) => l.tip)?.tip;
    if (tip && wantsTip(trip, tip)) return showTip(tip, () => this.tally());
    this.tally();
  }

  private tally() {
    const trip = theTrip()!;
    // On the way to Bend the engine is still going, just. It gives up in the scene of finding camp
    play(trip.town === 1 || lookOf(trip).camp.settle.dies ? 'gravel' : 'parks', { vol: 0.6 });
    const { haul, bumps } = this.d;
    const tell = (n: number, what: string, good = false) => el('p', { class: good ? 'good' : '' }, el('strong', { text: `${n} ` }), el('span', { text: what }));
    const close = panel(`Into ${TOWNS[trip.town].name}`,
      el('div', { class: 'tally' }, tell(haul.food, 'food'), tell(haul.scrap, 'scrap'), tell(bumps, bumps === 1 ? 'bump' : 'bumps', !bumps)),
      el('div', { class: 'word' }, face('moose', trip), el('p', { class: 'bubble', text: AFTER_DRIVE[this.d.rider ? 'rider' : this.d.fooled ? 'fooled' : this.bush === null ? rideMood(this.d) : 'bush'] })),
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
    Object.assign(this, { road: null, d: setOff(), going: false, saved: false, heard: 0, bush: null });
    this.scene.start('camp', { news: lookOf(theTrip()!).arrive, settle: true });
  }
}
