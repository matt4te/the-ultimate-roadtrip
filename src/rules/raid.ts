// A raid, turn by turn. You act, then the zombies do. Rules only, no visuals (src/scenes/Raid.ts has those).
// A raid is saved as its seed and the list of what you did, and played again from the start to load it.
// So everything here must come out the same each time, and any change to these rules must raise RAID_RULES.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { addCumin, cuminTurn, type Dog } from './cumin.ts';
import { addDancers, backInLine, canDance, changeSong, danceTurn, dancing, hallFair, HEAR_DANCING, isStep, minds, onFloor, startDance, type Dance } from './dance.ts';
import { dice } from './dice.ts';
import { addFavor, type Favor } from './favors.ts';
import { addFigures, dazeFigure, figureAt, figuresFair, figuresTurn, grabs, hitFigure, lunges, roomy, standing, turnHeads, whistle, WHISTLE_TESTS, type Figure } from './figures.ts';
import { addDozers, addRacks, dozing, farmFair, lamps, rackAt, settle, work, type Rack } from './farm.ts';
import { foamTurn, openTap, tapsFair, veiled, type Foam } from './foam.ts';
import { foilTurn, inviting, lieDown, pull, spread, type Foil } from './foil.ts';
import { blindTurn, clip, clocksTurn, clockAt, GADGETS, launch, letGo, lureTurn, firelit, firesTurn, flash, marblesTurn, noGadgets, rattle, sling, slip, stands, use, USE, type Cans, type Clock, type Gadget, type Placed, type Toy } from './gadgets.ts';
import { addHound, charge, houndTurn, type Hound } from './hound.ts';
import { addLesson, guarded, lessonTurn, type Cupboard, type Lesson } from './lessons.ts';
import { addLions, bump, lionAt, lionsFair, lionsTurn, toss, type Lion } from './lions.ts';
import { addMoose, gift, mooseTurn, type Cat } from './moose.ts';
import { addPal, fetch, handOver, palTurn, type Pal } from './pal.ts';
import { cast } from './rod.ts';
import { pulling, pushing, roll, wayRolling, type Roller, type Stuck } from './rolling.ts';
import { SITES, type Site } from './sites.ts';
import { addTraps, armed, spring, trapAt, trapsFair, trapsTurn, treads, type Springer, type Trap, type TrapKind } from './traps.ts';
import { glows, inTheWay, moreRacks, press, tvAt, tvsFair, tvsPlay, tvsTurn, watch, watching, type Tv } from './tvs.ts';
import { addWren, chat, hand, wrenTurn, type Chat, type Maker } from './wren.ts';

export const RAID_RULES = 14;
export const COLS = 9;
export const ROWS = 12;
export const HEARTS = 4;
export const BAG = 5; // slots
/** How many of each go in one slot. */
export const STACK: Record<Loot, number> = { food: 2, scrap: 2, parts: 1 };
export const BAT_HITS = 10;
const FREE_BOTTLES = 3; // every raid starts with these
export const MAX_BOTTLES = 4; // and you can pick up to this many, not counting any you brought
export const THROW_RANGE = 5;
export const HEAR_BOTTLE = 9;
const HEAR_FIGHT = 3;
const HEAR_POWER = 7;
const HEAR_CANS = 3;
const HEAR_PRY = 6;
/** The rain, where there is some: this many turns of drizzle, then this many of downpour, over and over. */
export const DRIZZLE = 8;
export const POUR = 4;
const HEAR_SAW = 99; // everywhere
export const SAW_TURNS = 8; // how long the big saw runs
export const SAW_LOADS = 2; // how often it can be started
export const PRY = 2; // turns it takes to open a sealed crate
/** What a shove with the trekking poles does: this many steps back, and flat for this many turns, without a sound. */
export const POLES = { back: 2, flat: 4 };
export const HEAR_ASLEEP = 3; // however loud it is, sleepers farther off than this sleep on
export const WARNING = 5; // turns between knowing that another one is coming, and where, and it getting there
const BREATHER = 3; // turns in a hiding place that give a heart back, once for each place

export type Loot = 'food' | 'scrap' | 'parts';
type Find = Loot | 'bottle' | 'bandage' | 'fuse' | 'key' | 'crank' | 'kettle' | 'panel' | 'carkey' | 'string' | 'favor';
/** wall, floor (inside), ground (outside), shelf and crate and trunk (to search), pump, wreck and locker (to hide in), tires (low), generator, door (needs power), exit, spilled cans (noisy), door (needs the key), checkout (low), sealed crate (to pry open, loudly), conveyor belt (low), lever (starts the saw), the big saw (low), stack of logs; and at the docks: water, moored boat (low, to search), crab pots (to search), boat adrift (low, only Moose can get to it); and at the film museum: glass case (to search), front desk (low, to search); and anywhere: a smashed vending machine in a wall (to reach into, for a heart); and at the bookstore: a shelf on wheels (to push and pull), high shelf in a wall (only for the fishing rod); and at the workshop: locker in a wall, behind a trap (to search, but not with the rod), workbench (to search); and at the video store: TV (to turn on), returns bin (to search), the counter (low), with the clerk behind it; and at the brewery: tap on a tank (to open), sack of grain (low, to search), and the stand the copper kettle is on (to search, but not with the rod); and at the solar farm: solar panel, the control at the end of a rack of them, power box, and the shed's door (to search, but not with the rod); and at the dance hall: dance floor, jukebox (takes a scrap), and the coat check (to search, but not with the rod); and from Bend on, anywhere: a cupboard in a wall with somebody in front of it, and the same once he's gone (to search) (src/rules/lessons.ts) */
export type Tile = '#' | '.' | ',' | 's' | 'b' | 't' | 'p' | 'c' | 'H' | 'o' | 'G' | 'D' | 'E' | 'x' | 'K' | 'R' | 'B' | 'V' | 'L' | 'S' | 'W' | '~' | 'M' | 'N' | 'A' | 'C' | 'F' | 'J' | 'U' | 'T' | 'P' | 'Z' | 'I' | 'Q' | 'Y' | 'X' | 'O' | 'k' | 'a' | 'w' | 'h' | 'd' | '=' | 'j' | 'q' | 'z' | 'i';
export type Mood = 'asleep' | 'calm' | 'curious' | 'chase' | 'search';
export type Zombie = {
  id: number; at: Spot; face: Dir; hp: number; mood: Mood; pace: boolean;
  goal: Spot | null; // where it's heading, when curious or chasing
  timer: number; // turns left of looking around, or without seeing you
  stun: number;
  lured: boolean; // hurrying to a bottle, the saw or an alarm clock, and hardly looking anywhere else
  braced: number; // until this turn, a shove won't move it
  knows: boolean; // it saw you get into your hiding place
  flat?: true; // Cumin ran into it, or it slipped, or the poles sent it over, and it's down for as long as it's stunned
  late?: true; // he stood in front of a lesson's cupboard (src/rules/lessons.ts)
  hat?: true; // a hard hat, which takes the worst of the first hit
  figure?: true; // it stood among the wax ones, in costume
  held?: number; // turns it's stuck in a chain: it can't walk, but it sees, and bites whoever is beside it
  tv?: number; // the TV it's watching, or on its way to (src/rules/tvs.ts). `goal` is its seat
  hopes?: number; // turns it keeps facing a screen that has gone dark
  lunging?: true; // it has just come alive: it moves next turn, whichever turn that is
  bed?: Spot; rack?: number; drowsy?: true; // at the solar farm: where it dozes, or is on its way to, by which rack, and that it has yet to notice it has to move (src/rules/farm.ts)
  dances?: true; slot?: Spot; // at the dance hall: it would rather be dancing, and its place in the line (src/rules/dance.ts)
  blind?: number; // turns it can't see for: you flashed the sample tile at it (src/rules/gadgets.ts)
  bell?: number; // turns the bear bell on its back still rings. It goes looking for that, so it walks about even if it never did
  rounds?: Spot[]; beat?: number; // the manager: the places on his rounds, and the one he's heading for. He has the key
};
/** What you bring on top of what every raid starts with: more bottles, more hits in the bat, more room in the bag, more hearts.
 *  `light`: how many steps farther your flashlight or lamp reaches. `coat`: hearts from the storm coat, on top of `hearts`. `rod`: casts of the fishing rod. `heads`: fish heads, to toss.
 *  `quiet`: Wren has wrapped the bat, so nothing hears a hit. `alarm`, `marbles`, `soup`, `foam`, `rocket`, `toy`, `bell`, `cans`, `yoyo` and `fire`: how many of those gadgets (src/rules/gadgets.ts).
 *  `flash`: sample tiles, which are gadgets too. `foil`: how often you can spread the foil blanket (src/rules/foil.ts).
 *  `tied`: the bag has a drawstring, so the first bite knocks nothing out of it.
 *  `poles`: they're in your hand instead of the bat. `dark`: your light stayed home, so at night you see only the tiles beside you.
 *  Raids without them leave them out. */
export type Kit = { bottles: number; hits: number; room: number; hearts: number; light?: number; coat?: number; rod?: number; heads?: number; quiet?: number; poles?: number; dark?: number; tied?: number; foil?: number } & Partial<Record<Gadget, number>>;
/** `tier`: how hard it is, 0 to 2. It goes up as you make it out of raids. No `kit` means nothing extra, and no `site` means the gas station.
 *  `moose`: how far you've got with him (src/rules/moose.ts). Without it he isn't there.
 *  `crank`: the drawbridge's crank is still here to find, in the sawmill's office.
 *  `kettle`: the copper kettle is still here to find, in the brewery's back room.
 *  `carkey`: the SUV's key is still here to find, in the dance hall's coat check, and 2 parts with it.
 *  `panel`: the solar panel is still here to find, in the farm's shed.
 *  `string`: how many pieces there are to find, in Burns and after.
 *  `favor`: somebody in town asked for something from here (src/rules/favors.ts).
 *  `lesson`: the item this raid teaches, with one of it on loan and a cupboard that takes it (src/rules/lessons.ts).
 *  `withMoose`: he's yours, and came along (src/rules/pal.ts).
 *  `withCumin`: he's yours, and came along (src/rules/hound.ts). Never both of them.
 *  `cumin`: how far you've got with him, at the docks (src/rules/cumin.ts). Without it he isn't there.
 *  `wren`: the same with her, at the workshop (src/rules/wren.ts). `parcel`: parts you're bringing her. `handed`: she has them already. */
export type Setup = { seed: number; night: boolean; hungry: boolean; tier: number; site?: Site; kit?: Kit; moose?: number; crank?: boolean; kettle?: boolean; carkey?: boolean; panel?: boolean; string?: number; favor?: Favor; lesson?: Lesson; withMoose?: boolean; withCumin?: boolean; cumin?: number; wren?: number; parcel?: number; handed?: boolean };
export type Raid = Setup & {
  tiles: Tile[]; finds: Record<number, Find[]>; bare: number[]; zombies: Zombie[]; nextId: number;
  at: Spot; hp: number; hearts: number; bag: Loot[]; /* in the order you found it: stacks() has the slots */ room: number; bottles: number; heads: number; casts: number; bat: number; fuse: boolean; key: boolean; power: boolean;
  rest: number; rested: number[]; // turns in this hiding place, and the places already rested in
  turn: number; over: 'left' | 'lost' | null;
  loose: number[]; // sealed crates you've started on
  saw: number; loads: number; // turns the big saw keeps running, and how often it can still be started
  drops: { at: number; what: Loot; n: number }[]; // what bites knocked out of your bag, and the tile it's on
  gotCrank: boolean; // yours if you make it out
  gotKettle: boolean; // the same
  gotPanel: boolean; // and the same
  gotCarKey: boolean; // and the same: the SUV's, at the dance hall
  gotString: number; // pieces of it, in no slot: yours if you make it out
  gotFavor: boolean; // what somebody in town asked for, in no slot either
  cat: Cat | null; // Moose, until he's won over or has had enough for one raid
  lions: Lion[]; // the sea lions, at the docks
  figures: Figure[]; // wax or not, at the film museum. One that lunges becomes a zombie
  pal: Pal | null; // Moose, when he came along with you
  dog: Dog | null; // Cumin, at the docks, until he's yours
  hound: Hound | null; // and once he is, when he came along with you
  rollers: Roller[]; // the shelves on wheels at the bookstore, and the tool carts at the workshop
  traps: Trap[]; // at the workshop
  held: number; // turns you're stuck in a chain
  tvs: Tv[]; // at the video store
  gadgets: Record<Gadget, number>; // what you still have of those you brought
  clocks: Clock[]; // alarm clocks you've put down
  toys: Toy[]; // toy cars on the go
  marbles: number[]; // tiles with marbles on them
  cans: Cans | null; // the cans on a string, once they're down
  fires: Spot[]; // fire cans
  foil: Foil | null; // the foil blanket, where it's spread out
  spreads: number; // how often you can still spread it
  yoyo: number; // throws left of the bottle on a string you've started on
  tied: boolean; // the drawstring still has a bite to take
  foams: Foam[]; // on the floor (src/rules/foam.ts)
  opened: number[]; // the brewery's taps you've used up
  racks: Rack[]; // at the solar farm
  dance: Dance | null; // what's playing, at the dance hall
  maker: Maker | null; // Wren, at the workshop
  cupboard: Cupboard | null; // the one this raid's lesson is about
  coming: { at: Spot; left: number } | null; // another one is on its way: where it comes in, and in how many turns
};
type Noise = 'bottle' | 'fight' | 'power' | 'cans' | 'pry' | 'saw' | 'bark' | 'whistle' | 'topple' | 'charge' | 'roll' | 'bell' | 'crash' | 'clang' | 'ring' | 'tv' | 'rewind' | 'alarm' | 'bang' | 'toy' | 'jingle' | 'rattle' | 'clonk';
/** What happened, for the screen to show. */
export type Event =
  | { t: 'spotted'; id: number; at: Spot; tv?: true } // `tv`: you got between it and the screen
  | { t: 'killed' | 'bashed' | 'shoved' | 'bitten' | 'arrived' | 'woke'; id: number; at: Spot }
  | { t: 'found'; what: Find; at: Spot }
  | { t: 'full'; what: Loot; at: Spot } // no room for it
  | { t: 'reached' | 'glass' | 'dropped' | 'picked'; what: Loot; n: number; at: Spot } // into the vending machine, for a heart, or not on your last one. And what a bite knocked loose, and picking that up again
  | { t: 'coming' | 'lurks'; at: Spot } // another one is on its way, and it's there but waits for you to move off
  | { t: 'hat'; id: number; at: Spot } // that's all you knocked off
  | { t: 'empty' | 'keep' | 'batbroke' | 'nofuse' | 'power' | 'nopower' | 'hid' | 'lost' | 'rested' | 'nothing' | 'locked' | 'unlocked'; at: Spot }
  | { t: 'glimpse' | 'gift' | 'blink' | 'startled' | 'flinch' | 'still' | 'watching'; at: Spot } // Moose
  | { t: 'sent' | 'holding' | 'delayed' | 'bolted' | 'back'; at: Spot } // and when he's along
  | { t: 'fetched'; what: Loot; at: Spot }
  | { t: 'prying' | 'pried' | 'sawing' | 'sawed' | 'running' | 'nofuel'; at: Spot }
  | { t: 'bark'; at: Spot; by: Spot; you: boolean; dog?: true } // a sea lion, and whoever came too close: you, a zombie, or Cumin, whom it calls back
  | { t: 'tossed'; at: Spot; n: number; fish?: true } // food, and how many are coming for it. `fish`: a fish head, not real food
  | { t: 'hooked'; at: Spot } // with the fishing rod: what it was follows as `found`, or as `pulled`
  | { t: 'pulled'; what: Loot; n: number; at: Spot } // all of it, out of the vending machine
  | { t: 'munch' | 'fed' | 'budge' | 'adrift'; at: Spot } // it got to the food, it's done, it won't move for you, and a boat you can't reach
  | { t: 'dog' | 'chase' | 'woof' | 'bored' | 'sits' | 'soothed' | 'follows' | 'strays' | 'joined'; at: Spot } // Cumin: you see what he is, then his three steps
  | { t: 'unsafe'; at: Spot; why: 'zombie' | 'noise' | 'far' } // Moose won't go to him, or the count waits
  | { t: 'calmer'; at: Spot; n: number }
  | { t: 'charge'; at: Spot; way: Spot[] } // Cumin, along on a raid: where from, and every tile he runs over
  | { t: 'tipped'; id: number; at: Spot } // over it goes, with the poles: where it lies
  | { t: 'flattened'; id: number; at: Spot } // where he hit it
  | { t: 'aside' | 'eased'; at: Spot } // a sea lion gets out of his way, and he has calmed down
  | { t: 'nervous'; at: Spot; n: 1 | 2 }
  | { t: 'lunged'; id: number; at: Spot } // a figure that wasn't wax
  | { t: 'toppled'; at: Spot } // one that was
  | { t: 'told'; at: Spot; by: 'noise' | 'moose' | 'cumin'; real: Spot[]; wax: Spot[] } // figures you now know about
  | { t: 'rolled'; id: number; at: Spot; from: Spot } // a shelf on wheels, and where it was
  | { t: 'nudged'; id: number; at: Spot } // the zombie it pushed back, and to where
  | { t: 'stuck'; at: Spot; why: Stuck } // it won't go that way
  | { t: 'high'; what: Loot; n: number; at: Spot } // out of your reach, but not of the fishing rod's
  | { t: 'sprung'; at: Spot; kind: TrapKind; by: Springer; id?: number } // a trap goes off, and which zombie is in it
  | { t: 'launched'; at: Spot; way: Spot[] } // a wheel, and every tile it rolls over, its own first
  | { t: 'bowled'; id: number; at: Spot } // a zombie it knocks down
  | { t: 'knocked'; at: Spot } // you, and where it hit you
  | { t: 'side'; at: Spot } // a locker only opens from the front
  | { t: 'tangled'; at: Spot; n: number } // you pull at the chain, and how many more turns it holds
  | { t: 'clink' | 'warm' | 'met' | 'handed' | 'paused' | 'overtime' | 'ducked' | 'ridden'; at: Spot } // Wren: you hear her, or miss her, and then her three steps. A zombie has to duck
  | { t: 'worked'; at: Spot; n: number }
  | { t: 'blocked'; at: Spot; why: 'cart' | 'trap' } // in the way of her test ride
  | { t: 'chat'; at: Spot; why: Chat }
  | { t: 'playing'; at: Spot; id: number } // a TV: who comes is in the noise after it
  | { t: 'credits' | 'onair' | 'rewinding' | 'rewound' | 'clerk'; at: Spot } // its tape is over, is still running, or is on its way back to the start. And whoever is behind the counter
  | { t: 'wound' | 'ringing' | 'stopped' | 'spilled' | 'slurped'; at: Spot } // Wren's gadgets: a clock is put down, starts to ring and is done, marbles on the floor, and soup
  | { t: 'rocket' | 'letgo' | 'bumped' | 'spent'; at: Spot } // where a bottle rocket lands, and the toy car: off it goes, something stops it, and it's done
  | { t: 'clipped' | 'unclipped'; id: number; at: Spot } // the bear bell, on a zombie, and off again
  | { t: 'spread'; at: Spot } | { t: 'leashed'; at: Spot; id?: number } // the foil blanket, and back on its leash. `id`: who sleeps on without it
  | { t: 'tempted' | 'napped' | 'trampled'; id: number; at: Spot } // a zombie sets off for it, lies down on it, or runs right over it, after you
  | { t: 'flashed'; id: number; at: Spot; lost?: boolean } // with the sample tile. `lost`: it was after you
  | { t: 'strung' | 'frayed' | 'slung' | 'lit' | 'tied'; at: Spot } // the cans are down, and their string is used up. The bottle on a string, and where it lands. A fire can, and a bite the drawstring took
  | { t: 'gathers'; at: Spot; ids: number[] } // who sets off to lie by a fire can
  | { t: 'tapped' | 'foaming' | 'drained' | 'squirted' | 'sunk'; at: Spot } // a tap is opened, is still at it, or has nothing left. Foam out of a bottle, and foam that's gone
  | { t: 'tilted' | 'boxon' | 'boxoff'; at: Spot; id: number; moved: number[] } // a rack at the solar farm, or its power box, and who has to move for it
  | { t: 'allcold' | 'cold'; at: Spot } // no box is on any more. And a box you walk into
  | { t: 'guarded' | 'overslept' | 'reachedpast' | 'dazzled'; at: Spot } | { t: 'counted'; at: Spot; n: number } | { t: 'offtowork'; id: number; at: Spot } // somebody is in front of the cupboard, or has what he was waiting for, or sees only foam. And he's off
  | { t: 'song' | 'nocoin' | 'stamped'; at: Spot } // the jukebox gets a scrap, or you have none. And a step that something was in the way of
  | { t: 'slipped'; id: number; at: Spot } // a zombie, on the marbles
  | { t: 'drowned'; at: Spot; from: Noise } // a noise nobody heard, for the rain
  | { t: 'noise'; at: Spot; size: number; from: Noise; heard: number[] };
/** A step, a wait, leaving, a food for Moose, sending him into the stock room, giving Wren her parts, a bottle thrown at a tile, food tossed to one, the rod cast at one, a whistle, sending Cumin charging one way, stepping one way and pulling along the shelf behind you, using a gadget, a bottle rocket to a tile, the toy car going one way, the bear bell on whoever is on one side, the bottle on a string thrown at a tile, a rattle of the cans, doing the next step of the dance, or dropping one thing from a slot of the bag. */
export type Act = Dir | '.' | 's' | 'leave' | 'gift' | 'fetch' | 'hand' | 'whistle' | `t${number}` | `f${number}` | `r${number}` | `d${number}` | `c${Dir}` | `p${Dir}` | (typeof USE)[Placed] | `b${number}` | `v${Dir}` | `j${Dir}` | `y${number}` | 'gr' | `l${number}` | 'gb' | 'gp';

// ---- The site ----
// The plans are in src/rules/sites.ts. The road runs along the bottom: you can leave from anywhere on it.
// No tile may be a choke point (fairRaid() checks).
const START: Spot = { x: 4, y: ROWS - 1 };
export const idx = (s: Spot) => s.y * COLS + s.x;
export const spot = (i: number): Spot => ({ x: i % COLS, y: Math.floor(i / COLS) });
const onBoard = (s: Spot) => s.x >= 0 && s.y >= 0 && s.x < COLS && s.y < ROWS;
export const same = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y;
const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
/** How many steps apart, if nothing were in the way. */
export const steps = (a: Spot, b: Spot) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const tileAt = (r: Pick<Raid, 'tiles'>, s: Spot): Tile => (onBoard(s) ? r.tiles[idx(s)] : '#');
export const open = (t: Tile) => t === '.' || t === ',' || t === 'E' || t === 'c' || t === 'H' || t === 'x' || t === '=';
export const shutDoor = (t: Tile) => t === 'D' || t === 'K';
export const hideout = (t: Tile) => t === 'c' || t === 'H';
export const searchable = (t: Tile) => t === 's' || t === 'b' || t === 't' || t === 'M' || t === 'N' || t === 'C' || t === 'F' || t === 'P' || t === 'Z' || t === 'Q' || t === 'O' || t === 'k' || t === 'd' || t === 'q' || t === 'i';
const seeOver = (t: Tile) => open(t) || t === 'o' || t === 'G' || t === 'R' || t === 'V' || t === 'S' || t === '~' || t === 'M' || t === 'A' || t === 'F' || t === 'Y' || t === 'O' || t === 'q';
export const hiding = (r: Raid) => hideout(tileAt(r, r.at));

/** Nothing tall stands between the two. The ends don't count. */
export function clearLine(r: Pick<Raid, 'tiles'>, a: Spot, b: Spot) {
  const n = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  for (let i = 1; i < n; i++) {
    const s = { x: Math.round(a.x + ((b.x - a.x) * i) / n), y: Math.round(a.y + ((b.y - a.y) * i) / n) };
    if (!same(s, a) && !same(s, b) && !seeOver(tileAt(r, s))) return false;
  }
  return true;
}

/** The first step of a shortest way there, walking around things. Null if there's no way, or you're there. */
function toward(r: Pick<Raid, 'tiles'>, from: Spot, to: Spot, solid: (s: Spot) => boolean = () => false): Dir | null {
  if (same(from, to)) return null;
  const seen = new Set([idx(from)]);
  let line: { s: Spot; first: Dir | null }[] = [{ s: from, first: null }];
  while (line.length) {
    const next: typeof line = [];
    for (const { s, first } of line)
      for (const d of DIRS) {
        const n = go(s, d);
        if (same(n, to)) return first ?? d;
        if (!open(tileAt(r, n)) || seen.has(idx(n)) || solid(n)) continue;
        seen.add(idx(n));
        next.push({ s: n, first: first ?? d });
      }
    line = next;
  }
  return null;
}
export const wayTo = toward;

type Where = (...kinds: Tile[]) => number[];
type Dice = ReturnType<typeof dice>;

/** Parts are only in the stock room: one by day, two by night. The bike takes 4 (src/rules/bike.ts). */
function gasFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['scrap', 'scrap', 'scrap', 'food', 'food', 'bottle', 'bottle', 'bandage'];
  const front = d.shuffle(where('s', 't'));
  front.forEach((i) => (finds[i] = d.next() < 0.2 ? [] : [d.pick(common)]));
  finds[front[0]] = ['fuse'];
  finds[front[1]] = ['food']; // enough to pay for the trip, if you get to it
  d.shuffle(where('b')).forEach((i, k) => (finds[i] = [k < (night ? 2 : 1) ? 'parts' : d.pick(['food', 'scrap', 'scrap'] as const)]));
  if (night) {
    for (const i of where('b')) finds[i].push('scrap');
    for (const i of front.slice(1)) if (!finds[i].length && d.next() < 0.5) finds[i] = [d.pick(['scrap', 'food'] as const)];
  }
  return finds;
}

/** Food, mostly. Bike parts are only in the stock room. */
function groceryFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'food', 'food', 'scrap', 'scrap', 'bottle', 'bandage'];
  const front = d.shuffle(where('s'));
  front.forEach((i, k) => (finds[i] = k < 2 ? ['food'] : d.next() < 0.4 ? [] : [d.pick(common)]));
  d.shuffle(where('b')).forEach((i, k) => {
    finds[i] = k < 1 ? ['parts'] : k < 2 ? ['food', 'food'] : [d.pick(['food', 'food', 'scrap', 'bandage'] as const)];
    if (night && k === 1) finds[i].unshift('parts');
  });
  return finds;
}

/** The best of it is in the sealed crates. What's lying about pays for the trip. */
function canneryFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'food', 'scrap', 'scrap', 'bottle', 'bandage'];
  d.shuffle(where('s', 't')).forEach((i, k) => (finds[i] = k < 1 ? ['food'] : k < 2 ? ['scrap'] : d.next() < 0.3 ? [] : [d.pick(common)]));
  d.shuffle(where('B')).forEach((i, k) => (finds[i] = [k < (night ? 2 : 1) ? 'parts' : d.pick(['parts', 'food', 'food', 'food', 'scrap', 'scrap'] as const)]));
  return finds;
}
/** Scrap about the place, and parts in the office. The key to it is on a shelf indoors. */
function sawmillFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['scrap', 'scrap', 'food', 'bottle', 'bandage'];
  d.shuffle(where('s')).forEach((i, k) => (finds[i] = k < 1 ? ['key'] : k < 2 ? ['scrap'] : [d.pick(common)]));
  where('t').forEach((i) => (finds[i] = [d.pick(['food', 'scrap'] as const)]));
  d.shuffle(where('b')).forEach((i, k) => (finds[i] = k < (night ? 2 : 1) ? ['parts'] : [d.pick(['food', 'scrap'] as const)]));
  return finds;
}
/** Food and scrap, and no parts: in Astoria those are in the film museum. There's always some food near the road, to toss. */
function docksFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'scrap', 'scrap', 'bottle', 'bandage'];
  const all = d.shuffle(where('M', 'N', 's'));
  const first = all.find((i) => spot(i).y >= 7)!;
  [first, ...all.filter((i) => i !== first)].forEach((i, k) => (finds[i] = k < 3 ? ['food'] : k < 5 ? ['scrap'] : d.next() < 0.2 ? [] : [d.pick(common)]));
  // The boats farthest out have more in them
  for (const i of where('M').slice(0, night ? 3 : 2)) finds[i].push(d.pick(['food', 'scrap'] as const));
  for (const i of where('A')) finds[i] = [d.pick(['food', 'scrap'] as const)];
  return finds;
}
/** The key is always at the front desk, and the parts are in the cells. A little of everything in the glass cases. */
function museumFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'scrap', 'scrap', 'bottle', 'bandage'];
  where('F').forEach((i) => (finds[i] = ['key']));
  d.shuffle(where('C')).forEach((i, k) => (finds[i] = k < 1 ? ['food'] : k < 2 ? ['scrap'] : d.next() < 0.2 ? [] : [d.pick(common)]));
  d.shuffle(where('b')).forEach((i, k) => (finds[i] = [k < (night ? 3 : 2) ? 'parts' : d.pick(['food', 'scrap'] as const)]));
  return finds;
}
/** A bit of everything on the shelves you can reach, and a part in one of the crates behind a shelf on wheels. What's up high is added by highShelves(). */
function bookstoreFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'scrap', 'scrap', 'bottle', 'bandage'];
  d.shuffle(where('s')).forEach((i, k) => (finds[i] = k < (night ? 2 : 1) ? ['food'] : k < (night ? 4 : 2) ? ['scrap'] : d.next() < 0.2 ? [] : [d.pick(common)]));
  const more = d.pick(['food', 'scrap'] as const);
  d.shuffle(where('b')).forEach((i, k) => (finds[i] = k < 1 ? ['parts'] : [more, more]));
  return finds;
}
/** Food and scrap on the racks, some scrap on the bench. What's in the lockers is added once those are there. */
function workshopFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'scrap', 'scrap', 'bottle', 'bandage'];
  d.shuffle(where('s')).forEach((i, k) => (finds[i] = k < (night ? 2 : 1) ? ['food'] : k < (night ? 3 : 2) ? ['scrap'] : d.next() < 0.2 ? [] : [d.pick(common)]));
  where('Z').forEach((i) => (finds[i] = ['scrap', 'scrap']));
  return finds;
}
/** A part in one of the returns bins by day, and in both by night. The racks have mostly tapes, so there's little else, and less food than scrap. */
function videoFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'scrap', 'scrap', 'bottle', 'bandage'];
  d.shuffle(where('s')).forEach((i, k) => (finds[i] = k < 1 ? ['food'] : k < (night ? 4 : 3) ? ['scrap'] : d.next() < 0.3 ? [] : [d.pick(common)]));
  d.shuffle(where('Q')).forEach((i, k) => (finds[i] = k < (night ? 2 : 1) ? ['parts'] : ['scrap', d.pick(['food', 'scrap'] as const)]));
  return finds;
}
/** Sacks of grain, so more food than anywhere else in Bend. A part on the shelf in the back room, and by night one more somewhere. */
function breweryFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['scrap', 'scrap', 'bottle', 'bottle', 'bandage'];
  const [back, ...shelves] = where('s'); // the back room is always the farthest from the road
  finds[back] = ['parts'];
  d.shuffle(shelves).forEach((i, k) => (finds[i] = k < 1 ? [night ? 'parts' : 'scrap'] : [d.pick(common)]));
  d.shuffle(where('O')).forEach((i, k) => (finds[i] = k < 1 ? ['food', 'food'] : ['food']));
  where('k').forEach((i) => (finds[i] = ['scrap']));
  return finds;
}
/** Scrap, more than anywhere else, and little to eat. A part in one of the racks' crates, and by night in two. There's some in the shed too. */
function farmFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['scrap', 'scrap', 'food', 'bottle', 'bandage'];
  const [inRacks, loose] = [where('s').filter((i) => spot(i).y < 10), where('s').filter((i) => spot(i).y >= 10)];
  d.shuffle(inRacks).forEach((i, k) => (finds[i] = k < (night ? 2 : 1) ? ['parts', 'scrap'] : k < 2 || night ? ['scrap', 'scrap'] : ['scrap']));
  d.shuffle(loose).forEach((i, k) => (finds[i] = [k < 1 ? 'food' : d.pick(common)]));
  where('d').forEach((i) => (finds[i] = ['scrap']));
  return finds;
}
/** Scrap for the jukebox on this side of the floor, and the better half on the other: a part by day and two by night. The coat check is bare, unless the SUV's key is still there. */
function danceFinds(d: Dice, night: boolean, where: Where) {
  const finds: Raid['finds'] = {};
  const common: Find[] = ['food', 'scrap', 'scrap', 'bottle', 'bandage'];
  const [far, near] = [where('s').filter((i) => spot(i).y < 3), where('s').filter((i) => spot(i).y >= 3)];
  d.shuffle(near).forEach((i, k) => (finds[i] = k < 1 ? ['scrap', 'food'] : [d.pick(common)]));
  d.shuffle(far).forEach((i, k) => (finds[i] = k < (night ? 2 : 1) ? ['parts', k ? 'food' : 'scrap'] : ['food', 'scrap']));
  where('q').forEach((i) => (finds[i] = []));
  return finds;
}
const FINDS: Record<Site, typeof gasFinds> = { gas: gasFinds, grocery: groceryFinds, cannery: canneryFinds, sawmill: sawmillFinds, docks: docksFinds, museum: museumFinds, bookstore: bookstoreFinds, workshop: workshopFinds, video: videoFinds, brewery: breweryFinds, farm: farmFinds, dance: danceFinds };

function build(setup: Setup, n: number): Raid {
  const name = setup.site ?? 'gas';
  const site = SITES[name];
  const d = dice(setup.seed, `${name}${n}`);
  // The grocery's plan stays the same however many tries a fair one takes, or the roomiest would come up most
  const plan = (name === 'gas' ? d : dice(setup.seed, `${name} plan`)).pick(site.plans);
  const flip = d.next() < 0.5;
  const tiles = [...(flip ? plan.rows.map((r) => [...r].reverse().join('')) : plan.rows).join('')] as Tile[];
  const start = START;
  const where: Where = (...kinds) => tiles.flatMap((t, i) => (kinds.includes(t) ? [i] : []));
  if (name === 'gas')
    for (let i = 0; i < 3; i++) {
      const s = { x: d.below(COLS), y: 7 + d.below(4) };
      if (tileAt({ tiles }, s) === ',' && steps(s, start) > 2) tiles[idx(s)] = 'o';
    }
  // More logs, anywhere in the yard but by the way in
  if (name === 'sawmill')
    for (let i = 0; i < 3; i++) {
      const s = { x: d.below(COLS), y: 8 + d.below(3) };
      if (tileAt({ tiles }, s) === ',' && steps(s, start) > 2) tiles[idx(s)] = 'W';
    }
  if (name === 'video') moreRacks(tiles, (n) => d.below(n));
  if (name === 'brewery') moreRacks(tiles, (n) => d.below(n), 6); // below the back room, whose shelf has to stay the first
  const racks = { tiles, racks: [] } as unknown as Raid;
  if (name === 'farm') addRacks(racks, d);
  const finds = FINDS[name](d, setup.night, where);
  // One vending machine, in a wall you can walk up to from below. In place of a wall, it changes nothing about who sees or gets where
  const den = flip ? { x: COLS - 1 - plan.den.x, y: plan.den.y } : plan.den;
  const luck = dice(setup.seed, `glass${n}`);
  const near = flood(tiles, [idx(start)], () => false);
  const glass = luck.pick(where('#').filter((i) => spot(i).y < 8 && near.has(i + COLS) && !['c', 'H'].includes(tiles[i + COLS]) && i !== idx(den) - COLS));
  const prize = luck.pick(['food', 'scrap'] as const);
  tiles[glass] = 'J';
  finds[glass] = [prize, prize];
  // On top in one of the office's crates
  if (setup.crank && name === 'sawmill') finds[dice(setup.seed, 'crank').pick(where('b'))].unshift('crank');
  // And the kettle, on its stand
  if (setup.kettle && name === 'brewery') finds[where('k')[0]].unshift('kettle');
  // And the SUV's, in the coat check, with two parts
  if (setup.carkey && name === 'dance') finds[where('q')[0]].unshift('carkey', 'parts', 'parts');
  // And the solar panel, in the farm's shed
  if (setup.panel && name === 'farm') finds[where('d')[0]].unshift('panel');
  // And some string, on top on one of the shelves, or two. By name, so that it changes nothing else
  if (setup.string) for (const i of dice(setup.seed, 'string').shuffle(where('s')).slice(0, setup.string)) finds[i].unshift('string');
  addFavor({ favor: setup.favor, seed: setup.seed, tiles, finds }, COLS);
  const { kit } = setup;
  const hearts = HEARTS + (kit?.hearts ?? 0) + (kit?.coat ?? 0);
  const r: Raid = { ...setup, tiles, finds, bare: [], zombies: [], nextId: 1, at: start, hp: hearts - (setup.hungry ? 1 : 0), hearts, bag: [], room: BAG + (kit?.room ?? 0), bottles: FREE_BOTTLES + (kit?.bottles ?? 0), heads: kit?.heads ?? 0, casts: kit?.rod ?? 0, bat: kit?.poles ? 0 : BAT_HITS + (kit?.hits ?? 0), fuse: false, key: false, power: false, rest: 0, rested: [], turn: 0, over: null, loose: [], saw: 0, loads: SAW_LOADS, drops: [], gotCrank: false, gotKettle: false, gotPanel: false, gotCarKey: false, gotString: 0, gotFavor: false, cat: null, lions: [], figures: [], pal: null, dog: null, hound: null, rollers: [], traps: [], held: 0, tvs: [], gadgets: { ...noGadgets(), ...Object.fromEntries(GADGETS.map((g) => [g, kit?.[g] ?? 0])) }, clocks: [], toys: [], marbles: [], cans: null, fires: [], foil: null, spreads: kit?.foil ?? 0, yoyo: 0, tied: !!kit?.tied, foams: [], opened: [], racks: racks.racks, dance: null, maker: null, cupboard: null, coming: null };
  // Who's there. The stock room is only guarded once you know your way around
  const inStock = new Set(where('.').filter((i) => !toward(r, spot(i), start)));
  // Once everyone else is in place
  const withMoose = () => (hardHat(r), r.site !== 'bookstore' && r.site !== 'workshop' && r.site !== 'video' && r.site !== 'brewery' && r.site !== 'farm' && r.site !== 'dance' && addMoose(r, den, inStock), addPal(r), addHound(r), r); // by Portland he's yours
  const add = (from: number[], more: Partial<Zombie> = {}) => {
    const s = spot(d.pick(from));
    r.zombies.push({ id: r.nextId++, at: s, face: d.pick(DIRS), hp: 2, mood: 'calm', pace: d.next() < 0.6, goal: null, timer: 0, stun: 0, lured: false, braced: 0, knows: false, ...more });
  };
  const store = where('.').filter((i) => !inStock.has(i));
  if (name === 'gas') {
    const lot = where(',').filter((i) => steps(spot(i), start) > 4);
    add(store);
    add(lot);
    if (setup.tier > 0) add(store);
    if (setup.tier > 1) add([...inStock]);
    if (setup.night) add(setup.tier ? lot : store);
    return withMoose();
  }
  if (name === 'cannery') {
    // Awake and wandering, for the most part, since it's they who hear you
    const back = store.filter((i) => spot(i).y < 7); // not right in the doorway
    add(back);
    add(back);
    if (setup.night) add(where(',').filter((i) => steps(spot(i), start) > 4));
    if (setup.tier > 0) add(back);
    if (setup.tier > 1) add(back, { mood: 'asleep' });
    return withMoose();
  }
  if (name === 'sawmill') {
    // A crowd, all indoors: that's what the saw is for
    const back = store.filter((i) => spot(i).y < 7);
    for (let i = 0; i < 3 + (setup.night ? 1 : 0) + Math.min(1, setup.tier); i++) add(back);
    if (setup.tier > 1) add([...inStock]);
    return withMoose();
  }
  if (name === 'docks') {
    // The sea lions first, then zombies wherever they don't set one off at once
    addLions(r, 3 + Math.min(1, setup.tier), n);
    const planks = where(',', '.').filter((i) => spot(i).y < 9 && steps(spot(i), start) > 4 && r.lions.every((l) => steps(l.at, spot(i)) > 2));
    for (let i = 0; i < 2 + (setup.night ? 1 : 0) + (setup.tier > 1 ? 1 : 0); i++) add(planks);
    withMoose();
    const turned = (s: Spot) => (flip ? { x: COLS - 1 - s.x, y: s.y } : s);
    addCumin(r, turned(plan.post!), turned(plan.nook!));
    return r;
  }
  if (name === 'museum') {
    // The figures first, then whoever walks about among them, well away from the way in
    addFigures(r, 8, 2 + (setup.night ? 1 : 0) + Math.min(1, setup.tier), n);
    const halls = store.filter((i) => spot(i).y < 8 && !figureAt(r, spot(i)));
    for (let i = 0; i < (setup.night || setup.tier > 1 ? 2 : 1); i++) add(halls); // with a third at night, clumsy bots only got home 63% of the time
    return withMoose();
  }
  if (name === 'bookstore') {
    highShelves(r, n);
    addRollers(r, n);
    const aisles = store.filter((i) => spot(i).y < 8 && r.tiles[i] === '.');
    for (let i = 0; i < 2 + (setup.night ? 1 : 0) + (setup.tier > 1 ? 1 : 0); i++) add(aisles);
    return withMoose();
  }
  if (name === 'workshop') {
    addRollers(r, n);
    addTraps(r, n);
    // Parts by day in all the lockers but one, and by night in every one
    const prizes: Loot[][] = [['parts'], ['parts'], setup.night ? ['parts'] : d.pick([['food', 'food'], ['scrap', 'scrap']] as Loot[][])];
    d.shuffle(where('P')).forEach((i, k) => (finds[i] = prizes[k]));
    const live = armed(r);
    const room = where('.').filter((i) => spot(i).y < 8 && !live.has(i));
    for (let i = 0; i < 3 + (setup.night ? 1 : 0) + (setup.tier > 1 ? 1 : 0); i++) add(room);
    return withMoose();
  }
  if (name === 'video') {
    r.tvs = plan.tvs!.map(({ x, y, face }, id) => ({ id, at: { x: flip ? COLS - 1 - x : x, y }, face: flip && STEP[face].x ? BACK[face] : face, left: 0, ended: false, wound: 0 }));
    // One stands by each returns bin, where the parts are: that's what the screens are for. The rest browse
    const back = store.filter((i) => spot(i).y < 8);
    const near = where('Q').map((q) => back.filter((i) => steps(spot(i), spot(q)) <= 2 && clearLine(r, spot(i), spot(q))));
    for (const by of near) add(by, { pace: false });
    for (let i = 0; i < 1 + (setup.night ? 1 : 0) + Math.min(1, setup.tier); i++) add(back);
    if (setup.tier > 1) add(back, setup.night ? { mood: 'asleep' } : {}); // with a third awake at night, clumsy bots got home 83% of the time
    return withMoose();
  }
  if (name === 'brewery') {
    // One in the back room, with the kettle, and the rest among the tanks
    const stand = spot(where('k')[0]);
    const back = store.filter((i) => spot(i).y < 8);
    add(back.filter((i) => steps(spot(i), stand) <= 3 && spot(i).y <= 4 && clearLine(r, spot(i), stand)));
    for (let i = 0; i < 2 + (setup.night ? 1 : 0) + Math.min(1, setup.tier); i++) add(back);
    if (setup.tier > 1) add(back, setup.night ? { mood: 'asleep' } : {});
    return withMoose();
  }
  if (name === 'farm') {
    // Most of them doze, with a crowd at the shed. The rest walk about between the racks
    addDozers(r, d, 2 + Math.min(1, setup.tier), 2 + (setup.night ? 0 : setup.tier), (i, more) => add([i], more));
    const yard = where(',').filter((i) => spot(i).y < 8 && !r.zombies.some((z) => idx(z.at) === i));
    add(yard);
    if (setup.night && setup.tier > 1) add(yard); // with two from the start, clumsy bots got home 72% of the time on the hardest
    return withMoose();
  }
  if (name === 'dance') {
    // Most of them dance. The rest keep an eye on things: one behind the floor, by the coats, and more about the place when it's harder
    startDance(r, d);
    addDancers(r, d, Math.round(where('=').length * (setup.night ? 0.2 : 0.17)) + Math.min(1, setup.tier) + (setup.night && setup.tier > 1 ? 1 : 0), (i, more) => add([i], more));
    add(store.filter((i) => spot(i).y < 3));
    if (setup.night || setup.tier > 1) add(store.filter((i) => spot(i).y < 9 && !r.zombies.some((z) => idx(z.at) === i)));
    return withMoose();
  }
  const rounds = plan.rounds!.map((s) => (flip ? { x: COLS - 1 - s.x, y: s.y } : s));
  const beat = d.below(rounds.length);
  add([idx(rounds[beat])], { rounds, beat });
  // Mostly asleep by day. By night, one more is up. Harder means more sleepers
  const asleep = setup.night ? 2 + Math.min(1, setup.tier) : 3 + setup.tier;
  if (setup.night) add(store.filter((i) => spot(i).y < 8));
  // Sleepers, then cans, wherever they leave a quiet way to everything
  const sleep = (from: number[]) => {
    for (const i of d.shuffle(from)) {
      if (r.zombies.some((z) => idx(z.at) === i)) continue;
      add([i], { mood: 'asleep' });
      if (quietWay(r)) return;
      r.zombies.pop();
    }
  };
  for (let i = 0; i < asleep; i++) sleep(store.filter((i) => spot(i).y < 10));
  if (setup.tier > 1) sleep([...inStock]);
  let cans = 6;
  for (const i of d.shuffle(store.filter((i) => spot(i).y < 10 && !r.zombies.some((z) => idx(z.at) === i)))) {
    tiles[i] = 'x';
    if (!quietWay(r)) tiles[i] = '.';
    else if (!--cans) break;
  }
  return withMoose();
}

/** Three high shelves along the walls, each with a pair of something, or a part. As with the vending machine, that changes no layout. */
function highShelves(r: Raid, n: number) {
  const d = dice(r.seed, `high${n}`);
  const near = flood(r.tiles, [idx(r.at)], () => false);
  const all = d.shuffle(r.tiles.flatMap((t, i) => (t === '#' && spot(i).y < 8 && near.has(i + COLS) ? [i] : [])));
  const what: Loot[][] = [['food', 'food'], ['scrap', 'scrap'], r.night ? ['parts'] : d.pick([['food', 'food'], ['scrap', 'scrap']] as Loot[][])];
  for (const i of all) {
    if (!what.length) return;
    if (r.tiles[i - 1] === 'T' || r.tiles[i + 1] === 'T') continue;
    r.tiles[i] = 'T';
    r.finds[i] = what.pop()!;
  }
}
/** The shelves on wheels: those in the plan, and two more wherever they leave a way round. */
function addRollers(r: Raid, n: number) {
  const d = dice(r.seed, `rollers${n}`);
  let more = 2;
  for (const i of d.shuffle(r.tiles.flatMap((t, i) => (t === '.' && spot(i).y < 9 ? [i] : [])))) {
    if (!more) break;
    // Not beside another, where they'd only be in each other's way, nor right below the vending machine or a high shelf
    if (DIRS.some((w) => tileAt(r, go(spot(i), w)) === 'U') || ['J', 'T'].includes(tileAt(r, go(spot(i), 'N')))) continue;
    r.tiles[i] = 'U';
    if (chokes(r.tiles).length || !canReach({ tiles: r.tiles.map((t) => (t === 'b' ? '#' : t)), at: r.at })) r.tiles[i] = '.';
    else more--;
  }
  r.rollers = r.tiles.flatMap((t, i) => (t === 'U' ? [{ id: i, at: spot(i), on: '.' as const }] : []));
}
/** The crates are out of reach until you move the shelf in front, and moving a single one will do. With them all rolled away, there's still nowhere to be cut off. */
function shelvesFair(r: Raid) {
  const beside = (i: number) => (at: Spot) => steps(at, spot(i)) === 1;
  return !chokes(r.tiles.map((t) => (t === 'U' ? '.' : t))).length && r.tiles.every((t, i) => t !== 'b' || !!wayRolling(r, beside(i)));
}

/** From the second town on, one of those walking about wears one. */
function hardHat(r: Raid) {
  const up = r.zombies.filter((z) => z.mood !== 'asleep');
  if (SITES[r.site ?? 'gas'].tough && up.length) dice(r.seed, 'hat').pick(up).hat = true;
}

/** Everywhere you can walk to from these tiles, without crossing any that are `shut`. */
export function flood(tiles: Tile[], from: number[], shut: (i: number) => boolean) {
  const seen = new Set<number>();
  const todo = from.filter((i) => !shut(i));
  for (let i = todo.pop(); i !== undefined; i = todo.pop()) {
    if (seen.has(i)) continue;
    seen.add(i);
    for (const d of DIRS) {
      const n = go(spot(i), d);
      if (onBoard(n) && !shut(idx(n)) && open(tiles[idx(n)])) todo.push(idx(n));
    }
  }
  return seen;
}

/** Tiles where one zombie could cut you off from somewhere: without it, more than a tile or two can't be reached from the road. */
export function chokes(tiles: Tile[]): number[] {
  // Asked many times over while a site is laid out, so it works on bare numbers
  const walk = tiles.map(open);
  const all = tiles.flatMap((_, i) => (walk[i] ? [i] : []));
  const seen = new Int16Array(tiles.length).fill(-2);
  const todo = new Int16Array(tiles.length);
  const from = (gone: number) => {
    let n = 0;
    const add = (i: number) => {
      if (!walk[i] || i === gone || seen[i] === gone) return;
      seen[i] = gone;
      todo[n++] = i;
    };
    for (const i of all) if (tiles[i] === 'E') add(i);
    for (let k = 0; k < n; k++) {
      const i = todo[k];
      const x = i % COLS;
      if (x) add(i - 1);
      if (x < COLS - 1) add(i + 1);
      add(i - COLS);
      add(i + COLS);
    }
    return n;
  };
  // Where the open tiles next to one still join up around it, nobody standing there can cut anything off: most needn't be tried
  const ring = [-COLS, -COLS + 1, 1, COLS + 1, COLS, COLS - 1, -1, -COLS - 1];
  const joined = (i: number) => {
    const x = i % COLS;
    const on = ring.map((d, k) => !(x === 0 && k > 4) && !(x === COLS - 1 && k > 0 && k < 4) && !!walk[i + d]);
    let gaps = 0;
    for (let k = 0; k < 8; k += 2) if (on[k] && !(on[k + 1] && on[(k + 2) % 8])) gaps++;
    return gaps <= 1;
  };
  const whole = from(-1);
  return all.filter((i) => !(tiles[i] !== 'E' && joined(i)) && whole - 1 - from(i) > 1);
}

/** Whether you can get beside everything there is to search. */
export function canReach({ tiles, at }: Pick<Raid, 'tiles' | 'at'>) {
  const walk = flood(tiles, [idx(at)], () => false);
  return tiles.every((t, i) => (!searchable(t) && t !== 'A' && t !== 'J') || DIRS.some((d) => onBoard(go(spot(i), d)) && walk.has(idx(go(spot(i), d)))));
}

/** Whether there's a way to everything that wakes nobody: around the cans, and around whoever is asleep. */
function quietWay(r: Raid) {
  const opened = r.tiles.map((t) => (shutDoor(t) ? '.' : t));
  const asleep = new Set(r.zombies.flatMap((z) => (z.mood === 'asleep' ? [idx(z.at)] : [])));
  const near = (tiles: Tile[], ...kinds: Tile[]) => {
    const walk = flood(tiles, [idx(r.at)], (i) => tiles[i] === 'x' || asleep.has(i));
    return tiles.every((t, i) => !kinds.includes(t) || DIRS.some((d) => onBoard(go(spot(i), d)) && walk.has(idx(go(spot(i), d)))));
  };
  return near(r.tiles, 's', 't', 'K', 'J') && near(opened, 'b');
}

export function fairRaid(r: Raid) {
  const beside = (i: number, rr: Pick<Raid, 'tiles'>) => DIRS.some((d) => { const s = go(spot(i), d); return onBoard(s) && open(tileAt(rr, s)) && (same(s, r.at) || toward(rr, r.at, s) !== null); });
  const powered = { tiles: r.tiles.map((t) => (shutDoor(t) || t === 'U' ? '.' : t)) };
  if (new Set(r.zombies.map((z) => idx(z.at))).size < r.zombies.length) return false;
  if (r.zombies.some((z) => sees(r, z, r.at))) return false;
  if (r.site === 'grocery' && !quietWay(r)) return false;
  if (r.site === 'docks' && (r.lions.length < 3 || !lionsFair(r))) return false;
  if (r.site === 'museum' && (r.figures.length < 6 || !roomy(r) || !figuresFair(r))) return false;
  if (r.site === 'bookstore' && !shelvesFair(r)) return false;
  if (r.site === 'workshop' && !trapsFair(r)) return false;
  if (r.site === 'video' && !tvsFair(r, flood(r.tiles, [idx(r.at)], () => false))) return false;
  if (r.site === 'brewery' && !tapsFair(r, flood(r.tiles, [idx(r.at)], () => false))) return false;
  if (r.site === 'farm' && !farmFair(r)) return false;
  if (r.site === 'dance' && !hallFair(r)) return false;
  if (chokes(powered.tiles).length || chokes(r.tiles).length) return false; // last, being the slowest
  return r.tiles.every((t, i) => (!searchable(t) && t !== 'G' && t !== 'B' && t !== 'L' && !shutDoor(t)) || beside(i, t === 'b' ? powered : r)) && r.tiles.every((t, i) => t !== 'b' || !beside(i, r));
}

export function newRaid(setup: Setup): Raid {
  for (let n = 0; ; n++) {
    const r = build(setup, n);
    if (!fairRaid(r) || !addWren(r)) continue;
    addLesson(r);
    return r;
  }
}

// ---- The rain ----
/** Whether what you do next is lost in a downpour, and how many turns until that changes. Null where it doesn't rain. */
export function rain(r: Raid) {
  if (!SITES[r.site ?? 'gas'].rain) return null;
  const n = r.turn % (DRIZZLE + POUR);
  return { pours: n >= DRIZZLE, left: (n >= DRIZZLE ? DRIZZLE + POUR : DRIZZLE) - n };
}
export const pouring = (r: Raid) => !!rain(r)?.pours;

// ---- Seeing ----
const sight = (r: Setup) => (r.night ? 2 : 4);

/** Whether a zombie that isn't after you would see something here: a cone ahead of it. */
export function sees(r: Raid, z: Zombie, s: Spot) {
  if (z.stun || z.blind || z.mood === 'asleep') return false;
  if (veiled(r, z.at, s)) return false;
  if (watching(z)) return inTheWay(r, z, s);
  if (dozing(z)) return steps(z.at, s) === 1;
  if (dancing(r, z)) return false; // it only minds who's out of step: danceTurn()
  if (r.dance && z.dances && z.mood === 'calm') return steps(z.at, s) === 1; // on its way back to the line, it has no eyes for anything else
  const [dx, dy] = [s.x - z.at.x, s.y - z.at.y];
  const f = STEP[z.face];
  const ahead = dx * f.x + dy * f.y;
  const side = Math.abs(dx * f.y) + Math.abs(dy * f.x);
  return ahead >= 1 && ahead <= (z.lured ? 1 : sight(r)) && side <= Math.floor(ahead / 2) && clearLine(r, z.at, s);
}
/** Every tile where you'd be spotted right now. */
export function watched(r: Raid, z: Zombie): number[] {
  if (z.mood === 'chase') return [];
  if (dancing(r, z)) return minds(r, z);
  return r.tiles.flatMap((t, i) => (seeOver(t) && !hideout(t) && sees(r, z, spot(i)) ? [i] : []));
}
/** Whether you can see what's here. By day, everything. By night, what your flashlight reaches, the store once the power is on, and what a TV shines on. */
export function lit(r: Raid, s: Spot) {
  if (!r.night) return true;
  if (r.power && s.y < SITES[r.site ?? 'gas'].inside) return true;
  if (r.tvs.length && glows(r, s)) return true;
  if (r.racks.length && lamps(r, s)) return true;
  if (r.fires.length && firelit(r, s)) return true;
  if (r.dance && onFloor(r, s)) return true; // under strings of lights
  return Math.hypot(s.x - r.at.x, s.y - r.at.y) <= (r.kit?.dark ? 1.5 : 3.7 + (r.kit?.light ?? 0)) && clearLine(r, r.at, s);
}
export const canThrow = (r: Raid, s: Spot) => r.bottles > 0 && throwable(r, s);
/** Whether a bottle would get there, if you had one. */
export const throwable = (r: Raid, s: Spot) =>
  !r.over && onBoard(s) && seeOver(tileAt(r, s)) && !['~', 'M', 'A', 'Y'].includes(tileAt(r, s)) && !same(s, r.at) && Math.hypot(s.x - r.at.x, s.y - r.at.y) <= THROW_RANGE && clearLine(r, r.at, s);

/** Whether one that's after you can see you: it looks all around, and farther. */
const seesYou = (r: Raid, z: Zombie) =>
  z.blind ? false : hiding(r) ? z.knows : steps(z.at, r.at) === 1 || (!r.dance?.inStep && !veiled(r, z.at, r.at) && Math.hypot(z.at.x - r.at.x, z.at.y - r.at.y) <= sight(r) + 1 && clearLine(r, z.at, r.at));

// ---- A turn ----
/** Which way a zombie turns for a noise this loud, or 'here' if it's on the spot. Null if it takes no notice. `lures`: one that's after you still falls for it, unless it's right on you. */
export function heading(r: Raid, z: Zombie, at: Spot, size: number, lures: boolean): Dir | 'here' | null {
  if (watching(z)) return null; // not now
  if (steps(z.at, at) > (z.mood === 'asleep' ? Math.min(size, HEAR_ASLEEP) : dancing(r, z) ? Math.min(size, HEAR_DANCING) : size)) return null;
  if (z.mood === 'chase' && (!lures || steps(z.at, r.at) === 1)) return null;
  return same(z.at, at) ? 'here' : toward(r, z.at, at); // or it's shut in
}
const LURES: Noise[] = ['bottle', 'saw', 'alarm', 'bang', 'toy', 'jingle', 'rattle', 'clonk'];
/** `not`: whoever makes it, and takes no notice. */
export const noise = (r: Raid, at: Spot, size: number, from: Noise, ev: Event[], not?: Zombie) => {
  if (pouring(r)) return void ev.push({ t: 'drowned', at, from });
  const heard: number[] = [];
  turnHeads(r, at, from === 'whistle' ? WHISTLE_TESTS : size, ev);
  const lured = LURES.includes(from);
  for (const z of r.zombies) {
    const way = z === not || (from === 'fight' && dancing(r, z)) ? null : heading(r, z, at, size, lured);
    if (!way) continue;
    const asleep = z.mood === 'asleep';
    if (way !== 'here') z.face = way;
    Object.assign(z, { mood: 'curious', goal: at, timer: from === 'bottle' || from === 'clonk' || from === 'bell' || from === 'bang' ? 7 : 3, lured, knows: false });
    if (asleep) {
      z.stun = Math.max(z.stun, 2); // you get a move before it has come round. It won't nod off again
      ev.push({ t: 'woke', id: z.id, at: z.at });
    }
    heard.push(z.id);
  }
  ev.push({ t: 'noise', at, size, from, heard });
};
const at = (r: Raid, s: Spot) => r.zombies.find((z) => same(z.at, s));

export function alert(r: Raid, z: Zombie, ev: Event[]) {
  const tv = watching(z);
  Object.assign(z, { mood: 'chase', goal: r.at, timer: 3, knows: false, lured: false });
  ev.push({ t: 'spotted', id: z.id, at: z.at, ...(tv ? { tv } : {}) });
}
function look(r: Raid, ev: Event[]) {
  if (hiding(r) || r.dance?.inStep) return;
  lunges(r, ev);
  for (const z of r.zombies) if (z.mood !== 'chase' && sees(r, z, r.at)) alert(r, z, ev);
}

/** Knocks one down for this many turns after this one. Once up, it looks around: it has no idea what happened. */
export function flatten(z: Zombie, turns: number) {
  Object.assign(z, { mood: 'search', goal: null, timer: 4, stun: turns + 1, lured: false, knows: false, flat: true });
  delete z.lunging;
}
function bash(r: Raid, z: Zombie, d: Dir, ev: Event[]) {
  const unaware = z.mood !== 'chase';
  const armed = r.bat > 0;
  if (r.bat > 0) {
    r.bat--;
    const { hat } = z;
    delete z.hat;
    z.hp -= (unaware ? 2 : 1) - (hat ? 1 : 0);
    if (z.hp <= 0) {
      r.zombies = r.zombies.filter((o) => o !== z);
      ev.push({ t: 'killed', id: z.id, at: z.at });
      if (z.rounds) {
        r.key = true;
        ev.push({ t: 'found', what: 'key', at: z.at });
      }
    } else ev.push({ t: hat ? 'hat' : 'bashed', id: z.id, at: z.at });
    if (!r.bat) ev.push({ t: 'batbroke', at: r.at });
  } else ev.push({ t: 'shoved', id: z.id, at: z.at });
  if (z.hp > 0) {
    const free = (s: Spot) => open(tileAt(r, s)) && !at(r, s) && !standing(r, s);
    const falls = !armed && r.turn >= z.braced;
    const poles = !!r.kit?.poles;
    // Two steps with the poles, unless the first has something waiting on the floor
    if (!z.held && (armed || falls))
      for (let n = poles ? POLES.back : 1; n && free(go(z.at, d)); n--) {
        z.at = go(z.at, d);
        if (trapAt(r, z.at) || r.marbles.includes(idx(z.at))) break;
      }
    if (falls) z.braced = r.turn + 8; // it won't fall for that twice
    z.stun = armed ? 3 : z.flat ? z.stun : 0; // a shove only buys distance, unless it's down already
    if (falls && poles && !z.flat) {
      flatten(z, POLES.flat);
      ev.push({ t: 'tipped', id: z.id, at: z.at });
    } else if (unaware && !z.flat) Object.assign(z, { mood: 'chase', goal: r.at, timer: 3, knows: false, lured: false });
  }
  const { echo } = SITES[r.site ?? 'gas'];
  const size = !unaware || z.hp > 0 ? HEAR_FIGHT : echo;
  if (size && !(armed && r.kit?.quiet) && !r.kit?.poles) noise(r, r.at, size, 'fight', ev); // wrapped, it's silent, even on the hit that breaks it
  if (z.hp > 0) treads(r, z, ev); // you can knock one into a trap
}

// ---- The bag ----
const isLoot = (what: Find): what is Loot => what in STACK;
/** What's in each slot. Things join a slot of their kind that has room, so there's never more than one that's partly full. */
export function stacks(bag: Loot[]) {
  const slots: { what: Loot; n: number }[] = [];
  for (const what of bag) {
    const s = slots.find((s) => s.what === what && s.n < STACK[what]);
    if (s) s.n++;
    else slots.push({ what, n: 1 });
  }
  return slots;
}
export const fits = (r: Pick<Raid, 'bag' | 'room'>, what: Loot) => stacks([...r.bag, what]).length <= r.room;
export const fitsAll = (r: Pick<Raid, 'bag' | 'room'>, what: Loot[]) => stacks([...r.bag, ...what]).length <= r.room;
/** Takes one out: the last of its kind, so the other slots stay where they are. */
export function takeOut(r: Raid, what: Loot) {
  const i = r.bag.lastIndexOf(what);
  if (i >= 0) r.bag.splice(i, 1);
}

/** Takes the first thing out of there, and says whether there was one you could take. */
export function search(r: Raid, i: number, ev: Event[]): boolean {
  const s = spot(i);
  const what = r.finds[i]?.[0];
  const bare = () => r.finds[i]?.length || r.bare.includes(i) || r.bare.push(i); // you know there's nothing left
  if (!what) return bare(), ev.push({ t: 'empty', at: s }), false;
  if (what === 'bandage' && r.hp >= r.hearts) return ev.push({ t: 'keep', at: s }), false;
  if (what === 'bottle' && r.bottles >= MAX_BOTTLES + (r.kit?.bottles ?? 0)) return ev.push({ t: 'nothing', at: s }), false;
  if (isLoot(what) && !fits(r, what)) return ev.push({ t: 'full', what, at: s }), false;
  r.finds[i].shift();
  bare();
  if (what === 'bandage') r.hp++;
  else if (what === 'bottle') r.bottles++;
  else if (what === 'fuse') r.fuse = true;
  else if (what === 'key') r.key = true;
  else if (what === 'crank') r.gotCrank = true;
  else if (what === 'kettle') r.gotKettle = true;
  else if (what === 'panel') r.gotPanel = true;
  else if (what === 'carkey') r.gotCarKey = true;
  else if (what === 'string') r.gotString++;
  else if (what === 'favor') r.gotFavor = true;
  else r.bag.push(what);
  ev.push({ t: 'found', what, at: s });
  return true;
}

/** What's behind the broken glass of a vending machine, if it's still there. */
export const behindGlass = (r: Raid, s: Spot) => (tileAt(r, s) === 'J' && r.finds[idx(s)]?.length ? (r.finds[idx(s)] as Loot[]) : null);
/** What's on a high shelf, if it's still there. You can see it from below. */
export const upHigh = (r: Raid, s: Spot) => (tileAt(r, s) === 'T' && r.finds[idx(s)]?.length ? (r.finds[idx(s)] as Loot[]) : null);
/** All of it, for a heart. Never for your last one, nor without room for it. */
function reachIn(r: Raid, s: Spot, ev: Event[]) {
  const all = behindGlass(r, s);
  if (!all) return ev.push({ t: 'empty', at: s }), false;
  const [what, n] = [all[0], all.length];
  if (r.hp <= 1) return ev.push({ t: 'glass', what, n, at: s }), false;
  if (!emptyOut(r, s, all, ev)) return false;
  r.hp--;
  ev.push({ t: 'reached', what, n, at: s });
  return true;
}
/** Everything in the machine goes in your bag, by hand or by the rod. All or nothing: without room for it, it stays. */
export function emptyOut(r: Raid, s: Spot, all: Loot[], ev: Event[]) {
  if (!fitsAll(r, all)) return ev.push({ t: 'full', what: all[0], at: s }), false;
  r.bag.push(...all);
  r.finds[idx(s)] = [];
  r.bare.push(idx(s));
  return true;
}
/** A bite knocks out the last slot of your bag. It lands a few steps off, somewhere you can walk to, where nobody stands. */
function knock(r: Raid, z: Zombie, ev: Event[]) {
  const slot = stacks(r.bag).at(-1);
  if (!slot) return;
  if (r.tied) return (r.tied = false), void ev.push({ t: 'tied', at: r.at });
  const { might, will } = grabs(r);
  // Nor on Moose or Cumin, nor on the road while that's where Cumin has to go: the screen marks it
  const friends = [r.pal, r.dog, r.hound, r.cat].flatMap((f) => (f ? [idx(f.at)] : []));
  const goal = r.dog?.mood === 'torn' && !r.dog.done;
  const free = (i: number) => !friends.includes(i) && !(goal && r.tiles[i] === 'E') && !hideout(r.tiles[i]) && r.tiles[i] !== 'x' && i !== idx(r.at) && !at(r, spot(i)) && !standing(r, spot(i)) && !r.lions.some((l) => same(l.home, spot(i))) && !r.drops.some((d) => d.at === i) && !might.has(i) && !will.has(i) && !trapAt(r, spot(i)) && !r.marbles.includes(i) && !clockAt(r, spot(i)) && !stands(r, spot(i));
  const all = [...flood(r.tiles, [idx(r.at)], () => false)].filter(free).sort((a, b) => a - b);
  const by = (far: number) => all.filter((i) => steps(spot(i), r.at) === far && clearLine(r, r.at, spot(i)));
  const where = [by(2), by(3), by(1), all].find((l) => l.length);
  if (!where) return; // nowhere at all: you hold on to it
  const to = dice(r.seed, `knock${r.turn}-${z.id}`).pick(where);
  for (let i = 0; i < slot.n; i++) takeOut(r, slot.what);
  r.drops.push({ at: to, ...slot });
  ev.push({ t: 'dropped', ...slot, at: spot(to) });
}
/** Whatever lies where you now stand, as much of it as fits. */
export function pickUp(r: Raid, ev: Event[]) {
  const d = r.drops.find((d) => d.at === idx(r.at));
  if (!d) return;
  let n = 0;
  for (; n < d.n && fits(r, d.what); n++) r.bag.push(d.what);
  d.n -= n;
  r.drops = r.drops.filter((o) => o.n);
  ev.push(n ? { t: 'picked', what: d.what, n, at: r.at } : { t: 'full', what: d.what, at: r.at });
}

/** You step onto a tile that's open, and whatever comes of that. */
export function stepOnto(r: Raid, to: Spot, ev: Event[]) {
  const was = r.at;
  const t = tileAt(r, to);
  for (const c of r.zombies) c.knows = false;
  if (hideout(t)) {
    ev.push({ t: 'hid', at: to });
    for (const c of r.zombies) {
      if (c.mood !== 'chase') continue;
      // Only one right on your heels sees you get in. The others lose you, and wander off somewhere else
      if (!c.stun && steps(c.at, to) === 1) c.knows = true;
      else {
        const away = r.tiles.flatMap((o, i) => (open(o) && !hideout(o) && steps(spot(i), to) >= 5 && toward(r, c.at, spot(i)) ? [spot(i)] : []));
        Object.assign(c, { mood: 'curious', goal: away.length ? dice(r.seed, `away${r.turn}-${c.id}`).pick(away) : c.at, timer: 1, lured: false });
        ev.push({ t: 'lost', at: c.at });
      }
    }
  }
  r.rest = 0;
  r.at = to;
  pickUp(r, ev);
  if (t === 'x') noise(r, to, HEAR_CANS, 'cans', ev);
  const trap = trapAt(r, to);
  if (trap) spring(r, trap, 'you', ev, undefined, was);
}

/** You can't go anywhere yet, and trying takes a turn, so the chain always lets go in the end. */
const tangled = (r: Raid, ev: Event[]) => (ev.push({ t: 'tangled', at: r.at, n: r.held - 1 }), true);
/** Does it, and says whether that took a turn. */
function yours(r: Raid, a: Act, ev: Event[]): boolean {
  if (a === '.') {
    if (hiding(r) && !r.zombies.some((z) => z.knows) && !r.rested.includes(idx(r.at)) && ++r.rest >= BREATHER && r.hp < r.hearts) {
      r.hp++;
      r.rested.push(idx(r.at));
      ev.push({ t: 'rested', at: r.at });
    }
    return true;
  }
  if (a === 's' || (a.length === 1 && isStep(r, a as Dir))) {
    if (a === 's' && !canDance(r)) return false;
    return (r.dance!.inStep = true); // danceTurn() takes you along with the rest
  }
  if (a === 'leave') {
    if (tileAt(r, r.at) === 'E') r.over = 'left';
    return false;
  }
  if (a === 'gift') return gift(r, ev);
  if (a === 'fetch') return fetch(r, ev);
  if (a === 'hand') return hand(r, ev);
  if (a === 'whistle') return whistle(r, ev);
  if (a[0] === 't') {
    const s = spot(Number(a.slice(1)));
    if (!canThrow(r, s)) return false;
    r.bottles--;
    const z = at(r, s);
    if (z) z.stun = Math.max(z.stun, 4);
    dazeFigure(r, s);
    noise(r, s, HEAR_BOTTLE, 'bottle', ev);
    return true;
  }
  if (a[0] === 'f') return toss(r, spot(Number(a.slice(1))), ev);
  if (a[0] === 'r') return cast(r, spot(Number(a.slice(1))), ev);
  if (a === 'gr') return rattle(r, ev);
  if (a === 'gb') return spread(r, ev);
  if (a === 'gp') return pull(r, ev);
  if (a[0] === 'l') return flash(r, spot(Number(a.slice(1))), ev);
  if (a[0] === 'y') return sling(r, spot(Number(a.slice(1))), ev);
  if (a[0] === 'g') return use(r, (Object.keys(USE) as Placed[]).find((id) => USE[id] === a)!, ev);
  if (a[0] === 'b') return launch(r, spot(Number(a.slice(1))), ev);
  if (a[0] === 'v') return letGo(r, a[1] as Dir, ev);
  if (a[0] === 'j') return clip(r, a[1] as Dir, ev);
  if (a[0] === 'c') return charge(r, a[1] as Dir, ev);
  if (a[0] === 'p') {
    const m = pulling(r, a[1] as Dir);
    if (r.held && m && typeof m !== 'string') return tangled(r, ev);
    if (!m || typeof m === 'string') return m && ev.push({ t: 'stuck', at: r.at, why: m }), false;
    return roll(r, m, ev), true;
  }
  if (a[0] === 'd') {
    const slot = stacks(r.bag)[Number(a.slice(1))];
    if (slot) takeOut(r, slot.what);
    handOver(r, ev); // Moose may be waiting for the room
    return false;
  }
  const d = a as Dir;
  const to = go(r.at, d);
  const z = at(r, to);
  if (z) return bash(r, z, d, ev), true;
  const lion = lionAt(r, to);
  if (lion) return bump(r, lion, ev);
  const figure = figureAt(r, to);
  if (figure) return hitFigure(r, figure, ev), true;
  const t = tileAt(r, to);
  if (r.held && (open(t) || t === 'U')) return tangled(r, ev);
  if (open(t)) return stepOnto(r, to, ev), true;
  if (t === 'U') {
    const m = pushing(r, d);
    if (!m || typeof m === 'string') return ev.push({ t: 'stuck', at: to, why: m ?? 'wall' }), false;
    return roll(r, m, ev), true;
  }
  if (t === 'T') {
    const all = upHigh(r, to);
    return ev.push(all ? { t: 'high', what: all[0], n: all.length, at: to } : { t: 'empty', at: to }), false;
  }
  if (t === 'P' && d !== 'N') return ev.push({ t: 'side', at: to }), false; // or you'd get round the trap in front
  if (t === 'Z' && r.maker && !r.finds[idx(to)]?.length) return chat(r, ev), false;
  if (t === 'I') return press(r, tvAt(r, to)!, ev);
  if (t === 'X') return openTap(r, to, ev);
  if (t === 'w') return work(r, rackAt(r, to)!, ev);
  if (t === 'j') return changeSong(r, to, ev);
  if (t === 'h') return ev.push({ t: 'cold', at: to }), false;
  if (t === 'Y') return ev.push({ t: 'clerk', at: to }), false;
  if (t === 'z') return guarded(r, ev);
  if (searchable(t)) return search(r, idx(to), ev);
  if (t === 'J') return reachIn(r, to, ev);
  if (t === 'A') return ev.push({ t: r.bare.includes(idx(to)) ? 'empty' : 'adrift', at: to }), false;
  if (t === 'L') {
    if (r.saw || !r.loads) return ev.push({ t: r.saw ? 'running' : 'nofuel', at: to }), false;
    r.loads--;
    r.saw = SAW_TURNS;
    ev.push({ t: 'sawing', at: to });
    return true;
  }
  if (t === 'B') {
    const i = idx(to);
    const n = r.loose.filter((o) => o === i).length + 1;
    if (n < PRY) r.loose.push(i);
    else {
      r.loose = r.loose.filter((o) => o !== i);
      r.tiles = r.tiles.map((o, k) => (k === i ? 'b' : o));
    }
    ev.push({ t: n < PRY ? 'prying' : 'pried', at: to });
    noise(r, r.at, HEAR_PRY, 'pry', ev);
    return true;
  }
  if (t === 'D') return ev.push({ t: 'nopower', at: to }), false;
  if (t === 'K') {
    if (!r.key) return ev.push({ t: 'locked', at: to }), false;
    r.tiles = r.tiles.map((o) => (o === 'K' ? '.' : o)); // both, or one zombie could shut you in
    ev.push({ t: 'unlocked', at: to });
    return true;
  }
  if (t === 'G' && !r.power) {
    if (!r.fuse) return ev.push({ t: 'nofuse', at: to }), false;
    r.power = true;
    r.tiles = r.tiles.map((o) => (o === 'D' ? '.' : o));
    ev.push({ t: 'power', at: to });
    noise(r, to, HEAR_POWER, 'power', ev);
    return true;
  }
  return false;
}

const TURN: Record<Dir, Dir> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const BACK: Record<Dir, Dir> = { N: 'S', E: 'W', S: 'N', W: 'E' };

function theirs(r: Raid, z: Zombie, ev: Event[]) {
  const stuck = !!z.held;
  if (z.held && !--z.held) delete z.held;
  if (z.stun) {
    if (!--z.stun) delete z.flat;
    return;
  }
  if (z.mood === 'asleep') return;
  // They shuffle: a move every other turn. One on its way to a bottle hurries. At night, one that's after something makes two moves in three turns, so you can still outrun it.
  const hurry = watching(z) ? !same(z.at, z.goal!) : dozing(z) || (r.dance && z.dances && z.mood === 'calm') ? true : z.lured && steps(z.at, z.goal!) > 1;
  const { lunging } = z;
  delete z.lunging;
  if (!hurry && !lunging && (r.night && z.mood !== 'calm' ? r.turn % 3 === 0 : r.turn % 2 === 1)) return;
  const free = (s: Spot) => !stuck && open(tileAt(r, s)) && !at(r, s) && !standing(r, s) && !same(s, r.at) && !(z.mood === 'calm' && trapAt(r, s)); // a calm one looks where it's going
  const walk = (to: Spot) => {
    const d = toward(r, z.at, to, (s) => !!at(r, s) || standing(r, s)) ?? toward(r, z.at, to, (s) => standing(r, s)) ?? toward(r, z.at, to);
    if (!d) return false;
    z.face = d;
    if (free(go(z.at, d))) {
      z.at = go(z.at, d);
      treads(r, z, ev);
    }
    return true;
  };
  if (z.mood === 'chase') {
    const visible = seesYou(r, z);
    if (visible) Object.assign(z, { goal: r.at, timer: 3 });
    else z.timer--;
    if (visible && steps(z.at, r.at) === 1) {
      z.face = DIRS.find((d) => same(go(z.at, d), r.at))!;
      r.hp--;
      z.stun = 3; // time to get away
      ev.push({ t: 'bitten', id: z.id, at: z.at });
      if (r.hp > 0) knock(r, z, ev);
      return;
    }
    if (!walk(z.goal!) || (!visible && z.timer <= 0)) Object.assign(z, visible ? {} : { mood: 'search', timer: 4, goal: null });
    return;
  }
  if (watching(z)) return watch(r, z, walk);
  if (r.dance && z.dances && z.mood === 'calm' && (dancing(r, z) || backInLine(r, z, walk))) return; // danceTurn() has moved those in the line
  if (dozing(z)) return stuck ? undefined : settle(r, z, walk, free);
  if (z.mood === 'curious') {
    const near = steps(z.at, z.goal!) <= (trapAt(r, z.goal!) || inviting(r, z.goal!) ? 0 : 1); // right up to a bottle that broke on a trap, or on the foil blanket
    const was = z.at;
    if (!near && walk(z.goal!) && z.at !== was) return;
    // There, or something's in the way: look around for a bit, then give up
    if (z.timer-- > 0) z.face = TURN[z.face];
    else Object.assign(z, { mood: 'calm', goal: null, lured: false });
    return;
  }
  if (z.mood === 'search') {
    z.face = TURN[z.face];
    if (--z.timer <= 0) z.mood = 'calm';
    return;
  }
  if (z.rounds) {
    const next = z.rounds[z.beat!];
    if (same(z.at, next) || (steps(z.at, next) === 1 && !free(next))) z.beat = (z.beat! + 1) % z.rounds.length;
    return void walk(z.rounds[z.beat!]);
  }
  if (z.hopes) return;
  if (!z.pace && !z.bell) return void (r.turn % 4 === 0 && (z.face = TURN[z.face]));
  if (free(go(z.at, z.face))) {
    z.at = go(z.at, z.face);
    treads(r, z, ev);
  }
  else if (free(go(z.at, BACK[z.face]))) z.face = BACK[z.face];
  else z.face = TURN[z.face];
}

/** The one that's on its way, as it will be when it gets here. */
export const comer = (r: Raid): Zombie | null =>
  r.coming && { id: r.nextId, at: r.coming.at, face: r.coming.at.x ? 'W' : 'E', hp: 2, mood: 'curious', pace: true, goal: { ...r.at }, timer: 3, stun: 0, lured: false, braced: 0, knows: false, ...(r.dance ? { dances: true as const } : {}) };
/** Another one turns up from the road now and then, so you can't stay for ever. Where it will is settled `WARNING` turns ahead, and shown. */
function arrivals(r: Raid, ev: Event[]) {
  if (r.coming) {
    if (r.coming.left > 1) return void r.coming.left--;
    // Never right on top of you: it waits for you to move off, or for whoever is standing there
    if (steps(r.coming.at, r.at) <= 1) return void ev.push({ t: 'lurks', at: r.coming.at });
    if (at(r, r.coming.at) || standing(r, r.coming.at)) return;
    const z = comer(r)!;
    r.nextId++;
    r.zombies.push(z);
    r.coming = null;
    ev.push({ t: 'arrived', id: z.id, at: z.at });
    slip(r, z, ev); // the road counts too
    return lieDown(r, z, ev);
  }
  const every = r.night ? 40 : 50;
  const due = r.turn + WARNING;
  if (due % every || due > every * (r.tier + SITES[r.site ?? 'gas'].late)) return;
  summon(r, `arrival${due}`, ev);
}
/** Sends for one. It comes in at least 5 steps from you if it can, and otherwise as far off as there is: standing in the middle of the road never keeps it away. */
export function summon(r: Raid, name: string, ev: Event[]) {
  const { arrive } = SITES[r.site ?? 'gas'];
  const sides = r.tiles.flatMap((t, i) => (t === arrive && (i % COLS === 0 || i % COLS === COLS - 1) ? [spot(i)] : []));
  const free = sides.filter((s) => !at(r, s) && !standing(r, s));
  const from = free.length ? free : sides; // it waits for whoever is standing there
  const far = Math.min(5, Math.max(...from.map((s) => steps(s, r.at))));
  r.coming = { at: dice(r.seed, name).pick(from.filter((s) => steps(s, r.at) >= far)), left: WARNING };
  ev.push({ t: 'coming', at: r.coming.at });
}

/** Plays one act, changing the raid. */
export function act(r: Raid, a: Act): Event[] {
  const ev: Event[] = [];
  const was = r.at;
  if (r.dance) r.dance.inStep = false;
  if (r.over || !yours(r, a, ev)) return ev;
  // It's heard again every turn it runs, so they stay with it. In a downpour it runs for nothing
  if (r.saw) {
    const s = spot(r.tiles.indexOf('S'));
    noise(r, s, HEAR_SAW, 'saw', ev);
    if (!--r.saw) ev.push({ t: 'sawed', at: s });
  }
  clocksTurn(r, ev);
  lureTurn(r, ev);
  lessonTurn(r, ev);
  firesTurn(r, ev);
  foilTurn(r, ev);
  const line = danceTurn(r, was, ev);
  tvsPlay(r);
  r.turn++;
  look(r, ev); // what was watched when you stepped
  const fresh = new Set(ev.flatMap((e) => (e.t === 'spotted' || e.t === 'lunged' ? [e.id] : [])));
  for (const z of [...r.zombies]) {
    if (r.hp > 0 && !fresh.has(z.id) && !(z.mood === 'calm' && line.has(z))) theirs(r, z, ev); // those in the line have moved already
  }
  if (r.hp <= 0) return (r.over = 'lost'), ev;
  arrivals(r, ev);
  lionsTurn(r, ev);
  look(r, ev); // and what they see now
  mooseTurn(r, a, ev);
  palTurn(r, was, ev);
  houndTurn(r, was, ev);
  cuminTurn(r, ev);
  figuresTurn(r, ev);
  wrenTurn(r, ev);
  trapsTurn(r);
  marblesTurn(r);
  tvsTurn(r, ev);
  foamTurn(r, ev);
  blindTurn(r);
  return ev;
}

const ACT = /^([NESW.s]|leave|gift|fetch|hand|whistle|[tfrbyl]\d{1,3}|d\d|[cpvj][NESW]|g[amsfclrbp])$/;
export const isAct = (a: unknown): a is Act => typeof a === 'string' && ACT.test(a);
export function replay(setup: Setup, acts: Act[]): Raid {
  const r = newRaid(setup);
  for (const a of acts) act(r, a);
  return r;
}
