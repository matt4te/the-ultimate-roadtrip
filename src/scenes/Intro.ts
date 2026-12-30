// How it all went wrong: plays once, between making your hero and finding where to camp. Each shot replays until you tap.
// The trip is already saved, so closing the game only skips it. The shots are in src/intro.ts, and the words in src/talks/intro.ts.
import Phaser from 'phaser';
import { palette } from '../art.ts';
import { SHOTS } from '../intro.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { theTrip } from '../save.ts';
import { music } from '../sound.ts';
import { Swipes } from '../swipe.ts';
import { INTRO } from '../talks/intro.ts';
import { el, setNight, show } from '../ui.ts';

export class Intro extends Phaser.Scene {
  private shot = 0; // kept if the screen changes size
  private left = 0; // how long until this shot starts over, in ms
  private painted: string[] = [];
  private move: ((ms: number) => void) | void = undefined;
  private top!: Readouts;
  private room = { top: 0, foot: 0 };

  constructor() {
    super('intro');
  }

  create() {
    if (!theTrip()) return void this.scene.start('title');
    music(null);
    this.top = readouts(el('div', { class: 'head poster' }, el('div', {}, el('strong', { text: 'Day zero' }))));
    this.top.all.classList.add('ride');
    const dock = el('div', { class: 'dock' }, el('div', { class: 'row' },
      el('button', { class: 'do wait', text: 'Skip', click: () => this.finish() }), el('button', { class: 'do', text: 'Next', click: () => this.next() })));
    show(this.top.all, dock);
    const u = this.scale.width / this.scale.displaySize.width;
    this.room = { top: this.top.space().top * u, foot: dock.getBoundingClientRect().top * u };

    const swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, () => {}, () => this.next());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      swipes.destroy();
      this.clear();
    });
    this.cut();
    this.cameras.main.fadeIn(350, 21, 18, 40);
  }

  update(_: number, ms: number) {
    this.move?.(ms);
    this.left -= ms;
    if (this.left > 0) return;
    this.sweep();
    this.play();
    if (SHOTS[this.shot].fade) this.cameras.main.fadeIn(260, 21, 18, 40);
  }

  private next() {
    if (this.shot >= SHOTS.length - 1) return this.finish();
    this.shot++;
    this.cut();
  }

  /** Takes the last shot away and sets up this one. */
  private cut() {
    this.clear();
    const { night } = SHOTS[this.shot];
    const { text, danger } = INTRO[this.shot];
    setNight(night);
    this.cameras.main.setBackgroundColor(palette(night).road);
    this.top.say(text, { danger });
    this.play();
  }

  /** From its start, with what's already painted if it has played before. */
  private play() {
    const { again = Infinity, play } = SHOTS[this.shot];
    let n = 0;
    this.left = again;
    this.move = play({
      scene: this, look: theTrip()!.look, w: this.scale.width, h: this.scale.height, ...this.room,
      still: matchMedia('(prefers-reduced-motion: reduce)').matches,
      paint: (make) => {
        const key = `intro-${n++}`;
        if (n > this.painted.length) {
          this.textures.addCanvas(key, make());
          this.painted.push(key);
        }
        return key;
      },
    });
  }

  private clear() {
    this.sweep();
    for (const key of this.painted) this.textures.remove(key);
    this.painted = [];
  }

  /** Everything but the textures. */
  private sweep() {
    this.move = undefined;
    this.tweens.killAll();
    this.time.removeAllEvents();
    for (const o of [...this.children.list]) o.destroy();
    const camera = this.cameras?.main; // already gone if the scene is closing
    camera?.resetFX();
    camera?.setZoom(1).setScroll(0, 0);
  }

  private finish() {
    this.shot = 0;
    this.left = Infinity; // closing takes until the next frame
    this.scene.start('camp', { settle: true });
  }
}
