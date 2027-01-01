// Someone clears the road out of a town, once everything is done: Cumin in Astoria (Clear.ts), Wren in Portland (Heap.ts) and in Bend (Round.ts), and in Burns nobody, since the shade moves by itself (Shade.ts). This is what those scenes share.
// You tap through what's said, set them off, and end up at the map. `trip.opened` is only set at the end, so closing the game halfway means seeing it again.
import Phaser from 'phaser';
import { grain, sheet, type Ctx, type Palette } from '../art.ts';
import { itemCard } from '../item-card.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { isNight } from '../rules/camp.ts';
import type { Trip } from '../rules/trip.ts';
import { change, theTrip } from '../save.ts';
import { ambience, music } from '../sound.ts';
import { Swipes } from '../swipe.ts';
import { lookOf } from '../towns/index.ts';
import { el, panelOpen, setNight, show } from '../ui.ts';

/** Without `who`, nobody says it: it's what happens. `go`: what the button says under it, instead of “Next”. */
export type Line = { who?: 'Moose' | 'Cumin' | 'Wren'; text: string; go?: string };
/** `horizon`: where the road starts. `line`: where whoever is with you stands, `k` times as big as they're painted. `foot`: where the buttons are. */
export type Stage = { trip: Trip; night: boolean; p: Palette; w: number; h: number; top: number; horizon: number; foot: number; line: number; k: number };

export abstract class RoadOut extends Phaser.Scene {
  protected said = 0; // which line you're on, of those before and then after. Kept if the screen changes size, like the next one
  protected sent = false; // they've been sent off
  protected busy = false; // it's happening: taps wait
  protected top!: Readouts;
  protected go!: HTMLButtonElement;
  protected horizon = 0;

  protected abstract readonly before: readonly Line[];
  protected abstract readonly after: readonly Line[];
  /** The button that sets them off. */
  protected abstract readonly cheer: string;
  protected abstract paintRoad(g: Ctx, s: Stage): void;
  /** Everything and everyone on it. With `sent`, as it is afterwards. */
  protected abstract cast(s: Stage): void;
  /** They do it. It calls done() at the end. */
  protected abstract act(): void;
  /** As a line is said. */
  protected voice(_: Line) {}

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const p = lookOf(trip).palette(night);
    setNight(night);
    ambience(this, []);
    music('ride', night);
    this.busy = false;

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
    const k = Math.min((foot - this.horizon) / 190, w / 215);
    const stage: Stage = { trip, night, p, w, h, top, horizon: this.horizon, foot, line: foot - 22 * k, k };
    this.add.image(0, 0, this.paint('road-out', sheet(w, h, 1, (g) => {
      this.paintRoad(g, stage);
      grain(g, w, h);
    }))).setOrigin(0);
    this.cast(stage);

    const swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, () => {}, () => this.next());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => swipes.destroy());
    this.cameras.main.fadeIn(350, 21, 18, 40);
    if (this.sent) this.said = Math.max(this.said, this.before.length);
    this.tell();
  }

  protected paint(key: string, c: HTMLCanvasElement) {
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, c);
    return key;
  }
  /** A texture `cw` by `ch`, `k` times as big, painted around (x, y) in it. */
  protected draw(key: string, cw: number, ch: number, x: number, y: number, k: number, art: (g: Ctx) => void) {
    return this.paint(key, sheet(cw, ch, k, (g) => {
      g.translate(x, y);
      art(g);
    }));
  }

  /** How far down the screen something this near is. */
  protected y(d: number) {
    return this.horizon + (this.scale.height - this.horizon) * d;
  }

  private tell() {
    const l = [...this.before, ...this.after][this.said];
    this.top.say(l.text, { who: l.who });
    this.voice(l);
    this.go.disabled = false;
    this.go.textContent = this.said === this.before.length - 1 ? this.cheer : this.said === this.before.length + this.after.length - 1 ? 'To the map'  : (l.go ?? 'Next');
  }

  private next() {
    if (this.busy || panelOpen()) return;
    if (this.said === this.before.length - 1 && !this.sent) {
      this.sent = this.busy = true;
      this.go.disabled = true;
      this.go.textContent = '...';
      return this.act();
    }
    if (this.said >= this.before.length + this.after.length - 1) return this.finish();
    this.said++;
    this.tell();
  }

  /** The road is clear: on to what's said afterwards. */
  protected done() {
    this.busy = false;
    this.said = this.before.length;
    this.tell();
  }

  protected shout(x: number, y: number, text: string, size: number) {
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
