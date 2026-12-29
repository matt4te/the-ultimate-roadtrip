// Forks: one street running off to the mountains, with places to tap on both sides.
import Phaser from 'phaser';
import { GOODS, grain, paintBike, paintHero, paintVista, palette, pine, poly, sheet, UPGRADES } from '../art.ts';
import { tripHead } from '../hud.ts';
import { itemCard } from '../item-card.ts';
import { ABOUT, ALREADY, DONE, FIXED, LATER, OFFER, SHORT, SHUT, SHUT_DONE } from '../mechanic.ts';
import { OPENED, openMilestones } from '../milestones.ts';
import { MECHANIC, SHOPKEEPER } from '../people.ts';
import { pickMenu } from '../pick-menu.ts';
import { isNight } from '../rules/camp.ts';
import { mechanicIn, nextRepair, partsToGo, repair, REPAIRS, repairState } from '../rules/bike.ts';
import { goalsDone, milestones, roadOpen } from '../rules/milestones.ts';
import { WON_OVER } from '../rules/moose.ts';
import { scavenge, underTheSeats } from '../rules/scavenge.ts';
import { buy, SWAP_SCRAP, WARES, wareState, type Ware } from '../rules/shop.ts';
import { RAID_FOOD, setOut } from '../rules/trip.ts';
import { change, saveTrip, savingFails, theTrip } from '../save.ts';
import * as SHOP from '../shopkeeper.ts';
import { paintSite, type Site } from '../town-art.ts';
import * as WRECK from '../wreck.ts';
import { button, el, panel, panelOpen, setNight, show, tapSpot } from '../ui.ts';

const NAMES: Record<Site, string> = { road: 'Road out', gas: 'Gas station', grocery: 'Grocery', garage: 'Mechanic', shop: 'Shop', camp: 'Camp', wreck: 'Wreck' };
const TALL: Record<Site, number> = { road: 58, gas: 160, grocery: 134, garage: 142, shop: 160, camp: 106, wreck: 100 };
const WIDE: Record<Site, number> = { road: 130, gas: 200, grocery: 200, garage: 190, shop: 200, camp: 180, wreck: 180 };

export class Town extends Phaser.Scene {
  private words!: HTMLElement;
  private head!: HTMLElement;
  private hero!: Phaser.GameObjects.Image;
  private bike!: Phaser.GameObjects.Image;
  private road!: HTMLElement; // its name, with how many milestones are done
  private size = 1; // of the buildings, and the bike with them
  private visits = 0; // to the mechanic, so he doesn't repeat himself
  private calls = 0; // and to the shop
  private digs = Math.floor(Math.random() * 12); // which line about the wreck is next
  private fading = false; // time is passing: taps wait
  private news = ''; // what to say once the street is back

  constructor() {
    super('town');
  }

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const p = palette(night);
    setNight(night);

    const head = (this.head = tripHead(this, 'Forks', 'poster'));
    this.words = el('p');
    this.words.setAttribute('aria-live', 'polite');
    const card = el('div', { class: 'card' }, this.words);
    show(head, card);
    this.fading = false;
    const news = this.news;
    this.news = '';
    this.say(news ? news : savingFails() ? "This browser isn't letting the game save. A private window can cause that."
      : trip.opened ? `Forks${night ? ' after dark' : ', Washington'}. The road out is clear. Tap a place to go there.`
      : night ? 'Forks after dark. A few lights are on. Tap a place to go there.' : 'Forks, Washington. Population: fewer. Tap a place to go there.');

    // ---- Where everything goes: the street fits between the header and the card ----
    const { width: w, height: h } = this.scale;
    const perPx = w / this.scale.displaySize.width;
    const top = head.getBoundingClientRect().bottom * perPx;
    const span = card.getBoundingClientRect().top * perPx - top;
    const at = (part: number) => Math.round(top + span * part);
    const horizon = at(0.27);
    const half = (y: number) => 26 + (170 * (y - horizon)) / (h - horizon); // half the road's width
    const small = innerHeight < 640; // the names shrink too (src/style.css)
    const label = (small ? 26 : 32) * perPx;
    const front = Math.min(at(0.945), at(1) - label - 4);
    const [far, near] = [at(0.5), at(0.74)];
    const k = Math.min((span * 0.24 - label) / 162, (w / 2 - half(near) - 20) / 200);
    const side = (y: number, s: -1 | 1) => w / 2 + s * ((half(y) + w / 2) / 2); // halfway between the road and the edge
    const spots: Record<Site, { x: number; y: number }> = {
      road: { x: w / 2, y: at(0.315) },
      gas: { x: side(far, -1), y: far }, grocery: { x: side(far, 1), y: far },
      garage: { x: side(near, -1), y: near }, shop: { x: side(near, 1), y: near },
      camp: { x: side(front, -1), y: front }, wreck: { x: side(front, 1), y: front },
    };

    // ---- The picture ----
    if (this.textures.exists('street')) this.textures.remove('street');
    this.textures.addCanvas('street', sheet(w, h, 1, (g) => {
      paintVista(g, w, h, horizon, p, night);
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? p.floor2 : p.floor;
        g.fillRect(0, horizon + ((h - horizon) * i) / 6, w, h);
      }
      const c = w / 2;
      poly(g, p.road, c - half(horizon), horizon, c + half(horizon), horizon, c + half(h), h, c - half(h), h);
      for (let y = horizon + 60, n = 0; y < h; n++) {
        const [long, wide] = [20 + n * 9, 2 + (y - horizon) / 190];
        poly(g, p.line, c - wide, y, c + wide, y, c + wide * 1.15, y + long, c - wide * 1.15, y + long);
        y += long * 2;
      }
      // Woods behind the houses, and at the edge of town
      for (const [x, y, size] of [[0.03, 0.4, 0.2], [0.16, 0.37, 0.17], [0.86, 0.37, 0.18], [0.97, 0.4, 0.21], [0.02, 0.62, 0.22], [0.98, 0.62, 0.2], [0.04, 0.84, 0.17], [0.95, 0.88, 0.2], [0.8, 0.86, 0.17]])
        pine(g, x * 100 % 2 < 1 ? p.leaf : p.leaf2, x * w, at(y), size * span * 0.62);
      const place = (x: number, y: number, size: number, paint: () => void) => {
        g.save();
        g.translate(x, y);
        g.scale(size, size);
        paint();
        g.restore();
      };
      for (const site of Object.keys(spots) as Site[]) place(spots[site].x, spots[site].y, k, () => paintSite(g, site === 'road' && trip.opened ? 'open' : site, p, night));
      grain(g, w, h);
    }));
    this.add.image(0, 0, 'street').setOrigin(0);

    this.size = k;
    this.bike = this.add.image(spots.garage.x + 60 * k, spots.garage.y, this.bikeAt(trip.bike)).setOrigin(0.5, 57 / 70);

    if (night) {
      const glow = this.add.circle(spots.shop.x, spots.shop.y - 48 * k, 100 * k, 0xffcf73, 0.1);
      this.tweens.add({ targets: glow, alpha: 0.5, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    if (this.textures.exists('walker')) this.textures.remove('walker');
    this.textures.addCanvas('walker', sheet(44, 56, 1.9 * k, (g) => {
      g.translate(22, 32);
      paintHero(g, trip.look);
    }));
    this.hero = this.add.image(w / 2, at(0.9), 'walker');

    // ---- What there is to tap: each building and its name ----
    const sites = Object.keys(spots) as Site[];
    show(...sites.map((site) => {
      const { x, y } = spots[site];
      const wide = WIDE[site] * k;
      const box = { x: (x - wide / 2) / perPx, y: (y - TALL[site] * k) / perPx, w: wide / perPx, h: (TALL[site] * k + label) / perPx };
      const spot = tapSpot(site === 'road' ? this.roadName() : NAMES[site], box, () => this.visit(site, x, y));
      if (site === 'road') this.road = spot.querySelector('span')!;
      return spot;
    }), head, card);
    this.openRoad(); // if Moose was the last milestone, that happened on a raid
  }

  private roadName() {
    const trip = theTrip()!;
    return NAMES.road + (roadOpen(trip) ? '' : ` ${goalsDone(trip)}/${milestones(trip).length}`);
  }

  /** After a milestone: the count goes up, and if it was the last one, the road opens. */
  private progress() {
    this.road.textContent = this.roadName();
    this.openRoad();
  }

  /** Shows the card once, whichever milestone came last. The logs are still there behind it, and gone when it closes. */
  private openRoad() {
    const trip = theTrip()!;
    if (!roadOpen(trip) || trip.opened) return;
    itemCard({ ...OPENED, paint: (g, p) => {
      poly(g, p.road, -5, -24, 5, -24, 24, 32, -24, 32);
      poly(g, p.line, -1, -14, 1, -14, 2, 0, -2, 0, -2.4, 8, 2.4, 8, 3.4, 24, -3.4, 24);
      g.translate(-4, 22);
      g.scale(0.8, 0.8);
      paintSite(g, 'open', p, false);
    } }, isNight(trip.half), () => {
      change({ opened: true });
      this.scene.restart();
    });
  }

  /** The bike as it stands outside the garage, with this many repairs done. */
  private bikeAt(fixed: number) {
    const key = `parked${fixed}`;
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, sheet(60, 70, 1.25 * this.size, (g) => {
      g.translate(30, 40);
      paintBike(g, palette(isNight(theTrip()!.half)), fixed);
    }));
    return key;
  }

  private say(text: string) {
    this.words.textContent = text;
  }

  // First drafts of these lines: Matt hasn't approved them yet
  private visit(site: Site, x: number, y: number) {
    if (panelOpen() || this.fading) return;
    const trip = theTrip()!;
    const night = isNight(trip.half);
    const mid = this.scale.width / 2;
    if (site !== 'road') {
      this.hero.setFlipX(x < mid);
      this.tweens.killTweensOf(this.hero);
      this.tweens.add({ targets: this.hero, x: mid + Math.sign(x - mid) * 40, y: y - 10, duration: 350, ease: 'Sine.inOut' });
    }
    if (site === 'camp') {
      change({ place: 'camp' });
      return void this.scene.start('camp');
    }
    if (site === 'garage') return this.mechanic();
    if (site === 'shop') return this.shop();
    if (site === 'wreck') return this.wreck();
    if (site === 'road') {
      if (roadOpen(trip)) return void this.scene.start('map');
      return openMilestones(() => {
        this.recount();
        this.say("Packed. It's a lot of cans for one bike.");
        this.progress();
      });
    }
    const paid = trip.stash.food >= RAID_FOOD;
    const extra = trip.bottles ? el('p', { text: `You're bringing ${trip.bottles} extra ${trip.bottles === 1 ? 'bottle' : 'bottles'}.` }) : null;
    const about = site === 'grocery'
      ? night ? "It's dark, and more of them are up and about. The cans are harder to spot, but the stock room is better." : 'Most of them are asleep on their feet. Noise wakes them, so go quietly. Mostly food in here.'
      : night ? "It's dark. They're faster at night and there are more of them, but they can't see far, and there's better loot." : "They're slow by day, but they can spot you from far off.";
    const comes = () => (theTrip()!.bring ? 'Moose: coming along' : 'Moose: staying at camp');
    const cat = trip.moose < WON_OVER ? null : button(comes(), () => {
      change({ bring: !theTrip()!.bring });
      cat!.textContent = comes();
    }, 'gold');
    const shut = panel(site === 'grocery' ? 'Grocery' : 'Gas station',
      el('p', { text: about }),
      site === 'grocery' && !trip.wins ? el('p', { text: 'New to this? The gas station is a better place to start.' }) : null,
      el('p', { text: paid ? `Going takes ${RAID_FOOD} food and half a day.` : "You have no food, so you'd go hungry: one heart less. It takes half a day." }),
      trip.rested ? el('p', { text: "You're rested: one extra heart." }) : null,
      extra,
      cat && el('p', { text: night ? 'Moose sees farther than your flashlight, and can slip into the stock room.' : 'Moose can slip into the stock room for one thing.' }),
      cat,
      button('Go', () => {
        saveTrip(setOut(theTrip()!, site === 'grocery' ? 'grocery' : 'gas'));
        this.scene.start('raid');
      }), button('Not now', () => shut(), 'plain'));
  }

  private mechanic() {
    const trip = theTrip()!;
    if (!mechanicIn(trip.half)) return this.say(nextRepair(trip) ? SHUT : SHUT_DONE);
    const { parts } = trip.stash;
    const count = (n: number) => `${n} ${n === 1 ? 'part' : 'parts'}`;
    const turn = this.visits++;
    pickMenu(MECHANIC, `You have ${count(parts)}`, REPAIRS.map((r, i) => {
      const state = repairState(trip, i);
      return {
        name: r.name,
        price: state === 'done' ? 'Done' : count(r.parts),
        line: { done: nextRepair(trip) ? ALREADY : DONE[turn % DONE.length], later: LATER[i], short: SHORT[turn % SHORT.length], ready: OFFER[i] }[state],
        paint: UPGRADES[i],
        action: { done: 'Already done', later: 'Not yet', short: 'Not enough parts', ready: 'Fix it' }[state],
        buy: state === 'ready' ? () => this.fix() : null,
      };
    }), Math.min(trip.bike, REPAIRS.length - 1));
  }

  private wreck() {
    const night = isNight(theTrip()!.half);
    const close = panel('The wreck', el('p', { text: WRECK.ABOUT }), el('p', { text: 'Searching it takes half a day. You always find one small thing: scrap, or sometimes food. Nothing bites.' }),
      button(night ? 'Search until morning' : 'Search until dark', () => {
        const trip = theTrip()!;
        const found = underTheSeats(trip);
        const lines = WRECK.FINDS[found];
        this.news = `${night ? 'Morning.' : 'Night falls.'} ${lines[this.digs++ % lines.length]} +1 ${found}.`;
        saveTrip(scavenge(trip));
        close();
        this.fading = true;
        this.cameras.main.fadeOut(350, 21, 18, 40);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart());
      }), button('Not now', () => close(), 'plain'));
  }

  /** Puts what you have now in the header. */
  private recount() {
    const head = tripHead(this, 'Forks', 'poster');
    this.head.replaceWith(head);
    this.head = head;
  }

  /** Opens the shop, or puts it back up after you've bought something, with what they say about that. */
  private shop(bought: Ware | null = null) {
    const trip = theTrip()!;
    const night = isNight(trip.half);
    const { scrap, parts } = trip.stash;
    const hellos = SHOP.HELLO[night ? 'night' : 'day'];
    const hello = bought ? SHOP.SOLD[bought] : hellos[this.calls++ % hellos.length];
    const purse = [`${scrap} scrap`, `${parts} ${parts === 1 ? 'part' : 'parts'}`, ...(trip.bottles ? [`${trip.bottles} extra ${trip.bottles === 1 ? 'bottle' : 'bottles'}`] : [])];
    pickMenu(SHOPKEEPER, `You have ${purse.join(' · ')}`, WARES.map(({ id, scrap: price }) => {
      const state = wareState(trip, id);
      const swap = id === 'swap';
      return {
        name: SHOP.PITCH[id].name,
        price: state === 'owned' ? 'Yours' : state === 'dark' ? 'After dark' : swap ? `1 part for ${SWAP_SCRAP} scrap` : `${price} scrap`,
        line: state === 'ready' ? (swap && parts <= partsToGo(trip) ? SHOP.SWAP_NEEDED : SHOP.PITCH[id].line) : state === 'short' && swap ? SHOP.NOT_NOW.noParts : SHOP.NOT_NOW[state],
        paint: GOODS[id],
        action: { owned: 'Already yours', dark: 'Only after dark', full: "Can't carry more", short: swap ? 'No parts to swap' : 'Not enough scrap', ready: swap ? 'Swap it' : 'Buy it' }[state],
        buy: state === 'ready' ? () => this.purchase(id) : null,
      };
    }), Math.max(0, WARES.findIndex((w) => w.id === bought)), { hello, night });
  }

  private purchase(id: Ware) {
    const got = buy(theTrip()!, id);
    if (!got) return;
    saveTrip(got);
    this.recount();
    if (id !== 'bat' && id !== 'bag') return this.shop(id);
    itemCard({ name: SHOP.PITCH[id].name, ...SHOP.ABOUT[id], paint: GOODS[id] }, isNight(got.half), () => {});
  }

  private fix() {
    const trip = theTrip()!;
    const fixed = repair(trip);
    if (!fixed) return;
    saveTrip(fixed);
    this.visits = 0;
    this.recount();
    this.say(FIXED[trip.bike]);
    itemCard({ name: REPAIRS[trip.bike].name, about: ABOUT[trip.bike], note: `Bike: ${fixed.bike} of ${REPAIRS.length} repairs done`, paint: UPGRADES[trip.bike] }, isNight(fixed.half), () => {
      this.bike.setTexture(this.bikeAt(fixed.bike));
      this.tweens.add({ targets: this.bike, scale: 1.25, duration: 160, yoyo: true, ease: 'Sine.inOut' });
      this.progress();
    });
  }
}
