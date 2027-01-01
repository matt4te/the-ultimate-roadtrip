// What the camp and the town share: the header with your day and your things, and the menu.
import type Phaser from 'phaser';
import { openBackup } from './backup.ts';
import { openMilestones } from './milestones.ts';
import { noteButton } from './notes.ts';
import { knowsGoals } from './rules/calls.ts';
import { dayNumber, isNight } from './rules/camp.ts';
import { goalsDone, hasOpened, milestones, roadOpen } from './rules/milestones.ts';
import { musicOn, practising, soundOn, theTrip, whereYouAre } from './save.ts';
import { switchMusic, switchSound } from './sound.ts';
import { button, el, panel, panelOpen } from './ui.ts';

export function tripHead(scene: Phaser.Scene, title: string, kind = '') {
  const { half, stash } = theTrip()!;
  return el('div', { class: `head ${kind}` },
    el('div', {}, el('strong', { text: title }), el('span', { text: `Day ${dayNumber(half)} · ${isNight(half) ? 'Night' : 'Daytime'}${practising ? ' · practice' : ''}` }),
      el('span', { text: `Food ${stash.food} · Scrap ${stash.scrap} · Parts ${stash.parts}` })),
    el('button', { class: 'menu', text: 'Menu', click: () => tripMenu(scene) }));
}

/** What every menu during play has: sound and music, and a note for the playtest. */
export function soundSwitch() {
  const one = (name: string, on: () => boolean, flip: () => void) => {
    const words = () => `${name}: ${on() ? 'on' : 'off'}`;
    const b = button(words(), () => {
      flip();
      b.textContent = words();
    }, 'gold');
    return b;
  };
  const both = document.createDocumentFragment();
  both.append(el('div', { class: 'switches' }, one('Sound', soundOn, switchSound), one('Music', musicOn, switchMusic)), noteButton());
  return both;
}

function tripMenu(scene: Phaser.Scene) {
  if (panelOpen()) return;
  const trip = theTrip()!;
  const close = panel('Menu', el('p', { text: practising ? 'This is a practice link: nothing you do here is saved.' : 'Your trip saves itself after every step.' }),
    button('Keep going', () => close()),
    knowsGoals(trip) ? button(`Road out: ${hasOpened(trip) ? 'open' : roadOpen(trip) ? 'ready' : `${goalsDone(trip)}/${milestones(trip).length}`}`, () => {
      close();
      openMilestones();
    }, 'gold') : null,
    soundSwitch(),
    button('Backup code', () => {
      close();
      openBackup(() => scene.scene.start(whereYouAre()));
    }, 'gold'),
    button('Title screen', () => scene.scene.start('title'), 'plain'));
}
