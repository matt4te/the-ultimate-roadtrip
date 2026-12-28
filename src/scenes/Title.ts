// The title screen and, over it, the hero picker.
import Phaser from 'phaser';
import { grain, paintHero, paintVan, paintVista, palette, sheet } from '../art.ts';
import { openBackup } from '../backup.ts';
import { HEROES } from '../heroes.ts';
import { dayNumber, isNight } from '../rules/camp.ts';
import { cleanName, DEFAULT_NAME, NAME_MAX, newTrip } from '../rules/trip.ts';
import { newSeed, practising, savingFails, saveTrip, theTrip, whereYouAre } from '../save.ts';
import { button, el, panel, setNight, show } from '../ui.ts';

export class Title extends Phaser.Scene {
  private night = false;
  private dashes!: Phaser.GameObjects.TileSprite;

  constructor() {
    super('title');
  }

  init(data: { night?: boolean }) {
    this.night = data.night ?? isNight(theTrip()?.half ?? 0);
  }

  create() {
    const { width: w, height: h } = this.scale;
    const p = palette(this.night);
    this.menu(); // first, so the road can stay clear of the buttons
    const foot = (document.querySelector('.foot')!.getBoundingClientRect().top * w) / this.scale.displaySize.width;
    const road = Math.round(Math.min(h * 0.62, foot - 150));
    for (const key of ['vista', 'van', 'dash', 'beam']) if (this.textures.exists(key)) this.textures.remove(key);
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

    const [x, y] = [w * 0.36, road + 6];
    if (this.night) {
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
      this.add.image(x + 172, y + 24, 'beam').setOrigin(0, 0.5);
    }
    this.textures.addCanvas('van', sheet(150, 100, 2.8, (g) => {
      g.translate(74, 54);
      paintVan(g, p, this.night);
    }));
    const van = this.add.image(x, y, 'van');
    this.tweens.add({ targets: van, y: y - 5, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  update(_: number, ms: number) {
    this.dashes.tilePositionX += ms * 0.45;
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
    let look = 0;
    const trip = theTrip();
    const tiles = HEROES.map((h, i) => {
      const pic = sheet(44, 56, 4, (g) => {
        g.translate(22, 32);
        paintHero(g, h);
      });
      const b = el('button', { class: 'hero', click: () => choose(i) }, pic, el('span', { text: h.who }));
      b.setAttribute('aria-label', `${h.who}, ${h.hair} hair`.replace('cap hair', 'with a cap'));
      return b;
    });
    const choose = (i: number) => {
      look = i;
      tiles.forEach((t, j) => t.setAttribute('aria-pressed', String(i === j)));
    };
    choose(0);
    const name = el('input', { label: 'Your name' });
    name.maxLength = NAME_MAX;
    name.placeholder = DEFAULT_NAME;
    name.autocomplete = 'off';
    name.enterKeyHint = 'done';
    name.onkeydown = (e) => e.key === 'Enter' && name.blur();
    const note = el('p', { class: 'note', text: trip && !practising ? `This replaces your trip as ${trip.name}.` : '' });
    const go = button('Hit the road', () => {
      saveTrip(newTrip(look, cleanName(name.value), newSeed()));
      this.scene.start('camp');
    });
    const close = panel('Who are you?', el('div', { class: 'heroes' }, ...tiles), el('label', { text: 'Your name' }, name), note, go, button('Back', () => close(), 'plain'));
  }
}
