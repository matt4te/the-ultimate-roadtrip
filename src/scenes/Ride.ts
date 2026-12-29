// The ride to a new town, the first time: a short scene to tap through or skip. You've already arrived, as far as the save knows.
// What's said is `ride` in the town's own file (src/towns/), and what goes by is in src/rides/.
import Phaser from 'phaser';
import { palette } from '../art.ts';
import { WAYS, type Way } from '../rides/index.ts';
import { isNight } from '../rules/camp.ts';
import { TOWNS } from '../rules/journey.ts';
import { theTrip } from '../save.ts';
import { Swipes } from '../swipe.ts';
import { lookOf } from '../towns/index.ts';
import { el, setNight, show } from '../ui.ts';

export class Ride extends Phaser.Scene {
  private said = 0; // which line you're on. It's kept if the screen changes size
  private way: ReturnType<Way> | null = null; // the scenery, and what you're in
  private tell = () => {}; // shows the line you're on
  private last = 0; // the last line there is

  constructor() {
    super('ride');
  }

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const look = lookOf(trip);
    const lines = look.ride ?? [];
    const night = !isNight(trip.half); // it was the other half of the day when you left
    setNight(night);

    // ---- The page parts ----
    const who = el('strong');
    const words = el('p');
    words.setAttribute('aria-live', 'polite');
    const go = el('button', { class: 'do', click: () => this.next() });
    const row = el('div', { class: 'row' }, el('button', { class: 'do wait', text: 'Skip', click: () => this.arrive() }), go);
    const dock = el('div', { class: 'dock ride' }, el('div', { class: 'words' }, who, words), row);
    show(el('div', { class: 'head poster' }, el('div', {}, el('strong', { text: `To ${TOWNS[trip.town].name}` }))), dock);
    let cued = 0;
    this.tell = () => {
      const l = lines[this.said];
      who.textContent = l.who === 'You' ? trip.name : l.who;
      words.textContent = l.text(trip.name);
      go.textContent = this.said < lines.length - 1 ? 'Next' : `Into ${TOWNS[trip.town].name}`;
      for (; cued <= this.said; cued++) if (lines[cued].cue) this.way?.cue(lines[cued].cue!);
    };
    this.last = lines.length - 1;
    this.said = Math.min(this.said, Math.max(0, this.last));

    // ---- What goes by ----
    const { width: w, height: h } = this.scale;
    const u = w / this.scale.displaySize.width;
    const foot = dock.getBoundingClientRect().top * u;
    const road = Math.round(foot - Math.min(330, h * 0.17));
    this.cameras.main.setBackgroundColor(palette(night).road);
    this.way = WAYS[trip.town](this, trip, night, road);

    const swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, () => {}, () => this.next());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => swipes.destroy());
    this.cameras.main.fadeIn(350, 21, 18, 40);
    if (lines.length) this.tell();
    else this.arrive();
  }

  update(_: number, ms: number) {
    this.way?.update(ms);
  }

  private next() {
    if (this.said >= this.last) return this.arrive();
    this.said++;
    this.tell();
  }

  private arrive() {
    this.said = 0;
    this.scene.start('camp', { news: lookOf(theTrip()!).arrive, settle: true });
  }
}
