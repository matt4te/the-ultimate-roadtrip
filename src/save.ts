// The one place that touches what the browser keeps. The trip saves itself after every step.
// On a practice link (?at=camp, ?at=town, ?at=raid, ?at=map, ?at=ride or ?at=intro) it's all held in memory: nothing real is read or changed, except whether sound and music are on.
import { BETTER, MAX_GADGETS } from './rules/bench.ts';
import { CAR_JOBS, FITTINGS, REPAIRS, type Fitting } from './rules/bike.ts';
import { ALL_CALLS, goalsCall, HEARD } from './rules/calls.ts';
import { thingAt } from './rules/camp.ts';
import { YOURS } from './rules/cumin.ts';
import { needed, TOP } from './rules/friends.ts';
import { FAVOR_IDS, FAVOR_STEPS } from './rules/favors.ts';
import { GADGETS } from './rules/gadgets.ts';
import { LESSONS } from './rules/lessons.ts';
import { hasStreet, TOWNS } from './rules/journey.ts';
import { HEROES, PARTS, readLook } from './rules/look.ts';
import { WON_OVER } from './rules/moose.ts';
import { GRADES, LIST, RIDDEN } from './rules/wren.ts';
import { isAct } from './rules/raid.ts';
import { LOOPS, MAX_LOOPS } from './rules/pack.ts';
import { SPECIAL } from './rules/shop.ts';
import { MAX_JARS } from './rules/still.ts';
import { SOLAR_PARTS, SOLAR_SCRAP, SUV_PARTS } from './rules/suv.ts';
import { SITES, type Site } from './rules/sites.ts';
import { TIPS } from './rules/tips.ts';
import { ERRAND_LEVELS } from './rules/errands.ts';
import { SCENE_EVERY } from './rules/together.ts';
import { ride } from './rules/travel.ts';
import { SCENES } from './talks/together.ts';
import { TALKS as CUMIN_TALKS } from './talks/cumin.ts';
import { TALKS as MOOSE_TALKS } from './talks/moose.ts';
import { TALKS as WREN_TALKS } from './talks/wren.ts';
import { campOf, GEAR, LOOT, MATES, MAX_HEADS, MAX_SETS, MAX_SPARE, newTrip, readTrip, setOut, type Trip } from './rules/trip.ts';

const KEY = 'rt.trip';
const BROKEN = 'rt.unreadable'; // a save that couldn't be read is kept here rather than lost

const q = new URLSearchParams(location.search);
export const practising = q.has('at');
/** The scenes that aren't a place in the save, so a practice link has to ask for them. */
export const askedFor = (['map', 'ride', 'intro'] as const).find((s) => s === q.get('at'));
/** To see the scene of finding where to camp. The intro leads there too. */
export const askedToSettle = practising && (q.has('settle') || askedFor === 'intro');
let trip: Trip | null = null;
let failed = false;

export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

function practiceTrip() {
  const n = (name: string) => Math.max(0, Math.floor(Number(q.get(name))) || 0);
  const t = newTrip(n('look') % HEROES.length, q.get('name') ?? '', q.has('seed') ? n('seed') : newSeed());
  for (const p of PARTS) if (q.has(p)) t.look = readLook({ ...t.look, [p]: n(p) });
  // How far you've got with Wren. Without `&time` or `&parts`, it's the right time for her next visit, and you have what it takes
  t.grade = GRADES.find((g) => g === q.get('grade')) ?? null;
  t.wren = t.grade ? RIDDEN : Math.min(n('wren'), RIDDEN);
  t.handed = q.has('handed') && (t.wren === 1 || t.wren === 2);
  if (t.wren && t.wren < RIDDEN && !t.handed) t.stash.parts = LIST;
  t.half = (q.get('time') ?? (t.wren === 1 ? 'night' : '')) === 'night' ? 1 : 0;
  if (q.has('food')) t.stash.food = n('food');
  if (q.has('parts')) t.stash.parts = n('parts');
  if (q.has('scrap')) t.stash.scrap = n('scrap');
  t.bottles = Math.min(n('bottles'), MAX_SPARE);
  t.heads = Math.min(n('heads'), MAX_HEADS);
  t.batteries = Math.min(n('batteries'), MAX_SETS);
  t.gear = GEAR.filter((g) => q.get('gear')?.split(',').includes(g));
  // From Wren's workbench: `&alarm=2&marbles=1&soup=1&foam=2&rocket=2&toy=2` (`&car` is the hatchback), `&cans=2&yoyo=2&fire=2` (the cans and the bottle on a string, and the fire can), `&bell=2` and `&flash=2` (the sample tile) from the shops, `&better=bat,rod,bag,foil` (`foil` is the blanket's leash), and `&gifted` once she has given you what the first alarm clock takes
  for (const g of GADGETS) t.gadgets[g] = Math.min(n(g), MAX_GADGETS);
  t.better = BETTER.filter((b) => q.get('better')?.split(',').includes(b));
  t.gear = GEAR.filter((g) => t.gear.includes(g) || (g !== 'bat' && (t.better as string[]).includes(g)));
  // `&string=4`: so many pieces. Without it the first is still on its porch, and there's none on raids, unless something you have is made of it
  t.strung = q.has('string') || t.better.includes('bag') || t.better.includes('foil') || ['cans', 'yoyo'].some((g) => n(g));
  t.string = n('string');
  t.gifted = q.has('gifted');
  // `&pack=poles,light,rod`: the belt is made, and that's your last pick, by day and by night. You own what you name. `&pack` alone: the belt, and nothing picked yet
  if (q.has('pack')) {
    const named = q.get('pack')!.split(',');
    const loops = LOOPS.filter((id) => named.includes(id)).slice(0, MAX_LOOPS);
    t.gear = GEAR.filter((g) => t.gear.includes(g) || (['coat', 'rod', 'foil', 'poles'].includes(g) && named.includes(g)));
    if (loops.includes('bottles')) t.bottles ||= 1;
    for (const g of GADGETS) if (loops.includes(g)) t.gadgets[g] ||= 1;
    const pick = named[0] ? { hand: named.includes('poles') ? ('poles' as const) : ('bat' as const), loops } : null;
    t.pack = { day: pick, night: pick };
  }
  t.crates = n('crates');
  if (q.has('looked')) t.looked = [...SPECIAL]; // nothing in the shops is new to you
  // `&learn=alarm`, `foam`, `bell`, `rocket`, `toy`, `fire`, `cans`, `yoyo`, `foil` or `flash`: you've just got it, so the next raid teaches it. With several, the last of those goes first. Without it, nothing is left to learn, and raids are as they always were
  const learn = (q.get('learn')?.split(',') ?? []).flatMap((s) => LESSONS.filter((id) => id === s));
  t.learned = LESSONS.filter((id) => !learn.includes(id));
  t.unlocked = [...learn];
  if (learn.includes('alarm')) t.gifted = true;
  // `&mitten=open`, `asked`, `got` or `done`, and the same for `&dynamo`: how far Portland's two favors are. Without them nobody has asked yet
  for (const id of FAVOR_IDS) { const step = FAVOR_STEPS.find((s) => s === q.get(id)); if (step) t.favors[id] = step; }
  t.rested = q.has('rested');
  t.bike = Math.min(n('bike'), REPAIRS.length);
  t.fitted = (Object.keys(FITTINGS) as Fitting[]).filter((f) => f !== 'solar' && q.get('fitted')?.split(',').includes(f));
  if (t.fitted.some((f) => f === 'sidecar' || f === 'helmet')) Object.assign(t, { wren: RIDDEN, handed: false, grade: t.grade ?? 'A' }); // she built them
  t.crank = q.has('crank');
  t.packed = q.has('packed');
  t.moose = Math.min(n('moose'), WON_OVER);
  t.cumin = Math.min(n('cumin'), YOURS);
  t.mate = MATES.find((m) => m === q.get('with')) ?? (q.get('bring') === '0' ? 'nobody' : 'moose');
  if (t.mate === 'cumin') Object.assign(t, { moose: WON_OVER, cumin: YOURS });
  const site = (Object.keys(SITES) as Site[]).find((s) => s === q.get('site')) ?? 'gas';
  // A raid is in the town that has it, or in the last one while none does
  const town = q.get('at') === 'raid' ? (TOWNS.findIndex((p) => p.raids.includes(site)) + 1 || TOWNS.length) - 1 : TOWNS.findIndex((p) => p.name.toLowerCase() === q.get('town')?.toLowerCase());
  // A ride is to the town that's named, so it starts in the one before
  const from = askedFor === 'intro' ? 0 : askedFor === 'ride' ? Math.max(town, 1) - 1 : Math.max(town, 0);
  if (from > 0) {
    // Whatever it took to get there is done
    Object.assign(t, { town: from, reached: from, bike: REPAIRS.length, moose: WON_OVER, car: from > 1 ? CAR_JOBS.length : Math.min(n('car'), CAR_JOBS.length), crank: t.crank || from > 1 });
    if (from > 2) Object.assign(t, { cumin: YOURS, fitted: [...new Set<Fitting>([...t.fitted, 'seat'])] });
    t.at = campOf(t).start;
    t.stops = Array(from).fill(null);
  }
  if (q.has('cards')) {
    // As if you'd kept count since the start, so the postcards have their numbers
    const stop = (i: number) => ({ half: 13 + 18 * i, raids: 9 + 11 * i });
    t.stops = t.stops.map((_, i) => stop(i));
    t.half += stop(from).half + 1;
    t.raids = stop(from).raids;
  }
  const leaving = q.get('at') === 'road'; // `?at=road&town=bend`: in the street with everything done, and someone waiting at the road out to clear it
  if ((askedFor && askedFor !== 'intro') || leaving) Object.assign(t, { bike: REPAIRS.length, moose: WON_OVER, packed: true, opened: !leaving, ...(from > 0 ? { car: CAR_JOBS.length, crank: true } : {}), ...(from > 1 ? { cumin: YOURS, fitted: [...new Set<Fitting>([...t.fitted, 'seat'])] } : {}) });
  if (from > 3 || (from > 2 && (askedFor || leaving))) Object.assign(t, { wren: RIDDEN, handed: false, grade: t.grade ?? 'A', fitted: [...new Set<Fitting>([...t.fitted, 'sidecar'])] }); // the road out of Portland takes it
  if (q.has('friend')) {
    t.moose = WON_OVER;
    const level = Math.min(Math.max(n('friend'), 1), TOP);
    t.friends.moose = { ...t.friends.moose, level, points: q.has('ready') ? needed(level) : 0 };
  }
  if (q.has('dog')) {
    Object.assign(t, { moose: WON_OVER, cumin: YOURS });
    const level = Math.min(Math.max(n('dog'), 1), TOP);
    t.friends.cumin = { ...t.friends.cumin, level, points: q.has('ready') ? needed(level) : 0 };
  }
  if (q.has('bird')) {
    // What Dad calls Wren: she's at camp, and this is how close you are
    Object.assign(t, { wren: RIDDEN, handed: false, grade: t.grade ?? 'A' });
    const level = Math.min(Math.max(n('bird'), 1), TOP);
    t.friends.wren = { ...t.friends.wren, level, points: q.has('ready') ? needed(level) : 0 };
  }
  // `&talk=horn`: that conversation is next, at the right time and level, with everyone who has one by that id. `&talk=solar`: all three
  for (const [who, talks] of [['moose', MOOSE_TALKS], ['cumin', CUMIN_TALKS], ['wren', WREN_TALKS]] as const) {
    const ids = talks.map((k) => k.id);
    if (ids.includes(q.get('talk')!)) t.friends[who].heard = ids.filter((id) => id !== q.get('talk'));
  }
  if (q.has('scene')) {
    // That one is waiting, and you've seen those before it
    Object.assign(t, { moose: WON_OVER, cumin: YOURS });
    const seen = Math.min(Math.max(n('scene'), 1), SCENES.length + 1) - 1;
    t.scenes = Array.from({ length: seen }, (_, i) => i * SCENE_EVERY);
    t.half += seen * SCENE_EVERY;
  }
  if (q.has('errand')) {
    // The same for Wren's scenes, with one of Moose and Cumin's seen yesterday, so that none of those is in the way
    const seen = Math.min(Math.max(n('errand'), 1), ERRAND_LEVELS.length + 1) - 1;
    Object.assign(t, { moose: WON_OVER, cumin: YOURS, wren: RIDDEN, handed: false, grade: t.grade ?? 'A' });
    t.friends.wren = { ...t.friends.wren, level: Math.max(t.friends.wren.level, ERRAND_LEVELS[Math.min(seen, ERRAND_LEVELS.length - 1)]) };
    t.half += SCENE_EVERY;
    t.errands = Array(seen).fill(t.half - SCENE_EVERY);
    if (!q.has('scene')) t.scenes = [t.half - 2];
  }
  // Every call is heard, unless the link asks for one, or shows you getting here
  for (const id of ALL_CALLS) t.calls[id] = HEARD;
  const call = q.get('call') ?? (askedToSettle ? (t.town ? 'goals' : 'hello') : '');
  if (call === 'hello' || call === 'goals') delete t.calls[goalsCall(t.town)];
  if (call === 'hello') delete t.calls.hello;
  // The same for the tutorial cards: `&tip=raid,spotted`. From finding the first camp on, you get them all
  const tips = q.get('tip')?.split(',') ?? [];
  if (!(askedToSettle && !t.town)) t.tips = TIPS.filter((id) => !tips.includes(id));
  if (q.has('queued')) t.tips = [...t.tips, 'queue']; // you've stood in line at Portland's food cart
  for (const l of LOOT) if (tips.includes(l)) t.stash[l] ||= 1;
  t.foundFood = tips.includes('food');
  if (call === 'goals' && !t.town) t.raids = 1;
  if (call === 'moose') {
    t.moose = WON_OVER;
    delete t.calls.moose;
  }
  if (call === 'dog') {
    t.cumin = YOURS;
    delete t.calls.dog;
  }
  if (call === 'wren') {
    Object.assign(t, { wren: RIDDEN, handed: false, grade: t.grade ?? 'A' });
    delete t.calls.wren;
  }
  if (askedFor || leaving) delete t.calls[goalsCall(t.town + 1)];
  t.wins = n('wins');
  if (site !== 'gas') t.won = { [site]: n('wins') };
  if (q.has('book')) t.won.bookstore = n('book') || 1; // the book is at camp. `&book=2`, and Moose isn't always on it
  if (q.has('tape')) { // the overdue tape is at Bend's camp. `&tape=6`: six days after you got there, which is what its late fee goes by
    t.won.video ||= 1;
    if (from === 4) t.stops = [...t.stops.slice(0, 3), { half: t.half - 1, raids: t.stops[3]?.raids ?? 0 }]; // you got here just now, and then the days go by
    t.half += 2 * n('tape');
  }
  // `&kettle`: it's at camp. `&still`: Wren has built it, with nothing in it yet. `&still=brewing`, `ready`, or `done` for the car running, and `&jars=2` for fuel in jars. From Bend's road on it's done
  const past = from > 4 || (from === 4 && (!!askedFor || leaving));
  const still = q.get('still') ?? (q.has('jars') || q.get('call') === 'fuel' || (past && !q.has('kettle')) ? 'done' : null);
  t.kettle = q.has('kettle') || still !== null;
  t.still = still !== null;
  t.fueled = still === 'done' || q.has('jars');
  t.jars = t.fueled ? Math.min(n('jars'), MAX_JARS) : 0;
  if (still === 'ready' && !t.half) t.half = 2;
  t.brewing = still === 'brewing' ? t.half : still === 'ready' ? t.half - 1 : null;
  if (call === 'fuel' || !t.fueled) delete t.calls.fuel; // or he'd have nothing to say once it starts
  if (t.kettle || q.has('foam')) t.won.brewery ||= 1; // and Wren knows about foam. `&foam=0`: only that
  // The SUV: `&suv=key` for the key at home and her parts for it, `&suv` for built, with nobody in it yet, `&suv=click` once it wouldn't start, `&suv=gate` once you've been told about the farm, as on a raid there, `&suv=panel` for the panel at home and what Wren wants for the sidecar, and `&suv=solar` for that built. `&call=canoe` is `&suv=panel` with Dad still to be heard
  const suv = ['key', 'built', 'click', 'gate', 'panel', 'solar'].indexOf(q.has('suv') ? q.get('suv') || 'built' : call === 'canoe' ? 'panel' : site === 'farm' && q.get('at') === 'raid' ? 'gate' : ((leaving || askedFor === 'map') && from > 4) || from > 5 || (askedFor === 'ride' && from > 4) ? 'solar' : ''); // from Burns' road on, it goes
  Object.assign(t, { carkey: suv >= 0, suv: suv > 0, dead: suv > 1, gate: suv > 2, panel: suv > 3 });
  if (suv > 4) t.fitted = [...new Set<Fitting>([...t.fitted, 'sidecar', 'solar'])];
  if (suv === 4 && !q.has('parts')) t.stash.parts = SOLAR_PARTS;
  if (suv === 4 && !q.has('scrap')) t.stash.scrap = SOLAR_SCRAP;
  if (call === 'canoe' || !t.panel) delete t.calls.canoe; // or bringing the panel home from a link would skip it
  if (suv === 0 && !q.has('parts')) t.stash.parts = SUV_PARTS;
  if (askedFor === 'ride') return ride(t, t.town + 1, true) ?? t; // already there, as when it plays for real
  if (q.get('at') !== 'camp' && askedFor !== 'intro' && hasStreet(t.town)) t.place = 'town'; // even one that's closed, once it has a street. Raids start from town
  if (q.get('at') !== 'raid') return t;
  const out = setOut(t, site);
  if (q.has('seed')) out.raid!.seed = n('seed'); // the very raid asked for
  if (q.has('tier')) out.raid!.tier = Math.min(n('tier'), 2);
  out.raid!.acts = (q.get('did')?.match(/[ftrbyl]\d+|[cpvj][NESW]|g[amsfclrbp]|./g) ?? []).map((a) => (a === 'w' ? 'whistle' : a === 'h' ? 'hand' : a)).filter(isAct); // steps already taken, such as `NNE.`, with `w` for a whistle, `h` for giving Wren her parts, `f15` for food tossed to tile 15, `r15` for the rod cast there `cN` for sending Cumin up, and `pS` for backing down with the shelf above you, and `ga`, `gm`, `gs` and `gf` for the alarm clock, the marbles, the soup and the foam bottle, `b15` for a bottle rocket to tile 15, `vN` for letting the toy car go up, `jN` for the bear bell on the zombie above you, `gc` for the cans and `gr` for a rattle, `gl` for the fire can, `gb` to spread the foil blanket and `gp` to pull it back, `l15` to flash the sample tile at the zombie on tile 15, and `y15` for the bottle on a string
  return out;
}

export function loadTrip() {
  if (practising) return (trip = practiceTrip());
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return null;
    try {
      trip = readTrip(JSON.parse(text));
    } catch {
      trip = null;
    }
    if (!trip) localStorage.setItem(BROKEN, text);
  } catch {
    failed = true; // the browser won't let us keep anything, as in some private windows
  }
  return trip;
}

// ---- Sound and music, on or off ----
// Not part of the trip: it's about this phone, so a backup code or a new trip leaves it alone. Practice links go by it too, or a muted game would make noise there.
function onOff(key: string) { // 'off', or nothing
  let on = true;
  try {
    on = localStorage.getItem(key) !== 'off';
  } catch {
    // then it's on until you say otherwise
  }
  const set = (now: boolean) => {
    on = now;
    try {
      if (on) localStorage.removeItem(key);
      else localStorage.setItem(key, 'off');
    } catch {
      // it still holds until the page closes
    }
  };
  return [() => on, set] as const;
}
export const [soundOn, setSound] = onOff('rt.sound');
export const [musicOn, setMusic] = onOff('rt.music');

export const theTrip = () => trip;
/** The scene you're in, by what's saved. */
export const whereYouAre = () => (trip?.raid ? 'raid' : trip?.place === 'town' && hasStreet(trip.town) ? 'town' : 'camp'); // without a street, a practice raid leads back to camp
export const savingFails = () => failed;

export function saveTrip(t: Trip) {
  trip = t;
  if (practising) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
    failed = false;
  } catch {
    failed = true;
  }
}

/** Changes part of the trip and saves it. */
export function change(part: Partial<Trip>) {
  if (!trip) return;
  const next = { ...trip, ...part };
  if (thingAt(campOf(next), next.at)) throw new Error('standing in something');
  saveTrip(next);
}
