// The road out of Bend, once everything is done: a roundabout nobody can find the way out of, and Wren, who has brought somebody to follow. How such a scene goes is in RoadOut.ts, and who is where on the roundabout in src/rules/roundabout.ts.
import Phaser from 'phaser';
import { paintHero, paintMoose, paintZombie, type Ctx } from '../art.ts';
import { paintToyCar } from '../bench-art.ts';
import { paintCumin } from '../cumin-art.ts';
import { helmetOn } from '../rules/bike.ts';
import { allGone, atSign, GONE, goingRound, goOn, hasRoom, letGo, OUT, type Round as Ring } from '../rules/roundabout.ts';
import { play } from '../sound.ts';
import { paintExit, paintLastRound, paintSteelBall, roundFrom } from '../towns/bend-art.ts';
import { lookOf } from '../towns/index.ts';
import { paintWren } from '../wren-art.ts';
import { RoadOut, type Line, type Stage } from './RoadOut.ts';

// First drafts of these lines: Matt hasn't approved them yet
const BEFORE: Line[] = [
  { who: 'Wren', text: "“Round, and round, and nobody ever signals. I can't watch. I've been watching for an hour.”" },
  { who: 'Moose', text: '“There\'s a sign. It says EXIT. It has an ARROW on it. Nobody freaking reads any more.”' },
  { who: 'Cumin', text: "“It's a PARFADE! I waved at one, and he came back! And then he came back AGAIN! He likes me!”" },
  { who: 'Wren', text: "“They're not bad at it. They just need somebody to go first. ...So I brought somebody.”" },
];
const LOOKING: Line = { who: 'Wren', text: "“I bent the axle. It goes round once, and then it gets bored. Now I need a gap. ...Is ANYBODY letting me in?”" };
const GOING: Line = { who: 'Wren', text: '“GO! Go, go, go! Indicate! ...It doesn\'t have an indicator. GO ANYWAY!”' };
const IN_LINE = 'One after another, they fall in behind it. Nobody pushes.';
const LAST_ONE = 'The last one stops at the sign. He reads it for a long time. Then he looks back, and you nod at each other.';
const AFTER: Line[] = [
  { who: 'Wren', text: '“Months, going round. And not ONE of them ever asked for directions.”' },
  { who: 'Cumin', text: "“They all left TOGETHER! In a LINE! That's the best way to leave! Who's the front of OUR line?”" },
  { who: 'Wren', text: "“That was my favorite one, you know. ...It's not coming back. It only goes forward.”" },
  { who: 'Moose', text: '“Yeah. Well. So do we. ...Get in the freaking car, kid. You can build another one.”' },
];

export class Round extends RoadOut {
  protected readonly before = BEFORE;
  protected readonly after = AFTER;
  protected readonly cheer = 'Show them, Wren!';
  private ring: Ring | null = null; // kept if the screen changes size, until it's over
  private step: 'round' | 'gap' | 'off' | 'over' = 'round';
  private waited = 0;
  private them: Phaser.GameObjects.Image[] = [];
  private wren!: Phaser.GameObjects.Image;
  private toy!: Phaser.GameObjects.Image;
  private ball!: Phaser.GameObjects.Image;
  private stage!: Stage;
  private place!: ReturnType<typeof roundFrom>;

  constructor() {
    super('round');
  }

  protected voice(l: Line) {
    if (l.who === 'Cumin') play('woof', { vol: 0.5, gap: 0.9 });
  }

  protected paintRoad(g: Ctx, { w, h, horizon, foot, p, night }: Stage) {
    paintLastRound(g, w, h, horizon, foot, p, night);
  }

  protected cast(s: Stage) {
    const { trip, night, p, w, line, k, horizon, foot } = s;
    this.stage = s;
    const at = (this.place = roundFrom(w, horizon, foot));
    this.step = this.sent ? 'over' : 'round';
    this.waited = 0;
    // ---- What stands there ----
    for (const up of [false, true]) this.draw(up ? 'round-ball-up' : 'round-ball', 76, 72, 38, 66, k * 0.9, (g) => paintSteelBall(g, night, up));
    this.ball = this.add.image(at.x, at.y + at.ry * 0.2, 'round-ball').setOrigin(0.5, 66 / 72).setDepth(this.near(at.y));
    const sign = { x: at.x + at.rx * 1.53, y: at.y + at.ry * 0.95 };
    this.add.image(sign.x, sign.y, this.draw('round-exit', 72, 78, 36, 73, k * 0.68, (g) => paintExit(g, p, night))).setOrigin(0.5, 73 / 78).setDepth(this.near(sign.y));

    // ---- And who goes round ----
    this.them = [];
    // One of them was on his way to work
    for (const tie of [false, true]) for (const back of [false, true]) this.draw(`round-${tie}-${back}`, 52, 54, 24, 30, k * 1.05, (g) => paintZombie(g, p, back, false, tie));
    for (const way of ['side', 'front', 'back'] as const) this.draw(`toy-${way}`, 84, 64, 46, 38, k, (g) => paintToyCar(g, way === 'side' ? undefined : way));
    if (this.sent) this.ring = null;
    else {
      const ring = (this.ring ??= goingRound(lookOf(trip).road.rounds!.many));
      this.them = ring.them.map(() => this.add.image(0, 0, 'round-false-false').setOrigin(24 / 52, 49 / 54));
      this.show();
    }

    // ---- And all of you ----
    this.draw('leaving', 44, 56, 22, 32, k, (g) => paintHero(g, trip.look));
    this.draw('road-moose', 60, 80, 30, 50, k, (g) => paintMoose(g));
    this.draw('road-sit', 80, 76, 40, 48, k, (g) => paintCumin(g, 'happy', helmetOn(trip)));
    this.draw('wren-feet', 50, 56, 25, 32, k, (g) => paintWren(g));
    const hero = this.add.image(w * 0.1, line, 'leaving').setOrigin(0.5, 32 / 56).setDepth(2);
    this.add.image(hero.x + 34 * k, line + 4 * k, 'road-moose').setOrigin(0.5, 50 / 80).setDepth(2.1);
    this.add.image(hero.x + 70 * k, line + 18 * k, 'road-sit').setOrigin(0.5, 66 / 76).setDepth(2.2);
    this.wren = this.add.image(w * 0.76, line + 19 * k, 'wren-feet').setOrigin(0.5, 51 / 56).setDepth(2);
    this.toy = this.add.image(this.wren.x + 30 * k, line + 19 * k, 'toy-side').setOrigin(46 / 84, 61 / 64).setScale(0.55).setDepth(2.05).setVisible(!this.sent);
  }

  private near = (y: number) => (y - this.horizon) / (this.scale.height - this.horizon);
  /** How big somebody that far down the screen is: as big as you, down where you are. */
  private sizeAt = (y: number) => 0.34 + 0.66 * ((y - this.horizon) / (this.stage.line - this.horizon));

  /** Everybody where they are, from the back or the front, and facing the way they go. */
  private show() {
    const ring = this.ring!;
    const t = this.time.now;
    for (const [i, z] of ring.them.entries()) {
      const pic = this.them[z.who];
      const [x, y] = this.place.at(z.s);
      const [nx, ny] = this.place.at(z.s + 0.05);
      const reading = i === 0 && atSign(ring);
      const back = !reading && (z.s > OUT || ny - y < -Math.abs(nx - x) * 0.25);
      const nod = reading && ring.look < 1.3 && ring.look > 0.4 ? Math.abs(Math.sin(ring.look * 7)) * 9 : 0;
      pic.setTexture(`round-${z.who === 0}-${back}`).setFlipX(nx < x - 0.01 || (reading && ring.look < 1.6)).setPosition(x, y).setDepth(this.near(y)).setAngle(nod || (reading ? 0 : Math.sin(t / (z.follows ? 80 : 190) + z.who * 2) * 5)).setScale(this.sizeAt(y)).setVisible(z.s < GONE);
    }
    if (ring.car === null) return;
    const [x, y] = this.place.at(ring.car, 1.1);
    const [nx, ny] = this.place.at(ring.car + 0.05, 1.1);
    const steep = Math.abs(ny - y) > Math.abs(nx - x) * 0.9;
    this.toy.setTexture(steep ? (ny < y ? 'toy-back' : 'toy-front') : 'toy-side').setFlipX(!steep && nx < x).setPosition(x, y + Math.sin(t / 40)).setDepth(this.near(y) + 0.001).setScale(this.sizeAt(y) * 0.62).setVisible(ring.car < GONE);
  }

  override update(_: number, ms: number) {
    const ring = this.ring;
    if (!ring) return;
    const secs = Math.min(ms, 100) / 1000;
    // Whoever asked their phone for less motion sees them stand still until it starts
    if (this.step !== 'round' || !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const [following, reading] = [ring.them.filter((z) => z.follows).length, atSign(ring)];
      goOn(ring, secs);
      const now = ring.them.filter((z) => z.follows).length;
      if (now > following) {
        play('groan', { vol: 0.4, gap: 0.7 });
        const z = this.them[ring.them[now - 1].who];
        this.shout(z.x, z.y - z.displayHeight * 0.8, '!', 46);
        if (now === ring.them.length) this.top.say(IN_LINE);
      }
      if (!reading && atSign(ring)) this.top.say(LAST_ONE);
    }
    if (this.step === 'gap' && (this.waited += secs) > 1.9 && hasRoom(ring)) this.off();
    if (this.step === 'off' && ring.car! < GONE) play('toyCar', { vol: 0.5 * this.sizeAt(this.toy.y), gap: 0.42 });
    this.show();
    if (this.step === 'off' && allGone(ring)) this.empty();
  }

  /** On foot, her feet on (x, y), with the car under her arm or without it. */
  private walk(x: number, y: number, ms: number, then: () => void, carrying = false) {
    this.wren.setFlipX(x < this.wren.x);
    const steps = Math.max(1, Math.round(ms / 260));
    const { k } = this.stage;
    this.tweens.add({ targets: this.wren, x, y, scale: this.sizeAt(y - 19 * k), duration: ms, ease: 'Sine.inOut', onComplete: then, onUpdate: () => {
      this.wren.setDepth(Math.max(this.near(this.wren.y), 0.01));
      if (carrying) this.toy.setPosition(this.wren.x - 11 * k * this.wren.scale, this.wren.y - 11 * k * this.wren.scale).setScale(0.5 * this.wren.scale).setDepth(this.wren.depth + 0.001);
    } });
    this.tweens.add({ targets: this.wren, angle: { from: -4, to: 4 }, duration: ms / steps / 2, yoyo: true, repeat: steps - 1, onComplete: () => this.wren.setAngle(0) });
  }

  /** Down to the edge with it, and then she waits for somebody to let her in. */
  protected act() {
    const { x, y, rx, ry } = this.place;
    this.top.say(LOOKING.text, { who: LOOKING.who });
    this.walk(x + rx * 0.5, y + ry * 1.78, 1000, () => (this.step = 'gap'), true);
  }

  private off() {
    this.step = 'off';
    letGo(this.ring!);
    this.top.say(GOING.text, { who: GOING.who });
    play('spin', { vol: 0.5 });
    this.tweens.add({ targets: this.wren, y: this.wren.y - 9 * this.stage.k, duration: 150, yoyo: true, repeat: 5, ease: 'Quad.easeOut' });
  }

  /** Nobody left. The ball has nothing to watch any more, and she comes back. */
  private empty() {
    const { w, line, k } = this.stage;
    this.step = 'over';
    this.ring = null;
    for (const [i, up] of [true, false, true, false].entries()) this.time.delayedCall(200 + i * 260, () => this.ball.setTexture(up ? 'round-ball-up' : 'round-ball'));
    this.time.delayedCall(900, () => this.walk(w * 0.76, line + 19 * k, 900, () => {
      this.wren.setFlipX(false).setDepth(2);
      this.done();
    }));
  }
}
