// The raid on screen. The rules are in src/rules/raid.ts: this shows what they say happened, and passes on what you do.
import Phaser from 'phaser';
import { GOODS, grain, paintArm, paintEyes, paintGap, paintHero, paintBlade, paintCrank, paintJagged, paintLoot, paintMoose, paintMooseInPack, paintShape, paintTile, paintZombie, sheet, type Palette } from '../art.ts';
import { openBackup } from '../backup.ts';
import { GADGET_ART, paintCans, paintFireCan, paintPouch, paintRocket, paintSpill, paintSpread, paintToyCar } from '../bench-art.ts';
import { itemCard } from '../item-card.ts';
import { AIM_FLASH, KNOCKS, LESSON_WORDS, PAST, paintGuarded, paintLate, paintOpen } from '../lessons.ts';
import { wearBelt } from '../pack.ts';
import { POLING } from '../talks/pack.ts';
import { BOOK, paintHigh, paintRolling, SHELVES } from '../bookstore.ts';
import { CARTS, CHALK, LINO, paintBench, paintCart, paintLocker, paintLoose, paintRack, paintTrap, TRAPS } from '../workshop.ts';
import { BREWERY, FROTH, KETTLE, paintBottles, paintFroth, paintFrothFront, paintFrothNext, paintLump, paintSack, paintStand, paintTank, TILES } from '../brewery.ts';
import { showSteps, songRow } from '../beats.ts';
import { CARKEY, DANCE_CARD, HALL, paintBoards, paintCoats, paintCowboyHat, paintJukebox, paintPrint, paintSpeaker, paintTable, TITLES as SONG_TITLES } from '../dance.ts';
import { FARM, FARM_CARD, PANEL, paintBox, paintControl, paintShed, paintSolar, paintSpares, paintWire, SHADE, WARM } from '../farm.ts';
import { CARPET, GLOW, paintCounter, paintReturns, paintTapes, paintTv, VIDEO } from '../video.ts';
import { ALONG, AT_DOCKS, CUMIN_STEPS, HELLO } from '../cumin.ts';
import { paintAfter, paintCumin, paintCuminSide, paintPost, paintWedged } from '../cumin-art.ts';
import { ON_RAID, SCARED, STARTLED, STEPS } from '../moose.ts';
import { CALM, keeper, ring, ringSafe, tug } from '../rules/cumin.ts';
import { helmetOn, vehicleOf } from '../rules/bike.ts';
import { BLINK, canGift, flees, groaner, NEAR, seesEyes, seesMoose } from '../rules/moose.ts';
import { addRain } from '../rain.ts';
import { canFetch, FETCH, hasGap, inPack, palHere, senses } from '../rules/pal.ts';
import { dayNumber, DIRS, STEP, type Dir, type Spot } from '../rules/camp.ts';
import { act, BAG, behindGlass, canThrow, comer, fitsAll, clearLine, COLS, DRIZZLE, HEAR_ASLEEP, hiding, idx, lit, POUR, pouring, rain, ROWS, same, searchable, spot, STACK, stacks, steps, tileAt, upHigh, watched, type Act, type Event, type Loot, type Raid as State, type Tile, type Zombie } from '../rules/raid.ts';
import { covered, flows, foamy, leftOf, next as nextFoam, tapUsed } from '../rules/foam.ts';
import { beatAt, canDance, COIN, DANCE, dancing, nextSong, onFloor, unminded, wayAhead } from '../rules/dance.ts';
import { boxAt, dozing, inBed, lamps, rackAt, shadeOf, warmOf, wouldMove, type Rack } from '../rules/farm.ts';
import { canPull, cantSpread } from '../rules/foil.ts';
import { BLIND, BUZZ, canDrive, canFlash, canLaunch, canSling, cantUse, clipOn, firelit, GADGETS, HEAR_BANG, HEAR_JINGLE, HEAR_RATTLE, isAimed, JINGLES, poses, toyWay, USE, wouldCome, wouldFollow, type Aimed, type Gadget, type Toy } from '../rules/gadgets.ts';
import { inEarshot, inFront, waiting } from '../rules/lessons.ts';
import { canCharge, canRun, houndHere, lane } from '../rules/hound.ts';
import { grabs, standing, WHISTLE_TESTS, type Figure } from '../rules/figures.ts';
import { baits, canToss, MEAL, touchy } from '../rules/lions.ts';
import { canCast, REACH } from '../rules/rod.ts';
import { OPPOSITE, pulling, pushing, rollerAt } from '../rules/rolling.ts';
import { guardOf, HEAR_BELL, track, trapAt, wouldHear, type Trap } from '../rules/traps.ts';
import { beam, front, glows, REWIND, seated, seats, tvAt, watching, wouldWatch, type Tv } from '../rules/tvs.ts';
import { SITES, type Site } from '../rules/sites.ts';
import { canHand, elbowRoom, inHerWay, isDue, KEEP_OFF, lineLeft, LIST, RIDDEN, undisturbed, WORK } from '../rules/wren.ts';
import { wantsTip } from '../rules/tips.ts';
import { comeBack, LOOT, openRaid, winsAt, type RaidLog } from '../rules/trip.ts';
import { showTip } from '../tips.ts';
import { readouts, type Readouts } from '../readouts.ts';
import { recapParts } from '../recap.ts';
import { raidLoops, turnSounds } from '../raid-sounds.ts';
import { ambience, goOn, music, play, playAll } from '../sound.ts';
import { soundSwitch } from '../hud.ts';
import { COSTUMES, paintBars, paintFigure, paintSeaLion } from '../towns/astoria-art.ts';
import { GADGET_WORDS, ON_RAID as BENCH_ON_RAID } from '../talks/bench.ts';
import { lookOf } from '../towns/index.ts';
import { change, practising, saveTrip, theTrip, whereYouAre } from '../save.ts';
import { Swipes } from '../swipe.ts';
import { FAVOR_WORDS } from '../favors.ts';
import { favorAt } from '../rules/favors.ts';
import { AT_SCHOOL, gradeHer, visit } from '../wren.ts';
import { paintWrenRiding } from '../wren-art.ts';
import { button, el, panel, panelOpen, setNight, show } from '../ui.ts';

const STEP_MS = 130;
const PAUSE = 60; // after each turn, so a held swipe can be stopped
const NAMES = { food: 'food', scrap: 'scrap', parts: 'bike parts', bottle: 'a bottle', bandage: 'a bandage', fuse: 'a fuse', key: 'the key', crank: 'the crank', kettle: 'the kettle', panel: 'the panel', carkey: 'the car key', string: 'string', favor: 'it' };
const TITLES: Record<Site, string> = { gas: 'Gas station', grocery: 'Grocery', cannery: 'Cannery', sawmill: 'Sawmill', docks: 'The docks', museum: 'Film museum', bookstore: 'Bookstore', workshop: 'Bike workshop', video: 'Kindly Rewind', brewery: 'Brewery', farm: FARM_CARD.title, dance: DANCE_CARD.title };
/** What the lever starts, and the prize in the office. First drafts, like the rest of the words here. */
const CRANK = {
  name: "The bridge's crank",
  about: 'It was in the office, under a note: “DO NOT LOSE. We only have the one.”',
  note: 'Get it out of here, and the drawbridge can come down',
  paint: paintCrank,
};
const HINTS: Record<Site, string> = {
  gas: 'Zombies can see the red tiles, so stay off them.',
  grocery: 'Most are asleep, so keep off the noisy cans. The one in the tie has the stock room key.',
  cannery: 'The good stuff is in crates nailed shut. Prying is loud, so do it in a downpour.',
  sawmill: 'Too many to sneak past. Pull the red lever in the yard: the saw draws them all, unless rain drowns it out.',
  docks: 'On a gold tile, a sea lion barks at you, and zombies hear it. Food moves them.',
  museum: 'Some of these figures are real, and grab you on the gold tiles. Whistle, and the real ones turn their heads.',
  bookstore: SHELVES.HINT,
  workshop: TRAPS.HINT,
  video: VIDEO.HINT,
  brewery: BREWERY.HINT,
  farm: FARM.HINT.day,
  dance: HALL.HINT.day,
};
const RED = 0xd9573f;
const GOLD = 0xffc93c;
const BLUE = 0x7fd0c0;
const SURE = 350; // ms before a second swipe towards a trap counts as one you meant
const WATER = { day: ['#4f9fa6', '#4a989f'], night: ['#1d3a66', '#1a355f'] };
const STONE = { day: ['#d3cbd0', '#c9c0c7'], night: ['#626a94', '#5a6189'] }; // the museum's floor: gold has to stand out on it

/** Noises that go on turn after turn: a held swipe walks on through them, and they don't change what's said about anything else. */
const GOES_ON = ['saw', 'alarm', 'toy', 'jingle'];
/** How many zombies heard the bark from there. */
const heardBark = (ev: Event[], at: Spot) => ev.reduce((n, o) => (o.t === 'noise' && o.from === 'bark' && same(o.at, at) ? o.heard.length : n), 0);

type Body = { img: Phaser.GameObjects.Image; mark: Phaser.GameObjects.Text; eyes: Phaser.GameObjects.Image };

export class Raid extends Phaser.Scene {
  private r!: State;
  private log!: RaidLog;
  private p!: Palette;
  private tile = 0;
  private corner = { x: 0, y: 0 };
  private hero!: Phaser.GameObjects.Image;
  private bodies = new Map<number, Body>();
  private things = new Map<number, Phaser.GameObjects.Image>();
  private shade: Phaser.GameObjects.Rectangle[] = [];
  private seen: Phaser.GameObjects.Rectangle[] = [];
  private aims: Phaser.GameObjects.Shape[] = [];
  private lures: Phaser.GameObjects.Arc[] = [];
  private swipes!: Swipes;
  private busy = false;
  private next: Dir | null = null;
  private aiming: 'bottle' | 'food' | 'rod' | 'charge' | 'rattle' | Aimed | null = null;
  private target: number | Dir | null = null; // where the rocket would land, or which way the toy car or the bell would go, until you say so
  private lionBodies = new Map<number, { img: Phaser.GameObjects.Image; mark: Phaser.GameObjects.Text }>();
  private wary: Phaser.GameObjects.Rectangle[] = []; // where a sea lion would bark at you, or a figure might grab you
  private figures = new Map<number, Phaser.GameObjects.Image>();
  private told = 0; // how often Moose has pointed out a real figure
  private dog: { img: Phaser.GameObjects.Image; mark: Phaser.GameObjects.Text } | null = null;
  private tugging: { sign: Phaser.GameObjects.Image; held: Phaser.GameObjects.Arc; road: Phaser.GameObjects.GameObject[] } | null = null; // his last step: whom he's after, and where to
  private hound: Phaser.GameObjects.Image | null = null; // Cumin, along with you
  private trembling: Phaser.Tweens.Tween | null = null;
  private lanes: Phaser.GameObjects.Rectangle[] = []; // where he could charge
  private whined = 0;
  private shaking: Phaser.Tweens.Tween | null = null;
  private rings: Phaser.GameObjects.Rectangle[] = []; // the planks that have to be safe before Moose goes to him
  private snacks: Phaser.GameObjects.Image[] = []; // food they haven't got to yet
  private fishy = new Set<number>(); // the tiles where that's a fish head
  private acts: HTMLElement | null = null; // a second row of buttons, at the docks, in the museum, and with Cumin or the fishing rod
  private top!: Readouts;
  private hello = ''; // what Moose says as he sets out with you, once there's room for it
  private moose!: { img: Phaser.GameObjects.Image; eyes: Phaser.GameObjects.Image };
  private pack!: Phaser.GameObjects.Image; // Moose in your backpack, out of the rain
  private den: Spot | null = null; // his spot below the gap, while he's still to be won over
  private gaps: Phaser.GameObjects.Image[] = []; // in the stock room's doors, for Moose
  private warned = new Set<number>(); // zombies he has pointed out in the dark
  private warnedAt = 0;
  private pour: Phaser.GameObjects.GameObject[] = []; // what only shows in a downpour
  private blade: Phaser.GameObjects.Image | null = null;
  private loose: Phaser.GameObjects.GameObject[] = []; // what bites knocked out of your bag
  private rolling = new Map<number, Phaser.GameObjects.Image>(); // the shelves on wheels
  private holding: number | null = null; // the one you've grabbed
  private guides: Phaser.GameObjects.GameObject[] = []; // where those beside you would go
  private traps = new Map<number, Phaser.GameObjects.Image>();
  private chalk: Phaser.GameObjects.Graphics | null = null; // where each wheel would go
  private wanted: Phaser.GameObjects.GameObject[] = []; // what somebody in town asked for, on its shelf
  private solar: Phaser.GameObjects.GameObject[] = []; // the farm's shade or warmth, and beside a control, what it would do
  private worked = 0; // how often you've worked one
  private turned = false; // you did, just now
  private watchedFor = new Set<number>(); // whom you could see before this turn: a lamp may just have gone out
  private drawn = new Set<number>(); // who was already after some noise before this turn
  private minded: { i: number; at: number } | null = null; // the trap you've been asked about, and when
  private shown: Phaser.GameObjects.GameObject[] = []; // what it would do
  private coming: Phaser.GameObjects.GameObject[] = []; // another one on its way: where, and in how many turns
  private tvs = new Map<number, { img: Phaser.GameObjects.Image; mark: Phaser.GameObjects.Text }>();
  private beams: Phaser.GameObjects.Rectangle[] = []; // the light in front of a screen that's on, and where somebody is about to look at it from
  private froth = new Map<number, Phaser.GameObjects.Image[]>(); // the foam on each tile, behind and in front of whoever stands in it
  private bubbles: Phaser.GameObjects.GameObject[] = []; // where it gets to next turn, and how long it has left
  private put: Phaser.GameObjects.GameObject[] = []; // alarm clocks and marbles on the floor, and bells on zombies
  private cars = new Map<Toy, Phaser.GameObjects.Image>();
  private strung = false; // the same for the cans on a string
  private spread = false; // and for the foil blanket
  private letGo = false; // you've seen one drive off
  private pouch = false; // you're looking at what Wren made, in place of the usual buttons
  private chats = 0; // what the clerk has said
  private tips = 0; // how many the poles have sent over
  private rainBar: HTMLElement | null = null;
  private stepBar: HTMLElement | null = null; // the next steps, at the dance hall
  private prints: Phaser.GameObjects.GameObject[] = []; // and where they take you
  private stamps = 0;
  private danced = { once: false, clap: false, with: false }; // what has been said about it
  private wren: { img: Phaser.GameObjects.Image; mark: Phaser.GameObjects.Text; line: Phaser.GameObjects.Graphics } | null = null;
  private dayLine!: HTMLElement;
  private hearts!: HTMLElement;
  private row!: HTMLElement;

  constructor() {
    super('raid');
  }

  create() {
    const trip = theTrip();
    if (!trip?.raid) return void this.scene.start(trip ? 'camp' : 'title');
    this.log = { ...trip.raid, acts: [...trip.raid.acts] };
    this.r = openRaid(this.log);
    const { r } = this;
    const look = lookOf(trip);
    this.p = (this.site === 'farm' && look.outside ? look.outside : look.palette)(r.night); // the farm is out of doors, wherever you camp
    this.busy = false;
    this.aiming = null;
    this.lionBodies.clear();
    this.figures.clear();
    this.rolling.clear();
    this.holding = null;
    this.guides = [];
    this.traps.clear();
    this.tvs.clear();
    this.beams = [];
    this.froth.clear();
    this.bubbles = [];
    this.put = [];
    this.cars.clear();
    this.letGo = false;
    this.strung = false;
    this.spread = false;
    this.target = null;
    this.pouch = false;
    this.coming = [];
    this.chalk = null;
    this.wanted = [];
    this.solar = [];
    this.prints = [];
    this.stamps = 0;
    this.danced = { once: false, clap: false, with: false };
    this.worked = 0;
    this.turned = false;
    this.watchedFor.clear();
    this.minded = null;
    this.shown = [];
    this.wary = [];
    this.dog = null;
    this.tugging = null;
    this.hound = null;
    this.trembling = null;
    this.lanes = [];
    this.shaking = null;
    this.rings = [];
    this.wren = null;
    this.snacks = [];
    this.fishy.clear();
    this.next = null;
    this.bodies.clear();
    this.things.clear();
    this.shade = [];
    this.seen = [];
    this.aims = [];
    this.lures = [];
    this.loose = [];
    this.gaps = [];
    this.den = r.cat?.den ?? null;
    this.warned.clear();
    this.warnedAt = -99;
    setNight(r.night);
    ambience(this, raidLoops(r));
    this.playSong();

    // ---- The page parts, then the board between them ----
    this.hearts = el('div', { class: 'hearts' });
    this.dayLine = el('span', {});
    const head = el('div', { class: 'head' },
      el('div', {}, el('strong', { text: TITLES[this.site] }), this.dayLine, this.hearts),
      el('button', { class: 'menu', text: 'Menu', click: () => this.menu() }));
    this.row = el('div', { class: 'row' });
    this.rainBar = rain(r) && el('div', { class: 'rain' });
    this.stepBar = r.dance && el('div', { class: 'beats' });
    if (this.stepBar) showSteps(this.stepBar, r); // now, so the board knows how much room it takes
    this.top = readouts(head, this.rainBar, this.stepBar);
    this.acts = this.site === 'docks' || this.site === 'museum' || r.rollers.length || r.hound || r.kit?.rod || this.brought('foil') || GADGETS.some((g) => this.brought(g)) ? el('div', { class: 'row acts' }) : null;
    const dock = el('div', { class: 'dock' }, this.row, this.acts);
    show(this.top.all, dock);
    this.dock();
    const first = !this.log.acts.length && wantsTip(trip, 'raid'); // a card says the rest
    this.say(first ? `You have a bat and ${r.bottles} bottles. Throw a bottle, and they go to look at the crash.${r.hungry ? " You're hungry: one heart less." : ''}` : !this.log.acts.length
      ? `${r.night && this.site === 'docks' ? r.pal && r.dog?.mood === 'shaking' ? "Something's shaking behind those crates. Get beside it with Moose, with no zombies in the ring of planks." : 'Sea lions only bark at night if you walk into one. Food has to land close.' : tug(r) ? AT_DOCKS.GOAL : this.toDo() ?? (r.night && this.site === 'farm' ? FARM.HINT.night : r.night && this.site === 'dance' ? HALL.HINT.night : HINTS[this.site])} ${r.hungry ? "You're hungry: one heart less." : this.site === 'gas' && !r.pal ? 'Search shelves by walking into them. To leave, swipe down from the road.' : ''}`.trim()
      : 'Back where you left off.');
    const greet = r.hound ? ALONG.OUT : r.dog ? HELLO[r.cumin as 0 | 1 | 2] : ON_RAID[rain(r) ? 'RAIN' : 'OUT'];
    this.hello = (r.pal || r.hound) && !this.log.acts.length ? greet[r.night ? 'night' : 'day'] : '';

    const w = this.scale.width;
    const perPx = w / this.scale.displaySize.width;
    const top = (this.top.space().top + 12) * perPx;
    const bottom = (dock.getBoundingClientRect().top - 8) * perPx;
    const t = (this.tile = Math.floor(Math.min((w - 24) / COLS, (bottom - top) / ROWS)));
    this.corner = { x: Math.round((w - t * COLS) / 2), y: Math.round(top + (bottom - top - t * ROWS) / 2) };

    this.paint();
    const m = this.middle(r.at);
    this.hero = this.add.image(m.x, m.y, 'r-hero').setOrigin(0.5, 32 / 56);
    this.pack = this.add.image(m.x, m.y, 'r-moose-pack').setOrigin(0.5, 32 / 56).setVisible(false);
    const c = this.middle(r.cat?.at ?? r.pal?.at ?? r.at);
    this.moose = {
      img: this.add.image(c.x, c.y, 'r-moose').setOrigin(0.5, 50 / 80).setScale(r.pal ? 0.66 : 0.86).setVisible(false),
      eyes: this.add.image(c.x, c.y, 'r-moose-eyes').setOrigin(0.5, 0.5).setDepth(60).setVisible(false),
    };
    r.tiles.forEach((_, i) => {
      const c = this.middle(spot(i));
      if (this.site === 'docks' || this.site === 'museum') this.wary.push(this.add.rectangle(c.x, c.y, t - 6, t - 6, GOLD, this.site === 'museum' ? 0.65 : 0.42).setDepth(0.15).setVisible(false));
      this.seen.push(this.add.rectangle(c.x, c.y, t - 6, t - 6, RED, 0.34).setDepth(0.2).setVisible(false));
      if (r.dog || r.maker) this.rings.push(this.add.rectangle(c.x, c.y, t - 8, t - 8, BLUE, 0.3).setDepth(50.4).setVisible(false));
      if (r.night) {
        const up = i < COLS ? Math.ceil(t * 0.14) : 0; // the top wall stands a little above the board
        this.shade.push(this.add.rectangle(c.x, c.y - up / 2, t, t + up, 0x17112f, 0).setDepth(50));
      }
    });
    this.pour = [];
    if (rain(r)) {
      const { width, height } = this.scale;
      addRain(this, 63, r.night).setAlpha(0.45);
      this.pour = [addRain(this, 64, r.night, true), this.add.rectangle(0, 0, width, height, 0x2c4a66, 0.2).setOrigin(0).setDepth(63.5)];
    }
    this.refresh(0);

    this.swipes = new Swipes(document.querySelector<HTMLElement>('#game')!, (d) => this.swipe(d), (x, y) => this.tap(x * perPx, y * perPx));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.swipes.destroy());
    const lent = r.cupboard && !this.log.acts.length ? LESSON_WORDS[r.cupboard.item].card : null;
    const lend = () => lent && itemCard(lent, r.night, () => {});
    if (first) showTip('raid', lend); // one after the other
    else if (lent) lend();
    // Closed before you'd graded her bike
    else if (r.maker?.mood === 'gone' && !trip.grade) gradeHer(r.night, () => {});
  }

  /** What the jukebox plays is the music. It's on screen, so it gives nothing away. */
  private playSong() {
    const { dance, night } = this.r;
    music(dance ? (['song0', 'song1', 'song2'] as const)[dance.song] : 'raid', night);
  }
  /** At the school, once you've met Wren: what she's waiting for. */
  private toDo() {
    const { r } = this;
    if (!r.wren) return null;
    if (r.wren === RIDDEN || !isDue(r.wren, r.night)) return AT_SCHOOL.HINT;
    return r.maker!.handed ? AT_SCHOOL.AGAIN[r.wren as 1 | 2] : r.maker!.parcel < LIST ? AT_SCHOOL.SHORT : AT_SCHOOL.GOAL[r.wren as 1 | 2];
  }

  /** What things are called here: the parts are for whatever the mechanic in this town is working on. */
  private get names() {
    return { ...NAMES, parts: `${vehicleOf(theTrip()!)} parts`, ...(this.r.favor ? { favor: FAVOR_WORDS[this.r.favor].thing } : {}) };
  }
  /** What's behind the locked doors. */
  private get locked() {
    return this.site === 'sawmill' ? 'office' : this.site === 'museum' ? 'cells' : 'stock room';
  }
  /** What's said about the things that roll here. */
  private get rolls() {
    return this.site === 'workshop' ? CARTS : SHELVES;
  }
  /** Yours, or on loan for a lesson. It stays in the pouch once it's used up. */
  private brought(g: Gadget | 'foil') {
    return !!this.r.kit?.[g] || this.r.lesson === g;
  }
  private get site(): Site {
    return this.r.site ?? 'gas';
  }

  // ---- Drawing ----
  private middle(s: Spot) {
    return { x: this.corner.x + (s.x + 0.5) * this.tile, y: this.corner.y + (s.y + 0.5) * this.tile };
  }

  private paint() {
    const { r, p, tile: t } = this;
    const k = t / 50;
    this.cameras.main.setBackgroundColor(p.edge);
    const make = (key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, sheet(w, h, k, paint));
    };
    make('r-floor', COLS * 50, ROWS * 50, (g) => {
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const odd = (x + y) % 2;
          const tile = r.tiles[y * COLS + x];
          if (this.site === 'docks' && tile !== 'E') {
            this.paintDock(g, x, y, tile);
            continue;
          }
          if (tile === '=' || (tile === '#' && r.dance && x > 0 && x < COLS - 1 && y > 2 && y < 9)) {
            const ends = (dx: number, dy: number) => r.tiles[(y + dy) * COLS + x + dx] !== '=';
            paintBoards(g, x * 50, y * 50, r.night, odd, tile === '=' ? { n: ends(0, -1) && y < 5, e: ends(1, 0) && x > 4, s: ends(0, 1) && y > 5, w: ends(-1, 0) && x < 4 } : { n: false, e: false, s: false, w: false });
            continue;
          }
          const own = this.site === 'museum' ? STONE : this.site === 'workshop' ? LINO : this.site === 'video' ? CARPET : this.site === 'brewery' ? TILES : null;
          const sand = this.site === 'farm' && tile !== 'E';
          const stone = own ? own[r.night ? 'night' : 'day'] : [p.floor2, p.floor];
          g.fillStyle = sand ? [p.floor, p.floor2][odd] : y < SITES[this.site].inside ? stone[odd] : odd ? p.ground : p.ground2;
          g.fillRect(x * 50, y * 50, 50, 50);
        }
      grain(g, COLS * 50, ROWS * 50, 1.4);
    });
    const { x, y } = this.corner;
    this.add.image(x, y, 'r-floor').setOrigin(0);
    for (const kind of new Set<Tile>([...r.tiles, ...(this.site === 'cannery' ? (['B', 'b'] as const) : []), ...(r.cupboard ? (['z', 'i'] as const) : [])])) // sealed crates get opened, and so does a lesson's cupboard
      for (const bare of searchable(kind) || kind === 'A' || kind === 'J' || kind === 'T' ? [false, true] : [false])
        if (kind !== '.' && kind !== ',' && kind !== '~' && kind !== 'I' && kind !== '=')
          make(`r-${kind}${bare ? '-bare' : ''}`, 66, 66, (g) => {
            g.translate(33, 36);
            if (kind === 'U') (this.site === 'workshop' ? paintCart : paintRolling)(g, p);
            else if (kind === 'P') paintLocker(g, p, bare);
            else if (kind === 'Z') paintBench(g, p, bare);
            else if (kind === 's' && this.site === 'workshop') paintRack(g, p, bare);
            else if (kind === 's' && this.site === 'video') paintTapes(g, p, bare);
            else if (kind === 's' && this.site === 'brewery') paintBottles(g, p, bare);
            else if (kind === 's' && this.site === 'farm') paintSpares(g, p, bare);
            else if (kind === 'a') paintSolar(g, p, 'face');
            else if (kind === 'w') paintControl(g, p, r.night ? 'off' : 'crank');
            else if (kind === 'h') paintBox(g, p, false);
            else if (kind === 'd') paintShed(g, p, bare ? 'open' : 'shut');
            else if (kind === '#' && this.site === 'farm') paintWire(g, p);
            else if (kind === 's' && this.site === 'dance') paintTable(g, p, bare);
            else if (kind === 'j') paintJukebox(g, p);
            else if (kind === 'q') paintCoats(g, p, bare);
            else if (kind === 'O') paintSack(g, p, bare);
            else if (kind === 'X') paintTank(g, p, 'ready');
            else if (kind === 'k') paintStand(g, p, bare ? 'bare' : 'some');
            else if (kind === 'Q') paintReturns(g, p, bare);
            else if (kind === 'Y') paintCounter(g, p);
            else if (kind === 'T') paintHigh(g, p, null);
            else if (kind === 'z') paintGuarded(g, p, r.cupboard!.item, (r.finds[idx(r.cupboard!.at)][0] as Loot) ?? null);
            else if (kind === 'i') paintOpen(g, p, r.cupboard!.item, bare, (r.finds[idx(r.cupboard!.at)][0] as Loot) ?? null);
            else if (kind === 'K' && this.site === 'museum') paintBars(g, p);
            else paintTile(g, kind, p, bare);
            const prize = kind === 'J' && !bare && behindGlass(r, spot(r.tiles.indexOf('J')));
            if (prize) {
              for (const x of [-7, 7]) g.save(), g.translate(x, -1), g.scale(0.62, 0.62), paintLoot(g, prize[0], p), g.restore();
              paintJagged(g);
            }
          });
    if (r.tiles.includes('T'))
      for (const what of LOOT)
        make(`r-T-${what}`, 66, 66, (g) => {
          g.translate(33, 36);
          paintHigh(g, p, what, STACK[what]);
        });
    if (r.traps.length) {
      for (const kind of ['bell', 'chain', 'wheel'] as const) make(`r-trap-${kind}`, 50, 50, (g) => (g.translate(25, 25), paintTrap(g, kind, p)));
      make('r-wheel', 44, 44, (g) => (g.translate(22, 22), paintLoose(g, p)));
    }
    if (r.tvs.length)
      for (const way of ['front', 'side'] as const)
        for (const how of ['ready', 'on', 'ended'] as const) make(`r-tv-${way}-${how}`, 66, 76, (g) => (g.translate(33, 46), paintTv(g, p, way, how)));
    if (r.tiles.includes('X')) for (const how of ['on', 'used'] as const) make(`r-X-${how}`, 66, 66, (g) => (g.translate(33, 36), paintTank(g, p, how)));
    if (r.favor) make('r-favor', 60, 60, (g) => (g.translate(30, 30), FAVOR_WORDS[r.favor!].onShelf(g)));
    if (r.tiles.includes('k')) make('r-k-kettle', 66, 76, (g) => (g.translate(33, 46), paintStand(g, p, 'kettle')));
    if (r.dance) {
      make('r-speaker', 66, 76, (g) => (g.translate(33, 46), paintSpeaker(g, p)));
      make('r-print', 50, 50, (g) => (g.translate(25, 25), paintPrint(g, '#fff6dc')));
      make('r-print-next', 50, 50, (g) => (g.translate(25, 25), g.scale(1.3, 1.3), paintPrint(g, '#ffc93c')));
    }
    if (r.racks.length) {
      for (const how of ['back', 'side'] as const) make(`r-a-${how}`, 66, 76, (g) => (g.translate(33, 41), paintSolar(g, p, how)));
      make('r-w-on', 66, 66, (g) => (g.translate(33, 36), paintControl(g, p, 'on')));
      make('r-h-on', 66, 86, (g) => (g.translate(33, 51), paintBox(g, p, true)));
      make('r-shed', 66, 66, (g) => (g.translate(33, 36), paintShed(g, p, 'wall')));
    }
    if (r.tiles.includes('X') || this.brought('foam')) {
      make('r-froth', 54, 54, (g) => (g.translate(27, 27), paintFroth(g)));
      make('r-froth-front', 60, 60, (g) => (g.translate(30, 27), paintFrothFront(g)));
      make('r-froth-next', 50, 50, (g) => (g.translate(25, 25), paintFrothNext(g)));
      make('r-lump', 56, 60, (g) => (g.translate(28, 32), paintLump(g)));
    }
    if (this.brought('alarm')) make('r-clock', 44, 44, (g) => (g.translate(22, 23), g.scale(0.62, 0.62), GADGET_ART.alarm(g, p)));
    if (this.brought('rocket')) make('r-rocket', 60, 100, (g) => (g.translate(30, 46), paintRocket(g, true)));
    if (this.brought('toy')) for (const way of ['side', 'front', 'back'] as const) make(`r-toy-${way}`, 56, 50, (g) => (g.translate(29, 27), g.scale(0.62, 0.62), paintToyCar(g, way === 'side' ? undefined : way)));
    if (this.brought('bell')) make('r-bell', 32, 32, (g) => (g.translate(16, 16), g.scale(0.44, 0.44), GADGET_ART.bell(g, p)));
    if (this.brought('cans')) make('r-cans', 50, 50, (g) => (g.translate(25, 27), g.scale(0.6, 0.6), paintCans(g)));
    if (this.brought('fire')) make('r-fire', 50, 60, (g) => (g.translate(25, 36), g.scale(0.7, 0.7), paintFireCan(g, true)));
    if (this.brought('foil')) make('r-foil', 50, 44, (g) => (g.translate(25, 22), paintSpread(g)));
    if (this.brought('yoyo')) make('r-yoyo', 30, 30, (g) => (g.translate(15, 15), paintLoot(g, 'bottle', p)));
    if (this.brought('marbles')) make('r-marbles', 50, 50, (g) => (g.translate(25, 25), paintSpill(g)));
    if (r.maker) {
      // The bench without its sheet, and the bike as far as it's done
      for (const bare of [false, true])
        make(`r-Z-open${bare ? '-bare' : ''}`, 66, 66, (g) => {
          g.translate(33, 36);
          paintBench(g, p, bare, false);
        });
      for (const done of [0, 1, 2] as const) make(`r-wren-${done}`, 84, 122, (g) => (g.translate(42, 114), paintWrenRiding(g, p, done)));
    }
    for (const what of LOOT)
      make(`r-loose-${what}`, 32, 36, (g) => {
        g.translate(16, 18);
        paintLoot(g, what, p);
      });
    this.blade = null;
    if (r.tiles.includes('S')) {
      make('r-blade', 50, 50, (g) => {
        g.translate(25, 31);
        paintBlade(g, p);
      });
      const at = spot(r.tiles.indexOf('S'));
      const m = this.middle(at);
      // Over the drawn one, but behind the table's front
      this.blade = this.add.image(m.x, m.y - t * 0.12, 'r-blade').setDepth(0.95 + at.y).setVisible(false);
    }
    make('r-wall-top', 66, 66, (g) => {
      g.fillStyle = p.wallTop;
      g.fillRect(8, 5, 50, 56);
    });
    make('r-hero', 44, 56, (g) => {
      g.translate(22, 32);
      paintHero(g, theTrip()!.look);
      wearBelt(g, theTrip()!);
    });
    for (const kind of ['', '-back', '-asleep', '-boss', '-boss-back', '-hat', '-hat-back', '-dance', '-dance-back', ...(r.cupboard ? ['-late', '-late-back'] : [])])
      make(`r-zombie${kind}`, 48, 56, (g) => {
        g.translate(24, 32);
        paintZombie(g, p, kind.endsWith('back'), kind === '-asleep', kind.includes('boss'), kind.includes('hat'));
        if (kind.includes('dance')) paintCowboyHat(g);
        if (kind.includes('late')) paintLate(g, p, r.cupboard!.item);
      });
    make('r-eyes', 48, 56, (g) => {
      g.fillStyle = '#d8ff8b';
      for (const x of [23, 29.5]) {
        g.beginPath();
        g.arc(x, 17.5, 2.6, 0, 7);
        g.fill();
      }
    });
    if (this.site === 'museum')
      for (let c = 0; c < COSTUMES; c++)
        for (const way of ['front', 'side', 'back'] as const)
          for (const kind of ['', '-awake', '-loose'])
            make(`r-figure-${c}-${way}${kind}`, 48, 66, (g) => {
              g.translate(24, 40);
              paintFigure(g, p, c, way, !!kind, kind !== '-loose');
            });
    if (r.lions.length) {
      for (const up of [false, true])
        make(`r-lion${up ? '-up' : ''}`, 80, 56, (g) => {
          g.translate(38, 45);
          paintSeaLion(g, r.night, 0, 2, 1.7, 1, up);
        });
      make('r-snack', 32, 36, (g) => {
        g.translate(16, 18);
        paintLoot(g, 'food', p);
      });
      make('r-fish', 32, 36, (g) => {
        g.translate(16, 18);
        g.scale(0.5, 0.5);
        GOODS.heads(g, p);
      });
    }
    if (r.dog || r.hound) {
      for (const mood of ['happy', 'loud', 'scared'] as const)
        make(`r-cumin-${mood}`, 80, 76, (g) => {
          g.translate(40, 48);
          paintCumin(g, mood, helmetOn(theTrip()));
        });
      for (const how of ['run', 'flat'] as const)
        make(`r-cumin-${how}`, 80, 76, (g) => {
          g.translate(36, 48);
          paintCuminSide(g, how, helmetOn(theTrip()));
        });
    }
    if (r.dog) {
      for (const mood of ['scared', 'happy'] as const)
        make(`r-cumin-crates-${mood}`, 80, 76, (g) => {
          g.translate(40, 44);
          paintWedged(g, true, mood);
        });
      for (const who of ['moose', 'lion', null] as const)
        make(`r-after-${who}`, 40, 48, (g) => {
          g.translate(20, 20);
          paintAfter(g, who);
        });
      make('r-post', 40, 70, (g) => {
        g.translate(20, 42);
        paintPost(g);
      });
      const m = this.middle(r.dog.post);
      this.add.image(m.x, m.y, 'r-post').setOrigin(0.5, 42 / 70).setDepth(1 + r.dog.post.y);
    }
    make('r-moose', 60, 80, (g) => {
      g.translate(30, 50);
      paintMoose(g);
    });
    make('r-moose-pack', 60, 56, (g) => {
      g.translate(30, 32);
      paintMooseInPack(g);
    });
    make('r-moose-eyes', 24, 24, (g) => {
      g.translate(12, 12);
      if (!r.night) paintShape(g);
      paintEyes(g);
    });
    if (r.cat || r.pal)
      make('r-gap', 50, 66, (g) => {
        g.translate(25, 36);
        paintGap(g, p);
      });
    if (r.cat) {
      make('r-arm', 30, 42, (g) => {
        g.translate(15, 4);
        paintArm(g, p);
      });
      make('r-gift', 32, 36, (g) => {
        g.translate(16, 18);
        paintLoot(g, 'food', p);
      });
      const m = this.middle({ x: r.cat.den.x, y: r.cat.den.y - 1 });
      this.add.image(m.x, m.y, 'r-gap').setOrigin(0.5, 36 / 66).setDepth(r.cat.den.y + 0.1);
    }
    r.tiles.forEach((kind, i) => {
      if (kind === '.' || kind === ',' || kind === '~' || kind === 'U' || kind === 'I' || kind === '=') return;
      const m = this.middle(spot(i));
      const flat = kind === 'E' || kind === 'x';
      // Only a wall with nothing walled below it shows its front
      const shed = r.racks.length && kind === '#' && DIRS.some((d) => tileAt(r, { x: spot(i).x + STEP[d].x, y: spot(i).y + STEP[d].y }) === 'd');
      const speaker = r.dance && kind === '#' && spot(i).x > 0 && spot(i).x < COLS - 1 && spot(i).y > 2 && spot(i).y < 9;
      const key = shed ? 'r-shed' : speaker ? 'r-speaker' : kind === '#' && !r.racks.length && (i + COLS >= r.tiles.length || r.tiles[i + COLS] === '#') ? 'r-wall-top' : kind === 'T' && r.finds[i].length ? `r-T-${r.finds[i][0]}` : `r-${kind}`;
      this.things.set(i, this.add.image(m.x, m.y, key).setOrigin(0.5, speaker ? 46 / 76 : 36 / 66).setDepth(kind === 'j' || kind === 'z' || kind === 'i' ? 50.55 : flat ? 0.1 : 1 + spot(i).y));
      if (r.pal && kind !== 'A' && this.site !== 'museum' && hasGap(r, spot(i))) this.gaps.push(this.add.image(m.x, m.y, 'r-gap').setOrigin(0.5, 36 / 66).setDepth(1.05 + spot(i).y).setData('at', i));
    });
  }

  /** Planks with water between them, and the floors of the sheds. */
  private paintDock(g: CanvasRenderingContext2D, x: number, y: number, tile: Tile) {
    const { r, p } = this;
    const [l, t] = [x * 50, y * 50];
    const fill = (c: string, dx: number, dy: number, w: number, h: number) => {
      g.fillStyle = c;
      g.fillRect(l + dx, t + dy, w, h);
    };
    if (['~', 'M', 'A'].includes(tile)) {
      fill(WATER[r.night ? 'night' : 'day'][(x + y) % 2], 0, 0, 50, 50);
      g.globalAlpha = r.night ? 0.12 : 0.28;
      fill('#ffffff', 6 + ((x * 17 + y * 5) % 18), 14, 16, 2.5);
      fill('#ffffff', 20 - ((x * 7 + y * 11) % 14), 34, 20, 2.5);
      g.globalAlpha = 1;
      const above = y ? r.tiles[(y - 1) * COLS + x] : '~';
      if (!['~', 'M', 'A'].includes(above)) fill(p.trunk, 0, 0, 50, 7); // the edge of the planks above
      return;
    }
    if (tile === '.' || tile === 's' || tile === '#') return fill((x + y) % 2 ? p.floor : p.floor2, 0, 0, 50, 50);
    fill((x + y) % 2 ? p.ground : p.ground2, 0, 0, 50, 50);
    g.globalAlpha = 0.35;
    for (const dy of [0, 16.5, 33]) fill(p.trunk, 0, dy, 50, 1.8);
    g.globalAlpha = 1;
  }

  /** How a figure is seen: its costume goes by its number, and says nothing about what it is. */
  private figureKey(f: { id: number; face: Dir }) {
    return `r-figure-${f.id % COSTUMES}-${f.face === 'N' ? 'back' : f.face === 'S' ? 'front' : 'side'}`;
  }
  /** The figures, and the tiles where one you haven't tested might grab you. */
  private showFigures() {
    const { r } = this;
    if (this.site !== 'museum') return;
    const { might } = grabs(r);
    this.wary.forEach((o, i) => o.setVisible(might.has(i)));
    for (const [id, img] of this.figures)
      if (!r.figures.some((f) => f.id === id)) {
        this.figures.delete(id);
        if (r.zombies.some((z) => z.id === id)) img.destroy(); // it walks off
        else this.tweens.add({ targets: img, angle: 85, alpha: 0, duration: 420, ease: 'Quad.in', onComplete: () => img.destroy() });
      }
    for (const f of r.figures) {
      const m = this.middle(f.at);
      let img = this.figures.get(f.id);
      if (!img) this.figures.set(f.id, (img = this.add.image(m.x, m.y, 'r-figure-0-front').setOrigin(0.5, 40 / 66).setDepth(1.4 + f.at.y)));
      // Once you know it's wax, it's only furniture
      img.setTexture(`${this.figureKey(f)}${f.real && f.known ? '-awake' : ''}`).setFlipX(f.face === 'W').setAlpha(f.known && !f.real ? 0.5 : 1).setAngle(f.stun ? 10 : 0).setDepth(1.4 + f.at.y);
      if (f.known && f.real && !lit(r, f.at)) img.setDepth(51).setAlpha(0.6); // a dead thing in the dark, like any zombie Moose sees
    }
  }

  /** The shelves on wheels, and where those beside you would go: an arrow for a push, and for the one you're holding a ghost at either end. */
  private showRolling(ms: number) {
    const { r } = this;
    if (!r.rollers.length) return;
    for (const { id, at } of r.rollers) {
      const m = this.middle(at);
      let img = this.rolling.get(id);
      if (!img) this.rolling.set(id, (img = this.add.image(m.x, m.y, 'r-U').setOrigin(0.5, 36 / 66)));
      img.setDepth(1 + at.y);
      if (ms) this.tweens.add({ targets: img, x: m.x, y: m.y, duration: ms });
      else img.setPosition(m.x, m.y);
    }
    if (this.holding !== null && !this.heldWay()) this.holding = null;
    this.showGuides();
  }
  private showGuides() {
    const { r, tile: t } = this;
    for (const o of this.guides) o.destroy();
    this.guides = [];
    if (r.over) return;
    // Pointing the way it goes, at the edge it crosses
    const arrow = (from: Spot, d: Dir, big: boolean) => {
      const m = this.middle(from);
      const size = big ? 1 : 0.72;
      this.guides.push(this.add.triangle(m.x + STEP[d].x * t * 0.5, m.y + STEP[d].y * t * 0.5, 0, t * 0.34, t * 0.23, 0, t * 0.46, t * 0.34, big ? GOLD : 0xfff6dc).setStrokeStyle(4, 0x2f2635).setAngle(DIRS.indexOf(d) * 90).setScale(size).setDepth(56));
    };
    const ghost = (at: Spot) => {
      const m = this.middle(at);
      this.guides.push(this.add.rectangle(m.x, m.y, t - 6, t - 6, GOLD, 0.16).setStrokeStyle(4, GOLD, 0.9).setDepth(0.3), this.add.image(m.x, m.y, 'r-U').setOrigin(0.5, 36 / 66).setAlpha(0.35).setDepth(0.95 + at.y));
    };
    const held = this.heldWay();
    for (const d of held ? [held] : DIRS) {
      const push = pushing(r, d);
      if (!push) continue;
      const shelf = { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y };
      if (typeof push !== 'string') {
        if (held) ghost(push.to);
        const trap = trapAt(r, push.to); // it would set that off
        if (trap) this.guides.push(this.add.rectangle(this.middle(push.to).x, this.middle(push.to).y, t - 5, t - 5).setStrokeStyle(5, GOLD, 1).setDepth(55));
        arrow(shelf, d, !!held || !!trap);
      }
      if (!held) continue;
      const m = this.middle(shelf);
      this.guides.push(this.add.rectangle(m.x, m.y - t * 0.1, t * 1.02, t * 1.1).setStrokeStyle(6, GOLD, 1).setDepth(55));
      const pull = pulling(r, OPPOSITE[d]);
      if (pull && typeof pull !== 'string') arrow(r.at, OPPOSITE[d], true);
    }
  }
  /** Which way the shelf is that you're holding. Null if you hold none, or it's no longer beside you. */
  private heldWay(): Dir | null {
    if (this.holding === null) return null;
    return DIRS.find((d) => rollerAt(this.r, { x: this.r.at.x + STEP[d].x, y: this.r.at.y + STEP[d].y })?.id === this.holding) ?? null;
  }
  /** Takes hold of the shelf that way, or of whichever is beside you, rather one that can be pulled. Or lets go. */
  private grab(way?: Dir) {
    if (this.busy || panelOpen()) return;
    if (this.aiming) this.aim(null);
    const beside = DIRS.filter((d) => rollerAt(this.r, { x: this.r.at.x + STEP[d].x, y: this.r.at.y + STEP[d].y }));
    const d = way ?? beside.find((d) => typeof pulling(this.r, OPPOSITE[d]) !== 'string') ?? beside[0];
    const letGo = this.holding !== null && (!way || way === this.heldWay());
    this.holding = letGo || !d ? null : rollerAt(this.r, { x: this.r.at.x + STEP[d].x, y: this.r.at.y + STEP[d].y })!.id;
    this.say(letGo ? this.rolls.FREE : d ? this.rolls.GRABBED : this.rolls.NONE);
    this.showGuides();
    this.dock();
  }
  /** A tap on the board, with nothing being aimed: a shelf on wheels to grab, or a high one to ask about. */
  private touch(x: number, y: number) {
    if (this.busy || panelOpen()) return;
    const { r } = this;
    const off = (s: Spot) => Math.hypot(this.middle(s).x - x, this.middle(s).y - y);
    if (r.cans && off(r.cans.at) <= this.tile * 0.8) return this.aim('rattle');
    const wanted = favorAt(r);
    if (wanted !== null && off(spot(wanted)) <= this.tile * 0.6 && (lit(r, spot(wanted)) || FAVOR_WORDS[r.favor!].lamp)) return this.forget(), this.say(FAVOR_WORDS[r.favor!].there);
    const s = [...r.tiles.flatMap((k, i) => (['U', 'T', 'I', 'Y', 'X', 'k', 'w', 'h', 'd', 'j', 'q', 'z'].includes(k) ? [spot(i)] : [])), ...r.traps.filter((o) => !o.sprung).map((o) => o.at)].sort((a, b) => off(a) - off(b))[0];
    if (!s || off(s) > this.tile * 0.8) return this.forget();
    const trap = trapAt(r, s);
    if (trap) return this.explain(trap);
    const tv = tvAt(r, s);
    if (tv) return this.aboutTv(tv);
    if (tileAt(r, s) === 'Y') return this.say(VIDEO.FAR);
    if (tileAt(r, s) === 'X') return this.aboutTap(s);
    const rack = rackAt(r, s);
    if (rack) return this.aboutRack(rack);
    if (tileAt(r, s) === 'h') return this.forget(), this.say(FARM.BOX[!r.night ? 'day' : boxAt(r, s)!.on ? 'on' : 'off']);
    if (tileAt(r, s) === 'd') return this.forget(), this.say(r.finds[idx(s)]?.length ? FARM.SHED : FARM.SHED_BARE);
    if (tileAt(r, s) === 'k') return this.forget(), this.say(r.finds[idx(s)]?.includes('kettle') ? BREWERY.KETTLE_THERE : BREWERY.KETTLE_GONE);
    if (tileAt(r, s) === 'j') return this.forget(), steps(r.at, s) === 1 ? this.askSong() : this.say(HALL.JUKEBOX);
    if (tileAt(r, s) === 'q') return this.forget(), this.say(r.finds[idx(s)]?.length ? HALL.COATS : HALL.COATS_BARE);
    if (tileAt(r, s) === 'z') return this.forget(), this.say(LESSON_WORDS[r.cupboard!.item].GUARD);
    if (tileAt(r, s) === 'T') return this.say(this.highUp(s));
    const d = DIRS.find((d) => same(s, { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y }));
    if (d) this.grab(d);
    else this.say(this.rolls.FAR);
  }
  /** The traps, each wheel's line of chalk, and what's left of those that went off. */
  private showTraps() {
    const { r, tile: t } = this;
    if (!r.traps.length) return;
    this.chalk ??= this.add.graphics().setDepth(0.16);
    this.chalk.clear().lineStyle(t * 0.05, CHALK, 0.75);
    for (const o of r.traps) {
      const m = this.middle(o.at);
      let img = this.traps.get(o.id);
      if (!img) this.traps.set(o.id, (img = this.add.image(m.x, m.y, `r-trap-${o.kind}`).setAngle(o.kind === 'wheel' ? DIRS.indexOf(o.face) * 90 : 0)));
      const holds = o.kind === 'chain' && o.sprung && ((r.held && same(r.at, o.at)) || r.zombies.some((z) => z.held && same(z.at, o.at)));
      // The reflectors show in the dark
      const dark = !lit(r, o.at);
      img.setDepth(dark && !o.sprung ? 50.55 : 0.18).setAlpha(!o.sprung ? (dark ? 0.8 : 1) : holds ? 1 : 0.22).setVisible(!(o.sprung && o.kind === 'wheel'));
      if (o.sprung || o.kind !== 'wheel') continue;
      const way = track(r, o);
      for (let i = 1; i < way.length; i++) {
        const c = this.middle(way[i]);
        const [dx, dy] = [STEP[o.face].x * t, STEP[o.face].y * t];
        for (const k of [-0.36, 0.14]) this.chalk.lineBetween(c.x + dx * k, c.y + dy * k, c.x + dx * (k + 0.24), c.y + dy * (k + 0.24));
      }
    }
  }
  /** What one would do: where the wheel goes, or how far the bell is heard, and by whom of those you can see. */
  private explain(o: Trap, ask = false) {
    const { r, tile: t } = this;
    this.forget();
    const mark = (s: Spot, alpha: number) => {
      const m = this.middle(s);
      this.shown.push(this.add.rectangle(m.x, m.y, t - 4, t - 4, CHALK, alpha).setDepth(50.45));
    };
    if (o.kind === 'wheel') for (const s of track(r, o)) mark(s, 0.4);
    if (o.kind === 'bell') {
      r.tiles.forEach((k, i) => ['.', 'E', 'H'].includes(k) && Math.abs(spot(i).x - o.at.x) + Math.abs(spot(i).y - o.at.y) <= HEAR_BELL && mark(spot(i), 0.26));
      for (const z of wouldHear(r, o).filter((z) => senses(r, z.at))) {
        const m = this.middle(z.at);
        this.shown.push(this.add.circle(m.x, m.y, t * 0.5).setStrokeStyle(6, GOLD, 1).setDepth(61));
      }
    }
    const m = this.middle(o.at);
    const ring = this.add.circle(m.x, m.y, t * 0.5).setStrokeStyle(7, ask ? GOLD : CHALK, 1).setDepth(61);
    this.tweens.add({ targets: ring, scale: 1.18, duration: 420, yoyo: true, repeat: -1 });
    this.shown.push(ring);
    this.say(ask ? `${TRAPS.ASK[o.kind]} ${TRAPS.AGAIN}` : TRAPS.ABOUT[o.kind], ask);
  }
  /** The TVs, how long each still plays, its light, and in gold where somebody on their way to a seat will notice you. */
  private showTvs() {
    const { r, tile: t } = this;
    for (const o of this.beams) o.destroy();
    this.beams = [];
    for (const tv of r.tvs) {
      const m = this.middle(tv.at);
      let b = this.tvs.get(tv.id);
      if (!b) {
        const mark = this.add.text(m.x, m.y - t * 0.52, '', { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.56}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: t * 0.12 }).setOrigin(0.5).setDepth(61);
        this.tvs.set(tv.id, (b = { img: this.add.image(m.x, m.y, 'r-tv-front-ready').setOrigin(0.5, 46 / 76), mark }));
      }
      const dark = !lit(r, tv.at);
      b.img.setTexture(`r-tv-${tv.face === 'S' ? 'front' : 'side'}-${tv.left ? 'on' : tv.ended ? 'ended' : 'ready'}`).setFlipX(tv.face === 'W').setDepth(dark ? 50.55 : 1 + tv.at.y).setAlpha(dark ? 0.75 : 1);
      b.mark.setText(tv.left ? String(tv.left) : tv.wound ? `${tv.wound}/${REWIND}` : '').setColor(tv.left && tv.left <= 2 ? '#ff8a6b' : '#fff6dc');
      if (tv.left && !r.over) for (const i of front(r, tv)) this.beams.push(this.add.rectangle(this.middle(spot(i)).x, this.middle(spot(i)).y, t, t, GLOW, 0.3).setDepth(0.14));
    }
    const soon = new Set(r.zombies.filter((z) => watching(z) && !seated(z)).flatMap((z) => beam(r, z).map(idx)));
    for (const i of soon) this.beams.push(this.add.rectangle(this.middle(spot(i)).x, this.middle(spot(i)).y, t - 6, t - 6, GOLD, 0.6).setDepth(0.19));
  }
  /** What one is good for: where they'd sit, and who of those you can see would come. */
  private aboutTv(tv: Tv) {
    const { r, tile: t } = this;
    this.forget();
    if (!tv.left) {
      for (const i of seats(r, tv)) this.shown.push(this.add.rectangle(this.middle(spot(i)).x, this.middle(spot(i)).y, t - 4, t - 4, GLOW, 0.5).setDepth(50.45));
      if (!tv.ended) for (const z of wouldWatch(r, tv).filter((z) => senses(r, z.at))) this.shown.push(this.add.circle(this.middle(z.at).x, this.middle(z.at).y, t * 0.5).setStrokeStyle(6, GOLD, 1).setDepth(61));
    }
    this.say(VIDEO.ABOUT[tv.left ? 'on' : tv.ended ? 'ended' : 'ready']);
  }
  /** The foam, where it gets to next, and how many turns it has left: over its tap, or over where a bottle was opened. It's thinner once it's nearly gone. */
  private showFoam(ms: number) {
    const { r, tile: t } = this;
    for (const o of this.bubbles) this.tweens.killTweensOf(o), o.destroy();
    this.bubbles = [];
    const left = new Map<number, number>();
    for (const f of r.foams) for (const i of covered(f)) left.set(i, Math.max(left.get(i) ?? 0, leftOf(f)));
    for (const [i, both] of this.froth) {
      if (left.has(i)) continue;
      this.froth.delete(i);
      this.tweens.killTweensOf(both);
      this.tweens.add({ targets: both, alpha: 0, scale: 0.7, duration: ms ? 350 : 0, onComplete: () => both.forEach((o) => o.destroy()) });
    }
    for (const [i, n] of left) {
      const { x, y } = this.middle(spot(i));
      let both = this.froth.get(i);
      if (!both) {
        both = [this.add.image(x, y, 'r-froth').setDepth(0.17), this.add.image(x, y, 'r-froth-front').setOrigin(0.5, 27 / 60).setDepth(1.7 + spot(i).y)];
        this.froth.set(i, both);
        if (ms) this.tweens.add({ targets: both, scale: { from: 0.3, to: 1 }, duration: 240, ease: 'Back.out' });
      }
      both[0].setAlpha(n <= 2 ? 0.55 : 0.92);
      both[1].setAlpha(n <= 2 ? 0.55 : 0.95);
    }
    for (const f of r.foams) {
      for (const i of nextFoam(f)) if (!left.has(i)) this.bubbles.push(this.add.image(this.middle(spot(i)).x, this.middle(spot(i)).y, 'r-froth-next').setDepth(lit(r, spot(i)) ? 0.18 : 50.5));
      const m = this.middle(f.at);
      const n = leftOf(f);
      this.bubbles.push(this.add.text(m.x + (f.tap ? 0 : t * 0.3), m.y - t * (f.tap ? 0.5 : 0.34), String(n), { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * (f.tap ? 0.56 : 0.46)}px`, color: n <= 2 ? '#ff8a6b' : '#fff6dc', stroke: '#2f2635', strokeThickness: t * 0.12 }).setOrigin(0.5).setDepth(61));
    }
    for (const [i, o] of this.things) {
      if (r.tiles[i] === 'X') o.setTexture(r.foams.some((f) => f.tap && idx(f.at) === i) ? 'r-X-on' : tapUsed(r, spot(i)) ? 'r-X-used' : 'r-X');
      if (r.tiles[i] === 'k' && r.finds[i]?.includes('kettle')) o.setTexture('r-k-kettle').setOrigin(0.5, 46 / 76);
      else if (r.tiles[i] === 'k' && o.texture.key === 'r-k-kettle') o.setTexture('r-k').setOrigin(0.5, 36 / 66);
    }
  }
  /** What somebody in town asked for, sticking out of its shelf until you take it. A light on it shows in the dark. */
  private showFavor() {
    const at = favorAt(this.r);
    if (at === null) for (const o of this.wanted.splice(0)) this.tweens.killTweensOf(o), o.destroy();
    if (at === null || this.wanted.length) return;
    const { x, y } = this.middle(spot(at));
    this.wanted = [this.add.image(x, y, 'r-favor').setDepth(1.02 + spot(at).y)];
    const { lamp } = FAVOR_WORDS[this.r.favor!];
    if (!lamp) return;
    const k = this.tile / 50;
    const light = this.add.circle(x + lamp[0] * k, y + lamp[1] * k, 6 * k, 0xffe9a8).setStrokeStyle(5 * k, 0xffcf73, 0.4).setDepth(50.55);
    this.wanted.push(light);
    this.tweens.add({ targets: light, alpha: { from: 1, to: 0.15 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  /** What a tap is good for: every tile its foam would get to. */
  private aboutTap(s: Spot) {
    const { r, tile: t } = this;
    this.forget();
    const used = tapUsed(r, s);
    if (!used) for (const i of flows(r, s).flat()) this.shown.push(this.add.rectangle(this.middle(spot(i)).x, this.middle(spot(i)).y, t - 4, t - 4, FROTH, 0.5).setDepth(50.45));
    this.say(BREWERY.ABOUT[!used ? 'ready' : r.foams.some((f) => f.tap && same(f.at, s)) ? 'on' : 'used']);
  }
  /** The solar farm: how each rack and box is, the shade by day, and the warmth by night. Right beside a control you see what it would do. */
  private showFarm() {
    const { r, tile: t } = this;
    if (!r.racks.length) return;
    for (const o of this.solar) this.tweens.killTweensOf(o), o.destroy();
    this.solar = [];
    for (const k of r.racks) {
      // Turned away from its shade
      for (const i of k.panels) {
        const how = r.night || !k.flat ? (k.flat ? '' : '-side') : k.side ? '-back' : '';
        this.things.get(i)?.setTexture(`r-a${how}`).setOrigin(0.5, how ? 41 / 76 : 36 / 66).setFlipX(!k.flat && !r.night && k.side === 1);
      }
      const m = this.middle(k.box);
      if (r.night) {
        this.things.get(idx(k.at))?.setTexture(k.on ? 'r-w-on' : 'r-w').setDepth(lit(r, k.at) ? 1 + k.at.y : 50.55);
        this.things.get(idx(k.box))?.setTexture(k.on ? 'r-h-on' : 'r-h').setOrigin(0.5, k.on ? 51 / 86 : 36 / 66).setDepth(k.on || lit(r, k.box) ? 1 + k.box.y : 50.55);
        if (k.on) this.solar.push(this.add.rectangle(m.x, m.y, t * 3 - 4, t * 3 - 4, WARM, 0.24).setDepth(0.14));
      } else for (const i of shadeOf(k)) this.solar.push(this.add.rectangle(this.middle(spot(i)).x, this.middle(spot(i)).y, t, t, SHADE, 0.42).setDepth(0.14));
    }
    const near = r.racks.find((k) => Math.abs(k.at.x - r.at.x) + Math.abs(k.at.y - r.at.y) === 1);
    if (near && !r.over && !this.turned) return void this.solar.push(...this.wouldBe(near)); // right after, it would only show the way back
    // Where those who are on their way will lie down
    for (const z of r.zombies) if (dozing(z) && !inBed(z) && senses(r, z.at)) this.solar.push(this.add.circle(this.middle(z.bed!).x, this.middle(z.bed!).y, t * 0.3).setStrokeStyle(5, GOLD, 0.9).setDepth(58));
  }
  /** Where a rack's shade would land, or whose box would go cold, and where whoever you can see would lie down. */
  private wouldBe(k: Rack) {
    const { r, tile: t } = this;
    const all: Phaser.GameObjects.GameObject[] = [];
    const tiles = !r.night ? shadeOf(k, k.side ? 0 : 1) : k.on ? [] : warmOf(r, k);
    for (const i of tiles) all.push(this.add.rectangle(this.middle(spot(i)).x, this.middle(spot(i)).y, t - 7, t - 7, r.night ? WARM : SHADE, 0.2).setStrokeStyle(4, GOLD, 0.95).setDepth(r.night ? 50.45 : 0.19));
    for (const { from, to } of wouldMove(r, k)) {
      if (!to || !senses(r, from)) continue;
      const [a, b] = [this.middle(from), this.middle(to)];
      const line = this.add.graphics().setDepth(58).lineStyle(t * 0.07, GOLD, 0.9);
      const n = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / (t * 0.3)));
      for (let i = 1; i < n - 1; i += 1) line.fillStyle(GOLD, 0.95).fillCircle(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, t * 0.045);
      all.push(line, this.add.circle(b.x, b.y, t * 0.3).setStrokeStyle(6, GOLD, 1).setDepth(58));
    }
    return all;
  }
  /** Where the next steps take you: the first in gold, and the rest paler as they go. On a clap, every tile you could go to has a ring. */
  private showPrints() {
    const { r, tile: t } = this;
    if (!r.dance) return;
    for (const o of this.prints) this.tweens.killTweensOf(o), o.destroy();
    this.prints = [];
    showSteps(this.stepBar!, r);
    if (r.over) return;
    const free = unminded(r);
    if (!free.length) return;
    const clap = beatAt(r) === '*';
    const box = (i: number, line: number) => {
      const m = this.middle(spot(i));
      return this.add.rectangle(m.x, m.y, t - 8, t - 8).setStrokeStyle(line, GOLD, 1).setDepth(lit(r, spot(i)) ? 0.35 : 50.6);
    };
    if (clap) for (const i of free) this.prints.push(box(i, 4));
    const way = wayAhead(r);
    const shown = new Set([idx(r.at)]);
    way.forEach((s, n) => {
      if (shown.has(idx(s))) return;
      shown.add(idx(s));
      const m = this.middle(s);
      const from = n ? way[n - 1] : r.at;
      const first = !n && !clap;
      this.prints.push(this.add.image(m.x, m.y, first ? 'r-print-next' : 'r-print').setAngle(DIRS.findIndex((d) => same(s, { x: from.x + STEP[d].x, y: from.y + STEP[d].y })) * 90).setAlpha(first ? 1 : 0.85 - n * 0.13).setDepth(0.36));
    });
    if (!clap) this.prints.push(box(free[0], 7));
  }
  /** Everybody in the line bends their knees at a step, and hops on a clap. So do you, in step. Cumin does whatever he likes. */
  private groove(ev: Event[]) {
    const { r, tile: t } = this;
    if (!r.dance || ev.some((e) => e.t === 'song')) return;
    const clap = beatAt(r, -1) === '*';
    const inLine = r.zombies.filter((z) => dancing(r, z) && lit(r, z.at)).flatMap((z) => this.bodies.get(z.id)?.img ?? []);
    const all = [...inLine, ...(r.dance.inStep && onFloor(r, r.at) ? [this.hero] : [])];
    for (const o of all) {
      const was = o.displayOriginY;
      this.tweens.add({ targets: o, ...(clap ? { displayOriginY: was + t * 0.16 } : { scaleY: 0.84 }), duration: 85, yoyo: true, ease: 'Quad.out', onComplete: () => void (o.active && (o.setScale(o.scaleX, 1), (o.displayOriginY = was))) });
    }
    const near = houndHere(r) && onFloor(r, r.hound!.at) && !r.hound!.nerves ? this.hound : null;
    if (near) this.tweens.add({ targets: near, angle: { from: -14, to: 14 }, duration: 75, yoyo: true, repeat: 1, onComplete: () => near.active && near.setAngle(0).toggleFlipX() });
  }
  /** What a control would do, from anywhere. */
  private aboutRack(k: Rack) {
    const { r } = this;
    this.forget();
    this.shown.push(...this.wouldBe(k));
    const moved = wouldMove(r, k).filter((o) => senses(r, o.from));
    this.say(FARM.ABOUT[!r.night ? 'day' : !k.on ? 'off' : r.racks.every((o) => o === k || !o.on) ? 'onAll' : moved.length ? 'on' : 'onNone']);
  }
  /** Gadgets at work, on the floor or on a zombie. They show in the dark too: you put them there. A clock says how long until it rings, and then for how long it still will. */
  private showGadgets(ms: number) {
    const { r, tile: t } = this;
    for (const o of this.put) this.tweens.killTweensOf(o), o.destroy();
    this.put = r.marbles.map((i) => {
      const m = this.middle(spot(i));
      return this.add.image(m.x, m.y, 'r-marbles').setDepth(lit(r, spot(i)) ? 0.4 : 50.6);
    });
    // The sleeper in front of a lesson's cupboard. His snore shows in the dark as well, so you know what the clock is for
    if (r.cupboard?.item === 'alarm' && !r.cupboard.up && !r.cupboard.past) {
      const m = this.middle(r.cupboard.at);
      const snore = this.add.text(m.x + t * 0.42, m.y - t * 0.3, 'z', { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.46}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: t * 0.1 }).setOrigin(0.5).setDepth(61);
      this.tweens.add({ targets: snore, y: snore.y - t * 0.14, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.put.push(snore);
    }
    for (const { at, left, rings } of r.clocks) {
      const m = this.middle(at);
      const pic = this.add.image(m.x, m.y + t * 0.08, 'r-clock').setDepth(lit(r, at) ? 1.45 + at.y : 50.8);
      if (!left) this.tweens.add({ targets: pic, angle: { from: -13, to: 13 }, duration: 60, yoyo: true, repeat: -1 });
      const n = this.add.text(m.x + t * 0.3, m.y - t * 0.3, String(left || rings), { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.44}px`, color: left ? '#fff6dc' : '#ffd98a', stroke: '#2f2635', strokeThickness: t * 0.1 }).setOrigin(0.5).setDepth(61);
      this.put.push(pic, n);
    }
    if (r.foil) {
      const m = this.middle(r.foil.at);
      this.put.push(this.add.image(m.x, m.y + t * 0.12, 'r-foil').setDepth(lit(r, r.foil.at) ? 0.42 : 50.6));
    }
    for (const at of r.fires) {
      const m = this.middle(at);
      const glow = this.add.circle(m.x, m.y, t * 1.5, 0xffb454, 0.2).setDepth(0.36);
      const pic = this.add.image(m.x, m.y + t * 0.2, 'r-fire').setOrigin(0.5, 0.75).setDepth(1.35 + at.y);
      this.tweens.add({ targets: glow, scale: 1.12, alpha: 0.7, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: pic, scaleY: 1.06, duration: 190, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.put.push(glow, pic);
    }
    // The floor is warm as far as the light goes
    if (r.fires.length) r.tiles.forEach((_, i) => firelit(r, spot(i)) && this.put.push(this.add.rectangle(this.middle(spot(i)).x, this.middle(spot(i)).y, t, t, 0xffb454, 0.2).setDepth(0.35)));
    const count = (n: number) => this.add.text(0, 0, String(n), { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.4}px`, color: '#ffd98a', stroke: '#2f2635', strokeThickness: t * 0.1 }).setOrigin(0.5).setDepth(61);
    if (r.cans) {
      const m = this.middle(r.cans.at);
      this.put.push(this.add.image(m.x, m.y + t * 0.06, 'r-cans').setDepth(lit(r, r.cans.at) ? 1.35 + r.cans.at.y : 50.8), count(r.cans.left).setPosition(m.x + t * 0.34, m.y - t * 0.32));
    }
    for (const [toy, img] of this.cars) if (!r.toys.includes(toy)) this.cars.delete(toy), this.tweens.add({ targets: img, alpha: 0, angle: 70, duration: 400, onComplete: () => img.destroy() });
    for (const toy of r.toys) {
      const m = this.middle(toy.at);
      const from = this.middle(ms ? { x: toy.at.x - STEP[toy.way].x, y: toy.at.y - STEP[toy.way].y } : toy.at);
      let img = this.cars.get(toy);
      if (!img) this.cars.set(toy, (img = this.add.image(from.x, from.y, `r-toy-${toy.way === 'N' ? 'back' : toy.way === 'S' ? 'front' : 'side'}`).setFlipX(toy.way === 'W')));
      img.setDepth(lit(r, toy.at) ? 1.42 + toy.at.y : 50.8);
      if (ms) this.tweens.add({ targets: img, x: m.x, y: m.y, duration: ms });
      if (toy.left < BUZZ) {
        this.tweens.killTweensOf(img);
        img.setPosition(m.x, m.y);
        this.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 50, yoyo: true, repeat: -1 });
        this.put.push(count(toy.left).setPosition(m.x + t * 0.3, m.y - t * 0.3));
      }
    }
    // On his back, in the dark too: you can hear where he is
    for (const z of r.zombies) {
      if (!z.bell) continue;
      const m = this.middle(z.at);
      const was = this.bodies.get(z.id)?.img ?? m; // he moves later in this same refresh
      const at = ms ? { x: was.x, y: was.y } : m;
      const pic = this.add.image(at.x - t * 0.26, at.y + t * 0.12, 'r-bell').setDepth(60);
      const n = count(Math.min(z.bell, JINGLES)).setPosition(at.x - t * 0.26, at.y + t * 0.4);
      if (ms) this.tweens.add({ targets: [pic, n], x: m.x - t * 0.26, duration: ms }), this.tweens.add({ targets: pic, y: m.y + t * 0.12, duration: ms }), this.tweens.add({ targets: n, y: m.y + t * 0.4, duration: ms });
      this.put.push(pic, n);
    }
  }
  /** Opens or shuts the pouch: its buttons take the place of the usual ones. */
  private openPouch(open: boolean) {
    if (this.busy || panelOpen()) return;
    if (this.aiming) this.aim(null);
    this.pouch = open;
    this.forget();
    this.top.calm();
    if (open) {
      const { FOIL } = BENCH_ON_RAID;
      const foil = canPull(this.r) ? FOIL.AGAIN : this.r.spreads ? FOIL.POUCHED : '';
      const have = GADGETS.filter((g) => this.r.gadgets[g] || (g === 'yoyo' && this.r.yoyo) || (g === 'cans' && this.r.cans));
      const c = waiting(this.r);
      const out = c && ((c.item === 'cans' && this.r.cans) || (c.item === 'yoyo' && this.r.yoyo)) ? LESSON_WORDS[c.item].OUT : null;
      if (out) this.say(out);
      else if (c) this.say(LESSON_WORDS[c.item].HERE[(c.item === 'yoyo' ? this.r.tiles.some((_, i) => canSling(this.r, spot(i)) && inEarshot(c, spot(i))) : c.item === 'foam' ? same(this.r.at, inFront(c)) : c.item === 'flash' ? steps(this.r.at, inFront(c)) < BLIND && canFlash(this.r, c.at) : inEarshot(c, this.r.at)) ? 'yes' : 'no']);
      else if (foil) this.say(have.length < 3 ? [foil, ...have.map((g) => BENCH_ON_RAID.POUCHED[g])].join(' ') : BENCH_ON_RAID.POUCH_ALL);
      else this.say(have.every((g) => ['alarm', 'marbles', 'soup', 'foam'].includes(g)) ? (this.r.gadgets.foam ? BENCH_ON_RAID.POUCH_FOAM : BENCH_ON_RAID.POUCH) : have.length > 3 ? BENCH_ON_RAID.POUCH_ALL : have.map((g) => BENCH_ON_RAID.POUCHED[g]).join(' '));
    }
    this.dock();
  }
  /** Uses one, or says why not. */
  private useGadget(id: Gadget | 'foil') {
    if (this.busy || panelOpen()) return;
    if (id === 'foil') {
      const why = canPull(this.r) ? null : cantSpread(this.r);
      return why ? this.say(BENCH_ON_RAID.FOIL[why === 'none' ? 'NONE' : why === 'out' ? 'OUT' : 'HERE']) : this.play(canPull(this.r) ? 'gp' : 'gb');
    }
    if (id === 'cans' && this.r.cans) return this.aim('rattle');
    const why = cantUse(this.r, id);
    if (!why) return isAimed(id) ? this.aim(id) : this.play(USE[id]);
    this.say(why === 'none' ? BENCH_ON_RAID.NONE[id] : why === 'well' ? BENCH_ON_RAID.WELL : why === 'nobody' ? (id === 'flash' ? BENCH_ON_RAID.NO_TARGET : BENCH_ON_RAID.NOBODY) : why === 'dark' ? BENCH_ON_RAID.NO_LIGHT : why === 'day' ? BENCH_ON_RAID.DAY : BENCH_ON_RAID.HERE);
  }
  /** Points the rocket, the toy car, the bell or the sample tile, and shows what would come of it. Nothing happens until you press the button. */
  private point(at: number | Dir) {
    const { r, tile: t } = this;
    const what = this.aiming as Exclude<Aimed, 'yoyo'> | 'rattle';
    this.forget();
    this.target = at;
    const ring = (s: Spot, c: number, size = 0.48) => {
      const m = this.middle(s);
      const o = this.add.circle(m.x, m.y, t * size).setStrokeStyle(8, c, 1).setDepth(61.5);
      this.tweens.add({ targets: o, scale: 0.84, duration: 420, yoyo: true, repeat: -1 });
      this.shown.push(o);
    };
    let come: Zombie[];
    if (what === 'rocket') {
      const s = spot(at as number);
      const m = this.middle(s);
      come = wouldCome(r, s, HEAR_BANG);
      ring(s, GOLD, 0.36);
      this.shown.push(this.add.image(m.x, m.y - t * 0.2, 'r-rocket').setAngle(180).setScale(0.6).setDepth(63));
    } else if (what === 'toy') {
      const way = toyWay(r, at as Dir);
      const end = this.middle(way.at(-1)!);
      come = wouldFollow(r, at as Dir);
      for (const s of way) {
        const m = this.middle(s);
        this.shown.push(this.add.rectangle(m.x, m.y, t - 6, t - 6, GOLD, 0.55).setStrokeStyle(5, 0xfff6dc, 1).setDepth(lit(r, s) ? 0.35 : 57.2));
      }
      this.shown.push(this.add.image(end.x, end.y, `r-toy-${at === 'N' ? 'back' : at === 'S' ? 'front' : 'side'}`).setFlipX(at === 'W').setDepth(63));
    } else if (what === 'rattle') {
      come = wouldCome(r, r.cans!.at, HEAR_RATTLE);
      ring(r.cans!.at, GOLD);
    } else if (what === 'flash') {
      const s = spot(at as number);
      ring(s, GOLD);
      if (waiting(r)?.item === 'flash') this.say(LESSON_WORDS.flash.POINT![poses(r, s) ? 'yes' : 'no']);
      else this.say(BENCH_ON_RAID.POINT.flash[r.zombies.some((z) => same(z.at, s) && z.mood === 'chase') ? 'one' : 'none']);
      return this.dock();
    } else {
      const z = clipOn(r, at as Dir)!;
      come = wouldCome(r, z.at, HEAR_JINGLE, z);
      ring(z.at, GOLD);
    }
    // Only those you can see: who else is out there is for you to find out
    const near = come.filter((z) => senses(r, z.at));
    for (const z of near) ring(z.at, BLUE);
    const say = BENCH_ON_RAID.POINT[what];
    // And whoever is in front of a lesson's cupboard
    const c = waiting(r);
    if (c && c.item === (what === 'rattle' ? 'cans' : what) && !pouring(r)) {
      const hears = (what === 'toy' ? toyWay(r, at as Dir) : what === 'rattle' ? [r.cans!.at] : [what === 'rocket' ? spot(at as number) : clipOn(r, at as Dir)!.at]).some((s) => inEarshot(c, s));
      if (hears) ring(c.at, BLUE);
      this.say(LESSON_WORDS[c.item].POINT![hears ? 'yes' : 'no']);
      return this.dock();
    }
    this.say(pouring(r) ? BENCH_ON_RAID.POURS : say[near.length > 1 ? 'many' : near.length ? 'one' : 'none'].replace('{}', String(near.length)));
    this.dock();
  }
  /** You've seen what it does, and you mean it. */
  private fire() {
    const { aiming, target } = this;
    if (this.busy || panelOpen()) return;
    if (aiming === 'rattle') return this.play('gr');
    if (target === null) return this.say(BENCH_ON_RAID.POINT[aiming as 'rocket' | 'toy' | 'bell' | 'flash'].aim);
    if (aiming === 'flash') return this.glint(spot(target as number));
    if (aiming !== 'rocket') return this.play(aiming === 'toy' ? `v${target as Dir}` : `j${target as Dir}`);
    this.aim(null);
    const [from, to] = [this.middle(this.r.at), this.middle(spot(target as number))];
    const o = this.add.image(from.x, from.y, 'r-rocket').setScale(0.7).setDepth(70);
    this.busy = true;
    play('whee', { vol: 0.7 });
    // Up, over everything, and down again nose first
    const top = Math.min(from.y, to.y) - this.tile * 2.5;
    const way = { k: 0 };
    this.tweens.add({ targets: way, k: 1, duration: 560, onUpdate: () => {
      const { k } = way;
      const x = from.x + (to.x - from.x) * k;
      const y = (1 - k) ** 2 * from.y + 2 * k * (1 - k) * (2 * top - (from.y + to.y) / 2) + k * k * to.y;
      if (k) o.setRotation(Math.atan2(y - o.y, x - o.x) + Math.PI / 2);
      o.setPosition(x, y);
    }, onComplete: () => {
      o.destroy();
      this.busy = false;
      this.play(`b${target as number}`);
    } });
  }
  /** A beam of light, off the tile and right into its eyes. By day it's the sun's, and by night yours. */
  private glint(s: Spot) {
    this.aim(null);
    const [from, to] = [this.middle(this.r.at), this.middle(s)];
    const t = this.tile;
    if (to.x !== from.x) for (const o of [this.hero, this.pack]) o.setFlipX(to.x < from.x);
    const beam = this.add.graphics().setDepth(69);
    for (const [w, a] of [[0.5, 0.35], [0.24, 0.7], [0.08, 1]]) beam.lineStyle(t * w, 0xfff2c4, a).lineBetween(from.x, from.y, to.x, to.y - t * 0.2);
    const star = this.add.star(to.x, to.y - t * 0.2, 8, t * 0.16, t * 0.62, 0xffffff, 0.95).setDepth(70).setScale(0.3);
    this.busy = true;
    this.tweens.add({ targets: star, scale: 1, angle: 40, duration: 170, onComplete: () => {
      this.busy = false;
      this.play(`l${idx(s)}`);
      this.tweens.add({ targets: [beam, star], alpha: 0, duration: 260, onComplete: () => (beam.destroy(), star.destroy()) });
    } });
  }
  private forget() {
    for (const o of this.shown) this.tweens.killTweensOf(o), o.destroy();
    this.shown = [];
    this.minded = null;
  }
  /** Before you'd step in a trap: the first swipe only shows what it does, and costs no turn. True if this one is meant. */
  private sure(d: Dir) {
    const to = { x: this.r.at.x + STEP[d].x, y: this.r.at.y + STEP[d].y };
    const o = trapAt(this.r, to);
    if (!o || this.r.held || this.r.zombies.some((z) => same(z.at, to))) return true;
    this.swipes.release();
    if (this.minded?.i !== idx(to)) {
      this.explain(o, true);
      this.minded = { i: idx(to), at: performance.now() };
      return false;
    }
    return performance.now() - this.minded.at >= SURE;
  }
  /** Off it goes, and whoever it hits is down as it gets there. */
  private rollWheels(ev: Event[]) {
    for (const e of ev) {
      if (e.t !== 'launched') continue;
      const [from, to] = [this.middle(e.way[0]), this.middle(e.way[e.way.length - 1])];
      const PACE = 60; // a tile
      const o = this.add.image(from.x, from.y, 'r-wheel').setDepth(58);
      this.tweens.add({ targets: o, x: to.x, y: to.y, angle: 200 * e.way.length * (to.x < from.x ? -1 : 1), duration: PACE * e.way.length, onComplete: () => this.tweens.add({ targets: o, alpha: 0, duration: 250, onComplete: () => o.destroy() }) });
      for (const b of ev) if (b.t === 'bowled') this.time.delayedCall(PACE * Math.max(0, e.way.findIndex((s) => same(s, b.at))), () => this.float(b.at, 'BONK!', '#ffd98a'));
    }
    if (ev.some((e) => e.t === 'bowled' || e.t === 'knocked')) this.cameras.main.shake(100, 0.007);
  }

  private highUp(s: Spot) {
    const all = upHigh(this.r, s);
    if (!all) return SHELVES.EMPTY;
    const what = `${all.length > 1 ? `${all.length} ` : ''}${this.names[all[0]]}`;
    return SHELVES.HIGH[this.r.casts ? 'rod' : this.r.kit?.rod ? 'done' : 'none'].replace('{}', what[0].toUpperCase() + what.slice(1));
  }

  /** The sea lions, the food they're after, and the tiles where they'd bark. */
  private showLions(ms: number) {
    const { r, tile: t } = this;
    if (!r.lions.length) return;
    const gold = new Set(touchy(r));
    this.wary.forEach((o, i) => o.setVisible(gold.has(i)));
    for (const l of r.lions) {
      const m = this.middle(l.at);
      let b = this.lionBodies.get(l.id);
      if (!b) {
        const mark = this.add.text(m.x, m.y, '', { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.4}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: t * 0.09 }).setOrigin(0.5, 1).setDepth(61);
        b = { img: this.add.image(m.x, m.y, 'r-lion').setOrigin(0.5, 32 / 56).setFlipX(l.id % 2 === 1), mark };
        this.lionBodies.set(l.id, b);
      }
      const { img, mark } = b;
      if (Math.abs(img.x - m.x) > 2) img.setFlipX(m.x < img.x);
      const awake = l.mood !== 'asleep' || l.rest > 1;
      img.setTexture(awake ? 'r-lion-up' : 'r-lion').setDepth(1.45 + l.at.y);
      if (ms) this.tweens.add({ targets: img, x: m.x, y: m.y, duration: ms }), this.tweens.add({ targets: mark, x: m.x, y: m.y - t * 0.38, duration: ms });
      else img.setPosition(m.x, m.y), mark.setPosition(m.x, m.y - t * 0.38);
      mark.setText(l.mood === 'eating' || l.mood === 'aside' ? String(l.timer) : l.mood === 'asleep' && !l.rest ? 'z' : '').setColor(l.mood === 'eating' ? '#ffd98a' : '#fff6dc').setVisible(lit(r, l.at));
    }
    for (const o of this.snacks) o.destroy();
    this.snacks = [...new Set(r.lions.flatMap((l) => (l.mood === 'going' && l.goal ? [idx(l.goal)] : [])))].map((i) => {
      const m = this.middle(spot(i));
      return this.add.image(m.x, m.y + t * 0.1, this.fishy.has(i) ? 'r-fish' : 'r-snack').setScale(this.fishy.has(i) ? 0.9 : 0.7).setDepth(1.4 + spot(i).y);
    });
  }

  /** Cumin, and the ring of planks around his crates, which shows through the dark. */
  private showDog(ms: number) {
    const { r, tile: t } = this;
    if (!r.dog) return;
    const { dog } = r;
    const m = this.middle(dog.at);
    const wedged = r.night && r.tiles[idx(dog.at)] === '~';
    if (!this.dog) {
      const mark = this.add.text(m.x, m.y, '', { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.4}px`, color: '#ffd98a', stroke: '#2f2635', strokeThickness: t * 0.09 }).setOrigin(0.5, 1).setDepth(61);
      this.dog = { img: this.add.image(m.x, m.y, 'r-cumin-flat').setOrigin(0.5, 48 / 76), mark };
    }
    const { img, mark } = this.dog;
    const far = Math.hypot(img.x - m.x, img.y - m.y) > 2;
    const how = wedged ? `crates-${dog.done || r.pal?.busy === 'dog' ? 'happy' : 'scared'}` : dog.mood === 'dozing' || dog.done ? (r.cumin === 3 ? 'happy' : 'flat') : dog.mood === 'barking' ? (far ? 'run' : 'loud') : far ? 'run' : 'happy';
    if (Math.abs(img.x - m.x) > 2) img.setFlipX(m.x < img.x);
    else if (how === 'loud') img.setFlipX(dog.post.x < dog.at.x);
    img.setTexture(`r-cumin-${how}`).setOrigin(0.5, wedged ? 44 / 76 : 48 / 76).setDepth(1.42 + dog.at.y);
    const up = t * (wedged ? 0.62 : how === 'flat' ? 0.4 : 0.72);
    if (ms) this.tweens.add({ targets: img, x: m.x, y: m.y, duration: ms }), this.tweens.add({ targets: mark, x: m.x, y: m.y - up, duration: ms });
    else img.setPosition(m.x, m.y), mark.setPosition(m.x, m.y - up);
    mark.setText(dog.done ? '' : dog.mood === 'barking' ? String(dog.n) : dog.mood === 'shaking' ? (r.pal?.busy ? `${dog.n}/${CALM}` : '') : dog.mood === 'torn' ? '' : 'z').setVisible(wedged || lit(r, dog.at));
    this.showTug(ms);
    const near = new Set(ring(r));
    const safe = near.size > 0 && ringSafe(r);
    this.rings.forEach((o, i) => o.setVisible(near.has(i)).setFillStyle(BLUE, safe ? 0.12 : 0).setStrokeStyle(5, safe ? BLUE : RED, safe ? 0.75 : 0.95));
    // He shakes, until there's somebody with him
    const shakes = wedged && !dog.done && !r.pal?.busy;
    if (shakes) this.shaking ??= this.tweens.add({ targets: img, angle: { from: -2, to: 2 }, duration: 70, yoyo: true, repeat: -1 });
    else if (this.shaking) {
      this.shaking.remove();
      this.shaking = null;
      img.setAngle(0);
    }
  }

  /** Wren: up on her bike behind the bench, with how far she is over it, or out on her line. */
  private showWren(ms: number) {
    const { r, tile: t } = this;
    const { maker } = r;
    if (!maker || maker.mood === 'out' || maker.mood === 'hidden') return;
    const bench = this.things.get(idx(maker.bench));
    bench?.setTexture(`r-Z-open${r.bare.includes(idx(maker.bench)) ? '-bare' : ''}`);
    if (maker.mood === 'moved') return;
    const out = maker.mood === 'riding' && maker.n > 0;
    const m = this.middle(maker.at);
    const y = m.y + t * (out ? 0.34 : 0.1);
    if (!this.wren) {
      const mark = this.add.text(m.x, m.y, '', { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.42}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: t * 0.1 }).setOrigin(0.5).setDepth(61);
      this.wren = { img: this.add.image(m.x, y, 'r-wren-0').setOrigin(0.5, 114 / 122).setScale(0.78), mark, line: this.add.graphics().setDepth(0.17) };
      if (maker.mood === 'gone') this.wren.img.setVisible(false);
    }
    const { img, mark, line } = this.wren;
    img.setTexture(`r-wren-${r.wren === 1 ? 0 : maker.mood === 'bench' && !maker.handed ? 1 : 2}`);
    // By her own lamp, she shows in the dark, and so does the bench
    bench?.setDepth(maker.mood === 'working' ? 50.85 : 1 + maker.bench.y);
    img.setDepth(maker.mood === 'working' ? 50.8 : out || maker.mood === 'gone' ? 1.6 + maker.at.y : 0.98 + maker.bench.y);
    img.setAlpha(out && [r, ...r.zombies].some((z) => same(z.at, maker.at)) ? 0.6 : 1); // so you can see who's under her
    if (Math.abs(m.x - img.x) > 2) img.setFlipX(m.x < img.x);
    if (ms) this.tweens.add({ targets: img, x: m.x, y, duration: ms });
    else img.setPosition(m.x, y);
    if (maker.mood === 'gone' && img.visible && ms) {
      // Off down the road, on whichever side she's nearer to
      const side = m.x < this.scale.width / 2 ? -1 : 1;
      this.tweens.add({ targets: img, x: side < 0 ? -t : this.scale.width + t, delay: ms, duration: 700, onStart: () => img.setFlipX(side < 0), onComplete: () => img.setVisible(false) });
    }

    const near = new Set(elbowRoom(r));
    const safe = near.size > 0 && undisturbed(r);
    this.rings.forEach((o, i) => o.setVisible(near.has(i)).setFillStyle(BLUE, safe ? 0.1 : 0).setStrokeStyle(5, safe ? BLUE : RED, safe ? 0.7 : 0.95));
    const b = this.middle(maker.bench);
    mark.setPosition(b.x, b.y + t * 0.18).setText(maker.mood === 'working' ? `${maker.n}/${WORK}` : '').setColor(safe ? '#fff6dc' : '#ff8a6b');

    // Her line to the road, with whatever is still in the way of it framed. It shows from the start, so you can plan
    line.clear();
    const way = r.wren === 2 && !r.night && !r.over ? (maker.mood === 'riding' ? [maker.at, ...lineLeft(r)] : [maker.bench, ...maker.way]) : [];
    if (way.length < 2) return;
    line.lineStyle(t * 0.11, 0x2f2635, 0.35);
    const path = (dy: number) => way.slice(1).forEach((s, i) => line.lineBetween(this.middle(way[i]).x, this.middle(way[i]).y + dy, this.middle(s).x, this.middle(s).y + dy));
    path(t * 0.03);
    line.lineStyle(t * 0.09, GOLD, 1);
    path(0);
    const last = way[way.length - 1];
    const e = this.middle(last);
    line.fillStyle(GOLD, 1).fillTriangle(e.x - t * 0.2, e.y, e.x + t * 0.2, e.y, e.x, e.y + t * 0.3);
    for (const s of way.slice(1)) {
      if (!inHerWay(r, s)) continue;
      const c = this.middle(s);
      line.lineStyle(t * 0.09, RED, 1).strokeRect(c.x - t * 0.46, c.y - t * 0.46, t * 0.92, t * 0.92);
    }
  }

  /** The last step before he's yours: the road as the goal, a sign over him for whom he's after, and a ring round the sea lion that has him. */
  private showTug(ms: number) {
    const { r, tile: t } = this;
    const how = tug(r);
    if (!how) {
      if (this.tugging) for (const o of [this.tugging.sign, this.tugging.held, ...this.tugging.road]) this.tweens.killTweensOf(o), o.destroy();
      this.tugging = null;
      return;
    }
    if (!this.tugging) {
      const y = r.tiles.indexOf('E') / COLS;
      const [a, b] = [this.middle({ x: 0, y }), this.middle({ x: COLS - 1, y })];
      const x = (a.x + b.x) / 2;
      const strip = this.add.rectangle(x, a.y, t * COLS - 10, t - 10, 0xfff6dc, 0.14).setStrokeStyle(5, 0xfff6dc, 0.95).setDepth(0.25);
      const text = this.add.text(a.x - t * 0.3, a.y, AT_DOCKS.ROAD, { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.42}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: t * 0.09 }).setOrigin(0, 0.5).setDepth(0.3); // clear of where you start
      this.tugging = {
        sign: this.add.image(0, 0, 'r-after-null').setOrigin(0.5, 1).setDepth(61),
        held: this.add.circle(0, 0, t * 0.62).setStrokeStyle(7, GOLD, 1).setDepth(59),
        road: [strip, text],
      };
      this.tweens.add({ targets: [strip, text], alpha: 0.55, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: this.tugging.held, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
    }
    const { sign, held } = this.tugging;
    const m = this.middle(r.dog!.at);
    const to = { x: m.x, y: m.y - t * 0.62 };
    sign.setTexture(`r-after-${how === 'moose' || how === 'lion' ? how : null}`);
    if (ms && sign.x) this.tweens.add({ targets: sign, ...to, duration: ms });
    else sign.setPosition(to.x, to.y);
    const lion = keeper(r);
    held.setVisible(!!lion);
    if (lion) held.setPosition(this.middle(lion.at).x, this.middle(lion.at).y);
  }

  /** Cumin, along with you: a step behind, or against your leg when he's scared. */
  private showHound(ms: number) {
    const { r, tile: t } = this;
    const { hound } = r;
    if (!hound) return;
    const { nerves } = hound;
    const m = this.middle(hound.at);
    const h = this.middle(r.at);
    const lean = nerves * 0.2;
    const deep = foamy(r, hound.at) ? t * 0.2 : 0; // up to his ears
    const to = { x: m.x + (h.x - m.x) * lean, y: m.y + (h.y - m.y) * lean + deep };
    this.hound ??= this.add.image(to.x, to.y, 'r-cumin-happy').setOrigin(0.5, 48 / 76).setScale(0.8);
    const img = this.hound;
    const far = Math.hypot(img.x - to.x, img.y - to.y) > t * 1.4;
    if (Math.abs(img.x - to.x) > 2) img.setFlipX(to.x < img.x);
    img.setTexture(`r-cumin-${far && ms ? 'run' : nerves ? 'scared' : 'happy'}`).setDepth(1.35 + hound.at.y);
    if (ms) this.tweens.add({ targets: img, ...to, duration: far ? 220 : ms, onComplete: () => img.setTexture(`r-cumin-${hound.nerves ? 'scared' : 'happy'}`) });
    else img.setPosition(to.x, to.y);
    if (nerves === 2) this.trembling ??= this.tweens.add({ targets: img, angle: { from: -2.5, to: 2.5 }, duration: 70, yoyo: true, repeat: -1 });
    else if (this.trembling) {
      this.trembling.remove();
      this.trembling = null;
      img.setAngle(0);
    }
  }

  /** He charges, and whoever is in the way goes down as he gets there. The rules have it all done already. Says how long it takes. */
  private runDown(ev: Event[]) {
    const run = ev.find((e) => e.t === 'charge');
    const img = this.hound;
    if (run?.t !== 'charge' || !img) return 0;
    const PACE = 55; // a tile
    const { way } = run;
    const last = way[way.length - 1];
    const end = this.middle(last);
    const from = this.middle(run.at);
    this.tweens.killTweensOf(img);
    this.trembling = null;
    img.setAngle(0).setPosition(from.x, from.y).setTexture('r-cumin-run').setDepth(1.6 + Math.max(run.at.y, last.y));
    if (last.x !== run.at.x) img.setFlipX(last.x < run.at.x);
    this.tweens.add({ targets: img, x: end.x, y: end.y, duration: way.length * PACE });
    const when = (s: Spot) => (way.findIndex((w) => same(w, s)) + 1) * PACE;
    for (const e of ev)
      if (e.t === 'flattened' || e.t === 'toppled')
        this.time.delayedCall(when(e.at), () => {
          this.float(e.at, e.t === 'toppled' ? 'Thud!' : 'BONK!', '#ffd98a');
          this.cameras.main.shake(70, 0.005);
          if (e.t === 'flattened') this.bodies.get(e.id)?.img.setAngle(82);
        });
    return way.length * PACE;
  }

  /** Where another one will come in, and in how many turns. It shows in the dark, too. */
  private showComing(z: Zombie | null) {
    const { r, tile: t } = this;
    for (const o of this.coming) this.tweens.killTweensOf(o), o.destroy();
    this.coming = [];
    if (!z || r.over) return;
    const m = this.middle(z.at);
    const frame = this.add.rectangle(m.x, m.y, t - 6, t - 6, 0x2f2635, 0.55).setStrokeStyle(6, 0xff8a6b, 1).setDepth(60.2);
    const who = this.add.image(m.x, m.y, 'r-zombie').setOrigin(0.5, 32 / 56).setFlipX(z.face === 'W').setAlpha(0.55).setDepth(60.3);
    const n = this.add.text(m.x, m.y + t * 0.02, String(r.coming!.left), { fontFamily: 'Jost', fontStyle: '800', fontSize: `${t * 0.62}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: t * 0.12 }).setOrigin(0.5).setDepth(61);
    this.tweens.add({ targets: frame, scale: 1.12, duration: 420, yoyo: true, repeat: -1 });
    this.coming = [frame, who, n];
  }

  private body(z: Zombie): Body {
    let b = this.bodies.get(z.id);
    if (!b) {
      const m = this.middle(z.at);
      const mark = this.add.text(m.x, m.y, '', { fontFamily: 'Jost', fontStyle: '800', fontSize: `${this.tile * 0.46}px`, color: '#fff6dc', stroke: '#2f2635', strokeThickness: this.tile * 0.09 }).setOrigin(0.5, 1).setDepth(61);
      b = { img: this.add.image(m.x, m.y, 'r-zombie').setOrigin(0.5, 32 / 56), mark, eyes: this.add.image(m.x, m.y, 'r-eyes').setOrigin(0.5, 32 / 56).setDepth(60) };
      this.bodies.set(z.id, b);
    }
    return b;
  }

  /** Moves everything to where the rules say it is. */
  private refresh(ms: number) {
    const { r, tile: t } = this;
    const move = (targets: object | object[], s: Spot, dy = 0) => {
      const m = this.middle(s);
      if (ms) this.tweens.add({ targets, x: m.x, y: m.y + dy, duration: ms });
      else for (const o of [targets].flat() as { x: number; y: number }[]) Object.assign(o, { x: m.x, y: m.y + dy });
    };
    const packed = inPack(r);
    const hopped = this.pack.visible && !packed; // out of your backpack, from where you were
    if (hopped) this.moose.img.setPosition(this.hero.x, this.hero.y).setAlpha(1).setVisible(true);
    move([this.hero, this.pack], r.at);
    this.hero.setDepth(1.5 + r.at.y).setAlpha(hiding(r) ? 0.45 : 1);
    this.pack.setDepth(1.49 + r.at.y).setAlpha(this.hero.alpha).setFlipX(this.hero.flipX).setVisible(packed);
    for (const [id, b] of this.bodies)
      if (!r.zombies.some((z) => z.id === id)) {
        this.bodies.delete(id);
        b.mark.destroy();
        b.eyes.destroy();
        this.tweens.add({ targets: b.img, alpha: 0, angle: 80, duration: 320, onComplete: () => b.img.destroy() });
      }
    if (r.cat) {
      const { img, eyes } = this.moose;
      // Until you've had a proper look at him, he's only a pair of eyes. He doesn't slide in from wherever he hid
      const jump = !img.visible && !eyes.visible;
      const c = this.middle(r.cat.at);
      if (jump) img.setPosition(c.x, c.y), eyes.setPosition(c.x, c.y);
      else move([img, eyes], r.cat.at);
      img.setVisible(!!r.moose && seesMoose(r)).setDepth(1.3 + r.cat.at.y);
      eyes.setVisible(!img.visible && seesEyes(r));
    }
    if (r.pal) {
      const { img } = this.moose;
      const here = palHere(r);
      const { busy } = r.pal;
      if (busy && r.dog) {
        // On top of the post, or in behind the crates with Cumin
        const s = busy === 'post' ? r.dog.post : r.dog.at;
        const m = this.middle(s);
        const to = { x: m.x + (busy === 'post' ? 0 : t * 0.42), y: m.y - t * (busy === 'post' ? 0.86 : 0.3) };
        img.setVisible(true).setAlpha(1).setDepth(1.6 + s.y);
        if (ms) this.tweens.add({ targets: img, ...to, duration: 260, ease: 'Quad.out' });
        else img.setPosition(to.x, to.y);
      } else if (packed) {
        this.tweens.killTweensOf(img);
        img.setVisible(false);
      } else if (here && !img.visible) {
        const c = this.middle(r.pal.at);
        this.tweens.killTweensOf(img);
        img.setPosition(c.x, c.y).setAlpha(ms ? 0 : 1).setVisible(true);
        if (ms) this.tweens.add({ targets: img, alpha: 1, duration: 200 });
      } else if (here) move(img, r.pal.at);
      else if (img.visible) {
        // Into the stock room, by the door you're at, or off to hide
        const d = r.pal.away ? DIRS.find((d) => { const s = { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y }; return hasGap(r, s) || (r.site === 'cannery' && r.bare.includes(idx(s))); }) : null;
        const to = this.middle(d ? { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y } : r.pal.at);
        this.tweens.add({ targets: img, x: to.x, y: to.y, alpha: 0, duration: ms ? 260 : 0, onComplete: () => img.setVisible(palHere(r)) });
      }
      if (here) img.setDepth(1.3 + r.pal.at.y);
    }
    this.showLions(ms);
    this.showDog(ms);
    this.showHound(ms);
    this.showFigures();
    this.showRolling(ms);
    this.showTraps();
    this.showTvs();
    this.showFoam(ms);
    this.showFarm();
    this.showFavor();
    this.showPrints();
    this.showGadgets(ms);
    if (this.blade && !!r.saw !== this.blade.visible) {
      const { blade } = this;
      blade.setVisible(!!r.saw);
      this.tweens.killTweensOf(blade);
      if (r.saw) this.tweens.add({ targets: blade, angle: { from: 0, to: 360 }, duration: 350, repeat: -1 });
    }
    for (const o of this.pour) (o as Phaser.GameObjects.Rectangle).setVisible(pouring(r));
    // Beyond your flashlight, what Moose sees shows faintly
    const fine = new Set(unminded(r)); // in step, nobody minds
    const red = new Set<number>();
    const faint = new Set<number>();
    for (const z of r.zombies) {
      const b = this.body(z);
      const near = lit(r, z.at);
      const see = near || senses(r, z.at);
      move([b.img, b.eyes], z.at);
      move(b.mark, z.at, -t * 0.55);
      const asleep = z.mood === 'asleep' || inBed(z);
      b.img.setTexture(z.figure ? `${this.figureKey(z)}-loose` : asleep ? 'r-zombie-asleep' : `r-zombie${z.rounds ? '-boss' : z.hat ? '-hat' : z.late ? '-late' : z.dances ? '-dance' : ''}${z.face === 'N' ? '-back' : ''}`).setFlipX(z.face === 'W').setDepth(near ? 1.4 + z.at.y : 51).setAlpha(near ? 1 : 0.55).setVisible(see).setAngle(z.flat ? 82 : z.stun ? 14 : 0);
      // In the foam it's only a lump, whatever it is
      if (foamy(r, z.at)) b.img.setTexture('r-lump').setFlipX(false).setAngle(0).setScale(1, z.flat ? 0.6 : 1);
      else b.img.setScale(1, tileAt(r, z.at) === 'a' ? 0.72 : 1); // ducking under a panel
      b.eyes.setFlipX(z.face === 'W').setVisible(!see && !asleep && z.face !== 'N' && clearLine(r, r.at, z.at));
      const mark = asleep ? 'z' : z.flat ? String(z.stun) : z.held ? String(z.held) : z.blind ? String(z.blind) : z.stun ? '~' : z.mood === 'chase' ? '!' : watching(z) ? '♥' : z.hopes || dozing(z) ? '…' : r.dance && dancing(r, z) ? '♪' : z.mood === 'calm' ? '' : '?';
      b.mark.setText(mark).setScale(mark === '♪' ? 0.72 : 1).setColor(z.mood === 'chase' && !z.stun ? '#ff8a6b' : z.lured ? '#7fd0c0' : '#fff6dc').setVisible(see);
      if (see) for (const i of watched(r, z)) if (!['~', 'M', 'A'].includes(r.tiles[i]) && (z.mood === 'chase' || !fine.has(i))) (lit(r, spot(i)) ? red : faint).add(i);
    }
    // And what the next one will see as it comes in
    const next = comer(r);
    if (next && r.coming!.left === 1) for (const i of watched(r, next)) (lit(r, spot(i)) ? red : faint).add(i);
    this.showComing(next);
    for (const i of grabs(r).will) (lit(r, spot(i)) ? red : faint).add(i);
    this.seen.forEach((o, i) => o.setVisible(red.has(i) || faint.has(i)).setDepth(red.has(i) ? 0.2 : 50.5).setAlpha(red.has(i) ? 1 : 0.6));
    // Where a bottle broke stays marked for as long as something's going there
    for (const o of this.lures) o.destroy();
    this.lures = [...new Set(r.zombies.filter((z) => z.lured && z.goal && !watching(z)).map((z) => idx(z.goal!)))].map((i) => {
      const m = this.middle(spot(i));
      const o = this.add.circle(m.x, m.y, t * 0.3).setStrokeStyle(8, 0x7fd0c0, 1).setDepth(58);
      this.tweens.add({ targets: o, scale: 1.4, alpha: 0.35, duration: 500, yoyo: true, repeat: -1 });
      return o;
    });
    // What bites knocked loose shows in the dark, too: you saw where it went
    for (const o of this.loose) this.tweens.killTweensOf(o), o.destroy();
    this.loose = r.drops.flatMap(({ at, what }) => {
      const m = this.middle(spot(at));
      const ring = this.add.circle(m.x, m.y, t * 0.42, 0x2f2635, 0.6).setStrokeStyle(6, GOLD, 1).setDepth(50.6);
      this.tweens.add({ targets: ring, scale: 0.86, duration: 500, yoyo: true, repeat: -1 });
      return [ring, this.add.image(m.x, m.y, `r-loose-${what}`).setScale(0.8).setDepth(50.7)];
    });
    this.shade.forEach((o, i) => {
      const s = spot(i);
      const d = Math.hypot(s.x - r.at.x, s.y - r.at.y);
      const alpha = (r.tvs.length && glows(r, s)) || (r.racks.length && lamps(r, s)) || (r.fires.length && firelit(r, s)) || (r.dance && onFloor(r, s)) ? Math.min(0.1, Math.max(0, d - 1.5) * 0.12) : !lit(r, s) ? 0.66 : r.power && s.y < 7 ? 0 : Math.max(0, d - 1.5 - (r.kit?.light ?? 0)) * 0.12;
      if (ms) this.tweens.add({ targets: o, fillAlpha: alpha, duration: ms });
      else o.setFillStyle(0x17112f, alpha);
    });
    // Cans in the dark can't be seen until your flashlight finds them
    for (const [i, o] of this.things) if (r.tiles[i] === 'x') o.setVisible(lit(r, spot(i)));
    // A crate you've started on, or that's open now
    for (const [i, o] of this.things) o.setAngle(r.loose.includes(i) ? 5 : 0);
    if (r.cupboard?.past && this.things.get(idx(r.cupboard.at))?.texture.key === 'r-z') this.things.get(idx(r.cupboard.at))!.setTexture('r-i');
    r.tiles.forEach((kind, i) => kind === 'b' && this.things.get(i)?.texture.key === 'r-B' && this.things.get(i)!.setTexture('r-b'));
    this.gaps = this.gaps.filter((o) => o.getData('at') === undefined || hasGap(r, spot(o.getData('at'))) || (o.destroy(), false));
    for (const i of r.bare) this.things.get(i)?.setTexture(`r-${r.tiles[i]}-bare`);
    this.showWren(ms);
    for (const [i, o] of this.things)
      if (r.tiles[i] === '.') {
        this.things.delete(i); // the door slides open
        this.tweens.add({ targets: o, scaleX: 0, duration: 300, onComplete: () => o.destroy() });
      }
  }

  private dock() {
    const { r, p } = this;
    this.hearts.replaceChildren(...Array.from({ length: r.hearts }, (_, i) => el('i', { class: `${i < (r.kit?.coat ?? 0) ? 'coat' : ''} ${i < r.hp ? '' : 'gone'}` })), el('b', { text: `${r.kit?.poles ? 'Poles' : r.bat ? `Bat ${r.bat}` : 'Bat broken'}${r.held ? ` · Chained ${r.held}` : ''}${r.saw ? ` · Saw ${r.saw}` : ''}${this.catNote()}` }));
    this.dayLine.textContent = `Day ${dayNumber(theTrip()!.half)} · ${r.night ? 'Night' : 'Daytime'}${practising ? ' · practice' : ''}${r.gotCrank ? ' · Crank' : r.key ? ' · Key' : ''}${r.gotKettle ? ' · Kettle' : ''}${r.gotPanel ? ' · Panel' : ''}${r.gotCarKey ? ' · Car key' : ''}${r.gotString ? ` · String ${r.gotString}` : ''}${r.gotFavor ? ` · ${FAVOR_WORDS[r.favor!].short}` : ''}`; // up here, where there's room for it. The crank was behind the key's door, so the key has done its job
    this.hearts.setAttribute('role', 'img');
    this.hearts.setAttribute('aria-label', `${r.hp} of ${r.hearts} hearts. ${r.kit?.poles ? 'You have the trekking poles' : r.bat ? `The bat has ${r.bat} hits left` : 'The bat is broken'}${r.key ? `. You have the key to the ${this.locked}` : ''}${r.gotCrank ? '. You have the crank' : ''}${r.gotKettle ? '. You have the kettle' : ''}${r.gotPanel ? '. You have the panel' : ''}${r.gotCarKey ? '. You have the car key' : ''}${r.gotFavor ? `. You have ${FAVOR_WORDS[r.favor!].thing}` : ''}${r.held ? `. A chain holds you for ${r.held} more turns` : ''}${r.saw ? `. The saw runs for ${r.saw} more turns` : ''}`);
    const sky = rain(r);
    if (sky && this.rainBar) {
      const now = r.turn % (DRIZZLE + POUR);
      this.rainBar.classList.toggle('pours', sky.pours);
      this.rainBar.replaceChildren(el('b', { text: sky.pours ? `Downpour: ${sky.left} left` : `Downpour in ${sky.left}` }),
        el('div', {}, ...Array.from({ length: DRIZZLE + POUR }, (_, i) => el('i', { class: `${i >= DRIZZLE ? 'pour' : ''}${i < now ? ' past' : i === now ? ' now' : ''}` }))));
    }
    const slots = stacks(r.bag);
    const bag = Array.from({ length: r.room }, (_, i) => {
      const { what: l, n } = slots[i] ?? { n: 0 };
      const s = el('button', { class: 'slot', label: l ? `Bag: ${n > 1 ? `${n} ` : ''}${this.names[l]}` : 'Empty bag slot', click: () => l && this.drop(i, l) });
      if (l) s.append(sheet(34, 34, 3, (g) => {
        g.translate(17, 17);
        paintLoot(g, l, p);
      }));
      if (n > 1) s.append(el('b', { text: String(n) }));
      return s;
    });
    const clap = r.dance && beatAt(r) === '*';
    const wait = canDance(r)
      ? el('button', { class: 'do dance', text: clap ? 'Clap' : 'Dance', label: clap ? 'Clap along, and stay where you are' : 'Do the next step', click: () => this.play(DANCE) })
      : el('button', { class: 'do wait', text: 'Wait', click: () => this.play('.') });
    const throwing = this.aiming === 'bottle' || this.aiming === 'yoyo';
    const toss = el('button', { class: 'do', text: throwing ? 'Cancel' : `Throw ${r.bottles}`, label: throwing ? 'Cancel the throw' : `Throw a bottle: ${r.bottles} left`, click: () => this.aim(throwing ? null : 'bottle') });
    toss.disabled = !throwing && !r.bottles;
    toss.setAttribute('aria-pressed', String(throwing));
    this.row.classList.toggle('full', r.room > BAG);
    if (!this.acts) return this.row.replaceChildren(...bag, wait, toss);
    const made: (Gadget | 'foil')[] = [...(this.brought('foil') ? ['foil' as const] : []), ...GADGETS.filter((g) => this.brought(g))];
    const left = (g: Gadget | 'foil') => (g === 'foil' ? r.spreads : r.gadgets[g]);
    if (made.length) {
      const n = made.reduce((sum, g) => sum + left(g), 0);
      const b = el('button', { class: `slot pouch${n ? '' : ' dim'}`, label: this.pouch ? 'Close the pouch' : `Your gadgets: ${n} left`, click: () => this.openPouch(!this.pouch) }, sheet(34, 34, 3, (g) => (g.translate(17, 18), g.scale(0.55, 0.55), paintPouch(g))), el('b', { text: String(n) }));
      b.setAttribute('aria-pressed', String(this.pouch));
      bag.push(b);
    }
    if (this.pouch) {
      const short = { alarm: 'Clock', marbles: 'Marbles', soup: 'Soup', foam: 'Foam', rocket: 'Rocket', toy: 'Car', bell: 'Bell', cans: 'Cans', yoyo: 'Yo-yo', fire: 'Fire', flash: 'Tile', foil: 'Foil' };
      // What's out already comes first: the cans to rattle, and the throws left of a bottle on a string
      const out = (g: Gadget | 'foil') => (g === 'foil' && canPull(r) ? { text: 'Pull back', label: 'Pull the foil blanket back by its leash' } : g === 'cans' && r.cans ? { text: `Rattle ${r.cans.left}`, label: `Rattle the cans: ${r.cans.left} left` } : g === 'yoyo' && r.yoyo ? { text: `Again ${r.yoyo}`, label: `Throw the bottle on a string again: ${r.yoyo} left` } : null);
      const all = made.map((g) => el('button', { class: `do gadget${!out(g) && (g === 'foil' ? cantSpread(r) : cantUse(r, g)) ? ' dim' : ''}`, text: out(g)?.text ?? `${short[g]} ${left(g)}`, label: out(g)?.label ?? `${g === 'foil' ? 'Spread the foil blanket here:' : g === 'flash' ? 'Flash the sample tile at a zombie:' : g === 'bell' ? 'Clip the bear bell on a zombie beside you:' : GADGET_WORDS[g].use} ${left(g)} left`, click: () => this.useGadget(g) }));
      // With more than four kinds, as only before the belt, they take the bag's row as well
      const first = all.length > 4 ? all.splice(0, 4) : null;
      this.row.replaceChildren(...(first ?? bag));
      this.row.classList.toggle('acts', !!first);
      this.row.classList.toggle('five', !!first);
      this.acts.classList.toggle('five', made.length > 3);
      return this.acts.replaceChildren(...all, el('button', { class: 'do wait', text: 'Back', click: () => this.openPouch(false) }));
    }
    this.row.classList.remove('acts', 'five');
    if (this.aiming === 'rocket' || this.aiming === 'toy' || this.aiming === 'bell' || this.aiming === 'rattle' || this.aiming === 'flash') {
      this.row.replaceChildren(...bag);
      this.acts.classList.remove('five');
      return this.acts.replaceChildren(el('button', { class: `do${this.target === null ? ' dim' : ''}`, text: BENCH_ON_RAID.POINT[this.aiming].go, click: () => this.fire() }), el('button', { class: 'do wait', text: 'Cancel', click: () => this.aim(null) }));
    }
    const runs = r.hound?.runs ?? 0;
    const dog = r.hound && el('button', { class: `do dog${canCharge(r) ? '' : ' dim'}`, text: this.aiming === 'charge' ? 'Cancel' : r.night && runs ? 'Cumin' : `Cumin ${runs}`, label: this.aiming === 'charge' ? 'Cancel the charge' : `Send Cumin charging${r.night ? ', for one food' : ''}: ${runs} left`, click: () => this.aim(this.aiming === 'charge' ? null : 'charge') });
    dog?.setAttribute('aria-pressed', String(this.aiming === 'charge'));
    const rod = r.kit?.rod ? el('button', { class: `do rod${r.casts ? '' : ' dim'}`, text: this.aiming === 'rod' ? 'Cancel' : `Rod ${r.casts}`, label: this.aiming === 'rod' ? 'Cancel the cast' : `Cast the fishing rod: ${r.casts} left`, click: () => this.aim(this.aiming === 'rod' ? null : 'rod') }) : null;
    rod?.setAttribute('aria-pressed', String(this.aiming === 'rod'));
    const more = [rod, dog].filter((b) => b !== null);
    this.acts.classList.toggle('five', more.length > 1 && (this.site === 'docks' || this.site === 'museum'));
    if (this.site === 'museum') {
      this.row.replaceChildren(...bag);
      return this.acts.replaceChildren(wait, toss, el('button', { class: 'do toss', text: 'Whistle', label: 'Whistle: real figures nearby turn their heads, and zombies walking about come to you', click: () => this.play('whistle') }), ...more);
    }
    if (r.rollers.length) {
      const what = this.site === 'workshop' ? 'cart' : 'shelf';
      const near = DIRS.some((d) => rollerAt(r, { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y }));
      const held = this.holding !== null;
      const grab = el('button', { class: `do toss${near ? '' : ' dim'}`, text: held ? 'Let go' : 'Grab', label: held ? `Let go of the ${what}` : `Grab the ${what} beside you, to pull it`, click: () => this.grab() });
      grab.setAttribute('aria-pressed', String(held));
      this.acts.classList.toggle('five', more.length > 1);
      this.row.replaceChildren(...bag);
      return this.acts.replaceChildren(wait, toss, grab, ...more);
    }
    if (this.site !== 'docks') {
      this.row.replaceChildren(...bag);
      return this.acts.replaceChildren(wait, toss, ...more);
    }
    const n = baits(r);
    const snack = el('button', { class: `do toss${n ? '' : ' dim'}`, text: this.aiming === 'food' ? 'Cancel' : `${more.length ? '' : 'Toss '}${r.heads ? `${more.length ? 'Fish' : 'fish'} ${r.heads}` : `${more.length ? 'Food' : 'food'} ${n}`}`, label: this.aiming === 'food' ? 'Cancel the toss' : r.heads ? `Toss a fish head to the sea lions: ${r.heads} left` : `Toss food to the sea lions: ${n} in your bag`, click: () => this.aim(this.aiming === 'food' ? null : 'food') });
    snack.setAttribute('aria-pressed', String(this.aiming === 'food'));
    this.row.replaceChildren(...bag);
    this.acts.replaceChildren(wait, toss, snack, ...more);
  }

  /** Cumin's nerves, or Moose, when he isn't at your side. A number is how many turns until he's back from the stock room. */
  private catNote() {
    const { pal, hound } = this.r;
    if (hound) return hound.out ? ' · Cumin running' : [``, ` · Cumin whines`, ` · Cumin shakes`][hound.nerves];
    return !pal ? '' : pal.busy ? ' · Moose busy' : pal.away ? ` · Moose ${pal.away}` : pal.gone ? ' · Moose hiding' : '';
  }

  private say(text: string, danger = false) {
    this.top.say(text, { danger });
  }

  // ---- What you do ----
  private swipe(d: Dir) {
    if (this.aiming === 'charge') return this.sendDog(d);
    if (this.aiming === 'toy' || this.aiming === 'bell') return this.pointAlong(d);
    if (this.aiming) this.aim(null);
    if (this.busy) this.next = d;
    else this.move(d);
  }

  private move(d: Dir) {
    const { r } = this;
    if (tileAt(r, r.at) === 'E' && d === 'S') {
      this.swipes.release();
      return this.askToLeave();
    }
    const held = this.heldWay();
    if (held && d === OPPOSITE[held]) {
      // Backing up, unless there's a zombie to hit first
      if (pulling(r, d) !== 'zombie') return void (this.sure(d) && this.play(`p${d}`));
    } else if (held && d !== held) this.holding = null;
    if (d === 'E' || d === 'W') for (const o of [this.hero, this.pack]) o.setFlipX(d === 'W');
    const c = r.cat?.at;
    if (canGift(r) && c && c.x === r.at.x + STEP[d].x && c.y === r.at.y + STEP[d].y) return this.offer(d);
    if (canFetch(r) && hasGap(r, { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y }) && !r.key) return this.send(d);
    const prize = behindGlass(r, { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y });
    if (prize && (r.hp > 1 || r.casts) && fitsAll(r, prize)) return this.reachIn(d, prize);
    if (canHand(r) && same(r.maker!.bench, { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y })) return this.handOver(d);
    if (tileAt(r, { x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y }) === 'j') return this.askSong(d);
    if (!this.sure(d)) return;
    this.play(d);
  }

  /** At Wren's bench, with all she needs. */
  private handOver(d: Dir) {
    if (this.busy || panelOpen()) return;
    this.swipes.release();
    const { maker, wren } = this.r;
    const [about, go] = wren === 1
      ? [`She hammers for ${WORK} turns, and zombies hear it. Keep them ${KEEP_OFF} steps away from her bench. Leaving early is fine: she keeps the parts.`, 'Start the overtime']
      : ['She rides the gold line to the road, a step each turn, and stops at every cart and trap on it. Clear those first, if you can.', 'Start the test ride'];
    const close = panel(maker!.handed ? 'Wren is ready' : `Give Wren the ${LIST} parts?`, el('p', { text: about }),
      button(maker!.handed ? go : 'Hand them over', () => {
        close();
        this.play('hand');
      }), button('Not yet', () => {
        close();
        this.play(d);
      }, 'plain'));
  }

  /** At the stock room's door, or a sealed crate, with Moose. */
  private send(d: Dir) {
    if (this.busy || panelOpen()) return;
    this.swipes.release();
    const close = panel(this.site === 'docks' ? 'Moose eyes the boat' : this.site === 'museum' ? 'Moose eyes the bars' : 'Moose eyes the gap', el('p', { text: this.site === 'docks' ? `The boat has drifted too far out for you, but not for him. He'll bring back what's in it in about ${FETCH} turns. He only does it once a raid.` : `Send him in? He'll bring back ${this.site === 'cannery' ? "what's in there, without a sound," : 'one thing'} in about ${FETCH} turns. He only does it once a raid.` }),
      el('p', { text: this.r.night ? "You won't have his eyes while he's gone, and noise slows him down." : 'Noise slows him down.' }),
      button('Send Moose', () => {
        close();
        this.play('fetch');
      }), button(this.site === 'cannery' ? 'Pry it open yourself' : 'Not now', () => {
        close();
        this.play(d);
      }, 'plain'));
  }

  /** At the jukebox: what's on, and what a scrap would put on instead. */
  private askSong(d = DIRS.find((d) => tileAt(this.r, { x: this.r.at.x + STEP[d].x, y: this.r.at.y + STEP[d].y }) === 'j')!) {
    if (this.busy || panelOpen()) return;
    this.swipes.release();
    const { r } = this;
    const pays = r.bag.includes(COIN);
    const { title, now, next, pay, broke, stay } = HALL.ASK;
    const close = panel(title, songRow(r.dance!.song, now), songRow(nextSong(r), next), pays ? null : el('p', { text: broke }),
      pays ? button(pay, () => {
        close();
        this.play(d);
      }) : null, button(stay, () => close(), pays ? 'plain' : undefined));
  }

  /** At the vending machine. The rules refuse it without room, or by hand on your last heart. The rod gets it for no heart, so with a cast left that's offered first. */
  private reachIn(d: Dir, prize: Loot[]) {
    if (this.busy || panelOpen()) return;
    this.swipes.release();
    const { r } = this;
    const last = r.hp <= 1;
    const close = panel('A smashed vending machine', el('p', { text: `There's ${prize.length} ${this.names[prize[0]]} in there, and a lot of broken glass. Reaching in costs a heart. ${last ? "You're on your last one." : `You have ${r.hp}.`}` }),
      r.casts ? el('p', { text: `The fishing rod gets both, and leaves your arm out of it.` }) : null,
      r.casts ? button(`Use the rod: ${r.casts} cast${r.casts === 1 ? '' : 's'} left`, () => {
        close();
        this.castTo({ x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y });
      }) : null,
      last ? null : button('Reach in: -1 heart', () => {
        close();
        this.play(d);
      }, r.casts ? 'plain' : undefined), button('Leave it', () => close(), 'plain'));
  }

  /** Walking up to Moose with food. If you'd rather keep it, you walk on, and he makes way. */
  private offer(d: Dir) {
    if (this.busy || panelOpen()) return;
    this.swipes.release();
    const n = this.r.bag.filter((l) => l === 'food').length;
    const close = panel('Moose sniffs at your bag', el('p', { text: `Leave him one food? You're carrying ${n}.` }),
      button('Leave one food', () => {
        close();
        this.play('gift');
      }), button('Keep it and walk on', () => {
        close();
        this.play(d);
      }, 'plain'));
  }

  /** Points the toy car or the bell that way, if it can go there. */
  private pointAlong(d: Dir) {
    if (this.busy || panelOpen()) return;
    this.swipes.release();
    const what = this.aiming as 'toy' | 'bell';
    if (what === 'toy' ? canDrive(this.r, d) : clipOn(this.r, d)) this.point(d);
    else this.say(BENCH_ON_RAID.MISSED[what]);
  }
  /** Off he goes, unless there's no room that way. */
  private sendDog(d: Dir) {
    if (this.busy || panelOpen()) return;
    this.swipes.release();
    if (!canRun(this.r, d)) return this.say(ALONG.NO_ROOM);
    this.play(`c${d}`);
  }
  /** Why he can't charge right now, if he can't. */
  private dogWaits() {
    const { r } = this;
    return !r.hound!.runs ? ALONG.DONE : !houndHere(r) ? ALONG.AWAY : !canCharge(r) ? ALONG.SCARED : DIRS.some((d) => canRun(r, d)) ? '' : ALONG.NOWHERE;
  }

  /** Whether what you're aiming could go there. */
  private lands(s: Spot) {
    if (this.aiming === 'charge') return DIRS.some((d) => canRun(this.r, d) && lane(this.r, d).some((o) => same(o, s)));
    if (this.aiming === 'rocket') return canLaunch(this.r, s);
    if (this.aiming === 'yoyo') return canSling(this.r, s);
    if (this.aiming === 'flash') return canFlash(this.r, s);
    if (this.aiming === 'rattle') return !!this.r.cans && same(this.r.cans.at, s);
    if (this.aiming === 'toy' || this.aiming === 'bell') return !!this.wayTo(s);
    return this.aiming === 'food' ? canToss(this.r, s) : this.aiming === 'rod' ? canCast(this.r, s) : canThrow(this.r, s);
  }

  /** Which way a tap there means, for the toy car and the bell. */
  private wayTo(s: Spot) {
    const { r } = this;
    return DIRS.find((d) => (this.aiming === 'toy' ? canDrive(r, d) && toyWay(r, d).some((o) => same(o, s)) : same(clipOn(r, d)?.at ?? { x: -1, y: -1 }, s)));
  }

  private aim(what: 'bottle' | 'food' | 'rod' | 'charge' | 'rattle' | Aimed | null) {
    if (this.busy || panelOpen()) return;
    this.pouch = false;
    this.top.calm();
    this.forget();
    this.target = null;
    this.aiming = what === 'bottle' && !this.r.bottles ? null : what;
    if (what === 'food' && !this.r.tiles.some((_, i) => canToss(this.r, spot(i)))) {
      this.aiming = null;
      this.say(!baits(this.r) ? 'No food in your bag to toss. Find some in the boats first.' : `None of them would come for it from here. Get closer: they notice food ${this.r.night ? 3 : 6} steps away.`);
    }
    if (what === 'rod' && !this.r.tiles.some((_, i) => canCast(this.r, spot(i)))) {
      this.aiming = null;
      this.say(!this.r.casts ? "That was the last cast. The line needs a rest until the next raid." : `Nothing to hook from here. It reaches things up to ${REACH} steps away, if nothing tall is in between.`);
    }
    const waits = what === 'charge' && this.dogWaits();
    if (waits) {
      this.aiming = null;
      this.say(waits);
    }
    this.swipes.tapsOnly = !!this.aiming && !['charge', 'toy', 'bell'].includes(this.aiming); // those go by a swipe, too
    for (const a of [...this.aims, ...this.lanes]) a.destroy();
    this.aims = [];
    this.lanes = [];
    if (this.aiming === 'rattle') return this.point(idx(this.r.cans!.at));
    if (this.aiming === 'bell') {
      const ways = DIRS.filter((d) => clipOn(this.r, d));
      if (ways.length === 1) return this.point(ways[0]); // there's nothing to pick
      for (const d of ways) {
        const m = this.middle(clipOn(this.r, d)!.at);
        this.aims.push(this.add.circle(m.x, m.y, this.tile * 0.48).setStrokeStyle(8, GOLD, 1).setDepth(61.5));
      }
      this.say(BENCH_ON_RAID.POINT.bell.aim);
      return this.dock();
    }
    if (this.aiming === 'flash') {
      const at = this.r.tiles.flatMap((_, i) => (canFlash(this.r, spot(i)) ? [i] : []));
      if (at.length === 1) return this.point(at[0]); // there's nothing to pick
      for (const i of at) this.aims.push(this.add.circle(this.middle(spot(i)).x, this.middle(spot(i)).y, this.tile * 0.48).setStrokeStyle(8, GOLD, 1).setDepth(61.5));
      this.say(waiting(this.r)?.item === 'flash' && canFlash(this.r, this.r.cupboard!.at) ? AIM_FLASH : BENCH_ON_RAID.POINT.flash.aim);
      return this.dock();
    }
    if (this.aiming === 'charge' || this.aiming === 'toy') {
      const { tile: t } = this;
      const toy = this.aiming === 'toy';
      for (const d of DIRS.filter((d) => (toy ? canDrive : canRun)(this.r, d)))
        (toy ? toyWay : lane)(this.r, d).forEach((s, i, all) => {
          const m = this.middle(s);
          this.lanes.push(this.add.rectangle(m.x, m.y, t - 6, t - 6, GOLD, 0.4).setStrokeStyle(4, GOLD, 0.95).setDepth(lit(this.r, s) ? 0.3 : 57)); // under whoever stands there, or over the dark
          // The last tile has an arrow, so it's plain which way and how far
          if (i === all.length - 1) this.aims.push(this.add.triangle(m.x, m.y, 0, t * 0.4, t * 0.23, 0, t * 0.46, t * 0.4, 0xfff6dc).setStrokeStyle(4, 0x2f2635).setAngle(DIRS.indexOf(d) * 90).setDepth(62));
        });
      this.say(toy ? BENCH_ON_RAID.POINT.toy.aim : ALONG.AIM[this.r.night ? 'night' : 'day']);
      return this.dock();
    }
    if (this.aiming) {
      this.r.tiles.forEach((_, i) => {
        if (!this.lands(spot(i))) return;
        const m = this.middle(spot(i));
        // Around the vending machine, so what's in it still shows
        if (this.aiming === 'rod' && behindGlass(this.r, spot(i))) return this.aims.push(this.add.rectangle(m.x, m.y, this.tile * 0.98, this.tile * 0.98).setStrokeStyle(9, 0x2f2635).setDepth(62), this.add.rectangle(m.x, m.y, this.tile * 0.98, this.tile * 0.98).setStrokeStyle(5, 0xfff6dc).setDepth(62));
        this.aims.push(this.add.circle(m.x, m.y, this.tile * (this.aiming === 'rocket' ? 0.11 : 0.15), this.aiming === 'food' ? GOLD : this.aiming === 'rod' ? 0xfff6dc : 0x7fd0c0, 0.9).setStrokeStyle(4, 0x2f2635).setDepth(62));
      });
      if (this.aiming === 'rocket') this.say(BENCH_ON_RAID.POINT.rocket.aim);
      else if (this.aiming === 'yoyo') this.say(BENCH_ON_RAID.SLING[this.r.yoyo === 2 ? 'two' : this.r.yoyo ? 'one' : 'start']);
      else if (this.aiming === 'rod') {
        const machine = this.r.tiles.some((_, i) => behindGlass(this.r, spot(i)) && this.lands(spot(i)));
        const dots = this.r.tiles.some((_, i) => !behindGlass(this.r, spot(i)) && this.lands(spot(i)));
        const high = this.r.tiles.some((_, i) => upHigh(this.r, spot(i)) && this.lands(spot(i)));
        this.say(high ? `Tap a dot to reel something in. Off a high shelf${machine ? ', or out of the vending machine,' : ''} you get all of it.` : !machine ? 'Tap a dot to cast there. You reel in one thing, without a sound.' : dots ? 'Tap a dot to reel in one thing, or the vending machine for both of its.' : 'Tap the vending machine to reel in both things, without a sound.');
      }
      else if (this.aiming === 'food') this.say(this.r.night ? 'Tap a dot. The nearest sea lion goes to the food, slowly, and leaves its spot free.' : 'Tap a dot. The nearest sea lions go to the food, and are quiet until they get back.');
      else this.say(pouring(this.r) ? "Tap a dot. Nobody will hear it break in this rain, but a direct hit still stuns." : this.site === 'museum' ? 'Tap a dot. Zombies hurry to the crash, and real figures turn to it. A direct hit dazes one.' : this.site !== 'grocery' ? 'Tap a dot. Zombies hurry to the crash and barely look around. A direct hit stuns.' : `Tap a dot. Zombies hurry to the crash. It also wakes sleepers up to ${HEAR_ASLEEP} steps from it.`);
    }
    this.dock();
  }

  private tap(x: number, y: number) {
    if (this.aiming === 'rattle') return this.aim(null); // a tap anywhere else, and you leave them be
    if (!this.aiming) return this.touch(x, y);
    if (this.busy || panelOpen()) return;
    // The nearest dot, so a tap doesn't have to be exact
    const off = (s: Spot) => Math.hypot(this.middle(s).x - x, this.middle(s).y - y);
    const s = this.r.tiles.map((_, i) => spot(i)).filter((o) => this.lands(o)).sort((a, b) => off(a) - off(b))[0];
    if (this.aiming === 'rocket' || this.aiming === 'toy' || this.aiming === 'bell' || this.aiming === 'flash') {
      if (!s || off(s) > this.tile * 1.5) return this.say(BENCH_ON_RAID.MISSED[this.aiming]);
      return this.point(this.aiming === 'rocket' || this.aiming === 'flash' ? idx(s) : this.wayTo(s)!);
    }
    if (!s || off(s) > this.tile * 1.5) return this.say(this.aiming === 'charge' ? 'Tap one of the gold lines, or swipe that way.' : this.aiming === 'rod' ? "The rod can't reach that. Tap one of the dots." : "You can't throw there. Tap one of the dots.");
    if (this.aiming === 'charge') return this.sendDog(DIRS.find((d) => canRun(this.r, d) && lane(this.r, d).some((o) => same(o, s)))!);
    if (this.aiming === 'rod') return this.castTo(s);
    if (this.aiming === 'yoyo') return this.slingTo(s);
    const from = this.middle(this.r.at);
    const to = this.middle(s);
    const food = this.aiming === 'food';
    const fish = food && this.r.heads > 0;
    this.aim(null);
    if (this.textures.exists('r-bottle')) this.textures.remove('r-bottle');
    this.textures.addCanvas('r-bottle', sheet(30, 30, this.tile / 50, (g) => {
      g.translate(15, 15);
      if (fish) g.scale(0.5, 0.5), GOODS.heads(g, this.p);
      else paintLoot(g, food ? 'food' : 'bottle', this.p);
    }));
    const o = this.add.image(from.x, from.y, 'r-bottle').setDepth(70);
    this.busy = true;
    this.tweens.add({ targets: o, x: to.x, y: to.y, angle: 540, duration: 240, onComplete: () => {
      o.destroy();
      this.busy = false;
      if (food) this.fishy[fish ? 'add' : 'delete'](idx(s));
      this.play(`${food ? 'f' : 't'}${idx(s)}`);
    } });
  }

  /** Over there, clonk, and back on its string. */
  private slingTo(s: Spot) {
    this.aim(null);
    const [from, to] = [this.middle(this.r.at), this.middle(s)];
    const last = this.r.yoyo === 1;
    const line = this.add.graphics().setDepth(69);
    const o = this.add.image(from.x, from.y, 'r-yoyo').setDepth(70);
    const draw = () => line.clear().lineStyle(5, 0x2f2635, 0.7).lineBetween(from.x, from.y, o.x, o.y).lineStyle(3, 0xe2bd80, 1).lineBetween(from.x, from.y, o.x, o.y);
    this.busy = true;
    if (to.x !== from.x) for (const o of [this.hero, this.pack]) o.setFlipX(to.x < from.x);
    this.tweens.add({ targets: o, x: to.x, y: to.y, angle: 540, duration: 240, onUpdate: draw, onComplete: () => {
      this.busy = false;
      this.play(`y${idx(s)}`);
      if (last) return line.destroy(), void this.tweens.add({ targets: o, alpha: 0, duration: 500, onComplete: () => o.destroy() });
      this.tweens.add({ targets: o, x: from.x, y: from.y, angle: 0, delay: 120, duration: 260, ease: 'Quad.in', onUpdate: draw, onComplete: () => (o.destroy(), line.destroy()) });
    } });
  }

  /** Out goes the line, and back with whatever it hooked. */
  private castTo(s: Spot) {
    this.aim(null);
    const tip = this.middle(this.r.at);
    tip.y -= this.tile * 0.3;
    const to = this.middle(s);
    const line = this.add.graphics().setDepth(70);
    const hook = { x: tip.x, y: tip.y };
    const draw = () => line.clear().lineStyle(4, 0xfff6dc, 0.95).lineBetween(tip.x, tip.y, hook.x, hook.y).fillStyle(RED, 1).fillCircle(hook.x, hook.y, this.tile * 0.1);
    this.busy = true;
    if (to.x !== tip.x) for (const o of [this.hero, this.pack]) o.setFlipX(to.x < tip.x);
    this.tweens.add({ targets: hook, x: to.x, y: to.y, duration: 220, ease: 'Quad.out', onUpdate: draw, onComplete: () => {
      this.busy = false;
      this.play(`r${idx(s)}`);
      this.tweens.add({ targets: hook, x: tip.x, y: tip.y, duration: 260, ease: 'Quad.in', onUpdate: draw, onComplete: () => line.destroy() });
    } });
  }

  /** One thing from a slot. The rest closes up, so the slot that empties may be another. */
  private drop(i: number, l: Loot) {
    if (this.busy || panelOpen()) return;
    const have = this.r.bag.filter((b) => b === l).length;
    const frees = have % STACK[l] === 1 % STACK[l];
    const close = panel(STACK[l] > 1 ? `Drop one ${this.names[l]}?` : `Drop the ${this.names[l]}?`, el('p', { text: `${STACK[l] > 1 ? `You have ${have}. ${frees ? 'This frees a slot.' : 'Dropping two frees a slot.'} ` : ''}You won't be able to pick it up again.` }),
      button('Drop', () => {
        close();
        this.play(`d${i}`);
      }), button('Keep', () => close(), 'plain'));
  }

  private play(a: Act) {
    if (this.busy || panelOpen()) return;
    if (this.aiming) this.aim(null);
    this.pouch = false;
    this.top.calm();
    this.forget();
    const { r } = this;
    const from = r.at;
    const [turn, bag] = [r.turn, r.bag.length];
    this.drawn = new Set(r.zombies.filter((z) => z.lured).map((z) => z.id));
    this.watchedFor = new Set(r.zombies.filter((z) => senses(r, z.at)).map((z) => z.id));
    const ev = act(r, a);
    this.turned = ev.some((e) => e.t === 'tilted' || e.t === 'boxon' || e.t === 'boxoff');
    if (r.turn !== turn || r.bag.length !== bag || r.over) this.log.acts.push(a);
    // Saved before anything is shown, so closing the game can't undo a bad turn
    if (r.over) saveTrip(comeBack({ ...theTrip()!, raid: this.log }, r));
    else change({ raid: { ...this.log, acts: [...this.log.acts] } });

    const quiet = ev.every((e) => e.t === 'arrived' || (e.t === 'bark' && !e.you) || (e.t === 'noise' && e.from === 'bark' && !ev.some((o) => o.t === 'bark' && o.you)) || e.t === 'munch' || (e.t === 'worked' && !AT_SCHOOL.WORKED[e.n]) || (e.t === 'noise' && (e.from === 'clang' || e.from === 'ring')) || e.t === 'fed' || e.t === 'woof' || e.t === 'follows' || (e.t === 'told' && !e.real.length) || ((e.t === 'noise' || e.t === 'drowned') && GOES_ON.includes(e.from) && !(e.from === 'alarm' && ev.some((o) => o.t === 'ringing')))) && r.at !== from;
    if (!quiet) this.swipes.release();
    if (ev.some((e) => e.t === 'spotted' || e.t === 'bitten')) this.holding = null; // you need to run, not drag it along
    this.busy = true;
    if (r.at === from && a.length === 1 && a !== '.' && a !== DANCE) this.bump(a as Dir);
    const ride = this.runDown(ev);
    if (ride) this.time.delayedCall(ride, () => this.refresh(STEP_MS));
    else this.refresh(STEP_MS);
    this.groove(ev);
    this.dock();
    this.rollWheels(ev);
    this.tell(ev);
    playAll(turnSounds(r, a, from, ev));
    goOn(raidLoops(r));
    if (ev.some((e) => e.t === 'song')) this.playSong();
    const won = ev.find((e) => e.t === 'bored' || e.t === 'soothed' || e.t === 'joined');
    const met = ev.find((e) => e.t === 'glimpse' || e.t === 'gift' || e.t === 'blink');
    const step = ev.find((e) => e.t === 'met' || e.t === 'overtime' || e.t === 'ridden');
    let shown = 1000;
    if (met?.t === 'blink') this.mooseStays(met.at);
    else if (met) shown = this.mooseScared(met.at, met.t === 'gift');
    const crank = ev.some((e) => e.t === 'found' && e.what === 'crank');
    const kettle = ev.some((e) => e.t === 'found' && e.what === 'kettle');
    const panel = ev.some((e) => e.t === 'found' && e.what === 'panel');
    const carkey = ev.some((e) => e.t === 'found' && e.what === 'carkey');
    this.time.delayedCall(met || won || step ? shown : ride + STEP_MS + PAUSE, () => {
      this.busy = false;
      const queued = this.next;
      this.next = null;
      if (met) return itemCard(STEPS[met.t as keyof typeof STEPS], r.night, () => r.over && this.finish());
      if (won) return itemCard(CUMIN_STEPS[won.t as keyof typeof CUMIN_STEPS], r.night, () => r.over && this.finish());
      if (step) return visit(step.t as 'met' | 'overtime' | 'ridden', r, () => r.over && this.finish());
      if (crank || kettle || panel || carkey) return itemCard(crank ? CRANK : kettle ? KETTLE : panel ? PANEL : CARKEY, r.night, () => r.over && this.finish());
      if (r.over) return this.finish();
      if (ev.some((e) => e.t === 'spotted') && wantsTip(theTrip()!, 'spotted')) return showTip('spotted');
      if (queued) return this.move(queued);
      const d = this.swipes.held;
      if (d && this.safe(d)) this.move(d);
    });
  }

  /** Won over: he comes to you. */
  private mooseStays(from: Spot) {
    const { img, eyes } = this.moose;
    const m = this.middle(from);
    const h = this.middle(this.r.at);
    eyes.setVisible(false);
    img.setPosition(m.x, m.y).setDepth(1.6 + this.r.at.y).setVisible(true);
    this.float(from, '…blink', '#ffd98a');
    const side = Math.sign(m.x - h.x) || 1;
    this.tweens.add({ targets: img, x: h.x + side * this.tile * 0.5, y: h.y + this.tile * 0.1, delay: 250, duration: 450 });
    this.tweens.add({ targets: img, alpha: 0, delay: 1200, duration: 400 });
  }

  /** His first two visits: he's glad to see you, or to eat, until a zombie scares him off. Only a scene: nothing in the raid
   *  changes, and whoever groans is really there. Says how long it takes. */
  private mooseScared(from: Spot, eating: boolean) {
    const { r, tile: t } = this;
    const { img, eyes } = this.moose;
    const m = this.middle(from);
    const h = this.middle(r.at);
    const scare = eating ? 1500 : 1300;
    this.tweens.killTweensOf([img, eyes]);
    img.setPosition(m.x, m.y).setDepth(1.3 + from.y).setAlpha(1).setVisible(eating);
    eyes.setPosition(m.x, m.y).setVisible(!eating);
    let food: Phaser.GameObjects.Image | null = null;
    if (eating) {
      const side = h.x > m.x ? -1 : 1; // on the side away from you
      food = this.add.image(m.x + side * t * 0.3, m.y + t * 0.2, 'r-gift').setScale(0.6).setDepth(1.35 + from.y);
      for (const at of [250, 850]) this.time.delayedCall(at, () => this.float(from, 'Munch', '#ffd98a'));
      this.tweens.add({ targets: img, y: m.y + t * 0.05, duration: 150, delay: 200, yoyo: true, repeat: 3 });
    } else {
      // Out of the shadows, and half a step your way
      const far = Math.hypot(h.x - m.x, h.y - m.y) || 1;
      this.time.delayedCall(450, () => {
        eyes.setVisible(false);
        img.setAlpha(0).setVisible(true);
        this.float(from, 'Mrrp?', '#ffd98a');
        this.tweens.add({ targets: img, alpha: 1, duration: 200 });
        this.tweens.add({ targets: img, x: m.x + ((h.x - m.x) / far) * t * 0.4, y: m.y + ((h.y - m.y) / far) * t * 0.4, delay: 200, duration: 350 });
      });
    }

    // Behind the building there's nobody you could meet. A stock room with the shop all round it gets a groan by day too
    const { den } = this;
    const arm = !r.night && den?.y === 1;
    const who = arm ? null : groaner(r, from);
    const outside = { x: from.x, y: ROWS }; // with nobody left in here, it comes from past the road
    this.time.delayedCall(scare, () => {
      this.cameras.main.shake(140, 0.008);
      play(arm ? 'snarl' : 'groan');
      if (arm) {
        const g = this.middle({ x: den.x, y: den.y - 1 });
        const o = this.add.image(g.x, g.y + t * 0.3, 'r-arm').setOrigin(0.5, 4 / 42).setDepth(1.2 + den.y).setScale(1.35, 0.1);
        this.float({ x: den.x, y: den.y - 1 }, 'GRAAH!', '#ff8a6b');
        this.tweens.add({ targets: o, scaleY: 1.35, duration: 110 });
        this.tweens.add({ targets: o, angle: { from: -16, to: 16 }, duration: 130, yoyo: true, repeat: 2 });
        this.tweens.add({ targets: o, scaleY: 0, delay: 850, duration: 150, onComplete: () => o.destroy() });
      } else {
        this.float(who?.at ?? outside, 'Hhhnnn...', '#ff8a6b');
        const b = who && this.bodies.get(who.id);
        // Out in the dark, it shows for as long as this lasts
        if (b && !b.img.visible) {
          b.eyes.setVisible(false);
          b.img.setDepth(51).setAlpha(0).setVisible(true);
          this.tweens.add({ targets: b.img, alpha: 0.6, duration: 180, hold: 550, yoyo: true, onComplete: () => this.refresh(0) });
        }
      }
      this.say(arm ? SCARED.ARM : !who ? SCARED.OUTSIDE : SCARED.GROAN[r.night ? 'night' : 'day']);
    });

    // He jumps, then runs
    const way = flees(r, from, arm ? null : who?.at ?? outside);
    const bolt = scare + 260;
    this.time.delayedCall(scare + 60, () => this.tweens.add({ targets: img, y: img.y - t * 0.25, duration: 90, yoyo: true }));
    this.time.delayedCall(bolt, () => {
      food?.destroy(); // the last bite goes with him
      way.forEach((s, i) => {
        const to = this.middle(s);
        this.time.delayedCall(i * 75, () => {
          if (to.x !== img.x) img.setFlipX(to.x > img.x);
          img.setDepth(1.6 + s.y);
          this.tweens.add({ targets: img, x: to.x, y: to.y, duration: 75 });
        });
      });
      this.tweens.add({ targets: img, alpha: 0, delay: Math.max(0, way.length - 2) * 75, duration: 150, onComplete: () => img.setVisible(false) });
    });
    return scare + 1150;
  }

  /** Holding a swipe never walks you into view, onto cans, up to a sea lion or a figure, or on while something's after you. */
  private safe(d: Dir) {
    const { r } = this;
    const i = idx({ x: r.at.x + STEP[d].x, y: r.at.y + STEP[d].y });
    if (standing(r, spot(i)) || (touchy(r).includes(i) && !touchy(r).includes(idx(r.at)))) return false;
    const fine = new Set(unminded(r));
    const { might, will } = grabs(r);
    if (will.has(i) || (might.has(i) && !might.has(idx(r.at)))) return false;
    return !trapAt(r, spot(i)) && r.tiles[i] !== 'x' && r.tiles[i] !== 'U' && r.tiles[i] !== 'I' && r.tiles[i] !== 'Y' && r.tiles[i] !== 'X' && r.tiles[i] !== 'w' && r.tiles[i] !== 'h' && r.tiles[i] !== 'j' && r.tiles[i] !== 'z' && !(r.dance?.inStep && onFloor(r, r.at) && !fine.has(i)) && !(seesMoose(r) && idx(r.cat!.at) === i) && !r.zombies.some((z) => senses(r, z.at) && (z.mood === 'chase' || (!fine.has(i) && watched(r, z).includes(i))));
  }

  private bump(d: Dir) {
    const reach = this.tile * 0.24;
    const m = this.middle(this.r.at);
    this.tweens.add({ targets: [this.hero, this.pack], x: m.x + STEP[d].x * reach, y: m.y + STEP[d].y * reach, duration: 60, yoyo: true });
  }

  // ---- What happened ----
  private float(at: Spot, text: string, color = '#fff6dc') {
    const m = this.middle(at);
    const o = this.add.text(m.x, m.y - this.tile * 0.4, text, { fontFamily: 'Jost', fontStyle: '800', fontSize: `${this.tile * 0.34}px`, color, stroke: '#2f2635', strokeThickness: this.tile * 0.08 }).setOrigin(0.5).setDepth(80);
    const half = o.width / 2 + 8;
    o.x = Phaser.Math.Clamp(o.x, half, this.scale.width - half);
    this.tweens.add({ targets: o, y: o.y - this.tile * 0.6, alpha: 0, delay: 350, duration: 500, onComplete: () => o.destroy() });
  }

  private tell(ev: Event[]) {
    const { r } = this;
    const lines: string[] = [];
    const alarms = { tv: VIDEO.BLOCKED, dance: HALL.NOTICED, bitten: r.hp > 0 ? 'Bitten! It needs a moment: get away, or hit back.' : 'Bitten!', spotted: 'Spotted! Break its line of sight, hide, or fight.', lunged: "That one isn't wax! Step away or hit it, before it bites." };
    const drowned = ev.some((e) => e.t === 'drowned' && !GOES_ON.includes(e.from));
    const heard = ev.some((e) => e.t === 'noise' && !GOES_ON.includes(e.from) && e.from !== 'bark' && e.heard.length);
    const woke = ev.filter((e) => e.t === 'woke').length;
    for (const e of ev) {
      if (e.t === 'noise') {
        const m = this.middle(e.at);
        const ring = this.add.circle(m.x, m.y, this.tile * 0.3).setStrokeStyle(6, 0xf8e3b8, 0.8).setDepth(59);
        this.tweens.add({ targets: ring, scale: (Math.min(e.size, 9) + 0.5) / 0.3, alpha: 0, duration: 520, onComplete: () => ring.destroy() });
        const near = r.zombies.filter((z) => e.heard.includes(z.id) && senses(r, z.at));
        if (e.from === 'cans') lines.push(woke ? `Crunch! That woke ${woke === 1 ? 'one' : woke}.` : e.heard.length ? 'Crunch! Something heard that.' : 'Crunch! Nothing stirred, this time.');
        else if (e.from === 'roll') e.heard.length && !ev.some((o) => o.t === 'nudged') && lines.push(this.rolls.HEARD);
        else if (e.from === 'clang' || e.from === 'ring') {
          this.float(e.at, e.from === 'clang' ? 'CLANG!' : 'RING! RING!', '#ffd98a');
          for (const z of near) this.float(z.at, 'Huh?');
        } else if (e.from === 'whistle') {
          for (const z of near) this.float(z.at, 'Huh?');
          lines.push(`${this.heads(ev)}${e.heard.length ? ` ${e.heard.length === 1 ? 'Something is' : `${e.heard.length} are`} coming to look.` : ''}`);
        } else if (e.from === 'topple') ev.some((o) => o.t === 'charge') || lines.push(`CRASH! It was wax.${ev.some((o) => o.t === 'told' && o.real.length) ? ` But ${this.heads(ev).toLowerCase()}` : ''}${e.heard.length ? ' Something heard that.' : ''}`);
        else if (e.from === 'alarm' || e.from === 'toy' || e.from === 'jingle') {
          for (const z of near) if (!this.drawn.has(z.id)) this.float(z.at, 'Huh?');
        } else if (e.from === 'bang') {
          for (const z of near) this.float(z.at, 'Huh?');
          lines.push(`${near.length ? BENCH_ON_RAID.BANG[near.length > 1 ? 'many' : 'one'].replace('{}', String(near.length)) : e.heard.length ? BENCH_ON_RAID.BANG.dark : BENCH_ON_RAID.BANG.none}${ev.some((o) => o.t === 'told') ? ` ${this.heads(ev)}` : ''}`);
        } else if (e.from === 'rattle' || e.from === 'clonk') {
          for (const z of near) this.float(z.at, 'Huh?');
          const say = e.from === 'rattle' ? BENCH_ON_RAID.RATTLED : BENCH_ON_RAID.CLONK;
          lines.push(near.length ? say[near.length > 1 ? 'many' : 'one'].replace('{}', String(near.length)) : e.heard.length ? say.dark : ev.some((o) => o.t === 'told') ? this.heads(ev) : say.none);
        } else if (woke && e.from !== 'charge') lines.push(`${e.from === 'bottle' ? 'Crash!' : 'Thump!'} That woke ${woke === 1 ? 'one' : woke}.`);
        else if (e.from === 'bottle') {
          for (const z of near) this.float(z.at, 'Huh?');
          lines.push(near.length ? `Crash! ${near.length === 1 ? 'One goes' : `${near.length} go`} to look. Slip past while they're busy.` : ev.some((o) => o.t === 'told') ? `Crash! ${this.heads(ev)}` : e.heard.length ? 'Crash! Something you can\'t see heard that.' : 'Crash! But nothing could hear it or get to it.');
        }
      } else if (e.t === 'drowned') {
        if (e.from === 'bang') lines.push(BENCH_ON_RAID.BANG_WET);
        else if (e.from === 'rattle') lines.push(BENCH_ON_RAID.RATTLED_WET);
        else if (e.from === 'clonk') lines.push(BENCH_ON_RAID.CLONK_WET);
        else if (e.from === 'bottle') lines.push('It breaks, somewhere in all that rain. Nobody heard it.');
        else if (e.from === 'alarm' && ev.some((o) => o.t === 'ringing')) lines.push(BENCH_ON_RAID.DROWNED);
      } else if (e.t === 'bark') {
        // Who set it off flashes, so it's plain whose fault it was
        this.float(e.at, 'ARF! ARF!', '#ffd98a');
        const m = this.middle(e.by);
        const o = this.add.rectangle(m.x, m.y, this.tile, this.tile, GOLD, 0.85).setDepth(0.3);
        this.tweens.add({ targets: o, alpha: 0, duration: 900, onComplete: () => o.destroy() });
        const n = heardBark(ev, e.at);
        const go = n ? `${n === 1 ? 'One zombie goes' : `${n} zombies go`} to look` : '';
        if (e.dog) continue; // he says so himself
        if (e.you) lines.push(r.night ? `You walked into a sea lion. ARF! ${go ? `${go}.` : 'Nothing heard, luckily.'}` : `ARF! You came too close to a sea lion. ${go ? `${go}.` : 'Nothing heard, luckily.'}`);
        else if (go) lines.push(`ARF! A zombie came too close to a sea lion. ${go}.`);
      } else if (e.t === 'told') {
        for (const s of e.real) this.float(s, '!', '#ff8a6b');
        if (e.by !== 'noise' && e.real.length) {
          const says = e.by === 'moose' ? ON_RAID.TELLS : ALONG.TELLS;
          lines.push(says[this.told++ % says.length]);
        }
      } else if (e.t === 'lunged') {
        this.cameras.main.shake(140, 0.008);
        this.float(e.at, 'GRAAH!', '#ff8a6b');
        lines.unshift(alarms.lunged);
      } else if (e.t === 'charge') {
        const n = ev.filter((o) => o.t === 'flattened').length;
        const others = ev.some((o) => o.t === 'noise' && o.from === 'charge' && o.heard.some((id) => !ev.some((f) => f.t === 'flattened' && f.id === id)));
        this.float(e.at, 'ARF! ARF! ARF!', '#ffd98a');
        lines.push(r.night ? ALONG.BRAVE : ALONG.CHARGE, `${n === 1 ? ALONG.FLAT.one : n ? ALONG.FLAT.many.replace('{}', String(n)) : ev.some((o) => o.t === 'aside') ? ALONG.LIONS : ALONG.FLAT.none}${others ? ` ${ALONG.HEARD}` : ''}`);
      } else if (e.t === 'nervous') {
        this.float(e.at, e.n === 2 ? 'Hnnnn!' : 'Hnn?', '#ffd98a');
        if (!ev.some((o) => o.t === 'spotted' || o.t === 'bitten')) lines.push(ALONG.NERVOUS[e.n][this.whined++ % 2]); // by then you know
      } else if (e.t === 'nudged') this.float(e.at, 'Hrmf!'), lines.push(this.rolls.NUDGED[r.turn % 2]);
      else if (e.t === 'stuck') lines.push(e.why === 'zombie' ? this.rolls.PINNED : same(e.at, r.at) ? this.rolls.BACK : this.rolls.WALL[this.holding === null ? 'walk' : 'held']);
      else if (e.t === 'high') this.float(e.at, 'Too high!', '#ffd98a'), lines.push(this.highUp(e.at));
      else if (e.t === 'sprung') {
        if (e.kind !== 'wheel' || e.by !== 'you') this.float(e.at, e.kind === 'bell' ? 'DING! DING!' : e.kind === 'chain' ? 'CLACK!' : 'WHIRR!', '#ffd98a');
        if (e.by === 'cumin') lines.includes(TRAPS.CUMIN) || lines.push(TRAPS.CUMIN);
        else if (e.kind === 'wheel') e.by === 'you' && lines.push(TRAPS.YOU.wheel);
        else if (e.by !== 'wheel') {
          // Only what you can know: who heard it, as far as you can see
          const heard = ev.some((o) => o.t === 'noise' && o.from === 'bell' && o.heard.some((id) => id !== e.id && r.zombies.some((z) => z.id === id && senses(r, z.at))));
          const say = TRAPS[e.by === 'you' ? 'YOU' : e.by === 'zombie' ? 'ZOMBIE' : 'ROLLER'][e.kind];
          if (e.by !== 'zombie' || senses(r, e.at)) lines.push(typeof say === 'string' ? say : say[heard ? 'heard' : 'quiet']);
          else if (e.kind === 'bell') lines.push('DING! Something out there found a bell.');
        }
      } else if (e.t === 'launched') {
        const n = new Set(ev.flatMap((o) => (o.t === 'bowled' ? [o.id] : []))).size; // two wheels may hit the same one
        const line = n === 1 ? TRAPS.DOWN.one : n ? TRAPS.DOWN.many.replace('{}', String(n)) : ev.some((o) => o.t === 'knocked') ? '' : TRAPS.DOWN.none;
        if (line && !lines.includes(line)) lines.push(line);
      } else if (e.t === 'knocked') this.float(e.at, 'OOF!', '#ff8a6b'), ev.some((o) => o.t === 'sprung' && o.kind === 'wheel' && o.by === 'you') || lines.push(TRAPS.HIT);
      else if (e.t === 'side') lines.push(guardOf(r, idx(e.at)) ? TRAPS.SIDE : TRAPS.SIDE_FREE);
      else if (e.t === 'tangled') this.float(e.at, 'Clink', '#fff6dc'), lines.push(TRAPS.TANGLED[e.n > 0 ? 'more' : 'last']);
      else if (e.t === 'eased') lines.push(ALONG.EASED[this.whined % 2]);
      else if (e.t === 'toppled') !ev.some((o) => o.t === 'charge') && this.float(e.at, 'Thud!');
      else if (e.t === 'tossed') lines.push(e.n === 1 ? 'A sea lion smells that. Here it comes.' : `${e.n} sea lions smell that. Here they come.`);
      else if (e.t === 'munch') {
        this.float(e.at, 'Slurp', '#ffd98a');
        const line = `It's busy eating for ${MEAL} turns. Now's your chance.`;
        if (!lines.includes(line)) lines.push(line);
      }
      else if (e.t === 'fed') {
        const line = "The food's gone, so it's back to the old spot.";
        if (!lines.includes(line)) lines.push(line);
      }
      else if (e.t === 'budge') lines.push(`It won't budge.${baits(r) ? ' Toss it some food.' : ' Go round, or find it some food.'}`);
      else if (e.t === 'adrift') lines.push(r.casts ? "That boat has drifted out of your reach. It isn't out of the fishing rod's." : r.pal ? "That boat has drifted out of your reach. It isn't out of Moose's." : 'That boat has drifted out of your reach. A cat could jump it.');
      else if (e.t === 'dog') {
        const { mood } = r.dog!;
        lines.push(mood === 'torn' ? AT_DOCKS.TORN : mood === 'shaking' && r.pal ? AT_DOCKS.SHAKING : AT_DOCKS[mood === 'dozing' && (r.night || r.cumin === 1) ? 'ASLEEP' : 'ALONE'][r.cumin!]);
      }
      else if (e.t === 'chase') this.float(e.at, 'CAT!', '#ffd98a'), lines.unshift(AT_DOCKS.CHASE);
      else if (e.t === 'woof') this.float(e.at, 'ARF! ARF! ARF!', '#ffd98a'), lines.push(AT_DOCKS.WOOF[heardBark(ev, e.at) ? 'heard' : 'quiet']);
      else if (e.t === 'bored') lines.unshift(AT_DOCKS.LEFT);
      else if (e.t === 'sits') lines.push(AT_DOCKS.SITS);
      else if (e.t === 'calmer') lines.push(AT_DOCKS.CALMER[e.n - 1]);
      else if (e.t === 'unsafe') lines.push(AT_DOCKS[r.pal?.busy ? 'WAITS' : 'NOT_YET'][e.why]);
      else if (e.t === 'soothed') lines.unshift('The shaking stops. Nobody says anything about it.');
      else if (e.t === 'follows') lines.push(AT_DOCKS.FOLLOWS);
      else if (e.t === 'strays') lines.push(AT_DOCKS.STRAYS);
      else if (e.t === 'clink') this.float(e.at, 'Clink', '#ffd98a'), lines.push(AT_SCHOOL.CLINK);
      else if (e.t === 'warm') lines.push(AT_SCHOOL.WARM);
      else if (e.t === 'met') this.float(e.at, 'HEY!', '#ffd98a');
      else if (e.t === 'handed') lines.push(r.wren === 1 ? AT_SCHOOL.WORK : AT_SCHOOL.RIDE);
      else if (e.t === 'worked') AT_SCHOOL.WORKED[e.n] && lines.push(AT_SCHOOL.WORKED[e.n]);
      else if (e.t === 'paused') ev.some((o) => o.t === 'handed') || lines.push(AT_SCHOOL.PAUSED);
      else if (e.t === 'blocked') ev.some((o) => o.t === 'handed') || lines.push(AT_SCHOOL.BLOCKED[e.why]);
      else if (e.t === 'ducked') this.float(e.at, 'HEAD!', '#ffd98a'), lines.push(AT_SCHOOL.DUCKED);
      else if (e.t === 'overtime') this.float(e.at, 'Done!', '#ffd98a');
      else if (e.t === 'ridden') this.float(e.at, 'WOOO!', '#ffd98a');
      else if (e.t === 'wound') this.float(e.at, 'Tick', '#ffd98a'), lines.push(BENCH_ON_RAID.WOUND);
      else if (e.t === 'ringing') this.float(e.at, 'BRRRING!', '#ffd98a'), ev.some((o) => (o.t === 'drowned' && o.from === 'alarm') || o.t === 'overslept') || lines.push(BENCH_ON_RAID.RINGING[ev.some((o) => o.t === 'noise' && o.from === 'alarm' && o.heard.length) ? 'heard' : 'quiet']);
      else if (e.t === 'guarded') lines.push(LESSON_WORDS[r.cupboard!.item].GUARD);
      else if (e.t === 'overslept') {
        this.float(e.at, LESSON_WORDS[r.cupboard!.item].SHOUT, '#ffd98a');
        lines.unshift(LESSON_WORDS[r.cupboard!.item].UP);
      } else if (e.t === 'offtowork') lines.splice(1, 0, LESSON_WORDS[r.cupboard!.item].GONE); // right after what he says, if that's now
      else if (e.t === 'reachedpast') r.cupboard!.item === 'foam' && this.float(e.at, LESSON_WORDS.foam.SHOUT, '#ffd98a'), lines.unshift(PAST[r.cupboard!.item]!);
      else if (e.t === 'dazzled') this.float(e.at, LESSON_WORDS.flash.SHOUT, '#fff6dc'), lines.unshift(LESSON_WORDS.flash.UP);
      else if (e.t === 'counted' && KNOCKS[e.n]) lines.unshift(KNOCKS[e.n]);
      else if (e.t === 'stopped') lines.push(BENCH_ON_RAID.STOPPED);
      else if (e.t === 'spilled') lines.push(BENCH_ON_RAID.SPILLED);
      else if (e.t === 'slurped') this.float(r.at, '+1 heart', '#ffd98a'), lines.push(BENCH_ON_RAID.SLURPED);
      else if (e.t === 'slipped') this.float(e.at, 'WHOOPS!', '#ffd98a'), lines.push(BENCH_ON_RAID.SLIPPED[senses(r, e.at) ? 'seen' : 'dark']);
      else if (e.t === 'chat') this.say(AT_SCHOOL.CHAT[e.why]);
      else if (e.t === 'joined') this.float(e.at, '♥', '#ffd98a'), lines.unshift(AT_DOCKS.HERE);
      else if (e.t === 'sawing') {
        const sky = rain(r)!;
        lines.push(ev.some((o) => o.t === 'drowned') ? 'The saw starts, but nobody can hear it in this rain.' : `The saw screams to life! They all go to look, for ${Math.min(r.saw, sky.pours ? 0 : sky.left)} turns. ${r.loads ? 'One more tank of fuel after this.' : 'That was the last of the fuel.'}`);
      } else if (e.t === 'sawed') lines.push('The saw winds down. They start to wonder why they came.');
      else if (e.t === 'running') lines.push("It's running already. Go!");
      else if (e.t === 'nofuel') lines.push('Nothing. The saw is out of fuel.');
      else if (e.t === 'prying') this.float(e.at, 'Creak!'), lines.push(drowned ? 'The nails give a little. The rain covers it. Once more.' : heard ? 'CREAK! Something heard that. Once more and it opens.' : 'CREAK! Nothing near enough to hear, luckily. Once more.');
      else if (e.t === 'pried') this.float(e.at, 'Crack!'), lines.push(drowned ? "The lid's off, and nobody heard a thing." : heard ? "CRACK! The lid's off, and something heard it." : "CRACK! The lid's off. Nothing came to look.");
      else if (e.t === 'sent') lines.push(ON_RAID.SENT);
      else if (e.t === 'fetched') this.float(r.at, `+ ${this.names[e.what]}`, '#ffd98a'), lines.unshift(ON_RAID.FETCHED.replace('{}', this.names[e.what]));
      else if (e.t === 'holding') lines.push(ON_RAID.HOLDING);
      else if (e.t === 'delayed') lines.push(ON_RAID.DELAYED);
      else if (e.t === 'bolted') lines.push(ON_RAID.BOLTED);
      else if (e.t === 'back') lines.push(ON_RAID.BACK);
      else if (e.t === 'startled') lines.push(r.moose ? STARTLED.MET : STARTLED.UNMET);
      else if (e.t === 'flinch') lines.push('He flinches at the noise. Start again: 3 quiet turns.');
      else if (e.t === 'still') {
        const left = BLINK - r.cat!.still;
        this.float(e.at, String(r.cat!.still), '#ffd98a');
        lines.push(`He's looking right at you. ${left} more quiet turn${left === 1 ? '' : 's'}.`);
      } else if (e.t === 'watching')
        lines.push(r.moose === 2 ? `Moose again! Get within ${NEAR} steps, then wait 3 turns without a sound.` : r.bag.includes('food') ? "It's Moose! He's eyeing the food in your bag. Walk up to him." : "It's Moose! He's eyeing your bag, but there's no food in it. Find some.");
      else if (e.t === 'glimpse') lines.unshift(SCARED.GLIMPSE);
      else if (e.t === 'gift') lines.unshift(SCARED.GIFT);
      else if (e.t === 'blink') lines.unshift('He shuts his eyes, slowly. Then he gets up, and comes over.');
      else if (e.t === 'woke') {
        if (lit(r, e.at)) this.float(e.at, 'Hm?!');
      } else if (e.t === 'bitten') {
        this.cameras.main.shake(160, 0.012);
        this.cameras.main.flash(180, 160, 40, 40);
        this.float(r.at, '-1 heart', '#ff8a6b');
        lines.unshift(alarms.bitten);
      } else if (e.t === 'dropped') {
        this.float(e.at, `${e.n > 1 ? `${e.n} ` : ''}${this.names[e.what]}!`, '#ff8a6b');
        lines.splice(1, 0, `It knocked ${e.n > 1 ? `${e.n} ` : ''}${this.names[e.what]} out of your bag. Walk over it to get it back.`);
      } else if (e.t === 'picked') this.float(e.at, `+ ${e.n > 1 ? `${e.n} ` : ''}${this.names[e.what]}`, '#ffd98a'), lines.push(`You get your ${this.names[e.what]} back.`);
      else if (e.t === 'reached') this.float(r.at, '-1 heart', '#ff8a6b'), this.float(e.at, `+ ${e.n} ${this.names[e.what]}`, '#ffd98a'), lines.push(`Ow. Ow. Ow. But you got ${e.n} ${this.names[e.what]}. Exact change only, it says.`);
      else if (e.t === 'pulled') this.float(e.at, `+ ${e.n} ${this.names[e.what]}`, '#ffd98a'), lines.push(`${tileAt(r, e.at) === 'T' ? `You reel in ${e.n > 1 ? `${e.n} ` : ''}${this.names[e.what]}, off the top shelf.` : `You reel in ${e.n} ${this.names[e.what]}, around all that glass. The machine still wants exact change.`}${r.casts ? '' : ' That was the last cast.'}`);
      else if (e.t === 'glass') lines.push(`${e.n} ${this.names[e.what]}, behind broken glass. Not with your last heart.`);
      else if (e.t === 'hat') this.float(e.at, 'Clonk!', '#ffd98a'), lines.push(`Clonk! You only knocked its hard hat off. ${r.zombies.find((z) => z.id === e.id)?.hp === 1 ? 'One more should do it.' : 'Safety first.'}`);
      else if (e.t === 'spotted') lines.push(e.tv ? alarms.tv : r.dance && !r.dance.inStep && r.zombies.find((z) => z.id === e.id)?.slot ? alarms.dance : alarms.spotted);
      else if (e.t === 'playing') {
        const n = ev.reduce((n, o) => (o.t === 'noise' && o.from === 'tv' ? o.heard.length : n), 0);
        lines.push(`${VIDEO.TAPES[(r.seed + e.id * 2 + r.turn) % VIDEO.TAPES.length]} ${n > 1 ? VIDEO.COME.many.replace('{}', String(n)) : VIDEO.COME[n ? 'one' : 'none']}`);
      } else if (e.t === 'onair') lines.push(VIDEO.ONAIR);
      else if (e.t === 'credits') lines.push(VIDEO.CREDITS);
      else if (e.t === 'rewinding') lines.push(VIDEO.REWINDING[tvAt(r, e.at)!.wound - 1]);
      else if (e.t === 'rewound') this.float(e.at, 'Clunk', '#bfe6ff'), lines.push(VIDEO.REWOUND);
      else if (e.t === 'clerk') lines.push(VIDEO.CLERK[this.chats++ % VIDEO.CLERK.length]);
      else if (e.t === 'tapped') {
        lines.push(BREWERY.TAPPED[(r.opened.length - 1) % BREWERY.TAPPED.length]);
        if (r.opened.length === 1 && (palHere(r) || houndHere(r))) lines.push(r.pal ? BREWERY.MOOSE : BREWERY.CUMIN);
      } else if (e.t === 'foaming') lines.push(BREWERY.FOAMING);
      else if (e.t === 'drained') lines.push(BREWERY.DRAINED);
      else if (e.t === 'tilted' || e.t === 'boxon' || e.t === 'boxoff') {
        const cold = ev.some((o) => o.t === 'allcold');
        const n = e.moved.filter((id) => this.watchedFor.has(id)).length; // only what you could see
        const say = (all: string[]) => all[this.worked % all.length];
        lines.push(cold ? FARM.COLD : e.t === 'tilted' ? (n ? say(FARM.TILTED) : FARM.TILTED_NONE) : e.t === 'boxon' ? (n ? FARM.ON : FARM.ON_NONE) : n ? say(FARM.OFF) : FARM.OFF_NONE);
        if (!this.worked++ && e.t !== 'boxon' && (palHere(r) || houndHere(r))) lines.push((r.pal ? FARM.MOOSE : FARM.CUMIN)[r.night ? 'night' : 'day']);
      } else if (e.t === 'song') this.float(e.at, '♪', '#ffd98a'), lines.push(HALL.SONG.replace('{}', SONG_TITLES[r.dance!.song]));
      else if (e.t === 'nocoin') lines.push(HALL.ASK.broke);
      else if (e.t === 'stamped') this.float(e.at, 'Stomp', '#ffd98a'), lines.push(HALL.STAMPED[this.stamps++ % HALL.STAMPED.length]);
      else if (e.t === 'cold') lines.push(FARM.BOX[!r.night ? 'day' : boxAt(r, e.at)!.on ? 'on' : 'off']);
      else if (e.t === 'rocket') {
        this.float(e.at, 'BANG!', '#ffd98a');
        this.cameras.main.shake(160, 0.008);
        const m = this.middle(e.at);
        const o = this.add.circle(m.x, m.y, this.tile * 0.5, 0xffe7a6, 0.95).setDepth(69);
        this.tweens.add({ targets: o, scale: 2, alpha: 0, duration: 300, onComplete: () => o.destroy() });
      } else if (e.t === 'letgo') {
        this.float(e.at, 'Vrrrr!', '#ffd98a');
        lines.push(BENCH_ON_RAID.LETGO);
        if (!this.letGo && (palHere(r) || houndHere(r))) lines.push(r.pal ? BENCH_ON_RAID.LETGO_MOOSE : BENCH_ON_RAID.LETGO_CUMIN);
        this.letGo = true;
      } else if (e.t === 'bumped') lines.push(BENCH_ON_RAID.BUMPED);
      else if (e.t === 'spent') lines.push(BENCH_ON_RAID.SPENT);
      else if (e.t === 'clipped') this.float(e.at, 'Click', '#ffd98a'), lines.push(BENCH_ON_RAID.CLIPPED);
      else if (e.t === 'unclipped') lines.push(BENCH_ON_RAID.UNCLIPPED);
      else if (e.t === 'strung') {
        this.float(e.at, 'Clink', '#ffd98a');
        lines.push(BENCH_ON_RAID.STRUNG);
        if (!this.strung && (palHere(r) || houndHere(r))) lines.push(r.pal ? BENCH_ON_RAID.STRUNG_MOOSE : BENCH_ON_RAID.STRUNG_CUMIN);
        this.strung = true;
      } else if (e.t === 'spread') {
        const { FOIL } = BENCH_ON_RAID;
        this.float(e.at, 'Crinkle!', '#ffd98a');
        lines.push(SITES[this.site].desert ? FOIL.SPREAD_DESERT[r.night ? 'night' : 'day'] : this.spread ? FOIL.SPREAD : FOIL.SPREAD_ELSEWHERE);
        if (!this.spread && (palHere(r) || houndHere(r))) lines.push(r.pal ? FOIL.MOOSE : FOIL.CUMIN);
        this.spread = true;
      } else if (e.t === 'tempted') {
        if (senses(r, e.at)) lines.push(BENCH_ON_RAID.FOIL.TEMPTED[r.night ? 'night' : 'day']);
      } else if (e.t === 'napped') this.float(e.at, 'Zzz', '#ffd98a'), lines.push(BENCH_ON_RAID.FOIL.NAPPED[senses(r, e.at) ? 'seen' : 'dark']);
      else if (e.t === 'trampled') lit(r, e.at) && lines.push(BENCH_ON_RAID.FOIL.TRAMPLED);
      else if (e.t === 'leashed') this.float(r.at, 'Crinkle!', '#ffd98a'), lines.push(BENCH_ON_RAID.FOIL[e.id === undefined ? 'PULLED' : 'SLEEPS_ON']);
      else if (e.t === 'flashed') this.float(e.at, 'Flash!', '#fff6dc'), lines.push(BENCH_ON_RAID.FLASHED[e.lost ? 'lost' : r.night ? 'night' : 'day']);
      else if (e.t === 'frayed') lines.push(BENCH_ON_RAID.FRAYED);
      else if (e.t === 'slung') this.float(e.at, 'Clonk!', '#ffd98a'), r.yoyo || lines.push(BENCH_ON_RAID.SNAPPED);
      else if (e.t === 'lit') this.float(e.at, 'Fwump!', '#ffd98a'), ev.some((o) => o.t === 'overslept') || lines.push(SITES[this.site].desert ? BENCH_ON_RAID.LIT : BENCH_ON_RAID.LIT_ELSEWHERE);
      else if (e.t === 'gathers') {
        const n = e.ids.filter((id) => r.zombies.some((z) => z.id === id && senses(r, z.at))).length;
        if (n) lines.push(BENCH_ON_RAID.GATHERS[n > 1 ? 'many' : 'one'].replace('{}', String(n)));
      } else if (e.t === 'tied') this.float(r.at, 'Shut!', '#ffd98a'), lines.push(BENCH_ON_RAID.TIED);
      else if (e.t === 'squirted') lines.push(BENCH_ON_RAID.SQUIRTED);
      else if (e.t === 'sunk') lines.push(BREWERY.SUNK);
      else if (e.t === 'killed') this.float(e.at, 'Down'), lines.push(ev.some((o) => o.t === 'noise' && !GOES_ON.includes(o.from) && o.from !== 'bark') ? (woke ? 'Down.' : 'Down. The fight made some noise.') : drowned ? 'Down. The rain drowned it out.' : 'Down, and nothing heard it.');
      else if (e.t === 'bashed') lines.push('A solid hit. One more should do it.');
      else if (e.t === 'tipped') this.float(e.at, 'Flop', '#ffd98a'), lines.push(POLING.TIPPED[this.tips++ % POLING.TIPPED.length]);
      else if (e.t === 'shoved' && r.kit?.poles) ev.some((o) => o.t === 'tipped') || lines.push(POLING.WISE);
      else if (e.t === 'shoved') lines.push('Your bat is broken. A shove buys you a step, once.');
      else if (e.t === 'batbroke') lines.push('Your bat breaks!');
      else if (e.t === 'found') {
        this.float(e.at, `+ ${this.names[e.what]}`, '#ffd98a');
        const hooked = ev.some((o) => o.t === 'hooked');
        if (hooked && ['food', 'scrap', 'parts', 'bottle'].includes(e.what)) lines.push(`Got one! You reel in ${this.names[e.what]}.${r.casts ? '' : ' That was the last cast.'}`);
        else lines.push(e.what === 'favor' ? FAVOR_WORDS[r.favor!].found : e.what === 'string' ? BENCH_ON_RAID.FOUND_STRING : e.what === 'kettle' ? BREWERY.FOUND : e.what === 'panel' ? FARM.FOUND : e.what === 'carkey' ? HALL.FOUND : e.what === 'crank' ? "The drawbridge's crank! Now get it out of here." : e.what === 'key' ? this.site === 'museum' ? 'A ring of keys, under a sign: “Please do not feed the prisoners.”' : this.site === 'sawmill' ? 'A key, on a hook. The tag says OFFICE.' : 'You take his key. Employee of the month, too.' : e.what === 'fuse' ? 'A fuse! There was a generator outside.' : e.what === 'bandage' ? 'A bandage. You feel better.' : `You found ${this.names[e.what]}.${r.bare.includes(idx(e.at)) ? '' : " There's more in there."}`);
      } else if (e.t === 'empty') lines.push('Nothing left in there.');
      else if (e.t === 'full') lines.push(`No room for ${this.names[e.what]}. Tap something in your bag to drop it.`);
      else if (e.t === 'keep') lines.push("A bandage. You're not hurt, so leave it for later.");
      else if (e.t === 'nothing') lines.push("Another bottle, but you can't carry more.");
      else if (e.t === 'nopower') lines.push('An electric door. It needs power.');
      else if (e.t === 'locked') lines.push(this.site === 'museum' ? 'A cell, locked. The keys should be at the front desk.' : this.site === 'sawmill' ? 'The office, locked. The key must be on a shelf in here somewhere.' : 'The stock room, locked. The manager has the key. He still does his rounds.');
      else if (e.t === 'unlocked') lines.push(this.site === 'museum' ? 'Clunk. Every cell door rolls open at once.' : `The key turns. The ${this.locked} is open.`);
      else if (e.t === 'nofuse') lines.push('A generator with a burnt-out fuse. There might be a spare around.');
      else if (e.t === 'power') lines.push('The generator roars. The stock room is open, and anything nearby heard it!');
      else if (e.t === 'hid') lines.push(r.zombies.some((z) => z.knows) ? 'It saw you climb in!' : ev.some((o) => o.t === 'lost') ? 'You lost them! Wait here 3 turns to get a heart back.' : "Hidden. They can't see you in here.");
      else if (e.t === 'rested') this.float(r.at, '+1 heart', '#ffd98a'), lines.push('You catch your breath. One heart back.');
      else if (e.t === 'coming') lines.push(`Something's shuffling up the road, from the ${e.at.x ? 'right' : 'left'}. It's here in ${r.coming!.left} turns.`);
      else if (e.t === 'lurks') lines.push("It's right there, waiting for you to move off.");
      else if (e.t === 'arrived') lines.push(r.dance ? HALL.ARRIVED : 'Another one shuffles in from the road.');
    }
    // The rain starting or stopping
    const sky = rain(r);
    if (sky && !lines.length && ev.every((e) => e.t === 'noise' || e.t === 'drowned')) {
      if (sky.pours && sky.left === POUR) lines.push(`Here it comes. For ${POUR} turns, nobody can hear ${r.saw ? 'the saw' : 'you'}.`);
      else if (!sky.pours && sky.left === DRIZZLE && r.turn) lines.push('It eases off. They can hear you again.');
    }
    if (r.dance) this.tellDance(lines);
    // Something new that only he can see, now and then
    const fresh = r.zombies.filter((z) => z.mood !== 'asleep' && !lit(r, z.at) && senses(r, z.at) && !this.warned.has(z.id));
    if (fresh.length && !lines.length && r.turn - this.warnedAt >= 8) {
      lines.push(ON_RAID.DANGER[this.warned.size % ON_RAID.DANGER.length]);
      this.warnedAt = r.turn;
      for (const z of fresh) this.warned.add(z.id);
    }
    // On the road without Cumin, once you've found him: what's missing
    const how = tileAt(r, r.at) === 'E' && (r.dog?.met || r.dog?.after === 'moose') ? tug(r) : null;
    if (how && !lines.length) lines.push(AT_DOCKS.NOT_HERE[how === 'lion' && !baits(r) ? 'hungry' : how]);
    if (this.hello && !lines.length && (palHere(r) || houndHere(r))) lines.push(this.hello);
    if (r.turn >= 3 || lines.includes(this.hello)) this.hello = ''; // too late to be setting out
    const said = [...new Set(lines)].filter((l) => !lines.includes(AT_DOCKS.HERE) || !l.startsWith("It's busy eating")).slice(0, 2); // that's no news once he's yours
    if (said.length) this.say(said.join(' '), said.some((l) => Object.values(alarms).includes(l)));
  }

  /** What's new about the dancing, each once, when nothing else is being said. */
  private tellDance(lines: string[]) {
    const { r, danced } = this;
    if (r.over || lines.length || !r.dance!.inStep || !onFloor(r, r.at)) return;
    if (!danced.once) lines.push(HALL.IN), (danced.once = true);
    else if (!danced.clap && beatAt(r, -1) === '*') lines.push(HALL.CLAP), (danced.clap = true);
    else if (!danced.with && (palHere(r) || houndHere(r))) lines.push((r.pal ? HALL.MOOSE : HALL.CUMIN)[r.night ? 'night' : 'day']), (danced.with = true);
  }
  /** What a noise told you about the figures near it. */
  private heads(ev: Event[]) {
    const told = ev.find((e) => e.t === 'told' && e.by === 'noise');
    if (told?.t !== 'told') return this.r.figures.some((f: Figure) => !f.known) ? `No new figures within ${WHISTLE_TESTS} steps.` : 'You know them all by now.';
    const n = told.real.length;
    return n ? `${n === 1 ? 'A head turns. That one isn\'t' : `${n} heads turn. Those aren't`} wax.` : "Nothing turns. The ones around here are wax.";
  }

  private haul() {
    const { bag, gotString: n, gotFavor, favor } = this.r;
    const string = n ? [n > 1 ? `${n} pieces of string` : 'a piece of string'] : [];
    return [...LOOT.map((l) => [l, bag.filter((b) => b === l).length] as const).filter(([, n]) => n).map(([l, n]) => `${n} ${n === 1 && l === 'parts' ? this.names[l].slice(0, -1) : this.names[l]}`), ...string, ...(gotFavor ? [FAVOR_WORDS[favor!].thing] : [])].join(', ');
  }

  private askToLeave() {
    if (this.busy || panelOpen()) return;
    const haul = this.haul();
    const close = panel('Head back to town?', el('p', { text: `${haul ? `You're carrying ${haul}.` : 'Your bag is empty.'}${this.r.gotCrank ? ' And you have the crank.' : this.r.gotKettle ? ' And you have the kettle.' : this.r.gotPanel ? ' And you have the panel.' : this.r.gotCarKey ? ' And you have the car key.' : ''}` }),
      this.r.drops.length ? el('p', { text: `There's still ${this.r.drops.map((o) => `${o.n > 1 ? `${o.n} ` : ''}${this.names[o.what]}`).join(' and ')} of yours on the ground back there.` }) : null,
      this.r.pal?.has ? el('p', { text: this.r.pal.away ? "Moose isn't back yet. He'll catch up, but with nothing." : `Moose still has ${this.names[this.r.pal.has]} for you, but it won't fit in your bag.` }) : null,
      tug(this.r) ? el('p', { text: AT_DOCKS.WITHOUT }) : null,
      this.r.maker?.parcel || this.r.maker?.handed ? el('p', { text: AT_SCHOOL.LEAVE[this.r.maker.handed ? 'busy' : 'parcel'] }) : null,
      this.r.pal?.busy === 'post' ? el('p', { text: AT_DOCKS.UP }) : null,
      button('Leave', () => {
        close();
        this.play('leave');
      }), button('Stay', () => close(), 'plain'));
  }

  private finish(shown = false) {
    const won = this.r.over === 'left';
    // The first time you make it out of the bookstore with something
    if (won && !shown && this.site === 'bookstore' && this.r.bag.length && winsAt(theTrip()!, 'bookstore') === 1) return itemCard(BOOK, this.r.night, () => this.finish(true));
    const high = this.r.kit?.rod ? [] : this.r.tiles.flatMap((_, i) => upHigh(this.r, spot(i)) ?? []);
    const left = LOOT.flatMap((l) => { const n = high.filter((o) => o === l).length; return n ? [`${n > 1 ? `${n} ` : ''}${this.names[l]}`] : []; }).join(' and ');
    const haul = this.haul();
    const night = theTrip()!.half % 2 === 1;
    const { wren = 0, maker } = this.r;
    const visited = wren > (this.log.wren ?? 0) ? AT_SCHOOL.HOME[wren] : maker?.handed && !this.log.handed ? AT_SCHOOL.HOME.handed : null; // that's never nothing
    panel(won ? 'You made it out' : 'They got you',
      el('p', { text: won ? (haul || this.r.gotCrank || this.r.gotKettle || this.r.gotPanel || this.r.gotCarKey ? `Back in town with ${[this.r.gotCrank ? "the drawbridge's crank" : this.r.gotKettle ? 'the copper kettle' : this.r.gotPanel ? 'a solar panel' : this.r.gotCarKey ? 'a car key' : '', haul].filter(Boolean).join(', ')}.` : visited ?? 'Back in town with nothing but your skin.') : `You wake up back at camp, sore${haul ? `. ${haul[0].toUpperCase()}${haul.slice(1)}: gone` : ''}. Everything at camp is safe.${this.r.gotCrank ? ' The crank is back in the office.' : this.r.gotKettle ? ' The kettle is back on its stand.' : this.r.gotPanel ? ' The panel is back in the shed.' : this.r.gotCarKey ? ' The key is back in its coat.' : ''}${this.r.gotFavor ? FAVOR_WORDS[this.r.favor!].lost : ''}` }),
      won && left ? el('p', { text: SHELVES.LEFT.replace('{}', left) }) : null,
      ...recapParts(this.log, this.r, theTrip()!),
      el('p', { text: night ? 'Night is falling.' : 'The sun is coming up.' }),
      button(whereYouAre() === 'town' ? 'Back to town' : 'Back to camp', () => this.scene.start(whereYouAre())));
  }

  private menu() {
    if (this.busy || panelOpen()) return;
    const close = panel('Menu', el('p', { text: practising ? 'This is a practice link: nothing you do here is saved.' : 'Your raid saves itself after every turn.' }),
      button('Keep going', () => close()),
      soundSwitch(),
      button('Backup code', () => {
        close();
        openBackup(() => this.scene.start(whereYouAre()));
      }, 'gold'),
      button('Give up the raid', () => {
        close();
        const sure = panel('Give up?', el('p', { text: 'You get back to camp, but lose what you found here.' }),
          button('Give up', () => {
            sure();
            this.r.over = 'lost';
            saveTrip(comeBack(theTrip()!, this.r));
            this.scene.start('camp');
          }), button('Keep going', () => sure(), 'plain'));
      }, 'plain'),
      button('Title screen', () => this.scene.start('title'), 'plain'));
  }
}
