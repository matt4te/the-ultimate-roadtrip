// The camp outside Forks: a first place to walk around, to try the controls, the look, and day and night.
import Phaser from 'phaser';
import { grain, paintHero, paintThing, palette, sheet } from '../art.ts';
import { openBackup } from '../backup.ts';
import { HEROES } from '../heroes.ts';
import { dayNumber, isNight, isUsable, makeCamp, step, type Camp as Place, type Dir, type Spot, type Thing, type Usable } from '../rules/camp.ts';
import { BIKE_PARTS, RAID_FOOD, setOut } from '../rules/trip.ts';
import { change, practising, saveTrip, savingFails, theTrip, whereYouAre } from '../save.ts';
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
    const head = el('div', { class: 'head' },
      el('div', {}, el('strong', { text: 'Camp near Forks' }), el('span', { text: `Day ${dayNumber(trip.half)} · ${night ? 'Night' : 'Daytime'}${practising ? ' · practice' : ''}` }),
        el('span', { text: `Food ${trip.stash.food} · Scrap ${trip.stash.scrap} · Parts ${trip.stash.parts}` })),
      el('button', { class: 'menu', text: 'Menu', click: () => this.menu() }));
    this.words = el('p');
    this.words.setAttribute('aria-live', 'polite');
    const card = el('div', { class: 'card' }, this.words);
    show(head, card);
    this.say(savingFails() ? "This browser isn't letting the game save. A private window can cause that." : 'Swipe to take a step. Keep holding to keep walking. Walk into things to use them. The road sign leads to a raid.');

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
        paintThing(g, thing, p, night);
      });
    this.place.cells.forEach((thing, i) => {
      if (!thing) return;
      const s = { x: i % cols, y: Math.floor(i / cols) };
      const { x, y } = this.middle(s);
      this.add.image(x, y, thing).setOrigin(0.5, 40 / 70).setDepth(s.y);
    });
    make('hero', 44, 56, (g) => {
      g.translate(22, 32);
      paintHero(g, HEROES[trip.look]);
    });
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

    this.swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, (d) => (this.busy ? (this.next = d) : this.move(d)));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.swipes.destroy());
  }

  private middle(s: Spot) {
    return { x: this.corner.x + (s.x + 0.5) * this.tile, y: this.corner.y + (s.y + 0.5) * this.tile };
  }

  private move(d: Dir) {
    if (panelOpen()) return;
    const from = this.at;
    const { at, hit } = step(this.place, from, d);
    if (d === 'E' || d === 'W') this.hero.setFlipX(d === 'W');
    this.busy = true;
    if (hit) {
      this.swipes.release(); // one bump for each swipe
      const m = this.middle(from);
      const reach = this.tile * 0.16;
      const [dx, dy] = { N: [0, -reach], E: [reach, 0], S: [0, reach], W: [-reach, 0] }[d];
      this.tweens.add({ targets: this.hero, x: m.x + dx, y: m.y + dy, duration: 70, yoyo: true, onComplete: () => this.arrive() });
      if (isUsable(hit)) this.use(hit);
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
    if (thing === 'bike') return this.say(trip.stash.parts >= BIKE_PARTS
        ? "Your bike, and enough parts to fix it. Now you need someone who knows bikes."
        : `Your bike. The front wheel is bent like a taco. You have ${trip.stash.parts} of the ${BIKE_PARTS} parts it needs.`);
    if (thing === 'sign') {
      const paid = trip.stash.food >= RAID_FOOD;
      const shut = panel('Gas station, half a mile',
        el('p', { text: night ? "It's dark. They're faster at night and there are more of them, but they can't see far, and there's better loot." : "They're slow by day, but they can spot you from far off." }),
        el('p', { text: paid ? `Going takes ${RAID_FOOD} food and half a day.` : "You have no food, so you'd go hungry: one heart less. It takes half a day." }),
        button('Go', () => {
          saveTrip(setOut(theTrip()!));
          this.scene.start('raid');
        }), button('Not now', () => shut(), 'plain'));
      return;
    }
    if (thing === 'radio')
      return this.say(night
        ? `“${trip.name}? It's Dad. I'm home, in St. Augustine. I'm okay. Just come home. I'll leave the radio on.”`
        : `“kssh... ${trip.name}? ...it's D— ...at the house... kssh...” The signal might be clearer at night.`);
    const close = panel('Your tent', el('p', { text: night ? 'Sleep until morning?' : 'Rest until dark?' }),
      button(night ? 'Sleep until morning' : 'Rest until dark', () => {
        change({ half: trip.half + 1 });
        close();
        this.busy = true;
        this.cameras.main.fadeOut(350, 21, 18, 40);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart());
      }), button('Not yet', () => close(), 'plain'));
  }

  private menu() {
    if (panelOpen()) return;
    const close = panel('Menu', el('p', { text: practising ? "This is a practice link: nothing you do here is saved." : 'Your trip saves itself after every step.' }),
      button('Keep going', () => close()),
      button('Backup code', () => {
        close();
        openBackup(() => this.scene.start(whereYouAre()));
      }, 'gold'),
      button('Title screen', () => this.scene.start('title'), 'plain'));
  }
}
