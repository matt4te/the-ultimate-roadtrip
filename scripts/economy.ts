// npm run economy (or npm run economy 200, or npm run economy 40 bend for one town): a clumsy bot plays whole towns, for balancing. It raids by day and by night, taking the two sites in turns,
// and says after how many raids the vehicle, the food and the scrap for the road are there. `raids`: it only raids. `shop`: it buys the food it's short of, and sells spare parts.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { CAR_JOBS, FITTINGS, REPAIRS } from '../src/rules/bike.ts';
import { TOWNS } from '../src/rules/journey.ts';
import { SWAP_SCRAP, WARES } from '../src/rules/shop.ts';
import { RAID_FOOD, tierFor } from '../src/rules/trip.ts';
import type { Site } from '../src/rules/sites.ts';
import { RECIPES } from '../src/rules/bench.ts';
import { FAVORS, FAVOR_IDS, type Favor } from '../src/rules/favors.ts';
import { LESSONS, type Lesson } from '../src/rules/lessons.ts';
import { play } from './bot.ts';
import { LIST } from '../src/rules/wren.ts';
import { FIRST_FOOD, STILL_PARTS } from '../src/rules/still.ts';
import { SOLAR_PARTS, SOLAR_SCRAP, SUV_PARTS } from '../src/rules/suv.ts';

const sum = (l: readonly { parts: number }[]) => l.reduce((n, o) => n + o.parts, 0);
const PARTS = [sum(REPAIRS), sum(CAR_JOBS), FITTINGS.seat.parts, LIST * 2 + FITTINGS.sidecar.parts, STILL_PARTS, SUV_PARTS + SOLAR_PARTS]; // what has to be built in each town. In Portland it's Wren's bike, over two visits, and the sidecar. In Bend it's the still, and in Burns the SUV and its solar sidecar
// What Wren's upgrades take on top, from Bend on
const BETTER = (id: 'scrap' | 'parts') => RECIPES.reduce((n, r) => n + ('better' in r ? (r.cost[id] ?? 0) : 0), 0);
const N = Number(process.argv[2]) || 100;
const MOST = 40;
const FROM = Number(process.env.FROM) || 0; // to split a long run into parts: FROM=50 starts at the 51st

const ONE = process.argv[3]?.toLowerCase(); // only that town
// Without one, each town runs in a process of its own, all at once, and they're printed in order
if (!ONE) for (const said of TOWNS.map(({ name }) => promisify(execFile)(process.execPath, [process.argv[1], String(N), name]))) process.stdout.write((await said).stdout);
TOWNS.forEach(({ name, goals, raids: open, supplies: road }, town) => {
  if (ONE !== name.toLowerCase()) return;
  if (!open.length || PARTS[town] === undefined) return; // no raids there yet, or nothing to build with what they bring
  const quest = goals.includes('newcar'); // Burns: only the dance hall is open until the SUV is built, and then the solar sidecar takes scrap as well
  const supplies = town === 4 ? { ...road, food: road.food + FIRST_FOOD } : quest ? { ...road, scrap: road.scrap + SOLAR_SCRAP } : road; // what the fuel is brewed from
  if (town === 4) console.log(`          (Bend: ${FIRST_FOOD} food for the fuel are on top of the road's. Both of Wren's upgrades take ${BETTER('scrap')} scrap and ${BETTER('parts')} parts on top)`);
  const at = { parts: [] as number[], food: [] as number[], scrap: [] as number[], shop: [] as number[], left: [] as number[] };
  const steps = { key: [] as number[], suv: [] as number[], panel: [] as number[], solar: [] as number[] };
  const per = { parts: 0, food: 0, scrap: 0, string: 0, home: 0, n: 0 };
  for (let k = 0; k < N; k++) {
    const have = { food: 3, scrap: 0, parts: 0 };
    const won: Partial<Record<Site, number>> = {};
    const got: Partial<Record<keyof typeof steps, number>> = {};
    const when: Partial<Record<keyof typeof at, number>> = {};
    // The items it learns by using, newest first. What a shop sells as if it's bought after the first raid or the second, which is the most it can bring. LESSONS=none: without them
    const learned: Lesson[] = [];
    const brought: Favor[] = []; // everybody has asked after the first raid. FAVORS=none: without them
    const due = (n: number, site: Site, night: boolean) => {
      if (process.env.LESSONS === 'none' || town < 4) return undefined;
      const ready: Partial<Record<Lesson, boolean>> = town === 4 ? { alarm: true, foam: !!won.brewery && site !== 'brewery', bell: n > 1, rocket: have.parts >= STILL_PARTS, toy: have.parts >= STILL_PARTS } : { fire: night, cans: n > 1, yoyo: n > 1, foil: n > 2, flash: n > 1 };
      return LESSONS.filter((id) => ready[id] && !learned.includes(id)).at(-1);
    };
    for (let n = 1; n <= MOST && Object.keys(when).length < 4; n++) {
      const site = quest && !got.suv ? 'dance' : open[n % open.length];
      const night = ((n + (n >> 1)) & 1) === 1;
      const lesson = due(n, site, night);
      const favor = n > 1 && process.env.FAVORS !== 'none' ? FAVOR_IDS.find((id) => FAVORS[id].site === site && !brought.includes(id)) : undefined;
      const { r } = play((k + FROM) * 1000 + n, night, 'clumsy', tierFor(won[site] ?? 0, site), site, { ...(quest ? { carkey: site === 'dance' && !got.key, panel: site === 'farm' && !got.panel, string: night ? 2 : 1, ...(lesson ? { lesson } : {}) } : lesson ? { lesson } : {}), ...(favor ? { favor } : {}) });
      if (lesson && r.cupboard!.past) learned.push(lesson);
      have.food = Math.max(0, have.food - RAID_FOOD);
      per.n++;
      if (r.over === 'left') {
        per.home++;
        won[site] = (won[site] ?? 0) + 1;
        for (const l of r.bag) have[l]++, per[l]++;
        per.string += r.gotString;
        if (favor && r.gotFavor) brought.push(favor), have[FAVORS[favor].pays.what] += FAVORS[favor].pays.n;
        if (r.gotCarKey) got.key ??= n;
        if (r.gotPanel) got.panel ??= n;
      }
      if (quest) {
        if (got.key && have.parts >= SUV_PARTS) got.suv ??= n;
        if (got.panel && have.parts >= PARTS[town] && have.scrap >= SOLAR_SCRAP) got.solar ??= n;
      }
      if (have.parts >= PARTS[town]) when.parts ??= n;
      if (have.food >= supplies.food) when.food ??= n;
      if (have.scrap >= supplies.scrap) when.scrap ??= n;
      const spare = have.scrap + Math.max(0, have.parts - PARTS[town]) * SWAP_SCRAP - supplies.scrap - Math.max(0, supplies.food - have.food) * WARES.food.scrap;
      if (have.parts >= PARTS[town] && spare >= 0 && (!quest || got.panel) && when.shop === undefined) when.shop = n, at.left.push(spare);
    }
    for (const id of ['key', 'suv', 'panel', 'solar'] as const) steps[id].push(got[id] ?? MOST);
    for (const id of ['parts', 'food', 'scrap', 'shop'] as const) at[id].push(when[id] ?? MOST);
  }
  const mid = (l: number[]) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)];
  const mean = (n: number) => (n / per.n).toFixed(1);
  console.log(`${name.padEnd(9)} a raid brings ${mean(per.parts)} parts, ${mean(per.food)} food (before the ${RAID_FOOD} it costs), ${mean(per.scrap)} scrap, home ${Math.round((100 * per.home) / per.n)}%. Raids until: parts ${mid(at.parts)}, food ${mid(at.food)}, scrap ${mid(at.scrap)}, everything with the shop's help ${mid(at.shop)} (${mid(at.left)} scrap over)`);
  const spread = (l: number[]) => `${mid(l)} (${l[Math.floor(l.length * 0.1)]} to ${l[Math.floor(l.length * 0.9)]})`; // and for eight in ten
  if (quest) console.log(`          (${name}, step by step: the key ${spread(steps.key)}, the SUV ${spread(steps.suv)}, the panel ${spread(steps.panel)}, the solar sidecar ${spread(steps.solar)}, and ready to go ${spread(at.shop)}. ${mean(per.string)} string a raid, once you've taken your first)`);
});
