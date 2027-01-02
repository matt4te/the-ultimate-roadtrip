// The town you're in: one street, with places to tap on both sides. What each town has there, and what's said, is in src/towns/.
import Phaser from 'phaser';
import { converse } from '../converse.ts';
import { FAVOR_WORDS } from '../favors.ts';
import { GOODS, grain, paintHero, paintZombie, poly, sheet, type Palette } from '../art.ts';
import { paintSkein } from '../bench-art.ts';
import { paintBubble } from '../friends.ts';
import { tripHead } from '../hud.ts';
import { FISH_HEADS } from '../moose.ts';
import { YOURS } from '../rules/cumin.ts';
import { itemCard } from '../item-card.ts';
import { pickMate } from '../mates.ts';
import { beltRow, openPack, paintBelt, wearBelt } from '../pack.ts';
import { openMilestones } from '../milestones.ts';
import { pickMenu } from '../pick-menu.ts';
import { standInLine } from '../queue.ts';
import { addRain } from '../rain.ts';
import { knowsGoals, nextCall, townWaits } from '../rules/calls.ts';
import { favorFor, favorWaits, giveFavor, hearFavor, type Favor } from '../rules/favors.ts';
import { stringWaits, takeString } from '../rules/bench.ts';
import { isNight } from '../rules/camp.ts';
import { fit, FITTINGS, fittingsOf, fittingState, jobsDone, jobsOf, mechanicIn, nextRepair, partsToGo, repair, repairState, type Fitting } from '../rules/bike.ts';
import { TOWNS } from '../rules/journey.ts';
import { hasQueued, wantsTip } from '../rules/tips.ts';
import { goalsDone, hasOpened, milestones, roadOpen as goalsMet } from '../rules/milestones.ts';
import { scavenge, underTheSeats } from '../rules/scavenge.ts';
import { buy, enterShop, HEADS, hearOf, inCrate, isGear, knows, newGoods, OWN, remindsOfShop, shopWaits, stockOf, SWAP_SCRAP, WARES, wareState, type Prize, type Ware } from '../rules/shop.ts';
import { turns } from '../rules/street.ts';
import { hasPick, needsBelt, packs, pickOf } from '../rules/pack.ts';
import type { Site } from '../rules/sites.ts';
import { mateOf, RAID_FOOD, setOut, usesBatteries, type Trip } from '../rules/trip.ts';
import { askedForBelt } from '../practice.ts';
import { change, saveTrip, savingFails, theTrip } from '../save.ts';
import { openStall, stallNow, type Stall } from '../stall.ts';
import { showTip } from '../tips.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { lookOf, shopHello, type Fitter, type Lounger, type ShutGarage, type Slot, type TownLook } from '../towns/index.ts';
import { ambience, music, play } from '../sound.ts';
import { bringing } from '../talks/bench.ts';
import { BELT_CARD, CLANKING, CLANKS, PACK } from '../talks/pack.ts';
import { SHOP_REMINDER } from '../talks/shop.ts';
import { onCard, speak } from '../wren.ts';
import { BREWERY_CARD } from '../brewery.ts';
import { DANCE_CARD } from '../dance.ts';
import { FARM_CARD } from '../farm.ts';
import { RIDDEN } from '../rules/wren.ts';
import { pitchWaits, siteOpen } from '../rules/suv.ts';
import { playPitch } from '../suv.ts';
import { button, el, panel, panelOpen, screenSize, setNight, show, tapSpot } from '../ui.ts';

/** What's said about a place that waits for one of Dad's calls. */
const WAITS = {
  gas: "Dad's watching for your dot at the gas station. Tap it to go there first.",
  radio: "Dad's calling! He must have seen your dot move. Go back to camp and listen.",
  moose: 'The road can wait. Moose is back, and the radio at camp is going wild.',
  wren: "The radio at camp is going wild. Wren says it's for you, and that she hasn't touched it. Go and listen first.",
  fuel: "The radio at camp is going wild. Dad can hear an engine, and he has questions. Go back and listen first.",
  dog: "Cumin has been barking at the radio, and now it's going wild. Go back to camp and listen first.",
};

/** All is done here. Also once you've seen the road clear, whatever a practice link left undone, and on the link that starts right there. */
const roadOpen = (t: Trip) => goalsMet(t) || hasOpened(t);

const fitWords = (m: Fitter, id: Fitting, t: Trip) => {
  const words = m.fits[id]!;
  return typeof words === 'function' ? words(t) : words;
};

export class Town extends Phaser.Scene {
  private top!: Readouts;
  private head!: HTMLElement;
  private hero!: Phaser.GameObjects.Image;
  private parked: Phaser.GameObjects.Image | null = null; // what the mechanic is working on, if there is one
  private road!: HTMLElement; // its name, with how many milestones are done
  private size = 1; // of the buildings, and what's parked with them
  private visits = 0; // to the mechanic, so he doesn't repeat himself
  private digs = Math.floor(Math.random() * 12); // which line about the wreck is next
  private nextLine = turns(); // and from the shop and each person about. The sea lions share theirs
  private fading = false; // time is passing: taps wait
  private news = ''; // what to say once the street is back
  private shopMark: Phaser.GameObjects.GameObject[] = []; // until you've been in
  private ready = false; // all is done, and someone waits at the road to clear it

  constructor() {
    super('town');
  }

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const look = lookOf(trip);
    const p = (look.outside ?? look.palette)(night);
    setNight(night);
    ambience(this, look.rain ? ['drizzle'] : []);
    music('town', night);

    const head = (this.head = this.header());
    this.top = readouts(head);
    show(this.top.all);
    this.fading = false;
    const news = this.news;
    this.news = '';
    const held = roadOpen(trip) && !hasOpened(trip) && look.road.ready ? townWaits(trip, 'road') : null;
    this.ready = !!look.road.ready && roadOpen(trip) && !hasOpened(trip) && !held;
    const remind = !news && !savingFails() && remindsOfShop(trip) && knowsGoals(trip) && !held && !this.ready ? SHOP_REMINDER[mateOf(trip)] : null;
    this.say(remind ? remind.line : news ? news : savingFails() ? "This browser isn't letting the game save. A private window can cause that."
      : !knowsGoals(trip) ? WAITS[townWaits(trip, 'road')!] : held ? WAITS[held] : this.ready ? look.road.ready! : (hasOpened(trip) && look.hello[night ? 'openNight' : 'open']) || look.hello[night ? 'night' : 'day'], remind?.who);

    // ---- Where everything goes: the street fits below what's said, and its sky goes on behind that ----
    const { width: w, height: h } = this.scale;
    const perPx = w / this.scale.displaySize.width;
    const space = this.top.space();
    const span = (space.bottom + 4 - space.top) * perPx * 1.12;
    const top = (space.bottom + 4) * perPx - span;
    const at = (part: number) => Math.round(top + span * part);
    const horizon = at(0.27);
    const half = (y: number) => 26 + (170 * (y - horizon)) / (h - horizon); // half the road's width
    const small = screenSize().height < 640; // the names shrink too (src/style.css)
    const label = (small ? 26 : 32) * perPx;
    const front = Math.min(at(0.945), at(1) - label - 4);
    const [far, near] = [at(0.5), at(0.74)];
    const k = Math.min((span * 0.24 - label) / 162, (w / 2 - half(near) - 20) / 200);
    const side = (y: number, s: -1 | 1) => w / 2 + s * ((half(y) + w / 2) / 2); // halfway between the road and the edge
    const spots: Record<Slot, { x: number; y: number }> = {
      road: { x: w / 2, y: at(0.315) },
      raid1: { x: side(far, -1), y: far }, raid2: { x: side(far, 1), y: far },
      garage: { x: side(near, -1), y: near }, shop: { x: side(near, 1), y: near },
      camp: { x: side(front, -1), y: front }, wreck: { x: side(front, 1), y: front },
    };

    // ---- The picture ----
    if (this.textures.exists('street')) this.textures.remove('street');
    this.textures.addCanvas('street', sheet(w, h, 1, (g) => {
      look.vista(g, w, h, horizon, p, night);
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
      look.around(g, p, w, at, span, night);
      const place = (x: number, y: number, size: number, paint: () => void) => {
        g.save();
        g.translate(x, y);
        g.scale(size, size);
        paint();
        g.restore();
      };
      for (const slot of Object.keys(spots) as Slot[]) place(spots[slot].x, spots[slot].y, k, () => look.street[slot].paint(g, p, night, hasOpened(trip)));
      look.over?.(g, p, w, at, night);
      grain(g, w, h);
    }));
    this.add.image(0, 0, 'street').setOrigin(0);

    this.size = k;
    this.parked = null;
    if (!('nobody' in look.mechanic)) {
      const { x: px, y: py, foot, h: ph } = look.mechanic.parked;
      this.parked = this.add.image(spots.garage.x + px * k, spots.garage.y + py * k, this.parkedAt(jobsDone(trip))).setOrigin(0.5, foot / ph);
    }

    if (look.road.rounds) this.goRound(look.road.rounds, spots.road.x, spots.road.y - look.road.rounds.up * k, p, night, hasOpened(trip));

    if (night) {
      const glow = this.add.circle(spots.shop.x, spots.shop.y - 48 * k, 100 * k, 0xffcf73, 0.1);
      this.tweens.add({ targets: glow, alpha: 0.5, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    this.dress();
    this.hero = this.add.image(w / 2, at(0.9), 'walker');
    this.sortHero();
    const lions: { road: HTMLElement[]; on: HTMLElement[] } = { road: [], on: [] };
    for (const [i, l] of (look.loungers?.(trip) ?? []).entries()) {
      const y = l.on ? spots[l.on].y + l.y * k : at(l.y);
      const size = l.on ? k : k * (0.65 + l.y * 0.75);
      const key = `lounger${i}`;
      const high = l.person?.tall ?? 34;
      if (this.textures.exists(key)) this.textures.remove(key);
      const across = l.wide ?? 64;
      this.textures.addCanvas(key, sheet(across, high + 4, size, (g) => {
        g.translate(across / 2, high);
        l.paint(g);
      }));
      const lounger = this.add.image(l.on ? spots[l.on].x + l.x * k : w / 2 + l.x * half(y), y, key).setOrigin(0.5, high / (high + 4)).setDepth(l.on ? 0.01 : y / h);
      if (!l.still) this.tweens.add({ targets: lounger, scaleY: 1.07, duration: 1300 + ((i * 370) % 900), yoyo: true, repeat: -1, ease: 'Sine.inOut' }); // breathing
      // In the road there's room for a thumb. On a building only the animal itself counts, or you couldn't tap the building
      const [wide, tall] = [Math.max(50 * size, (l.on ? 26 : 44) * perPx), Math.max((high - 8) * size, (l.on ? 20 : 34) * perPx)];
      const spot = tapSpot(l.person?.name ?? 'Sea lion', { x: (lounger.x - wide / 2) / perPx, y: (y - tall + 3 * size) / perPx, w: wide / perPx, h: tall / perPx }, () => (l.favor && trip.favors[l.favor] && trip.favors[l.favor] !== 'done' ? this.favor(l.favor, lounger) : l.person ? this.chat(lounger, l.person, l.still && (() => this.stir(lounger, l, size))) : this.bark(lounger, l, size)));
      spot.classList.add('nameless');
      lions[l.on ? 'on' : 'road'].push(spot);
      if (l.favor && favorWaits(trip, l.favor)) this.beckon(lounger.x, y - high * size * 0.6, 70 * k);
      if (l.tunes) this.tunes(lounger.x + 24 * size, y - high * size * 0.8, size);
    }
    const stall = stallNow(trip);
    const sells: HTMLElement[] = [];
    if (stall) {
      const y = at(stall.y);
      const size = k * (0.65 + stall.y * 0.75);
      if (this.textures.exists('stall')) this.textures.remove('stall');
      this.textures.addCanvas('stall', sheet(72, stall.tall + 6, size, (g) => {
        g.translate(36, stall.tall);
        stall.paint(g);
      }));
      const seller = this.add.image(w / 2 + stall.x * half(y), y, 'stall').setOrigin(0.5, stall.tall / (stall.tall + 6)).setDepth(y / h);
      this.tweens.add({ targets: seller, scaleY: 1.07, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      const [wide, tall] = [Math.max(64 * size, 48 * perPx), stall.tall * size];
      sells.push(tapSpot(stall.sign, { x: (seller.x - wide / 2) / perPx, y: (y - tall) / perPx, w: wide / perPx, h: (tall + label) / perPx }, () => this.stall(stall)));
    }
    if (this.ready) {
      const { x, y } = spots.road;
      if (this.textures.exists('waiting')) this.textures.remove('waiting');
      this.textures.addCanvas('waiting', sheet(110, 104, k, (g) => {
        g.translate(55, 90);
        look.road.clears!.paint(g, p, night, trip);
      }));
      const who = this.add.image(x - 62 * k, y + 14 * k, 'waiting').setOrigin(0.5, 90 / 104).setDepth(y / h + 0.02);
      this.tweens.add({ targets: who, y: who.y - 9 * k, duration: 260, yoyo: true, repeat: -1, repeatDelay: 900, ease: 'Quad.easeOut' });
      this.beckon(x, y - look.street.road.tall * k * 0.4, 100 * k);
    }
    if (nextCall(trip)) this.beckon(spots.camp.x, spots.camp.y - look.street.camp.tall * k * 0.55, 100 * k);
    if (stringWaits(trip)) this.beckon(spots.garage.x, spots.garage.y - look.street.garage.tall * k * 0.55, 100 * k);
    this.shopMark = [];
    if (shopWaits(trip) && !pitchWaits(trip)) this.shopMark = this.beckon(spots.shop.x, spots.shop.y - look.street.shop.tall * k * 0.55, 100 * k);
    if (pitchWaits(trip)) this.beckon(spots.shop.x, spots.shop.y - look.street.shop.tall * k * 0.55, 100 * k);
    if (look.rain) addRain(this, 50, night);

    // ---- What there is to tap: each building and its name ----
    const slots = Object.keys(spots) as Slot[];
    // Places win over whoever lies in the road by them, and lose to whoever lies on them
    show(...lions.road, ...slots.map((slot) => {
      const { x, y } = spots[slot];
      const { name, tall } = look.street[slot];
      const wide = look.street[slot].wide * k;
      const box = { x: (x - wide / 2) / perPx, y: (y - tall * k) / perPx, w: wide / perPx, h: (tall * k + label) / perPx };
      const spot = tapSpot(slot === 'road' ? this.roadName() : name, box, () => this.visit(slot, x, y));
      if (slot === 'road') this.road = spot.querySelector('span')!;
      return spot;
    }), ...lions.on, ...sells, this.top.all);
    if (!look.road.ready) this.openRoad(); // if Moose was the last milestone, that happened on a raid
    if (wantsTip(trip, 'town')) showTip('town');
    if (askedForBelt && needsBelt(trip)) this.clank(() => this.pack('video'));
  }

  /** You, as you walk the street, with your belt on once you have it. */
  private dress() {
    const trip = theTrip()!;
    if (this.textures.exists('walker')) this.textures.remove('walker');
    this.textures.addCanvas('walker', sheet(44, 56, 1.9 * this.size, (g) => {
      g.translate(22, 32);
      paintHero(g, trip.look);
      wearBelt(g, trip);
    }));
  }

  /** Off to a raid. */
  private leave(site: Site) {
    saveTrip(setOut(theTrip()!, site));
    this.scene.start('raid');
  }
  /** Pick what comes along first. */
  private pack(site: Site) {
    openPack(() => this.leave(site), () => this.redress());
  }
  private redress() {
    this.dress();
    this.hero.setTexture('walker');
  }

  /** Before your first raid in Bend: you walk down the street with everything on you, and it's loud. Moose has had enough, and Wren makes you a belt. Closing the game halfway means seeing it again. */
  private clank(onDone: () => void) {
    const trip = theTrip()!;
    this.fading = true;
    this.top.calm();
    this.say('You bring everything you own. All of it.');
    const { x: toX, y: toY } = { x: this.scale.width / 2 - 40, y: this.scale.height * 0.6 };
    const { height: h, width: w } = this.scale;
    this.tweens.killTweensOf(this.hero);
    this.hero.setPosition(w / 2, h * 0.9).setFlipX(false);
    this.sortHero();
    CLANKS.forEach((word, i) => this.time.delayedCall(250 + i * 420, () => {
      const part = (i + 1) / CLANKS.length;
      play('clank', { vol: 0.5 + (i % 2) * 0.3 });
      this.tweens.add({ targets: this.hero, x: w / 2 + (toX - w / 2) * part, y: h * 0.9 + (toY - h * 0.9) * part, angle: i % 2 ? 7 : -7, duration: 300, ease: 'Sine.out', onUpdate: () => this.sortHero() });
      const side = i % 2 ? 1 : -1;
      const text = this.add.text(this.hero.x + side * 70 * this.size, this.hero.y - 40 * this.size, word, { fontFamily: 'Jost', fontStyle: '800', fontSize: `${Math.round(Math.max(26 * this.size, 56))}px`, color: '#ffd98a', stroke: '#3a2438', strokeThickness: 12 }).setOrigin(0.5).setAngle(side * 10).setDepth(3);
      this.tweens.add({ targets: text, y: text.y - 60 * this.size, alpha: { from: 1, to: 0 }, delay: 260, duration: 700, onComplete: () => text.destroy() });
    }));
    this.time.delayedCall(500 + CLANKS.length * 420, () => {
      this.hero.setAngle(0);
      this.fading = false;
      const night = isNight(trip.half);
      speak('Clank', CLANKING[mateOf(trip)], night, () => {
        change({ pack: { day: null, night: null } });
        this.redress();
        this.say('Your belt is on, and you walk without a sound.');
        itemCard({ ...BELT_CARD, paint: paintBelt }, night, onDone);
      }, 'Put it on');
    });
  }

  /** You tapped somebody in the street, and they have something to say. `stir`: what happens to them, instead of a hop. */
  private chat(who: Phaser.GameObjects.Image, { name, says }: { name: string; says: string[] }, stir?: () => void) {
    if (panelOpen() || this.fading) return;
    this.top.calm();
    this.say(this.nextLine(name, says));
    if (stir) return stir();
    if (this.tweens.getTweensOf(who).length > 1) return; // hopping already
    this.tweens.add({ targets: who, y: who.y - 7 * this.size, duration: 110, yoyo: true, ease: 'Sine.out' });
  }

  /** Somebody with a favor to ask: they ask it, wait for it, or get it. It's kept once you've heard them out, so closing the game halfway means hearing it again. */
  private favor(id: Favor, who: Phaser.GameObjects.Image) {
    if (panelOpen() || this.fading) return;
    this.top.calm();
    const trip = theTrip()!;
    const waits = townWaits(trip, 'other');
    if (waits) return this.say(WAITS[waits]);
    const words = FAVOR_WORDS[id];
    const night = isNight(trip.half);
    const after = (now: Trip, line: string) => {
      saveTrip(now);
      this.news = line;
      this.scene.restart(); // without the mark, and with what's new in the street
    };
    if (trip.favors[id] === 'asked') return this.chat(who, { name: `favor: ${id}`, says: words.waits });
    if (trip.favors[id] === 'open') {
      const lines = words.asks.map((line, i) => (i < words.asks.length - 1 ? line : { line, replies: [{ say: words.reply, back: [words.asked] }] }));
      return converse(words.who.name, { them: words.who }, lines, night, () => after(hearFavor(theTrip()!, id), words.goal), 'See you');
    }
    converse(words.who.name, { them: words.who }, words.thanks, night, () => {
      const now = giveFavor(theTrip()!, id);
      saveTrip(now); // before the card, so that closing the game there loses nothing
      itemCard(words.card, night, () => after(now, words.after[night ? 'night' : 'day']));
    });
  }

  /** Notes float up from whatever plays music. They keep still for whoever asked their phone for less motion. */
  private tunes(x: number, y: number, size: number) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [i, note] of ['♪', '♫', '♪'].entries()) {
      const text = this.add.text(x + (i - 1) * 9 * size, y - (still ? (4 + i * 8) * size : 0), note, { fontFamily: 'Jost', fontStyle: '800', fontSize: `${Math.round(17 * size)}px`, color: '#ffd98a', stroke: '#3a2438', strokeThickness: 3 * size }).setOrigin(0.5).setDepth(1.5);
      if (still) continue;
      text.setAlpha(0);
      this.tweens.add({ targets: text, y: y - 34 * size, x: text.x + (i % 2 ? -8 : 8) * size, alpha: { from: 1, to: 0 }, duration: 2400, delay: i * 800, repeat: -1, ease: 'Sine.out' });
    }
  }

  /** A sculpture's googly eyes roll, a few times, and settle again. */
  private stir(it: Phaser.GameObjects.Image, l: Lounger, size: number) {
    if (it.getData('awake')) return;
    const still = it.texture.key;
    const key = `${still}-up`;
    const high = l.person!.tall;
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, sheet(64, high + 4, size, (g) => {
      g.translate(32, high);
      l.paint(g, true);
    }));
    it.setData('awake', true);
    for (let i = 0; i < 6; i++) this.time.delayedCall(i * 130, () => it.setTexture(i % 2 ? still : key).setData('awake', i < 5));
  }

  /** The roundabout at the road out: they go around it, the way traffic does, and never find the exit. */
  private goRound({ many, middle }: NonNullable<TownLook['road']['rounds']>, x: number, y: number, p: Palette, night: boolean, open: boolean) {
    const k = this.size;
    const depth = y / this.scale.height;
    for (const key of ['middle', 'round']) if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas('middle', sheet(70, 56, k, (g) => {
      g.translate(35, 48);
      middle(g, p, night);
    }));
    this.add.image(x, y, 'middle').setOrigin(0.5, 48 / 56).setDepth(depth);
    if (open) return;
    this.textures.addCanvas('round', sheet(24, 30, k, (g) => {
      g.scale(0.5, 0.5);
      g.translate(24, 34);
      paintZombie(g, p, false);
    }));
    const them = Array.from({ length: many }, () => this.add.image(x, y, 'round').setOrigin(0.5, 0.92));
    const step = (turn: number) => them.forEach((z, i) => {
      const a = (turn + (i + (i % 2) * 0.28) / many) * Math.PI * 2; // not quite evenly: some are catching up
      const near = -Math.sin(a);
      z.setPosition(x + Math.cos(a) * 49 * k, y + near * 11.5 * k).setScale(0.92 + near * 0.12).setDepth(depth + near * 0.002).setAngle(Math.sin(turn * 260 + i * 2) * 5);
    });
    step(0);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.tweens.addCounter({ from: 0, to: 1, duration: 34000, repeat: -1, onUpdate: (tw) => step(tw.getValue()!) });
  }

  /** You tapped somebody in the street who sells something. */
  private stall(s: Stall) {
    if (panelOpen() || this.fading) return;
    this.top.calm();
    const waits = townWaits(theTrip()!, 'other');
    if (waits) return this.say(WAITS[waits]);
    openStall(s, this.nextLine, () => this.recount());
  }

  /** You tapped a sea lion: up goes its head, and it barks at you. */
  private bark(lounger: Phaser.GameObjects.Image, l: Lounger, size: number) {
    if (panelOpen() || this.fading || lounger.getData('awake')) return;
    const trip = theTrip()!;
    const night = isNight(trip.half);
    const lines = lookOf(trip).barks?.[night ? 'night' : 'day'];
    if (!lines) return;
    this.top.calm();
    this.say(this.nextLine('Sea lion', lines));
    play('bark', { vol: 0.8 });
    const asleep = lounger.texture.key;
    const key = `${asleep}-up`;
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, sheet(64, 38, size, (g) => {
      g.translate(32, 34);
      l.paint(g, true);
    }));
    lounger.setData('awake', true).setTexture(key);
    this.tweens.add({ targets: lounger, y: lounger.y - 7 * size, duration: 110, yoyo: true, repeat: 1, ease: 'Sine.out' });
    const word = this.add.text(lounger.x, lounger.y - 34 * size, night ? 'arf' : 'ARF!', { fontFamily: 'Jost', fontStyle: '800', fontSize: `${Math.round(Math.max(17 * size, 44))}px`, color: '#fff6dc', stroke: '#3a2438', strokeThickness: 10 }).setOrigin(0.5, 1).setDepth(3);
    word.x = Phaser.Math.Clamp(word.x, word.width / 2 + 8, this.scale.width - word.width / 2 - 8);
    this.tweens.add({ targets: word, y: word.y - 14 * size, alpha: { from: 1, to: 0 }, delay: 350, duration: 800, onComplete: () => word.destroy() });
    this.time.delayedCall(1100, () => lounger.setData('awake', false).setTexture(asleep));
  }

  /** Whoever is further down the street is in front, going by their feet. */
  private sortHero() {
    this.hero.setDepth((this.hero.y + 36 * this.size) / this.scale.height);
  }

  /** Something waits for you there. For Dad on the radio at camp: the same "!" and rings as over the radio itself. */
  private beckon(x: number, y: number, size: number): Phaser.GameObjects.GameObject[] {
    const all: Phaser.GameObjects.GameObject[] = [];
    for (const delay of [0, 800]) {
      const ring = this.add.circle(x, y, size * 0.4).setStrokeStyle(size * 0.06, 0xd9573f).setAlpha(0).setDepth(2);
      all.push(ring);
      this.tweens.add({ targets: ring, scale: { from: 0.6, to: 2 }, alpha: { from: 0.95, to: 0 }, duration: 1600, delay, repeat: -1, ease: 'Sine.out' });
    }
    const key = `calling${Math.round(x)}`;
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, sheet(40, 40, size / 50, (g) => {
      g.translate(20, 18);
      paintBubble(g, true);
    }));
    const bubble = this.add.image(x + size * 0.35, y - size * 0.45, key).setDepth(2);
    this.tweens.add({ targets: bubble, y: bubble.y - size * 0.1, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return [...all, bubble];
  }

  private header() {
    return tripHead(this, TOWNS[theTrip()!.town].name, 'poster');
  }

  private roadName() {
    const trip = theTrip()!;
    return lookOf(trip).street.road.name + (roadOpen(trip) || !knowsGoals(trip) ? '' : ` ${goalsDone(trip)}/${milestones(trip).length}`);
  }

  /** After a milestone: the count goes up, and if it was the last one, the road opens, or someone goes to clear it. */
  private progress() {
    this.road.textContent = this.roadName();
    this.openRoad();
  }

  /** Shows the card once, whichever milestone came last. What blocked it is still there behind it, and gone when it closes. */
  private openRoad() {
    const trip = theTrip()!;
    if (!roadOpen(trip) || hasOpened(trip)) return;
    if (lookOf(trip).road.ready) {
      const waits = townWaits(trip, 'road');
      if (waits) this.say(WAITS[waits]);
      else if (!this.ready) this.scene.restart(); // with whoever clears it at the road
      return;
    }
    const { opened } = lookOf(trip).road;
    if (opened) itemCard(opened, isNight(trip.half), () => {
      change({ opened: true });
      this.scene.restart();
    });
  }

  /** What stands outside the garage, with this many jobs done. */
  private parkedAt(done: number) {
    const trip = theTrip()!;
    const look = lookOf(trip);
    const { w, h, scale, paint } = (look.mechanic as Exclude<TownLook['mechanic'], ShutGarage>).parked;
    const key = `parked${trip.town}-${done}${trip.fitted.join('')}`;
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, sheet(w, h, scale * this.size, (g) => paint(g, look.palette(isNight(trip.half)), done, trip.fitted)));
    return key;
  }

  private say(text: string, who = '') {
    this.top.say(text, { who });
  }

  // First drafts of these lines: Matt hasn't approved them yet
  private visit(slot: Slot, x: number, y: number) {
    if (panelOpen() || this.fading) return;
    this.top.calm();
    const trip = theTrip()!;
    const night = isNight(trip.half);
    const mid = this.scale.width / 2;
    if (slot !== 'road') {
      this.hero.setFlipX(x < mid);
      this.tweens.killTweensOf(this.hero);
      this.tweens.add({ targets: this.hero, x: mid + Math.sign(x - mid) * 40, y: y - 10, duration: 350, ease: 'Sine.inOut', onUpdate: () => this.sortHero() });
    }
    if (slot === 'camp') {
      change({ place: 'camp' });
      return void this.scene.start('camp');
    }
    const waits = townWaits(trip, slot === 'road' ? slot : (lookOf(trip).street[slot].raid ?? 'other'));
    if (waits) return this.say(WAITS[waits]);
    if (slot === 'garage') return this.mechanic();
    if (slot === 'shop' && pitchWaits(trip)) return playPitch(lookOf(trip).shop.who, () => this.scene.restart());
    if (slot === 'shop') return lookOf(trip).shop.queue && !hasQueued(trip) ? standInLine(() => this.shop()) : this.shop();
    if (slot === 'wreck') return this.wreck();
    if (slot === 'road') {
      if (this.ready) return void this.scene.start(lookOf(trip).road.clears!.scene);
      if (roadOpen(trip)) return void this.scene.start('map');
      return openMilestones({
        onPack: () => {
          this.recount();
          this.say(lookOf(trip).road.packed);
          this.progress();
        },
        onMap: () => void this.scene.start('map'),
      });
    }
    const { raid: site, shut: closed = '' } = lookOf(trip).street[slot];
    if (!site || !siteOpen(trip, site)) return this.say(closed);
    const paid = trip.stash.food >= RAID_FOOD;
    const about = site === 'dance' ? DANCE_CARD[night ? 'night' : 'day'] : site === 'farm' ? FARM_CARD[night ? 'night' : 'day'] : site === 'brewery' ? BREWERY_CARD[night ? 'night' : 'day'] : site === 'video'
      ? night ? "It's dark, and more of them are about. A TV that's on lights up the room, and whoever hears it comes to watch. There's more in the returns bins by night." : "The last video store. Turn on a TV, and every zombie who hears it comes to watch. Don't stand in front of it. Car parts are in the returns bins."
      : site === 'workshop'
      ? night ? "It's dark, and more of them are about. Somebody's traps are all over the floor, but their reflectors shine." : "Lockers full of bike parts, and somebody's traps all over the floor. They work on you, and on zombies."
      : site === 'bookstore'
      ? night ? "It's dark, and more of them are browsing. The shelves on wheels still roll. There's more to find by night, and some of it is up on the high shelves." : 'Miles of books, and some of the shelves are on wheels. Push one to block their view, or pull one to see what it was hiding.'
      : site === 'museum'
      ? night ? "It's dark, and the zombie movie exhibit is still up. More of the wax figures aren't wax by night, but there's more in the cells, too." : "It was a jail, then a museum, with a zombie movie exhibit on when the real thing hit. Most of the figures are wax. The car parts are in the cells, and the key is at the front desk."
      : site === 'docks'
      ? night ? "It's dark, and the sea lions sleep like the dead. They'll hardly bark, but it takes food right under their noses to move one." : "Boats full of loot, and sea lions all over the planks. They bark at anyone who comes close, and zombies go to the noise. Food moves them."
      : site === 'cannery'
      ? night ? "It's dark, and more of them are about, but more of the crates are worth opening. Wait for a downpour before you make any noise." : "The good stuff is in crates nailed shut, and prying one open is loud. But when it pours, nobody hears a thing."
      : site === 'sawmill'
      ? `${night ? "It's dark, and the mill is packed with them." : 'The mill is packed with them.'} The big saw draws them all away, but only when the rain is light enough to hear it.`
      : site === 'grocery'
      ? night ? "It's dark, and more of them are up and about. The cans are harder to spot, but the stock room is better." : 'Most of them are asleep on their feet. Noise wakes them, so go quietly. Mostly food in here.'
      : night ? "It's dark. They're faster at night and there are more of them, but they can't see far, and there's better loot." : "They're slow by day, but they can spot you from far off.";
    const bait = site === 'docks' && trip.heads ? el('p', { text: `You're bringing ${trip.heads} fish ${trip.heads === 1 ? 'head' : 'heads'} for the sea lions.` }) : null;
    const wrens = site === 'workshop' ? onCard(trip, night) : null;
    // Moose is always with you by now, and knows what sea lions like. Until you've heard about it in the shop
    const who = pickMate(site, site === 'docks' && !knows(trip, 'heads') && trip.cumin < YOURS ? FISH_HEADS : null);
    const shut = panel({ gas: 'Gas station', grocery: 'Grocery', cannery: 'Cannery', sawmill: 'Sawmill', docks: 'The docks', museum: 'Film museum', bookstore: 'Bookstore', workshop: 'Bike workshop', video: 'Kindly Rewind', brewery: 'Brewery', farm: FARM_CARD.title, dance: DANCE_CARD.title }[site],
      el('p', { text: about }),
      site === 'grocery' && !trip.wins ? el('p', { text: 'New to this? The gas station is a better place to start.' }) : null,
      el('div', { class: 'notes' },
        el('p', { text: paid ? `Going takes ${RAID_FOOD} food and half a day.` : "You have no food, so you'd go hungry: one heart less. It takes half a day." }),
        site === 'sawmill' && !trip.crank ? el('p', { text: "The drawbridge's crank is locked in the office." }) : null,
        site === 'brewery' && !trip.kettle ? el('p', { text: BREWERY_CARD.kettle }) : null,
        site === 'farm' && !trip.panel ? el('p', { text: FARM_CARD.panel }) : null,
        site === 'dance' && !trip.carkey ? el('p', { text: DANCE_CARD.key }) : null,
        favorFor(trip, site) ? el('p', { text: FAVOR_WORDS[favorFor(trip, site)!].goal }) : null,
        wrens ? el('p', { text: wrens }) : null,
        trip.rested ? el('p', { text: "You're rested: one extra heart." }) : null,
        usesBatteries(trip) ? el('p', { text: 'Fresh batteries are in: you see farther.' }) : null,
        ...(packs(trip) ? [] : bringing(trip)).map((text) => el('p', { text })),
        packs(trip) && hasPick(trip) && night && !pickOf(trip).loops.includes('light') ? el('p', { text: PACK.DARK }) : null,
        bait),
      packs(trip) && hasPick(trip) ? beltRow(trip, () => {
        shut();
        this.pack(site);
      }) : null,
      who,
      button(packs(trip) && !hasPick(trip) ? 'Pack' : 'Go', () => {
        const t = theTrip()!;
        if (!needsBelt(t) && (!packs(t) || hasPick(t))) return this.leave(site);
        shut();
        if (needsBelt(t)) this.clank(() => this.pack(site));
        else this.pack(site);
      }), button('Not now', () => shut(), 'plain'));
  }

  private mechanic() {
    const trip = theTrip()!;
    const m = lookOf(trip).mechanic;
    if ('nobody' in m) {
      if (m.gives && stringWaits(trip)) {
        const { said, ...card } = m.gives;
        saveTrip(takeString(trip));
        return itemCard({ ...card, paint: paintSkein }, isNight(trip.half), () => {
          this.scene.restart(); // without the mark over the porch
          this.events.once('create', () => this.say(said));
        });
      }
      const lines = trip.wren === RIDDEN ? m.found : m.nobody[isNight(trip.half) ? 'night' : 'day'];
      return this.say(lines[this.visits++ % lines.length]);
    }
    if (!mechanicIn(trip.half)) return this.say(nextRepair(trip) || 'fits' in m ? m.shut : m.shutDone);
    const { parts } = trip.stash;
    const count = (n: number) => `${n} ${n === 1 ? 'part' : 'parts'}`;
    const turn = this.visits++;
    if ('fits' in m) {
      const ids = fittingsOf(trip);
      const states = ids.map((id) => fittingState(trip, id));
      const hellos = states.some((s) => s === 'short' || s === 'ready') ? m.talk : m.finished;
      return pickMenu(m.who, `You have ${count(parts)}`, ids.map((id, i) => {
        const state = states[i];
        const { offer, paint } = fitWords(m, id, trip);
        return {
          name: FITTINGS[id].name,
          price: state === 'done' ? 'Done' : count(FITTINGS[id].parts),
          line: state === 'done' ? m.already : state === 'short' ? `${offer.slice(0, -1)} ${m.short[turn % m.short.length].slice(1)}` : offer,
          paint,
          action: { done: 'Already done', short: 'Not enough parts', ready: 'Put it in' }[state],
          buy: state === 'ready' ? () => this.fitOut(id) : null,
        };
      }), Math.max(0, states.findIndex((s) => s !== 'done')), { hello: hellos[turn % hellos.length] });
    }
    pickMenu(m.who, `You have ${count(parts)}`, jobsOf(trip).map((r, i) => {
      const state = repairState(trip, i);
      return {
        name: r.name,
        price: state === 'done' ? 'Done' : count(r.parts),
        line: { done: nextRepair(trip) ? m.already : m.done[turn % m.done.length], later: m.later[i], short: `${m.wants[i].slice(0, -1)} ${m.short[turn % m.short.length].slice(1)}`, ready: m.offer[i] }[state],
        paint: m.cards[i],
        action: { done: 'Already done', later: 'Not yet', short: 'Not enough parts', ready: 'Fix it' }[state],
        buy: state === 'ready' ? () => this.fix() : null,
      };
    }), Math.min(jobsDone(trip), jobsOf(trip).length - 1));
  }

  private wreck() {
    const night = isNight(theTrip()!.half);
    const { title, about, finds } = lookOf(theTrip()!).wreck;
    const close = panel(title, el('p', { text: about }), el('p', { text: 'Searching it takes half a day. You always find one small thing: scrap, or sometimes food. Nothing bites.' }),
      button(night ? 'Search until morning' : 'Search until dark', () => {
        const trip = theTrip()!;
        const found = underTheSeats(trip);
        const lines = finds[found];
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
    const head = this.header();
    this.head.replaceWith(head);
    this.head = head;
  }

  /** Opens the shop, or puts it back up after you've bought something, with what they say about that, or what was in the crate. */
  private shop(bought: Ware | null = null, found?: string) {
    const trip = theTrip()!;
    if (!trip.shops.includes(trip.town)) change({ shops: enterShop(trip).shops });
    for (const o of this.shopMark) this.tweens.killTweensOf(o), o.destroy();
    this.shopMark = [];
    const night = isNight(trip.half);
    const { scrap, parts } = trip.stash;
    const s = lookOf(trip).shop;
    const hellos = shopHello(trip);
    const fresh = newGoods(trip);
    const unheard = s.fresh && fresh.length === OWN[trip.town].length;
    const hello = bought ? (found ?? s.sold[bought] ?? '') : unheard ? s.fresh![night ? 'night' : 'day'] : this.nextLine(`shop: ${hellos[0]}`, hellos);
    const stock = stockOf(trip);
    const purse = [`${scrap} scrap`, `${parts} ${parts === 1 ? 'part' : 'parts'}`, ...(trip.bottles ? [`${trip.bottles} extra ${trip.bottles === 1 ? 'bottle' : 'bottles'}`] : []), ...(trip.heads ? [`${trip.heads} fish ${trip.heads === 1 ? 'head' : 'heads'}`] : [])];
    // With all four there's only room for the bare list, on one line
    pickMenu(s.who, purse.length > 3 ? purse.join(' · ').replace('extra ', '') : `You have ${purse.join(' · ')}`, stock.map((id) => {
      const pitch = s.pitch[id]!;
      const state = wareState(trip, id);
      const swap = id === 'swap';
      return {
        name: pitch.name,
        tab: isGear(id) ? 'Gear' : 'Supplies',
        price: state === 'owned' ? 'Yours' : state === 'dark' ? 'After dark' : swap ? `for ${SWAP_SCRAP} scrap` : id === 'heads' ? `${HEADS} for ${WARES[id].scrap} scrap` : `${WARES[id].scrap} scrap`,
        // What it does, even when you can't have it: the button says why not
        line: state === 'dark' ? (pitch.dark ?? pitch.line) : state === 'full' ? (pitch.full ?? s.notNow.full) : !swap ? pitch.line : state === 'short' ? s.notNow.noParts : parts <= partsToGo(trip) ? s.swapNeeded : pitch.line,
        paint: GOODS[id],
        action: { owned: 'Already yours', dark: 'Only after dark', full: "Can't carry more", short: swap ? 'No parts to swap' : `You need ${WARES[id].scrap - scrap} more scrap`, ready: swap ? 'Swap it' : 'Buy it' }[state],
        buy: state === 'ready' ? () => this.purchase(id) : null,
        fresh: fresh.includes(id) ? () => change({ looked: hearOf(theTrip()!, id) }) : undefined,
      };
    }), Math.max(0, bought ? stock.indexOf(bought) : 0), { hello, night });
  }

  private purchase(id: Ware) {
    const before = theTrip()!;
    const got = buy(before, id);
    if (!got) return;
    saveTrip(got);
    this.recount();
    if (id === 'crate') return this.shop(id, this.unpacked(inCrate(before), before.crates));
    if (!isGear(id)) return this.shop(id);
    const { pitch, about } = lookOf(got).shop;
    itemCard({ name: pitch[id]!.name, ...about[id]!, paint: GOODS[id] }, isNight(got.half), () => {});
  }

  /** What was in the crate you just bought, and what they say about it. */
  private unpacked(prize: Prize, nth: number) {
    const words = lookOf(theTrip()!).shop.crate!;
    if (!prize) return words.duds[nth % words.duds.length];
    return prize.what === 'parts' ? words[prize.n > 1 ? 'parts' : 'part'] : words[prize.what];
  }

  /** Has something added to the car. */
  private fitOut(id: Fitting) {
    const m = lookOf(theTrip()!).mechanic;
    const got = fit(theTrip()!, id);
    if (!got || !('fits' in m)) return;
    const { paint, done } = fitWords(m, id, got);
    saveTrip(got);
    this.visits = 0;
    this.recount();
    this.say(done.said);
    itemCard({ name: FITTINGS[id].name, about: done.about, note: done.note, paint }, isNight(got.half), () => {
      this.parked?.setTexture(this.parkedAt(jobsDone(got)));
      this.tweens.add({ targets: this.parked, scale: 1.25, duration: 160, yoyo: true, ease: 'Sine.inOut' });
      this.progress();
    });
  }

  private fix() {
    const trip = theTrip()!;
    const m = lookOf(trip).mechanic;
    const fixed = repair(trip);
    if (!fixed || 'fits' in m || 'nobody' in m) return;
    saveTrip(fixed);
    this.visits = 0;
    this.recount();
    const i = jobsDone(trip);
    this.say(m.fixed[i]);
    itemCard({ name: jobsOf(trip)[i].name, about: m.about[i], note: `${m.vehicle}: ${i + 1} of ${jobsOf(trip).length} repairs done`, paint: m.cards[i] }, isNight(fixed.half), () => {
      this.parked?.setTexture(this.parkedAt(i + 1));
      this.tweens.add({ targets: this.parked, scale: 1.25, duration: 160, yoyo: true, ease: 'Sine.inOut' });
      this.progress();
    });
  }
}
