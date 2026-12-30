// The road out of Portland, once everything is done: a bridge under two hundred bikes, and Wren, who has never been happier. How such a scene goes is in RoadOut.ts.
import Phaser from 'phaser';
import { paintHero, paintMoose, type Ctx } from '../art.ts';
import { paintCumin } from '../cumin-art.ts';
import { CAR_JOBS, helmetOn } from '../rules/bike.ts';
import { dice } from '../rules/dice.ts';
import { play } from '../sound.ts';
import { BIKE, BIKES, BRIDGE, paintBridgeRoad, paintMound, paintSmallBike, parked } from '../towns/portland-art.ts';
import { paintCar } from '../towns/aberdeen-art.ts';
import { paintWren } from '../wren-art.ts';
import { RoadOut, type Line, type Stage } from './RoadOut.ts';

// First drafts of these lines: Matt hasn't approved them yet
const BEFORE: Line[] = [
  { who: 'Wren', text: '“Two hundred bikes. On ONE bridge. This is the best day of my whole life. Don\'t write that down.”' },
  { who: 'Moose', text: "“It's a wall. It's a freaking wall with bells on.”" },
  { who: 'Wren', text: "“It's not a wall, it's a KNOT. One of these is holding up all the others.”" },
  { who: 'Cumin', text: "“I'll help! Is it the one with the wheels? It's hARFd! They've ALL got wheels!”" },
];
const LOOKING: Line = { who: 'Wren', text: "“Not you. Not you. You're nice, but not you. ...Oh. HELLO.”" };
const PULLING: Line = { who: 'Wren', text: '“Everybody stand back! ...Farther! ...That\'s not farther, Cumin, that\'s CLOSER!”' };
const NOTHING = 'Nothing happens. Somewhere in the heap, one bell goes ting.';
const LAST_ONE = 'The one from the very top rolls down, all by itself, and stops. It is the only one that was ever parked.';
const AFTER: Line[] = [
  { who: 'Wren', text: "“It was a kid's bike. It was holding up ALL of them. And nobody even noticed.”" },
  { who: 'Moose', text: '“...Huh. Yeah. I think I know one of those.”' },
  { who: 'Wren', text: '“What? Why is the cat looking at me? WHAT?”' },
  { who: 'Cumin', text: "“It's because you're so smARFt! He looks at me like that too! But for longer!”" },
];

/** From the top of the heap down: how far down each row is, from 0 to 1, and how many bikes are in it. */
const ROWS: [number, number][] = [[0.17, 3], [0.33, 5], [0.48, 7], [0.63, 8], [0.78, 9], [0.92, 10]];
type Bike = { pic: Phaser.GameObjects.Image; to: { x: number; y: number; angle: number }; wait: number };

export class Heap extends RoadOut {
  protected readonly before = BEFORE;
  protected readonly after = AFTER;
  protected readonly cheer = 'Go on, Wren!';
  private bikes: Bike[] = [];
  private mound!: Phaser.GameObjects.Image;
  private wren!: Phaser.GameObjects.Image;
  private car!: Phaser.GameObjects.Image; // with her bike on its side, while she's off it
  private small!: Phaser.GameObjects.Image; // the one that holds up the others
  private last!: Phaser.GameObjects.Image; // the one on top
  private stage!: Stage;
  private base = 0; // where the heap stands

  constructor() {
    super('heap');
  }

  protected voice(l: Line) {
    if (l.who === 'Cumin') play('woof', { vol: 0.5, gap: 0.9 });
  }

  protected paintRoad(g: Ctx, { w, h, horizon, p, night }: Stage) {
    paintBridgeRoad(g, w, h, horizon, p, night);
  }

  protected cast(s: Stage) {
    const { trip, night, p, w, top, horizon, foot, line, k } = s;
    this.stage = s;
    // ---- The heap: high enough to hide the bridge, if there's room ----
    const peak = Math.max(top + 12, horizon - w * 0.27);
    const base = (this.base = horizon + (foot - horizon) * 0.42);
    const tall = base - peak;
    const half = w * 0.47;
    const size = Math.min((w * 0.2) / BIKE.w, (tall * 0.36) / BIKE.h);
    for (let i = 0; i < BIKES; i++) this.draw(`heap-bike${i}`, BIKE.w, BIKE.h, BIKE.w / 2, BIKE.h - 4, size * 1.1, (g) => parked(g, p, 0, 0, 1, i));
    const bike = (color: number, x: number, y: number) => this.add.image(x, y, `heap-bike${color}`).setOrigin(0.5, (BIKE.h - 4) / BIKE.h).setScale(1 / 1.1);

    this.mound = this.add.image(w / 2, base, this.draw('heap-mound', 200, 104, 100, 100, half / 96, (g) => paintMound(g, night))).setOrigin(0.5, 100 / 104).setDepth(0.1).setVisible(!this.sent);
    this.mound.setDisplaySize(half * 1.86, tall * 0.96);
    this.bikes = [];
    const d = dice(trip.seed, 'the heap');
    for (const [row, [down, many]] of ROWS.entries())
      for (let i = 0; i < many; i++) {
        const across = many > 1 ? (i / (many - 1)) * 2 - 1 : 0;
        const wide = half * Math.sin(Math.min(1, down * 1.02) * (Math.PI / 2)) * 0.88;
        const from = { x: w / 2 + across * wide + (d.next() - 0.5) * w * 0.04, y: peak + tall * down + (d.next() - 0.5) * tall * 0.05, angle: (d.next() - 0.5) * 110 };
        // Off to its own side of the road, where they lie in a long low pile
        const side = across + (d.next() - 0.5) * 0.3 < 0 ? -1 : 1;
        const near = 0.08 + d.next() * 0.4;
        const to = { x: (0.5 + side * (BRIDGE.half(near) + 0.055 + near * 0.12 + d.next() * 0.15)) * w, y: this.y(near) + d.next() * 14, angle: side * (20 + d.next() * 75) };
        const pic = bike(d.below(BIKES), from.x, from.y).setAngle(from.angle).setFlipX(d.next() < 0.5).setDepth(0.2 + row * 0.02);
        const much = 0.42 + near * 1.15; // smaller, farther off
        pic.setData('much', much / 1.1);
        if (this.sent) pic.setPosition(to.x, to.y).setAngle(to.angle).setScale(much / 1.1).setDepth(near);
        this.bikes.push({ pic, to, wait: Math.abs(across) * 260 + (1 - down) * 420 + d.next() * 160 });
      }

    // The one on top, which is parked, and the little one at the bottom
    this.last = bike(0, w / 2 + w * 0.02, peak + tall * 0.13).setDepth(0.4);
    this.draw('heap-small', BIKE.w, BIKE.h, BIKE.w / 2, BIKE.h - 4, size * 0.9, (g) => paintSmallBike(g, p));
    this.small = this.add.image(w * 0.56, base + 4 * k, 'heap-small').setOrigin(0.5, (BIKE.h - 4) / BIKE.h).setScale(0.75).setAngle(-8).setDepth(0.42);

    // ---- And all of you ----
    this.draw('leaving', 44, 56, 22, 32, k, (g) => paintHero(g, trip.look));
    this.draw('road-moose', 60, 80, 30, 50, k, (g) => paintMoose(g));
    this.draw('road-sit', 80, 76, 40, 48, k, (g) => paintCumin(g, 'happy', helmetOn(trip)));
    // The car is at the side of the road, with her bike bolted to it
    const much = 0.88;
    for (const up of [true, false]) this.draw(up ? 'wren-up' : 'wren-car', 134, 132, 64, 122, k * much, (g) => paintCar(g, p, CAR_JOBS.length, trip.fitted, undefined, up));
    this.draw('wren-feet', 50, 56, 25, 32, k, (g) => paintWren(g));
    const hero = this.add.image(w * 0.1, line, 'leaving').setOrigin(0.5, 32 / 56).setDepth(2);
    this.add.image(hero.x + 34 * k, line + 4 * k, 'road-moose').setOrigin(0.5, 50 / 80).setDepth(2.1);
    this.add.image(hero.x + 68 * k, line + 18 * k, 'road-sit').setOrigin(0.5, 66 / 76).setDepth(2.2);
    this.car = this.add.image(Math.min(w * 0.83, w - 47 * k), line + 18 * k, 'wren-car').setOrigin(64 / 134, 122 / 132).setDepth(2).setVisible(false);
    this.wren = this.add.image(this.car.x, this.car.y, 'wren-up').setOrigin(64 / 134, 122 / 132).setDepth(2);
    if (this.sent) {
      this.last.setPosition(...this.stop()).setDepth(1.2);
      this.small.setPosition(this.small.x - 4 * k, base + 40 * k).setAngle(0).setScale(0.9).setDepth(1.6);
    } else if (this.said === 0) this.ringing();
  }

  /** Where the one from the top comes to a stop: at the side of the road, as in the street afterwards. */
  private stop = (): [number, number] => [(0.5 + BRIDGE.half(0.2) * 0.95) * this.stage.w, this.y(0.2)];

  /** She can't sit still up there. */
  private ringing() {
    this.time.delayedCall(500, () => play('bikeBell', { vol: 0.4 }));
    this.tweens.add({ targets: this.wren, y: this.wren.y - 5 * this.stage.k, duration: 170, yoyo: true, repeat: 3, delay: 450, ease: 'Quad.easeOut' });
  }

  /** On foot, her feet on (x, y). She's smaller by the heap. */
  private walk(x: number, y: number, scale: number, ms: number, then = () => {}) {
    this.wren.setFlipX(x < this.wren.x);
    const steps = Math.max(1, Math.round(ms / 260));
    this.tweens.add({ targets: this.wren, x, y, scale, duration: ms, ease: 'Sine.inOut', onComplete: then });
    this.tweens.add({ targets: this.wren, angle: { from: -4, to: 4 }, duration: ms / steps / 2, yoyo: true, repeat: steps - 1, onComplete: () => this.wren.setAngle(0) });
  }

  /** She goes along the heap, and tries one after another with a wrench. */
  protected act() {
    const { w, k } = this.stage;
    this.top.say(LOOKING.text, { who: LOOKING.who });
    this.car.setVisible(true);
    this.tweens.killTweensOf(this.wren); // still ringing, if you tapped through fast
    this.wren.setPosition(this.car.x, this.car.y).setTexture('wren-feet').setOrigin(0.5, 51 / 56).setDepth(1.5);
    const y = this.base + 12 * k;
    const at = [0.8, 0.24, 0.4];
    const tap = (n: number) => {
      if (n === at.length) return this.walk(this.small.x + 13 * k, y, 0.8, 520, () => this.found());
      this.walk(at[n] * w, y, 0.8, n === 1 ? 850 : 560, () => {
        play('clank', { vol: 0.5 });
        this.shout(this.wren.x, y - 48 * k, ['nope', 'nope', 'nice!'][n], 54);
        this.time.delayedCall(430, () => tap(n + 1));
      });
    };
    tap(0);
  }

  private found() {
    const { k } = this.stage;
    this.wren.setFlipX(true);
    play('bikeBell', { vol: 0.35 });
    this.shout(this.small.x, this.base - 40 * k, '!', 100);
    this.tweens.add({ targets: this.small, angle: { from: -14, to: 2 }, duration: 110, yoyo: true, repeat: 3 });
    this.time.delayedCall(1500, () => {
      this.top.say(PULLING.text, { who: PULLING.who });
      this.time.delayedCall(1900, () => this.pull());
    });
  }

  /** Out it comes, and for a moment that's all. */
  private pull() {
    const { k } = this.stage;
    const [y, feet] = [this.base + 40 * k, this.wren.y];
    play('creak', { vol: 0.7 });
    this.small.setDepth(1.6);
    this.tweens.add({ targets: this.small, x: this.small.x - 4 * k, y, angle: 0, scale: 0.9, duration: 480, ease: 'Back.easeIn' });
    this.tweens.add({ targets: this.wren, y: feet + y - this.base, scale: 0.9, duration: 480, ease: 'Back.easeIn' });
    this.time.delayedCall(1000, () => {
      this.top.say(NOTHING);
      play('bikeBell', { vol: 0.12 });
    });
    this.time.delayedCall(2900, () => this.slide());
  }

  /** And the whole heap slides apart. */
  private slide() {
    const { w } = this.stage;
    for (const at of [0, 320, 640, 960, 1300]) this.time.delayedCall(at, () => play(at % 640 ? 'topple' : 'clank', { vol: 0.75 - at / 3000 }));
    for (const at of [450, 1500]) this.time.delayedCall(at, () => play('bikeBell', { vol: 0.35 }));
    this.cameras.main.shake(1300, 0.006);
    this.tweens.add({ targets: this.mound, scaleY: this.mound.scaleY * 0.1, scaleX: this.mound.scaleX * 1.15, alpha: 0, duration: 1050, delay: 200, ease: 'Quad.easeIn' });
    for (const { pic, to, wait } of this.bikes) {
      const ms = 620 + Math.abs(to.x - pic.x) * 0.5;
      const spin = to.angle + Math.sign(to.x - w / 2) * 360 * (Math.abs(to.x - pic.x) > w * 0.25 ? 1 : 0);
      this.time.delayedCall(wait + ms * 0.6, () => pic.setDepth(this.near(to.y)));
      this.tweens.add({ targets: pic, x: to.x, angle: spin, scale: pic.getData('much') as number, duration: ms, delay: wait, ease: 'Sine.out' });
      this.tweens.add({ targets: pic, y: to.y, duration: ms, delay: wait, ease: 'Bounce.easeOut' });
    }
    // The top one comes down last, on both its wheels
    const [x, y] = this.stop();
    this.tweens.add({ targets: this.last, y: this.y(0.1), duration: 800, delay: 650, ease: 'Bounce.easeOut' });
    this.time.delayedCall(1900, () => {
      this.top.say(LAST_ONE);
      this.last.setDepth(1.2);
      this.tweens.add({ targets: this.last, x, y, duration: 1500, ease: 'Sine.out' });
      this.tweens.add({ targets: this.last, angle: { from: -3, to: 3 }, duration: 190, yoyo: true, repeat: 3, onComplete: () => this.last.setAngle(0) });
      this.time.delayedCall(1500, () => play('bikeBell', { vol: 0.4 }));
    });
    this.time.delayedCall(4600, () => this.back());
  }

  private near = (y: number) => (y - this.horizon) / (this.scale.height - this.horizon);

  /** She leaves the little one standing in the road, where everybody can see it, and gets back up on her own, on the side of the car. */
  private back() {
    this.wren.setDepth(2.3);
    this.walk(this.car.x, this.car.y, 1, 1000, () => {
      this.car.setVisible(false);
      this.wren.setTexture('wren-up').setOrigin(64 / 134, 122 / 132).setFlipX(false).setDepth(2);
      this.tweens.add({ targets: this.wren, y: this.wren.y - 6 * this.stage.k, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
      this.done();
    });
  }
}
