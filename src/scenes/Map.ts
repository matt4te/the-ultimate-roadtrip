// The map: where you are, what's next, and how far it is to Dad. It isn't a place you stay, so the save still says you're in town.
import Phaser from 'phaser';
import { grain, paintBike, paintMooseInBasket, palette, sheet } from '../art.ts';
import { tripHead } from '../hud.ts';
import { paintCloud, paintCountry, paintMap, paintPin, projection } from '../map-art.ts';
import { REPAIRS } from '../rules/bike.ts';
import { isNight } from '../rules/camp.ts';
import { HOME, miles, TOWNS } from '../rules/journey.ts';
import { theTrip } from '../save.ts';
import { button, el, panel, panelOpen, setNight, show, tapSpot } from '../ui.ts';

export class RoadMap extends Phaser.Scene {
  constructor() {
    super('map');
  }

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const p = palette(night);
    setNight(night);
    const [here, next] = TOWNS;
    const back = () => void this.scene.start('town');

    const head = tripHead(this, 'The map', 'poster');
    const country = sheet(104, 66, 3, (g) => paintCountry(g, 104, 66, p, here));
    country.setAttribute('aria-hidden', 'true');
    const far = Math.round(miles(here, HOME) / 10) * 10;
    const strip = el('div', { class: 'card home' }, country,
      el('p', {}, el('strong', { text: `${far.toLocaleString('en-US')} miles` }), el('span', { text: 'home to Dad, as the crow flies' })),
      button('Back', back, 'gold'));
    show(head, strip);

    // ---- The picture: a framed map between the header and the strip ----
    const { width: w, height: h } = this.scale;
    const u = w / this.scale.displaySize.width; // a screen pixel
    const x = 14 * u;
    const y = (head.getBoundingClientRect().bottom + 10) * u;
    const [fw, fh] = [w - 2 * x, (strip.getBoundingClientRect().top - 10) * u - y];
    const { at } = projection(x, y, fw, fh);
    const spot = (t: typeof here) => at(t.lat, t.lon);
    const [[hx, hy], [nx, ny]] = [spot(here), spot(next)];
    const paint = (key: string, c: HTMLCanvasElement) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, c);
      return key;
    };
    this.cameras.main.setBackgroundColor(night ? p.sky[0] : p.sky[4]);
    this.add.image(0, 0, paint('map', sheet(w, h, 1, (g) => {
      g.fillStyle = night ? p.sky[0] : p.sky[4];
      g.fillRect(0, 0, w, h);
      paintMap(g, x, y, fw, fh, u, p, night);
      paintPin(g, hx, hy, u, p, true);
      paintPin(g, nx, ny, u, p, false);
      grain(g, w, h);
    }))).setOrigin(0);

    const cloud = this.add.image(nx + 34 * u, ny - 26 * u, paint('cloud', sheet(50, 44, 1.1 * u, (g) => {
      g.translate(25, 20);
      paintCloud(g, p);
    })));
    this.tweens.add({ targets: cloud, x: cloud.x + 8 * u, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const bike = this.add.image(hx + 34 * u, hy - 4 * u, paint('rider', sheet(60, 70, 0.8 * u, (g) => {
      g.translate(30, 40);
      paintBike(g, p, REPAIRS.length);
      paintMooseInBasket(g, p);
    })));
    this.tweens.add({ targets: bike, y: bike.y - 4 * u, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // ---- What there is to tap: the two towns ----
    const town = (t: typeof here, onTap: () => void) => {
      const [tx, ty] = spot(t);
      return tapSpot(t.name, { x: tx / u - 55, y: ty / u - 30, w: 110, h: 70 }, () => !panelOpen() && onTap());
    };
    show(town(here, back), town(next, () => {
      // First drafts of these lines: Matt hasn't approved them yet
      const close = panel(next.name, el('p', { text: 'The next stop, down the coast on 101. They say it rains there. They say it a lot.' }),
        el('p', { class: 'note', text: "Not open yet: this town isn't built. Forks still has plenty to raid." }),
        button('Back to the map', () => close()));
    }), head, strip);
  }
}
