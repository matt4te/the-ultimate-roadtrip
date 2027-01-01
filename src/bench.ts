// Wren's workbench, on screen: pick two things and see what they make before she makes it. The rules are in src/rules/bench.ts, her words in src/talks/bench.ts.
import { DAY, GOODS, paintLoot, sheet, type Ctx, type Palette } from './art.ts';
import { BETTER_ART, GADGET_ART, paintNecklace, paintPlan, paintSandwich, paintSkein } from './bench-art.ts';
import { itemCard } from './item-card.ts';
import { talk } from './people.ts';
import { foamNews, giftWaits, haveOf, isBetter, make, MAX_GADGETS, onBench, pairOf, recipeFor, recipeState, shortOf, stringNews, takeGift, type Recipe, type Stuff, type Supply } from './rules/bench.ts';
import { isNight } from './rules/camp.ts';
import type { Trip } from './rules/trip.ts';
import { saveTrip, theTrip } from './save.ts';
import { paintFuel } from './still-art.ts';
import { play } from './sound.ts';
import { BENCH, BETTER_WORDS, GADGET_WORDS, NECKLACE, NOT_YET, SANDWICH } from './talks/bench.ts';
import { button, el, panel } from './ui.ts';
import { speak, WREN } from './wren.ts';

const NAMES: Record<Stuff, string> = { food: 'Food', scrap: 'Scrap', parts: 'Parts', bottle: 'Bottles', fuel: 'Fuel', string: 'String', bat: 'Bat', rod: 'Rod', bag: 'Bag', foil: 'Foil' };
type Paint = (g: Ctx, p: Palette) => void;
const pictureOf = (t: Trip, id: Stuff): Paint => (isBetter(id) ? (t.better.includes(id) ? BETTER_ART[id] : GOODS[id]) : id === 'fuel' ? paintFuel : id === 'string' ? paintSkein : (g, p) => { g.scale(2, 2); paintLoot(g, id, p); });
const art = (paint: Paint) => {
  const c = sheet(80, 80, 2, (g) => {
    g.translate(40, 40);
    paint(g, DAY);
  });
  c.setAttribute('aria-hidden', 'true');
  return c;
};
const ONE: Record<Supply, [string, string]> = { food: ['food', 'food'], scrap: ['scrap', 'scrap'], parts: ['part', 'parts'], bottle: ['bottle', 'bottles'], fuel: ['jar of fuel', 'jars of fuel'], string: ['piece of string', 'pieces of string'] };
const count = (id: Supply, n: number, more = '') => `${n}${more} ${ONE[id][n === 1 ? 0 : 1]}`;

/** What two things make, as it's shown before you agree. */
function madeOf(t: Trip, a: Stuff, b: Stuff): { name: string; paint: Paint; line: string; have: string; note: string; action: string; recipe: Recipe | null } {
  const recipe = recipeFor(t, a, b);
  if (!recipe) {
    const pair = pairOf(a, b);
    const joke = pair === 'food+parts' ? { ...SANDWICH, paint: paintSandwich, have: 'Sort of', action: "Let's not" } : pair === 'food+string' ? { ...NECKLACE, paint: paintNecklace, have: 'Not any more', action: "It's gone" } : null;
    return { name: joke?.name ?? 'Something', paint: joke?.paint ?? paintPlan, line: NOT_YET[pair], have: joke?.have ?? 'Not yet', note: 'Nothing gets used up', action: joke?.action ?? "She can't make it yet", recipe: null };
  }
  const state = recipeState(t, recipe);
  const short = shortOf(t, recipe);
  const words = 'better' in recipe ? BETTER_WORDS[recipe.better] : GADGET_WORDS[recipe.gadget];
  return {
    name: words.name,
    paint: 'better' in recipe ? BETTER_ART[recipe.better] : GADGET_ART[recipe.gadget],
    line: state === 'done' && 'better' in recipe ? BETTER_WORDS[recipe.better].done : state === 'full' ? BENCH.FULL : words.line,
    have: 'better' in recipe ? (state === 'done' ? "It's yours" : 'It lasts') : `Have ${t.gadgets[recipe.gadget]} of ${MAX_GADGETS}`,
    note: state === 'done' ? 'You have this one already' : state === 'short' && short?.id === 'bottle' ? 'Shops sell bottles' : state === 'short' && short?.id === 'fuel' ? 'The still makes fuel, out of food' : state === 'short' && short?.id === 'string' ? "There's more string to find on raids, from Burns on" : `Takes ${(Object.entries(recipe.cost) as [Supply, number][]).map(([id, n]) => count(id, n)).join(' and ')}`,
    action: { ready: 'Build it', done: 'Already done', full: `You have ${MAX_GADGETS} already`, short: short ? `You need ${count(short.id, short.n, haveOf(t, short.id) ? ' more' : '')}` : '' }[state],
    recipe: state === 'ready' ? recipe : null,
  };
}

/** `nth`: how often you've been. `onMade`: something was built or given, so what the camp shows is out of date. */
export function openBench(nth: number, onMade: () => void) {
  const t = theTrip()!;
  if (!giftWaits(t)) return bench(stringNews(t) && !nth ? BENCH.STRING : foamNews(t) && !nth ? BENCH.FOAM : BENCH.HELLO[nth % BENCH.HELLO.length], [], onMade);
  speak("Wren's workbench", BENCH.FIRST, isNight(t.half), () => {
    saveTrip(takeGift(theTrip()!));
    onMade();
    bench(GADGET_WORDS.alarm.line, ['scrap', 'parts'], onMade); // the first one is laid out for you
  }, 'Thanks');
}

function bench(hello: string, picked: Stuff[], onMade: () => void) {
  const night = isNight(theTrip()!.half);
  const { row, say } = talk(WREN, night);
  const sum = el('div', { class: 'sum' });
  const grid = el('div', { class: 'stuffs' });
  const note = el('p', { class: 'note' });
  let from = 0;
  const build = button('', () => {
    if (picked.length < 2 || performance.now() - from < 400) return; // a double tap mustn't make two
    const { recipe } = madeOf(theTrip()!, picked[0], picked[1]);
    const got = recipe && make(theTrip()!, recipe);
    if (!got) return;
    saveTrip(got);
    onMade();
    play('clank', { vol: 0.9 });
    from = performance.now();
    if ('gadget' in recipe) {
      draw();
      return say(GADGET_WORDS[recipe.gadget].said);
    }
    close();
    const { name, about, note } = BETTER_WORDS[recipe.better];
    itemCard({ name, about, note, paint: BETTER_ART[recipe.better] }, night, () => bench(BENCH.HELLO[0], [], onMade));
  });
  const pick = (id: Stuff) => {
    picked = picked.includes(id) ? picked.filter((o) => o !== id) : [...picked, id].slice(-2);
    draw();
    say(picked.length === 2 ? madeOf(theTrip()!, picked[0], picked[1]).line : picked.length ? BENCH.AND : BENCH.HELLO[0]);
  };
  const draw = () => {
    const t = theTrip()!;
    const made = picked.length === 2 ? madeOf(t, picked[0], picked[1]) : null;
    const spot = (id?: Stuff) => el('i', { class: id ? '' : 'none' }, id ? art(pictureOf(t, id)) : null);
    sum.replaceChildren(spot(picked[0]), el('b', { text: '+' }), spot(picked[1]), el('b', { text: '=' }), el('i', { class: made ? 'made' : 'none' }, made ? art(made.paint) : null),
      el('p', {}, el('strong', { text: made?.name ?? '?' }), el('span', { text: made?.have ?? 'Pick two' })));
    grid.classList.toggle('many', onBench(t).length > 6);
    grid.replaceChildren(...onBench(t).map((id) => {
      const n = haveOf(t, id);
      const b = el('button', { class: `stuff ${n ? '' : 'off'}`, click: () => pick(id) }, art(pictureOf(t, id)), el('span', { text: isBetter(id) ? NAMES[id] : `${NAMES[id]} ${n}` }));
      b.setAttribute('aria-pressed', String(picked.includes(id)));
      return b;
    }));
    note.textContent = made?.note ?? 'Tap two things to put them together';
    build.textContent = made?.action ?? 'Build it';
    build.disabled = !made?.recipe;
  };
  draw();
  say(hello);
  const close = panel("Wren's workbench", row, sum, grid, note, build, button('Leave', () => close(), 'plain'));
}
