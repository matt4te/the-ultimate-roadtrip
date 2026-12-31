// The title screen and, over it, the screen where you make your hero.
import Phaser from 'phaser';
import { grain, paintVista, palette, sheet } from '../art.ts';
import { openBackup } from '../backup.ts';
import { dayNumber, isNight, seedForTrip } from '../rules/camp.ts';
import { openMaker } from '../maker.ts';
import { shuffled } from '../rules/look.ts';
import { cleanName, newTrip } from '../rules/trip.ts';
import { newSeed, practising, savingFails, saveTrip, theTrip, whereYouAre } from '../save.ts';
import { music } from '../sound.ts';
import { titleRide, type TitleRide } from '../title-ride.ts';
import { button, el, setNight, show } from '../ui.ts';

export class Title extends Phaser.Scene {
  private night = false;
  private dashes!: Phaser.GameObjects.TileSprite;
  private ride: TitleRide | null = null;

  constructor() {
    super('title');
  }

  init(data: { night?: boolean }) {
    this.night = data.night ?? isNight(theTrip()?.half ?? 0);
  }

  create() {
    const { width: w, height: h } = this.scale;
    const p = palette(this.night);
    music('ride', this.night);
    this.menu(); // first, so the road can stay clear of the buttons
    const foot = (document.querySelector('.foot')!.getBoundingClientRect().top * w) / this.scale.displaySize.width;
    const road = Math.round(Math.min(h * 0.62, foot - 150));
    for (const key of ['vista', 'dash', 'beam']) if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas('vista', sheet(w, h, 1, (g) => {
      paintVista(g, w, h, road, p, this.night);
      grain(g, w, h);
    }));
    this.add.image(0, 0, 'vista').setOrigin(0);

    this.textures.addCanvas('dash', sheet(160, 14, 1, (g) => {
      g.fillStyle = p.line;
      g.fillRect(0, 0, 90, 14);
    }));
    this.dashes = this.add.tileSprite(0, road + 122, w, 14, 'dash').setOrigin(0);

    const [x, y] = [w * 0.36, road + 115];
    this.ride = titleRide(this, theTrip(), this.night, p, x, y);
    const { front } = this.ride;
    if (this.night && front) {
      this.textures.addCanvas('beam', sheet(700, 260, 1, (g) => {
        const light = g.createLinearGradient(0, 0, 700, 0);
        light.addColorStop(0, 'rgba(255,220,140,.7)');
        light.addColorStop(1, 'rgba(255,220,140,0)');
        g.fillStyle = light;
        g.beginPath();
        g.moveTo(0, 120);
        g.lineTo(700, 0);
        g.lineTo(700, 260);
        g.lineTo(0, 144);
        g.fill();
      }));
      this.add.image(x + front.x, y - front.up, 'beam').setOrigin(0, 0.5);
    }
  }

  update(_: number, ms: number) {
    if (!this.ride?.moves) return; // it can't be ridden yet
    this.dashes.tilePositionX += ms * 0.45;
    this.ride.roll(ms * 0.45);
  }

  private menu() {
    setNight(this.night);
    const trip = theTrip();
    const sky = el('button', {
      class: 'sky', text: this.night ? '☀\uFE0E' : '☾\uFE0E', label: this.night ? 'See it by day' : 'See it by night',
      click: () => this.scene.restart({ night: !this.night }),
    });
    show(
      el('div', { class: 'title' }, el('h1', {}, el('span', { text: 'The Ultimate' }), el('strong', { text: 'Roadtrip' })), sky),
      el('div', { class: 'foot' },
        savingFails() ? el('p', { class: 'note', text: "This browser isn't letting the game save. A private window can cause that." }) : null,
        trip ? button(`Continue: ${trip.name}, day ${dayNumber(trip.half)}`, () => this.scene.start(whereYouAre())) : null,
        button('New trip', () => this.pick(), trip ? 'gold' : ''),
        button('Backup code', () => openBackup(() => this.scene.restart({})), 'plain'),
        el('p', { class: 'build', text: `Build ${__BUILD__}${practising ? ' · practice, nothing is saved' : ''}` })),
    );
  }

  private pick() {
    const trip = theTrip();
    openMaker({
      title: 'Who are you?', look: shuffled(Math.random), night: this.night, named: true, go: 'Hit the road',
      note: trip && !practising ? `This replaces your trip as ${trip.name}.` : '',
      done: (look, name) => {
        saveTrip(newTrip(look, cleanName(name), seedForTrip(newSeed)));
        this.scene.start('intro'); // which leads to finding where to camp
      },
    });
  }
}
