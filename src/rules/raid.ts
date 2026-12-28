// A raid, turn by turn. You act, then the zombies do. Rules only, no visuals (src/scenes/Raid.ts has those).
// A raid is saved as its seed and the list of what you did, and played again from the start to load it.
// So everything here must come out the same each time, and any change to these rules must raise RAID_RULES.
import { DIRS, STEP, type Dir, type Spot } from './camp.ts';
import { dice } from './dice.ts';

export const RAID_RULES = 3;
export const COLS = 9;
export const ROWS = 12;
export const HEARTS = 4;
export const BAG = 5;
export const BAT_HITS = 10;
const FREE_BOTTLES = 3; // every raid starts with these
export const MAX_BOTTLES = 4; // and you can pick up to this many, not counting any you brought
export const THROW_RANGE = 5;
const HEAR_BOTTLE = 9;
const HEAR_FIGHT = 3;
const HEAR_POWER = 7;
const BREATHER = 3; // turns in a hiding place that give a heart back, once for each place

export type Loot = 'food' | 'scrap' | 'parts';
type Find = Loot | 'bottle' | 'bandage' | 'fuse';
/** wall, floor (inside), ground (outside), shelf and crate and trunk (to search), pump, wreck and locker (to hide in), tires (low), generator, door (needs power), exit */
export type Tile = '#' | '.' | ',' | 's' | 'b' | 't' | 'p' | 'c' | 'H' | 'o' | 'G' | 'D' | 'E';
export type Mood = 'calm' | 'curious' | 'chase' | 'search';
export type Zombie = {
  id: number; at: Spot; face: Dir; hp: number; mood: Mood; pace: boolean;
  goal: Spot | null; // where it's heading, when curious or chasing
  timer: number; // turns left of looking around, or without seeing you
  stun: number;
  lured: boolean; // hurrying to a bottle, and hardly looking anywhere else
  braced: number; // until this turn, a shove won't move it
  knows: boolean; // it saw you get into your hiding place
};
/** What you bring on top of what every raid starts with: more bottles, more hits in the bat, more room in the bag. */
export type Kit = { bottles: number; hits: number; room: number };
/** `tier`: how hard it is, 0 to 2. It goes up as you make it out of raids. No `kit` means nothing extra. */
export type Setup = { seed: number; night: boolean; hungry: boolean; tier: number; kit?: Kit };
export type Raid = Setup & {
  tiles: Tile[]; finds: Record<number, Find[]>; bare: number[]; zombies: Zombie[]; nextId: number;
  at: Spot; hp: number; bag: Loot[]; room: number; bottles: number; bat: number; fuse: boolean; power: boolean;
  rest: number; rested: number[]; // turns in this hiding place, and the places already rested in
  turn: number; over: 'left' | 'lost' | null;
};
/** What happened, for the screen to show. */
export type Event =
  | { t: 'spotted' | 'killed' | 'bashed' | 'shoved' | 'bitten' | 'arrived'; id: number; at: Spot }
  | { t: 'found'; what: Find; at: Spot }
  | { t: 'empty' | 'full' | 'keep' | 'batbroke' | 'nofuse' | 'power' | 'nopower' | 'hid' | 'lost' | 'rested' | 'nothing'; at: Spot }
  | { t: 'noise'; at: Spot; size: number; from: 'bottle' | 'fight' | 'power'; heard: number[] };
/** A step, a wait, leaving, a throw at a tile, or dropping something from the bag. */
export type Act = Dir | '.' | 'leave' | `t${number}` | `d${number}`;

// ---- The site ----
// The fuse is in one of the shelves or the trunk, and the door to the stock room stays shut until the generator runs.
// The road runs along the bottom: you can leave from anywhere on it. No tile may be a choke point (fairRaid() checks).
const PLANS = [
  ['#########', '#b..D.ss#', '#b..#...#', '##D##...#', '#s..s..H#', '#.......#', '#..##..##', ',,,,,,,,,', ',p,,,,p,c', ',,,t,,,,,', 'G,,,,,,,,', 'EEEEEEEEE'],
  ['#########', '#s.D..D.#', '#..#bb#.#', '#..###s.#', '#.......#', '#s..s..H#', '#..#.#..#', ',,,,,,,,,', 'c,p,,,p,,', ',,,,,,,,t', 'G,,,,,,,,', 'EEEEEEEEE'],
  ['#########', '#s...D..#', '#....#b.#', '#.s.s#b.#', '#....##D#', '#H.s....#', '#..##..##', ',,,,,,,,,', ',,p,,p,,c', 't,,,,,,,,', ',,,,,,,,G', 'EEEEEEEEE'],
];
const START: Spot = { x: 4, y: ROWS - 1 };
export const idx = (s: Spot) => s.y * COLS + s.x;
export const spot = (i: number): Spot => ({ x: i % COLS, y: Math.floor(i / COLS) });
const onBoard = (s: Spot) => s.x >= 0 && s.y >= 0 && s.x < COLS && s.y < ROWS;
export const same = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y;
const go = (s: Spot, d: Dir): Spot => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y });
const far = (a: Spot, b: Spot) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const tileAt = (r: Pick<Raid, 'tiles'>, s: Spot): Tile => (onBoard(s) ? r.tiles[idx(s)] : '#');
const open = (t: Tile) => t === '.' || t === ',' || t === 'E' || t === 'c' || t === 'H';
const hideout = (t: Tile) => t === 'c' || t === 'H';
export const searchable = (t: Tile) => t === 's' || t === 'b' || t === 't';
const seeOver = (t: Tile) => open(t) || t === 'o' || t === 'G';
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

function build(setup: Setup, n: number): Raid {
  const d = dice(setup.seed, `gas${n}`);
  let rows = PLANS[d.below(PLANS.length)];
  if (d.next() < 0.5) rows = rows.map((r) => [...r].reverse().join(''));
  const tiles = [...rows.join('')] as Tile[];
  const start = START;
  for (let i = 0; i < 3; i++) {
    const s = { x: d.below(COLS), y: 7 + d.below(4) };
    if (tileAt({ tiles }, s) === ',' && far(s, start) > 2) tiles[idx(s)] = 'o';
  }
  const where = (...kinds: Tile[]) => tiles.flatMap((t, i) => (kinds.includes(t) ? [i] : []));
  // What there is to find
  const finds: Raid['finds'] = {};
  const common: Find[] = ['scrap', 'scrap', 'scrap', 'food', 'food', 'bottle', 'bottle', 'bandage', 'parts'];
  const front = d.shuffle(where('s', 't'));
  front.forEach((i) => (finds[i] = d.next() < 0.2 ? [] : [d.pick(common)]));
  finds[front[0]] = ['fuse'];
  finds[front[1]] = ['food']; // enough to pay for the trip, if you get to it
  d.shuffle(where('b')).forEach((i, k) => (finds[i] = [k < 2 ? 'parts' : d.pick(['parts', 'food', 'scrap', 'bandage'] as const)]));
  if (setup.night) {
    for (const i of where('b')) finds[i].unshift('parts');
    for (const i of front.slice(1)) if (finds[i][0] === 'scrap' || (!finds[i].length && d.next() < 0.5)) finds[i] = [d.next() < 0.7 ? 'parts' : 'food'];
  }
  const { kit } = setup;
  const r: Raid = { ...setup, tiles, finds, bare: [], zombies: [], nextId: 1, at: start, hp: HEARTS - (setup.hungry ? 1 : 0), bag: [], room: BAG + (kit?.room ?? 0), bottles: FREE_BOTTLES + (kit?.bottles ?? 0), bat: BAT_HITS + (kit?.hits ?? 0), fuse: false, power: false, rest: 0, rested: [], turn: 0, over: null };
  // Who's there. The stock room is only guarded once you know your way around
  const inStock = new Set(where('.').filter((i) => !toward(r, spot(i), start)));
  const add = (from: number[]) => {
    const s = spot(d.pick(from));
    r.zombies.push({ id: r.nextId++, at: s, face: d.pick(DIRS), hp: 2, mood: 'calm', pace: d.next() < 0.6, goal: null, timer: 0, stun: 0, lured: false, braced: 0, knows: false });
  };
  const store = where('.').filter((i) => !inStock.has(i));
  const lot = where(',').filter((i) => far(spot(i), start) > 4);
  add(store);
  add(lot);
  if (setup.tier > 0) add(store);
  if (setup.tier > 1) add([...inStock]);
  if (setup.night) add(setup.tier ? lot : store);
  return r;
}

/** Tiles where one zombie could cut you off from somewhere: without it, more than a tile or two can't be reached from the road. */
export function chokes(tiles: Tile[]): number[] {
  const all = tiles.flatMap((t, i) => (open(t) ? [i] : []));
  const from = (gone: number) => {
    const seen = new Set<number>();
    const todo = all.filter((i) => tiles[i] === 'E' && i !== gone);
    for (let i = todo.pop(); i !== undefined; i = todo.pop()) {
      if (seen.has(i)) continue;
      seen.add(i);
      for (const d of DIRS) {
        const n = go(spot(i), d);
        if (onBoard(n) && idx(n) !== gone && open(tiles[idx(n)])) todo.push(idx(n));
      }
    }
    return seen.size;
  };
  const whole = from(-1);
  return all.filter((i) => whole - 1 - from(i) > 1);
}

export function fairRaid(r: Raid) {
  const beside = (i: number, rr: Pick<Raid, 'tiles'>) => DIRS.some((d) => { const s = go(spot(i), d); return onBoard(s) && open(tileAt(rr, s)) && (same(s, r.at) || toward(rr, r.at, s) !== null); });
  const powered = { tiles: r.tiles.map((t) => (t === 'D' ? '.' : t)) };
  if (chokes(powered.tiles).length || chokes(r.tiles).length) return false;
  if (new Set(r.zombies.map((z) => idx(z.at))).size < r.zombies.length) return false;
  if (r.zombies.some((z) => sees(r, z, r.at))) return false;
  return r.tiles.every((t, i) => (!searchable(t) && t !== 'G' && t !== 'D') || beside(i, t === 'b' ? powered : r)) && r.tiles.every((t, i) => t !== 'b' || !beside(i, r));
}

export function newRaid(setup: Setup): Raid {
  for (let n = 0; ; n++) {
    const r = build(setup, n);
    if (fairRaid(r)) return r;
  }
}

// ---- Seeing ----
const sight = (r: Setup) => (r.night ? 2 : 4);

/** Whether a zombie that isn't after you would see something here: a cone ahead of it. */
export function sees(r: Raid, z: Zombie, s: Spot) {
  if (z.stun) return false;
  const [dx, dy] = [s.x - z.at.x, s.y - z.at.y];
  const f = STEP[z.face];
  const ahead = dx * f.x + dy * f.y;
  const side = Math.abs(dx * f.y) + Math.abs(dy * f.x);
  return ahead >= 1 && ahead <= (z.lured ? 1 : sight(r)) && side <= Math.floor(ahead / 2) && clearLine(r, z.at, s);
}
/** Every tile where you'd be spotted right now. */
export function watched(r: Raid, z: Zombie): number[] {
  if (z.mood === 'chase') return [];
  return r.tiles.flatMap((t, i) => (seeOver(t) && !hideout(t) && sees(r, z, spot(i)) ? [i] : []));
}
/** Whether you can see what's here. By day, everything. By night, what your flashlight reaches, and the store once the power is on. */
export function lit(r: Raid, s: Spot) {
  if (!r.night) return true;
  if (r.power && s.y < 7) return true;
  return Math.hypot(s.x - r.at.x, s.y - r.at.y) <= 3.7 && clearLine(r, r.at, s);
}
export const canThrow = (r: Raid, s: Spot) =>
  r.bottles > 0 && !r.over && onBoard(s) && seeOver(tileAt(r, s)) && !same(s, r.at) && Math.hypot(s.x - r.at.x, s.y - r.at.y) <= THROW_RANGE && clearLine(r, r.at, s);

/** Whether one that's after you can see you: it looks all around, and farther. */
const seesYou = (r: Raid, z: Zombie) =>
  hiding(r) ? z.knows : far(z.at, r.at) === 1 || (Math.hypot(z.at.x - r.at.x, z.at.y - r.at.y) <= sight(r) + 1 && clearLine(r, z.at, r.at));

// ---- A turn ----
const noise = (r: Raid, at: Spot, size: number, from: 'bottle' | 'fight' | 'power', ev: Event[]) => {
  const heard: number[] = [];
  const lured = from === 'bottle';
  for (const z of r.zombies) {
    if (far(z.at, at) > size) continue;
    // One that's after you still falls for a bottle, unless it's right on you
    if (z.mood === 'chase' && (!lured || far(z.at, r.at) === 1)) continue;
    const way = toward(r, z.at, at);
    if (way) z.face = way;
    else if (!same(z.at, at)) continue; // shut in
    Object.assign(z, { mood: 'curious', goal: at, timer: lured ? 7 : 3, lured, knows: false });
    heard.push(z.id);
  }
  ev.push({ t: 'noise', at, size, from, heard });
};
const at = (r: Raid, s: Spot) => r.zombies.find((z) => same(z.at, s));

function alert(r: Raid, z: Zombie, ev: Event[]) {
  Object.assign(z, { mood: 'chase', goal: r.at, timer: 3, knows: false, lured: false });
  ev.push({ t: 'spotted', id: z.id, at: z.at });
}
function look(r: Raid, ev: Event[]) {
  if (hiding(r)) return;
  for (const z of r.zombies) if (z.mood !== 'chase' && sees(r, z, r.at)) alert(r, z, ev);
}

function bash(r: Raid, z: Zombie, d: Dir, ev: Event[]) {
  const unaware = z.mood !== 'chase';
  const armed = r.bat > 0;
  if (r.bat > 0) {
    r.bat--;
    z.hp -= unaware ? 2 : 1;
    if (z.hp <= 0) {
      r.zombies = r.zombies.filter((o) => o !== z);
      ev.push({ t: 'killed', id: z.id, at: z.at });
    } else ev.push({ t: 'bashed', id: z.id, at: z.at });
    if (!r.bat) ev.push({ t: 'batbroke', at: r.at });
  } else ev.push({ t: 'shoved', id: z.id, at: z.at });
  if (z.hp > 0) {
    const to = go(z.at, d);
    if (open(tileAt(r, to)) && !at(r, to) && (armed || r.turn >= z.braced)) z.at = to;
    if (!armed && r.turn >= z.braced) z.braced = r.turn + 8; // it won't fall for that twice
    z.stun = armed ? 3 : 0; // a shove only buys distance
    if (unaware) Object.assign(z, { mood: 'chase', goal: r.at, timer: 3, knows: false, lured: false });
  }
  if (!unaware || z.hp > 0) noise(r, r.at, HEAR_FIGHT, 'fight', ev);
}

function search(r: Raid, i: number, ev: Event[]): boolean {
  const s = spot(i);
  const what = r.finds[i]?.[0];
  const bare = () => r.finds[i]?.length || r.bare.includes(i) || r.bare.push(i); // you know there's nothing left
  if (!what) return bare(), ev.push({ t: 'empty', at: s }), false;
  if (what === 'bandage' && r.hp >= HEARTS) return ev.push({ t: 'keep', at: s }), false;
  if (what === 'bottle' && r.bottles >= MAX_BOTTLES + (r.kit?.bottles ?? 0)) return ev.push({ t: 'nothing', at: s }), false;
  if ((what === 'food' || what === 'scrap' || what === 'parts') && r.bag.length >= r.room) return ev.push({ t: 'full', at: s }), false;
  r.finds[i].shift();
  bare();
  if (what === 'bandage') r.hp++;
  else if (what === 'bottle') r.bottles++;
  else if (what === 'fuse') r.fuse = true;
  else r.bag.push(what);
  ev.push({ t: 'found', what, at: s });
  return true;
}

/** Does it, and says whether that took a turn. */
function yours(r: Raid, a: Act, ev: Event[]): boolean {
  if (a === '.') {
    if (hiding(r) && !r.zombies.some((z) => z.knows) && !r.rested.includes(idx(r.at)) && ++r.rest >= BREATHER && r.hp < HEARTS) {
      r.hp++;
      r.rested.push(idx(r.at));
      ev.push({ t: 'rested', at: r.at });
    }
    return true;
  }
  if (a === 'leave') {
    if (tileAt(r, r.at) === 'E') r.over = 'left';
    return false;
  }
  if (a[0] === 't') {
    const s = spot(Number(a.slice(1)));
    if (!canThrow(r, s)) return false;
    r.bottles--;
    const z = at(r, s);
    if (z) z.stun = 4;
    noise(r, s, HEAR_BOTTLE, 'bottle', ev);
    return true;
  }
  if (a[0] === 'd') {
    r.bag.splice(Number(a.slice(1)), 1);
    return false;
  }
  const d = a as Dir;
  const to = go(r.at, d);
  const z = at(r, to);
  if (z) return bash(r, z, d, ev), true;
  const t = tileAt(r, to);
  if (open(t)) {
    for (const c of r.zombies) c.knows = false;
    if (hideout(t)) {
      ev.push({ t: 'hid', at: to });
      for (const c of r.zombies) {
        if (c.mood !== 'chase') continue;
        // Only one right on your heels sees you get in. The others lose you, and wander off somewhere else
        if (!c.stun && far(c.at, to) === 1) c.knows = true;
        else {
          const away = r.tiles.flatMap((o, i) => (open(o) && !hideout(o) && far(spot(i), to) >= 5 && toward(r, c.at, spot(i)) ? [spot(i)] : []));
          Object.assign(c, { mood: 'curious', goal: away.length ? dice(r.seed, `away${r.turn}-${c.id}`).pick(away) : c.at, timer: 1, lured: false });
          ev.push({ t: 'lost', at: c.at });
        }
      }
    }
    r.rest = 0;
    r.at = to;
    return true;
  }
  if (searchable(t)) return search(r, idx(to), ev);
  if (t === 'D') return ev.push({ t: 'nopower', at: to }), false;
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
  if (z.stun) return void z.stun--;
  // They shuffle: a move every other turn. One on its way to a bottle hurries. At night, one that's after something makes two moves in three turns, so you can still outrun it.
  const hurry = z.lured && far(z.at, z.goal!) > 1;
  if (!hurry && (r.night && z.mood !== 'calm' ? r.turn % 3 === 0 : r.turn % 2 === 1)) return;
  const free = (s: Spot) => open(tileAt(r, s)) && !at(r, s) && !same(s, r.at);
  const walk = (to: Spot) => {
    const d = toward(r, z.at, to, (s) => !!at(r, s)) ?? toward(r, z.at, to);
    if (!d) return false;
    z.face = d;
    if (free(go(z.at, d))) z.at = go(z.at, d);
    return true;
  };
  if (z.mood === 'chase') {
    const visible = seesYou(r, z);
    if (visible) Object.assign(z, { goal: r.at, timer: 3 });
    else z.timer--;
    if (visible && far(z.at, r.at) === 1) {
      z.face = DIRS.find((d) => same(go(z.at, d), r.at))!;
      r.hp--;
      z.stun = 3; // time to get away
      ev.push({ t: 'bitten', id: z.id, at: z.at });
      return;
    }
    if (!walk(z.goal!) || (!visible && z.timer <= 0)) Object.assign(z, visible ? {} : { mood: 'search', timer: 4, goal: null });
    return;
  }
  if (z.mood === 'curious') {
    const near = far(z.at, z.goal!) <= 1;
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
  if (!z.pace) return void (r.turn % 4 === 0 && (z.face = TURN[z.face]));
  if (free(go(z.at, z.face))) z.at = go(z.at, z.face);
  else if (free(go(z.at, BACK[z.face]))) z.face = BACK[z.face];
  else z.face = TURN[z.face];
}

/** Another one turns up from the road now and then, so you can't stay for ever. */
function arrivals(r: Raid, ev: Event[]) {
  const every = r.night ? 40 : 50;
  if (r.turn % every || r.turn > every * (r.tier + 1)) return;
  const sides = r.tiles.flatMap((t, i) => (t === ',' && (i % COLS === 0 || i % COLS === COLS - 1) ? [spot(i)] : [])).filter((s) => !at(r, s) && far(s, r.at) >= 5);
  if (!sides.length) return;
  const s = dice(r.seed, `arrival${r.turn}`).pick(sides);
  r.zombies.push({ id: r.nextId++, at: s, face: s.x ? 'W' : 'E', hp: 2, mood: 'curious', pace: true, goal: { ...r.at }, timer: 3, stun: 0, lured: false, braced: 0, knows: false });
  ev.push({ t: 'arrived', id: r.nextId - 1, at: s });
}

/** Plays one act, changing the raid. */
export function act(r: Raid, a: Act): Event[] {
  const ev: Event[] = [];
  if (r.over || !yours(r, a, ev)) return ev;
  r.turn++;
  look(r, ev); // what was watched when you stepped
  const fresh = new Set(ev.flatMap((e) => (e.t === 'spotted' ? [e.id] : [])));
  for (const z of [...r.zombies]) {
    if (r.hp > 0 && !fresh.has(z.id)) theirs(r, z, ev);
  }
  if (r.hp <= 0) return (r.over = 'lost'), ev;
  arrivals(r, ev);
  look(r, ev); // and what they see now
  return ev;
}

const ACT = /^([NESW.]|leave|t\d{1,3}|d\d)$/;
export const isAct = (a: unknown): a is Act => typeof a === 'string' && ACT.test(a);
export function replay(setup: Setup, acts: Act[]): Raid {
  const r = newRaid(setup);
  for (const a of acts) act(r, a);
  return r;
}
