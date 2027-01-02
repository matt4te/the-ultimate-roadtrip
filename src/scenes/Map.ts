// The map: where you are, what's next, and how far it is to Dad. The ride to the next town starts here. It isn't a place you stay, so the save still says you're in town.
import Phaser from 'phaser';
import { copyReminder } from '../backup.ts';
import { grain, paintBike, paintMooseInBasket, palette, sheet } from '../art.ts';
import { WARNINGS } from '../favors.ts';
import { tripHead } from '../hud.ts';
import { paintCloud, paintCountry, paintMap, paintPin, projection } from '../map-art.ts';
import { MOOSE } from '../moose.ts';
import { talk } from '../people.ts';
import { CAR_JOBS, REPAIRS } from '../rules/bike.ts';
import { isNight } from '../rules/camp.ts';
import { favorWarning } from '../rules/favors.ts';
import { HOME, miles, placeAfter, TOWNS, type Place } from '../rules/journey.ts';
import { postcard } from '../rules/postcards.ts';
import { hasOpened, roadOpen } from '../rules/milestones.ts';
import { canRide, partsFetch, partsKept, ride, waitsForTown } from '../rules/travel.ts';
import { towed } from '../rules/still.ts';
import { sawTips } from '../rules/tips.ts';
import { askedToLeave } from '../practice.ts';
import { change, saveTrip, theTrip, whereYouAre } from '../save.ts';
import { music } from '../sound.ts';
import { paintTowed, puff, TOW_BACK, TOW_TOP } from '../still-art.ts';
import { paintYourCar } from '../suv-art.ts';
import { LOOKS } from '../towns/index.ts';
import { dealPostcard } from '../postcards.ts';
import { button, el, panel, panelOpen, setNight, show, tapSpot } from '../ui.ts';

export class RoadMap extends Phaser.Scene {
  constructor() {
    super('map');
  }

  create() {
    const trip = theTrip();
    if (!trip) return void this.scene.start('title');
    const night = isNight(trip.half);
    const p = palette(night);
    setNight(night);
    music('town', night);
    const here = TOWNS[trip.town];
    const back = () => void this.scene.start(whereYouAre());

    const head = tripHead(this, 'The map', 'poster');
    const country = sheet(104, 66, 3, (g) => paintCountry(g, 104, 66, p, here));
    country.setAttribute('aria-hidden', 'true');
    const far = Math.round(miles(here, HOME) / 10) * 10;
    const strip = el('div', { class: 'card home' }, country,
      el('p', {}, el('strong', { text: `${far.toLocaleString('en-US')} miles` }), el('span', { text: 'home to Dad, as the crow flies' })),
      button('Back', back, 'gold'));
    show(head, strip);

    // ---- The picture: a framed map between the header and the strip ----
    const { width: w, height: h } = this.scale;
    const u = w / this.scale.displaySize.width; // a screen pixel
    const x = 14 * u;
    const y = (head.getBoundingClientRect().bottom + 10) * u;
    const [fw, fh] = [w - 2 * x, (strip.getBoundingClientRect().top - 10) * u - y];
    const { at } = projection(x, y, fw, fh, trip.town);
    const spot = (t: Place) => at(t.lat, t.lon);
    const next = placeAfter(trip.town);
    const near: Place[] = [...TOWNS.slice(0, trip.town + 1), ...(next ? [next] : [])].filter((t) => spot(t)[1] > y + 20 * u && spot(t)[0] > x); // the ones after that stay a surprise
    const [hx, hy] = spot(here);
    const [rx, ry] = spot(TOWNS[1]); // where it rains
    const paint = (key: string, c: HTMLCanvasElement) => {
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, c);
      return key;
    };
    this.cameras.main.setBackgroundColor(night ? p.sky[0] : p.sky[4]);
    this.add.image(0, 0, paint('map', sheet(w, h, 1, (g) => {
      g.fillStyle = night ? p.sky[0] : p.sky[4];
      g.fillRect(0, 0, w, h);
      paintMap(g, x, y, fw, fh, u, p, night, trip.town);
      for (const t of near) paintPin(g, ...spot(t), u, p, t === here);
      grain(g, w, h);
    }))).setOrigin(0);

    const cloud = !near.includes(TOWNS[1]) ? null : this.add.image(rx + (here === TOWNS[1] ? -36 : 34) * u, ry - 26 * u, paint('cloud', sheet(50, 44, 1.1 * u, (g) => {
      g.translate(25, 20);
      paintCloud(g, p);
    })));
    if (cloud) this.tweens.add({ targets: cloud, x: cloud.x + 8 * u, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const driving = trip.town > 0 && trip.car >= CAR_JOBS.length;
    const tow = driving ? towed(trip) : null;
    const behind = tow ? TOW_BACK : 60; // how far the picture reaches behind the middle of the car
    const bike = this.add.image(hx + (tow ? 77 : driving ? 42 : 34) * u, hy - 4 * u, paint('rider', driving ? sheet(behind + 70, 144, 0.5 * u, (g) => {
      g.translate(behind, 122); // room for Wren, up on the sidecar
      if (tow) paintTowed(g, p, tow);
      paintYourCar(g, p, trip, undefined, true);
    }) : sheet(60, 70, 0.8 * u, (g) => {
      g.translate(30, 40);
      paintBike(g, p, REPAIRS.length);
      paintMooseInBasket(g, p);
    }))).setOrigin(driving ? (behind + 5) / (behind + 70) : 0.5, driving ? 95 / 144 : 0.5);
    this.tweens.add({ targets: bike, y: bike.y - 4 * u, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (tow?.fire && !matchMedia('(prefers-reduced-motion: reduce)').matches) this.time.addEvent({ delay: 900, loop: true, callback: () => puff(this, bike.x + (TOW_TOP.x - 5) * 0.5 * u, bike.y + (TOW_TOP.y + 27) * 0.5 * u, 1.8 * u, -(4 + Math.random() * 7) * u, -14 * u) });

    // ---- What there is to tap: the towns ----
    const names = near.map((t) => {
      const i = t === next ? trip.town + 1 : TOWNS.findIndex((o) => o === t);
      const [tx, ty] = spot(t);
      return tapSpot(waitsForTown(trip, i) ? `${t.name} · not open yet` : t.name, { x: tx / u - 55, y: ty / u - 30, w: 110, h: 70 }, () => {
        if (panelOpen()) return;
        if (waitsForTown(trip, i) && (roadOpen(trip) || hasOpened(trip))) this.notYet(i);
        else if (i === trip.town || !canRide(trip, i)) back();
        else this.offer(i);
      });
    });
    show(...names, head, strip);
    // A name near the edge moves over, to stay inside the frame
    const [left, right] = [x / u + 8, (x + fw) / u - 8];
    for (const b of names) {
      const r = b.querySelector('span')!.getBoundingClientRect();
      const over = Math.max(0, left - r.left) - Math.max(0, r.right - right);
      if (over) b.style.left = `${parseFloat(b.style.left) + over}px`;
    }
    if (askedToLeave && next && !panelOpen()) waitsForTown(trip, trip.town + 1) ? this.notYet(trip.town + 1) : this.leave(trip.town + 1);
  }

  // First drafts of these lines: Matt hasn't approved them yet
  /** You've done all it takes, but the game stops here for now. */
  private notYet(to: number) {
    const { name } = TOWNS[theTrip()!.town];
    const next = placeAfter(to - 1)!.name;
    const close = panel(next,
      el('p', { text: `You've done everything ${name} asked of you. The road to ${next} opens in a later version, and your trip will carry on from right here.` }),
      el('p', { text: `Until then you can keep raiding in ${name}. The food and scrap you find will come along.` }),
      copyReminder(), // no postcard yet, which has it otherwise
      button('Got it', () => close()));
  }

  /** Off you go. The first time, with the postcard of the town you're leaving. */
  private leave(to: number) {
    const trip = theTrip()!;
    const there = ride(trip, to);
    if (!there) return;
    const first = there.reached > trip.reached;
    const go = () => {
      saveTrip(there); // before the ride: closing the game on the way only skips it
      show(); // nothing left to tap on the way
      this.cameras.main.fadeOut(350, 21, 18, 40);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => (first && LOOKS[to].ride ? this.scene.start('ride') : this.scene.start('camp', { news: LOOKS[to].arrive, settle: first })));
    };
    if (!first) return go();
    dealPostcard(postcard(there, trip.town), go); // closing the game here leaves you in the town
  }

  private offer(to: number) {
    const trip = theTrip()!;
    const { name, raids } = TOWNS[to];
    const forward = to > trip.town;
    const { parts } = trip.stash;
    const kept = partsKept(trip);
    // Moose, once: a favor you leave behind is lost
    const warning = forward ? favorWarning(trip) : null;
    const moose = warning ? talk(MOOSE.person, isNight(trip.half)) : null;
    if (warning) moose!.say(WARNINGS[warning]);
    /** Either button is an answer. Closing the game isn't, so then he says it again. */
    const answer = () => {
      close();
      if (warning) change({ tips: sawTips(theTrip()!, ['favors']) });
    };
    const close = panel(name,
      el('p', { text: forward ? (LOOKS[to].pitch ?? '') : `Back to ${name}, for now. Once ${TOWNS[trip.town].name} has raids, the road only goes forward.` }),
      el('p', { text: 'The ride takes half a day. Everything you have comes along.' }),
      forward && parts ? el('p', { text: !kept ? `Except your ${parts === 1 ? 'spare part' : `${parts} spare parts`}: you trade ${parts === 1 ? 'it' : 'them'} for ${partsFetch(trip)} scrap on the way.`
        : kept === parts ? `Your ${parts === 1 ? 'spare part rides' : `${parts} spare parts ride`} along on the roof rack.`
        : `But your roof rack only holds ${kept} of your ${parts} spare parts. You trade the ${parts - kept === 1 ? 'other one' : `other ${parts - kept}`} for ${partsFetch(trip)} scrap on the way.` }) : null,
      forward && !raids.length ? el('p', { class: 'note', text: "There's nothing to raid there yet, so you can ride back whenever you like." }) : null,
      moose?.row ?? null,
      button(`Ride to ${name}`, () => {
        answer();
        this.leave(to);
      }), button('Not now', answer, 'plain'));
  }
}
