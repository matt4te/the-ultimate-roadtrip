// The camp outside Forks: a first place to walk around, to try the controls, the look, and day and night.
import Phaser from 'phaser';
import { grain, paintHero, paintMoose, paintMooseInBasket, paintThing, palette, sheet } from '../art.ts';
import { tripHead } from '../hud.ts';
import { BIKE } from '../mechanic.ts';
import { BY_DAY, BY_NIGHT, IN_BASKET } from '../moose.ts';
import { isNight, isUsable, makeCamp, step, type Camp as Place, type Dir, type Spot, type Thing, type Usable } from '../rules/camp.ts';
import { inBasket, seat, WON_OVER } from '../rules/moose.ts';
import { mechanicIn, nextRepair, partsToGo } from '../rules/bike.ts';
import { sleep, SLEEP_FOOD } from '../rules/trip.ts';
import { change, saveTrip, savingFails, theTrip } from '../save.ts';
import { Swipes } from '../swipe.ts';
import { button, el, panel, panelOpen, setNight, show } from '../ui.ts';

const STEP_MS = 130;
const HOLD_MS = 90; // the pause between steps while a swipe is held

export class Camp extends Phaser.Scene {
  private place!: Place;
  private at!: Spot;
  private hero!: Phaser.GameObjects.Image;
  private dark: Phaser.GameObjects.Image | null = null;
  private swipes!: Swipes;
  private busy = false;
  private next: Dir | null = null; // a swipe made during a step waits for it
  private tile = 0;
  private corner = { x: 0, y: 0 };
  private words!: HTMLElement;
  private moose: Spot | null = null; // where he is, if he's here: on a tile of his own, or in the bike's basket
  private napping = false; // in the basket
  private said = 0; // how many things he has said

  constructor() {
    super('camp');
  }

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const p = palette(night);
    this.place = makeCamp(trip.seed);
    this.at = trip.at;
    this.busy = false;
    this.next = null;
    setNight(night);

    // ---- The page parts first: the board fits between them ----
    const head = tripHead(this, 'Camp near Forks');
    this.words = el('p');
    this.words.setAttribute('aria-live', 'polite');
    const card = el('div', { class: 'card' }, this.words);
    show(head, card);
    this.say(savingFails() ? "This browser isn't letting the game save. A private window can cause that." : 'Swipe to take a step, and hold to keep walking. Walk into things to use them. Or just tap the tent, or the sign to go to town.');

    const w = this.scale.width;
    const perPx = w / this.scale.displaySize.width;
    const top = (head.getBoundingClientRect().bottom + 10) * perPx;
    const bottom = (card.getBoundingClientRect().top - 10) * perPx;
    const { w: cols, h: rows } = this.place;
    this.tile = Math.floor(Math.min((w - 32) / cols, (bottom - top) / rows));
    const t = this.tile;
    this.corner = { x: Math.round((w - t * cols) / 2), y: Math.round(top + (bottom - top - t * rows) / 2) };

    // ---- The board ----
    this.cameras.main.setBackgroundColor(p.edge);
    const k = t / 50;
    const make = (key: string, cw: number, ch: number, paint: (g: CanvasRenderingContext2D) => void) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, sheet(cw, ch, k, paint));
    };
    make('floor', cols * 50, rows * 50, (g) => {
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          g.fillStyle = (x + y) % 2 ? p.floor : p.floor2;
          g.fillRect(x * 50, y * 50, 50, 50);
        }
      grain(g, cols * 50, rows * 50, 1.4);
    });
    this.add.image(this.corner.x, this.corner.y, 'floor').setOrigin(0);
    for (const thing of new Set(this.place.cells.filter((c): c is Thing => !!c)))
      make(thing, 60, 70, (g) => {
        g.translate(30, 40);
        paintThing(g, thing, p, night, trip.bike);
      });
    this.place.cells.forEach((thing, i) => {
      if (!thing) return;
      const s = { x: i % cols, y: Math.floor(i / cols) };
      const { x, y } = this.middle(s);
      this.add.image(x, y, thing).setOrigin(0.5, 40 / 70).setDepth(s.y);
    });
    make('hero', 44, 56, (g) => {
      g.translate(22, 32);
      paintHero(g, trip.look);
    });
    this.moose = null;
    this.napping = false;
    if (trip.moose >= WON_OVER) {
      this.napping = inBasket(trip);
      const b = this.place.cells.indexOf('bike');
      this.moose = this.napping ? { x: b % cols, y: Math.floor(b / cols) } : seat(this.place, this.at);
      if (this.moose) {
        make('moose', 60, 80, (g) => {
          g.translate(30, 50);
          if (this.napping) paintMooseInBasket(g, p);
          else paintMoose(g);
        });
        const c = this.middle(this.moose);
        this.add.image(c.x, c.y, 'moose').setOrigin(0.5, 50 / 80).setDepth(this.moose.y + 0.1);
      }
    }
    const m = this.middle(this.at);
    this.hero = this.add.image(m.x, m.y, 'hero').setOrigin(0.5, 32 / 56).setDepth(this.at.y + 0.5);

    this.dark = null;
    if (night) {
      if (!this.textures.exists('dark'))
        this.textures.addCanvas('dark', sheet(1024, 1024, 1, (g) => {
          const c = g.createRadialGradient(512, 512, 30, 512, 512, 512);
          c.addColorStop(0, 'rgba(255,190,100,.18)');
          c.addColorStop(0.16, 'rgba(120,80,90,.12)');
          c.addColorStop(0.36, 'rgba(24,18,52,.72)');
          c.addColorStop(1, 'rgba(24,18,52,.8)');
          g.fillStyle = c;
          g.fillRect(0, 0, 1024, 1024);
        }));
      this.dark = this.add.image(m.x, m.y, 'dark').setDisplaySize(t * 26, t * 26).setDepth(100);
      // Lights that show from afar
      this.place.cells.forEach((thing, i) => {
        if (thing !== 'tent' && thing !== 'radio') return;
        const s = this.middle({ x: i % cols, y: Math.floor(i / cols) });
        const glow = this.add.circle(s.x + t * 0.14, s.y, t * 0.42, 0xffcf73, 0.2).setDepth(101);
        this.tweens.add({ targets: glow, alpha: 0.5, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      });
    }

    this.swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, (d) => (this.busy ? (this.next = d) : this.move(d)), (x, y) => this.tap(x * perPx, y * perPx));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.swipes.destroy());
  }

  private middle(s: Spot) {
    return { x: this.corner.x + (s.x + 0.5) * this.tile, y: this.corner.y + (s.y + 0.5) * this.tile };
  }

  private move(d: Dir) {
    if (panelOpen()) return;
    const from = this.at;
    const walked = step(this.place, from, d);
    const onMoose = !!this.moose && !this.napping && walked.at.x === this.moose.x && walked.at.y === this.moose.y;
    const at = onMoose ? from : walked.at;
    const { hit } = walked;
    if (d === 'E' || d === 'W') this.hero.setFlipX(d === 'W');
    this.busy = true;
    if (hit || onMoose) {
      this.swipes.release(); // one bump for each swipe
      const m = this.middle(from);
      const reach = this.tile * 0.16;
      const [dx, dy] = { N: [0, -reach], E: [reach, 0], S: [0, reach], W: [-reach, 0] }[d];
      this.tweens.add({ targets: this.hero, x: m.x + dx, y: m.y + dy, duration: 70, yoyo: true, onComplete: () => this.arrive() });
      if (onMoose) this.mooseTalks();
      else if (isUsable(hit)) this.use(hit);
      return;
    }
    this.at = at;
    change({ at });
    const m = this.middle(at);
    this.hero.setDepth(Math.max(from.y, at.y) + 0.5);
    if (this.dark) this.tweens.add({ targets: this.dark, x: m.x, y: m.y, duration: STEP_MS });
    this.tweens.add({ targets: this.hero, scaleY: 1.07, duration: STEP_MS / 2, yoyo: true });
    this.tweens.add({
      targets: this.hero, x: m.x, y: m.y, duration: STEP_MS,
      onComplete: () => {
        this.hero.setDepth(at.y + 0.5);
        this.time.delayedCall(this.next ? 0 : HOLD_MS, () => this.arrive());
      },
    });
  }

  /** The tent, the road sign and Moose also work from anywhere, with a tap on or near them. */
  private tap(x: number, y: number) {
    if (panelOpen() || this.cameras.main.fadeEffect.isRunning) return;
    const { w, cells } = this.place;
    const off = (s: Spot) => Math.max(Math.abs(x - this.middle(s).x), Math.abs(y - this.middle(s).y));
    if (this.moose && off(this.moose) < this.tile * 0.5) return this.mooseTalks();
    for (const thing of ['sign', 'tent'] as const) {
      const i = cells.indexOf(thing);
      if (off({ x: i % w, y: Math.floor(i / w) }) < this.tile * 0.8) return this.use(thing);
    }
    if (this.moose && off(this.moose) < this.tile * 0.8) this.mooseTalks();
  }

  private mooseTalks() {
    const lines = this.napping ? IN_BASKET : isNight(theTrip()!.half) ? BY_NIGHT : BY_DAY;
    this.say(`Moose: ${lines[this.said++ % lines.length]}`);
  }

  private arrive() {
    this.busy = false;
    const d = this.next ?? this.swipes.held;
    this.next = null;
    if (d) this.move(d);
  }

  private say(text: string) {
    this.words.textContent = text;
  }

  // First drafts of these lines: Matt hasn't approved them yet
  private use(thing: Usable) {
    const trip = theTrip()!;
    const night = isNight(trip.half);
    if (thing === 'bike') {
      if (this.napping) return this.mooseTalks();
      const next = nextRepair(trip);
      const { parts } = trip.stash;
      return this.say(BIKE[trip.bike] + (!next ? '' : parts < next.parts ? ` You have ${parts} of the ${partsToGo(trip)} parts it still needs.`
        : mechanicIn(trip.half) ? ' You have parts: see the mechanic in town.' : ' You have parts: see the mechanic by day.'));
    }
    if (thing === 'sign') {
      change({ place: 'town' });
      return void this.scene.start('town');
    }
    if (thing === 'radio')
      return this.say(night
        ? `“${trip.name}? It's Dad. I'm home, in St. Augustine. I'm okay. Just come home. I'll leave the radio on.”`
        : `“kssh... ${trip.name}? ...it's D— ...at the house... kssh...” The signal might be clearer at night.`);
    const rested = sleep(trip);
    if (!rested) return this.say("You're too hungry to sleep. Find some food first. A raid passes the time too, even on an empty stomach.");
    const close = panel('Your tent', el('p', { text: `${night ? 'Sleep until morning?' : 'Rest until dark?'} It takes ${SLEEP_FOOD} food. You have ${trip.stash.food}.` }),
      el('p', { text: trip.rested ? "You're already rested, so this only passes the time." : "You'll be rested: one extra heart on your next raid." }),
      button(night ? 'Sleep until morning' : 'Rest until dark', () => {
        saveTrip(rested);
        close();
        this.busy = true;
        this.cameras.main.fadeOut(350, 21, 18, 40);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart());
      }), button('Not yet', () => close(), 'plain'));
  }
}
