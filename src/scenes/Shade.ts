// The road out of Burns, once everything is done: a crowd asleep in the only shade for miles, which is on the road. For once you do nothing, until the sun moves. How such a scene goes is in RoadOut.ts, who lies where in src/rules/billboard.ts, and the words in src/talks/billboard.ts.
// Each tap of “Do nothing” lets some of the day go by. At night it's the other way around: they're cold, and get up once the sun does.
import Phaser from 'phaser';
import { dot, grain, paintZombie, sheet, type Ctx } from '../art.ts';
import { bed, BOARD, DAWN, heap, HOURS, inShade, SLEEPERS, sunny, type Spot } from '../rules/billboard.ts';
import { helmetOn } from '../rules/bike.ts';
import { isNight } from '../rules/camp.ts';
import { towed } from '../rules/still.ts';
import { theTrip } from '../save.ts';
import { ambience, play } from '../sound.ts';
import { paintTowed } from '../still-art.ts';
import { paintSuv } from '../suv-art.ts';
import { DAY, NIGHT, type Wait } from '../talks/billboard.ts';
import { FAN, paintBlades, paintCool, paintFan, paintFlatRoad } from '../towns/burns-road-art.ts';
import { paintIceCream, paintLying } from '../towns/burns-street-art.ts';
import { RoadOut, type Line, type Stage } from './RoadOut.ts';

const STAYS = SLEEPERS - 1; // the one who sleeps through it
const TOW = 126; // how far the picture of the car reaches behind its middle
const MOON = [0.3, 0.52, 0.72]; // across the sky

export class Shade extends RoadOut {
  private get words(): Wait {
    return isNight(theTrip()!.half) ? NIGHT : DAY;
  }
  protected get before() {
    return this.words.before;
  }
  protected get after() {
    return this.words.after;
  }
  protected get cheer() {
    return this.words.cheer;
  }
  private stage!: Stage;
  private step = 0; // of HOURS: how often you've done nothing
  private hour = 0; // where the shade is, on its way to the next
  private shade!: Phaser.GameObjects.Graphics;
  private orb!: Phaser.GameObjects.Image; // the sun, or the moon
  private dawn: Phaser.GameObjects.Image | null = null;
  private them: Phaser.GameObjects.Image[] = [];
  private doze!: Phaser.GameObjects.Image;
  private blades!: Phaser.GameObjects.Image;

  constructor() {
    super('shade');
  }

  protected paintRoad(g: Ctx, { w, h, horizon, foot, night }: Stage) {
    paintFlatRoad(g, w, h, horizon, foot, night);
  }

  protected cast(s: Stage) {
    const { trip, night, p, w, h, horizon, foot, k } = s;
    this.stage = s;
    this.step = this.sent ? 3 : this.stepAt(this.said);
    this.hour = HOURS[this.step];
    ambience(this, ['fan']);

    // ---- The sky, and the billboard with its shade ----
    this.dawn = null;
    if (night) {
      this.dawn = this.add.image(0, 0, this.paint('shade-dawn', sheet(w, h, 1, (g) => {
        paintFlatRoad(g, w, h, horizon, foot, true, true);
        grain(g, w, h);
      }))).setOrigin(0).setDepth(0.01).setAlpha(this.sent ? 1 : 0);
    }
    const r = w * (night ? 0.045 : 0.062);
    this.orb = this.add.image(0, 0, this.draw('shade-orb', r * 4, r * 4, r * 2, r * 2, 1, (g) => {
      dot(g, p.halo, 0, 0, r * 1.9);
      dot(g, p.halo, 0, 0, r * 1.45);
      dot(g, p.orb, 0, 0, r);
    })).setDepth(0.005);
    this.shade = this.add.graphics().setDepth(0.05);
    const wide = (BOARD.to - BOARD.from) * w;
    const size = wide / 120;
    this.add.image(((BOARD.from + BOARD.to) / 2) * w, this.at({ x: 0, d: BOARD.d }).y, this.draw('shade-board', 124, 66, 62, 74, size, (g) => paintIceCream(g, p, night))).setOrigin(0.5, 64 / 66).setDepth(0.06);

    // ---- Who sleeps there ----
    const big = k * 1.05;
    this.draw('shade-lying', 56, 40, 32, 20, big, (g) => paintLying(g, p));
    this.draw('shade-up', 52, 54, 26, 32, big, (g) => paintZombie(g, p, false, true));
    this.them = Array.from({ length: SLEEPERS }, (_, i) => {
      const pic = this.add.image(0, 0, 'shade-lying');
      this.lay(pic, i, this.home(i));
      if (night && this.sent) this.stand(pic, sunny(i));
      return pic;
    });

    // ---- And all of you, in the car ----
    const much = Math.min((w * 0.5) / 104, ((foot - horizon) * 0.34) / 62);
    const helmet = helmetOn(trip);
    const tow = towed(trip);
    for (const doze of [false, true]) this.draw(doze ? 'shade-doze' : 'shade-car', TOW + 74, 120, TOW, 114, much, (g) => {
      if (tow) paintTowed(g, p, tow);
      paintSuv(g, p, trip.fitted, () => {
        paintCool(g, trip.look, helmet, doze);
        g.translate(FAN.x, FAN.y);
        paintFan(g, FAN.r);
        g.translate(-FAN.x, -FAN.y);
      }, false, false);
    });
    const origin = [TOW / (TOW + 74), 114 / 120] as const;
    const awake = this.add.image(0, 0, 'shade-car').setOrigin(...origin);
    this.doze = this.add.image(0, 0, 'shade-doze').setOrigin(...origin).setVisible(this.step > 0 && !this.sent);
    this.blades = this.add.image(FAN.x * much, FAN.y * much, this.draw('shade-fan', 10, 10, 5, 5, much * 2, (g) => paintBlades(g, FAN.r))).setScale(0.5);
    // The wind of it, through all three windows
    const wind = this.add.graphics();
    this.add.container(w * 0.985 - 56 * much, foot + 4 * k, [awake, this.doze, this.blades, wind]).setDepth(2);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const blow = (t: number) => {
      wind.clear();
      for (const [n, y] of [-54, -50.5, -46].entries()) {
        const along = (t + n * 0.37) % 1;
        const x = 15 - along * 58;
        wind.lineStyle(1.1 * much, 0xfffaf0, 0.75 * Math.sin(along * Math.PI));
        wind.beginPath();
        for (let i = 0; i <= 8; i++) wind[i ? 'lineTo' : 'moveTo']((x - i * 1.3) * much, (y + Math.sin(i * 0.9 + n) * 0.9) * much);
        wind.strokePath();
      }
    };
    blow(0.45);
    if (!still) {
      this.tweens.add({ targets: this.blades, angle: 360, duration: 420, repeat: -1 });
      this.tweens.addCounter({ from: 0, to: 1, duration: 1900, repeat: -1, onUpdate: (c) => blow(c.getValue() ?? 0) });
      for (const [i, z] of this.them.entries()) this.breathe(z, i);
    }
    this.sky(night && this.sent ? 1 : this.hour);
  }

  private at({ x, d }: Spot) {
    return { x: x * this.stage.w, y: this.horizon + (this.stage.foot - this.horizon) * d };
  }
  private sizeAt = (d: number) => (0.5 + 0.8 * d) / 1.05;
  /** How often you've done nothing by then. */
  private stepAt(said: number) {
    return Math.max(0, said - (this.before.length - 3));
  }
  /** Where someone lies now. */
  private home(i: number) {
    return this.stage.night ? heap(i) : bed(i, HOURS[this.step]);
  }
  private lay(pic: Phaser.GameObjects.Image, i: number, spot: Spot) {
    pic.setTexture('shade-lying').setOrigin(32 / 56, 26 / 40).setPosition(this.at(spot).x, this.at(spot).y).setFlipX(i % 3 === 1).setAngle(((i * 47) % 17) - 8).setScale(this.sizeAt(spot.d)).setDepth(0.1 + spot.d);
  }
  private stand(pic: Phaser.GameObjects.Image, spot: Spot) {
    pic.setTexture('shade-up').setOrigin(0.5, 51 / 54).setPosition(this.at(spot).x, this.at(spot).y).setFlipX(false).setAngle(0).setScale(this.sizeAt(spot.d)).setDepth(0.1 + spot.d);
  }
  private breathe(z: Phaser.GameObjects.Image, i: number) {
    this.tweens.add({ targets: z, scaleY: z.scaleY * 1.06, duration: 1200 + ((i * 370) % 900), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  /** The sun, or the moon, and the shade it makes. The sun goes one way, and the shade the other. */
  private sky(hour: number) {
    const { w, top, night } = this.stage;
    this.hour = hour;
    const high = this.horizon - top;
    if (night) {
      const dawn = this.dawn!.alpha;
      const i = Math.min(hour / HOURS[1], 2);
      const [a, b] = [MOON[Math.floor(i)], MOON[Math.min(2, Math.ceil(i))]];
      this.orb.setPosition((a + (b - a) * (i % 1)) * w, top + high * 0.2).setAlpha(1 - dawn);
      this.shadow(DAWN, 0.4 * dawn);
      return;
    }
    this.orb.setPosition((0.12 + 0.76 * hour) * w, top + high * (0.42 - 0.24 * Math.sin(Math.PI * (0.2 + hour * 0.6))));
    this.shadow(hour, 0.42);
  }
  private shadow(hour: number, dark: number) {
    this.shade.clear().fillStyle(0x3c2337, dark);
    const corners = [[0.03, 0], [0.97, 0], [1, 1], [0, 1]].map(([u, v]) => this.at(inShade(hour, u, v)));
    this.shade.fillPoints(corners.map(({ x, y }) => new Phaser.Math.Vector2(x, y)), true);
  }

  protected voice(l: Line) {
    if (l.who === 'Cumin') play('woof', { vol: 0.5, gap: 0.9 });
    if (this.sent) return;
    const step = this.stepAt(this.said);
    if (step > this.step) this.wait(step);
  }

  /** You do nothing, and some of the day goes by. They move over in their sleep. Nobody has to wait for it: the next tap goes on from wherever this is. */
  private wait(step: number) {
    const { night } = this.stage;
    this.step = step;
    this.doze.setVisible(true);
    this.tweens.addCounter({ from: this.hour, to: HOURS[step], duration: 900, ease: 'Sine.inOut', onUpdate: (c) => this.step === step && this.sky(c.getValue()!) });
    play('rustle', { vol: 0.25, at: 0.3 });
    for (const [i, z] of this.them.entries()) {
      this.tweens.killTweensOf(z);
      const spot = this.home(i);
      const { x, y } = this.at(spot);
      z.setScale(this.sizeAt(spot.d)).setAngle(((i * 47) % 17) - 8);
      // By day a little hop to the left, and at night all the way over
      const delay = 200 + ((i * 137) % 420);
      if (night) this.tweens.add({ targets: z, scaleY: -z.scaleY * 0.2, duration: 160, delay, yoyo: true, onYoyo: () => z.toggleFlipX() });
      this.tweens.add({ targets: z, x, y: { value: y, ease: 'Sine.inOut' }, duration: 480, delay, onComplete: () => this.breathe(z, i) });
      if (!night) this.tweens.add({ targets: z, angle: z.angle + 7, duration: 80, delay, yoyo: true, repeat: 2 });
    }
  }

  /** And then it's enough: off the road they go. */
  protected act() {
    const { night } = this.stage;
    this.step = 3;
    this.tweens.killTweensOf(this.them);
    this.top.say(this.words.GOING);
    const from = this.hour;
    if (night) this.tweens.add({ targets: this.dawn, alpha: 1, duration: 1500, ease: 'Sine.inOut', onUpdate: () => this.sky(from) });
    else this.tweens.addCounter({ from, to: 1, duration: 1300, ease: 'Sine.inOut', onUpdate: (c) => this.sky(c.getValue()!) });
    for (const i of this.them.keys()) if (i !== STAYS) this.time.delayedCall(700 + ((i * 5) % 11) * 110, () => this.walk(i));
    this.time.delayedCall(3300, () => this.lastOne());
  }

  /** Up, eyes shut, and over to where it's comfortable. */
  private walk(i: number, then = () => {}) {
    const z = this.them[i];
    const { night } = this.stage;
    const to = night ? sunny(i) : bed(i, 1);
    const { x, y } = this.at(to);
    const back = z.y;
    this.stand(z, { x: z.x / this.stage.w, d: (z.y - this.horizon) / (this.stage.foot - this.horizon) });
    z.setFlipX(x < z.x);
    if (i % 4 === 0) play('groan', { vol: 0.25, gap: 0.5 });
    const ms = 700 + (Math.hypot(x - z.x, y - back) / this.stage.w) * 2600;
    const steps = Math.max(1, Math.round(ms / 320));
    this.tweens.add({ targets: z, angle: { from: -6, to: 6 }, duration: ms / steps / 2, yoyo: true, repeat: steps - 1 });
    this.tweens.add({ targets: z, x, y, scale: this.sizeAt(to.d), duration: ms, ease: 'Sine.inOut', onUpdate: () => z.setDepth(0.1 + (z.y - this.horizon) / (this.stage.foot - this.horizon)), onComplete: () => {
      this.tweens.killTweensOf(z);
      if (night) this.stand(z, to);
      else this.lay(z, i, to);
      this.breathe(z, i);
      then();
    } });
  }

  /** One of them hasn't noticed. */
  private lastOne() {
    const z = this.them[STAYS];
    this.top.say(this.words.LAST);
    this.tweens.add({ targets: z, angle: z.angle + 9, duration: 260, yoyo: true, repeat: 2, ease: 'Sine.inOut' }); // feeling for it
    // The ones next to his place move over
    for (const i of [STAYS - 1, STAYS - 4]) this.tweens.add({ targets: this.them[i], x: this.them[i].x - 0.02 * this.stage.w, duration: 300, delay: 900 + i * 20, ease: 'Sine.inOut' });
    this.time.delayedCall(1900, () => this.walk(STAYS, () => this.time.delayedCall(250, () => {
      this.doze.setVisible(false);
      this.done();
    })));
  }
}
