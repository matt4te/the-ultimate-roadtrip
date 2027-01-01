// The SUV on screen: Wren's offer, the goodbye to the hatchback, the moment she turns the key, and the shopkeeper who knows where there's power. The rules are in src/rules/suv.ts, the words in src/talks/suv.ts, how it looks in src/suv-art.ts. Camp.ts has the car itself.
import { box, dot, line, type Ctx, type Palette } from './art.ts';
import { converse, type Line } from './converse.ts';
import { CUMIN } from './cumin.ts';
import { itemCard } from './item-card.ts';
import { openMilestones } from './milestones.ts';
import { MOOSE } from './moose.ts';
import type { Person } from './people.ts';
import { DAD, SILENT } from './radio.ts';
import { isNight } from './rules/camp.ts';
import { buildSuv, canBuildSuv, hearPitch, turnKey } from './rules/suv.ts';
import { saveTrip, theTrip } from './save.ts';
import { music, play } from './sound.ts';
import { offer } from './still.ts';
import { paintSuv } from './suv-art.ts';
import { CANOE } from './talks/dad.ts';
import { AFTER, PITCH, SOLAR_WORDS, SUV_WORDS } from './talks/suv.ts';
import { button, el, panel } from './ui.ts';
import { speak, WREN } from './wren.ts';

/** With the key home, you've come to her or to the sheet. What to say comes back if you're short of parts. `build`: she's at it. */
export function openSuv(build: () => void): string | null {
  const t = theTrip()!;
  const { parts } = t.stash;
  if (!canBuildSuv(t)) return SUV_WORDS.need(parts);
  offer(SUV_WORDS.title, SUV_WORDS.OFFER, SUV_WORDS.have(parts), SUV_WORDS.GIVE, () => {
    const got = buildSuv(theTrip()!);
    if (!got) return;
    saveTrip(got);
    build();
  });
  return null;
}

/** It's done: its card, and then a word for the old one. */
export function showSuv(onClose: () => void) {
  const t = theTrip()!;
  const night = isNight(t.half);
  const paint = (g: Ctx, p: Palette) => (g.translate(2, 27), g.scale(0.62, 0.62), paintSuv(g, p, t.fitted, undefined, false, false));
  itemCard({ ...SUV_WORDS.CARD, paint }, night, () => speak(SUV_WORDS.BYE.title, SUV_WORDS.BYE.lines, night, onClose, SUV_WORDS.BYE.last));
}

/** Whether you're all ready to get in. */
export function askIn(go: () => void) {
  const close = panel(SUV_WORDS.title, el('p', { text: SUV_WORDS.IN.text }), button(SUV_WORDS.IN.go, () => {
    close();
    go();
  }), button('Not yet', () => close(), 'plain'));
}

type InCar = 'dad' | 'radio' | 'wren' | 'moose' | 'cumin';
/** Everybody is in. Dad is on the radio, and Wren turns the key. It's saved as it clicks, and the list of goals comes up after it. */
export function tryKey(onClose: () => void) {
  const { name, half } = theTrip()!;
  const his = (said: (typeof CANOE)[number]): Line<InCar> => {
    if (typeof said === 'string') return { who: 'dad', text: said.replace('{name}', name), does: () => play('crackle') };
    if ('replies' in said) return { who: 'dad', line: 'line' in said ? said.line : said.moose, replies: said.replies.map(({ say, back }) => ({ say, back: back.map(his) })) };
    return { who: 'moose', text: said.moose };
  };
  const click: Line<InCar> = { who: 'radio', text: AFTER.CLICK, does: () => {
    play('click');
    music(null); // it's very quiet
    saveTrip(turnKey(theTrip()!) ?? theTrip()!);
  } };
  converse<InCar>(SUV_WORDS.title, { dad: DAD, radio: SILENT, wren: WREN, moose: MOOSE.person, cumin: CUMIN.person }, [...CANOE.map(his), click, ...AFTER.lines], isNight(half), () => openMilestones(undefined, { tip: AFTER.TIP, onClose }));
}

/** It goes, and everybody has something to say about it. Then the list of goals. */
export function itRuns(onClose: () => void) {
  converse<'wren' | 'moose' | 'cumin' | 'dad'>(SUV_WORDS.title, { wren: WREN, moose: MOOSE.person, cumin: CUMIN.person, dad: DAD }, SOLAR_WORDS.lines.map((l) => (l.who === 'dad' ? { ...l, does: () => play('crackle') } : l)), isNight(theTrip()!.half), () => openMilestones(undefined, { tip: SOLAR_WORDS.TIP, onClose }));
}

/** Her whole pitch, to her first yes. Then you know what's behind the gate. */
export function playPitch(her: Person, onClose: () => void) {
  const night = isNight(theTrip()!.half);
  converse(PITCH.title, { her }, PITCH.lines, night, () => {
    saveTrip(hearPitch(theTrip()!) ?? theTrip()!);
    itemCard({ ...PITCH.CARD, paint: paintYes }, night, onClose);
  });
}

/** A sheet of paper with one word on it, and a sun. */
function paintYes(g: Ctx, p: Palette) {
  g.save();
  g.rotate(-0.06);
  box(g, 'rgba(47,38,53,.3)', -24, -28, 52, 62, 2);
  box(g, '#fffaf0', -27, -31, 52, 62, 2);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; line(g, p.gold, 2.4, () => { g.moveTo(-1 + Math.cos(a) * 10, -17 + Math.sin(a) * 10); g.lineTo(-1 + Math.cos(a) * 13.5, -17 + Math.sin(a) * 13.5); }); }
  dot(g, p.gold, -1, -17, 7.5);
  g.font = '800 19px Jost, Futura, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = p.red;
  g.fillText('YES', -1, 8);
  line(g, '#8d97a5', 1.6, () => { g.moveTo(-18, 19); g.lineTo(6, 19); g.moveTo(-18, 24); g.lineTo(13, 24); });
  g.restore();
}
