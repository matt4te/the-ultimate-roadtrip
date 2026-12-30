// Cumin the dog, before he's yours: three steps at the docks, at most one on each raid, and only with Moose along.
// How far you've got is trip.cumin: 0 not met, 1 chased Moose, 2 sat out the dark with him, 3 yours. Rules only, no visuals.
// He's in nobody's way: nothing hurts him, zombies take no notice of him, and he slips aside for whoever steps on his tile.
import { DIRS, fair, STEP, thingAt, type Camp, type Spot } from './camp.ts';
import { BARK_NEAR, HEAR_BARK } from './lions.ts';
import { palHere } from './pal.ts';
import { idx, noise, open, same, spot, steps, tileAt, wayTo, type Event, type Raid } from './raid.ts';
import { standing } from './figures.ts';

export const YOURS = 3;
const NOTICES = 4; // how close Moose has to come before the chase, and you before you make him out
export const CHASE = 8; // turns he barks up at the post
const BARKS = 3; // he barks on every third of them
export const RING = 4; // steps around his crates that have to be free of zombies
export const CALM = 4; // safe turns Moose has to sit with him
const CLOSE = 2; // how near you have to stay meanwhile, and on the road, to take him with you
const KEEN = 6; // how far off Moose still draws him

export type Dog = {
  at: Spot;
  post: Spot; // stands in the water: where Moose goes up
  mood: 'dozing' | 'barking' | 'shaking' | 'torn';
  n: number; // turns of barking left, or safe turns so far
  met: boolean; // you've been told what he is
  after: 'moose' | 'lion' | null; // who's more fun, in the tug of war
  called: number | null; // the sea lion he's on his way to, or with
  done: boolean; // that's enough for one raid
};

const beside = (s: Spot) => DIRS.map((d) => ({ x: s.x + STEP[d].x, y: s.y + STEP[d].y }));
const taken = (r: Raid, s: Spot) => same(s, r.at) || r.zombies.some((z) => same(z.at, s)) || standing(r, s);
const plank = (r: Raid, s: Spot) => [',', '.', 'E'].includes(tileAt(r, s));
/** A sea lion with nothing to eat calls him from here. These are the gold tiles, where they'd bark at you too. */
const calls = (r: Raid, s: Spot) => r.lions.filter((l) => l.mood === 'asleep' && steps(l.at, s) <= BARK_NEAR).sort((a, b) => steps(a.at, s) - steps(b.at, s) || a.id - b.id)[0];

/** Where he can't walk: you don't count, or you'd shut him out of a narrow plank. He stops before you instead. */
const shut = (r: Raid, s: Spot) => !plank(r, s) || r.zombies.some((z) => same(z.at, s)) || standing(r, s);

/** Every step of a shortest way there, the last being `to`. Null if there's none. */
function way(r: Raid, from: Spot, to: Spot, solid: (s: Spot) => boolean) {
  const all: Spot[] = [];
  for (let at = from; !same(at, to); all.push(at)) {
    const d = wayTo(r, at, to, solid);
    if (!d) return null;
    at = { x: at.x + STEP[d].x, y: at.y + STEP[d].y };
  }
  return all;
}

/** Puts him in a new raid at the docks, once everyone else is there. It changes nothing else about it. `nook`: the spot in the water with his crates. */
export function addCumin(r: Raid, post: Spot, nook: Spot) {
  if (r.cumin === undefined || r.cumin >= YOURS) return;
  const dog: Dog = { at: nook, post, mood: 'dozing', n: 0, met: false, after: null, called: null, done: false };
  if (r.night && r.cumin === 1) dog.mood = 'shaking';
  else {
    // Among the sea lions: beside the one nearest the post for the chase, and otherwise the one farthest from the road
    const off = (s: Spot) => (r.cumin === 0 ? steps(s, post) : -(way(r, r.at, s, () => false)?.length ?? 0));
    const spots = r.lions.flatMap((l) => beside(l.at).filter((s) => plank(r, s) && !taken(r, s)));
    dog.at = spots.sort((a, b) => off(a) - off(b) || idx(a) - idx(b))[0] ?? r.at;
    if (r.cumin === 2 && !r.night && r.withMoose) Object.assign(dog, { mood: 'torn', after: 'lion' });
  }
  r.dog = dog;
  if (dog.mood === 'torn') for (const l of r.lions) if (steps(l.at, dog.at) <= BARK_NEAR) l.near.push(DOG); // they're used to him there
}
/** His number among those a sea lion barks at (`near`). It's how they call him back. */
export const DOG = -1;
export const callsDog = (r: Raid, at: Spot) => r.dog?.mood === 'torn' && !r.dog.done && steps(r.dog.at, at) <= BARK_NEAR;

/** The planks around his crates that have to stay free of zombies, and whether they are. */
export const ring = (r: Raid): number[] =>
  r.dog?.mood === 'shaking' && !r.dog.done && r.withMoose ? r.tiles.flatMap((t, i) => (open(t) && steps(spot(i), r.dog!.at) <= RING ? [i] : [])) : [];
export const ringSafe = (r: Raid) => !r.zombies.some((z) => steps(z.at, r.dog!.at) <= RING);

/** Out from under whoever stepped on his tile, to the nearest free one. */
function slipAside(r: Raid, dog: Dog) {
  const seen = new Set([idx(dog.at)]);
  const line = [dog.at];
  for (const s of line) {
    if (!taken(r, s) && !(r.pal && palHere(r) && same(r.pal.at, s))) return void (dog.at = s);
    for (const n of beside(s))
      if (plank(r, n) && !seen.has(idx(n))) {
        seen.add(idx(n));
        line.push(n);
      }
  }
}
/** Up to `n` tiles nearer, and never onto anyone. `stop`: goes no farther than such a tile. */
function bound(r: Raid, dog: Dog, along: Spot[] | null, n: number, stop: (s: Spot) => boolean = () => false) {
  for (const s of (along ?? []).slice(0, n)) {
    if (taken(r, s) || !plank(r, s)) return;
    dog.at = s;
    if (stop(s)) return;
  }
}

/** One step further with him. That's all for this raid, and Moose comes back to you. */
function closer(r: Raid, dog: Dog, t: 'bored' | 'soothed' | 'joined', ev: Event[]) {
  ev.push({ t, at: dog.at });
  r.cumin = r.cumin! + 1;
  dog.done = true;
  dog.n = 0;
  if (r.pal?.busy) {
    delete r.pal.busy;
    r.pal.gone = 1;
  }
}

/** His part of a turn, after everyone else's. `ev`: what has happened in it so far. */
export function cuminTurn(r: Raid, ev: Event[]) {
  const { dog, pal } = r;
  if (!dog) return;
  if (dog.mood !== 'shaking' && taken(r, dog.at)) slipAside(r, dog);
  if (dog.done) return;
  const near = steps(r.at, dog.at) <= NOTICES; // even past a shed: he smells the cat
  if (near && !dog.met && !(r.cumin === 0 && !r.night && r.withMoose)) {
    dog.met = true;
    ev.push({ t: 'dog', at: dog.at });
  }
  if (!pal) return; // without Moose nothing moves on

  if (dog.mood === 'dozing') {
    if (r.cumin || r.night || !near || !palHere(r)) return;
    Object.assign(dog, { mood: 'barking', n: CHASE, met: true });
    pal.busy = 'post';
    ev.push({ t: 'chase', at: dog.at });
    return;
  }

  if (dog.mood === 'barking') {
    const foot = beside(dog.post).filter((s) => plank(r, s) && !taken(r, s)).sort((a, b) => steps(a, dog.at) - steps(b, dog.at) || idx(a) - idx(b))[0];
    if (steps(dog.at, dog.post) > 1 && foot) {
      const along = way(r, dog.at, foot, (s) => shut(r, s));
      const was = dog.at;
      bound(r, dog, along, 2);
      if (!same(dog.at, was)) return;
    }
    // At the foot of it, or as near as he can get
    if (dog.n % BARKS === CHASE % BARKS) {
      ev.push({ t: 'woof', at: dog.at });
      noise(r, dog.at, HEAR_BARK, 'bark', ev);
    }
    if (!--dog.n) closer(r, dog, 'bored', ev);
    return;
  }

  if (dog.mood === 'shaking') {
    const quiet = !ev.some((e) => e.t === 'noise');
    const safe = quiet && ringSafe(r);
    if (!pal.busy) {
      if (steps(r.at, dog.at) > 1 || !palHere(r)) return;
      if (!safe) return void ev.push({ t: 'unsafe', at: dog.at, why: quiet ? 'zombie' : 'noise' });
      pal.busy = 'dog';
      ev.push({ t: 'sits', at: dog.at });
      return;
    }
    if (!safe || steps(r.at, dog.at) > CLOSE) return void ev.push({ t: 'unsafe', at: dog.at, why: !quiet ? 'noise' : !safe ? 'zombie' : 'far' });
    if (++dog.n >= CALM) return closer(r, dog, 'soothed', ev);
    ev.push({ t: 'calmer', at: dog.at, n: dog.n });
    return;
  }

  // Torn: a sea lion that isn't eating always beats Moose, but only from close by
  const was = dog.after;
  // Once one has called him he goes all the way, and stays until it has something better to do
  const lion = r.lions.find((l) => l.id === dog.called && l.mood === 'asleep') ?? calls(r, dog.at);
  dog.called = lion?.id ?? null;
  if (lion) {
    dog.after = 'lion';
    if (steps(lion.at, dog.at) > 1) bound(r, dog, way(r, dog.at, lion.at, (s) => shut(r, s) && !same(s, lion.at)), 1);
  } else if (palHere(r) && steps(pal.at, dog.at) <= KEEN) {
    dog.after = 'moose';
    const solid = (s: Spot) => shut(r, s);
    const straight = way(r, dog.at, pal.at, solid);
    // Round the gold tiles, if that's hardly farther, so he doesn't cut a corner you took care to go round
    const round = way(r, dog.at, pal.at, (s) => solid(s) || !!calls(r, s));
    const along = round && straight && round.length <= straight.length + 2 ? round : straight;
    bound(r, dog, along?.slice(0, -1) ?? null, 2, (s) => !!calls(r, s));
  } else dog.after = null;
  if (dog.after && dog.after !== was) ev.push({ t: dog.after === 'moose' ? 'follows' : 'strays', at: dog.at });
  if (tileAt(r, r.at) === 'E' && palHere(r) && dog.after === 'moose' && steps(dog.at, r.at) <= CLOSE) closer(r, dog, 'joined', ev);
}

// ---- For the screen: how the tug of war stands ----
/** The sea lion that has him now, which food would get him away from. */
export const keeper = (r: Raid) => (r.dog?.mood === 'torn' && !r.dog.done ? (r.lions.find((l) => l.id === r.dog!.called && l.mood === 'asleep') ?? calls(r, r.dog.at) ?? null) : null);
/** What he's up to: with a sea lion, after Moose, or neither, because Moose is hiding or too far off. Null when it isn't on. */
export function tug(r: Raid): 'lion' | 'moose' | 'hiding' | 'far' | null {
  const { dog, pal } = r;
  if (dog?.mood !== 'torn' || dog.done || !pal) return null;
  if (keeper(r)) return 'lion';
  if (!palHere(r)) return 'hiding';
  return steps(pal.at, dog.at) <= KEEN ? 'moose' : 'far';
}

// ---- At camp ----
/** Where he sits, once he's yours: near the tent, on a tile that blocks nothing, and not on Moose's or yours. */
export function dogSeat(c: Camp, you: Spot, moose: Spot | null): Spot | null {
  const i = c.cells.indexOf('tent');
  const tent = { x: i % c.w, y: Math.floor(i / c.w) };
  const all = c.cells.map((_, i) => ({ x: i % c.w, y: Math.floor(i / c.w) }));
  const off = (s: Spot) => Math.abs(Math.hypot(s.x - tent.x, s.y - tent.y) - 2) + (moose && steps(s, moose) < 2 ? 1.5 : 0) + (s.y < tent.y ? 1.2 : 0); // Moose has rules about how near, and in front of the tent there's more light
  const stump = (s: Spot) => s.y * c.w + s.x;
  const free = all.filter((s) => !same(s, you) && !(moose && same(s, moose)) && !thingAt(c, s)).sort((a, b) => off(a) - off(b));
  const fits = (...who: Spot[]) => fair({ ...c, cells: c.cells.map((t, i) => (!t && who.some((s) => i === stump(s)) ? 'stump' : t)) });
  const alone = (s: Spot) => fits(s, ...(moose ? [moose] : []));
  // With room for someone right beside him, for later on (sitBy() in together.ts)
  const beside = (s: Spot) => [-1, 1].some((dx) => {
    const by = { x: s.x + dx, y: s.y };
    return !same(by, you) && !thingAt(c, by) && fits(s, by);
  });
  return free.find((s) => alone(s) && beside(s)) ?? free.find(alone) ?? null;
}
