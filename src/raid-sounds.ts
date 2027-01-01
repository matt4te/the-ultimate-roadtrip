// Which sounds a turn of a raid makes. It only reads what the rules say happened, and never gives away more than the screen does:
// a zombie you can't see is silent, and nothing here may look at whether a figure is real.
import type { Spot } from './rules/camp.ts';
import { beatAt } from './rules/dance.ts';
import { lit, pouring, rain, same, steps, tileAt, type Act, type Event, type Raid } from './rules/raid.ts';
import type { Loop, Sound } from './sounds.ts';

type Cue = { sound: Sound; vol: number; at: number; gap?: number };

/** What each noise in the rules sounds like. Barks have an event of their own, and the saw goes on. */
const NOISES: Partial<Record<Extract<Event, { t: 'noise' }>['from'], Sound>> = {
  bottle: 'bottle', fight: 'hit', power: 'power', cans: 'cans', pry: 'creak', whistle: 'whistle', topple: 'topple', roll: 'trundle', bell: 'bikeBell', crash: 'topple', clang: 'clank', ring: 'bikeBell', tv: 'tvOn', rewind: 'rewind', alarm: 'alarm', bang: 'bang', toy: 'toyCar', jingle: 'jingle', rattle: 'rattle', clonk: 'clonk',
};
/** Events with a sound of their own, and how loud. */
const EVENTS: Partial<Record<Event['t'], [Sound, number]>> = {
  // Wren, before you've met: only what the strip says you hear
  clink: ['clank', 0.35],
  bark: ['bark', 1], killed: ['hit', 0.6], bashed: ['hit', 0.8], shoved: ['hit', 0.6], bitten: ['bite', 1], hat: ['bump', 1], reached: ['bottle', 0.3], spotted: ['snarl', 0.8], coming: ['groan', 0.6], lunged: ['snarl', 1], hooked: ['reel', 0.8],
  credits: ['tvOff', 0.7],
  // Foam, out of a tap or a bottle, and sinking away
  tapped: ['fizz', 0.9], squirted: ['fizz', 0.6], sunk: ['pop', 0.4],
  // The solar farm's cranks and switches
  tilted: ['creak', 0.6], boxon: ['clank', 0.5], boxoff: ['clank', 0.5],
  // Wren's gadgets
  wound: ['reel', 0.5], spilled: ['marbles', 0.45], slipped: ['marbles', 0.7], slurped: ['slurp', 0.45], letgo: ['reel', 0.5], bumped: ['bump', 0.6], clipped: ['snap', 0.35],
  // A lesson's sleeper
  overslept: ['groan', 0.9],
  // And those with string
  strung: ['rattle', 0.3], frayed: ['snap', 0.5], lit: ['fwump', 0.8], tied: ['creak', 0.35],
  // The foil blanket, and the sample tile
  spread: ['crinkle', 0.8], leashed: ['crinkle', 0.6], napped: ['crinkle', 0.5], trampled: ['crinkle', 0.9], flashed: ['gleam', 0.7],
  // Cumin. He only barks when zombies can hear it, so spotting Moose is all breath
  charge: ['woof', 1], flattened: ['hit', 0.8], tipped: ['bump', 0.8], nervous: ['whine', 0.8],
  launched: ['spin', 0.8], bowled: ['hit', 0.8], tangled: ['snap', 0.3], woof: ['woof', 1], chase: ['pant', 0.9], follows: ['pant', 0.7], bored: ['pant', 0.7], soothed: ['pant', 0.6], joined: ['pant', 1],
};
const VOICES: Sound[] = ['bite', 'snarl', 'groan']; // one a turn, the first of these

export function raidLoops(r: Raid): Loop[] {
  if (r.over) return [];
  return [...(rain(r) ? ['drizzle' as const] : []), ...(pouring(r) ? ['pour' as const] : []), ...(r.saw ? ['saw' as const] : []), ...(r.tvs.some((t) => t.left) ? ['tv' as const] : []), ...(r.racks.some((k) => k.on) ? ['hum' as const] : []),
    // Once the screen has said there's something shaking back there
    ...(r.dog?.mood === 'shaking' && !r.dog.done && (r.pal || r.dog.met) ? ['whimper' as const] : [])];
}

/** `from` is where you stood before. */
export function turnSounds(r: Raid, a: Act, from: Spot, ev: Event[]): Cue[] {
  const loud = new Map<Sound, number>(); // however often something happens in a turn, it's heard once, at its loudest
  const add = (sound: Sound, vol: number, at?: Spot) => {
    const v = vol / (1 + (at ? steps(at, r.at) : 0) * 0.09);
    if (v > (loud.get(sound) ?? 0)) loud.set(sound, v);
  };
  const seen = r.zombies.filter((z) => z.mood !== 'asleep' && lit(r, z.at));

  const moved = !same(r.at, from);
  const tile = tileAt(r, r.at);
  const ground: Sound = r.site === 'docks' ? 'planks' : tile === ',' || tile === 'E' ? 'gravel' : 'floor';
  if (moved) add(ground, 1);
  for (const e of ev) {
    if (e.t === 'noise' || e.t === 'drowned') {
      const sound = NOISES[e.from];
      if (sound) add(sound, e.t === 'drowned' ? 0.45 : 1, e.at); // the downpour covers it
    }
    if (e.t === 'noise') for (const z of seen) if (e.heard.includes(z.id)) add('groan', 0.6, z.at);
    if (e.t === 'woke' && lit(r, e.at)) add('groan', 0.8, e.at);
    if (e.t === 'told' && e.by === 'cumin' && e.real.length) add('whine', 0.8);
    if (e.t === 'sprung' && e.kind === 'chain') add('snap', 0.9, e.at);
    if (e.t === 'shoved' && r.kit?.poles) continue; // without a sound, but for the flop
    const own = EVENTS[e.t];
    if (own) add(own[0], own[1], e.at);
  }
  // The whole floor does it at once: a stomp, or a clap
  if (r.dance && ev.some((e) => e.t === 'song')) add('clank', 0.5);
  else if (r.dance && !r.over) add(beatAt(r, -1) === '*' ? 'clap' : 'stomp', 0.8, r.tiles.includes('=') ? { x: r.at.x, y: Math.max(3, Math.min(8, r.at.y)) } : r.at);
  if (!moved && a.length === 1 && a !== '.' && a !== 's' && !loud.size) add('bump', 0.8);

  const voice = VOICES.find((v) => loud.has(v));
  const cues: Cue[] = [];
  for (const [sound, vol] of loud) {
    if (VOICES.includes(sound)) {
      // What made them groan comes first
      if (sound === voice) cues.push({ sound, vol, at: sound === 'groan' ? 0.35 : 0.1, gap: sound === 'groan' ? 1.2 : 0.5 });
    } else cues.push({ sound, vol, at: sound === ground ? 0.04 : 0.06, gap: sound === 'bark' ? 1 : undefined });
  }
  // Now and then, the nearest one you can see
  if (!voice && !r.over && seen.length) {
    const near = Math.min(...seen.map((z) => steps(z.at, r.at)));
    if (near <= 6 && Math.random() < 0.3) cues.push({ sound: 'groan', vol: 0.45 / (1 + near * 0.12), at: 0.1, gap: 5 });
  }
  return cues;
}
