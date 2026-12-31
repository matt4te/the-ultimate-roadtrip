// The title screen and, over it, the hero picker.
import Phaser from 'phaser';
import { grain, paintHero, paintVista, palette, sheet } from '../art.ts';
import { openBackup } from '../backup.ts';
import { dayNumber, isNight, seedForTrip } from '../rules/camp.ts';
import { CHOICES, CLOTH, GLASSES, HAIR, HAIR_COLORS, HATS, HEROES, PARTS, readLook, shuffled, SKINS, type Look, type Part } from '../rules/look.ts';
import { cleanName, DEFAULT_NAME, NAME_MAX, newTrip } from '../rules/trip.ts';
import { newSeed, practising, savingFails, saveTrip, theTrip, whereYouAre } from '../save.ts';
import { music } from '../sound.ts';
import { titleRide, type TitleRide } from '../title-ride.ts';
import { button, el, panel, setNight, show } from '../ui.ts';

/** What each tab of the picker changes. */
const TABS: [string, Part[]][] = [['Hair', ['hair']], ['Color', ['hairColor']], ['Hat', ['hat', 'hatColor']], ['Glasses', ['glasses']], ['Skin', ['skin']], ['Shirt', ['shirt']], ['Pack', ['pack']]];
const SHAPES: Partial<Record<Part, readonly string[]>> = { hair: HAIR, hat: HATS, glasses: GLASSES };
const COLORS: Partial<Record<Part, typeof CLOTH>> = { hairColor: HAIR_COLORS, hatColor: CLOTH, skin: SKINS, shirt: CLOTH, pack: CLOTH };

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
    let look = readLook(0);
    let tab = 0;
    const picture = (l: Look, scale: number) => sheet(44, 56, scale, (g) => {
      g.translate(22, 33);
      paintHero(g, l);
    });
    const face = (l: Look) => sheet(36, 36, 4, (g) => {
      g.translate(18, 33);
      paintHero(g, l);
    });
    const press = (b: HTMLElement, on: boolean) => b.setAttribute('aria-pressed', String(on));

    const mirror = el('div');
    const heroes = HEROES.map((h, i) => el('button', { class: 'hero', label: `${h.who} ${Math.floor(i / 2) + 1}`, click: () => wear(h.look) }, picture(h.look, 4), el('span', { text: h.who })));
    const tabs = TABS.map(([title], i) => el('button', { text: title, label: title === 'Color' ? 'Hair color' : title, click: () => { tab = i; draw(); } }));
    const options = el('div', { class: 'options' });
    const wear = (l: Look) => {
      look = { ...l };
      draw();
    };
    const option = (part: Part, i: number) => {
      const color = COLORS[part]?.[i];
      const swatch = el('i');
      if (color) swatch.style.background = color[1];
      const b = el('button', {
        class: `option ${i ? '' : 'line'}`, label: color ? color[0] : SHAPES[part]![i],
        // A hat's color puts one on, or nothing would seem to happen
        click: () => wear({ ...look, ...(part === 'hatColor' && !look.hat ? { hat: 1 } : {}), [part]: i }),
      }, color ? swatch : face({ ...look, ...(part === 'hair' ? { hat: 0 } : {}), [part]: i }));
      press(b, look[part] === i && !(part === 'hatColor' && !look.hat));
      return b;
    };
    const draw = () => {
      mirror.replaceChildren(picture(look, 8));
      heroes.forEach((b, i) => press(b, PARTS.every((p) => HEROES[i].look[p] === look[p])));
      tabs.forEach((b, i) => press(b, i === tab));
      const parts = TABS[tab][1];
      options.classList.toggle('four', parts[0] === 'skin');
      options.replaceChildren(...parts.flatMap((p) => Array.from({ length: CHOICES[p] }, (_, i) => option(p, i))));
    };
    draw();
    const name = el('input', { label: 'Your name' });
    name.maxLength = NAME_MAX;
    name.placeholder = DEFAULT_NAME;
    name.autocomplete = 'off';
    name.enterKeyHint = 'done';
    // Not `onkeydown = (e) => ... && ...`: a handler set that way that returns false cancels the key
    name.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') name.blur();
    });
    const note = trip && !practising ? el('p', { class: 'note', text: `This replaces your trip as ${trip.name}.` }) : null;
    const go = button('Hit the road', () => {
      saveTrip(newTrip(look, cleanName(name.value), seedForTrip(newSeed)));
      this.scene.start('intro'); // which leads to finding where to camp
    });
    const close = panel('Who are you?',
      el('div', { class: 'maker' }, el('div', { class: 'me' }, mirror, el('button', { text: 'Shuffle', click: () => wear(shuffled(Math.random)) })), el('div', { class: 'heroes' }, ...heroes)),
      el('div', { class: 'tabs' }, ...tabs), options,
      el('label', { text: 'Your name' }, name), note, go, button('Back', () => close(), 'plain'));
  }
}
