// The tutorial cards for a new trip: their words and pictures. When each one shows is in src/rules/tips.ts.
import { DAY, line, paintHero, paintLoot, paintTile, paintZombie, poly, sheet, type Ctx, type Palette } from './art.ts';
import { dealCard, poster } from './item-card.ts';
import { isNight } from './rules/camp.ts';
import type { Loot } from './rules/raid.ts';
import { sawTips, type CardId } from './rules/tips.ts';
import { change, theTrip } from './save.ts';
import { lookOf, type Slot } from './towns/index.ts';
import { paintHitchhiker } from './hitchhiker-art.ts';
import { panelOpen, el } from './ui.ts';

type Paint = (g: Ctx, p: Palette) => void;
type Tip = {
  name: string;
  /** One big picture, or else a small one for each line. */
  paint?: Paint;
  lines: readonly (string | readonly [Paint, string])[];
  note?: string;
};

/** An arrow to swipe along. */
const arrow = (g: Ctx, c: string, turn: number) => {
  g.save();
  g.rotate(turn);
  poly(g, c, 26, -4, 36, -4, 36, -11, 49, 0, 36, 11, 36, 4, 26, 4);
  g.restore();
};
const tile = (t: 's' | 'E' | null): Paint => (g, p) => {
  if (t !== 's') poly(g, p.ground, -28, -28, 28, -28, 28, 28, -28, 28);
  if (!t) poly(g, 'rgba(217,87,63,.85)', -21, -21, 21, -21, 21, 21, -21, 21);
  else paintTile(g, t, p);
};
const loot = (l: Loot): Paint => (g, p) => {
  g.scale(1.4, 1.4);
  paintLoot(g, l, p);
};

/** One of the places on the street. */
const place = (slot: Slot): Paint => (g, p) => {
  g.translate(0, 23);
  g.scale(0.27, 0.27);
  lookOf(theTrip()!).street[slot].paint(g, p, false, false);
};

const LOOT: Record<Loot, string> = {
  food: 'Food: every raid takes one, and so does sleeping',
  scrap: 'Scrap: what you pay with at the shop',
  parts: 'Bike parts: the mechanic needs them to fix the bike',
};

const WORDS: Record<Exclude<CardId, Loot>, Tip> = {
  camp: {
    name: 'Your camp',
    paint(g) {
      for (const turn of [0, 0.5, 1, 1.5]) arrow(g, '#d9573f', turn * Math.PI);
      g.scale(0.72, 0.72);
      g.translate(0, 4);
      paintHero(g, theTrip()!.look);
    },
    lines: ['Swipe to take a step, and hold to keep walking. Walk into things to use them.'],
  },
  raid: {
    name: 'Nothing moves until you do',
    lines: [
      [tile(null), 'Red tiles: they can see you there'],
      [tile('s'), 'Shelves: walk into them to search'],
      [tile('E'), 'Arrows: the way out. Swipe down from there'],
    ],
  },
  spotted: {
    name: "It's seen you!",
    paint(g, p) {
      g.save();
      g.translate(0, 9);
      g.scale(1.25, 1.25);
      paintZombie(g, p, false);
      g.restore();
      line(g, '#d9573f', 8, () => { g.moveTo(30, -25); g.lineTo(29, -8); g.moveTo(28.5, 4); g.lineTo(28.4, 4.5); });
    },
    lines: ["You're faster. Get out of its sight, or hide in a locker or a car with an open door before it's next to you."],
    note: "Or swipe into it to hit it: two hits, or just one if it hasn't seen you",
  },
  hitchhiker: {
    name: 'Hitchhikers',
    paint(g) {
      g.translate(0, 38);
      g.scale(0.9, 0.9);
      paintHitchhiker(g, false);
    },
    lines: ['Now and then, somebody stands by the road with a sign. Everyone in the car gets a vote. This one was a no.'],
    note: "Don't worry about the ones you pass. They have a chair and a cooler",
  },
  town: {
    name: 'Forks is open',
    lines: [
      [place('raid1'), 'Gas station and grocery: raid them for supplies'],
      [place('garage'), 'Mechanic: fixes the bike, by day only'],
      [place('shop'), 'Shop: buy and swap, day and night'],
      [place('wreck'), 'Wreck: a safe search, for one small thing'],
    ],
  },
};

/** Puts a card up. It counts as seen once it's closed. Never on top of another one: it waits for its next chance. */
export const showTip = (id: Exclude<CardId, Loot>, then?: () => void) => deal(WORDS[id], [id], then);
/** Everything you've brought to camp for the first time, on one card. */
export const showLoot = (kinds: readonly Loot[]) => {
  if (kinds.length) deal({ name: 'New at camp', lines: kinds.map((l) => [loot(l), LOOT[l]] as const) }, kinds);
};

function deal({ name, paint, lines, note }: Tip, ids: readonly CardId[], then?: () => void) {
  if (panelOpen()) return;
  const rows = lines.map((l) => {
    if (typeof l === 'string') return el('p', { text: l });
    const art = sheet(56, 56, 3, (g) => {
      g.translate(28, 28);
      l[0](g, DAY); // on a pale square, like the big pictures
    });
    art.setAttribute('aria-hidden', 'true');
    return el('div', { class: 'tip' }, art, el('p', { text: l[1] }));
  });
  dealCard(name, 'Got it', () => {
    change({ tips: sawTips(theTrip()!, ids) });
    then?.();
  },
    ...(paint ? [poster(paint, isNight(theTrip()!.half)), ...rows] : [el('div', { class: 'tips' }, ...rows)]),
    ...(note ? [el('p', { class: 'note', text: note })] : []));
}
