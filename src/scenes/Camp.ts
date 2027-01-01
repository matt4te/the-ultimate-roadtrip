// The camp outside the town you're in: your home base, to walk around by day and by night. What it looks like is in src/towns/.
import Phaser from 'phaser';
import { grain, paintHero, paintMoose, paintMooseAsleep, paintMooseInBasket, paintTarp, sheet, type Palette } from '../art.ts';
import { ON_BOOK, paintBookFlat } from '../bookstore.ts';
import { ON_KETTLE, paintKettleAtCamp } from '../brewery.ts';
import { carRuns, openStill } from '../still.ts';
import { paintStill } from '../still-art.ts';
import { KETTLE_WORDS, STILL_WORDS } from '../talks/still.ts';
import { canBrew, canBuildStill, stillState } from '../rules/still.ts';
import { canBuildSuv, canGetIn, carGoes, isQuiet, keyHome, panelLeans } from '../rules/suv.ts';
import { askIn, itRuns, openSuv, showSuv, tryKey } from '../suv.ts';
import { paintEverybody, paintSuv } from '../suv-art.ts';
import { paintLeaning } from '../farm.ts';
import { AFTER, SOLAR_WORDS, SUV_WORDS } from '../talks/suv.ts';
import { openBench } from '../bench.ts';
import { paintWorkbench } from '../bench-art.ts';
import { lightFire, paintFirePit } from '../campfire.ts';
import { CUMIN, DOG_BY_DAY, DOG_BY_NIGHT } from '../cumin.ts';
import { paintCumin, paintCuminSide } from '../cumin-art.ts';
import { fittingsOf, fittingState, helmetOn, jobsDone, nextRepair, type Fitting } from '../rules/bike.ts';
import { openFriend, paintBubble } from '../friends.ts';
import { tripHead } from '../hud.ts';
import { BY_DAY, BY_NIGHT, IN_BASKET, MOOSE } from '../moose.ts';
import { wearBelt } from '../pack.ts';
import { playCall } from '../radio.ts';
import { paintPegged } from '../postcard-art.ts';
import { openPostcards } from '../postcards.ts';
import { addRain } from '../rain.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { asleepOnBook, hasBook } from '../rules/book.ts';
import { daysLate, hasTape, lateFee, tapeAt } from '../rules/tape.ts';
import { OVERDUE } from '../towns/bend.ts';
import { paintTape } from '../towns/bend-art.ts';
import { holds, nextCall, onRadio, signWaits, tuneIn } from '../rules/calls.ts';
import { giftWaits, hasBench } from '../rules/bench.ts';
import { isNight, isUsable, keepBack, STEP, step, thingAt, type Camp as Place, type Dir, type Spot, type Thing, type Usable } from '../rules/camp.ts';
import { dogSeat, YOURS } from '../rules/cumin.ts';
import { canTalk, isReady, leftTonight } from '../rules/friends.ts';
import { hasStreet, TOWNS } from '../rules/journey.ts';
import { PARTS, PIECES } from '../rules/look.ts';
import { restsAt, seat, WON_OVER, type Rest } from '../rules/moose.ts';
import { newLoot, wantsTip } from '../rules/tips.ts';
import { byWren, errandDue, ranErrand } from '../rules/errands.ts';
import { nearness, sawScene, sceneDue, sitBy } from '../rules/together.ts';
import { firstMorning, firstNight } from '../rules/travel.ts';
import { campOf, chargesTonight, sleep, SLEEP_FOOD } from '../rules/trip.ts';
import { benchAt, RIDDEN, workbenchAt } from '../rules/wren.ts';
import { askedToSettle, change, practising, saveTrip, savingFails, theTrip } from '../save.ts';
import { settle, type Settling } from '../settle.ts';
import { ambience, goOn, music, play } from '../sound.ts';
import type { Loop } from '../sounds.ts';
import { Swipes } from '../swipe.ts';
import { showLoot, showTip } from '../tips.ts';
import { campNow, lookOf } from '../towns/index.ts';
import { openMaker } from '../maker.ts';
import { morning } from '../talks/left.ts';
import { BENCH } from '../talks/bench.ts';
import { SCENES } from '../talks/together.ts';
import { ERRANDS, WAITS } from '../talks/errands.ts';
import { paintShoe, paintStick, playErrand } from '../errands.ts';
import { paintBall, playTogether } from '../together.ts';
import { button, el, panel, panelOpen, setNight, show } from '../ui.ts';
import { AT_CAMP, everyday, openWren, wantsYou } from '../wren.ts';
import { paintLooseWrench, paintTallBike, paintToolboxAtCamp, paintWren, paintWrenAtCamp } from '../wren-art.ts';

const STEP_MS = 130;
const HOLD_MS = 90; // the pause between steps while a swipe is held

export class Camp extends Phaser.Scene {
  private place!: Place;
  private at!: Spot;
  private hero!: Phaser.GameObjects.Image;
  private dark: Phaser.GameObjects.Image | null = null;
  private swipes!: Swipes;
  private busy = false;
  private next: Dir | null = null; // a swipe made during a step waits for it
  private tile = 0;
  private corner = { x: 0, y: 0 };
  private top!: Readouts;
  private head!: HTMLElement;
  private moose: Spot | null = null; // where he is, if he's here: on a tile of his own, or on the bike's or the car's
  private cumin: Spot | null = null; // where Cumin is, once he's yours
  private wren: Spot | null = null; // where Wren has put her toolbox, once she has moved in
  private bench: Spot | null = null; // and her workbench, from Bend on
  private benches = 0; // how often you've been to that
  private still: Spot | null = null; // the copper kettle from Bend's brewery, and then the still she makes of it
  private dials = 0; // how often you've tried the radio since it went quiet
  private bongs = 0; // what's been said about it
  private drawStill = () => {}; // shows it as it is now
  private kettled = -1; // the half-day Wren last brought up the kettle by herself
  private carPic: Phaser.GameObjects.Image | null = null;
  private covers: Phaser.GameObjects.Image[] = []; // the other car, under its sheet, or what's left of yours
  private crew: Phaser.GameObjects.Image[] = []; // everybody who gets in the new one, and the radio
  private glow: { setVisible(on: boolean): unknown }[] = []; // the radio's
  private keyed = -1; // the half-day Wren last asked for its key by herself
  private starting = false; // the car is, for the first time in a while, or something else plays that taps wait for
  private benchMade = () => {}; // shows what's new after it
  private wrenBubble = () => {}; // and whether she wants to talk
  private rest: Rest = 'open';
  private asleep = false; // he's on the book from Portland
  private book: Spot | null = null; // where that lies: under him, or on its own while he's in the basket
  private tape: Spot | null = null; // overdue, from Bend's video store
  private taped = 0; // how often you've looked at it
  private radio!: Phaser.GameObjects.Image;
  private signal: Phaser.GameObjects.GameObject[] = []; // what shows there's something to hear
  private said = 0; // how many things he has said
  private arriving: { news: string } | null = askedToSettle ? { news: '' } : null; // you're just finding this place. Kept if the screen changes size
  private barked = 0; // and how many Cumin has
  private asked = 0; // how often you've been to see Wren
  private ball: { foot: Spot; play: () => void } | null = null; // he and Moose have a scene for you
  private loose: { foot: Spot; play: () => void } | null = null; // a wrench: Wren has one with the two of them
  private together: { tap: () => void } | null = null; // one of those, while it plays
  private settling: Settling | null = null; // the scene of that, while it plays

  constructor() {
    super('camp');
  }

  /** `news`: what to say first, when you've just got here. `settle`: first show how you found the place. `built`: what Wren has just finished, to point it out. `goes`: the panel is on the sidecar, and she's about to turn the key. */
  create({ news = '', settle: found = false, built, goes = false }: { news?: string; settle?: boolean; built?: Fitting; goes?: boolean }) {
    this.scene.settings.data = {}; // said once: the scene starts again after a sleep
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const look = lookOf(trip);
    const p = look.palette(night);
    this.place = campOf(trip);
    this.at = trip.at;
    this.busy = false;
    this.next = null;
    this.ball = this.loose = this.together = null;
    this.starting = false;
    const waiting = found || this.arriving ? null : sceneDue(trip, SCENES.length);
    const errand = found || this.arriving || look.rain ? null : errandDue(trip, SCENES.length); // in the rain, Moose stays under cover
    if (found) this.arriving = { news };
    setNight(night);

    // ---- The page parts first: the board fits below them ----
    const head = tripHead(this, look.camp.title, look.camp.view ? 'open' : '');
    this.head = head;
    this.top = readouts(head);
    show(this.top.all);
    this.say(savingFails() ? "This browser isn't letting the game save. A private window can cause that." : news || (signWaits(trip) ? "The radio's crackling: tap it to listen."
      : nextCall(trip) === 'wren' ? AT_CAMP.HERE
      : nextCall(trip) === 'canoe' ? SOLAR_WORDS.CRACKLES
      : nextCall(trip) ? "The radio's crackling. Dad has something to say."
      : giftWaits(trip) ? BENCH.WAITS
      : stillState(trip) === 'ready' ? (trip.fueled ? STILL_WORDS.READY_JARS : STILL_WORDS.READY)
      : canBuildStill(trip) ? KETTLE_WORDS.WAITS
      : canBuildSuv(trip) ? SUV_WORDS.WAITS
      : canGetIn(trip) ? SUV_WORDS.WAITING
      : trip.wren === RIDDEN && fittingsOf(trip).includes('solar') && fittingState(trip, 'solar') === 'ready' ? SOLAR_WORDS.WAITS
      : waiting !== null ? 'Cumin has found a ball, and he keeps looking at Moose. Tap the ball to see what happens.'
      : errand !== null ? WAITS[errand] : 'Swipe to take a step, and hold to keep walking. Walk into things to use them, or tap the tent, radio or road sign.').replace('the tent', look.camp.home ? 'the potato' : 'the tent'));

    const w = this.scale.width;
    const perPx = w / this.scale.displaySize.width;
    const space = this.top.space();
    const top = (space.top + 10) * perPx;
    const bottom = space.bottom * perPx;
    const { w: cols, h: rows } = this.place;
    const { view } = look.camp;
    this.tile = Math.floor(Math.min((w - 32) / cols, (bottom - top) / (rows + (view ? 1 : 0)))); // a view needs some height
    const t = this.tile;
    this.corner = { x: Math.round((w - t * cols) / 2), y: Math.round(view ? bottom - t * rows : top + (bottom - top - t * rows) / 2) };

    // ---- The board ----
    this.cameras.main.setBackgroundColor(p.edge);
    const k = t / 50;
    const make = (key: string, cw: number, ch: number, paint: (g: CanvasRenderingContext2D) => void) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, sheet(cw, ch, k, paint));
    };
    make('floor', cols * 50, rows * 50, (g) => {
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          g.fillStyle = (x + y) % 2 ? p.floor : p.floor2;
          g.fillRect(x * 50, y * 50, 50, 50);
        }
      look.camp.floor?.(g, this.place, p, trip.seed);
      grain(g, cols * 50, rows * 50, 1.4);
    });
    this.add.image(this.corner.x, this.corner.y, 'floor').setOrigin(0);
    if (view) {
      const foot = this.corner.y + t * 0.62;
      make('view', w / k, foot / k, (g) => {
        view(g, w / k, foot / k, p, night, top / k);
        grain(g, w / k, foot / k, 1.4);
      });
      this.add.image(0, 0, 'view').setOrigin(0).setDepth(100.5); // the dark around you doesn't reach it
    }
    if (look.camp.beyond) {
      const { height: h } = this.scale;
      make('beyond', w / k, h / k, (g) => {
        look.camp.beyond!(g, w / k, h / k, p, top / k, { x: this.corner.x / k, y: this.corner.y / k, w: cols * 50, h: rows * 50 });
        grain(g, w / k, h / k, 1.4);
      });
      this.add.image(0, 0, 'beyond').setOrigin(0).setDepth(-2);
    }
    // What belongs to each thing, to bring it in later when you're just settling in
    const things = new Map<Thing | 'moose' | 'cumin' | 'wren', (Phaser.GameObjects.Image | Phaser.GameObjects.Arc)[]>();
    const keep = <T extends Phaser.GameObjects.Image | Phaser.GameObjects.Arc>(thing: Thing | 'moose' | 'cumin' | 'wren', o: T) => {
      things.set(thing, [...(things.get(thing) ?? []), o]);
      return o;
    };
    const { trees = 1, home } = look.camp;
    for (const thing of new Set(this.place.cells.filter((c): c is Thing => !!c && c !== 'car' && c !== 'spud'))) // the potato is all one picture, with its door
      for (let kind = 0; kind < (thing === 'tree' ? trees : 1); kind++)
        make(kind ? thing + kind : thing, ...(thing === 'tent' && home ? [home.w, home.h] as const : [60, 70] as const), (g) => {
          if (thing === 'tent' && home) g.translate(home.x, home.y);
          else g.translate(30, 40);
          if (thing === 'fire') paintFirePit(g, p, night);
          else if (trip.suv && look.camp.left && (thing === 'coverL' || thing === 'coverR')) look.camp.left(g, thing, p, night);
          else look.camp.thing(g, thing, p, night, trip.bike, kind);
          if (thing === 'tent' && !(home && this.arriving)) paintPegged(g, trip.stops.length, look.rain, home?.cards); // not on what was here before you
        });
    this.place.cells.forEach((thing, i) => {
      if (!thing || thing === 'car' || thing === 'spud') return;
      const s = { x: i % cols, y: Math.floor(i / cols) };
      const { x, y } = this.middle(s);
      const kind = thing === 'tree' ? ((s.x * 73 + 11) * (s.y * 37 + 5) >> 3) % trees : 0;
      const o = keep(thing, this.add.image(x, y, kind ? thing + kind : thing).setOrigin(...(thing === 'tent' && home ? [home.x / home.w, home.y / home.h] as const : [0.5, 40 / 70] as const)).setDepth(s.y));
      if (thing === 'radio') this.radio = o;
    });
    this.carPic = null;
    const c = this.place.cells.indexOf('car');
    if (c >= 0 && look.camp.car) {
      const draw = (key: string, lit: boolean) => make(key, 140, 136, (g) => {
        g.translate(68, 114);
        if (trip.wren === RIDDEN && !trip.fitted.includes('sidecar')) {
          // Her bike leans on the hood, for now
          g.save();
          g.translate(32, -2);
          g.rotate(-0.2);
          paintTallBike(g, p);
          g.restore();
        }
        look.camp.car!.paint(g, p, jobsDone(trip), trip.fitted, false, trip.suv ? (lit ? 'lit' : 'dark') : undefined);
      });
      draw('car', carGoes(trip) && !goes);
      if (goes) draw('car-lit', true);
      const { x, y } = this.middle({ x: c % cols, y: Math.floor(c / cols) });
      this.carPic = keep('car', this.add.image(x + t / 2, y, 'car').setOrigin(68 / 140, 96 / 136).setDepth(Math.floor(c / cols)));
      if (night && carGoes(trip) && !goes) this.shineOut(things);
    }
    if (panelLeans(trip)) {
      // Against the tent, or against the car if that hides the tent
      const i = this.place.cells.indexOf('tent');
      const hidden = this.place.cells[i + cols] === 'car' && !!this.carPic;
      const s = { x: i % cols, y: Math.floor(i / cols) };
      const { x, y } = hidden ? this.carPic! : this.middle(s);
      make('leaning', 40, 32, (g) => {
        g.translate(19, 27);
        paintLeaning(g, p);
      });
      keep('tent', this.add.image(x + t * (hidden ? -0.05 : 0.32), y + t * 0.46, 'leaning').setOrigin(19 / 40, 27 / 32).setDepth(s.y + (hidden ? 1.06 : 0.06)));
    }
    make('hero', 44, 56, (g) => {
      g.translate(22, 32);
      paintHero(g, trip.look);
      wearBelt(g, trip);
    });
    this.still = stillState(trip) && this.place.back ? this.place.back : null;
    if (this.still) this.bringStill(make, keep, this.still, p, night);
    this.moose = this.cumin = this.wren = this.bench = null;
    this.rest = 'open';
    this.book = null;
    this.asleep = asleepOnBook(trip);
    const seats = keepBack(this.place); // nobody sits behind the car, if it pulls something
    if (trip.moose >= WON_OVER) {
      const { level } = trip.friends.moose;
      const on = (i: number) => ({ x: i % cols, y: Math.floor(i / cols) });
      // Nearer to Cumin as time goes on. Nobody may ever mention it
      const near = this.arriving ? 0 : nearness(trip);
      this.rest = restsAt(trip, level, look.rain, c >= 0 && !!look.camp.car?.moose, near || Number(this.asleep)); // he gives up the basket for the book too
      this.moose = this.rest === 'basket' ? on(this.place.cells.indexOf('bike')) : this.rest === 'car' ? on(c) : seat(seats, this.at, level);
      this.asleep &&= this.onOwnTile; // in a car, out of the rain, the book is packed away
      if (hasBook(trip) && this.rest === 'basket') this.book = seat(seats, this.at, level);
      let lean = 0;
      if (trip.cumin >= YOURS) {
        this.cumin = dogSeat(seats, this.at, this.onOwnTile ? this.moose : this.book);
        if (near && this.rest === 'open' && this.moose && this.cumin) {
          this.moose = sitBy(seats, this.at, this.cumin, this.moose, near);
          if (near === 3 && this.moose.y === this.cumin.y) lean = Math.sign(this.cumin.x - this.moose.x) * t * 0.1;
        }
      }
      if (hasBook(trip) && this.onOwnTile) this.book = this.moose;
      if (this.book) {
        make('book', 64, 80, (g) => {
          g.translate(32, 50);
          paintBookFlat(g);
        });
        const { x, y } = this.middle(this.book);
        keep('tent', this.add.image(x + lean, y, 'book').setOrigin(0.5, 50 / 80).setDepth(this.book.y + 0.05)); // it's unpacked with the tent
      }
      if (this.moose) {
        const m = this.middle(this.moose);
        m.x += lean;
        if (this.rest === 'car') {
          // Laid over the car's own picture
          make('moose', 140, 90, (g) => {
            g.translate(68, 68);
            look.camp.car!.moose!(g, p, jobsDone(trip));
          });
          keep('moose', this.add.image(m.x + t / 2, m.y, 'moose').setOrigin(68 / 140, 50 / 90).setDepth(this.moose.y + 0.1));
        } else {
          const paint = (key: string, asleep: boolean) => make(key, 64, 80, (g) => {
            g.translate(32, 50);
            g.save();
            if (this.book && this.onOwnTile) g.translate(0, asleep ? 0 : -5); // up on the book
            if (this.rest === 'basket') paintMooseInBasket(g, p);
            else if (asleep) paintMooseAsleep(g);
            else paintMoose(g);
            g.restore();
            if (this.rest === 'tarp') paintTarp(g, p);
          });
          paint('moose', this.asleep);
          if (this.asleep) paint('moose-up', false); // for a scene with Cumin
          keep('moose', this.add.image(m.x, m.y, 'moose').setOrigin(0.5, 50 / 80).setDepth(this.moose.y + 0.1));
        }
        // A bubble when he wants to talk, and a "!" when he has something to tell you
        const ready = isReady(trip, 'moose');
        if (!holds(trip, 'moose') && !holds(trip, 'canoe') && (ready || canTalk(trip, 'moose'))) {
          make('bubble', 40, 40, (g) => {
            g.translate(20, 18);
            paintBubble(g, ready);
          });
          const [bx, by] = { basket: [0.7, 1.2], car: [0.3, 1.25], tarp: [0.42, 1.2], open: this.asleep ? [0, 0.72] : [0.42, 0.86] }[this.rest];
          const b = keep('moose', this.add.image(m.x + t * bx, m.y - t * by, 'bubble').setDepth(102));
          this.tweens.add({ targets: b, y: b.y - t * 0.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        }
      }
    }
    if (this.cumin) {
      const bed = look.camp.dogBed;
      const naps = !!bed && waiting === null && errand === null; // not while he has a ball for Moose, or Wren needs him
      make('cumin', 80, 76, (g) => {
        g.translate(40, 48);
        if (bed) g.translate(0, 3); // down in it
        paintCumin(g, night ? 'scared' : naps ? 'asleep' : 'happy', helmetOn(trip));
      });
      const c = this.middle(this.cumin);
      if (bed)
        for (const front of [false, true]) {
          const key = front ? 'dog-bed-front' : 'dog-bed';
          make(key, 64, 60, (g) => {
            g.translate(32, 25);
            bed(g, night, front);
          });
          keep('cumin', this.add.image(c.x, c.y, key).setOrigin(0.5, 25 / 60).setDepth(this.cumin.y + (front ? 0.12 : 0.08)));
        }
      const dog = keep('cumin', this.add.image(c.x, c.y, 'cumin').setOrigin(0.5, 48 / 76).setDepth(this.cumin.y + 0.1));
      const over: Phaser.GameObjects.Image[] = (things.get('moose') ?? []).slice(1) as Phaser.GameObjects.Image[];
      const ready = isReady(trip, 'cumin');
      if (!holds(trip, 'canoe') && (ready || canTalk(trip, 'cumin'))) {
        make('cumin-bubble', 40, 40, (g) => {
          g.translate(20, 18);
          paintBubble(g, ready);
        });
        const b = keep('cumin', this.add.image(c.x + t * 0.46, c.y - t * 0.92, 'cumin-bubble').setDepth(102));
        this.tweens.add({ targets: b, y: b.y - t * 0.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        over.push(b);
      }
      const cat = things.get('moose')?.[0] as Phaser.GameObjects.Image | undefined;
      if (waiting !== null && cat) this.bringBall(make, dog, cat, over, SCENES[waiting]);
    }
    if (trip.wren === RIDDEN) {
      this.wren = benchAt(seats, this.at, [this.moose, this.cumin, this.book].filter((s) => s !== null));
      make('wren', 84, 84, (g) => {
        g.translate(36, 52);
        paintWrenAtCamp(g, night);
      });
      const s = this.middle(this.wren);
      keep('wren', this.add.image(s.x, s.y, 'wren').setOrigin(36 / 84, 52 / 84).setDepth(this.wren.y + 0.1));
      if (night) {
        const lamp = keep('wren', this.add.circle(s.x + t * 0.48, s.y + t * 0.02, t * 0.42, 0xffcf73, 0.2).setDepth(101));
        this.tweens.add({ targets: lamp, alpha: 0.5, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      // A bubble when she wants to talk, and a "!" when it matters
      let shows: '' | 'wren-talk' | 'wren-wants' = '';
      let bubble: Phaser.GameObjects.Image | null = null;
      this.wrenBubble = () => {
        if (this.starting) return void bubble?.setVisible(false);
        const now = theTrip()!;
        const wants = wantsYou(now) ? 'wren-wants' : canTalk(now, 'wren') && !holds(now, 'canoe') ? 'wren-talk' : '';
        if (wants === shows || !wants) return; // once you've talked, the scene starts again
        shows = wants;
        make(wants, 40, 40, (g) => {
          g.translate(20, 18);
          paintBubble(g, wants === 'wren-wants');
        });
        if (bubble) return void bubble.setTexture(wants);
        bubble = keep('wren', this.add.image(s.x + t * 0.2, s.y - t * 0.86, wants).setDepth(102));
        this.tweens.add({ targets: bubble, y: bubble.y - t * 0.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      };
      this.wrenBubble();
    }
    if (this.wren && hasBench(trip)) {
      const others = [this.moose, this.cumin, this.book].filter((s) => s !== null);
      this.bench = workbenchAt(seats, this.at, this.wren, others);
    }
    if (this.bench) {
      const s = this.middle(this.bench);
      const draw = () => make('workbench', 70, 80, (g) => {
        g.translate(35, 50);
        paintWorkbench(g, p, night, theTrip()!.gadgets);
      });
      draw();
      const pic = keep('wren', this.add.image(s.x, s.y, 'workbench').setOrigin(0.5, 50 / 80).setDepth(this.bench.y + 0.1));
      let mark: Phaser.GameObjects.Image | Phaser.GameObjects.Arc | null = null;
      if (giftWaits(trip)) {
        make('bench-bubble', 40, 40, (g) => {
          g.translate(20, 18);
          paintBubble(g, true);
        });
        mark = keep('wren', this.add.image(s.x - t * 0.3, s.y - t * 0.6, 'bench-bubble').setDepth(102));
        this.tweens.add({ targets: mark, y: s.y - t * 0.68, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      // Without starting the scene again, so nobody moves
      this.benchMade = () => {
        this.newHead();
        pic.setTexture('__DEFAULT');
        draw();
        pic.setTexture('workbench').setOrigin(0.5, 50 / 80);
        mark?.setVisible(false);
        this.wrenBubble(); // building something brings her closer
      };
    }
    // Last, so that it never takes anybody's place
    this.tape = hasTape(trip) && !this.arriving ? tapeAt(seats, this.at, this.wren, [this.moose, this.cumin, this.book, this.bench].filter((s) => s !== null)) : null;
    if (this.tape) {
      make('tape', 50, 60, (g) => {
        g.translate(25, 30);
        paintTape(g, night);
      });
      const { x, y } = this.middle(this.tape);
      this.add.image(x, y, 'tape').setDepth(this.tape.y + 0.05);
    }
    if (errand !== null && this.wren && this.moose && this.cumin) this.bringWrench(make, seats, things, ERRANDS[errand]);
    this.covers = (['coverL', 'coverR'] as const).flatMap((c) => (things.get(c) ?? []) as Phaser.GameObjects.Image[]);
    this.crew = (['moose', 'cumin', 'wren', 'radio'] as const).flatMap((who) => ((things.get(who) ?? []) as Phaser.GameObjects.Image[]).filter((o, i) => (who === 'radio' ? !i : o.texture?.key === who))); // without beds and bubbles
    // It's built, and it's waiting for you. Before that, Wren has the bubble
    this.glow = (things.get('radio') ?? []).slice(1);
    const about = !this.arriving && canGetIn(trip) ? this.carPic : null;
    if (about) {
      make('suv-bubble', 40, 40, (g) => {
        g.translate(20, 18);
        paintBubble(g, true);
      });
      const mark = this.add.image(about.x - t * 0.2, about.y - t * 1.3, 'suv-bubble').setDepth(102);
      this.tweens.add({ targets: mark, y: mark.y - t * 0.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    const shown = built && things.get(built === 'helmet' ? 'cumin' : 'car')?.[0];
    if (shown) this.tweens.add({ targets: shown, scale: 1.2, duration: 180, delay: 120, yoyo: true, ease: 'Sine.inOut' });
    const m = this.middle(this.at);
    this.hero = this.add.image(m.x, m.y, 'hero').setOrigin(0.5, 32 / 56).setDepth(this.at.y + 0.5);

    this.dark = null;
    if (night) {
      if (!this.textures.exists('dark'))
        this.textures.addCanvas('dark', sheet(1024, 1024, 1, (g) => {
          const c = g.createRadialGradient(512, 512, 20, 512, 512, 341);
          c.addColorStop(0, 'rgba(255,190,100,.18)');
          c.addColorStop(0.16, 'rgba(120,80,90,.12)');
          c.addColorStop(0.36, 'rgba(24,18,52,.72)');
          c.addColorStop(1, 'rgba(24,18,52,.8)');
          g.fillStyle = c;
          g.fillRect(0, 0, 1024, 1024);
        }));
      this.dark = this.add.image(m.x, m.y, 'dark').setDisplaySize(t * 39, t * 39).setDepth(100);
      // Lights that show from afar
      this.place.cells.forEach((thing, i) => {
        if (thing !== 'tent' && (thing !== 'radio' || isQuiet(trip))) return;
        const s = this.middle({ x: i % cols, y: Math.floor(i / cols) });
        const glow = keep(thing, this.add.circle(s.x + t * 0.14, s.y, t * 0.42, 0xffcf73, 0.2).setDepth(101));
        this.tweens.add({ targets: glow, alpha: 0.5, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      });
    }

    this.signal = [];
    if (!this.arriving) this.showSignal(make);
    if (look.rain) addRain(this, 50, night);
    const pit = this.place.cells.indexOf('fire');
    const light = () => night && pit >= 0 && lightFire(this, make, t, this.middle({ x: pit % cols, y: Math.floor(pit / cols) }));
    if (!this.arriving) light(); // or once you've set up
    ambience(this, this.loops());
    music('camp', night);

    this.swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, (d) => (this.busy ? (this.next = d) : this.move(d)), (x, y) => this.tap(x * perPx, y * perPx));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.swipes.destroy());

    this.settling = null;
    if (goes) return this.itGoes(news);
    if (!this.arriving) return wantsTip(trip, 'camp') ? showTip('camp') : showLoot(newLoot(trip));
    const after = this.arriving.news;
    if (trip.moose >= WON_OVER)
      make('walking', 60, 80, (g) => {
        g.translate(30, 50);
        paintMoose(g);
      });
    if (this.cumin)
      make('walking-dog', 80, 76, (g) => {
        g.translate(40, 48);
        paintCumin(g, night ? 'scared' : 'happy', helmetOn(trip));
      });
    if (this.wren)
      make('walking-wren', 60, 84, (g) => {
        g.translate(30, 52);
        paintWren(g);
      });
    if (this.wren && trip.fitted.includes('sidecar') && look.camp.car)
      make('car-riding', 140, 148, (g) => { // as the car's own picture, with room for her on top
        g.translate(68, 126);
        look.camp.car!.paint(g, p, jobsDone(trip), trip.fitted, true, trip.suv ? 'lit' : undefined);
      });
    this.settling = settle({
      scene: this, place: this.place, tile: t, p, things, hero: this.hero, dark: this.dark, words: look.camp.settle,
      companions: [...(trip.moose >= WON_OVER ? [{ key: 'walking', foot: 50 / 80 }] : []), ...(this.cumin ? [{ key: 'walking-dog', foot: 48 / 76 }] : []), ...(this.wren ? [{ key: 'walking-wren', foot: 52 / 84 }] : [])],
      riding: this.wren && this.textures.exists('car-riding') ? { key: 'car-riding', foot: 108 / 148 } : null,
      keepOff: [this.onOwnTile ? this.moose : this.book, this.cumin, this.wren, this.bench].filter((s) => s !== null),
      carries: trip.bike < 2, // it can't stand up yet
      middle: (s) => this.middle(s),
      say: (text) => this.top.say(text, { hint: 'Tap to go on' }),
      setUp: () => {
        if (light()) goOn(['fire']);
      },
      done: (at) => {
        this.arriving = null;
        change({ at });
        this.scene.restart({ news: after });
      },
    });
    head.querySelector('.menu')!.replaceWith(el('button', { class: 'menu', text: 'Skip', click: () => this.settling?.skip() }));
  }

  /** What stands behind the car, painted by how far along it is. It puffs once it has been lit, and more while it brews. A "!" when there's something to do about it. */
  private bringStill(make: (key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => void, keep: (thing: 'car', o: Phaser.GameObjects.Image) => Phaser.GameObjects.Image, at: Spot, p: Palette, night: boolean) {
    const t = this.tile;
    const s = this.middle(at);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pic = keep('car', this.add.image(s.x, s.y, '__DEFAULT').setDepth(at.y + 0.05));
    let extra: (Phaser.GameObjects.GameObject | Phaser.Time.TimerEvent)[] = [];
    this.drawStill = () => {
      const trip = theTrip()!;
      const state = stillState(trip)!;
      for (const o of extra) {
        this.tweens.killTweensOf(o);
        o.destroy();
      }
      extra = [];
      this.tweens.killTweensOf(pic);
      pic.setTexture('__DEFAULT').setScale(1);
      const lit = state === 'brewing' || (state === 'idle' && trip.fueled);
      make('still', 84, 86, (g) => {
        g.translate(38, 58);
        if (state === 'kettle') paintKettleAtCamp(g, p);
        else paintStill(g, p, { fire: lit, full: state === 'ready' ? 0.9 : state === 'brewing' ? 0.35 : 0 });
      });
      pic.setTexture('still').setOrigin(38 / 84, 58 / 86);
      if (this.arriving) return; // it's still behind the car, on its way in
      if (lit && !calm) {
        const puff = () => {
          const o = this.add.circle(pic.x - t * 0.18, pic.y - t * 0.9, t * 0.07, 0xfff6dc).setDepth(100.2).setAlpha(0.7);
          this.tweens.add({ targets: o, x: o.x - t * (0.15 + Math.random() * 0.25), y: o.y - t * 0.6, scale: 2.2, alpha: 0, duration: 1500, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
        };
        extra.push(this.time.addEvent({ delay: state === 'brewing' ? 520 : 2400, loop: true, callback: puff }));
        if (state === 'brewing') this.tweens.add({ targets: pic, scaleY: 1.04, scaleX: 0.985, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      if (lit && night) {
        const glow = this.add.circle(s.x - t * 0.18, s.y - t * 0.02, t * 0.3, 0xffb054, 0.25).setDepth(101);
        this.tweens.add({ targets: glow, alpha: 0.5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        extra.push(glow);
      }
      if (state === 'ready' || canBuildStill(trip) || (!trip.fueled && canBrew(trip))) {
        make('still-bubble', 40, 40, (g) => {
          g.translate(20, 18);
          paintBubble(g, true);
        });
        const y = s.y - t * 0.78;
        const mark = this.add.image(s.x - t * 0.5, y, 'still-bubble').setDepth(102);
        this.tweens.add({ targets: mark, y: y - t * 0.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        extra.push(mark);
      }
    };
    this.drawStill();
  }

  /** What goes on in the background, now. */
  private loops(): Loop[] {
    const trip = theTrip()!;
    const { rain } = lookOf(trip);
    if (this.arriving) return rain ? ['drizzle'] : []; // the fire once you've set up
    return [...(rain ? ['drizzle' as const] : isNight(trip.half) && this.place.cells.includes('fire') ? ['fire' as const] : []), ...(nextCall(trip) ? ['radio' as const] : []), ...(this.still && stillState(trip) === 'brewing' ? ['still' as const] : [])];
  }

  /** The header, with what you have now. */
  private newHead() {
    const { title, view } = lookOf(theTrip()!).camp;
    const now = tripHead(this, title, view ? 'open' : '');
    this.head.replaceWith(now);
    this.head = now;
  }

  /** What the radio shows: a "!" and rings for a call, a bubble and a glow for something new at night, and by day a faint flicker. */
  private showSignal(make: (key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => void) {
    const on = onRadio(theTrip()!);
    if (!on) return;
    const t = this.tile;
    const { x, y } = this.radio;
    if (on === 'day') {
      const light = this.add.circle(x + t * 0.14, y - t * 0.1, t * 0.16, 0xffcf73, 0.7).setDepth(101);
      this.tweens.add({ targets: light, alpha: 0.1, duration: 170, yoyo: true, repeat: -1, repeatDelay: 900 });
      this.signal = [light];
      return;
    }
    const call = on === 'call';
    if (call)
      for (const delay of [0, 800]) {
        const ring = this.add.circle(x, y, t * 0.4).setStrokeStyle(t * 0.07, 0xd9573f).setDepth(101).setAlpha(0);
        this.tweens.add({ targets: ring, scale: { from: 0.7, to: 2.6 }, alpha: { from: 0.95, to: 0 }, duration: 1600, delay, repeat: -1, ease: 'Sine.out' });
        this.signal.push(ring);
      }
    else {
      make('glow', 160, 160, (g) => {
        const c = g.createRadialGradient(80, 80, 8, 80, 80, 80);
        c.addColorStop(0, 'rgba(255,207,115,.5)');
        c.addColorStop(0.4, 'rgba(255,190,100,.28)');
        c.addColorStop(1, 'rgba(255,190,100,0)');
        g.fillStyle = c;
        g.fillRect(0, 0, 160, 160);
      });
      const glow = this.add.image(x, y, 'glow').setDepth(101).setAlpha(0.45);
      this.tweens.add({ targets: glow, alpha: 1, scale: glow.scale * 1.15, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.signal.push(glow);
    }
    make('signal', 40, 40, (g) => {
      g.translate(20, 18);
      paintBubble(g, call);
    });
    const bubble = this.add.image(x + t * 0.42, y - t * 0.8, 'signal').setDepth(102);
    this.tweens.add({ targets: bubble, y: bubble.y - t * 0.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.signal.push(bubble);
  }

  /** A ball by Cumin, on Moose's side. Tapping it plays the scene. `over`: the bubbles, which are gone meanwhile. */
  private bringBall(make: (key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => void, cumin: Phaser.GameObjects.Image, moose: Phaser.GameObjects.Image, over: Phaser.GameObjects.Image[], beats: (typeof SCENES)[number]) {
    const t = this.tile;
    make('ball', 20, 20, (g) => {
      g.translate(10, 10);
      paintBall(g);
    });
    for (const [key, how] of [['cumin-run', 'run'], ['cumin-shut', 'shut']] as const)
      make(key, 80, 76, (g) => {
        g.translate(40, 48);
        if (how === 'run') paintCuminSide(g, 'run', helmetOn(theTrip()));
        else paintCumin(g, 'asleep', helmetOn(theTrip()));
      });
    const pic = this.add.image(cumin.x + (Math.sign(moose.x - cumin.x) || -1) * t * 0.5, cumin.y + t * 0.32, 'ball').setDepth(99.5);
    this.tweens.add({ targets: pic, y: pic.y - t * 0.3, duration: 380, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    const foot = { x: pic.x, y: pic.y };
    this.ball = { foot, play: () => {
      this.swipes.release();
      this.ball = null;
      for (const o of over) o.setVisible(false);
      if (this.asleep) moose.setTexture('moose-up');
      pic.setPosition(foot.x, foot.y);
      this.together = playTogether({
        scene: this, tile: t, beats, moose, cumin, ball: pic, looks: { sit: 'cumin', run: 'cumin-run', shut: 'cumin-shut' },
        say: (text) => this.top.say(text, { hint: 'Tap to go on' }),
        done: () => {
          this.together = null;
          saveTrip(sawScene(theTrip()!));
          this.top.calm();
          for (const o of over) o.setVisible(true);
          if (this.asleep) moose.setTexture('moose');
          this.tweens.add({ targets: pic, alpha: 0, duration: 400 });
        },
      });
    } };
  }

  /** A wrench by Wren's toolbox. Tapping it plays the scene, with pictures of their own for Moose and Wren: he may be in a basket or asleep, and her toolbox stays where it is. */
  private bringWrench(make: (key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => void, seats: Place, things: Map<Thing | 'moose' | 'cumin' | 'wren', (Phaser.GameObjects.Image | Phaser.GameObjects.Arc)[]>, beats: (typeof ERRANDS)[number]) {
    const t = this.tile;
    const [her, cat, dog] = [this.wren!, this.moose!, this.cumin!];
    const s = this.middle(her);
    // On the side of her where nobody and nothing is
    const others = [cat, dog, this.book, this.bench, this.tape, this.at].filter((o) => o !== null);
    const empty = (x: number, y: number) => !thingAt(seats, { x: her.x + x, y: her.y + y }) && !others.some((o) => o.x === her.x + x && o.y === her.y + y);
    const [dx, dy] = empty(1, 0) ? [0.92, 0.3] : empty(0, 1) ? [0.3, 0.74] : empty(-1, 0) ? [-0.72, 0.3] : [0.3, 0.6];
    make('loose-wrench', 40, 24, (g) => {
      g.translate(20, 12);
      paintLooseWrench(g);
    });
    const foot = { x: s.x + t * dx, y: s.y + t * dy };
    const pic = this.add.image(foot.x, foot.y, 'loose-wrench').setDepth(99.4);
    this.tweens.add({ targets: pic, y: foot.y - t * 0.16, angle: -10, duration: 260, yoyo: true, repeat: -1, repeatDelay: 900, ease: 'Quad.easeOut' });
    this.loose = { foot, play: () => {
      this.swipes.release();
      this.loose = null;
      this.tweens.killTweensOf(pic);
      pic.setPosition(foot.x, foot.y).setAngle(0);
      make('errand-moose', 64, 80, (g) => {
        g.translate(32, 50);
        paintMoose(g);
      });
      make('errand-wren', 84, 84, (g) => {
        g.translate(26, 52);
        paintWren(g);
      });
      make('errand-box', 84, 84, (g) => {
        g.translate(36, 52);
        paintToolboxAtCamp(g);
      });
      make('errand-run', 80, 76, (g) => {
        g.translate(40, 48);
        paintCuminSide(g, 'run', helmetOn(theTrip()));
      });
      for (const [key, paint] of [['errand-stick', paintStick], ['errand-shoe', paintShoe]] as const)
        make(key, 40, 24, (g) => {
          g.translate(20, 12);
          paint(g);
        });
      const pictures = (who: 'moose' | 'cumin' | 'wren') => (things.get(who) ?? []) as Phaser.GameObjects.Image[];
      // Their bubbles are gone meanwhile, and so are the two who have other pictures
      const gone = [...pictures('moose'), ...[...pictures('cumin'), ...pictures('wren')].filter((o) => o.texture?.key === 'wren' || /bubble|wren-/.test(o.texture?.key ?? ''))].filter((o) => o.visible);
      const inBasket = this.rest === 'basket';
      for (const o of gone) o.setVisible(false);
      const m = this.middle(cat);
      const moose = this.add.image(m.x, m.y, 'errand-moose').setOrigin(0.5, 50 / 80).setDepth(cat.y + 0.1);
      if (inBasket) moose.setPosition(m.x + t * 0.6, m.y); // he climbs out next to it
      const wren = this.add.image(s.x, s.y, 'errand-wren').setOrigin(36 / 84, 52 / 84).setDepth(her.y + 0.1);
      const box = this.add.image(s.x, s.y, 'errand-box').setOrigin(36 / 84, 52 / 84).setDepth(her.y + 0.11);
      const cumin = pictures('cumin').find((o) => o.texture.key === 'cumin')!;
      const { front, back } = byWren(seats, her, others);
      const drop = this.middle(front); // at his feet
      const bring = (key: string, x: number) => ({ o: this.add.image(0, 0, key).setVisible(false), at: { x: drop.x + t * x, y: drop.y + t * 0.52 } });
      const [stick, shoe] = [bring('errand-stick', -0.34), bring('errand-shoe', 0.34)];
      this.together = playErrand({
        scene: this, tile: t, beats, moose, cumin, wren, stick: stick.o, shoe: shoe.o, feet: { stick: stick.at, shoe: shoe.at }, wrench: { x: foot.x, y: foot.y - t * 0.12 },
        front: this.middle(front), back: this.middle(back), off: { x: cumin.x < this.scale.width / 2 ? -t : this.scale.width + t, y: cumin.y }, looks: { sit: 'cumin', run: 'errand-run' },
        say: (text) => this.top.say(text, { hint: 'Tap to go on' }),
        done: () => {
          saveTrip(ranErrand(theTrip()!));
          this.top.calm();
        },
        home: () => {
          this.together = null;
          for (const o of gone) o.setVisible(true);
          for (const o of [moose, wren, box]) o.destroy();
          this.tweens.add({ targets: [pic, stick.o, shoe.o], alpha: 0, duration: 400 });
        },
      });
    } };
  }

  /** Something waits until you've listened: says why, and the radio hops. */
  private pointToRadio(why: string) {
    this.swipes.release();
    this.say(why);
    if (this.tweens.isTweening(this.radio)) return;
    this.tweens.add({ targets: this.radio, y: this.radio.y - this.tile * 0.3, duration: 130, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
  }

  /** Not on the bike's or the car's. */
  private get onOwnTile() {
    return this.rest === 'open' || this.rest === 'tarp';
  }

  private middle(s: Spot) {
    return { x: this.corner.x + (s.x + 0.5) * this.tile, y: this.corner.y + (s.y + 0.5) * this.tile };
  }

  private move(d: Dir) {
    if (this.settling || this.together || this.starting || panelOpen()) return;
    this.top.calm();
    const from = this.at;
    const walked = step(this.place, from, d);
    const onMoose = !!this.moose && this.onOwnTile && walked.at.x === this.moose.x && walked.at.y === this.moose.y;
    const onCumin = !!this.cumin && walked.at.x === this.cumin.x && walked.at.y === this.cumin.y;
    const onBook = !onMoose && !!this.book && walked.at.x === this.book.x && walked.at.y === this.book.y;
    const onWren = !!this.wren && walked.at.x === this.wren.x && walked.at.y === this.wren.y;
    const onBench = !!this.bench && walked.at.x === this.bench.x && walked.at.y === this.bench.y;
    const onStill = !!this.still && walked.at.x === this.still.x && walked.at.y === this.still.y && !(from.x === this.still.x && from.y === this.still.y);
    const onTape = !!this.tape && walked.at.x === this.tape.x && walked.at.y === this.tape.y;
    const at = onMoose || onCumin || onBook || onWren || onBench || onStill || onTape ? from : walked.at;
    const { hit } = walked;
    if (d === 'E' || d === 'W') this.hero.setFlipX(d === 'W');
    this.busy = true;
    if (hit || onMoose || onCumin || onBook || onWren || onBench || onStill || onTape) {
      this.swipes.release(); // one bump for each swipe
      const m = this.middle(from);
      const reach = this.tile * 0.16;
      const [dx, dy] = { N: [0, -reach], E: [reach, 0], S: [0, reach], W: [-reach, 0] }[d];
      this.tweens.add({ targets: this.hero, x: m.x + dx, y: m.y + dy, duration: 70, yoyo: true, onComplete: () => this.arrive() });
      if (onMoose) this.mooseTalks();
      else if (onCumin) this.cuminTalks();
      else if (onWren) this.wrenTalks();
      else if (onBench) this.toBench();
      else if (onBook) this.say(ON_BOOK.alone);
      else if (onStill) this.toStill();
      else if (onTape) this.readTape();
      else if (hit === 'spud') this.use('tent');
      else if (isUsable(hit)) this.use(hit, { x: from.x + STEP[d].x, y: from.y + STEP[d].y });
      return;
    }
    this.at = at;
    change({ at });
    play('gravel', { vol: 0.8 });
    const m = this.middle(at);
    this.hero.setDepth(Math.max(from.y, at.y) + 0.5);
    if (this.dark) this.tweens.add({ targets: this.dark, x: m.x, y: m.y, duration: STEP_MS });
    this.tweens.add({ targets: this.hero, scaleY: 1.07, duration: STEP_MS / 2, yoyo: true });
    this.tweens.add({
      targets: this.hero, x: m.x, y: m.y, duration: STEP_MS,
      onComplete: () => {
        this.hero.setDepth(at.y + 0.5);
        this.time.delayedCall(this.next ? 0 : HOLD_MS, () => this.arrive());
      },
    });
  }

  /** The tent, the radio, the road sign, Moose, Cumin and Wren also work from anywhere, with a tap on or near them. */
  private tap(x: number, y: number) {
    if (this.settling) return this.settling.tap();
    if (this.starting || panelOpen() || this.cameras.main.fadeEffect.isRunning) return;
    if (this.together) return this.together.tap();
    this.top.calm();
    const { w, cells } = this.place;
    const off = (s: Spot) => Math.max(Math.abs(x - this.middle(s).x), Math.abs(y - this.middle(s).y));
    // The ball is small, so it counts whenever it's nearer than either of them
    if (this.ball) {
      const far = (o: Spot) => Math.hypot(x - o.x, y - o.y);
      const { foot, play } = this.ball;
      if (far(foot) < this.tile * 0.8 && ![this.moose, this.cumin].some((s) => s && far(this.middle(s)) < far(foot))) return play();
    }
    // The same for the wrench, by Wren's toolbox
    if (this.loose) {
      const far = (o: Spot) => Math.hypot(x - o.x, y - o.y);
      const { foot, play } = this.loose;
      if (far(foot) < this.tile * 0.7 && ![this.moose, this.cumin, this.wren, this.bench, this.book, this.tape].some((s) => s && far(this.middle(s)) < far(foot))) return play();
    }
    const up = this.rest === 'car' ? this.tile * 0.4 : 0; // he's in its window
    if (this.moose && Math.max(Math.abs(x - this.middle(this.moose).x), Math.abs(y + up - this.middle(this.moose).y)) < this.tile * 0.5) return this.mooseTalks();
    if (this.cumin && off(this.cumin) < this.tile * 0.5) return this.cuminTalks();
    if (this.wren && off(this.wren) < this.tile * 0.5) return this.wrenTalks();
    if (this.bench && off(this.bench) < this.tile * 0.5) return this.toBench();
    if (this.book && off(this.book) < this.tile * 0.5) return this.say(ON_BOOK.alone); // with him on it, he has answered already
    if (this.still && off(this.still) < this.tile * 0.5) return this.toStill();
    if (this.tape && off(this.tape) < this.tile * 0.5) return this.readTape();
    for (const thing of ['sign', 'tent', 'radio'] as const) {
      const i = cells.indexOf(thing);
      if (off({ x: i % w, y: Math.floor(i / w) }) < this.tile * 0.8) return this.use(thing);
    }
    // All of the potato, which is higher than its tiles
    if (cells.some((c, i) => {
      if (c !== 'spud' && !(c === 'tent' && cells[i + 1] === 'spud')) return false;
      const m = this.middle({ x: i % w, y: Math.floor(i / w) });
      return Math.abs(x - m.x) < this.tile * 0.5 && y > m.y - this.tile && y < m.y + this.tile * 0.4;
    })) return this.use('tent');
    if (this.moose && off(this.moose) < this.tile * 0.8) return this.mooseTalks();
    if (cells.some((c, i) => c === 'car' && off({ x: i % w, y: Math.floor(i / w) }) < this.tile * 0.6)) this.use('car');
    if (cells.some((c, i) => (c === 'coverL' || c === 'coverR') && off({ x: i % w, y: Math.floor(i / w) }) < this.tile * 0.6)) this.use('coverL');
  }

  /** What it costs by now, and what somebody thinks of that. */
  private readTape() {
    const fee = lateFee(daysLate(theTrip()!));
    this.say(OVERDUE.LINES[this.taped++ % OVERDUE.LINES.length].replace('{}', fee === null ? OVERDUE.ALL : `$${fee.toLocaleString('en-US')}`));
  }

  private cuminTalks() {
    if (holds(theTrip()!, 'canoe')) return this.pointToRadio(SOLAR_WORDS.HUSH);
    const { camp } = lookOf(theTrip()!);
    const { day, night } = campNow(theTrip()!)?.cumin ?? camp.cumin ?? { day: DOG_BY_DAY, night: DOG_BY_NIGHT };
    const lines = isNight(theTrip()!.half) ? night : day;
    this.swipes.release();
    play(isNight(theTrip()!.half) ? 'whine' : 'woof', { vol: 0.6, gap: 0.9 });
    openFriend('cumin', CUMIN, lines[this.barked++ % lines.length], () => this.scene.restart({ news: `Cumin: ${lines[this.barked++ % lines.length]}` }));
  }

  /** The kettle goes BONG, and once she has the parts it's a still. */
  private toStill(): void {
    const trip = theTrip()!;
    if (!trip.grade && canBuildStill(trip)) return this.wrenTalks(); // first things first
    this.swipes.release();
    this.top.calm();
    const kettle = stillState(trip) === 'kettle';
    if (kettle) play('bong', { vol: 0.5, gap: 0.5 });
    const nth = this.bongs++;
    const said = openStill(nth, {
      changed: (say) => {
        this.newHead();
        this.drawStill();
        this.wrenBubble(); // building it brings her closer
        if (stillState(theTrip()!) === 'brewing') goOn(this.loops());
        this.say(say);
      },
      start: () => this.startCar(),
    });
    if (said === null) return;
    const others = ON_KETTLE[isNight(trip.half) ? 'night' : 'day'];
    this.say(kettle && nth % 2 ? others[(nth >> 1) % others.length] : said); // what she needs, every other time
  }

  /** It runs! Then the scene starts again, with Dad on the radio. */
  private startCar() {
    this.starting = true;
    this.newHead();
    this.drawStill();
    this.say(STILL_WORDS.STARTS);
    play('starts');
    const t = this.tile;
    const c = this.place.cells.indexOf('car');
    const at = this.middle({ x: c % this.place.w, y: Math.floor(c / this.place.w) });
    const car = this.carPic;
    if (car) {
      const { x, y } = car;
      this.tweens.add({ targets: car, x: x + t * 0.03, duration: 60, yoyo: true, repeat: 9 });
      this.tweens.add({ targets: car, y: y - t * 0.1, duration: 95, yoyo: true, repeat: 6, delay: 1450, ease: 'Sine.inOut' });
    }
    for (let i = 0; i < 5; i++) this.time.delayedCall(1450 + i * 170, () => {
      const o = this.add.circle(at.x - t * 0.55, at.y + t * 0.2, t * 0.12, 0xe8dcc8).setDepth(100.2).setAlpha(0.8);
      this.tweens.add({ targets: o, x: o.x - t * (0.4 + i * 0.12), y: o.y - t * (0.3 + i * 0.12), scale: 2.4, alpha: 0, duration: 1000, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
    });
    this.time.delayedCall(3100, () => carRuns(() => this.scene.restart()));
  }

  /** With the key home, she builds the new car: from the sheet, or from her. */
  private toSuv() {
    this.swipes.release();
    this.top.calm();
    const short = openSuv(() => this.unveil());
    if (short) this.say(short);
  }

  /** Off comes the sheet, and everything on the old car moves over. Then the scene starts again, with the new one in the old one's place, and the old one tucked in where that was. */
  private unveil() {
    this.starting = true;
    this.newHead();
    this.wrenBubble(); // not in front of the car
    this.say(SUV_WORDS.OFF);
    const trip = theTrip()!;
    const t = this.tile;
    const [l, r] = this.covers;
    const p = lookOf(trip).palette(isNight(trip.half));
    const [x, y] = [(l.x + r.x) / 2, l.y];
    const draw = (key: string, paint: (g: CanvasRenderingContext2D) => void) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, sheet(130, 90, t / 50, (g) => (g.translate(65, 80), paint(g))));
      return key;
    };
    play('rustle', { vol: 0.7 });
    const car = this.add.image(x, y + t * 0.36, draw('new-car', (g) => paintSuv(g, p, [], undefined, false, false))).setOrigin(0.5, 80 / 90).setDepth(l.depth);
    for (const [half, s] of [[l, -1], [r, 1]] as const) {
      half.setDepth(l.depth + 0.05);
      this.tweens.add({ targets: half, x: half.x + s * t * 0.9, y: half.y - t * 1.5, angle: s * 24, alpha: 0, duration: 750, ease: 'Quad.easeOut' });
    }
    this.tweens.add({ targets: car, scaleY: 1.07, duration: 150, delay: 500, yoyo: true, ease: 'Sine.inOut' });
    const old = this.carPic;
    this.time.delayedCall(2300, () => this.say(SUV_WORDS.MOVES));
    for (let i = 0; i < 6; i++) this.time.delayedCall(2400 + i * 380, () => {
      play('clank', { vol: 0.5 + (i % 2) * 0.25 });
      if (!old) return;
      this.tweens.add({ targets: old, angle: i % 2 ? 2 : -2, duration: 80, yoyo: true });
      // A box of something, over to the new one
      const o = this.add.rectangle(old.x + (i % 3 - 1) * t * 0.4, old.y - t * 0.3, t * 0.22, t * 0.18, [0xd98d86, 0x7d2f2f, 0x3f8a86][i % 3]).setDepth(103);
      this.tweens.add({ targets: o, x, duration: 420, ease: 'Linear' });
      this.tweens.add({ targets: o, y: { value: Math.min(o.y, y) - t * 1.2, duration: 210, yoyo: true, ease: 'Quad.easeOut' }, angle: 200, duration: 420, onComplete: () => o.destroy() });
    });
    this.time.delayedCall(5000, () => showSuv(() => this.scene.restart({ news: SUV_WORDS.TUCKED })));
  }

  /** The headlights, over the dark of the night. */
  private shineOut(things?: Map<Thing | 'moose' | 'cumin' | 'wren', (Phaser.GameObjects.Image | Phaser.GameObjects.Arc)[]>) {
    const t = this.tile;
    const { x, y } = this.carPic!;
    const glow = this.add.circle(x + t * 1.02, y - t * 0.2, t * 0.34, 0xffe08a, 0.45).setDepth(101);
    things?.set('car', [...(things.get('car') ?? []), glow]);
  }

  /** With the panel on her sidecar, Wren turns the key again. It's saved already, so closing the game now only means missing this. */
  private itGoes(news: string) {
    this.starting = true;
    this.wrenBubble();
    this.children.list.forEach((o) => { if ('depth' in o && o.depth === 102) (o as Phaser.GameObjects.Image).setVisible(false); }); // the bubbles
    this.say(SOLAR_WORDS.TRIES);
    const t = this.tile;
    const car = this.carPic!;
    this.time.delayedCall(1700, () => {
      play('starts');
      this.say(SOLAR_WORDS.GOES);
      const { x, y } = car;
      this.tweens.add({ targets: car, x: x + t * 0.03, duration: 60, yoyo: true, repeat: 9 });
      this.tweens.add({ targets: car, y: y - t * 0.1, duration: 95, yoyo: true, repeat: 6, delay: 1450, ease: 'Sine.inOut' });
      this.time.delayedCall(1450, () => {
        car.setTexture('car-lit').setOrigin(68 / 140, 96 / 136);
        if (isNight(theTrip()!.half)) this.shineOut();
      });
      this.time.delayedCall(4300, () => itRuns(() => this.scene.restart({ news })));
    });
  }

  /** Everybody climbs in, and Wren turns the key. */
  private getIn() {
    this.swipes.release();
    this.top.calm();
    askIn(() => {
      const trip = theTrip()!;
      const t = this.tile;
      const car = this.carPic!;
      this.starting = true;
      this.say(SUV_WORDS.CLIMB);
      this.children.list.forEach((o) => { if ('depth' in o && o.depth === 102) (o as Phaser.GameObjects.Image).setVisible(false); }); // the bubbles
      this.glow.forEach((o) => o.setVisible(false));
      const all = [...this.crew, this.hero];
      all.forEach((o, i) => {
        this.tweens.killTweensOf(o);
        o.setDepth(103);
        this.tweens.add({ targets: o, x: car.x, duration: 340, delay: i * 210, ease: 'Linear' });
        this.tweens.add({ targets: o, y: { value: Math.min(o.y, car.y) - t * 0.7, duration: 170, yoyo: true, ease: 'Quad.easeOut' }, scale: o.scale * 0.5, duration: 340, delay: i * 210, onStart: () => play('bump', { vol: 0.5 }), onComplete: () => o.setVisible(false) });
      });
      this.time.delayedCall(all.length * 210 + 260, () => {
        const night = isNight(trip.half);
        if (this.textures.exists('car-full')) this.textures.remove('car-full');
        this.textures.addCanvas('car-full', sheet(140, 124, t / 50, (g) => {
          g.translate(68, 102);
          paintSuv(g, lookOf(trip).palette(night), trip.fitted, () => paintEverybody(g, trip, night), false, false);
        }));
        car.setTexture('car-full').setOrigin(68 / 140, 84 / 124);
        this.tweens.add({ targets: car, scaleY: 0.94, duration: 110, yoyo: true, repeat: 1, ease: 'Sine.inOut' });
      });
      this.time.delayedCall(all.length * 210 + 1100, () => tryKey(() => this.scene.restart()));
    });
  }

  private toBench(): void {
    if (!theTrip()!.grade) return this.wrenTalks(); // first things first
    this.swipes.release();
    this.top.calm();
    openBench(this.benches++, this.benchMade);
  }

  private wrenTalks(): void {
    const trip = theTrip()!;
    if (holds(trip, 'canoe')) return this.pointToRadio(SOLAR_WORDS.HUSH);
    if (trip.grade && giftWaits(trip)) return this.toBench();
    if (trip.grade && canBuildStill(trip) && this.kettled !== trip.half) {
      this.kettled = trip.half;
      return this.toStill();
    }
    if (trip.grade && canBuildSuv(trip) && this.keyed !== trip.half) {
      this.keyed = trip.half;
      return this.toSuv();
    }
    this.swipes.release();
    openWren(this.asked++, {
      onFit: (built, said) => this.scene.restart(built === 'solar' ? { news: said, goes: true } : { news: said, built }),
      onGrade: () => this.scene.restart(),
      onTalk: () => this.scene.restart({ news: `Wren: ${everyday(theTrip()!, this.asked++)}` }),
    });
  }

  private mooseTalks() {
    const trip = theTrip()!;
    if (holds(trip, 'moose')) return this.pointToRadio("Moose is staring at the radio. He won't look away until you answer it.");
    if (holds(trip, 'canoe')) return this.pointToRadio(SOLAR_WORDS.HUSH);
    const { camp } = lookOf(trip);
    const { day, night, basket, car, tarp }: NonNullable<typeof camp.moose> = (firstNight(trip) ? camp.fresh : undefined) ?? campNow(trip)?.moose ?? camp.moose ?? { day: BY_DAY, night: BY_NIGHT, basket: IN_BASKET };
    const doors = nextRepair(trip) ? 'open' : 'shut'; // the car's last job
    const usual = this.rest === 'basket' ? basket : isNight(trip.half) ? [...(this.rest === 'tarp' ? (tarp ?? []) : []), ...night] : [...(this.rest === 'car' ? (car?.[doors] ?? []) : []), ...day];
    const lines = camp.dawn && firstMorning(trip) ? camp.dawn.moose : this.asleep ? [...ON_BOOK[isNight(trip.half) ? 'night' : 'day'], ...usual] : usual;
    this.swipes.release();
    // Something may have changed: the food, where he sits, or whether he has more to say
    openFriend('moose', MOOSE, lines[this.said++ % lines.length], () => this.scene.restart({ news: `Moose: ${lines[this.said++ % lines.length]}` }));
  }

  private arrive() {
    this.busy = false;
    const d = this.next ?? this.swipes.held;
    this.next = null;
    if (d) this.move(d);
  }

  private say(text: string) {
    this.top.say(text);
  }

  // First drafts of these lines: Matt hasn't approved them yet
  /** `at`: the tile of it you walked into. */
  private use(thing: Usable, at?: Spot) {
    const trip = theTrip()!;
    const night = isNight(trip.half);
    if (thing === 'bike') {
      if (this.rest === 'basket') return this.mooseTalks();
      return this.say(lookOf(trip).camp.bike(trip));
    }
    if (thing === 'car' && this.rest === 'car' && at?.x === this.moose?.x && at?.y === this.moose?.y) return this.mooseTalks(); // his end of it
    if (thing === 'car' && canGetIn(trip)) return this.getIn();
    if (thing === 'car') return this.say(lookOf(trip).camp.car!.about(trip));
    if (thing === 'coverL' || thing === 'coverR') return keyHome(trip) ? this.toSuv() : this.say(lookOf(trip).camp.covered!(trip));
    if (thing === 'sign') {
      if (signWaits(trip)) return this.pointToRadio(trip.town ? "The radio's crackling. Better hear what Dad has to say before you go." : "The radio's crackling. Better hear who it is before you go.");
      const { closed } = TOWNS[trip.town];
      if (closed && !(practising && hasStreet(trip.town))) return this.say("The way into town isn't finished yet. A tumbleweed is holding your place in line."); // a closed town's street is only for practice links
      change({ place: 'town' });
      return void this.scene.start('town');
    }
    if (thing === 'radio') {
      const call = nextCall(trip);
      this.swipes.release();
      if (call) return playCall(call, () => this.scene.restart());
      if (isQuiet(trip)) return this.say(AFTER.RADIO[this.dials++ % AFTER.RADIO.length]);
      saveTrip(tuneIn(trip));
      play('crackle');
      for (const o of this.signal) {
        this.tweens.killTweensOf(o);
        o.destroy();
      }
      this.signal = [];
      return this.say(lookOf(trip).camp.radio(trip));
    }
    const { home, dawn } = lookOf(trip).camp;
    const title = home?.name ?? 'Your tent';
    const rested = sleep(trip);
    const hungry = "You're too hungry to sleep. Find some food first. A raid passes the time too, even on an empty stomach.";
    const cards = trip.stops.length ? button('Look at your postcards', () => {
      close();
      openPostcards(trip);
    }, 'gold') : null;
    // From the second town on there's a mirror, and each new town adds something to wear
    const piece = trip.town === trip.reached ? PIECES.find((p) => p.town === trip.town && trip.look[p.part] !== p.at) : undefined;
    const mirror = trip.reached ? button('Change your look', () => {
      close();
      openMaker({
        title: 'Change your look', look: trip.look, night, reached: trip.reached, fresh: !!piece, go: 'Looking good',
        done: (look) => {
          if (PARTS.every((p) => look[p] === trip.look[p])) return;
          change({ look });
          this.scene.restart({ news: "Much better. The zombies won't notice, but you will." });
        },
      });
    }, 'gold') : null;
    const extra = mirror && piece ? el('p', { class: 'note', text: `New by the mirror: ${piece.words}.` }) : null;
    if (!rested && !cards && !mirror) return this.say(hungry);
    const close = !rested ? panel(title, el('p', { text: hungry }), cards, extra, mirror, button('Not now', () => close(), 'plain')) : panel(title, el('p', { text: `${night ? 'Sleep until morning?' : 'Rest until dark?'} It takes ${SLEEP_FOOD} food. You have ${trip.stash.food}.` }),
      el('p', { text: trip.rested ? "You're already rested, so this only passes the time." : "You'll be rested: one extra heart on your next raid." }),
      chargesTonight(trip) ? el('p', { text: SOLAR_WORDS.CHARGES }) : null,
      button(night ? 'Sleep until morning' : 'Rest until dark', () => {
        const left = leftTonight(trip);
        saveTrip(rested);
        close();
        this.busy = true;
        this.cameras.main.fadeOut(350, 21, 18, 40);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart({ news: morning(left, rested.half, chargesTonight(trip), dawn && firstMorning(rested) ? dawn.wake : '') }));
      }), cards, extra, mirror, button('Not yet', () => close(), 'plain'));
  }
}
