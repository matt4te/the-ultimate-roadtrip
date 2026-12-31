// The ride to a new town, the first time. Where there's a course (src/rules/drive.ts) you drive there yourself, in Drive.ts. Elsewhere it's a short scene to tap through or skip. You've already arrived, as far as the save knows.
// What's said is `ride` in the town's own file (src/towns/), and what goes by is in src/rides/.
import Phaser from 'phaser';
import { palette } from '../art.ts';
import { askedToTap } from '../practice.ts';
import { readouts } from '../readouts.ts';
import { WAYS, type Way } from '../rides/index.ts';
import { isNight } from '../rules/camp.ts';
import { COURSES } from '../rules/drive.ts';
import { TOWNS } from '../rules/journey.ts';
import { wantsTip } from '../rules/tips.ts';
import { theTrip } from '../save.ts';
import { ambience, music, play } from '../sound.ts';
import { Swipes } from '../swipe.ts';
import { showTip } from '../tips.ts';
import { lookOf } from '../towns/index.ts';
import { el, panelOpen, setNight, show } from '../ui.ts';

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
    if (!askedToTap && COURSES[trip.town]) return void this.scene.start('drive');
    const look = lookOf(trip);
    const lines = look.ride ?? [];
    const night = !isNight(trip.half); // it was the other half of the day when you left
    setNight(night);
    music('ride', night);

    // ---- The page parts ----
    const go = el('button', { class: 'do', click: () => this.next() });
    const row = el('div', { class: 'row' }, el('button', { class: 'do wait', text: 'Skip', click: () => this.arrive() }), go);
    const top = readouts(el('div', { class: 'head poster' }, el('div', {}, el('strong', { text: `To ${TOWNS[trip.town].name}` }))));
    top.all.classList.add('ride');
    const dock = el('div', { class: 'dock' }, row);
    show(top.all, dock);
    let cued = 0;
    this.tell = () => {
      const l = lines[this.said];
      top.say(l.text(trip.name, trip), { who: l.who === 'You' ? trip.name : l.who });
      go.textContent = this.said < lines.length - 1 ? 'Next' : `Into ${TOWNS[trip.town].name}`;
      for (; cued <= this.said; cued++) if (lines[cued].cue) this.way?.cue(lines[cued].cue!);
      this.way?.line?.(this.last ? this.said / this.last : 1);
      if (l.who === 'Dad') play('crackle', { vol: 0.45 }); // he's on the radio
      if (this.said === this.last) this.way?.last?.();
    };
    this.last = lines.length - 1;
    this.said = Math.min(this.said, Math.max(0, this.last));

    // ---- What goes by ----
    const { width: w, height: h } = this.scale;
    const u = w / this.scale.displaySize.width;
    const foot = dock.getBoundingClientRect().top * u;
    const road = Math.round(foot - Math.min(330, h * 0.17));
    this.cameras.main.setBackgroundColor(palette(night).road);
    this.way = WAYS[trip.town](this, trip, night, road, (top.space().top + 10) * u);
    ambience(this, [...this.way.loops]);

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
    if (panelOpen()) return;
    if (this.said >= this.last) return this.arrive();
    const { tip } = lookOf(theTrip()!).ride![this.said];
    this.said++;
    this.tell();
    if (tip && wantsTip(theTrip()!, tip)) showTip(tip); // over the line after it
  }

  private arrive() {
    this.said = 0;
    this.scene.start('camp', { news: lookOf(theTrip()!).arrive, settle: true });
  }
}
