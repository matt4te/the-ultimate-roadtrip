// The title screen and, over it, the screen where you make your hero.
import Phaser from 'phaser';
import { grain, paintHero, paintVista, palette, sheet } from '../art.ts';
import { openBackup } from '../backup.ts';
import { dayNumber, isNight, seedForTrip } from '../rules/camp.ts';
import { CHEEKS, CLOTH, EYES, GLASSES, HAIR, HAIR_COLORS, HATS, MOUTHS, offered, PANTS, PANTS_COLORS, PATTERNS, shuffled, SKINS, type Look, type Part } from '../rules/look.ts';
import { cleanName, NAME_MAX, newTrip } from '../rules/trip.ts';
import { newSeed, practising, savingFails, saveTrip, theTrip, whereYouAre } from '../save.ts';
import { music } from '../sound.ts';
import { titleRide, type TitleRide } from '../title-ride.ts';
import { button, cover, el, setNight, show } from '../ui.ts';

/** The tabs where you make her: what's in pictures on top (one part in two rows, or two parts in a row each), and the colors below. */
const TABS: [name: string, shapes: Part[], colors: Part][] = [
  ['Hair', ['hair'], 'hairColor'], ['Face', ['eyes', 'mouth'], 'skin'], ['Hat', ['hat'], 'hatColor'],
  ['Shirt', ['pattern'], 'shirt'], ['Legs', ['pants'], 'pantsColor'], ['Extras', ['glasses', 'cheeks'], 'pack'],
];
const SHAPES: Partial<Record<Part, readonly string[]>> = { hair: HAIR, hat: HATS, glasses: GLASSES, eyes: EYES, mouth: MOUTHS, cheeks: CHEEKS, pattern: PATTERNS, pants: PANTS };
const COLORS: Partial<Record<Part, typeof CLOTH>> = { hairColor: HAIR_COLORS, hatColor: CLOTH, skin: SKINS, shirt: CLOTH, pantsColor: PANTS_COLORS, pack: CLOTH };
/** What a picture shows of her: the middle of it, and how much of her fits from top to bottom. */
const CROP: Partial<Record<Part, [x: number, y: number, tall: number]>> = {
  hair: [0, -14, 37], hat: [0, -17, 37], glasses: [1, -13, 24], eyes: [2, -12.5, 15], mouth: [2, -9, 15], cheeks: [1.5, -10, 18], pattern: [0, 2, 27], pants: [0, 11, 24],
};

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

  /** Where you make her. It has the class `panel` too, so a new screen size doesn't start the scene over (src/main.ts). */
  private pick() {
    const trip = theTrip();
    let look = shuffled(Math.random);
    let tab = 0;
    const press = (b: Element, on: boolean) => b.setAttribute('aria-pressed', String(on));
    const picture = (part: Part, l: Look) => {
      const [x, y, tall] = CROP[part]!;
      return sheet(tall * 3, tall, 170 / tall, (g) => {
        g.translate(tall * 1.5 - x, tall / 2 - y);
        paintHero(g, l);
      });
    };
    const her = el('div', { class: 'her' });
    const wear = (l: Look) => {
      look = l;
      draw();
    };
    const option = (part: Part, i: number) => {
      const color = COLORS[part]?.[i];
      const swatch = el('i');
      if (color) swatch.style.background = color[1];
      // Pictures of her face are clearer without what would cover it
      const bare = part === 'hair' ? { hat: 0 } : part === 'eyes' ? { hat: 0, glasses: 0 } : part === 'cheeks' ? { glasses: 0 } : {};
      const b = el('button', {
        class: color ? 'swatch' : 'tile', label: color ? color[0] : SHAPES[part]![i],
        // A hat's color puts one on, or nothing would seem to happen
        click: () => wear({ ...look, ...(part === 'hatColor' && !look.hat ? { hat: 1 } : {}), [part]: i }),
      }, color ? swatch : picture(part, { ...look, ...bare, [part]: i }));
      press(b, look[part] === i && !(part === 'hatColor' && !look.hat));
      return b;
    };
    const shapes = el('div', { class: 'shapes' });
    const colors = el('div', { class: 'colors' });
    const draw = (hop = true) => {
      const me = sheet(46, 56, 14, (g) => {
        g.translate(23, 34);
        paintHero(g, look);
      });
      if (hop) me.className = 'hop';
      her.replaceChildren(me);
      const [, parts, color] = TABS[tab];
      const slid = [...shapes.children].map((r) => r.scrollLeft);
      shapes.replaceChildren(...parts.map((p) => el('div', { class: parts.length > 1 ? 'row' : 'row two' }, ...offered(p).map((i) => option(p, i)))));
      if (hop) [...shapes.children].forEach((r, i) => (r.scrollLeft = slid[i] ?? 0));
      colors.className = `colors ${color}`;
      colors.replaceChildren(...offered(color).map((i) => option(color, i)));
      tabs.forEach((b, i) => press(b, i === tab));
    };
    const tabs = TABS.map(([title], i) => el('button', {
      text: title,
      click: () => {
        tab = i;
        draw(false);
      },
    }));
    const name = el('input', { label: 'Your name' });
    name.maxLength = NAME_MAX;
    name.placeholder = 'Your name';
    name.autocomplete = 'off';
    name.enterKeyHint = 'done';
    // Not `onkeydown = (e) => ... && ...`: a handler set that way that returns false cancels the key
    name.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') name.blur();
    });
    const stage = el('div', { class: 'stage' }, her,
      el('div', { class: 'who' }, el('button', { text: '‹', label: 'Back', click: () => close() }), name),
      el('button', { class: 'shuffle', text: 'Shuffle', click: () => wear(shuffled(Math.random)) }));
    const screen = el('div', { class: 'panel maker' }, el('div', { class: 'making' }, stage, el('div', { class: 'under' },
      el('div', { class: 'tabs' }, ...tabs), shapes, colors,
      trip && !practising ? el('p', { class: 'note', text: `This replaces your trip as ${trip.name}.` }) : null,
      button('Hit the road', () => {
        saveTrip(newTrip(look, cleanName(name.value), seedForTrip(newSeed)));
        done.disconnect();
        this.scene.start('intro'); // which leads to finding where to camp
      }))));
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-label', 'Who are you?');
    // The view behind her, painted again whenever its size changes. A pale sun, so red hats and hair stand out
    const p = palette(this.night);
    let view: HTMLCanvasElement | null = null;
    const done = new ResizeObserver(() => {
      const { width: w, height: h } = stage.getBoundingClientRect();
      if (!w || !h) return;
      view?.remove();
      view = sheet(w, h, 2, (g) => {
        paintVista(g, w, h, h - 34, this.night ? p : { ...p, orb: '#fbe6b4', halo: 'rgba(251,230,180,.4)' }, this.night);
        grain(g, w, h, 1.5);
      });
      view.className = 'view';
      stage.prepend(view);
    });
    const close = cover(screen, () => done.disconnect());
    done.observe(stage);
    draw(false);
  }
}
