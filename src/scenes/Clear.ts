// The road out of Astoria, once everything is done: about forty sea lions, and Cumin, who has offered to say goodbye to them.
// You tap through what's said, send him off, and end up at the map. `trip.opened` is only set at the end, so closing the game halfway means seeing it again.
import Phaser from 'phaser';
import { grain, paintHero, paintMoose, sheet, type Ctx } from '../art.ts';
import { paintCumin, paintCuminSide } from '../cumin-art.ts';
import { itemCard } from '../item-card.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { isNight } from '../rules/camp.ts';
import { dice } from '../rules/dice.ts';
import { change, theTrip } from '../save.ts';
import { ambience, music, play } from '../sound.ts';
import { Swipes } from '../swipe.ts';
import { paintRoadOut, paintSleeper, ROAD_OUT } from '../towns/astoria-art.ts';
import { lookOf } from '../towns/index.ts';
import { el, panelOpen, setNight, show } from '../ui.ts';

type Line = { who: 'Moose' | 'Cumin'; text: string };
// First drafts of these lines: Matt hasn't approved them yet
const BEFORE: Line[] = [
  { who: 'Moose', text: '“Forty of them. I counted. Twice. I had the freaking time.”' },
  { who: 'Cumin', text: "“That's MARFge. That's MARFvin. That one's also MARFvin. They're my best friends!”" },
  { who: 'Moose', text: "“Your best friends are lying on the stinking road, dog.”" },
  { who: 'Cumin', text: "“Oh! Then I'll say goodbye. I'll use my quiet voice. It's the only one I have.”" },
];
const CHARGE: Line = { who: 'Cumin', text: "“GOODBYE, EVERYBODY! IT'S ME! I'M DEPARFTING! GOODBYE! GOODBYE!”" };
const LAST_ONE = 'One of them is still asleep. Cumin sits down beside it, and thinks.';
const AFTER: Line[] = [
  { who: 'Cumin', text: '“They all waved! With the whole flipper! They\'re going to miss me so hARFd.”' },
  { who: 'Moose', text: "“...That was the loudest freaking thing I ever heard. Get in the car. You can have the window. ONCE.”" },
];

/** The rows they lie in, from the far end: how near each is (as in ROAD_OUT), and how many are in it. Forty in all. */
const ROWS: [number, number][] = [[0.05, 5], [0.1, 5], [0.16, 6], [0.23, 6], [0.31, 6], [0.4, 6], [0.5, 6]];
const STAYS = { row: 4, i: 3 }; // the one that sleeps through it
const sizeAt = (d: number) => 1.3 + 3.4 * d;
type Lion = { pic: Phaser.GameObjects.Image; row: number; d: number; size: number; up: string };

export class Clear extends Phaser.Scene {
  private said = 0; // which line you're on, of those before and then after. Kept if the screen changes size, like the next one
  private sent = false; // he's been sent off
  private busy = false; // it's happening: taps wait
  private top!: Readouts;
  private go!: HTMLButtonElement;
  private lions: Lion[] = [];
  private cumin!: Phaser.GameObjects.Image;
  private horizon = 0;
  private bobs = 0;

  constructor() {
    super('clear');
  }

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const p = lookOf(trip).palette(night);
    setNight(night);
    ambience(this, []);
    music('ride', night);
    this.busy = false;
    this.bobs = 0;

    // ---- The page parts ----
    this.go = el('button', { class: 'do', click: () => this.next() });
    const dock = el('div', { class: 'dock' }, el('div', { class: 'row' }, el('button', { class: 'do wait', text: 'Skip', click: () => this.finish() }), this.go));
    this.top = readouts(el('div', { class: 'head poster' }, el('div', {}, el('strong', { text: 'The road out' }))));
    this.top.all.classList.add('ride');
    show(this.top.all, dock);

    // ---- The road ----
    const { width: w, height: h } = this.scale;
    const u = w / this.scale.displaySize.width;
    const top = this.top.space().top * u;
    const foot = dock.getBoundingClientRect().top * u - 26;
    this.horizon = Math.round(top + (foot - top) * 0.3);
    const paint = (key: string, c: HTMLCanvasElement) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, c);
      return key;
    };
    const make = (key: string, cw: number, ch: number, x: number, y: number, k: number, art: (g: Ctx) => void) => paint(key, sheet(cw, ch, k, (g) => {
      g.translate(x, y);
      art(g);
    }));
    this.add.image(0, 0, paint('road-out', sheet(w, h, 1, (g) => {
      paintRoadOut(g, w, h, this.horizon, p, night);
      grain(g, w, h);
    }))).setOrigin(0);

    // ---- Everyone on it ----
    this.lions = [];
    const d = dice(trip.seed, 'the road out');
    if (!this.sent)
      for (const [row, [near, many]] of ROWS.entries())
        for (let i = 0; i < many; i++) {
          const [coat, way, off, up] = [d.below(3), d.next() < 0.5, d.next() - 0.5, !night && d.next() < 0.12];
          const size = sizeAt(near) * (row === STAYS.row && i === STAYS.i ? 1.3 : 0.95 + d.next() * 0.15);
          const key = (awake: boolean) => `road-lion${row}-${coat}${awake ? 'up' : ''}`;
          for (const awake of [false, true]) if (!this.lions.some((l) => l.row === row && l.up === key(true))) make(key(awake), 68, 40, 34, 36, sizeAt(near) * 1.15, (g) => paintSleeper(g, night, 0, 0, 1, 1, awake, coat));
          const pic = this.add.image((ROAD_OUT.mid + ROAD_OUT.half(near) * ((i + 0.5) / many * 2 - 1) * 1.05 + off * 0.02) * w, this.y(near) + (((i * 5) % 7) / 7 - 0.5) * 24 * size, key(up))
            .setOrigin(0.5, 36 / 40).setFlipX(way).setDepth(near + (((i * 5) % 7) / 7 - 0.5) * 0.02);
          pic.setScale(size / (sizeAt(near) * 1.15));
          this.tweens.add({ targets: pic, scaleY: pic.scaleY * 1.06, duration: 1200 + ((row * 370 + i * 210) % 900), yoyo: true, repeat: -1, ease: 'Sine.inOut' }); // breathing
          this.lions.push({ pic, row, d: near, size, up: key(true) });
        }

    // ---- And the three of you ----
    const k = Math.min((foot - this.horizon) / 190, w / 215);
    const line = foot - 22 * k;
    const hero = this.add.image(w * 0.17, line, make('leaving', 44, 56, 22, 32, k, (g) => paintHero(g, trip.look))).setOrigin(0.5, 32 / 56).setDepth(2);
    make('road-moose', 60, 80, 30, 50, k, (g) => paintMoose(g));
    this.add.image(hero.x + 46 * k, line + 4 * k, 'road-moose').setOrigin(0.5, 50 / 80).setDepth(2.1);
    make('road-sit', 80, 76, 40, 48, k, (g) => paintCumin(g));
    make('road-loud', 80, 76, 40, 48, k, (g) => paintCumin(g, 'loud'));
    make('road-run', 80, 76, 40, 48, k, (g) => paintCuminSide(g, 'run'));
    this.cumin = this.add.image(w * 0.72, line, 'road-sit').setOrigin(0.5, 66 / 76).setDepth(2.2);
    this.cumin.y += 18 * k;
    this.cumin.setData('home', { x: this.cumin.x, y: this.cumin.y });

    const swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, () => {}, () => this.next());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => swipes.destroy());
    this.cameras.main.fadeIn(350, 21, 18, 40);
    if (this.sent) {
      this.said = Math.max(this.said, BEFORE.length);
      for (let i = 0; i < 9; i++) this.bob(ROWS[i % ROWS.length][0]);
    }
    this.tell();
  }

  /** How far down the screen something this near is. */
  private y(d: number) {
    return this.horizon + (this.scale.height - this.horizon) * d;
  }

  private tell() {
    const l = [...BEFORE, ...AFTER][this.said];
    this.top.say(l.text, { who: l.who });
    if (l.who === 'Cumin') play('woof', { vol: 0.5, gap: 0.9 });
    this.go.disabled = false;
    this.go.textContent = this.said === BEFORE.length - 1 ? 'Go on, Cumin!' : this.said === BEFORE.length + AFTER.length - 1 ? 'To the map' : 'Next';
  }

  private next() {
    if (this.busy || panelOpen()) return;
    if (this.said === BEFORE.length - 1 && !this.sent) return this.charge();
    if (this.said >= BEFORE.length + AFTER.length - 1) return this.finish();
    this.said++;
    this.tell();
  }

  /** He runs at one row after another, from side to side, and each gets up and goes. */
  private charge() {
    this.sent = this.busy = true;
    this.go.disabled = true;
    this.go.textContent = '...';
    this.top.say(CHARGE.text, { who: CHARGE.who });
    const { width: w } = this.scale;
    const steps = ROWS.length;
    const full = this.cumin.scale;
    const run = (n: number) => {
      const row = steps - 1 - n;
      if (row < 0) return void this.time.delayedCall(1500, () => this.lastOne());
      const near = ROWS[row][0] + 0.07;
      const x = (ROAD_OUT.mid + ROAD_OUT.half(near) * (n % 2 ? 0.75 : -0.75)) * w;
      this.cumin.setTexture('road-run').setFlipX(x < this.cumin.x).setDepth(near);
      this.tweens.add({ targets: this.cumin, x, scale: full * Math.max(0.3, sizeAt(near) / sizeAt(0.85)), duration: 430, ease: 'Sine.inOut' });
      this.tweens.add({ targets: this.cumin, y: { value: this.y(near), ease: 'Back.easeIn' }, duration: 430 });
      this.time.delayedCall(180, () => {
        play('woof', { gap: 0.5 });
        this.shout(this.cumin.x, this.cumin.y - this.cumin.displayHeight, n % 2 ? 'ARF!' : 'WOOF!', 74);
        this.rouse(row);
      });
      this.time.delayedCall(450, () => run(n + 1));
    };
    run(0);
  }

  /** Up go their heads, and off they go, all but one. */
  private rouse(row: number) {
    for (const [i, l] of this.lions.filter((l) => l.row === row).entries()) {
      if (row === STAYS.row && i === STAYS.i) continue;
      l.pic.setTexture(l.up);
      this.tweens.add({ targets: l.pic, y: l.pic.y - 9 * l.size, duration: 110, yoyo: true, ease: 'Sine.out' });
      this.time.delayedCall(260 + ((i * 137) % 340), () => this.leave(l, 1));
    }
    this.time.delayedCall(350, () => play('bark', { vol: 0.55, gap: 0.8 }));
  }

  /** Waddles off to the right, grumbling, and into the river. `pace`: 1 is hurried. */
  private leave(l: Lion, pace: number, then = () => {}) {
    const { width: w } = this.scale;
    this.tweens.killTweensOf(l.pic);
    const x = (ROAD_OUT.bank(l.d) + 0.03 + 0.025 * l.size) * w;
    const ms = ((x - l.pic.x) / w) * 1900 * pace + 250;
    l.pic.setTexture(l.up).setFlipX(false).setAngle(-4);
    this.tweens.add({ targets: l.pic, angle: 4, duration: 130 * pace, yoyo: true, repeat: Math.ceil(ms / (260 * pace)), ease: 'Sine.inOut' });
    this.tweens.add({
      targets: l.pic, x, duration: ms,
      onComplete: () => {
        play('splash', { vol: 0.5 + l.d, gap: 0.16 });
        const ring = this.add.ellipse(x, l.pic.y, 60 * l.size, 16 * l.size).setStrokeStyle(3 * l.size, 0xfff6dc).setDepth(l.d);
        this.tweens.add({ targets: ring, scale: { from: 0.4, to: 1.7 }, alpha: { from: 0.9, to: 0 }, duration: 800, onComplete: () => ring.destroy() });
        this.tweens.add({ targets: l.pic, y: l.pic.y + 14 * l.size, alpha: 0, duration: 240, onComplete: () => l.pic.destroy() });
        if (this.bobs < 9) this.bob(l.d);
        then();
      },
    });
  }

  /** A head in the water, looking back. */
  private bob(d: number) {
    const night = isNight(theTrip()!.half);
    const n = this.bobs++;
    const key = 'road-bob';
    if (!this.textures.exists(key) || !n) {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, sheet(30, 24, 3, (g) => {
        g.beginPath();
        g.rect(0, 0, 30, 19);
        g.clip();
        g.translate(-1, 36);
        paintSleeper(g, night, 0, 0, 1, 1, true, 1);
      }));
    }
    const [from, w] = [ROAD_OUT.bank(d) + 0.07 + 0.09 * d, this.scale.width];
    const x = Math.min(0.96, from + ((n * 0.37) % 1) * (0.95 - from)) * w;
    const y = this.y(d) + ((n * 53) % 40) - 20;
    const head = this.add.image(x, y, key).setOrigin(0.5, 19 / 24).setScale(sizeAt(d) / 3).setFlipX(true).setAlpha(0).setDepth(d);
    this.tweens.add({ targets: head, alpha: 1, delay: 500, duration: 400 });
    this.tweens.add({ targets: head, y: y + 7, duration: 900 + n * 60, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  /** The biggest of them has slept through all of it. */
  private lastOne() {
    const l = this.lions.find((l) => l.pic.active && l.row === STAYS.row);
    const home = this.cumin.getData('home') as { x: number; y: number };
    const back = () => {
      this.cumin.setTexture('road-run').setFlipX(home.x < this.cumin.x).setDepth(2.2);
      this.tweens.add({ targets: this.cumin, ...home, scale: 1, duration: 700, ease: 'Sine.inOut', onComplete: () => {
        this.cumin.setTexture('road-sit').setFlipX(false);
        this.busy = false;
        this.said = BEFORE.length;
        this.tell();
      } });
    };
    if (!l) return back();
    this.top.say(LAST_ONE);
    const near = l.d + 0.05;
    const x = l.pic.x - 34 * l.size;
    this.cumin.setFlipX(x < this.cumin.x).setDepth(near);
    this.tweens.add({ targets: this.cumin, x, y: this.y(near), scale: Math.max(0.3, sizeAt(near) / sizeAt(0.85)), duration: 700, ease: 'Sine.inOut', onComplete: () => this.cumin.setTexture('road-sit').setFlipX(false) });
    this.time.delayedCall(2300, () => {
      this.cumin.setTexture('road-loud');
      play('woof', { vol: 0.35 });
      this.shout(x, this.cumin.y - this.cumin.displayHeight, 'woof?', 50);
    });
    this.time.delayedCall(3200, () => {
      this.cumin.setTexture('road-sit');
      l.pic.setTexture(l.up);
      play('bark', { vol: 0.5 });
      this.shout(l.pic.x, l.pic.y - 30 * l.size, 'arf.', 50);
    });
    this.time.delayedCall(4200, () => this.leave(l, 2, back));
  }

  private shout(x: number, y: number, text: string, size: number) {
    const word = this.add.text(x, y, text, { fontFamily: 'Jost', fontStyle: '800', fontSize: `${size}px`, color: '#fff6dc', stroke: '#3a2438', strokeThickness: 12 }).setOrigin(0.5, 1).setDepth(3);
    word.x = Phaser.Math.Clamp(word.x, word.width / 2 + 8, this.scale.width - word.width / 2 - 8);
    this.tweens.add({ targets: word, y: y - 40, alpha: { from: 1, to: 0 }, delay: 350, duration: 600, onComplete: () => word.destroy() });
  }

  private finish() {
    if (panelOpen()) return;
    const trip = theTrip()!;
    itemCard(lookOf(trip).road.opened!, isNight(trip.half), () => {
      this.said = 0;
      this.sent = false;
      change({ opened: true });
      this.scene.start('map');
    });
  }
}
