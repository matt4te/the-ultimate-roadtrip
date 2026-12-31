// The still on screen: what you get when you tap it, or the kettle it's made from. The rules are in src/rules/still.ts, the words in src/talks/still.ts, how it looks in src/still-art.ts. Camp.ts puts it behind the car.
import { play } from './sound.ts';
import { itemCard } from './item-card.ts';
import { talk } from './people.ts';
import { isNight } from './rules/camp.ts';
import { brew, brewFood, BREW_JARS, buildStill, canBrew, canBuildStill, MAX_JARS, pour, shelfFull, stillState } from './rules/still.ts';
import { saveTrip, theTrip } from './save.ts';
import { paintStill } from './still-art.ts';
import { KETTLE_WORDS, STILL_WORDS } from './talks/still.ts';
import { paintCar } from './towns/aberdeen-art.ts';
import { button, el, panel } from './ui.ts';
import { speak, WREN } from './wren.ts';

type Then = {
  /** It looks different now, and this is what to say. */
  changed: (say: string) => void;
  /** Wren has poured the first brew into the car, and it's about to start. */
  start: () => void;
};

/** She says something, and there's one thing to do about it. */
function offer(title: string, line: string, note: string, action: string, go: (() => void) | null) {
  const { row, say } = talk(WREN, isNight(theTrip()!.half));
  const opened = performance.now();
  const act = button(action, () => {
    if (!go || performance.now() - opened < 400) return; // a double tap on whatever opened it
    close();
    go();
  });
  act.disabled = !go;
  say(line);
  const close = panel(title, row, el('p', { class: 'note', text: note }), act, button('Not now', () => close(), 'plain'));
}

/** `nth`: how often you've been. Without a panel, what to say comes back: it's bubbling, or you're short of parts. */
export function openStill(nth: number, then: Then): string | null {
  const t = theTrip()!;
  const night = isNight(t.half);
  const { food, parts } = t.stash;
  const state = stillState(t);
  if (state === 'kettle') {
    if (!canBuildStill(t)) return KETTLE_WORDS.need(parts);
    offer(KETTLE_WORDS.title, KETTLE_WORDS.OFFER, `You have ${parts} parts`, KETTLE_WORDS.GIVE, () => {
      const got = buildStill(theTrip()!);
      if (!got) return;
      saveTrip(got);
      play('clank', { vol: 0.9 });
      itemCard({ ...STILL_WORDS.CARD, paint: (g, p) => (g.translate(-4, 17), g.scale(1.1, 1.1), paintStill(g, p, { fire: false, full: 0 })) }, night, () => then.changed(STILL_WORDS.BUILT));
    });
    return null;
  }
  if (state === 'brewing') return STILL_WORDS.BREWING[nth % STILL_WORDS.BREWING.length];
  if (state === 'ready') {
    if (t.fueled) {
      saveTrip(pour(t)!);
      play('glug');
      then.changed(STILL_WORDS.JARS);
    } else speak(STILL_WORDS.title, STILL_WORDS.POUR, night, () => {
      const got = pour(theTrip()!);
      if (!got) return;
      saveTrip(got);
      then.start();
    }, 'Start it');
    return null;
  }
  const need = brewFood(t);
  const enough = food >= need;
  const full = shelfFull(t);
  const line = !t.fueled ? (enough ? STILL_WORDS.FIRST : STILL_WORDS.FIRST_SHORT) : full ? STILL_WORDS.FULL : enough ? STILL_WORDS.HELLO[nth % STILL_WORDS.HELLO.length] : STILL_WORDS.SHORT;
  offer(STILL_WORDS.title, line, `You have ${food} food${t.fueled ? ` · ${t.jars} of ${MAX_JARS} jars of fuel` : ''}`,
    full ? `You have ${t.jars} jars already` : !enough ? `You need ${need - food} more food` : t.fueled ? `Brew ${BREW_JARS} jars, for ${need} food` : `Put in ${need} food`,
    canBrew(t) ? () => {
      const got = brew(theTrip()!);
      if (!got) return;
      saveTrip(got);
      play('glug');
      then.changed(t.fueled ? STILL_WORDS.IN : STILL_WORDS.FIRST_IN);
    } : null);
  return null;
}

/** Once the engine is going. */
export function carRuns(onClose: () => void) {
  const t = theTrip()!;
  itemCard({ ...STILL_WORDS.RUNS, paint: (g, p) => (g.translate(0, 27), g.scale(0.72, 0.72), paintCar(g, p, t.car, t.fitted)) }, isNight(t.half), onClose);
}
