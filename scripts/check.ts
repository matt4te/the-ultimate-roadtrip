// npm run check: tests the rules (src/rules) without a screen. It also runs as part of every build.
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { besideThing, bikeOff, DIRS, dayNumber, fair, isNight, isUsable, keepBack, makeCamp, pathTo, reachable, seedForTrip, STEP, step, thingAt, USABLES } from '../src/rules/camp.ts';
import { ALL_CALLS, FREE, goalsCall, hear, HEARD, holds, knowsGoals, nextCall, onRadio, signWaits, townWaits, tuneIn } from '../src/rules/calls.ts';
import { CAR_JOBS, fit, fitterIn, FITTINGS, fittingsOf, fittingState, helmetOn, jobsOf, mechanicIn, nextRepair, partsToGo, repair, REPAIRS, repairState } from '../src/rules/bike.ts';
import { dice } from '../src/rules/dice.ts';
import { builtYou, canFeed, canGrow, canTalk, closer, feed, headStart, HEATER_PUSH, HELMET_PUSH, isReady, isTested, leftFor, leftTonight, levelUp, LIKED, needed, newFriend, nextTalk, readFriend, talked, TOP, type Friend } from '../src/rules/friends.ts';
import { AFTER_DRIVE } from '../src/talks/drive.ts';
import { beaverAt, casts, CLEAR, CLOSE, COURSES, drive, EDGE, falling, gapAt, inPuddle, isLoot, LANES, layRoad, letThrough, lineAt, lineOn, REACH, rideMood, roofing, setOff, SPEED, stretches, stretchOf, talkAt, trickAt, unload, where, windAt } from '../src/rules/drive.ts';
import { postcard, postcards } from '../src/rules/postcards.ts';
import { daysLate, hasTape, lateFee, tapeAt } from '../src/rules/tape.ts';
import { hasStreet, HOME, LAST_OPEN, miles, placeAfter, TOWNS } from '../src/rules/journey.ts';
import { CHOICES, CLOTH, HAIR, HEROES, offered, PANTS_COLORS, PARTS, PIECES, readLook, shuffled } from '../src/rules/look.ts';
import { allDone, canFinish, canPack, endOfTheRoad, goalsDone, hasOpened, milestones, pack, roadOpen } from '../src/rules/milestones.ts';
import { play, withWren } from './bot.ts';
import { EXTRA_CASTS, foamNews, giftWaits, hasBench, haveOf, make, MAX_GADGETS, onBench, pairOf, recipeFor, RECIPES, recipeState, shortOf, STUFF, takeGift } from '../src/rules/bench.ts';
import { BREW_FOOD, brew, buildStill, FIRST_FOOD, pour, shelfFull, STILL_PARTS, stillState, towed } from '../src/rules/still.ts';
import { KETTLE_WORDS, STILL_WORDS } from '../src/talks/still.ts';
import { BREWERY, BREWERY_CARD, KETTLE, ON_KETTLE } from '../src/brewery.ts';
import { FARM, FARM_CARD, PANEL } from '../src/farm.ts';
import { CARKEY, DANCE_CARD, HALL, TITLES as SONG_TITLES } from '../src/dance.ts';
import { beatAt, canDance, DANCE, dancing, isStep, minds, onFloor, SONGS, unminded, wayAhead } from '../src/rules/dance.ts';
import { beside as nextTo, quietWay } from '../src/rules/line.ts';
import { afterwards, dozing, inBed, shadeOf, warmOf, wouldMove } from '../src/rules/farm.ts';
import { covered, flows, foamy, leftOf, next as nextFoam, SPREAD, SQUIRT, STAYS } from '../src/rules/foam.ts';
import { canPull, cantSpread, inviting, LEASHED } from '../src/rules/foil.ts';
import { SHOP_REMINDER } from '../src/talks/shop.ts';
import { enterShop, remindsOfShop, shopWaits } from '../src/rules/shop.ts';
import { inEarshot, inFront, lessonFor, LESSONS, STAYS_PUT, type Lesson } from '../src/rules/lessons.ts';
import { FAVORS, favorAt, favorFor, FAVOR_IDS, FAVOR_STEPS, favorWaits, favorWarning, giveFavor, hearFavor, readFavors } from '../src/rules/favors.ts';
import { AIM_FLASH, KNOCKS, LESSON_WORDS, PAST } from '../src/lessons.ts';
import { BLIND, canFlash, canSling, firelit, FLASH_RANGE, HEAR_RATTLE, RATTLES, THROWS } from '../src/rules/gadgets.ts';
import { stringHere, stringNews, stringWaits, STRING_TOWN, takeString } from '../src/rules/bench.ts';
import { BUZZ, canDrive, canLaunch, cantUse, clipOn, clockAt, GADGETS, HEAR_BANG, HEAR_JINGLE, HEAR_TOY, isAimed, JINGLES, noGadgets, RINGS, TICKS, toyWay, wouldCome, wouldFollow } from '../src/rules/gadgets.ts';
import { BELT_CARD, CLANKING, handLine, loopLine, loopName, PACK, POLING } from '../src/talks/pack.ts';
import { brings, handsOf, hasPick, holdThis, LOOPS, loopsOf, MAX_LOOPS, needsBelt, packs, pickOf, readPacks, toggleLoop } from '../src/rules/pack.ts';
import { BENCH, BETTER_WORDS, GADGET_WORDS, NOT_YET, ON_RAID as BENCH_RAID, bringing } from '../src/talks/bench.ts';
import { act, BAG, canReach, chokes, clearLine, COLS, DRIZZLE, fairRaid, flood, HEARTS, idx, isAct, lit, newRaid, POLES, POUR, pouring, PRY, rain, RAID_RULES, replay, same, search, stacks, steps, SAW_LOADS, SAW_TURNS, searchable, spot, tileAt, WARNING, watched, wayTo, type Act, type Loot, type Raid, type Setup } from '../src/rules/raid.ts';
import { BLINK, canGift, flees, groaner, inBasket, restsAt, seat, seesMoose, WON_OVER, type Cat } from '../src/rules/moose.ts';
import { canCharge, canRun, FLAT, houndHere, lane, type Hound } from '../src/rules/hound.ts';
import { BOLT, canFetch, FETCH, inPack, palHere, senses } from '../src/rules/pal.ts';
import { figureAt, grabs, HEAR_TOPPLE, reach, WHISTLE_TESTS, type Figure } from '../src/rules/figures.ts';
import { keeper, tug, CALM, CHASE, dogSeat, ring, ringSafe, YOURS } from '../src/rules/cumin.ts';
import { ASIDE, baits, canToss, comers, HEAR_BARK, lionAt, MEAL, touchy, type Lion } from '../src/rules/lions.ts';
import { scavenge, underTheSeats } from '../src/rules/scavenge.ts';
import { buy, CRATES, HEADS, inCrate, hearOf, isGear, knows, newGoods, OWN, stallOf, stockOf, SWAP_SCRAP, WARES, wareState, type Ware } from '../src/rules/shop.ts';
import { canCast, CASTS } from '../src/rules/rod.ts';
import { HEAR_ROLL, OPPOSITE, pulling, pushing, rollerAt, wayRolling } from '../src/rules/rolling.ts';
import { armed, guardOf, trapAt } from '../src/rules/traps.ts';
import { beam, front, HEAR_TV, HOPES, press, REWIND, seated, seats, TAPE, tvAt, watching } from '../src/rules/tvs.ts';
import { SITES, type Site } from '../src/rules/sites.ts';
import { asleepOnBook, hasBook } from '../src/rules/book.ts';
import { lying, turns } from '../src/rules/street.ts';
import { hasQueued, newLoot, sawTips, TIPS, wantsTip } from '../src/rules/tips.ts';
import { bed, DAWN, heap, HOURS, inShade, isShaded, onRoad, ROAD, SLEEPERS, sunny } from '../src/rules/billboard.ts';
import { DAY as SHADE_DAY, NIGHT as SHADE_NIGHT } from '../src/talks/billboard.ts';
import { allGone, atSign, GAP, goingRound, goOn, hasRoom, letGo, OUT } from '../src/rules/roundabout.ts';
import { canRide, canRideBack, firstMorning, firstNight, partsFetch, partsKept, RACK_HOLDS, ride, waitsForTown } from '../src/rules/travel.ts';
import { campOf, chargesTonight, cleanName, comeBack, DEFAULT_NAME, GEAR, kitOf, makeCode, mateOf, matesOf, newTrip, openRaid, readCode, readTrip, MAX_HEADS, MAX_SETS, MAX_SPARE, setOut, sleep, SLEEP_FOOD, tierFor, winsAt, type RaidLog, type Trip } from '../src/rules/trip.ts';
import { inTurn, LONG, moodOf, recap, SHORT } from '../src/rules/recap.ts';
import { AFTER, ALONE } from '../src/talks/recap.ts';
import { callFor, CANOE, CANOE_END, GOALS, type Said } from '../src/talks/dad.ts';
import { AFTER as AFTER_CLICK, PITCH, SOLAR_WORDS, SUV_WORDS } from '../src/talks/suv.ts';
import { buildSuv, canBuildSuv, canGetIn, carGoes, hearPitch, isQuiet, keyHome, panelLeans, pitchWaits, siteOpen, SOLAR_PARTS, SOLAR_SCRAP, SUV_PARTS, turnKey } from '../src/rules/suv.ts';
import type { Lately } from '../src/towns/index.ts';
import { hasCard, POSTCARDS } from '../src/talks/postcards.ts';
import { INTRO } from '../src/talks/intro.ts';
import { perform, REGIONS, tuneFor, TUNES, type Mood, type Tune } from '../src/tunes.ts';
import * as dogTalk from '../src/talks/cumin.ts';
import * as wrenTalk from '../src/talks/wren.ts';
import { morning, STRIP } from '../src/talks/left.ts';
import { LEFT, LEVELS, STORIES, TALKS } from '../src/talks/moose.ts';
import { SCENES } from '../src/talks/together.ts';
import { ERRANDS, WAITS as WRENCH_WAITS } from '../src/talks/errands.ts';
import { byWren, ERRAND_LEVELS, errandDue, ranErrand } from '../src/rules/errands.ts';
import { benchAt, blame, canHand, elbowRoom, GRADES, inHerWay, KEEP_OFF, lineLeft, LIST, OVERTIME_TIER, owed, RIDDEN, WORK, workbenchAt } from '../src/rules/wren.ts';
import { nearness, sawScene, SCENE_EVERY, sceneDue, sitBy } from '../src/rules/together.ts';

/** That Burns' new car won't start is a surprise: what you read before it does may have none of these. */
const GIVEAWAY = /batter|solar|panel|\bpower|\bfarm|charg|won't start/i;

const roll = (seed: number, name: string) => Array.from({ length: 5 }, ((d) => () => d.next())(dice(seed, name)));
assert.deepEqual(roll(7, 'a'), roll(7, 'a'), 'the same seed rolls the same');
assert.notDeepEqual(roll(7, 'a'), roll(8, 'a'), 'another seed rolls something else');
assert.notDeepEqual(roll(7, 'a'), roll(7, 'b'), 'another name rolls something else');

const seen = new Set<string>();
let beside = 0;
let bikes = 0;
for (const [town, { name, shore, vehicle }] of TOWNS.entries())
  for (let seed = 0; seed < 2000; seed++) {
    const c = makeCamp(seed, town);
    assert(fair(c), `${name} ${seed}: everything can be reached`);
    for (const level of [1, 2, 3]) {
      const by = seat(c, c.start, level);
      assert(by && !thingAt(c, by), `${name} ${seed}: Moose has somewhere to sit at level ${level}`);
    }
    const cars = c.cells.flatMap((t, i) => (t === 'car' ? [i] : []));
    assert.equal(cars.length, vehicle === 'bike' ? 0 : 2, `${name} ${seed}: a car, if you find one here`);
    if (cars.length) {
      const tent = c.cells.indexOf('tent');
      const off = Math.min(...cars.map((i) => Math.max(Math.abs((i % c.w) - (tent % c.w)), Math.abs(Math.floor(i / c.w) - Math.floor(tent / c.w)))));
      assert(cars[1] === cars[0] + 1 && Math.floor(cars[0] / c.w) === Math.floor(cars[1] / c.w) && off <= 2, `${name} ${seed}: it stands by the tent, not ${off} away`);
      if (off === 1) beside++;
    }
    if (town) {
      assert(bikeOff(c) < 2.3, `${name} ${seed}: the bike is by the tent, not ${bikeOff(c)} away`);
      if (bikeOff(c) === 1) bikes++;
    }
    for (const u of USABLES) {
      if (u !== 'car') assert.equal(c.cells.filter((t) => t === u).length, u.startsWith('cover') && !TOWNS[town].barn ? 0 : 1, `${name} ${seed}: one ${u}`);
      // Settling in: you can walk up to each thing from the road
      for (const s of besideThing(c, u).slice(0, 1)) assert(pathTo(c, c.start, s), `${name} ${seed}: a way to the ${u}`);
    }
    assert.equal(c.cells.filter((t) => t === 'water').length, shore ? c.w : 0);
    if (town) assert.notDeepEqual(c.cells, makeCamp(seed).cells, 'every town has a camp of its own');
  }
assert(beside > 1900, `the car is nearly always right by the tent, not ${beside} times in 2000`);
assert(bikes > 3800, `the bike is nearly always right beside it, not ${bikes} times in 4000`);
// Forks' camps can't change, so a new trip gets a seed that has it near already
{
  const d = dice(1, 'new trips');
  const seeds = Array.from({ length: 200 }, () => seedForTrip(() => d.below(2 ** 32)));
  for (const seed of seeds) assert(bikeOff(makeCamp(seed)) < 2.3, `Forks ${seed}: the bike is near the tent`);
  assert(new Set(seeds.map((s) => JSON.stringify(makeCamp(s).cells))).size > 190, 'and they still differ');
}
for (let seed = 0; seed < 2000; seed++) {
  const c = makeCamp(seed);
  assert.deepEqual(c, makeCamp(seed));
  seen.add(JSON.stringify(c.cells));
  let at = c.start;
  const d = dice(seed, 'walk');
  for (let i = 0; i < 60; i++) {
    const to = step(c, at, d.pick(DIRS));
    assert.equal(thingAt(c, to.at), null, 'you never stand in something');
    if (to.hit) assert.deepEqual(to.at, at);
    at = to.at;
  }
}
assert(seen.size > 1900, 'camps differ');
assert(isUsable('radio') && !isUsable('tree') && !isUsable(null));
assert.deepEqual([0, 1, 2, 3].map(isNight), [false, true, false, true]);
assert.deepEqual([0, 1, 2, 3].map(dayNumber), [1, 1, 2, 2]);

const trip = { ...newTrip(4, '  Zoë   🐢 ', 99), half: 3 };
assert.equal(trip.name, 'Zoë 🐢');
assert.deepEqual(readCode(makeCode(trip)), trip, 'a backup code gives back the same trip');
assert.deepEqual(readCode(makeCode(trip).replace(/(.{20})/g, '$1\n')), trip, 'even broken over lines');
assert.equal(readCode(makeCode(trip).slice(0, -3)), null, 'half a code is refused');
for (const bad of ['', 'hello', 'ROAD1.x.y', 'a.b.c']) assert.equal(readCode(bad), null);
assert.deepEqual(readTrip({ v: 1, look: 1, name: 'Old', seed: 5, half: 2, at: { x: 4, y: 7 } }), { ...newTrip(1, 'Old', 5), half: 2, calls: { hello: FREE, town0: FREE }, tips: [...TIPS] }, 'a save from before raids still loads');
// Exactly as the game saved it before Forks had a street: nothing may be lost
const beforeTown = { v: 1, look: 3, name: 'Riley', seed: 5, half: 7, at: { x: 4, y: 6 }, stash: { food: 4, scrap: 9, parts: 3 }, wins: 2, raids: 5, raid: null };
const now = { v: 2, look: HEROES[3].look, pack: null, still: false, brewing: null, fueled: false, jars: 0, strung: false, string: 0, carkey: false, suv: false, dead: false, gate: false, panel: false, unlocked: [], shops: [], favors: {}, learned: [] }; // looks were a number before they came in parts
assert.deepEqual(readTrip(beforeTown), { ...beforeTown, ...now, place: 'camp', bike: 0, town: 0, reached: 0, stops: [], car: 0, fitted: [], cumin: 0, wren: 0, handed: false, grade: null, crank: false, kettle: false, packed: false, opened: false, bottles: 0, gear: [], crates: 0, looked: [], rested: false, won: {}, moose: 0, mate: 'moose', calls: { hello: FREE, town0: FREE }, tuned: 0, tips: [...TIPS], foundFood: false, heads: 0, batteries: 0, better: [], gadgets: noGadgets(), gifted: false, scenes: [], errands: [], friends: { moose: newFriend(), cumin: newFriend(), wren: newFriend() } }, 'a save from before the town carries over whole');
const midRaid = { ...beforeTown, raid: { rules: RAID_RULES, seed: 77, night: true, hungry: false, tier: 1, paid: 1, acts: ['N', '.'] } };
assert.deepEqual(readTrip(midRaid), { ...midRaid, ...now, raid: { ...midRaid.raid, site: 'gas' }, place: 'camp', bike: 0, town: 0, reached: 0, stops: [], car: 0, fitted: [], cumin: 0, wren: 0, handed: false, grade: null, crank: false, kettle: false, packed: false, opened: false, bottles: 0, gear: [], crates: 0, looked: [], rested: false, won: {}, moose: 0, mate: 'moose', calls: { hello: FREE, town0: FREE }, tuned: 0, tips: [...TIPS], foundFood: false, heads: 0, batteries: 0, better: [], gadgets: noGadgets(), gifted: false, scenes: [], errands: [], friends: { moose: newFriend(), cumin: newFriend(), wren: newFriend() } }, 'even in the middle of a raid');
assert.equal(readTrip({ ...beforeTown, place: 'town' })!.place, 'town');
assert.equal(readTrip({ ...beforeTown, place: 'moon' })!.place, 'camp');
// Exactly as it was saved before the mechanic: the parts you'd found still count
const beforeMechanic = { ...beforeTown, place: 'town' };
const carried = readTrip(beforeMechanic)!;
assert.deepEqual(carried, { ...beforeMechanic, ...now, bike: 0, town: 0, reached: 0, stops: [], car: 0, fitted: [], cumin: 0, wren: 0, handed: false, grade: null, crank: false, kettle: false, packed: false, opened: false, bottles: 0, gear: [], crates: 0, looked: [], rested: false, won: {}, moose: 0, mate: 'moose', calls: { hello: FREE, town0: FREE }, tuned: 0, tips: [...TIPS], foundFood: false, heads: 0, batteries: 0, better: [], gadgets: noGadgets(), gifted: false, scenes: [], errands: [], friends: { moose: newFriend(), cumin: newFriend(), wren: newFriend() } }, 'a save from before the mechanic carries over whole');
assert.equal(repair({ ...carried, half: 8 })!.stash.parts, 2, 'and its parts pay for repairs');
assert.deepEqual(readCode(makeCode({ ...carried, bike: 2 })), { ...carried, bike: 2 }, 'repairs are in the save and the code');
for (const bike of [-1, 1.5, REPAIRS.length + 1, 'x']) assert.equal(readTrip({ ...beforeTown, bike })!.bike, 0);
for (const bad of [null, 5, 'x', {}, { v: 3 }]) assert.equal(readTrip(bad), null);
assert.deepEqual(readTrip({ v: 1, look: 99, seed: 5, half: -1, at: { x: 0, y: 0 } }), { ...newTrip(0, DEFAULT_NAME, 5), calls: { hello: FREE, town0: FREE }, tips: [...TIPS] }, 'a damaged save is mended');
// Looks, in parts
for (const [i, h] of HEROES.entries()) assert.deepEqual(readTrip({ ...beforeTown, look: i })!.look, h.look, 'a hero from before parts stays the same');
const mine = { hair: 11, hairColor: 6, hat: 2, hatColor: 3, glasses: 2, skin: 7, shirt: 11, pack: 9, pattern: 7, pants: 5, pantsColor: 11, eyes: 5, mouth: 7, cheeks: 6 };
assert.deepEqual(readCode(makeCode(newTrip(mine, 'A', 3)))!.look, mine, 'a mixed look is kept whole');
assert.deepEqual(readLook({ ...mine, hair: 99, hat: -1, skin: 'x' }), { ...mine, hair: 0, hat: 0, skin: 0 }, 'a damaged one is mended');
const rollLook = dice(1, 'looks');
for (let i = 0; i < 500; i++) {
  const l = shuffled(() => rollLook.next());
  assert.deepEqual(readLook(l), l, 'every shuffled look can be drawn');
}
// The hero is a girl with a face. A save from before there were faces, legs and patterns keeps the look it had
const { pattern, pants, pantsColor, eyes, mouth, cheeks, ...eightParts } = mine;
assert.deepEqual(readTrip({ ...newTrip(0, 'A', 3), look: eightParts })!.look, { ...eightParts, pattern: 0, pants: 0, pantsColor: 0, eyes: 0, mouth: 0, cheeks: 0 }, 'a look of eight parts stays the same');
assert.equal(PANTS_COLORS[0][1], '#3b4a63', 'the jeans everyone wore');
assert.deepEqual([HAIR[0], HAIR[5], HAIR[11]], ['Short', 'Bangs', 'Braids'], 'hair keeps its place in the list');
for (let i = 0; i < 500; i++) {
  const l = shuffled(() => rollLook.next());
  assert(PARTS.every((p) => offered(p).includes(l[p])), 'shuffling gives only what the screen offers');
  const later = shuffled(() => rollLook.next(), false, 2);
  assert(PARTS.every((p) => offered(p, 2).includes(later[p])), 'and in the mirror, only pieces of towns you have been to');
  const stranger = shuffled(() => rollLook.next(), true);
  assert.deepEqual(readLook(stranger), stranger, 'and strangers can be drawn too');
}
for (const { town, part, at } of PIECES) {
  assert(town > 0 && at > 0 && TOWNS[town], "each town's piece exists, and none is Forks'");
  assert(!offered(part, town - 1).includes(at) && offered(part, town).includes(at) && offered(part, TOWNS.length).includes(at), 'a piece comes with its town, and stays');
  assert.equal(readLook({ ...mine, [part]: at })[part], at, 'and is kept in the save');
}
for (const p of PARTS) assert.equal(new Set(offered(p, TOWNS.length)).size, offered(p, TOWNS.length).length, 'nothing is offered twice');
assert(PARTS.every((p) => CHOICES[p] > 0) && CHOICES.hatColor <= CLOTH.length);
assert.equal(cleanName('   '), DEFAULT_NAME);
assert.equal([...cleanName('🐢'.repeat(30))].length, 12);


async function sideBySide(names: string[]) {
  const queue = [...names];
  const run = promisify(execFile);
  const worker = async () => {
    for (let name = queue.shift(); name; name = queue.shift()) await run(process.execPath, [process.argv[1], name]);
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, worker));
}

// ---- Raids ----
const open = (t: string) => ['.', ',', 'E', 'c', 'H', 'x', '='].includes(t);
// First, since a plan that isn't fair would have newRaid() looking for ever
for (const [name, { plans }] of Object.entries(SITES))
  for (const { rows } of plans) {
    assert(rows.length === 12 && rows.every((r) => r.length === 9), `${name}: every plan is 9 by 12`);
    assert.deepEqual(chokes([...rows.join('')] as Raid['tiles']), [], `${name}: no plan has a tile where you could be cut off`);
    assert.deepEqual(chokes([...rows.join('').replace(/[KDU]/g, '.')] as Raid['tiles']), [], `${name}: nor with its doors open`);
  }
// Hundreds of layouts for each site take a while, so each site is tested in a process of its own, a few at a time, while the rest goes on here
const only = process.argv[2] as Site | undefined;
const others = only ? null : sideBySide(Object.keys(SITES));
for (const site of only ? [only] : []) {
const layouts = new Set<string>();
for (let seed = 0; seed < 600; seed++) {
  const setup = { seed, night: seed % 2 === 1, hungry: seed % 5 === 0, tier: seed % 3, site, ...(seed % 4 < 3 ? { moose: seed % 4 } : { withMoose: true }), ...(site === 'dance' && seed % 4 ? { carkey: true } : {}), ...(site === 'farm' && seed % 4 ? { panel: true } : {}) };
  const r = newRaid(setup);
  assert(fairRaid(r), `raid ${seed}: fair`);
  const { moose: __, cat: ___, withMoose: _w, ...without } = r;
  const { moose: ____, withMoose: _x, ...nobody } = setup as Setup;
  assert.deepEqual({ ...without, cat: null, pal: null }, newRaid(nobody), 'Moose changes nothing else about a raid');
  assert(!seesMoose(r), 'and you never see him from the start');
  assert.deepEqual(chokes(r.tiles), [], `raid ${seed}: one zombie can never cut you off`);
  const [machine, ...more] = r.tiles.flatMap((t, i) => (t === 'J' ? [i] : []));
  assert(!more.length && r.finds[machine].length === 2 && r.finds[machine][0] === r.finds[machine][1] && flood(r.tiles, [idx(r.at)], () => false).has(machine + 9), `raid ${seed}: one vending machine, with a pair in it, that you can walk up to`);
  assert.equal(r.zombies.filter((z) => z.hat).length, SITES[site].tough ? 1 : 0, 'one hard hat, from the second town on');
  layouts.add(r.tiles.join('') + JSON.stringify(r.finds) + (r.dance ? JSON.stringify(r.zombies.map((z) => z.at)) : ''));
  const all = Object.values(r.finds).flat();
  if (site === 'gas') {
    assert.equal(all.filter((f) => f === 'fuse').length, 1, 'one fuse');
    assert(all.includes('food'));
  } else if (site === 'sawmill') {
    const key = Object.keys(r.finds).find((i) => r.finds[Number(i)].includes('key'))!;
    assert(all.filter((f) => f === 'key').length === 1 && r.tiles[Number(key)] === 's', 'the office key is on a shelf');
    for (const [i, f] of Object.entries(r.finds)) assert(r.tiles[Number(i)] === 'b' || !f.includes('parts'), 'parts are only in the office');
    assert.equal(all.filter((f) => f === 'parts').length, setup.night ? 2 : 1);
    assert(!all.includes('crank') && r.zombies.length >= 3);
    const more = newRaid({ ...nobody, crank: true });
    assert.equal(Object.entries(more.finds).filter(([i, f]) => f.includes('crank') && r.tiles[Number(i)] === 'b').length, 1, 'the crank is in the office, while you need it');
    assert.deepEqual([more.tiles, more.zombies], [r.tiles, r.zombies], 'and changes nothing else');
  } else if (site === 'docks') {
    assert(!all.includes('parts') && all.filter((f) => f === 'food').length >= 3, 'food and scrap, but no parts');
    assert(Object.entries(r.finds).some(([i, f]) => Number(i) >= 63 && f.includes('food')), 'some of it near the road, to toss');
    assert(r.lions.length >= 3 && r.lions.every((l) => same(l.at, l.home) && l.mood === 'asleep'));
    assert.equal(r.tiles.filter((t) => t === 'A').length, 1, 'one boat adrift');
    const around = r.tiles.map((t, i) => (r.lions.some((l) => idx(l.home) === i) ? '~' : t)) as Raid['tiles'];
    assert.deepEqual(chokes(around), [], 'there is always a way round them');
  } else if (site === 'museum') {
    assert.equal(all.filter((f) => f === 'key').length, 1, 'one key');
    for (const [i, f] of Object.entries(r.finds)) assert(r.tiles[Number(i)] === 'F' ? f[0] === 'key' : r.tiles[Number(i)] === 'b' || !f.includes('parts'), 'the key is at the front desk, and parts are only in the cells');
    assert.equal(all.filter((f) => f === 'parts').length, setup.night ? 3 : 2);
    assert(all.includes('food') && r.zombies.length >= 1);
    const real = r.figures.filter((f) => f.real).length;
    assert(real === 2 + (setup.night ? 1 : 0) + Math.min(1, setup.tier) && r.figures.length - real >= 2 && r.figures.every((f) => !f.known), 'some are real, some are wax, and nobody knows which');
    const around = r.tiles.map((t, i) => (figureAt(r, { x: i % 9, y: Math.floor(i / 9) }) ? '#' : t)) as Raid['tiles'];
    assert.deepEqual(chokes(around), [], 'with a way round them all');
    assert(!grabs(r).might.has(idx(r.at)));
  } else if (site === 'bookstore') {
    const parts = Object.entries(r.finds).filter(([, f]) => f.includes('parts')).map(([i]) => r.tiles[Number(i)]).sort();
    assert.deepEqual(parts, setup.night ? ['T', 'b'] : ['b'], 'one part behind a shelf, and by night one up high as well');
    assert.equal(r.tiles.filter((t) => t === 'T').length, 3, 'three high shelves');
    assert(r.rollers.length >= 5 && r.rollers.every((o) => tileAt(r, o.at) === 'U') && r.tiles.filter((t) => t === 'U').length === r.rollers.length);
    assert(all.includes('food') && all.includes('scrap') && r.zombies.length >= 2);
  } else if (site === 'workshop') {
    const lockers = r.tiles.flatMap((t, i) => (t === 'P' ? [i] : []));
    assert.deepEqual([lockers.length, all.filter((f) => f === 'parts').length], [3, setup.night ? 3 : 2], 'three lockers, with the parts');
    assert(lockers.every((i) => r.finds[i].length) && Object.entries(r.finds).every(([i, f]) => r.tiles[Number(i)] === 'P' || !f.includes('parts')));
    assert.deepEqual(r.traps.map((t) => t.kind).sort(), ['bell', 'bell', 'chain', 'chain', 'wheel', 'wheel'], 'six traps, two of each');
    assert(r.traps.every((t) => !t.sprung && tileAt(r, t.at) === '.') && new Set(r.traps.map((t) => idx(t.at))).size === 6);
    assert.deepEqual(lockers.map((i) => guardOf(r, i)?.kind).sort(), ['bell', 'chain', 'wheel'], 'one of each in front of a locker');
    const round = r.tiles.map((t, i) => (armed(r).has(i) || t === 'P' ? '#' : t)) as Raid['tiles'];
    assert(canReach({ tiles: round, at: r.at }), 'and a way to all the rest without stepping in one');
    assert(r.rollers.length >= 2 && r.zombies.length >= 3 && r.tiles.includes('Z'));
  } else if (site === 'video') {
    for (const [i, f] of Object.entries(r.finds)) assert(r.tiles[Number(i)] === 'Q' || !f.includes('parts'), 'parts are only in the returns bins');
    assert.deepEqual([r.tvs.length, r.tiles.filter((t) => t === 'I').length, r.tiles.filter((t) => t === 'Q').length, all.filter((f) => f === 'parts').length], [3, 3, 2, setup.night ? 2 : 1], 'three TVs, and the parts');
    assert(all.includes('food') && r.zombies.length >= 3 && !r.zombies.some(watching));
    const walk = flood(r.tiles, [idx(r.at)], () => false);
    for (const t of r.tvs) {
      const by = DIRS.map((d) => ({ x: t.at.x + STEP[d].x, y: t.at.y + STEP[d].y })).filter((s) => walk.has(idx(s)));
      assert(tileAt(r, t.at) === 'I' && !t.left && seats(r, t).length >= 5 && by.some((s) => !front(r, t).includes(idx(s))), 'room for a crowd, and a side to turn it on from');
    }
  } else if (site === 'brewery') {
    const [back] = r.tiles.flatMap((t, i) => (t === 's' ? [i] : []));
    assert.deepEqual([r.tiles.filter((t) => t === 'X').length, r.tiles.filter((t) => t === 'k').length, all.filter((f) => f === 'parts').length, r.finds[back]], [3, 1, setup.night ? 2 : 1, ['parts']], 'three taps, and a part on the shelf in the back room');
    assert(all.filter((f) => f === 'food').length >= 4 && r.zombies.length >= 3 && !r.foams.length);
    assert(!all.includes('kettle'));
    assert.deepEqual(newRaid({ ...setup, kettle: true }).finds[r.tiles.indexOf('k')], ['kettle', 'scrap'], 'the kettle is on its stand, while you need it');
  } else if (site === 'farm') {
    const door = r.tiles.indexOf('d');
    assert.deepEqual([r.racks.length, r.tiles.filter((t) => t === 'w').length, r.tiles.filter((t) => t === 'h').length, all.filter((f) => f === 'parts').length, r.finds[door]], [3, 3, 3, setup.night ? 2 : 1, seed % 4 ? ['panel', 'scrap'] : ['scrap']], 'three racks, and the panel in the shed');
    assert(all.includes('food') && all.filter((f) => f === 'scrap').length >= 5, 'plenty of scrap');
    const doze = r.zombies.filter((z) => z.bed);
    assert(doze.every(inBed) && doze.length >= 4 && r.zombies.length > doze.length, 'most of them doze');
    assert(doze.some((z) => Math.abs(z.at.x - (door % 9)) + Math.abs(z.at.y - Math.floor(door / 9)) <= 2), 'one so near the door that it would notice you there');
    assert(r.racks.every((k) => (setup.night ? warmOf(r, k).length >= 6 : !k.on && k.panels.length >= 2)) && (!setup.night || r.racks.some((k) => k.on)));
    // Whoever walks about left out, there's always a quiet way to the shed: a few controls, and nobody notices
    const quiet = (c: Raid, to: Spot) => {
      const red = new Set(c.zombies.flatMap((z) => [idx(z.at), ...watched(c, z)]));
      return !!wayTo(c, c.at, to, (s) => red.has(idx(s)));
    };
    let farms: Raid[] = [{ ...r, zombies: doze }];
    let turns = 0;
    while (!farms.some((c) => quiet(c, { x: door % 9, y: Math.floor(door / 9) })) && turns++ < 3) farms = farms.flatMap((c) => c.racks.filter((k) => quiet(c, k.at)).map((k) => afterwards(c, k))).filter((c) => !c.night || c.racks.some((k) => k.on));
    assert(turns <= 3, `raid ${seed}: the shed opens without a fight`);
  } else if (site === 'dance') {
    const coats = r.tiles.indexOf('q');
    assert.deepEqual([r.tiles.filter((t) => t === 'j').length, r.tiles.filter((t) => t === 'q').length, r.finds[coats]], [1, 1, seed % 4 ? ['carkey', 'parts', 'parts'] : []], 'a jukebox, and the key and 2 parts in the coat check, until you have them');
    assert.equal(all.filter((f) => f === 'parts').length, (setup.night ? 2 : 1) + (seed % 4 ? 2 : 0));
    const line = r.zombies.filter((z) => dancing(r, z));
    assert(line.length >= 4 && r.zombies.length > line.length && all.includes('food') && all.includes('scrap'), 'most of them dance');
    assert(line.every((z) => onFloor(r, z.at)));
    // With only the dancers in the way, there's a song that gets you there without anybody noticing. Looked up again every turn, as somebody may have to stamp
    const quiet = (song: number) => {
      const c: Raid = { ...structuredClone(r), dance: { song, beat: 0, inStep: false }, zombies: line.map((z) => ({ ...z, at: { ...z.at } })) };
      const there = nextTo(c, coats);
      for (let t = 0; t < 60 && !there(c.at); t++) {
        const way = quietWay(c, there, 60);
        if (!way || act(c, way[0]).some((e) => e.t === 'spotted' && line.some((z) => z.id === e.id))) return false;
      }
      return there(c.at);
    };
    assert([...SONGS.keys()].some(quiet), `raid ${seed}: a quiet way to the coats`);
  } else if (site === 'cannery') {
    const sealed = r.tiles.flatMap((t, i) => (t === 'B' ? [i] : []));
    assert(sealed.length >= 5 && sealed.every((i) => r.finds[i].length === 1), 'something in every crate');
    assert.equal(sealed.filter((i) => r.finds[i][0] === 'parts').length >= (setup.night ? 2 : 1), true);
    for (const [i, f] of Object.entries(r.finds)) assert(sealed.includes(Number(i)) || !f.includes('parts'), 'parts are only in the crates');
    assert(all.includes('food') && r.zombies.length >= 2);
  } else {
    assert.equal(r.zombies.filter((z) => z.rounds).length, 1, 'one manager, with the key');
    assert(r.zombies.filter((z) => z.mood === 'asleep').length >= 2 && r.tiles.includes('x'));
    assert(all.filter((f) => f === 'food').length >= 3);
    for (const [i, f] of Object.entries(r.finds)) assert(r.tiles[Number(i)] === 'b' || !f.includes('parts'), 'bike parts are only in the stock room');
    assert(Object.values(r.finds).some((f) => f.includes('parts')));
  }
  if (site === 'gas' || site === 'grocery') assert.equal(all.filter((f) => f === 'parts').length, setup.night ? 2 : 1, 'the bike takes a few raids');
  assert(Object.keys(r.finds).every((i) => searchable(r.tiles[Number(i)]) || ['A', 'B', 'J', 'T'].includes(r.tiles[Number(i)])));
  // Anything at all can be tried without breaking the rules, and it always plays out the same again
  const d = dice(seed, 'fuzz');
  const acts: Act[] = [];
  for (let i = 0; i < 150 && !r.over; i++) {
    const roll = d.next();
    const snack = roll < 0.4 && baits(r) ? r.tiles.findIndex((_, i) => (i + acts.length) % 3 === 0 && canToss(r, { x: i % 9, y: Math.floor(i / 9) })) : -1;
    const a: Act = r.figures.length && roll < 0.05 ? 'whistle' : r.dance && roll < 0.35 ? DANCE : snack >= 0 ? `f${snack}` : canFetch(r) && roll < 0.5 ? 'fetch' : roll < 0.8 ? d.pick(DIRS) : roll < 0.88 ? '.' : roll < 0.95 ? `t${d.below(108)}` : roll < 0.97 ? `d${d.below(BAG)}` : roll < 0.98 ? 'gift' : 'leave';
    assert(isAct(a));
    acts.push(a);
    // At the dance hall the red tiles tell you beforehand which dancers would notice, and in step nobody does
    const line = new Map(r.dance ? r.zombies.filter((z) => dancing(r, z)).map((z) => [z.id, minds(r, z)] as const) : []);
    const calm = new Set(r.zombies.filter((z) => z.mood !== 'chase').map((z) => z.id));
    const [fine, from] = [unminded(r), r.at];
    const did = act(r, a);
    if (r.dance && !did.some((e) => ['killed', 'bashed', 'shoved', 'hat', 'tipped', 'bitten', 'song'].includes(e.t)))
      for (const e of did) {
        if (e.t !== 'spotted' || a[0] === 't') continue; // a bottle upsets the line
        assert(!line.has(e.id) || line.get(e.id)!.includes(idx(r.at)), `raid ${seed}: only on a red tile`);
        assert(!calm.has(e.id) || !fine.includes(idx(r.at)) || (a !== DANCE && same(r.at, from)), `raid ${seed}: never in step`);
      }
    assert(open(tileAt(r, r.at)), 'you stand somewhere you can');
    assert(r.drops.every((o) => open(r.tiles[o.at]) && o.n > 0), 'what a bite knocked loose is in reach');
    assert(r.hp <= HEARTS && stacks(r.bag).length <= BAG && r.bottles >= 0 && r.bat >= 0);
    const spots = [...r.zombies.map((z) => idx(z.at)), ...r.lions.map((l) => idx(l.at)), ...r.figures.map((f) => idx(f.at)), idx(r.at), ...(r.cat && !r.cat.gone && !r.over ? [idx(r.cat.at)] : [])];
    if (palHere(r) && !r.over) assert(open(tileAt(r, r.pal!.at)) && !same(r.pal!.at, r.at) && !r.zombies.some((z) => same(z.at, r.pal!.at)), 'Moose has a tile to himself when he is along');
    assert((r.moose ?? 0) - (setup.moose ?? 0) <= 1, 'one step with Moose at most');
    assert.equal(new Set(spots).size, spots.length, `raid ${seed}: nobody shares a tile`);
    assert([...r.zombies, ...r.lions, ...r.figures].every((z) => open(tileAt(r, z.at)) || tileAt(r, z.at) === 'a') && r.zombies.every((z) => z.hp > 0)); // under a panel, at the solar farm
  }
  assert.deepEqual(replay(setup, acts), r, `raid ${seed}: replays the same`);
}
assert(layouts.size > 590, 'raids differ');
for (let i = 0; i < 40; i++) {
  const { r } = play(i, i % 2 === 1, 'clumsy', i % 3, site);
  assert(r.over, `raid ${i}: comes to an end`);
}
}
// Moose's den: empty, in the stock room, below a wall for his gap
for (const { rows, den } of [...SITES.grocery.plans, ...SITES.gas.plans]) {
  const tiles = [...rows.join('')];
  const stock = new Set<number>();
  const todo = tiles.flatMap((t, i) => (t === 'K' || t === 'D' ? DIRS.map((d) => i + { N: -9, E: 1, S: 9, W: -1 }[d]).filter((n) => tiles[n] === '.' && DIRS.some((e) => tiles[n + { N: -9, E: 1, S: 9, W: -1 }[e]] === 'b')) : []));
  for (let i = todo.pop(); i !== undefined; i = todo.pop()) if (tiles[i] === '.' && !stock.has(i)) stock.add(i), todo.push(i - 9, i + 1, i + 9, i - 1);
  assert(stock.size && stock.size < 15, 'the stock room is shut');
  const i = den.y * 9 + den.x;
  assert(stock.has(i) && tiles[i - 9] === '#', 'with his den in it');
}

// Small scenes, set up by hand
const empty = (): Raid => {
  const r = newRaid({ seed: 1, night: false, hungry: false, tier: 0 });
  return { ...r, tiles: Array(108).fill(','), finds: {}, at: { x: 4, y: 6 }, zombies: [] };
};
const zombie = (x: number, y: number, more = {}) => ({ id: 1, at: { x, y }, face: 'N' as const, hp: 2, mood: 'calm' as const, pace: false, goal: null, timer: 0, stun: 0, lured: false, braced: 0, knows: false, ...more });
let r = { ...empty(), zombies: [zombie(4, 5)] };
assert.deepEqual(act(r, 'N').map((e) => e.t), ['killed'], 'from behind, one hit is enough and makes no noise');
r = { ...empty(), zombies: [zombie(4, 3, { face: 'S' })] };
assert(act(r, 'E').some((e) => e.t === 'spotted') , 'stepping through its view gets you spotted');
r = { ...empty(), zombies: [zombie(4, 3, { face: 'S' })] };
r.tiles[idx({ x: 4, y: 4 })] = '#';
assert(!clearLine(r, { x: 4, y: 3 }, r.at));
assert.deepEqual(act(r, '.'), [], 'a wall hides you');
r = { ...empty(), zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 4 })] };
act(r, '.');
act(r, '.');
assert.equal(r.hp, HEARTS - 1, 'one next to you bites');
r = { ...empty(), zombies: [zombie(0, 6, { face: 'W' })] };
act(r, `t${idx({ x: 2, y: 6 })}`);
assert.equal(r.zombies[0].mood, 'curious', 'a bottle draws them');
r = { ...empty(), zombies: [zombie(4, 0, { face: 'N' })] };
r.at = { x: 4, y: 8 };
act(r, `t${idx({ x: 4, y: 5 })}`);
for (let i = 0; i < 3; i++) act(r, '.');
assert.deepEqual(r.zombies[0].at, { x: 4, y: 4 }, 'and they hurry, even by day');
assert.equal(r.zombies[0].mood, 'curious', 'without noticing you beyond it');
r = { ...empty(), zombies: [zombie(4, 3, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 4 })] };
act(r, `t${idx({ x: 1, y: 6 })}`);
assert.equal(r.zombies[0].mood, 'curious', 'even one on your tail is fooled');
r = { ...empty(), zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 3 })] };
act(r, `t${idx({ x: 1, y: 6 })}`);
assert.equal(r.zombies[0].mood, 'chase', "but not one that's right on you");
r = { ...empty(), hp: 2, zombies: [zombie(4, 3, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 3 })] };
r.tiles[idx({ x: 5, y: 6 })] = 'c';
assert(act(r, 'E').some((e) => e.t === 'lost'), 'hiding shakes them off');
for (let i = 0; i < 3; i++) act(r, '.');
assert.equal(r.hp, 3, 'and lets you catch your breath');
for (let i = 0; i < 9; i++) act(r, '.');
assert.equal(r.hp, 3, 'but only once');
r = { ...empty(), zombies: [zombie(4, 2, { face: 'S', pace: false })] };
r.tiles[idx({ x: 4, y: 5 })] = 'c';
r.zombies[0].face = 'N';
act(r, 'N');
r.zombies[0].face = 'S';
assert(!act(r, '.').some((e) => e.t === 'spotted'), 'nothing sees you in a wreck');

if (only) {
  lessonsAt(only); // further down, with the rest about learning a new item
  favorsAt(only); // and after those
  process.exit();
}

// ---- Hearts for loot, bites, and hard hats ----
{
  const machine = { x: 4, y: 5 };
  const vend = (more = {}): Raid => ({ ...empty(), tiles: Array(108).fill(',').with(idx(machine), 'J'), finds: { [idx(machine)]: ['food', 'food'] }, ...more });
  r = vend();
  assert.deepEqual([act(r, 'N').map((e) => e.t), r.hp, r.bag, r.turn], [['reached'], HEARTS - 1, ['food', 'food'], 1], 'a heart, for all of it');
  assert.deepEqual([act(r, 'N').map((e) => e.t), r.hp], [['empty'], HEARTS - 1], 'and only once');
  r = vend({ hp: 1 });
  assert.deepEqual([act(r, 'N').map((e) => e.t), r.hp, r.bag, r.turn], [['glass'], 1, [], 0], 'never your last heart');
  r = vend({ bag: ['parts', 'parts', 'parts', 'parts', 'food'] });
  assert.deepEqual([act(r, 'N').map((e) => e.t), r.hp, r.turn], [['full'], HEARTS, 0], 'nor for something you have no room for');
  // By day one next to you bites on an even turn
  const bite = (bag: Loot[], more = {}) => {
    const b: Raid = { ...empty(), bag: [...bag], zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 4 })], ...more };
    const ev = [...act(b, '.'), ...act(b, '.')];
    assert(ev.some((e) => e.t === 'bitten'));
    return b;
  };
  r = bite(['parts', 'scrap', 'scrap']);
  assert.deepEqual([r.bag, r.drops.map((o) => [o.what, o.n])], [['parts'], [['scrap', 2]]], 'a bite knocks out the last slot, whole');
  const far = steps(spot(r.drops[0].at), r.at);
  assert(far === 2, 'and it lands two steps off');
  for (let seed = 0; seed < 60; seed++) {
    const d = newRaid({ seed, night: false, hungry: false, tier: 1, site: 'docks', withMoose: true, cumin: 2 });
    d.bag = ['food'];
    d.zombies = [zombie(d.at.x, d.at.y - 1, { mood: 'chase', goal: d.at, timer: 4 })];
    act(d, '.');
    act(d, '.');
    const [lost] = d.drops;
    assert(lost && d.tiles[lost.at] !== 'E' && open(d.tiles[lost.at]), 'what a bite knocks loose stays off the road Cumin has to reach');
  }
  assert.deepEqual(bite([]).drops, [], 'an empty bag has nothing to lose');
  assert.deepEqual(bite(['food'], { hp: 1 }).drops, [], 'nor does it matter once they have you');
  r = { ...empty(), drops: [{ at: idx(machine), what: 'food', n: 2 }], bag: ['parts', 'parts', 'parts', 'parts', 'food'] };
  assert.deepEqual([act(r, 'N').map((e) => e.t), r.bag.length, r.drops[0].n], [['picked'], 6, 1], 'walking over it picks up what fits');
  act(r, 'S');
  assert(act(r, 'N').some((e) => e.t === 'full') && r.drops.length === 1, 'and the rest stays there');
  r = { ...empty(), zombies: [zombie(4, 5, { hat: true })] };
  assert.deepEqual([act(r, 'N')[0].t, r.zombies[0].hp, r.zombies[0].hat, r.zombies[0].mood], ['hat', 1, undefined, 'chase'], 'a hard hat takes the worst of a hit from behind');
  act(r, 'N'); // it was knocked back a step
  assert.equal(act(r, 'N')[0]?.t, 'killed', 'and the next one does it');
  assert.deepEqual([0, 1, 2, 3].map((n) => tierFor(n)), [0, 1, 1, 2]);
  assert.deepEqual([0, 1, 2, 3].map((n) => tierFor(n, 'cannery')), [1, 2, 2, 2], 'later towns start a step harder, and get there sooner');
}

// ---- The grocery: noise wakes sleepers ----
const store = (zombies: Raid['zombies']): Raid => ({ ...empty(), site: 'grocery', zombies });
const cans = idx({ x: 4, y: 5 });
r = store([zombie(4, 2, { mood: 'asleep', face: 'S' }), zombie(0, 0, { id: 2, mood: 'asleep' })]);
for (let i = 0; i < 6; i++) assert.deepEqual(act(r, i % 2 ? 'E' : 'W'), [], 'a sleeper sees nothing, and stays put');
r.tiles[cans] = 'x';
assert.deepEqual(act(r, 'N').map((e) => e.t), ['woke', 'noise'], 'cans wake one close by');
assert.deepEqual(r.zombies.map((z) => z.mood), ['curious', 'asleep'], 'and not one farther off');
r = store([zombie(4, 5, { mood: 'asleep' }), zombie(5, 5, { id: 2, mood: 'asleep' }), zombie(0, 0, { id: 3, mood: 'asleep' })]);
assert.deepEqual(act(r, 'N').map((e) => e.t), ['killed', 'woke', 'noise'], 'even a clean hit wakes the one beside it');
r = store([zombie(8, 9, { mood: 'asleep' }), zombie(1, 6, { id: 2, mood: 'asleep' })]);
act(r, `t${idx({ x: 2, y: 6 })}`);
assert.deepEqual(r.zombies.map((z) => z.mood), ['asleep', 'curious'], 'a bottle wakes only those near where it lands');
// ---- The cannery: nobody hears you while it pours ----
const plant = (turn: number, zombies: Raid['zombies'] = []): Raid => ({ ...empty(), site: 'cannery', turn, zombies });
assert.equal(rain(empty()), null, 'it only rains where it should');
assert.deepEqual([0, DRIZZLE - 1, DRIZZLE, DRIZZLE + POUR - 1, DRIZZLE + POUR].map((n) => rain(plant(n))), [{ pours: false, left: DRIZZLE }, { pours: false, left: 1 }, { pours: true, left: POUR }, { pours: true, left: 1 }, { pours: false, left: DRIZZLE }], 'on a steady beat');
for (const [turn, mood] of [[0, 'curious'], [DRIZZLE, 'calm']] as const) {
  const far = () => plant(turn, [zombie(0, 7, { face: 'W' })]);
  r = far();
  assert.equal(pouring(r), mood === 'calm');
  act(r, `t${idx({ x: 3, y: 6 })}`);
  assert.equal(r.zombies[0].mood, mood, 'a bottle is heard in the drizzle only');
  r = far();
  const crate = idx({ x: 4, y: 5 });
  r.tiles[crate] = 'B';
  r.finds[crate] = ['parts'];
  r.withMoose = true;
  r.pal = { at: { x: 5, y: 6 }, gone: 0, away: 0, sent: false, has: null };
  assert(canFetch(r), 'Moose fits into a sealed crate');
  for (let i = 1; i <= PRY; i++) assert.equal(act(r, 'N')[0].t, i < PRY ? 'prying' : 'pried');
  assert.equal(r.zombies[0].mood, mood, 'and so is prying');
  assert.equal(!r.pal.gone, mood === 'calm', 'which goes for Moose too');
  assert(!canFetch(r) && r.at.y === 6, 'an open crate is no place for him');
  act(r, 'N');
  assert.deepEqual([r.bag, r.loose], [['parts'], []], 'and then it can be searched');
}
r = plant(DRIZZLE, [zombie(4, 3, { face: 'S' })]);
assert(act(r, 'E').some((e) => e.t === 'spotted'), 'they see just as well in the rain');
r = plant(0);
for (const x of [3, 5]) r.tiles[idx({ x, y: 6 })] = 'B';
r.finds = { [idx({ x: 3, y: 6 })]: ['scrap'] };
r.pal = { at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null };
assert.deepEqual(act(r, 'fetch').map((e) => e.t), ['sent'], 'without a sound');
assert.deepEqual([tileAt(r, { x: 3, y: 6 }), r.bare, tileAt(r, { x: 5, y: 6 })], ['b', [idx({ x: 3, y: 6 })], 'B'], 'he leaves it open and empty');
for (let i = 0; i < FETCH; i++) act(r, '.');
assert.deepEqual(r.bag, ['scrap'], 'and brings you what was in it');
// ---- The docks: sea lions bark, block the way and follow food ----
const lion = (x: number, y: number, more: Partial<Lion> = {}): Lion => ({ id: 1, at: { x, y }, home: { x, y }, mood: 'asleep', goal: null, timer: 0, near: [], rest: 0, ...more });
const pier = (night: boolean, lions: Lion[], zombies: Raid['zombies'] = []): Raid => ({ ...empty(), site: 'docks', night, lions, zombies });
r = pier(false, [lion(4, 3)], [zombie(7, 1, { face: 'E' })]);
assert(touchy(r).includes(idx({ x: 4, y: 5 })) && !touchy(r).includes(idx(r.at)));
assert.deepEqual([act(r, 'N').some((e) => e.t === 'bark' && e.you), r.zombies[0].mood, same(r.zombies[0].goal!, { x: 4, y: 3 })], [true, 'curious', true], 'come close, and it barks, and zombies go to it');
for (let i = 0; i < 4; i++) assert(!act(r, '.').some((e) => e.t === 'bark' && e.you), 'once, not every turn');
act(r, 'N');
assert.deepEqual([act(r, 'N').map((e) => e.t).includes('budge'), r.at], [true, { x: 4, y: 4 }], 'you never get past one');
r = pier(false, [lion(0, 0)], [zombie(3, 0, { face: 'W', pace: true })]);
const barked = [0, 1, 2].flatMap(() => act(r, '.')).filter((e) => e.t === 'bark');
assert.deepEqual(barked.map((e) => e.t === 'bark' && e.you), [false], 'it barks at zombies too');
r = pier(true, [lion(4, 5)], [zombie(8, 0, { face: 'E', pace: false })]);
assert.deepEqual([touchy(r), act(r, '.').some((e) => e.t === 'bark')], [[], false], 'by night they sleep through it');
assert(act(r, 'N').some((e) => e.t === 'bark') && r.turn === 2, 'until you walk into one');
// Food
r = pier(false, [lion(4, 3), lion(8, 3, { id: 2 }), lion(0, 11, { id: 3 })]);
const lunch = { x: 6, y: 4 };
assert(!canToss(r, lunch), 'not without any food');
r.bag = ['food', 'scrap'];
assert.deepEqual(comers(r, lunch).map((l) => l.id), [1, 2], 'the nearest two come');
assert(act(r, `f${idx(lunch)}`).some((e) => e.t === 'tossed' && e.n === 2));
assert.deepEqual(r.bag, ['scrap'], 'it is real food');
for (let i = 0; i < 4; i++) act(r, '.');
assert(r.lions.slice(0, 2).every((l) => l.mood === 'eating' && steps(l.at, lunch) <= 1) && r.lions[2].mood === 'asleep');
assert(!touchy(r).includes(idx({ x: 6, y: 5 })) && !act(r, 'N').some((e) => e.t === 'bark'), 'one with food is quiet');
for (let i = 0; i < MEAL + 6; i++) act(r, '.');
assert(r.lions.every((l) => l.mood === 'asleep' && same(l.at, l.home)), 'then they go back where they were');
r = { ...pier(true, [lion(4, 3), lion(8, 3, { id: 2 })]), bag: ['food'] };
assert.deepEqual([comers(r, { x: 5, y: 4 }).map((l) => l.id), comers(r, { x: 6, y: 5 }).length], [[1], 0], 'by night only one comes, from close by');
// Fish heads go first, and real food after them
r = { ...pier(false, [lion(4, 3), lion(8, 3, { id: 2 })]), bag: ['food'], heads: 1 };
assert.equal(baits(r), 2);
assert(act(r, `f${idx(lunch)}`).some((e) => e.t === 'tossed' && e.fish) && r.heads === 0 && r.bag.length === 1, 'your lunch is safe');
r.lions = [lion(4, 3)];
assert(act(r, `f${idx(lunch)}`).some((e) => e.t === 'tossed' && !e.fish) && !r.bag.length, 'until they run out');
// The fishing rod
const boat = { x: 4, y: 3 };
const shore = (tile: Tile, finds: Raid['finds'][number], more: Partial<Raid> = {}) => {
  const r = { ...pier(false, [lion(4, 5, { rest: 99 })]), casts: 2, ...more };
  r.tiles[idx(boat)] = tile;
  r.finds[idx(boat)] = [...finds];
  return r;
};
const throwIt: Act = `r${idx(boat)}`;
r = shore('M', ['food', 'scrap'], { zombies: [zombie(4, 0, { face: 'N', pace: false })] });
assert(steps(r.at, boat) === 3 && canCast(r, boat));
const reeled = act(r, throwIt).map((e) => e.t);
assert(reeled.includes('hooked') && reeled.includes('found') && !reeled.includes('noise'), 'three steps away, over a sea lion, without a sound');
assert.deepEqual([r.bag, r.casts, r.turn, r.at], [['food'], 1, 1, { x: 4, y: 6 }], 'one thing, for one cast and one turn');
act(r, throwIt);
assert.deepEqual([r.bag, r.casts, act(r, throwIt), r.turn], [['food', 'scrap'], 0, [], 2], 'and no more casts than you have');
r = shore('M', []);
assert.deepEqual([act(r, throwIt).map((e) => e.t), r.casts, r.turn, canCast(r, boat)], [['empty'], 2, 0, false], 'nothing in there costs nothing, once');
r = shore('M', ['parts'], { bag: Array(BAG).fill('parts') });
assert.deepEqual([act(r, throwIt).map((e) => e.t), r.casts, r.turn], [['full'], 2, 0], 'nor does something you have no room for');
r = shore('A', ['scrap']);
act(r, throwIt);
assert.deepEqual([r.bag, r.bare.includes(idx(boat)), canCast(r, boat)], [['scrap'], true, false], 'it reaches the boat adrift');
assert(canCast(shore('A', ['scrap'], { at: { x: 5, y: 3 } }), boat) && !canCast(shore('M', ['scrap'], { at: { x: 5, y: 3 } }), boat), 'even from right beside it, unlike what you can search');
r = shore('M', ['scrap']);
r.tiles[idx({ x: 4, y: 5 })] = '#';
assert(!canCast(r, boat), 'but not past a wall');
assert(!canCast(shore('B', ['parts']), boat) && !canCast(shore('M', ['scrap'], { at: { x: 4, y: 7 } }), boat) && !canCast(shore('M', ['scrap'], { casts: 0 }), boat), 'nor into a sealed crate, nor four steps away, nor without a rod');
// Out of a vending machine: all of it, for no heart
const pair: Loot[] = ['food', 'food'];
for (const [y, hp] of [[6, HEARTS], [4, HEARTS], [6, 1], [4, 1]]) {
  r = shore('J', pair, { at: { x: 4, y }, hp });
  const got = act(r, throwIt).map((e) => e.t);
  assert.deepEqual([got.slice(0, 2), got.includes('noise'), r.hp, r.bag, r.casts, r.turn], [['hooked', 'pulled'], false, hp, pair, 1, 1], `from ${y - 3} steps away with ${hp} left: both, for one cast, one turn and no heart`);
  assert(!canCast(r, boat) && !act(r, throwIt).length && r.casts === 1 && r.turn === 1, 'and only once');
}
r = shore('J', pair, { bag: ['parts', 'parts', 'parts', 'parts', 'food'] });
assert.deepEqual([act(r, throwIt).map((e) => e.t), r.casts, r.turn, r.bag.length, canCast(r, boat)], [['full'], 2, 0, 5, true], 'room for one of them is not enough, and costs nothing');
assert(!canCast(shore('J', pair, { at: { x: 4, y: 7 } }), boat) && !canCast(shore('J', pair, { casts: 0 }), boat), 'nor from four steps away, nor without a cast');
r = shore('J', pair);
r.tiles[idx({ x: 4, y: 5 })] = '#';
assert(!canCast(r, boat), 'nor past a wall');
for (const site of Object.keys(SITES) as Site[]) {
  const there = newRaid({ seed: 5, night: false, hungry: false, tier: 1, site, kit: { bottles: 0, hits: 0, room: 0, hearts: 0, rod: CASTS } });
  const machine = there.tiles.indexOf('J');
  there.at = spot(machine + COLS);
  const all = [...there.finds[machine]];
  act(there, `r${machine}`);
  assert.deepEqual([there.bag, there.casts], [all, CASTS - 1], `${site}: the rod works on its vending machine`);
}
// Whatever you do with both, a raid replays the same, and nothing is ever out of reach of the rules
for (const [n, site] of (Object.keys(SITES) as Site[]).entries())
  for (let seed = n; seed < 120; seed += 6) {
    const setup: Setup = { seed, night: seed % 4 > 1, hungry: false, tier: seed % 3, site, kit: { bottles: 0, hits: 0, room: 0, hearts: 0, rod: CASTS, heads: 4 } };
    const { kit, casts, heads, ...rest } = newRaid(setup);
    const { kit: _k, casts: _c, heads: _h, ...plainly } = newRaid({ ...setup, kit: undefined });
    assert.deepEqual([rest, casts, heads], [plainly, CASTS, 4], 'they change you, not the site');
    const r = newRaid(setup);
    const d = dice(seed, 'fuzz');
    const acts: Act[] = [];
    for (let i = 0; i < 80 && !r.over; i++) {
      const roll = d.next();
      const hooks = r.tiles.flatMap((_, i) => (canCast(r, spot(i)) ? [i] : []));
      const snack = r.tiles.findIndex((_, i) => canToss(r, spot(i)));
      const a: Act = roll < 0.3 && hooks.length ? `r${d.pick(hooks)}` : roll < 0.45 && snack >= 0 ? `f${snack}` : roll < 0.9 ? d.pick(DIRS) : `r${d.below(108)}`;
      assert(isAct(a));
      acts.push(a);
      act(r, a);
      assert(r.casts >= 0 && r.heads >= 0 && stacks(r.bag).length <= BAG);
    }
    assert.deepEqual(replay(setup, acts), r);
  }
// In a zombie's way
r = pier(false, [lion(1, 0)], [zombie(0, 0, { mood: 'chase', goal: { x: 4, y: 0 }, timer: 3 })]);
for (let i = 0; i < 9; i++) r.tiles[9 + i] = '~';
for (let i = 0; i < 4; i++) act(r, '.');
assert.deepEqual(r.zombies[0].at, { x: 0, y: 0 }, 'zombies do not get past one either');
// Moose and the boat adrift
r = { ...pier(false, [lion(0, 0)]), withMoose: true, pal: { at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null } };
const adrift = idx({ x: 5, y: 6 });
r.tiles[adrift] = 'A';
r.finds[adrift] = ['scrap'];
assert.deepEqual([act(r, 'E').map((e) => e.t), r.turn], [['adrift'], 0], 'you cannot reach it');
assert(act(r, 'fetch').some((e) => e.t === 'sent'));
for (let i = 0; i < FETCH; i++) act(r, '.');
assert.deepEqual([r.bag, r.tiles[adrift], canFetch(r)], [['scrap'], 'A', false], 'but he can');
r = { ...pier(false, [lion(4, 3)]), pal: { at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null } };
assert(act(r, 'N').some((e) => e.t === 'bark') && palHere(r), 'and barking does not scare him');
// ---- Cumin, at the docks ----
for (let seed = 0; seed < 480; seed++) {
  const cumin = seed % 4;
  const bare: Setup = { seed, night: seed % 8 > 3, hungry: false, tier: seed % 3, site: 'docks', ...(seed % 5 ? { withMoose: true } : {}) };
  const setup = { ...bare, cumin };
  const r = newRaid(setup);
  const { cumin: _c, dog, ...without } = structuredClone(r);
  for (const l of without.lions) l.near = [];
  assert.deepEqual({ ...without, dog: null }, newRaid(bare), 'he changes nothing else about a raid');
  assert.equal(!!dog, cumin < YOURS, 'and once he is yours he is not at the docks any more');
  if (dog) {
    const [post, nook] = [dog.post, dog.mood === 'shaking' ? dog.at : null];
    for (const s of [post, ...(nook ? [nook] : [])]) assert(tileAt(r, s) === '~' && DIRS.filter((d) => [',', '.'].includes(tileAt(r, { x: s.x + STEP[d].x, y: s.y + STEP[d].y }))).length >= 2, 'his post and his crates stand in the water, beside the planks');
    assert(nook || (open(tileAt(r, dog.at)) && r.lions.some((l) => steps(l.at, dog.at) === 1)), 'or he lies beside a sea lion');
  }
  const d = dice(seed, 'fuzz');
  const acts: Act[] = [];
  for (let i = 0; i < 90 && !r.over; i++) {
    const roll = d.next();
    const snack = roll < 0.3 && baits(r) ? r.tiles.findIndex((_, i) => canToss(r, spot(i))) : -1;
    const a: Act = snack >= 0 ? `f${snack}` : canFetch(r) && roll < 0.4 ? 'fetch' : roll < 0.85 ? d.pick(DIRS) : roll < 0.95 ? '.' : `t${d.below(108)}`;
    acts.push(a);
    act(r, a);
    if (r.dog && !r.over && r.dog.mood !== 'shaking') assert(open(tileAt(r, r.dog.at)) && !same(r.dog.at, r.at) && [...r.zombies, ...r.lions].every((o) => !same(o.at, r.dog!.at)), `raid ${seed}: he is in nobody's way`);
    assert(r.cumin! - cumin <= (r.withMoose ? 1 : 0), 'one step a raid at most, and none without Moose');
  }
  assert.deepEqual(replay(setup, acts), r, `raid ${seed}: replays the same`);
}
const cumins = (cumin: number, night: boolean, more: Partial<Raid> = {}): Raid => ({
  ...pier(night, [lion(0, 1)]), cumin, withMoose: true, bat: 0, pal: { at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null },
  dog: { at: { x: 4, y: 1 }, post: { x: 6, y: 1 }, mood: 'dozing', n: 0, met: false, after: null, called: null, done: false }, ...more,
});
const said = (r: Raid, a: Act) => act(r, a).map((e) => e.t);
// The chase
r = cumins(0, false, { zombies: [zombie(8, 5, { face: 'E' })] });
assert(said(r, 'N').includes('chase') && r.pal!.busy === 'post' && !palHere(r), 'close enough, and Moose is up the post');
let woofs = 0;
for (let i = 0; i < CHASE + 2 && r.cumin === 0; i++) woofs += Number(said(r, '.').includes('woof'));
assert.deepEqual([r.cumin, r.dog!.done, r.zombies[0].mood !== 'calm', woofs >= 2], [1, true, true, true], 'he barks until he is bored, and zombies hear it');
act(r, '.');
assert(palHere(r), 'and Moose is back');
r = cumins(0, false, { withMoose: undefined, pal: null });
assert(said(r, 'N').includes('dog'), 'without Moose you only see him');
for (let i = 0; i < 20; i++) act(r, '.');
assert.equal(r.cumin, 0);
r = cumins(0, true);
for (let i = 0; i < 12; i++) act(r, i ? '.' : 'N');
assert.equal(r.cumin, 0, 'and he only plays by day');
// The dark
const dark = (more: Partial<Raid> = {}) => { const r = cumins(1, true, { at: { x: 4, y: 4 }, ...more }); r.dog!.mood = 'shaking'; r.dog!.at = { x: 4, y: 3 }; return r; };
r = dark();
assert(ring(r).length > 20 && ringSafe(r) && said(r, '.').includes('sits') && !palHere(r));
for (let i = 1; i < CALM; i++) assert(said(r, '.').includes('calmer') && r.cumin === 1);
assert(said(r, '.').includes('soothed') && r.cumin === 2, 'four safe turns with Moose');
r = dark({ zombies: [zombie(8, 3, { face: 'E' })] });
for (let i = 0; i < 6; i++) assert(said(r, '.').includes('unsafe') && palHere(r), 'Moose stays put with a zombie near');
r = dark();
act(r, '.');
act(r, '.');
const n = r.dog!.n;
assert(said(r, 't60').includes('unsafe') && r.dog!.n === n && said(r, '.').includes('calmer') && r.dog!.n === n + 1, 'a noise only pauses the count');
// The tug of war
const tugs = (more: Partial<Raid> = {}) => { const r = cumins(2, false, { at: { x: 4, y: 3 }, ...more }); r.dog!.mood = 'torn'; r.tiles = r.tiles.map((t, i) => (i > 98 ? 'E' : t)); return r; };
r = tugs();
assert(said(r, 'S').includes('follows') && r.dog!.after === 'moose', 'he goes where Moose goes');
for (let i = 0; i < 6; i++) act(r, 'S');
assert.deepEqual([r.cumin, tug(r)], [2, 'moose'], 'the sign over him says so');
assert(said(r, 'S').includes('joined') && r.cumin === 3, 'and on the road he is yours');
assert.equal(tug(r), null, 'and the signs are gone');
r = tugs({ lions: [lion(5, 4)] });
let called = false;
for (let i = 0; i < 6; i++) called ||= act(r, i < 3 ? 'S' : '.').some((e) => e.t === 'strays');
assert(called && r.dog!.after === 'lion' && steps(r.dog!.at, r.lions[0].at) === 1, 'but a sea lion calls him back');
assert.deepEqual([tug(r), keeper(r)], ['lion', r.lions[0]], 'and you can see which');
r.bag = ['food'];
act(r, `f${idx({ x: 8, y: 7 })}`);
for (let i = 0; i < 6; i++) act(r, '.');
assert.equal(r.dog!.after, 'moose', 'until it has something to eat');
assert.equal(keeper(r), null);
r = tugs({ at: { x: 4, y: 11 } });
r.pal!.at = { x: 4, y: 11 };
assert.equal(tug(r), 'far', 'too far off to notice Moose');
r.pal!.gone = 2;
assert.equal(tug(r), 'hiding');
r = tugs({ at: { x: 4, y: 11 }, lions: [lion(4, 3, { near: [] })], pal: null });
assert(act(r, '.').some((e) => e.t === 'bark' && e.dog && !e.you), 'it barks for him, with nobody else around');
// What's kept
{
  const t = { ...newTrip(0, 'A', 3), moose: WON_OVER, town: 2, reached: 2, stops: [null, null] };
  assert.deepEqual([setOut(t, 'docks').raid!.cumin, setOut(t, 'museum').raid!.cumin, setOut({ ...t, cumin: 3 }, 'docks').raid!.cumin], [0, undefined, undefined]);
  const out = setOut({ ...t, cumin: 1 }, 'docks');
  assert.deepEqual(readCode(makeCode(out))!.raid, out.raid);
  const { cumin: _, ...older } = out.raid!;
  assert.equal(openRaid(readTrip({ ...out, raid: older })!.raid!).dog, null, 'a raid begun before him plays out as it did');
  assert.equal(comeBack(out, { ...openRaid(out.raid!), cumin: 2, over: 'lost' }).cumin, 2, 'he remembers, even if you lose');
  assert.deepEqual([0, 2, 3].map((cumin) => milestones({ ...t, cumin })[0]).map((m) => [m.id, m.n, m.of, m.done]), [['dog', 0, 3, false], ['dog', 2, 3, false], ['dog', 3, 3, true]]);
  for (const cumin of [-1, 4, 'x']) assert.equal(readTrip({ ...t, cumin })!.cumin, 0);
  for (let seed = 0; seed < 200; seed++) {
    const c = campOf({ seed, town: 2 });
    const cat = seat(c, c.start, 1 + (seed % 3));
    const s = dogSeat(c, c.start, cat);
    assert(s && !thingAt(c, s) && !same(s, c.start) && !(cat && same(s, cat)), 'at camp he has a tile of his own');
  }
}
// ---- Another one on its way: you're told five turns ahead, and where ----
{
  const late = (night = false, more: Partial<Raid> = {}): Raid => ({ ...empty(), night, tier: 2, ...more });
  for (const night of [false, true]) {
    const every = night ? 40 : 50;
    const r = late(night);
    for (let n = 1; n <= every * 4; n++) {
      const was = r.coming && { ...r.coming, at: { ...r.coming.at } };
      const ev = act(r, '.');
      const due = every * Math.ceil(n / every);
      const said = ev.some((e) => e.t === 'coming');
      assert.equal(said, n === due - WARNING && due <= every * 3, 'only as often as before');
      if (said) assert(r.coming!.left === WARNING && steps(r.coming!.at, r.at) >= 5);
      else if (was && r.coming) assert.deepEqual(r.coming, { at: was.at, left: was.left - 1 }, 'it counts down, and the spot stays the same');
      const here = ev.find((e) => e.t === 'arrived');
      assert.equal(!!here, n === due && due <= every * 3);
      if (here) assert(was!.left === 1 && same(here.at, was!.at) && !r.coming), (r.zombies = []);
      Object.assign(r, { hp: 4, over: null });
    }
  }
  // Not on top of you, nor of anyone else
  const r = late(false, { turn: 49, coming: { at: { x: 0, y: 8 }, left: 1 }, at: { x: 1, y: 8 } });
  for (let i = 0; i < 3; i++) assert(act(r, '.').some((e) => e.t === 'lurks') && !r.zombies.length && r.coming);
  act(r, 'S');
  assert(r.zombies.length === 1 && same(r.zombies[0].at, { x: 0, y: 8 }) && r.zombies[0].mood !== 'chase', 'two steps off it comes in, and from the side it hasn\'t seen you');
  const q = late(false, { coming: { at: { x: 0, y: 8 }, left: 1 }, zombies: [zombie(0, 8, { stun: 2 })] });
  act(q, '.');
  assert(q.coming && q.zombies.length === 1);
  // Standing in the middle of the road, as in the entrance of the bookstore and the workshop, keeps nobody away
  for (const site of ['bookstore', 'workshop'] as const)
    for (const night of [false, true]) {
      const r = newRaid({ seed: 5, night, hungry: false, tier: 2, site });
      const every = night ? 40 : 50;
      Object.assign(r, { zombies: [], turn: every - WARNING - 1 });
      assert(same(r.at, { x: 4, y: 11 }) && act(r, '.').some((e) => e.t === 'coming') && steps(r.coming!.at, r.at) === 4, `${site}: it's on its way, from as far off as it can`);
      for (let i = 0; i < WARNING; i++) act(r, '.');
      assert.equal(r.zombies.length, 1, `${site}: and it comes`);
    }
  // With both ends taken, it waits for one of them
  const full = newRaid({ seed: 5, night: false, hungry: false, tier: 2, site: 'bookstore' });
  Object.assign(full, { zombies: [zombie(0, 11, { stun: 99 }), zombie(8, 11, { id: 2, stun: 99 })], turn: 50 - WARNING - 1 });
  act(full, '.');
  assert(full.coming);
}

// ---- The bike workshop: traps ----
{
  type Kind = Raid['traps'][number]['kind'];
  const room = (traps: [number, number, Kind, Dir?][], more: Partial<Raid> = {}, carts: [number, number][] = []): Raid => {
    const o: Raid = { ...empty(), site: 'workshop', tiles: Array(108).fill('.'), ...more };
    for (let x = 0; x < COLS; x++) o.tiles[99 + x] = 'E';
    o.traps = traps.map(([x, y, kind, face = 'N'], id) => ({ id, at: { x, y }, kind, face, sprung: false }));
    o.rollers = carts.map(([x, y], id) => ({ id, at: { x, y }, on: '.' }));
    for (const { at } of o.rollers) o.tiles[idx(at)] = 'U';
    return o;
  };
  const at = (s: { x: number; y: number }) => `${s.x},${s.y}`;
  const hunting = { mood: 'chase' as const, goal: { x: 4, y: 6 }, timer: 3 };
  // You, at 4,6: the bell brings them
  let r = room([[4, 5, 'bell']], { zombies: [zombie(4, 0), zombie(0, 0, { id: 2 })] });
  let ev = act(r, 'N');
  assert(ev.some((e) => e.t === 'sprung' && e.by === 'you') && r.zombies[0].mood === 'curious' && r.zombies[1].mood === 'calm', 'heard 6 steps off, and no farther');
  assert.deepEqual([at(r.at), r.hp, r.traps[0].sprung], ['4,5', HEARTS, true]);
  act(r, 'S');
  assert(!act(r, 'N').some((e) => e.t === 'sprung'), 'once only');
  // The chain holds you for two turns, whatever you try, and lets go
  for (const tries of [['N', 'W'], ['.', '.'], ['S', '.']] as const) {
    r = room([[4, 5, 'chain']]);
    act(r, 'N');
    assert.equal(r.held, 2);
    for (const a of tries) act(r, a);
    assert.deepEqual([at(r.at), r.turn, r.held, r.hp], ['4,5', 3, 0, HEARTS]);
    act(r, 'N');
    assert.equal(at(r.at), '4,4', 'and off you go');
  }
  r = room([[4, 5, 'chain']], { zombies: [zombie(4, 3, { stun: 9 })] });
  act(r, 'N');
  ev = act(r, 'N');
  assert(ev.some((e) => e.t === 'tangled'));
  r.zombies[0].at = { x: 4, y: 4 };
  assert(act(r, 'N').some((e) => e.t === 'killed' || e.t === 'bashed'), 'but you can hit from there');
  // The wheel puts you back where you were, and bowls over the rest
  r = room([[4, 5, 'wheel', 'N']], { zombies: [zombie(4, 2, { face: 'N' }), zombie(4, 0, { id: 2, face: 'N' }), zombie(5, 2, { id: 3, face: 'N' })] });
  ev = act(r, 'N');
  assert.deepEqual([at(r.at), r.hp, r.zombies.map((z) => !!z.flat)], ['4,6', HEARTS, [true, true, false]]);
  assert(ev.some((e) => e.t === 'knocked') && ev.some((e) => e.t === 'noise' && e.from === 'crash') && r.zombies[2].mood !== 'calm');
  // Zombies: held, but not harmless
  r = room([[4, 4, 'chain']], { zombies: [zombie(4, 3, hunting)] });
  let turns = 0;
  while (!r.zombies[0].held) act(r, '.');
  assert.equal(r.zombies[0].held, 5);
  for (; r.zombies[0].held; turns++) assert.equal(at(r.zombies[0].at), '4,4'), act(r, '.');
  assert.deepEqual([turns, r.hp], [5, HEARTS], 'five turns, and it can\'t reach you from there');
  r = room([[4, 5, 'chain']], { zombies: [zombie(4, 5, { ...hunting, held: 5 })] });
  for (let i = 0; i < 4; i++) act(r, '.');
  assert(r.hp < HEARTS, 'right beside it, it bites');
  r = room([[4, 4, 'wheel', 'W']], { zombies: [zombie(4, 3, hunting), zombie(1, 4, { id: 2, face: 'W', pace: false })] });
  for (let i = 0; i < 2; i++) act(r, '.');
  assert.deepEqual([r.zombies.map((z) => [!!z.flat, z.stun <= 5]), r.hp], [[[true, true], [true, true]], HEARTS], 'the one that stepped in it, and one down the line');
  // Calm ones keep out of them. A bottle on one brings the first right in
  r = room([[4, 4, 'bell'], [5, 4, 'chain']], { zombies: [zombie(2, 4, { face: 'E', pace: true })] });
  r.at = { x: 0, y: 9 };
  for (let i = 0; i < 40; i++) act(r, '.');
  assert(r.traps.every((t) => !t.sprung));
  r = room([[4, 3, 'chain']], { zombies: [zombie(8, 3, { face: 'N', pace: false })] });
  assert(!act(r, `t${idx({ x: 4, y: 3 })}`).some((e) => e.t === 'sprung'), 'too light to set it off');
  for (let i = 0; i < 9 && !r.traps[0].sprung; i++) act(r, '.');
  assert(r.zombies[0].held && at(r.zombies[0].at) === '4,3');
  // A cart sets one off, and can be rolled on. From in front of a wheel, you're in its way
  for (const kind of ['bell', 'chain', 'wheel'] as const) {
    r = room([[4, 4, kind, 'E']], {}, [[4, 5]]);
    ev = act(r, 'N');
    assert(ev.some((e) => e.t === 'sprung' && e.by === 'roller') && at(r.at) === '4,5' && !r.held);
    act(r, 'pS');
    assert.deepEqual([at(r.at), at(r.rollers[0].at)], ['4,6', '4,5']);
  }
  r = room([[4, 4, 'wheel', 'S']], {}, [[4, 5]]);
  ev = act(r, 'N');
  assert(ev.some((e) => e.t === 'knocked') && at(r.at) === '4,6' && r.hp === HEARTS);
  // Backing onto a wheel with a cart in hand: there's no way back, so you stay
  r = room([[4, 7, 'wheel', 'E']], {}, [[4, 5]]);
  act(r, 'pS');
  assert.deepEqual([at(r.at), at(r.rollers[0].at)], ['4,7', '4,6']);
  // One sets off another, a hit can send one in, and Cumin sets off all of them
  r = room([[4, 5, 'wheel', 'W'], [2, 5, 'bell'], [1, 5, 'chain']]);
  assert.deepEqual(act(r, 'N').flatMap((e) => (e.t === 'sprung' ? [`${e.kind} ${e.by}`] : [])), ['wheel you', 'bell wheel', 'chain wheel']);
  r = room([[4, 4, 'chain']], { zombies: [zombie(4, 5, { ...hunting, stun: 2 })] });
  act(r, 'N');
  assert(r.zombies[0].held && at(r.zombies[0].at) === '4,4', 'knocked into it');
  r = room([[4, 4, 'chain'], [4, 2, 'bell']], { hound: { at: { x: 4, y: 7 }, runs: 2, out: false, nerves: 0 } });
  act(r, 'cN');
  assert(r.traps.every((t) => t.sprung));
  // Lockers are for hands only
  r = room([], { casts: 3 });
  r.tiles[idx({ x: 4, y: 4 })] = 'P';
  r.finds[idx({ x: 4, y: 4 })] = ['parts'];
  assert(!canCast(r, { x: 4, y: 4 }));
  // And only from the front, or you'd get round the trap
  for (const [x, y, a, n] of [[3, 4, 'E', 0], [5, 4, 'W', 0], [4, 3, 'S', 0], [4, 5, 'N', 1]] as const) {
    r.at = { x, y };
    act(r, a);
    assert.deepEqual([r.bag.length, r.turn], [n, n]);
  }
  // Nothing in there can trap you. Blunder about at random: no trap takes a heart, nothing holds you for more than two turns, and there's always a way to the road
  for (let seed = 0; seed < 150; seed++) {
    const r = newRaid({ seed, night: seed % 2 === 1, hungry: false, tier: seed % 3, site: 'workshop', ...(seed % 3 ? {} : { withMoose: true }) });
    const d = dice(seed, 'blunder');
    let still = 0;
    for (let i = 0; i < 160; i++) {
      Object.assign(r, { hp: 4, over: null });
      const way = d.pick(DIRS);
      const beside = rollerAt(r, { x: r.at.x + STEP[way].x, y: r.at.y + STEP[way].y });
      const before = r.turn;
      const ev = act(r, beside && d.next() < 0.5 ? `p${OPPOSITE[way]}` : way);
      assert.equal(r.hp, 4 - ev.filter((e) => e.t === 'bitten' || e.t === 'reached').length + ev.filter((e) => e.t === 'rested').length - Math.max(0, ev.some((e) => e.t === 'found' && e.what === 'bandage') ? -1 : 0), 'only bites and broken glass hurt');
      still = !r.held ? 0 : r.turn > before ? still + 1 : still; // bumping into a wall takes no turn
      assert(still <= 3 && open(tileAt(r, r.at)) && r.rollers.every((o) => tileAt(r, o.at) === 'U'));
      assert(!r.zombies.some((z) => (z.held ?? 0) > 5 || trapAt(r, z.at)));
    }
    const alone = { ...structuredClone(r), zombies: [], held: 0 };
    assert([...flood(alone.tiles, [idx(alone.at)], () => false)].some((i) => alone.tiles[i] === 'E') || wayRolling(alone, (s) => tileAt(alone, s) === 'E'), 'and there is a way out');
  }
}

// ---- The video store: TVs hold their attention until the tape runs out ----
{
  // One TV at the top, its screen facing down, and you beside it
  const shop = (zombies: Raid['zombies'], more: Partial<Raid> = {}): Raid => {
    const o: Raid = { ...empty(), site: 'video', tiles: Array(108).fill('.'), zombies, at: { x: 3, y: 1 }, ...more };
    o.tiles[idx({ x: 4, y: 1 })] = 'I';
    o.tvs = [{ id: 0, at: { x: 4, y: 1 }, face: 'S', left: 0, ended: false, wound: 0 }];
    return o;
  };
  const far = { face: 'E' as const, pace: false };
  // They come, take a seat and see nothing else, for as long as it says
  let r = shop([zombie(1, 5, far), zombie(7, 5, { ...far, id: 2 }), zombie(8, 11, { ...far, id: 3 })]);
  let ev = act(r, 'E');
  assert(ev.some((e) => e.t === 'playing') && ev.some((e) => e.t === 'noise' && e.from === 'tv' && e.size === HEAR_TV && e.heard.join() === '1,2'), 'whoever hears it');
  assert.deepEqual([r.tvs[0].left, r.turn], [TAPE, 1]);
  assert.deepEqual(act(r, 'E').map((e) => e.t), ['onair'], 'touching it again does nothing');
  assert.equal(r.turn, 1);
  const goals = r.zombies.slice(0, 2).map((z) => idx(z.goal!));
  let turns = 0;
  for (; r.tvs[0].left; turns++) {
    ev = act(r, '.');
    assert(!ev.some((e) => e.t === 'spotted') && r.zombies[2].mood === 'calm');
  }
  assert.equal(turns, TAPE, 'you get as many turns as it says');
  assert(ev.some((e) => e.t === 'credits') && r.tvs[0].ended);
  assert.deepEqual(r.zombies.slice(0, 2).map((z) => idx(z.at)), goals, 'each in the seat it set out for');
  assert(r.zombies.slice(0, 2).every((z) => z.mood === 'calm' && z.hopes === HOPES && z.face === 'N' && z.tv === undefined && seats(r, r.tvs[0]).includes(idx(z.at))), 'and there they stay for a bit');
  r.at = { x: 0, y: 9 }; // beside the TV, they'd see you again
  for (let i = 0; i < HOPES; i++) assert(r.zombies.slice(0, 2).every((z, k) => idx(z.at) === goals[k] && z.face === 'N')), act(r, '.');
  assert(r.zombies.slice(0, 2).every((z) => !z.hopes));

  // In front of the TV. Right beside one, or behind it, is fine
  const sat = (at: { x: number; y: number }, more: Partial<Raid['zombies'][number]> = {}) => {
    const o = shop([zombie(4, 4, { mood: 'curious', goal: { x: 4, y: 4 }, lured: true, tv: 0, ...more })], { at });
    o.tvs[0].left = 5;
    return o;
  };
  for (const [x, y, d] of [[3, 3, 'E'], [5, 2, 'W']] as const) {
    r = sat({ x, y });
    assert(beam(r, r.zombies[0]).map(idx).join() === '31,22' || beam(r, r.zombies[0]).length === 2);
    ev = act(r, d);
    assert(ev.some((e) => e.t === 'spotted' && e.tv) && r.zombies[0].mood === 'chase' && r.zombies[0].tv === undefined, 'in the way');
    act(r, '.');
    assert.equal(r.zombies[0].mood, 'chase', "and it isn't fooled again while it's after you");
  }
  for (const [x, y, d] of [[3, 5, 'E'], [2, 4, 'E'], [6, 3, 'W']] as const) {
    r = sat({ x, y });
    assert(!act(r, d).some((e) => e.t === 'spotted') && watching(r.zombies[0]), 'not in the way');
  }
  r = sat({ x: 4, y: 5 });
  assert(act(r, 'N').some((e) => e.t === 'killed') && !r.zombies.length, 'nor does it see a bat coming');
  // Red shows exactly that, and nothing while it's still on its way
  r = sat({ x: 0, y: 9 });
  assert.deepEqual(watched(r, r.zombies[0]).sort(), beam(r, r.zombies[0]).map(idx).sort());
  r = sat({ x: 0, y: 9 }, { goal: { x: 4, y: 3 } });
  assert(!seated(r.zombies[0]) && !watched(r, r.zombies[0]).length);
  // No bottle gets it out of its seat. Cumin does, and then it goes back
  r = sat({ x: 6, y: 6 });
  act(r, `t${idx({ x: 8, y: 6 })}`);
  assert(seated(r.zombies[0]));
  r = sat({ x: 4, y: 7 }, {});
  r.hound = { at: { x: 4, y: 8 }, runs: 2, out: false, nerves: 0 };
  r.tvs[0].left = 9;
  act(r, 'cN');
  assert(r.zombies[0].flat && !watching(r.zombies[0]));
  for (let i = 0; i < 6; i++) act(r, '.');
  assert(watching(r.zombies[0]), 'back to it');
  // One that's after you falls for it, unless it's right beside you
  r = shop([zombie(3, 5, { mood: 'chase', goal: { x: 3, y: 1 }, timer: 3 })]);
  act(r, 'E');
  assert(watching(r.zombies[0]));
  r = shop([zombie(3, 2, { mood: 'chase', goal: { x: 3, y: 1 }, timer: 3 })]);
  act(r, 'E');
  assert.equal(r.zombies[0].mood, 'chase');
  // Rewinding: turns beside it, heard close by, and then it plays again
  r = shop([]);
  r.tvs[0].ended = true;
  const said = Array.from({ length: REWIND + 1 }, () => act(r, 'E')[0].t);
  assert.deepEqual(said, [...Array(REWIND - 1).fill('rewinding'), 'rewound', 'playing']);
  assert.deepEqual([r.turn, r.tvs[0].left], [REWIND + 1, TAPE]);
  // It lights up every seat by night, and only while it's on
  r = sat({ x: 0, y: 9 });
  r.night = true;
  assert(seats(r, r.tvs[0]).every((i) => lit(r, spot(i))));
  r.tvs[0].left = 0;
  assert(!seats(r, r.tvs[0]).some((i) => lit(r, spot(i))));
  // Moose isn't scared of a TV
  r = shop([], { pal: { at: { x: 3, y: 2 }, gone: 0, away: 0, sent: false, has: null } });
  act(r, 'E');
  assert(palHere(r));
  // The clerk takes no turn, and nobody throws a bottle at the counter
  r = shop([]);
  r.tiles[idx({ x: 2, y: 1 })] = 'Y';
  assert.deepEqual([act(r, 'W').map((e) => e.t), r.turn, act(r, `t${idx({ x: 2, y: 1 })}`), r.bottles], [['clerk'], 0, [], 3]);
  // In real layouts, pressing everything: a tape never runs longer, no two share a seat, and nobody is left staring at one that's off
  let full = 0;
  for (let seed = 0; seed < 150; seed++) {
    const r = newRaid({ seed, night: seed % 2 === 1, hungry: false, tier: seed % 3, site: 'video', ...(seed % 3 ? { withCumin: true } : { withMoose: true }) });
    const d = dice(seed, 'zap');
    for (let i = 0; i < 120; i++) {
      Object.assign(r, { hp: 4, over: null });
      const tv = DIRS.find((w) => tvAt(r, { x: r.at.x + STEP[w].x, y: r.at.y + STEP[w].y }));
      const to = d.pick(r.tvs);
      act(r, tv && d.next() < 0.6 ? tv : d.next() < 0.6 ? (wayTo(r, r.at, to.at) ?? '.') : d.pick(DIRS));
      const sat = r.zombies.filter(watching);
      assert(r.tvs.every((t) => t.left <= TAPE && t.wound < REWIND) && sat.every((z) => r.tvs[z.tv!].left > 0));
      assert(r.zombies.every((z) => z.tv === undefined || watching(z)));
      const there = sat.filter(seated);
      assert(there.every((z) => seats(r, r.tvs[z.tv!]).includes(idx(z.at))));
      full = Math.max(full, there.length);
    }
  }
  assert(full >= 4, `a full house now and then, not ${full} at most`);
}

const HEARD_ALL = Object.fromEntries(ALL_CALLS.map((id) => [id, HEARD]));
// ---- Wren, at the workshop: three visits, and a grade ----
{
  const setup = (wren: number, night: boolean, seed: number, more: Partial<Setup> = {}): Setup => ({ seed, night, hungry: false, tier: 1, site: 'workshop', ...withWren(wren, night), ...more });
  const front = (r: Raid) => ({ x: r.maker!.bench.x, y: r.maker!.bench.y + 1 });
  /** Straight to the bench, with nobody about. */
  const there = (r: Raid) => (r.zombies = [], r.at = { x: front(r).x, y: front(r).y + 1 }, r);
  const kinds = (ev: ReturnType<typeof act>) => ev.map((e) => e.t);

  // She changes nothing about the place, so a raid without her plays out the same
  for (let seed = 0; seed < 40; seed++)
    for (const [wren, night] of [[0, false], [0, true], [2, true], [3, false]] as const) {
      const [a, b] = [newRaid(setup(wren, night, seed)), newRaid({ ...setup(wren, night, seed), wren: undefined })];
      assert.deepEqual([a.tiles, a.finds, a.zombies, a.traps], [b.tiles, b.finds, b.zombies, b.traps]);
      assert(a.maker && !b.maker);
    }

  // 1. By day, up to her bench
  let r = there(newRaid(setup(0, false, 5)));
  for (const t of r.traps) t.sprung = true;
  assert.equal(r.maker!.mood, 'hidden');
  r.at = { ...r.at, y: r.at.y + 4 };
  while (steps(r.at, r.maker!.bench) > 5) r.at.y--;
  r.at = { x: front(r).x, y: r.maker!.bench.y + 3 };
  r.tiles[idx(r.at)] = '.';
  assert(kinds(act(r, '.')).includes('clink') && r.wren === 0, 'you hear her first');
  r.at = { ...front(r), y: front(r).y + 1 };
  r.tiles[idx(front(r))] = r.tiles[idx(r.at)] = '.';
  assert(kinds(act(r, 'N')).includes('met') && r.wren === 1 && r.maker!.mood === 'bench');
  assert.equal(blame(r), 'none', 'these went off by themselves, for this test');
  for (const [by, whose] of [['you', 'you'], ['roller', 'you'], ['cumin', 'cumin'], ['zombie', 'zombie']] as const) assert.equal(blame({ ...r, traps: [{ ...r.traps[0], sprung: true, by }] }), whose);
  assert(!canHand(r) && act(r, 'hand').length === 0, 'one step a raid');
  // Not by night, when she's asleep
  r = there(newRaid(setup(0, true, 5)));
  r.tiles[idx(front(r))] = r.tiles[idx(r.at)] = '.';
  assert(kinds(act(r, 'N')).includes('warm') && r.wren === 0);

  // 2. By night: the parts, then twelve turns without a zombie near her
  r = newRaid(setup(1, true, 7));
  assert.deepEqual(r.traps.map((t) => t.sprung), [true, true, true, false, false, false], 'most of the traps have gone off');
  there(r).at = front(r);
  assert(canHand(r) && owed(r) === 0 && r.maker!.parcel === LIST);
  const before = r.turn;
  assert(kinds(act(r, 'hand')).includes('handed') && r.turn === before + 1 && r.maker!.handed && r.maker!.parcel === 0 && r.wren === 1);
  assert(r.coming, 'and one is on its way');
  r.coming = null;
  let n = r.maker!.n;
  r.zombies = [zombie(r.maker!.bench.x, r.maker!.bench.y + KEEP_OFF, { stun: 99, hp: 9 })];
  r.tiles[idx(r.zombies[0].at)] = '.';
  assert(elbowRoom(r).includes(idx(r.zombies[0].at)));
  assert(kinds(act(r, '.')).includes('paused'));
  for (let i = 0; i < 5; i++) assert(!kinds(act(r, '.')).includes('paused') && r.maker!.n === n, 'she waits, and forgets nothing');
  r.zombies = [];
  let clangs = 0;
  for (; r.wren === 1; n++) clangs += act(r, '.').filter((e) => e.t === 'noise' && e.from === 'clang').length;
  assert.deepEqual([n, clangs, r.wren, r.maker!.handed, r.maker!.mood], [WORK, 2, 2, false, 'bench'], 'twelve turns in all, hammering now and then');
  // Without parts from camp, those in your bag will do. By day, she won't have them
  r = there(newRaid(setup(1, true, 7, { parcel: 1 })));
  r.at = front(r);
  assert(!canHand(r) && owed(r) === 1);
  r.bag = ['food', 'parts', 'parts'];
  act(r, 'hand');
  assert.deepEqual(r.bag, ['food', 'parts'], 'and only as many as it takes');
  r = there(newRaid(setup(1, false, 7)));
  Object.assign(r, { at: front(r), bag: ['parts', 'parts'] });
  assert(!canHand(r) && act(r, '.').some((e) => e.t === 'chat' && e.why === 'tonight'));

  // 3. By day: her line, with a cart and a trap in it at least
  for (let seed = 0; seed < 120; seed++) {
    const r = newRaid(setup(2, false, seed));
    const { way, bench } = r.maker!;
    assert(same(way[0], front(r)) && tileAt(r, way.at(-1)!) === 'E' && way.slice(0, -1).every((s) => tileAt(r, s) !== 'E') && new Set(way.map(idx)).size === way.length && steps(bench, way[0]) === 1);
    assert(way.every((s, i) => !i || steps(s, way[i - 1]) === 1) && way.every((s) => ['.', 'U', 'E'].includes(tileAt(r, s))));
    assert(way.some((s) => inHerWay(r, s) === 'cart') && way.some((s) => inHerWay(r, s) === 'trap'));
  }
  r = there(newRaid(setup(2, false, 3)));
  r.at = front(r);
  act(r, 'hand');
  assert(r.maker!.mood === 'riding' && lineLeft(r).length);
  for (let i = 0; i < 30 && !r.maker!.waits; i++) act(r, '.');
  const [at, why] = [r.maker!.at, r.maker!.waits];
  assert(why && inHerWay(r, lineLeft(r)[0]) === why);
  let rings = 0;
  for (let i = 0; i < 8; i++) rings += act(r, '.').filter((e) => e.t === 'noise' && e.from === 'ring').length;
  assert(same(r.maker!.at, at) && rings === 2 && r.wren === 2, 'she waits there, and rings');
  // A zombie doesn't stop her
  for (const t of r.traps) t.sprung = true;
  for (const o of r.rollers) r.tiles[idx(o.at)] = '.';
  r.rollers = [];
  r.zombies = [zombie(lineLeft(r)[0].x, lineLeft(r)[0].y, { stun: 99 })];
  assert(kinds(act(r, '.')).includes('ducked'));
  let ridden = false;
  for (let i = 0; i < 20 && !ridden; i++) ridden = kinds(act(r, '.')).includes('ridden');
  assert(ridden && r.wren === RIDDEN && r.maker!.mood === 'gone' && r.over === null);

  // Clumsy bots get through all three, and so can people
  for (const wren of [0, 1, 2]) {
    let through = 0;
    for (let seed = 0; seed < 12; seed++) through += +((play(seed, wren === 1, 'clumsy', 1, 'workshop', withWren(wren, wren === 1)).r.wren ?? 0) > wren);
    assert(through >= 9, `visit ${wren + 1}: ${through} of 12`);
  }

  // What's kept: every step, won or lost, and your parts
  const t: Trip = { ...newTrip(0, 'A', 3), moose: WON_OVER, cumin: YOURS, town: 3, reached: 3, stops: [null, null, null], place: 'town', half: 1, wren: 1, stash: { food: 3, scrap: 0, parts: 3 }, won: { workshop: 5 } };
  const out = setOut(t, 'workshop');
  assert.deepEqual([out.raid!.wren, out.raid!.parcel, out.stash.parts, out.raid!.tier], [1, LIST, 1, OVERTIME_TIER]);
  assert.deepEqual(readCode(makeCode(out)), out);
  assert.equal(setOut({ ...t, half: 0 }, 'workshop').raid!.parcel, undefined, 'nothing to bring by day');
  assert.equal(setOut(t, 'bookstore').raid!.wren, undefined);
  const open_ = () => openRaid(out.raid!);
  assert.deepEqual([comeBack(out, { ...open_(), over: 'lost' })].map((o) => [o.wren, o.handed, o.stash.parts]), [[1, false, 3]], 'not handed over yet: they come home');
  const given = open_();
  Object.assign(given, { zombies: [], at: front(given) });
  act(given, 'hand');
  const lost = comeBack(out, { ...given, over: 'lost' });
  assert.deepEqual([lost.wren, lost.handed, lost.stash.parts], [1, true, 1], 'handed over: she keeps them');
  const again = setOut({ ...lost, half: 3 }, 'workshop');
  assert(again.raid!.handed && !again.raid!.parcel && again.stash.parts === 1);
  const back = openRaid(again.raid!);
  Object.assign(back, { zombies: [], at: front(back) });
  assert(canHand(back) && owed(back) === 0, 'and next time she only has to finish');
  const calledOff = readTrip({ ...out, raid: { ...out.raid!, rules: RAID_RULES - 1 } })!;
  assert.deepEqual([calledOff.raid, calledOff.stash], [null, t.stash], "a raid from older rules is called off, and gives back food and parts");
  // The grade
  const rode = { ...t, wren: RIDDEN };
  for (const grade of GRADES) assert.equal(readCode(makeCode({ ...rode, grade }))!.grade, grade);
  for (const grade of ['B', 1, undefined]) assert.equal(readTrip({ ...rode, grade })!.grade, null);
  for (const wren of [-1, 4, 'x']) assert.equal(readTrip({ ...t, wren })!.wren, 0);
  // From before her: in Portland already, and in the middle of a raid there
  const { wren: _w, handed: _h, grade: _g, ...older } = { ...t, wren: 0 };
  assert.deepEqual(readTrip(older), { ...t, wren: 0 });
  const inShop = setOut({ ...t, wren: 0 }, 'bookstore');
  const { wren: _a, handed: _b, grade: _c, ...olderRaid } = inShop;
  assert.deepEqual(readTrip({ ...olderRaid, raid: { ...inShop.raid!, rules: 10 } }), { ...t, wren: 0, raids: inShop.raids, place: 'town' });
  // The milestone, and what it leaves
  assert.deepEqual([0, 2, RIDDEN].map((wren) => milestones({ ...t, wren })[0]).map((m) => [m.id, m.n, m.of, m.done]), [['mechanic', 0, 3, false], ['mechanic', 2, 3, false], ['mechanic', 3, 3, true]]);
  assert(canFinish(rode) && !roadOpen({ ...rode, packed: true }), 'the sidecar is still to come');
  assert.deepEqual([[0, false], [1, false], [1, true], [2, false], [2, true], [3, false]].map(([wren, handed]) => partsToGo({ ...t, car: CAR_JOBS.length, wren: wren as number, handed: handed as boolean })), [12, 12, 10, 10, 8, 8], 'the shop knows which parts are spoken for');

  // Once it's done she's at camp, and works on the car there, by day and by night
  const moved = openRaid(setOut({ ...rode, grade: 'A' }, 'workshop').raid!);
  assert.equal(moved.maker!.mood, 'moved', 'her bench at the school is empty');
  const here: Trip = { ...rode, grade: 'A', car: CAR_JOBS.length, stash: { food: 3, scrap: 0, parts: 8 } };
  assert.deepEqual(fittingsOf(here), ['sidecar', 'helmet', 'rack']);
  for (const half of [0, 1]) {
    assert(fitterIn({ ...here, half }) && !fitterIn({ ...here, half, wren: 2 }));
    for (const id of fittingsOf(here)) {
      const b = fit({ ...here, half }, id)!;
      assert.deepEqual([b.fitted, b.stash.parts], [[id], 8 - FITTINGS[id].parts]);
      assert.deepEqual(readCode(makeCode(b)), b, 'and the save keeps it');
      assert.deepEqual([fit(b, id), fit({ ...here, wren: 2 }, id), fit({ ...here, stash: { ...here.stash, parts: FITTINGS[id].parts - 1 } }, id)], [null, null, null], 'once, by her, with the parts');
      assert.equal(milestones(b)[1].done, id === 'sidecar');
      assert.deepEqual([b.friends.moose, b.friends.cumin.points], [here.friends.moose, id === 'helmet' ? HELMET_PUSH : 0]);
      assert.equal(helmetOn(b), id === 'helmet');
    }
  }
  assert(HELMET_PUSH <= HEATER_PUSH, 'or a save would cut it off');
  for (const level of [1, 2]) for (const points of [0, needed(level)]) {
    const b = fit({ ...here, friends: { ...here.friends, cumin: { ...newFriend(), level, points } } }, 'helmet')!;
    assert.deepEqual([b.friends.cumin.points, readCode(makeCode(b))], [points + HELMET_PUSH, b], 'nothing of it is lost');
  }
  // Dad's second call: only the road out waits for it
  assert.deepEqual([nextCall({ ...here, wren: 2, calls: { ...HEARD_ALL, wren: undefined } }), nextCall({ ...here, calls: { ...HEARD_ALL, wren: undefined } })], [null, 'wren']);
  const all: Trip = { ...here, fitted: ['sidecar'], packed: true, calls: { ...HEARD_ALL, wren: undefined } };
  assert(roadOpen(all) && !signWaits(all) && townWaits(all, 'road') === 'wren' && (['bookstore', 'workshop', 'other'] as const).every((p) => townWaits(all, p) === null));
  assert.equal(townWaits(hear(all, 'wren'), 'road'), null);
  // A save from before all this, past her last visit: she's there, and so is the call
  const past = readTrip(JSON.parse(JSON.stringify({ ...here, fitted: ['heater', 'seat'], calls: { hello: HEARD, town3: HEARD, moose: HEARD, dog: HEARD } })))!;
  assert.deepEqual([past.wren, past.fitted, nextCall(past), fit(past, 'sidecar')!.fitted], [RIDDEN, ['heater', 'seat'], 'wren', ['heater', 'seat', 'sidecar']]);
  // She has a tile by the car, in nobody's way
  let close = 0;
  for (let seed = 0; seed < 300; seed++) {
    const c = campOf({ seed, town: 3 });
    const cat = seat(c, c.start, 1 + (seed % 4))!;
    const dog = dogSeat(c, c.start, cat)!;
    const s = benchAt(c, c.start, [cat, dog]);
    assert(s && !thingAt(c, s) && ![c.start, cat, dog].some((o) => same(o, s)), 'a tile of her own');
    assert(fair({ ...c, cells: c.cells.map((k, i) => (!k && [s, cat, dog].some((o) => i === o.y * c.w + o.x) ? 'stump' : k)) }), 'and everything is still in reach');
    if (c.cells.some((k, i) => k === 'car' && Math.abs((i % c.w) - s.x) + Math.abs(Math.floor(i / c.w) - s.y) <= 3)) close++;
  }
  assert(close > 290, `by the car ${close} times in 300`);
}

// ---- The bookstore: shelves on wheels ----
{
  const shop = (shelves: [number, number][], more: Partial<Raid> = {}): Raid => {
    const o: Raid = { ...empty(), site: 'bookstore', tiles: Array(108).fill('.'), ...more };
    for (let x = 0; x < COLS; x++) o.tiles[99 + x] = 'E';
    o.rollers = shelves.map(([x, y], id) => ({ id, at: { x, y }, on: '.' }));
    for (const { at } of o.rollers) o.tiles[idx(at)] = 'U';
    return o;
  };
  const where = (o: Raid) => [o.at, ...o.rollers.map((s) => s.at)].map((s) => `${s.x},${s.y}`).join(' ');
  let r = shop([[4, 5]]);
  let ev = act(r, 'N');
  assert.deepEqual([where(r), r.turn, tileAt(r, { x: 4, y: 5 }), tileAt(r, { x: 4, y: 4 })], ['4,5 4,4', 1, '.', 'U'], 'you walk into it, and it goes a step with you behind it');
  assert(ev.some((e) => e.t === 'noise' && e.from === 'roll' && e.size === HEAR_ROLL));
  act(r, 'pS');
  assert.deepEqual([where(r), r.turn], ['4,6 4,5', 2], 'and backing up brings it along');
  // What won't go costs no turn and makes no sound
  for (const t of ['#', 's', 'H', 'E'] as const) {
    r = shop([[4, 5]]);
    r.tiles[idx({ x: 4, y: 4 })] = t;
    assert.deepEqual([act(r, 'N').map((e) => e.t), r.turn, where(r)], [['stuck'], 0, '4,6 4,5'], `not onto ${t}`);
  }
  r = shop([[4, 5], [4, 4]]);
  assert.equal(pushing(r, 'N'), 'wall', 'one at a time');
  assert.deepEqual([pulling(r, 'E'), act(r, 'pE').length, r.turn], [null, 0, 0], 'only one right behind you comes along');
  // Zombies: pushed back, or pinned
  r = shop([[4, 5]], { zombies: [zombie(4, 4)] });
  ev = act(r, 'N');
  assert(ev.some((e) => e.t === 'nudged' && e.at.y === 3) && where(r) === '4,5 4,4' && r.zombies[0].hp === 2, 'it slides back, unhurt');
  r = shop([[4, 5]], { zombies: [zombie(4, 4)] });
  r.tiles[idx({ x: 4, y: 3 })] = '#';
  assert.deepEqual([act(r, 'N').map((e) => (e.t === 'stuck' ? e.why : e.t)), r.turn], [['zombie'], 0], 'with a wall behind it, nothing moves');
  r = shop([[4, 5]], { zombies: [zombie(4, 7)] });
  assert.equal(pulling(r, 'S'), 'zombie', 'nor can you back into one');
  // But never when that's your only way out
  r = shop([[4, 5]], { zombies: [zombie(4, 4), zombie(3, 4, { id: 2 }), zombie(5, 4, { id: 3 })] });
  for (const [x, y] of [[3, 6], [5, 6], [4, 7], [3, 5], [5, 5], [4, 3]]) r.tiles[idx({ x, y })] = '#';
  act(r, 'N');
  assert.equal(where(r), '4,5 4,4', 'it squeezes past the others, and you get out');
  // They can't see past one, nor bite across it
  r = shop([[4, 5]], { zombies: [zombie(4, 3, { face: 'S' })] });
  assert(watched(r, r.zombies[0]).includes(idx({ x: 4, y: 4 })) && !watched(r, r.zombies[0]).includes(idx({ x: 4, y: 6 })));
  r = shop([[4, 5], [3, 6], [5, 6], [4, 7]], { zombies: [zombie(4, 4, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 3 })] });
  for (let i = 0; i < 12; i++) act(r, '.');
  assert.equal(r.hp, HEARTS, 'shelves all round keep them off');
  // Loot under one, Moose where one goes, and Cumin's charge, which stops at one
  r = shop([[4, 5]], { drops: [{ at: idx({ x: 4, y: 4 }), what: 'scrap', n: 1 }] });
  act(r, 'N');
  assert.deepEqual([r.bag, r.drops], [['scrap'], []], 'what was lying there is yours again');
  r = shop([[4, 5]], { pal: { at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null } });
  act(r, 'pS');
  assert(palHere(r) && open(tileAt(r, r.pal!.at)) && !same(r.pal!.at, r.at), 'he hops aside, and stays');
  r = shop([[4, 3]]);
  assert.deepEqual(lane(r, 'N').map((s) => s.y), [5, 4]);
  // High shelves
  r = shop([]);
  r.tiles[idx({ x: 4, y: 5 })] = 'T';
  r.finds[idx({ x: 4, y: 5 })] = ['food', 'food'];
  assert.deepEqual([act(r, 'N'), r.turn, r.bag.length], [[{ t: 'high', what: 'food', n: 2, at: { x: 4, y: 5 } }], 0, 0], 'too high by hand');
  r.casts = 1;
  assert(act(r, `r${idx({ x: 4, y: 5 })}`).some((e) => e.t === 'pulled') && r.bag.length === 2 && !r.casts, 'but not for the rod');

  // No arrangement can trap you. Move shelves about at random, with zombies there: every move can be undone, and whenever you're shut in there's a way to the road
  let shut = 0;
  let rolls = 0;
  for (let seed = 0; seed < 240; seed++) {
    const r = newRaid({ seed, night: seed % 2 === 1, hungry: false, tier: seed % 3, site: 'bookstore', ...(seed % 3 ? {} : { withMoose: true }) });
    const d = dice(seed, 'shelves');
    const undo: Act[] = [];
    for (let i = 0; i < 160; i++) {
      Object.assign(r, { hp: 4, over: null }); // whatever they do to you
      const near = DIRS.filter((w) => rollerAt(r, { x: r.at.x + STEP[w].x, y: r.at.y + STEP[w].y }));
      const way = near.length && d.next() < 0.75 ? d.pick(near) : d.pick(DIRS);
      const was = structuredClone(r);
      const a: Act = near.includes(way) && d.next() < 0.5 ? `p${OPPOSITE[way]}` : way;
      assert(isAct(a));
      const moved = act(r, a).find((e) => e.t === 'rolled');
      assert(r.rollers.every((o) => tileAt(r, o.at) === 'U') && r.tiles.filter((t) => t === 'U').length === r.rollers.length && open(tileAt(r, r.at)));
      const w = DIRS.find((o) => r.at.x + STEP[o].x === was.at.x && r.at.y + STEP[o].y === was.at.y);
      if (w) undo.push(moved && a[0] !== 'p' ? `p${w}` : w);
      if (moved) {
        rolls++;
        const back = { ...structuredClone(r), zombies: [] };
        act(back, undo.at(-1)!);
        assert.deepEqual([back.tiles, back.at], [was.tiles, was.at], `raid ${seed}: undone`);
      }
      const walk = flood(r.tiles, [idx(r.at)], () => false);
      if ([...walk].some((i) => r.tiles[i] === 'E')) continue;
      shut++;
      for (const w of DIRS) assert.notEqual(pushing(r, w), 'zombie', `raid ${seed}: no zombie keeps you shut in`);
      // The way out: everything you did, backwards, until you're on the road
      const out: Raid = { ...structuredClone(r), zombies: [], drops: [], pal: null, hp: 4 };
      for (const a of [...undo].reverse()) if (tileAt(out, out.at) !== 'E') act(out, a), out.zombies = []; // nor any that turn up meanwhile
      assert.equal(tileAt(out, out.at), 'E', `raid ${seed}: a way out`);
    }
  }
  assert(rolls > 5000 && shut > 100, `tried it often enough: ${rolls} moves, shut in ${shut} times`);
}

// ---- The film museum: wax figures, and some that aren't ----
{
  const figure = (x: number, y: number, more: Partial<Figure> = {}): Figure => ({ id: 50 + x + y * 9, at: { x, y }, face: 'S', real: true, known: false, stun: 0, ...more });
  const hall = (figures: Figure[], more: Partial<Raid> = {}): Raid => ({ ...empty(), site: 'museum', figures, ...more });
  const does = (r: Raid, a: Act) => act(r, a).map((e) => e.t);
  // It grabs in front and beside it, not behind
  let r = hall([figure(4, 3)]);
  assert.deepEqual(new Set(reach(r, r.figures[0])), new Set([idx({ x: 4, y: 4 }), idx({ x: 3, y: 3 }), idx({ x: 5, y: 3 })]));
  assert.deepEqual([grabs(r).might.size, grabs(r).will.size], [3, 0], 'until you know, it only might');
  assert.deepEqual(does(r, 'N'), [], 'two steps off, it stands still');
  assert.deepEqual([does(r, 'N'), r.hp, r.figures.length, r.zombies[0].id], [['lunged'], HEARTS, 0, 81], 'next to it, it comes alive, but you get a move');
  assert.deepEqual([does(r, '.').includes('bitten'), r.hp], [true, HEARTS - 1], 'and if you stay, it bites');
  for (const turn of [0, 1]) {
    r = hall([figure(4, 4)], { turn, at: { x: 4, y: 6 } });
    act(r, 'N');
    assert(!does(r, 'S').includes('bitten') && !does(r, 'S').includes('bitten') && r.hp === HEARTS, 'whichever turn it is, stepping away saves you');
    r = hall([figure(4, 4)], { turn, at: { x: 4, y: 6 } });
    act(r, 'N');
    assert(does(r, '.').includes('bitten'), 'and dawdling never does');
  }
  r = hall([figure(4, 3, { real: false })]);
  act(r, 'N');
  assert.deepEqual([does(r, 'N'), r.figures.length], [[], 1], 'wax does nothing');
  // From behind
  r = hall([figure(4, 4, { face: 'N' })]);
  assert.deepEqual([does(r, 'N'), does(r, 'N'), r.figures.length, r.bat], [[], ['killed'], 0, 9], 'one quiet hit from behind');
  r = hall([figure(4, 5, { face: 'N' })], { bat: 0 });
  assert(does(r, 'N').includes('lunged'), 'but a shove only wakes it');
  // Wax goes over, loudly, and tells on its neighbors
  r = hall([figure(4, 5, { real: false }), figure(4, 1, { face: 'N' }), figure(8, 1)], { zombies: [zombie(2, 2, { face: 'W' })] });
  assert.deepEqual(act(r, 'N').map((e) => e.t), ['toppled', 'told', 'noise']);
  assert.deepEqual([r.figures.map((f) => [f.known, f.face]), r.zombies[0].mood, r.bat], [[[true, 'S'], [false, 'S']], 'curious', 9], `heard ${HEAR_TOPPLE} steps off`);
  assert.deepEqual([does(r, 'N'), r.at], [[], { x: 4, y: 5 }], 'and its place is free');
  // A whistle: heads turn close by, and zombies come from farther
  r = hall([figure(4, 2, { face: 'N' }), figure(0, 6, { real: false }), figure(8, 5)], { zombies: [zombie(0, 2, { face: 'W' }), zombie(8, 11, { id: 2, face: 'E' })] });
  assert(does(r, 'whistle').includes('told') && r.turn === 1 && r.bottles === 3);
  assert.deepEqual([r.figures.map((f) => f.known), r.figures[0].face], [[true, true, false], 'S'], `it tests ${WHISTLE_TESTS} steps`);
  assert.deepEqual([r.zombies.map((z) => z.mood), grabs(r).will.size, grabs(r).might.size], [['curious', 'calm'], 3, 2], 'a tested wax one is no worry any more');
  assert(!does(r, 'whistle').includes('told'), 'you only find out once');
  r = hall([figure(4, 5, { face: 'N' })]);
  assert(does(r, 'whistle').includes('lunged'), 'never whistle right behind one');
  assert.deepEqual([does({ ...empty() }, 'whistle')], [[]], 'and only here');
  // A bottle turns them the other way, or dazes one
  r = hall([figure(4, 3)]);
  act(r, `t${idx({ x: 4, y: 1 })}`);
  assert.deepEqual([r.figures[0].known, r.figures[0].face], [true, 'N']);
  r = hall([figure(4, 4)]);
  act(r, `t${idx({ x: 4, y: 4 })}`);
  assert.deepEqual([does(r, 'N').includes('lunged'), does(r, 'N')], [false, ['killed']], 'long enough to walk up and hit it');
  // They're in everybody's way
  r = hall([figure(1, 0, { real: false }), ...Array.from({ length: 9 }, (_, x) => figure(x, 1, { real: false }))], { zombies: [zombie(0, 0, { mood: 'chase', goal: { x: 4, y: 0 }, timer: 9 })] });
  for (let i = 0; i < 4; i++) act(r, '.');
  assert.deepEqual(r.zombies[0].at, { x: 0, y: 0 });
  // Moose tells by night, while he's with you
  const cat = (more = {}) => ({ at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null, ...more });
  const told = (more: Partial<Raid>) => { const r = hall([figure(4, 3), figure(5, 3, { real: false }), figure(4, 0)], more); act(r, '.'); return r.figures.map((f) => f.known); };
  assert.deepEqual([told({ night: true, pal: cat() }), told({ night: true }), told({ pal: cat() }), told({ night: true, pal: cat({ gone: 3 }) })], [[true, true, false], [false, false, false], [false, false, false], [false, false, false]]);
}
// ---- The sawmill: the saw draws them off, if they can hear it ----
const mill = (turn: number): Raid => {
  const m = { ...empty(), site: 'sawmill' as const, turn, zombies: [zombie(8, 0, { face: 'E' })] };
  m.tiles[idx({ x: 4, y: 5 })] = 'L';
  m.tiles[idx({ x: 0, y: 3 })] = 'S';
  return m;
};
r = mill(0);
r.pal = { at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null };
assert.equal(act(r, 'N')[0].t, 'sawing');
assert.deepEqual([r.saw, r.loads, r.pal.gone], [SAW_TURNS - 1, SAW_LOADS - 1, 0], 'and Moose puts up with it');
assert.deepEqual([act(r, 'N').some((e) => e.t === 'running'), r.turn], [true, 1], 'pulling it again does nothing');
for (let i = 1; i < SAW_TURNS; i++) assert(r.zombies[0].lured, 'they keep at it while it runs'), act(r, '.');
assert.deepEqual([r.saw, same(r.zombies[0].goal!, { x: 0, y: 3 })], [0, true]);
for (let i = 0; i < 16; i++) act(r, '.'); // it was still on its way when the saw stopped
assert(!r.zombies[0].lured, 'and lose interest afterwards');
r.loads = 0;
assert.deepEqual([act(r, 'N').map((e) => e.t), r.saw], [['nofuel'], 0]);
r = mill(DRIZZLE);
act(r, 'N');
for (let i = 1; i < POUR; i++) act(r, '.');
assert.equal(r.zombies[0].mood, 'calm', 'nobody hears it in a downpour');
// The crank comes home with you, or not at all
const crankless = { ...newTrip(0, 'A', 3), town: 1, reached: 1, stops: [null] };
const toMill = setOut(crankless, 'sawmill');
assert.deepEqual([toMill.raid!.crank, setOut(crankless, 'cannery').raid!.crank, readCode(makeCode(toMill))], [true, undefined, toMill]);
const inMill = openRaid(toMill.raid!);
assert(Object.values(inMill.finds).some((f) => f.includes('crank')));
assert.equal(comeBack(toMill, { ...inMill, gotCrank: true, over: 'lost' }).crank, false, 'lose, and it is still there');
const cranked = comeBack(toMill, { ...inMill, gotCrank: true, over: 'left' });
assert.deepEqual([cranked.crank, setOut(cranked, 'sawmill').raid!.crank, readCode(makeCode(cranked))], [true, undefined, cranked], 'once is enough');
const { crank: _c, ...beforeCrank } = { ...crankless, opened: true };
assert.deepEqual([readTrip(beforeCrank)!.crank, readTrip({ ...beforeCrank, opened: false })!.crank], [true, false], "a road that was open stays open");

const rounds = [{ x: 1, y: 1 }, { x: 3, y: 1 }];
r = store([zombie(1, 1, { rounds, beat: 0 })]);
r.at = { x: 8, y: 11 };
const stops = new Set<number>();
for (let i = 0; i < 20; i++) act(r, '.'), stops.add(r.zombies[0].at.x);
assert.deepEqual([...stops].sort(), [1, 2, 3], 'the manager does his rounds');
r = store([zombie(4, 5, { rounds, beat: 0 })]);
const lock = idx({ x: 5, y: 6 });
r.tiles[lock] = r.tiles[0] = 'K';
assert.deepEqual([act(r, 'E').map((e) => e.t), r.turn], [['locked'], 0], 'no key, no way in, and trying costs nothing');
assert(act(r, 'N').some((e) => e.t === 'found' && e.what === 'key') && r.key);
assert(act(r, 'E').some((e) => e.t === 'unlocked') && !r.tiles.includes('K'), 'his key opens both doors');

let shop = setOut({ ...newTrip(0, 'A', 3), wins: 5 }, 'grocery');
assert.deepEqual([shop.raid!.site, shop.raid!.tier], ['grocery', 0], 'your first time there is gentle, whatever you did elsewhere');
assert.deepEqual(readCode(makeCode(shop)), shop, 'the site is in the save and the code');
shop = comeBack(shop, { ...openRaid(shop.raid!), bag: ['food'], over: 'left' });
assert.deepEqual([shop.wins, shop.won, winsAt(shop, 'grocery')], [5, { grocery: 1 }, 1], 'wins count where you won them');
assert.equal(setOut(shop, 'grocery').raid!.tier, 1);
assert.equal(setOut(shop).raid!.tier, 2);
assert.deepEqual(readCode(makeCode(shop)), shop);
assert.equal(readTrip({ ...setOut(shop), raid: { ...setOut(shop).raid!, site: 'moon' } })!.raid!.site, 'gas');
assert.deepEqual(readTrip({ ...shop, won: { grocery: -2, moon: 4 } })!.won, {});

let t = setOut(newTrip(0, 'A', 3));
assert.equal(t.stash.food, 2);
assert.deepEqual(readCode(makeCode(t)), t, 'a raid under way is in the code');
t.raid!.acts.push('N', '.', 'W');
assert.deepEqual(openRaid(readTrip(JSON.parse(JSON.stringify(t)))!.raid!), openRaid(t.raid!));
assert.deepEqual(readTrip({ ...t, raid: { ...t.raid!, rules: 0 } }), { ...t, raid: null, stash: { ...t.stash, food: 3 } }, 'a raid from older rules is refunded');
const home = { ...openRaid(t.raid!), bag: ['parts', 'parts', 'food'] as Raid['bag'], over: 'left' as const };
assert.deepEqual(comeBack(t, home).stash, { food: 3, scrap: 0, parts: 2 });
assert.deepEqual(comeBack(t, { ...home, over: 'lost' }).stash, { food: 2, scrap: 0, parts: 0 }, 'lose, and only the haul and the food are gone');
assert.equal(comeBack(t, home).half, 1);
assert.equal(comeBack(t, home).place, 'town', 'you walk back into town');
assert.equal(comeBack({ ...t, place: 'town' }, { ...home, over: 'lost' }).place, 'camp', 'or wake up at camp');
const rested = sleep(newTrip(0, 'A', 3))!;
assert.deepEqual([rested.half, rested.stash.food], [1, 3 - SLEEP_FOOD], 'sleep takes half a day and some food');
assert.equal(sleep({ ...rested, stash: { food: 0, scrap: 5, parts: 5 } }), null, 'no food, no sleep');
assert(setOut({ ...t, stash: { food: 0, scrap: 0, parts: 0 } }).raid!.hungry, 'broke is never stuck');

// ---- How a raid went, for the panel at its end ----
{
  const log = (seed: number, did: string, more: Partial<RaidLog> = {}): RaidLog => ({ ...setOut(newTrip(0, 'A', 3)).raid!, seed, moose: WON_OVER, acts: did.split('') as Act[], ...more });
  const bitten = log(50, 'NNEWNNNNEENNEESWWWWWWWNNNENESSSSSEEEEESSSNNWNWSSSS');
  const lost = log(1, 'NNWWWWNNNNEENNWNNNSSSSSSSEEEWNNWESSEESEEEWENNNWNESSW....NNNNWNNENNWNWNSSSSWSSES.WNSE');
  const unseen = log(30, 'NWNWWWNNNNNEENENEEESESESSEESSSNNWNNWNNNENWWSWWWWEEEESSSESSSSSS');
  assert.deepEqual(recap(bitten), { turns: 50, bites: 2, spotted: 2 });
  assert.deepEqual([recap(lost), openRaid(lost).over], [{ turns: 84, bites: 3, spotted: 4 }, 'lost'], 'the bite that ends it counts too');
  assert.deepEqual(recap(unseen), { turns: 62, bites: 0, spotted: 0 });
  // Counted along the way, as the screen shows it, and after the game was closed halfway: the same
  for (const l of [bitten, lost, unseen]) {
    const half = l.acts.length >> 1;
    const saved = readTrip(JSON.parse(JSON.stringify({ ...setOut(newTrip(0, 'A', 3)), raid: { ...l, acts: l.acts.slice(0, half) } })))!.raid!;
    const live = openRaid(saved);
    for (const a of l.acts.slice(half)) {
      act(live, a);
      saved.acts.push(a);
    }
    const before = JSON.stringify(l);
    assert.deepEqual([recap(saved), live.turn], [recap(l), recap(l).turns], 'closing the game halfway changes nothing');
    assert.equal(JSON.stringify(l), before, 'and counting changes nothing either');
  }
  assert.deepEqual(recap({ ...bitten, acts: [] }), { turns: 0, bites: 0, spotted: 0 });
  // Hearts aren't bites: the vending machine takes one too
  const glass = log(135, 'NNNNN');
  assert.deepEqual([openRaid(glass).hp, recap(glass).bites], [HEARTS - 1, 0], 'an arm in the machine is not a bite');
  // At the museum, one that lunges has seen you
  let lunge: RaidLog | null = null;
  for (let seed = 0; seed < 40 && !lunge; seed++) {
    const l = log(seed, '', { site: 'museum', tier: 1 });
    const m = openRaid(l);
    const f = m.figures.find((f) => f.real);
    for (let i = 0; f && i < 25; i++) {
      const d = wayTo(m, m.at, f.at, () => false) ?? DIRS.find((d) => steps({ x: m.at.x + STEP[d].x, y: m.at.y + STEP[d].y }, f.at) < steps(m.at, f.at))!;
      const ev = act(m, d);
      l.acts.push(d);
      if (ev.some((e) => e.t === 'spotted')) break;
      if (ev.some((e) => e.t === 'lunged')) { lunge = l; break; }
    }
  }
  assert(lunge, 'one lunges somewhere');
  assert.equal(recap(lunge).spotted, 1, 'a figure that lunges has spotted you');

  const mood = (turns: number, bites: number, spotted: number, won = true, carried = true, helped = false) => moodOf({ turns, bites, spotted }, won, carried, helped);
  assert.deepEqual([mood(60, 0, 0), mood(5, 0, 0), mood(200, 0, 0), mood(60, 0, 0, true, false)], ['unseen', 'unseen', 'unseen', 'ghost'], 'never being spotted always gets its mention');
  assert.deepEqual([mood(60, 0, 2, true, false), mood(60, 2, 5), mood(60, 1, 5), mood(LONG, 1, 2), mood(SHORT, 0, 1), mood(60, 1, 2), mood(60, 0, 2)], ['empty', 'chewed', 'chased', 'long', 'short', 'nipped', 'fine']);
  assert.deepEqual([mood(60, 3, 3, false), mood(SHORT, 3, 3, false)], ['lost', 'lostSoon']);
  assert.deepEqual([mood(60, 0, 2, true, false, true), mood(60, 1, 2, true, false, true), mood(60, 0, 0, true, false, true), mood(60, 0, 2, true, true, true)], ['errand', 'nipped', 'unseen', 'fine'], 'an empty bag after a visit to Wren is never for nothing');
  for (const lines of [...Object.values(AFTER).flatMap((all) => Object.values(all)), ...Object.values(ALONE)]) {
    assert(lines.length > 1 && new Set(lines).size === lines.length && inTurn(lines, 7) !== inTurn(lines, 8), 'never the same line on two raids in a row');
    for (const line of lines) assert(line.length <= 100, `fits on a small phone: ${line}`);
  }
}

// ---- What you bring along ----
const plain = { seed: 5, night: true, hungry: false, tier: 1 };
const { kit: _, ...bare } = newRaid({ ...plain, kit: { bottles: 0, hits: 0, room: 0, hearts: 0 } });
assert.deepEqual(bare, newRaid(plain), 'a raid begun before the shop plays out the same');
const packed = { ...newTrip(0, 'A', 3), bottles: 2, gear: ['bat', 'bag'] as ('bat' | 'bag')[] };
assert.deepEqual(readCode(makeCode(setOut(packed))), setOut(packed), 'bottles and gear are in the save and the code');
const out = openRaid(setOut(packed).raid!);
assert.deepEqual([out.bottles, out.bat, out.room], [5, 15, 6]);
assert.deepEqual([out.tiles, out.finds, out.zombies], ((o) => [o.tiles, o.finds, o.zombies])(openRaid(setOut(newTrip(0, 'A', 3)).raid!)), 'gear changes you, not the site');
for (const over of ['left', 'lost'] as const)
  for (const [thrown, kept] of [[0, 2], [3, 2], [4, 1], [5, 0]])
    assert.equal(comeBack(setOut(packed), { ...out, bottles: 5 - thrown, over }).bottles, kept, 'the free bottles go first, and what you did not throw is yours');
assert.equal(comeBack(setOut(newTrip(0, 'A', 3)), { ...out, bottles: 4, over: 'left' }).bottles, 0, 'found ones stay behind');
assert.deepEqual(comeBack(setOut(packed), { ...out, bat: 0, over: 'lost' }).gear, ['bat', 'bag'], 'gear is never lost');
assert.deepEqual([readTrip({ ...packed, bottles: MAX_SPARE + 1 })!.bottles, readTrip({ ...packed, gear: ['tank', 'bag', 'bag'] })!.gear], [0, ['bag']]);
r = { ...empty(), bag: Array(BAG * 2).fill('scrap'), room: BAG + 1 };
r.tiles[idx({ x: 4, y: 5 })] = 's';
r.finds[idx({ x: 4, y: 5 })] = ['food', 'food', 'food'];
act(r, 'N');
act(r, 'N');
assert(act(r, 'N').some((e) => e.t === 'full') && stacks(r.bag).length === BAG + 1, 'a bigger bag holds one slot more, and no more');

// Sleep gives the next raid a heart, once
assert(rested.rested && !newTrip(0, 'A', 3).rested);
const fresh = setOut(rested);
assert.deepEqual([openRaid(fresh.raid!).hp, openRaid(fresh.raid!).hearts, fresh.rested], [HEARTS + 1, HEARTS + 1, false]);
assert.deepEqual(readCode(makeCode(fresh)), fresh, 'the extra heart is in the save and the code');
assert.equal(openRaid(setOut(comeBack(fresh, { ...openRaid(fresh.raid!), over: 'left' })).raid!).hp, HEARTS, 'and only the next one');
assert.equal(openRaid(setOut(sleep(rested)!).raid!).hp, HEARTS + 1, 'sleeping twice still gives one');
assert.equal(openRaid(setOut({ ...rested, stash: { food: 0, scrap: 0, parts: 0 } }).raid!).hp, HEARTS, 'rested but hungry evens out');
assert.deepEqual(readTrip({ ...fresh, raid: { ...fresh.raid!, rules: 0 } }), { ...rested, raids: 1 }, 'a raid called off gives back the rest too');
r = { ...empty(), hp: HEARTS, hearts: HEARTS + 1 };
r.tiles[idx({ x: 4, y: 5 })] = 's';
r.finds[idx({ x: 4, y: 5 })] = ['bandage', 'bandage'];
act(r, 'N');
assert(act(r, 'N').some((e) => e.t === 'keep') && r.hp === HEARTS + 1, 'the extra heart can be healed, and no more');

// ---- The mechanic ----
let b = { ...newTrip(0, 'A', 3), stash: { food: 3, scrap: 9, parts: 5 } };
assert.equal(partsToGo(b), 4, 'four parts in all');
assert.deepEqual(REPAIRS.map((r) => r.parts), [1, 1, 2]);
const left: number[] = [];
while (nextRepair(b)) {
  assert.equal(repair({ ...b, half: 1 }), null, 'never at night');
  assert.equal(repair({ ...b, stash: { ...b.stash, parts: nextRepair(b)!.parts - 1 } }), null, 'never short of parts');
  const was = b;
  b = repair(b)!;
  assert.deepEqual(b, { ...was, bike: was.bike + 1, stash: { ...was.stash, parts: b.stash.parts } }, 'only parts change hands');
  left.push(b.stash.parts);
}
const states = (bike: number, parts: number) => REPAIRS.map((_, i) => repairState({ ...b, bike, stash: { ...b.stash, parts } }, i));
assert.deepEqual(states(0, 9), ['ready', 'later', 'later'], 'however many parts you have, they go in order');
assert.deepEqual(states(2, 1), ['done', 'done', 'short']);
assert.deepEqual(states(3, 9), ['done', 'done', 'done']);
assert.deepEqual(left, [4, 3, 1], 'one repair at a time, in order');
assert.equal(partsToGo(b), 0);
assert.equal(repair(b), null, 'a finished bike takes no more parts');
assert.deepEqual([0, 1, 2].map(mechanicIn), [true, false, true]);
assert.equal(comeBack(setOut(b), { ...home, over: 'lost' }).bike, 3, 'a lost raid never undoes a repair');

// ---- The shop ----
const rich = { ...newTrip(0, 'A', 3), half: 1, stash: { food: 0, scrap: 20, parts: 1 } };
const price = (id: Ware) => WARES[id].scrap;
assert.deepEqual(buy(rich, 'food'), { ...rich, foundFood: true, stash: { food: 1, scrap: 20 - price('food'), parts: 1 } });
assert.deepEqual(buy(rich, 'bottle'), { ...rich, bottles: 1, stash: { ...rich.stash, scrap: 20 - price('bottle') } });
assert.deepEqual(buy(rich, 'swap'), { ...rich, stash: { food: 0, scrap: 20 + SWAP_SCRAP, parts: 0 } }, 'a part for scrap');
const FIRST = OWN.findIndex((own) => own.includes('coat')); // Aberdeen
const later = { ...rich, town: FIRST, reached: FIRST, stops: Array(FIRST).fill(null) };
assert.deepEqual(stockOf(rich), ['food', 'bottle', 'bat', 'bag', 'light', 'swap'], 'what Forks sells');
assert.deepEqual(stockOf({ ...rich, half: 0 }), stockOf(rich), 'by day you see what comes out at night');
assert.deepEqual(stockOf(later), ['food', 'bottle', 'bat', 'bag', 'light', 'coat', 'crate', 'swap'], 'Aberdeen has its own, and what you skipped');
assert.deepEqual(stockOf({ ...later, gear: ['bat', 'light'] }), ['food', 'bottle', 'bag', 'coat', 'crate', 'swap'], 'and nothing you have from before');
assert.deepEqual(TOWNS.map((_, town) => stockOf({ ...rich, town }).includes('crate')), TOWNS.map((_, town) => town === FIRST), 'crates only come in there');
const HARBOR = OWN.findIndex((own) => own.includes('lamp')); // Astoria
const north = { ...rich, town: HARBOR, reached: HARBOR, stops: Array(HARBOR).fill(null) };
assert.deepEqual(stockOf(north), ['food', 'bottle', 'bat', 'bag', 'coat', 'heads', 'rod', 'lamp', 'swap'], 'Astoria has the lamp instead of the flashlight');
for (const [town] of TOWNS.entries()) {
  const here = { ...rich, town, reached: town };
  const all = OWN.slice(0, town + 1).flat().filter(isGear);
  for (const g of GEAR) {
    const outdone = g === 'light' && all.includes('lamp');
    assert.equal(stockOf(here).includes(g), all.includes(g) && !outdone, `${TOWNS[town].name}: every upgrade so far is for sale, and none from further on`);
    if (!all.includes(g) || outdone) assert.equal(buy(here, g), null);
  }
  for (const gear of [true, false]) assert(stockOf(here).filter((id) => isGear(id) === gear).length <= 9, `${TOWNS[town].name}: a tab of the menu holds nine on a small phone`);
}
for (const [g, night] of [['bat', false], ['bag', false], ['light', true], ['coat', false]] as const) {
  assert.equal(wareState({ ...later, half: 0 }, g), night ? 'dark' : 'ready', `${g}: ${night ? 'only at night' : 'all day'}`);
  const got = buy(later, g)!;
  assert.deepEqual(got, { ...later, gear: [g], stash: { ...later.stash, scrap: 20 - price(g) } });
  assert.deepEqual([wareState(got, g), wareState({ ...got, half: 0 }, g), buy(got, g)], ['owned', 'owned', null], 'and you buy each once');
  assert.deepEqual(readCode(makeCode(setOut(got))), setOut(got), `${g}: it's in the save, and on the raid`);
}
// Astoria's own
for (const [g, night] of [['rod', false], ['lamp', true]] as const) {
  assert.equal(wareState({ ...north, half: 0 }, g), night ? 'dark' : 'ready');
  const got = buy({ ...north, gear: ['bat'] }, g)!;
  assert.deepEqual(got, { ...north, gear: ['bat', g], stash: { ...north.stash, scrap: 20 - price(g) } });
  assert.deepEqual(readCode(makeCode(setOut(got, 'docks'))), setOut(got, 'docks'), `${g}: it's in the save, and on the raid`);
}
const torch: Trip = { ...north, gear: ['bat', 'light'] };
assert.deepEqual([kitOf(torch).light, wareState(torch, 'lamp'), readTrip(torch)!.gear], [1, 'ready', ['bat', 'light']], 'a flashlight still works in Astoria');
assert.deepEqual([buy(torch, 'lamp')!.gear, kitOf(buy(torch, 'lamp')!).light, kitOf({ ...torch, gear: ['light', 'lamp'] }).light], [['bat', 'lamp'], 2, 2], 'until the lamp takes its place, and they never add up');
assert(!stockOf({ ...later, gear: ['lamp'] }).includes('light'), 'with the lamp, nobody sells you a flashlight');
assert.deepEqual([kitOf(torch).rod, openRaid(setOut({ ...torch, gear: ['rod'] }).raid!).casts], [undefined, CASTS]);
const smelly = buy(buy(north, 'heads')!, 'heads')!;
assert.deepEqual([smelly.heads, smelly.stash.scrap, wareState(smelly, 'heads'), wareState({ ...north, heads: MAX_HEADS - 1 }, 'heads')], [HEADS * 2, 20 - 2 * price('heads'), 'full', 'full'], 'by the pair, as long as a whole pair fits');
assert.deepEqual([MAX_HEADS, MAX_HEADS + 1].map((heads) => readTrip({ ...north, heads })!.heads), [MAX_HEADS, 0], 'never more than you can carry');
assert.deepEqual(readCode(makeCode(setOut(smelly, 'docks'))), setOut(smelly, 'docks'), 'fish heads are in the save, and on the raid');
for (const over of ['left', 'lost'] as const) {
  const r = { ...openRaid(setOut(smelly, 'docks').raid!), over };
  assert.deepEqual([r.heads, comeBack(setOut(smelly, 'docks'), r).heads, comeBack(setOut(smelly, 'docks'), { ...r, heads: 1 }).heads], [4, 4, 1], 'what you did not toss comes home');
}
{
  // Exactly as a raid was saved before any of this, halfway through, with a flashlight and tossing real food
  const log = { rules: RAID_RULES, seed: 1, night: false, hungry: false, tier: 0, site: 'docks', paid: 1, kit: { bottles: 0, hits: 5, room: 0, hearts: 0, light: 1 }, acts: ['E', 'E', 'N'] };
  const { heads: _h, ...before } = { ...torch, raid: log };
  const read = readTrip(JSON.parse(JSON.stringify(before)))!;
  assert.deepEqual([read.raid, read.heads, read.gear], [log, 0, ['bat', 'light']], 'a raid under way goes on as it was');
  const r = openRaid(read.raid!);
  assert.deepEqual([r.heads, r.casts, baits(r)], [0, 0, r.bag.length]);
}
assert.deepEqual([openRaid(setOut(buy(rich, 'bat')!).raid!).bat, openRaid(setOut(buy(rich, 'bag')!).raid!).room], [15, 6], 'they work from the next raid on');
assert.equal(wareState({ ...rich, bottles: MAX_SPARE }, 'bottle'), 'full');
for (const id of Object.keys(WARES) as Ware[]) {
  const only = id === 'batteries' ? HARBOR + 1 : OWN[HARBOR].includes(id) ? HARBOR : ['poles', 'bell', 'foil', 'flash'].includes(id) ? OWN.findIndex((own) => own.includes(id)) : FIRST;
  const exact = { ...later, town: only, reached: only, stops: Array(only).fill(null), stash: { food: 0, scrap: price(id), parts: id === 'swap' ? 1 : 0 } };
  assert(buy(exact, id), `${id}: exactly enough is enough`);
  assert.equal(buy({ ...exact, stash: { food: 0, scrap: price(id) - 1, parts: 0 } }, id), null, `${id}: less isn't`);
}

// The storm coat and the flashlight
const wet = { ...later, gear: ['coat'] as Trip['gear'] };
const heartsOf = (t: Trip) => openRaid(setOut({ ...t, stash: { food: 3, scrap: 0, parts: 0 } }).raid!).hearts;
assert.deepEqual([later, wet, { ...later, rested: true }, { ...wet, rested: true }].map(heartsOf), [HEARTS, HEARTS + 1, HEARTS + 1, HEARTS + 2], 'the coat adds to the heart from sleeping');
assert.equal(readTrip({ ...setOut(wet), raid: { ...setOut(wet).raid!, rules: RAID_RULES - 1 } })!.rested, false, "a raid that's called off gives back a night's rest, but not for the coat");
assert.equal(readTrip({ ...setOut({ ...wet, rested: true }), raid: { ...setOut({ ...wet, rested: true }).raid!, rules: RAID_RULES - 1 } })!.rested, true);
assert.deepEqual(Object.keys(kitOf(rich)), ['bottles', 'hits', 'room', 'hearts'], 'without them, a raid is saved as it always was');
{
  const dim = newRaid({ seed: 5, night: true, hungry: false, tier: 1 });
  const bright = newRaid({ seed: 5, night: true, hungry: false, tier: 1, kit: { bottles: 0, hits: 0, room: 0, hearts: 0, light: 1 } });
  assert.deepEqual([bright.tiles, bright.finds, bright.zombies], [dim.tiles, dim.finds, dim.zombies], 'a flashlight changes what you see, not the site');
  const far = { x: dim.at.x + 4, y: dim.at.y };
  const near = { x: dim.at.x + 3, y: dim.at.y };
  assert.deepEqual([lit(dim, near), lit(dim, far), lit(bright, near), lit(bright, far)], [true, false, true, true], 'one step farther along the road');
  assert(dim.tiles.every((_, i) => !lit(dim, spot(i)) || lit(bright, spot(i))));
  const beam = { ...dim, at: { x: 0, y: 11 }, kit: { ...bright.kit!, light: 2 } };
  assert.deepEqual([4, 5, 6].map((x) => lit({ ...bright, at: beam.at }, { x, y: 11 })), [true, false, false]);
  assert.deepEqual([4, 5, 6].map((x) => lit(beam, { x, y: 11 })), [true, true, false], 'and the lamp one farther still');
}

// Batteries, from the seller in Portland's street: one step farther, for one night raid
{
  const PDX = TOWNS.findIndex((t) => t.name === 'Portland');
  const there: Trip = { ...rich, town: PDX, reached: PDX, stops: Array(PDX).fill(null) };
  assert.deepEqual(TOWNS.map((_, town) => stallOf({ ...rich, town }).includes('batteries')), TOWNS.map((_, town) => town === PDX), 'only there');
  assert(!stockOf(there).includes('batteries') && buy(later, 'batteries') === null, 'and never in a shop');
  assert.deepEqual([wareState(there, 'batteries'), wareState({ ...there, half: 0 }, 'batteries'), buy({ ...there, half: 0 }, 'batteries')], ['ready', 'dark', null], 'by night');
  const one = buy(there, 'batteries')!;
  assert.deepEqual(one, { ...there, batteries: 1, stash: { ...there.stash, scrap: 20 - price('batteries') } });
  const full = { ...there, batteries: MAX_SETS };
  assert.deepEqual([wareState(full, 'batteries'), buy(full, 'batteries')], ['full', null]);
  assert.deepEqual([MAX_SETS, MAX_SETS + 1, -1, 'a'].map((batteries) => readTrip({ ...there, batteries })!.batteries), [MAX_SETS, 0, 0, 0]);
  // They add to whichever light you have, and to the one you start with
  const light = (gear: Trip['gear'], half: number, batteries = 2) => { const t = setOut({ ...there, gear, half, batteries }, 'bookstore'); return [t.raid!.kit!.light ?? 0, t.batteries, !!t.raid!.batteries]; };
  assert.deepEqual([light([], 1), light(['light'], 1), light(['lamp'], 1), light(['lamp'], 1, 0)], [[1, 1, true], [2, 1, true], [3, 1, true], [2, 0, false]], 'a set goes in by itself');
  assert.deepEqual([light([], 0), light(['lamp'], 0)], [[0, 2, false], [2, 2, false]], 'a day raid never takes one');
  const plainNight = setOut(there, 'bookstore').raid!;
  assert(!('light' in plainNight.kit!) && !('batteries' in plainNight), 'without them, a raid is saved as it always was');
  // On the raid, however often the game is closed
  const out = { ...setOut({ ...one, gear: ['lamp'] }, 'bookstore') };
  let r = openRaid(out.raid!);
  const unlit = openRaid(setOut({ ...there, gear: ['lamp'] }, 'bookstore').raid!);
  assert.deepEqual([r.tiles, r.finds, r.zombies], [unlit.tiles, unlit.finds, unlit.zombies], 'they change what you see, not the site');
  assert(r.tiles.every((_, i) => !lit(unlit, spot(i)) || lit(r, spot(i))) && r.tiles.some((_, i) => lit(r, spot(i)) && !lit(unlit, spot(i))), 'and you see more of it');
  let saved = out;
  for (const a of ['N', '.', 'N'] as Act[]) {
    saved = readTrip(JSON.parse(JSON.stringify({ ...saved, raid: { ...saved.raid!, acts: [...saved.raid!.acts, a] } })))! as typeof out;
    saved = readCode(makeCode(saved))! as typeof out;
    r = openRaid(saved.raid!);
    assert.deepEqual([saved.raid!.kit!.light, r.kit!.light, saved.batteries], [3, 3, 0], 'a saved raid keeps its light');
  }
  for (const over of ['left', 'lost'] as const) {
    const home = comeBack(saved, { ...r, over });
    assert.deepEqual([home.batteries, kitOf({ ...home, half: 1 }).light], [0, 2], 'used up afterwards, however it went');
  }
  assert.equal(readTrip({ ...out, raid: { ...out.raid!, rules: RAID_RULES - 1 } })!.batteries, 1, "a raid that's called off gives them back");
  // Saves from before: none, and a raid under way plays on as it was
  const { batteries: _b, ...before } = setOut({ ...there, gear: ['lamp'] }, 'bookstore');
  const read = readTrip(JSON.parse(JSON.stringify(before)))!;
  assert.deepEqual(read, { ...before, batteries: 0 });
  assert.deepEqual(openRaid(read.raid!), openRaid(before.raid!));
  // New until you've heard about them, or have some
  assert.deepEqual([knows(there, 'batteries'), knows(one, 'batteries'), knows({ ...there, looked: hearOf(there, 'batteries') }, 'batteries')], [false, true, true]);
  assert.deepEqual(readCode(makeCode({ ...there, looked: hearOf(there, 'batteries') }))!.looked, ['batteries']);
}

// What's new in a town is marked until you've heard about it
for (const [town, own] of OWN.entries()) {
  let t: Trip = { ...rich, town, reached: town, stops: Array(town).fill(null) };
  const open = Math.min(town, LAST_OPEN);
  const savable = (o: Trip): Trip => ({ ...o, town: open, reached: open, stops: Array(open).fill(null) }); // nobody is kept in a closed town
  assert.deepEqual(newGoods(t), own, `${TOWNS[town].name}: all it has of its own is new at first`);
  assert(own.every((id) => stockOf(t).includes(id)), 'and on the shelves, by day too');
  for (const id of [...own].reverse()) {
    t = { ...t, looked: hearOf(t, id) };
    assert(!newGoods(t).includes(id));
    assert.deepEqual(readCode(makeCode(savable(t))), savable(t), 'it stays that way');
  }
  assert.deepEqual([newGoods(t), t.looked], [[], own]);
  const { looked: _, ...before } = savable(t);
  assert.deepEqual(readTrip(JSON.parse(JSON.stringify(before))), { ...savable(t), looked: [] }, 'a trip from before the marks gets them once, wherever it is');
  assert.deepEqual(readTrip({ ...t, looked: ['moon', own[0], own[0], 'food'] })!.looked, own.slice(0, 1));
}
assert.deepEqual(newGoods({ ...north, gear: ['rod'], heads: 1 }), ['lamp'], 'what you have is never new');
assert(knows({ ...later, crates: 1 }, 'crate') && !knows(north, 'heads'));

// The unmarked crate
const worth = { food: price('food'), scrap: 1, parts: SWAP_SCRAP };
const average = CRATES.reduce((sum, c) => sum + (c ? c.n * worth[c.what] : 0), 0) / CRATES.length;
assert(average < price('crate') && average > price('crate') / 2, `a crate is worth ${average} on average: a gamble, but not a hopeless one`);
const firsts = new Set<string>();
for (let seed = 0; seed < 200; seed++) {
  let c: Trip = { ...later, seed, stash: { food: 0, scrap: 100, parts: 0 } };
  const found = [];
  for (let i = 0; i < CRATES.length * 2; i++) {
    const next = inCrate(c);
    assert.deepEqual([inCrate(readTrip(c)!), inCrate(readCode(makeCode(c))!), inCrate({ ...c, half: c.half + 2 })], [next, next, next], 'neither reloading nor waiting changes the next one');
    const got: Trip = buy(c, 'crate')!;
    const gained = { food: got.stash.food - c.stash.food, scrap: got.stash.scrap - c.stash.scrap + price('crate'), parts: got.stash.parts - c.stash.parts };
    assert.deepEqual(gained, { food: 0, scrap: 0, parts: 0, ...(next ? { [next.what]: next.n } : {}) }, "it's what you get, and it never costs more than its price");
    assert.deepEqual({ ...got, stash: c.stash, crates: c.crates, foundFood: c.foundFood }, c, 'and nothing else changes');
    assert.equal(got.foundFood, c.foundFood || next?.what === 'food');
    found.push(JSON.stringify(next));
    c = got;
  }
  firsts.add(found[0]);
  for (const ten of [found.slice(0, 10), found.slice(10)]) assert.deepEqual(ten.sort(), CRATES.map((p) => JSON.stringify(p)).sort(), 'every ten hold the same mix');
}
assert.equal(firsts.size, 5, 'and the first can be any of them');
assert.equal(wareState({ ...later, half: 0 }, 'crate'), 'dark');
assert.equal(readTrip({ ...later, crates: -1 })!.crates, 0);
// Each shop has words for everything it can sell. The towns' files draw as well, so they need something like a page
(globalThis as { document?: unknown }).document ??= { querySelector: () => null };
const { campNow, LOOKS, shopHello } = await import('../src/towns/index.ts');
const { OVERDUE } = await import('../src/towns/bend.ts');
for (const [town, { shop: words }] of LOOKS.entries()) {
  if (!hasStreet(town)) continue; // so no shop
  if (words.queue) for (const line of [...words.queue.waits, ...words.queue.duck]) assert(line.length <= 100, `too long for the bubble: ${line}`);
  for (const id of stockOf({ ...rich, town })) {
    assert(words.pitch[id], `${TOWNS[town].name}: the ${id} has a name and a line`);
    assert(!WARES[id].night || words.pitch[id].dark, `${TOWNS[town].name}: why the ${id} isn't out by day`);
    assert(isGear(id) ? words.about[id] : id === 'crate' ? words.crate?.duds.length : words.sold[id], `${TOWNS[town].name}: what comes of buying the ${id}`);
  }
  for (const line of [...Object.values(words.pitch).flatMap((p) => [p.line, p.dark ?? '', p.full ?? '']), ...Object.values(words.crate ?? {}).flat(), ...Object.values(words.notNow), ...Object.values(words.fresh ?? {}), ...Object.values(words.sold)]) assert(line.length <= 100, `too long for the bubble: ${line}`);
}
{
  const { BATTERY_CELLAR: b } = await import('../src/towns/portland.ts');
  for (const line of [b.line, b.full, ...b.hello, ...b.sold]) assert(line.length <= 100, `too long for the bubble: ${line}`);
}

// ---- The free scavenging spot ----
let s = { ...newTrip(0, 'A', 3), stash: { food: 0, scrap: 0, parts: 0 } };
let food = 0;
for (let i = 0; i < 300; i++) {
  const [was, found] = [s, underTheSeats(s)];
  s = scavenge(was);
  assert.deepEqual(s, { ...was, foundFood: was.foundFood || found === 'food', half: was.half + 1, stash: { ...was.stash, [found]: was.stash[found] + 1 } }, 'half a day for one thing, even with nothing');
  assert.deepEqual(scavenge(was), s, 'trying again finds the same');
  if (found === 'food') food++;
}
assert(food > 70 && food < 130, 'food about one time in three');
// ---- Moose ----
const cat = (x: number, y: number): Cat => ({ at: { x, y }, den: { x, y }, haunts: [], goal: null, gone: 0, still: 0, seen: false });
const kinds = (r: Raid, a: Act) => act(r, a).map((e) => e.t);
const meet = (moose: number, more: Partial<Raid> = {}): Raid => ({ ...empty(), moose, cat: cat(4, 1), ...more });
// The glimpse
r = meet(0);
assert(!seesMoose(r));
assert.deepEqual([kinds(r, 'N'), r.moose, r.cat], [['glimpse'], 1, null], 'close enough, and he is seen and gone');
r = meet(0);
r.tiles[idx({ x: 4, y: 3 })] = 'x';
act(r, 't13'); // a bottle, onto his very tile
assert.deepEqual([r.moose, r.cat!.gone > 0], [0, true], 'a noise only makes him hide');
for (let i = 0; i < 6; i++) act(r, '.');
assert.deepEqual([r.cat!.gone, kinds(r, 'N')], [0, ['glimpse']], 'and in a while he is back');
// Food and scrap go two to a slot, parts one
assert.deepEqual(stacks(['food', 'parts', 'food', 'scrap', 'food', 'parts']), [{ what: 'food', n: 2 }, { what: 'parts', n: 1 }, { what: 'scrap', n: 1 }, { what: 'food', n: 1 }, { what: 'parts', n: 1 }]);
const holding = (bag: Raid['bag'], find: Raid['bag']) => {
  const r: Raid = { ...empty(), bag };
  r.tiles[idx({ x: 4, y: 5 })] = 's';
  r.finds[idx({ x: 4, y: 5 })] = find;
  return r;
};
r = holding(['parts', 'parts', 'parts', 'parts', 'food'], ['food', 'food']);
assert.deepEqual([kinds(r, 'N').includes('found'), r.bag.length], [true, 6], 'a full row still takes what stacks');
const turnWas = r.turn;
assert.deepEqual([act(r, 'N').find((e) => e.t === 'full'), r.turn], [{ t: 'full', what: 'food', at: { x: 4, y: 5 } }, turnWas], 'and then no more, which takes no turn');
act(r, 'd4');
assert.deepEqual([r.bag, r.turn], [['parts', 'parts', 'parts', 'parts', 'food'], turnWas], 'dropping takes one from the slot, and no turn');
assert(kinds(r, 'N').includes('found'));
r = holding(['parts', 'parts', 'parts', 'scrap', 'scrap', 'food'], ['parts']);
assert(kinds(r, 'N').includes('full'));
act(r, 'd3');
assert(kinds(r, 'N').includes('full'), 'one of two leaves the slot taken');
act(r, 'd3');
assert(kinds(r, 'N').includes('found'), 'both of them free it');
r = holding(['food', 'parts', 'food', 'food'], []);
act(r, 'd0');
assert.deepEqual(stacks(r.bag), [{ what: 'food', n: 2 }, { what: 'parts', n: 1 }], 'what is left closes up');
act(r, 'd9');
assert.equal(r.bag.length, 3, 'an empty slot has nothing to drop');

// The gift
r = meet(1, { at: { x: 4, y: 3 }, bag: ['scrap', 'food', 'food'] });
assert.deepEqual([kinds(r, 'gift'), r.turn], [[], 0], 'too far to give him anything');
assert.deepEqual(kinds(r, 'N'), ['watching']);
assert(canGift(r) && !canGift({ ...r, bag: ['scrap'] }) && !canGift({ ...r, moose: 2 }));
assert.deepEqual([kinds(r, 'gift'), r.moose, r.bag, r.cat], [['gift'], 2, ['scrap', 'food'], null], 'one food, and that is all for this raid');
r = meet(1, { at: { x: 4, y: 2 } });
act(r, 'N');
assert.deepEqual([r.at, r.cat!.at.x === 4 && r.cat!.at.y === 1, r.moose], [{ x: 4, y: 1 }, false, 1], 'he slips aside rather than block the way');
// The slow blink
r = meet(2, { at: { x: 4, y: 3 } });
for (let i = 1; i < BLINK; i++) assert.deepEqual(kinds(r, '.'), ['still']);
assert.deepEqual([kinds(r, '.'), r.moose, r.cat], [['blink'], 3, null], 'three quiet turns near him');
r = meet(2, { at: { x: 4, y: 4 } });
for (let i = 0; i < 5; i++) act(r, '.');
assert.equal(r.moose, 2, 'not from three steps away');
r = meet(2, { at: { x: 4, y: 3 } });
act(r, '.'), act(r, '.');
assert.deepEqual([kinds(r, 't60').includes('flinch'), r.cat!.still, r.cat!.gone], [true, 0, 0], 'a noise starts it again, but he stays');
act(r, '.'), act(r, '.'), act(r, 'E');
assert.equal(r.cat!.still, 0, 'and so does moving');
r = meet(2, { at: { x: 4, y: 3 }, zombies: [zombie(4, 0, { face: 'S', stun: 0 })] });
act(r, '.');
assert(r.cat, 'zombies leave him be');
// The scare: whoever is up groans before a sleeper does, and he runs from it, along the floor
r = meet(0, { zombies: [zombie(4, 2, { mood: 'asleep' }), zombie(4, 8, { id: 2 })] });
assert.deepEqual([groaner(r, r.cat!.at)!.id, groaner(meet(0), { x: 4, y: 1 })], [2, null]);
let cornered = 0;
for (const site of ['gas', 'grocery'] as const)
  for (let seed = 0; seed < 200; seed++) {
    const r = newRaid({ seed, night: true, hungry: false, tier: seed % 3, site, moose: 0 });
    const from = r.cat!.at;
    const before = structuredClone(r);
    const who = groaner(r, from)!;
    const way = flees(r, from, who.at);
    if (!way.length || steps(way.at(-1)!, who.at) <= steps(from, who.at)) cornered++;
    assert(way.every((s, i) => open(tileAt(r, s)) && steps(s, i ? way[i - 1] : from) === 1 && !r.zombies.some((z) => same(z.at, s))));
    assert.deepEqual(r, before, 'and the raid stays as it was');
  }
assert(cornered < 60, 'nearly always away from it');
// With every zombie dead, both visits still count, and he still has somewhere to run
for (const site of ['gas', 'grocery'] as const)
  for (const night of [false, true])
    for (const moose of [0, 1]) {
      const r: Raid = { ...newRaid({ seed: 3, night, hungry: false, tier: 0, site, moose }), zombies: [], bag: ['food'] };
      const from = r.cat!.at;
      r.at = DIRS.map((d) => ({ x: from.x + STEP[d].x, y: from.y + STEP[d].y })).find((s) => open(tileAt(r, s)))!;
      act(r, moose ? 'gift' : '.');
      assert.deepEqual([r.moose, r.cat, groaner(r, from)], [moose + 1, null, null], `${site}: a cleared place counts too`);
      assert(flees(r, from, { x: from.x, y: 12 }).length);
    }
// Over a whole trip, at either site, through the save and the code
let m = newTrip(0, 'A', 3);
for (const [i, site] of (['gas', 'grocery', 'gas'] as const).entries()) {
  m = setOut(m, site);
  assert.deepEqual([readCode(makeCode(m)), m.raid!.moose], [m, i], 'each raid knows how far you have got');
  assert(openRaid(m.raid!).cat, 'and he is in it');
  m = comeBack(m, { ...openRaid(m.raid!), moose: i + 1, over: i === 1 ? 'lost' : 'left' });
  assert.equal(m.moose, i + 1, 'he remembers, even if you lose');
}
assert.equal(openRaid(setOut(m).raid!).cat, null, 'once won over, he is at camp');
assert.equal(readCode(makeCode(m))!.moose, 3);
for (const moose of [-1, 4, 1.5, 'x']) assert.equal(readTrip({ ...m, moose })!.moose, 0);
const { moose: _____, ...logBefore } = setOut(newTrip(0, 'A', 3)).raid!;
assert.equal(openRaid(readTrip({ ...newTrip(0, 'A', 3), raid: logBefore })!.raid!).cat, null, 'a raid begun before him carries on without him');
assert.deepEqual([inBasket({ bike: 3, half: 0 }), inBasket({ bike: 3, half: 1 }), inBasket({ bike: 2, half: 0 })], [true, false, false]);
// By night he can be found by walking about, and never settles on a zombie
for (const site of ['gas', 'grocery'] as const)
  for (let seed = 0; seed < 100; seed++) {
    const r = newRaid({ seed, night: true, hungry: false, tier: 0, site, moose: 0 });
    assert(!r.zombies.some((z) => idx(z.at) === idx(r.cat!.at)) && r.cat!.haunts.includes(idx(r.cat!.at)), 'out where you can get to him');
  }

// ---- The milestones, and the road out ----
const start = newTrip(0, 'A', 3);
assert.deepEqual(milestones(start).map((m) => [m.id, m.n, m.of, m.done]), [['moose', 0, 3, false], ['bike', 0, 3, false], ['supplies', 0, 1, false]]);
for (const moose of [0, WON_OVER - 1, WON_OVER])
  for (const bike of [0, REPAIRS.length - 1, REPAIRS.length])
    for (const packed of [false, true]) {
      const t = { ...start, moose, bike, packed };
      const all = [moose === WON_OVER, bike === REPAIRS.length, packed];
      assert.deepEqual([goalsDone(t), roadOpen(t)], [all.filter(Boolean).length, all.every(Boolean)], 'the road takes all three');
      assert.deepEqual(readCode(makeCode(t)), t, 'milestones are in the save and the code');
    }
const SUPPLIES = TOWNS[0].supplies;
const loaded = { ...start, stash: { ...SUPPLIES, parts: 2 } };
assert.deepEqual(pack(loaded), { ...loaded, packed: true, stash: { food: 0, scrap: 0, parts: 2 } }, 'exactly enough is enough, and it is spent');
for (const k of ['food', 'scrap'] as const) assert.equal(pack({ ...loaded, stash: { ...loaded.stash, [k]: SUPPLIES[k] - 1 } }), null, `not without the ${k}`);
assert(!canPack({ ...loaded, packed: true }) && pack({ ...loaded, packed: true }) === null, 'you only pack once');
const ready = { ...start, moose: WON_OVER, bike: REPAIRS.length, packed: true };
assert(roadOpen(comeBack(setOut(ready), { ...home, over: 'lost' })) && roadOpen(sleep(ready)!), 'once open, it stays open');
assert.deepEqual([readTrip({ ...start, moose: 4 })!.moose, readTrip({ ...start, packed: 'yes' })!.packed], [0, false], 'nonsense opens nothing');
const lastly = { ...ready, moose: WON_OVER - 1 };
assert(!roadOpen(lastly) && roadOpen(comeBack(setOut(lastly), { ...home, moose: WON_OVER, over: 'lost' })), 'winning him over can be the last of them, even on a lost raid');

assert.equal(readTrip((({ opened, ...t }) => t)(ready))!.opened, false, 'a save from before the card still gets to see it');
assert.equal(readCode(makeCode({ ...ready, opened: true }))!.opened, true, 'and only once');

// ---- The journey ----
const far = TOWNS.map((t) => miles(t, HOME));
assert(far.every((m, i) => m > 0 && (!i || m < far[i - 1])) && far[0] > 2500 && far[0] < 2900, 'every town is closer to home');
// ---- Moose along on a raid ----
const pal = (more = {}) => ({ at: { x: 4, y: 7 }, gone: 0, away: 0, sent: false, has: null, ...more });
const along = (more: Partial<Raid> = {}): Raid => ({ ...empty(), withMoose: true, pal: pal(), ...more });
r = along();
act(r, 'N');
assert.deepEqual(r.pal!.at, { x: 4, y: 6 }, 'he follows a step behind');
act(r, 'S');
assert.deepEqual([r.at, r.pal!.at], [{ x: 4, y: 6 }, { x: 4, y: 5 }], 'and is never in the way');
// What he sees in the dark
r = along({ night: true });
const beyond = { x: 4, y: 0 };
assert(senses(r, beyond) && !senses({ ...r, pal: null }, beyond) && !senses({ ...r, pal: pal({ gone: 2 }) }, beyond) && !senses({ ...r, pal: pal({ away: 2 }) }, beyond), 'only while he is with you');
r.tiles[idx({ x: 4, y: 3 })] = '#';
assert(!senses(r, beyond), 'and not through walls');
// Noise
r = along();
assert(kinds(r, 't13').includes('bolted'));
for (let i = 1; i < BOLT; i++) assert.deepEqual([kinds(r, '.'), palHere(r)], [[], false]);
assert.deepEqual([kinds(r, '.'), palHere(r)], [['back'], true]);
// The stock room
const atDoor = (more: Partial<Raid> = {}) => {
  const r = along({ finds: { 3: ['bandage', 'parts'] }, ...more });
  r.tiles[idx({ x: 4, y: 5 })] = 'D';
  r.tiles[3] = 'b';
  return r;
};
r = atDoor();
assert(canFetch(r) && !canFetch({ ...r, at: { x: 4, y: 8 } }) && !canFetch({ ...r, finds: { 3: ['bandage'] } }) && !canFetch({ ...r, pal: null }));
assert.deepEqual([kinds(r, 'fetch'), r.finds[3]], [['sent'], ['bandage']]);
for (let i = 1; i < FETCH; i++) assert.deepEqual(kinds(r, '.'), []);
assert.deepEqual([kinds(r, '.'), r.bag, r.pal!.has], [['fetched'], ['parts'], null], 'one thing, for you');
assert.deepEqual([kinds(r, 'fetch'), canFetch(r)], [[], false], 'and only once');
r = atDoor({ bag: ['parts', 'parts', 'parts', 'parts', 'food', 'food'] });
act(r, 'fetch');
assert(kinds(r, 't67').includes('delayed'));
for (let i = 2; i < FETCH + BOLT; i++) act(r, '.');
assert.deepEqual([kinds(r, '.'), r.bag.length], [['holding'], 6], 'noise slows him, and he waits for room');
assert.deepEqual([kinds(r, 'd4'), r.pal!.has], [[], 'parts'], 'one of two makes no room for a part');
assert.deepEqual([kinds(r, 'd4'), r.bag], [['fetched'], ['parts', 'parts', 'parts', 'parts', 'parts']]);
// What stacks fits in a full row, and he hands it over at once
r = atDoor({ bag: ['parts', 'parts', 'parts', 'parts', 'food'], finds: { 3: ['food'] } });
act(r, 'fetch');
for (let i = 1; i < FETCH; i++) act(r, '.');
assert.deepEqual([kinds(r, '.'), r.bag.length], [['fetched'], 6]);
// Whether he comes is up to you, and it's kept
assert.deepEqual([setOut(m).raid!.withMoose, setOut({ ...m, mate: 'nobody' }).raid!.withMoose, setOut({ ...m, moose: 2 }).raid!.withMoose], [true, undefined, undefined]);
for (const t of [setOut(m), { ...m, mate: 'nobody' }]) assert.deepEqual(readCode(makeCode(t)), t);
const { mate: ______, ...beforeMate } = m;
assert.deepEqual([{}, { bring: true }, { bring: false }, { mate: 'cumin' }, { mate: 'x' }].map((o) => readTrip({ ...beforeMate, ...o })!.mate), ['moose', 'moose', 'nobody', 'cumin', 'moose'], 'saves from when only Moose could come still know whether he did');

// ---- Cumin along on a raid ----
{
  const hound = (more = {}): Hound => ({ at: { x: 4, y: 7 }, runs: 2, out: false, nerves: 0, ...more });
  const withHim = (more: Partial<Raid> = {}): Raid => ({ ...empty(), withCumin: true, hound: hound(), ...more });
  const does = (r: Raid, a: Act) => act(r, a).map((e) => e.t);
  let r = withHim();
  act(r, 'N');
  assert.deepEqual(r.hound!.at, { x: 4, y: 6 }, 'he follows a step behind');
  // The charge, by day
  r = withHim({ zombies: [zombie(4, 3, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 3 })] });
  const ev = act(r, 'cN');
  assert(ev.some((e) => e.t === 'charge') && ev.some((e) => e.t === 'flattened') && ev.some((e) => e.t === 'noise' && e.from === 'charge' && e.size === HEAR_BARK));
  let z = r.zombies[0];
  assert.deepEqual([z.flat, z.stun, z.mood, z.at.y, z.at.x !== 4, r.hound!.runs, r.hound!.out], [true, FLAT, 'search', 3, true, 1, true], 'flat, out of the way, and it has forgotten you');
  assert.deepEqual([does(r, 'cN'), r.hound!.runs], [[], 1], 'not again until he is back');
  for (let i = 1; i < FLAT; i++) act(r, '.');
  assert(z.flat && r.hp === HEARTS && houndHere(r), 'he comes back, and nobody has bitten');
  act(r, '.');
  assert(!z.flat && !z.stun, 'then it gets up');
  assert(does(r, 'cS').includes('charge') && r.hound!.runs === 0);
  for (let i = 0; i < 6; i++) act(r, '.');
  assert.deepEqual(does(r, 'cN'), [], 'twice a raid, and no more');
  // One hit finishes one that's down. A broken bat doesn't get it up
  for (const bat of [3, 0]) {
    r = withHim({ bat, zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 3 })] });
    for (const x of [3, 5]) r.tiles[idx({ x, y: 5 })] = '#';
    act(r, 'cN');
    assert.deepEqual(r.zombies[0].at, { x: 4, y: 5 }, 'with walls on both sides it stays where it is');
    act(r, 'N');
    assert.deepEqual([r.zombies.length, !!r.zombies[0]?.flat], bat ? [0, false] : [1, true]);
  }
  // Where he can run
  r = withHim();
  r.tiles[idx({ x: 4, y: 2 })] = '#';
  r.tiles[idx({ x: 6, y: 6 })] = 's';
  r.tiles[idx({ x: 3, y: 6 })] = 's';
  assert.deepEqual([lane(r, 'N').length, lane(r, 'E').length, canRun(r, 'E'), lane(r, 'W').length, does(r, 'cW'), r.turn], [3, 1, false, 0, [], 0], 'up to whatever is solid, and not for a single step');
  // The nerves, by night, through walls
  r = withHim({ night: true, hound: hound({ runs: 1 }), zombies: [zombie(4, 1, { pace: false, face: 'N' })] });
  for (let x = 0; x < 9; x++) r.tiles[idx({ x, y: 2 })] = '#';
  assert(does(r, '.').includes('nervous') && r.hound!.nerves === 1);
  act(r, 'N');
  assert(does(r, 'N').includes('nervous') && r.hound!.nerves === 2, 'worse up close');
  for (let i = 0; i < 3; i++) act(r, 'S');
  assert.equal(r.hound!.nerves, 0);
  r.zombies[0].mood = 'asleep';
  act(r, 'N');
  assert.equal(r.hound!.nerves, 0, 'sleepers do not worry him');
  assert.equal(act(withHim({ zombies: [zombie(4, 4, { face: 'N' })] }), '.').some((e) => e.t === 'nervous'), false, 'and nothing does by day');
  // Courage
  r = withHim({ night: true, hound: hound({ runs: 1 }) });
  assert.deepEqual([canCharge(r), does(r, 'cN'), r.turn], [false, [], 0], 'not in the dark');
  r.bag = ['food', 'food'];
  assert(does(r, 'cN').includes('charge') && r.bag.length === 1 && r.hound!.runs === 0, 'but for a snack, once');
  // Sea lions
  r = { ...pier(false, [lion(4, 3)]), withCumin: true, hound: hound() };
  r.tiles[idx({ x: 3, y: 3 })] = '~';
  assert(does(r, 'cN').includes('aside') && r.tiles[idx(r.lions[0].at)] === '~', 'one rolls into the water');
  assert(!lionAt(r, { x: 4, y: 3 }), 'which clears the way');
  for (let i = 0; i < ASIDE + 6; i++) act(r, '.');
  assert(same(r.lions[0].at, r.lions[0].home) && r.lions[0].mood === 'asleep', 'and then goes home');
  // Figures
  const figure = (x: number, y: number, real: boolean): Figure => ({ id: 50 + x + y * 9, at: { x, y }, face: 'S', real, known: false, stun: 0 });
  r = withHim({ site: 'museum', figures: [figure(4, 3, true), figure(4, 1, false)] });
  const hall = does(r, 'cN');
  assert(hall.includes('toppled') && hall.includes('flattened') && !r.figures.length && r.zombies.length === 1 && r.zombies[0].flat && r.hp === HEARTS, 'wax goes over, and a real one is flat');
  r = withHim({ site: 'museum', figures: [figure(4, 3, true), figure(8, 3, true)] });
  act(r, '.');
  assert(!r.figures.some((f) => f.known));
  act(r, 'N');
  assert.deepEqual(r.figures.map((f) => f.known), [true, false], 'he whines at one two steps off');
  // Real raids: he changes nothing else about one, is never in the way, and it all replays the same
  for (let seed = 0; seed < 360; seed++) {
    const site = (Object.keys(SITES) as Site[])[seed % 7];
    const bare: Setup = { seed, night: seed % 12 > 5, hungry: false, tier: seed % 3, site };
    const setup = { ...bare, withCumin: true };
    const r = newRaid(setup);
    const { withCumin: _, ...without } = structuredClone(r);
    assert.deepEqual({ ...without, hound: null }, newRaid(bare), 'he changes nothing else about a raid');
    const d = dice(seed, 'charge');
    const acts: Act[] = [];
    for (let i = 0; i < 80 && !r.over; i++) {
      const roll = d.next();
      const a: Act = roll < 0.25 ? `c${d.pick(DIRS)}` : roll < 0.9 ? d.pick(DIRS) : '.';
      acts.push(a);
      act(r, a);
      const all = [...r.zombies, ...r.lions, ...r.figures].map((o) => idx(o.at));
      assert(new Set(all).size === all.length && !all.includes(idx(r.at)) && r.zombies.every((z) => open(tileAt(r, z.at))), `raid ${seed}: nobody ends up on top of anybody, or in a wall`);
    }
    assert(acts.every(isAct));
    assert.deepEqual(replay(setup, acts), r, `raid ${seed}: replays the same`);
  }
  // Who comes
  const t = { ...newTrip(0, 'A', 3), moose: WON_OVER, cumin: YOURS, town: 2, reached: 2, stops: [null, null] };
  assert.deepEqual([matesOf(t), matesOf({ ...t, cumin: 2 }), matesOf({ ...t, moose: 2 })], [['moose', 'cumin', 'nobody'], ['moose', 'nobody'], []]);
  assert.deepEqual([mateOf({ ...t, mate: 'cumin' }), mateOf({ ...t, mate: 'cumin', cumin: 2 }), mateOf({ ...t, mate: 'nobody' }), mateOf({ ...t, moose: 1 })], ['cumin', 'moose', 'nobody', 'nobody']);
  const out = setOut({ ...t, mate: 'cumin' }, 'docks');
  assert.deepEqual([out.raid!.withCumin, out.raid!.withMoose, out.raid!.cumin, comeBack(out, openRaid(out.raid!)).mate], [true, undefined, undefined, 'cumin'], 'one of them at a time, and your pick is kept');
  assert.deepEqual(readCode(makeCode(out)), out, 'a raid with him survives a backup');
}

// ---- Travelling ----
// Forks' camps are what they were before there was anywhere else: people have saves in them
let sum = 0;
for (let seed = 0; seed < 500; seed++) for (const ch of JSON.stringify(makeCamp(seed))) sum = (Math.imul(sum, 31) + ch.charCodeAt(0)) >>> 0;
assert.equal(sum, 298278294, 'camps in Forks never change');
// The campfire lies on top of that: by the tent, in nobody's way, and never where it always rains
{
  let near = 0;
  for (const town of TOWNS.keys()) for (let seed = 0; seed < 1000; seed++) {
    const [bare, c] = [makeCamp(seed, town), campOf({ seed, town })];
    const pits = c.cells.flatMap((t, i) => (t === 'fire' ? [i] : []));
    assert.equal(pits.length, TOWNS[town].fire ? 1 : 0, `${TOWNS[town].name} ${seed}: one fire, or none in the rain`);
    if (!pits.length) continue;
    const [i] = pits;
    const at = { x: i % c.w, y: Math.floor(i / c.w) };
    assert.deepEqual(c.cells.map((t, k) => (k === i ? null : t)), bare.cells, 'everything else is where it was');
    assert(fair(c) && !same(at, c.start), 'and still in reach');
    const tent = c.cells.indexOf('tent');
    if (TOWNS[town].barn || Math.hypot(at.x - (tent % c.w), at.y - Math.floor(tent / c.w)) <= 2.3) near++; // in a barn it's by the door
    // A save from before it, standing right there
    if (seed < 40 && town <= LAST_OPEN) assert.deepEqual(readTrip({ ...newTrip(4, 'A', seed), town, reached: town, at })!.at, c.start, 'nobody stands in the flames');
    if (seed < 60) for (const level of [1, 2, 3]) {
      const cat = seat(c, c.start, level);
      assert(cat && !same(cat, at) && !same(dogSeat(c, c.start, cat)!, at), 'or sits in them');
    }
  }
  const lit = TOWNS.filter((t) => t.fire).length * 1000;
  assert(near > lit * 0.975, `it's by the tent, not ${near} times in ${lit}`);
}
// Exactly as the game saved it before Aberdeen: with the road open, and standing in town
const beforeAberdeen = { v: 2, look: HEROES[3].look, name: 'Riley', seed: 5, half: 40, at: { x: 4, y: 6 }, place: 'town', stash: { food: 4, scrap: 9, parts: 3 }, bike: 3, packed: true, opened: true, bottles: 2, gear: ['bat', 'bag'], rested: true, wins: 4, won: { grocery: 2 }, raids: 9, raid: null, moose: 3 };
const old = readTrip(beforeAberdeen)!;
assert.deepEqual(old, { ...beforeAberdeen, town: 0, reached: 0, stops: [], car: 0, fitted: [], cumin: 0, wren: 0, handed: false, grade: null, crank: false, kettle: false, carkey: false, suv: false, dead: false, gate: false, panel: false, unlocked: [], shops: [], favors: {}, learned: [], crates: 0, looked: [], mate: 'moose', calls: { hello: FREE, town0: FREE, moose: HEARD }, tuned: 0, tips: [...TIPS], foundFood: false, heads: 0, batteries: 0, better: [], gadgets: noGadgets(), gifted: false, pack: null, still: false, brewing: null, fueled: false, jars: 0, strung: false, string: 0, scenes: [], errands: [], friends: { moose: newFriend(), cumin: newFriend(), wren: newFriend() } }, 'a save from before Aberdeen carries over whole, in Forks');
assert.deepEqual(readCode(makeCode(beforeAberdeen as unknown as typeof old)), old, 'and so does its backup code');
assert(roadOpen(old) && canRide(old, 1));
assert(!canRide(old, 0) && !canRide(old, 2) && !canRide(old, -1), 'only to the next town');
for (const missing of [{ moose: 2 }, { bike: 2 }, { packed: false }]) assert.equal(ride({ ...old, ...missing }, 1), null, 'not before the road is open');
assert.equal(ride(setOut(old), 1), null, 'nor in the middle of a raid');
const there = ride(old, 1)!;
assert.deepEqual(there, { ...old, town: 1, reached: 1, stops: [{ half: 40, raids: old.raids }], at: campOf(there).start, place: 'camp', half: 41, packed: false, opened: false, stash: { food: 4, scrap: 9 + 3 * SWAP_SCRAP, parts: 0 } }, 'everything comes along, except parts, which are traded');
assert.equal(partsFetch(old), 3 * SWAP_SCRAP);
assert.deepEqual(readCode(makeCode(there)), there, 'the town you are in is in the save and the code');
assert.deepEqual(readTrip({ ...there, at: { x: 0, y: 0 } })!.at, campOf(there).start, 'never standing in the river');
// Nor in the bike, for someone whose save was standing where it is now
for (const town of [1, 2]) {
  const t = { ...there, town, reached: town };
  const c = campOf(t);
  const i = c.cells.indexOf('bike');
  assert.deepEqual(readTrip({ ...t, at: { x: i % c.w, y: Math.floor(i / c.w) } })!.at, c.start, 'you are back at the start');
  for (const at of besideThing(c, 'bike')) assert.deepEqual(readTrip({ ...t, at })!.at, at, 'and beside it you stay where you were');
}
for (const town of [-1, 1.5, TOWNS.length, 'x']) assert.deepEqual([readTrip({ ...there, town })!.town, readTrip({ ...there, town, reached: town })!.reached], [0, 0], 'a town that is not there is Forks');
assert.equal(readTrip({ ...there, reached: 0 })!.reached, 1, 'you have been where you are');
// Its own milestones: the car and supplies, and nothing from Forks counts
assert.deepEqual(milestones(there).map((m) => [m.id, m.n, m.of]), [['car', 0, CAR_JOBS.length], ['crank', 0, 1], ['supplies', 0, 1]]);
assert(!roadOpen(there) && !hasOpened(there));
assert.deepEqual([jobsOf(there), partsToGo(there), partsToGo({ ...there, town: 0 })], [CAR_JOBS, 8, 0], 'the mechanic works on the car here');
let build = { ...there, half: 42, stash: { food: 20, scrap: 20, parts: 8 } };
for (let i = 0; i < CAR_JOBS.length; i++) {
  assert(!roadOpen(build));
  build = repair(build)!;
  assert.deepEqual([build.car, build.bike], [i + 1, 3], 'and leaves the bike alone');
  assert.deepEqual(readCode(makeCode(build)), build);
}
assert.deepEqual([build.stash.parts, nextRepair(build), repair(build)], [0, null, null]);
build = pack(build)!;
assert(!roadOpen(build), 'nor without the crank');
build = { ...build, crank: true };
assert.deepEqual([build.stash.food, build.stash.scrap, roadOpen(build)], [20 - TOWNS[1].supplies.food, 20 - TOWNS[1].supplies.scrap, true]);
for (const car of [-1, CAR_JOBS.length + 1, 'x']) assert.equal(readTrip({ ...there, car })!.car, 0);
// Never stuck: until a town has raids there's a way back, and what you did in either stays done
for (const [i, t] of TOWNS.entries()) assert.equal(canRideBack({ ...there, town: i, reached: i }), i > 0 && !t.raids.length, `${t.name}: a way back only while it has no raids`);
if (canRideBack(there)) {
  const packedUp = { ...there, packed: true, car: 2, stash: { food: 0, scrap: 0, parts: 0 } };
  const back = ride(packedUp, 0)!;
  assert.deepEqual([back.town, back.reached, back.packed, back.car, back.half, back.at], [0, 1, true, 2, 42, campOf(back).start], 'even with nothing at all');
  assert(roadOpen(back) && hasOpened(back) && !canPack({ ...back, stash: { food: 99, scrap: 99, parts: 0 } }), "Forks' road stays open, and is never paid for twice");
  assert.deepEqual(readCode(makeCode(back)), back);
  const raided = comeBack(setOut(back), { ...home, over: 'left', bag: ['parts', 'food'] });
  assert.deepEqual([raided.town, raided.stash.parts], [0, 1], 'raids there still work');
  const again = ride(raided, 1)!;
  assert.deepEqual([again.packed, again.car, again.stash], [true, 2, { food: 1, scrap: SWAP_SCRAP, parts: 0 }], 'and bike parts never become car parts');
}

// Postcards: one for each town you've ridden on from, with your days and raids there
{
  assert.deepEqual(postcards(newTrip(0, 'A', 5)), [], 'none before you leave Forks');
  const left = ride({ ...old, half: 13, raids: 9 }, 1)!; // on the 7th night
  assert.deepEqual(postcards(left), [{ town: 0, days: 7, raids: 9 }]);
  const onward = ride({ ...left, half: 14 + 5, raids: 15, car: CAR_JOBS.length, crank: true, packed: true }, 2)!;
  assert.deepEqual(postcards(onward), [{ town: 0, days: 7, raids: 9 }, { town: 1, days: 3, raids: 6 }], 'each town counts its own');
  assert.deepEqual(readCode(makeCode(onward)), onward, 'they are in the save and the code');
  // One like Matt's, saved in Astoria before there were any: a card for each town, and no number that isn't known
  const { stops: _, ...before } = { ...onward, half: 60, raids: 31 };
  const matts = readTrip(before)!;
  assert.deepEqual(matts, { ...before, stops: [null, null] }, 'the rest of it is just as it was');
  const blank = [0, 1, 2].map((town) => ({ town, days: null, raids: null }));
  assert.deepEqual(postcards(matts), blank.slice(0, 2));
  // Astoria's doesn't know when that trip got there. Portland's will
  const inPortland = ride({ ...matts, cumin: YOURS, fitted: ['seat'], packed: true }, 3, true)!;
  assert.deepEqual([inPortland.stops, postcards(inPortland)], [[null, null, { half: 60, raids: 31 }], blank]);
  assert.deepEqual(postcard({ stops: [...inPortland.stops, { half: 70, raids: 36 }] }, 3), { town: 3, days: 6, raids: 5 });
  // Damaged ones lose their numbers, never the card
  for (const stops of [5, [], ['x', 'y'], [{ half: -1, raids: 0 }, { half: 1.5, raids: 1 }], [{ half: 999, raids: 1 }, { half: 5, raids: 999 }]]) assert.deepEqual(readTrip({ ...onward, stops })!.stops, [null, null]);
  assert.deepEqual(readTrip({ ...onward, stops: [{ half: 19, raids: 9 }, { half: 13, raids: 15 }, { half: 19, raids: 15 }] })!.stops, [{ half: 19, raids: 9 }, null], 'nor do they run backward, or outnumber the towns');
  for (const [i, t] of TOWNS.entries()) if (i < LAST_OPEN) assert(hasCard(t.name), `${t.name} has a postcard`);
  for (const name of ['Portland', 'Bend', 'Burns']) assert(hasCard(name), 'and so does one whose road out is built');
  for (const [name, says] of Object.entries(POSTCARDS)) assert(says.length <= 75, `${name}'s line fits on its card`);
}

// Astoria is open: whoever has done with Aberdeen drives on from right there, and its own road stays shut for now
assert(TOWNS.every((t, i) => !t.closed || i > LAST_OPEN), 'closed towns come last');
// A backup code from a closed one, off a practice link, is back in the last open town with its road done, and hears about the closed one later
for (const [town, { closed }] of TOWNS.entries()) if (closed) {
  const code = readCode(makeCode({ ...build, town, reached: town, calls: { ...build.calls, [goalsCall(town)]: HEARD } }))!;
  assert.deepEqual([code.town, code.reached, code.packed, code.opened, code.calls[goalsCall(town)]], [LAST_OPEN, LAST_OPEN, true, true, undefined]);
}
{
  const doneHere = { ...build, opened: true, calls: { ...build.calls, town1: HEARD } } as Trip;
  assert(!waitsForTown(doneHere, 2) && canRide(doneHere, 2) && !canRideBack(doneHere));
  assert.deepEqual(readCode(makeCode(doneHere)), doneHere, 'a save that waited in Aberdeen is whole');
  assert.equal(ride({ ...doneHere, packed: false }, 2), null, 'never without the milestones');
  const up = ride(doneHere, 2)!;
  assert.deepEqual([up.town, up.reached, up.half, up.packed, up.opened, up.stash.food], [2, 2, doneHere.half + 1, false, false, doneHere.stash.food]);
  assert(signWaits(up) && nextCall(up) === 'town2', 'it starts with his call');
  assert.deepEqual(readCode(makeCode(up)), up, 'and a code keeps you there');
  assert.deepEqual(milestones(up).map((m) => m.id), ['dog', 'room', 'supplies']);
  const heard = { ...hear(up, 'town2'), place: 'town' as const };
  const packed = pack({ ...heard, stash: { food: 99, scrap: 99, parts: 0 } })!;
  assert(!endOfTheRoad(packed) && !roadOpen(packed) && !canRide(packed, 3) && !canRideBack(packed), 'packing alone opens nothing');
  // All three, in any order. Then Dad's call about the dog comes before the road
  const all = { ...packed, cumin: YOURS, fitted: ['seat'] as Trip['fitted'] };
  for (const part of [{ packed: false }, { cumin: YOURS - 1 }, { fitted: ['heater', 'rack'] as Trip['fitted'] }]) assert(!roadOpen({ ...all, ...part }), 'not without each of them');
  assert(roadOpen(all) && !hasOpened(all) && nextCall(all) === 'dog' && townWaits(all, 'road') === 'dog');
  assert.deepEqual([townWaits(all, 'docks'), townWaits(all, 'other'), signWaits(all)], [null, null, false], 'nothing else waits for it');
  assert.equal(townWaits({ ...all, packed: false }, 'road'), null, 'and you can pack before it');
  const ready = hear(all, 'dog');
  assert(townWaits(ready, 'road') === null && nextCall(ready) === null);
  // A trip that already had him before that call is held up nowhere else, and hears it
  const early = readCode(makeCode({ ...packed, cumin: YOURS }))!;
  assert(early.calls.dog === undefined && nextCall(early) === 'dog' && !signWaits(early) && townWaits(early, 'road') === null);
  // The road leads on to Portland, also for a trip that waited here while that was closed
  const done = { ...ready, opened: true, stash: { food: 20, scrap: 20, parts: 5 } };
  assert(!waitsForTown(done, 3) && canRide(done, 3) && !canRideBack(done), 'the road to Portland is open');
  assert.deepEqual(readCode(makeCode(done)), done, 'the trip that waited here is whole');
  for (const part of [{ packed: false }, { cumin: YOURS - 1 }, { fitted: [] }]) assert.equal(ride({ ...done, ...part }, 3), null, 'whoever is still busy in Astoria stays there');
  assert(setOut({ ...done, half: 0 }, 'docks').raid, 'and you can go on raiding');
  assert.deepEqual([placeAfter(0), placeAfter(1), placeAfter(2), placeAfter(3)], [TOWNS[1], TOWNS[2], TOWNS[3], TOWNS[4]]);
  const guest = ride(done, 3)!;
  assert.deepEqual([TOWNS[guest.town].name, guest.reached, guest.place, guest.packed, guest.opened, guest.stash], ['Portland', 3, 'camp', false, false, { food: 20, scrap: 20 + 5 * SWAP_SCRAP, parts: 0 }]);
  assert.equal(ride({ ...done, fitted: ['rack', 'seat'] }, 3)!.stash.parts, 3, 'the roof rack holds three');
  assert(signWaits(guest) && nextCall(guest) === 'town3' && !canRideBack(guest));
  assert.deepEqual(readCode(makeCode(guest)), guest, 'a code keeps you there');
  // Packing isn't enough: the road waits for Wren, and what she builds
  const inPortland = { ...hear(guest, 'town3'), place: 'town' as const };
  const stocked = pack(inPortland)!;
  assert.deepEqual(milestones(stocked).map((m) => [m.id, m.done]), [['mechanic', false], ['sidecar', false], ['supplies', true]]);
  assert(!endOfTheRoad(stocked) && !waitsForTown(stocked, 4) && canFinish(stocked) && !roadOpen(stocked) && !canRide(stocked, 4) && canFinish(done));
  assert(!roadOpen({ ...stocked, opened: true, fitted: ['heater', 'rack', 'seat'], crank: true }), 'not with everything from Astoria');
  assert.deepEqual([nextRepair(stocked), repair({ ...stocked, half: 0, stash: { food: 0, scrap: 0, parts: 9 } }), fit({ ...stocked, half: 0, stash: { food: 0, scrap: 0, parts: 9 } }, 'sidecar')], [null, null, null], 'nobody works on the car before her');
  // Never stuck, even once everything is packed: the bookstore, hungry, and the free box
  const bare = { ...stocked, stash: { food: 0, scrap: 0, parts: 0 } };
  const starving = setOut(bare, 'bookstore');
  assert(townWaits(bare, 'bookstore') === null && starving.raid!.hungry && !sleep(bare));
  const fed = comeBack(starving, { ...openRaid(starving.raid!), over: 'left', bag: ['food'] });
  assert.deepEqual([fed.place, fed.town, fed.won.bookstore, fed.stash.food], ['town', 3, 1, 1], 'back in its street');
  assert.equal(comeBack(starving, { ...openRaid(starving.raid!), over: 'lost' }).place, 'camp');
  assert.equal(scavenge(bare).stash.food + scavenge(bare).stash.scrap, 1);
  // The line at the food cart: once, and it's kept
  assert(!hasQueued(inPortland) && !hasQueued(readTrip({ ...inPortland, tips: undefined })!), 'nobody has stood in it yet, not even in a save from before the cards');
  const queued = { ...inPortland, tips: sawTips(inPortland, ['queue']) };
  assert(hasQueued(readCode(makeCode(queued))!) && hasQueued({ ...queued, tips: sawTips(queued, ['food']) }));
  // With nothing at all, there's always the docks, hungry, and the bus
  const broke = { ...heard, stash: { food: 0, scrap: 0, parts: 0 } };
  const hungry = setOut(broke, 'docks');
  assert(townWaits(broke, 'docks') === null && hungry.raid!.hungry && Object.values(openRaid(hungry.raid!).finds).flat().filter((f) => f === 'food').length >= 3);
  const { food, scrap } = scavenge(broke).stash;
  assert.equal(food + scrap, 1);
  const home = comeBack(hungry, { ...openRaid(hungry.raid!), over: 'left', bag: ['food'] });
  assert.deepEqual([home.town, home.place, home.won.docks, home.stash.food], [2, 'town', 1, 1], 'and back in its street');
  assert.equal(comeBack(hungry, { ...openRaid(hungry.raid!), over: 'lost' }).place, 'camp');
  // The museum's wins are kept like any other's, and make it harder
  const toured = comeBack(setOut(heard, 'museum'), { ...openRaid(setOut(heard, 'museum').raid!), over: 'left', bag: ['parts', 'parts'] });
  assert.deepEqual([toured.won.museum, toured.stash.parts, setOut(toured, 'museum').raid!.tier, readCode(makeCode(toured))], [1, heard.stash.parts + 2, 2, toured]);
  assert.deepEqual(readCode(makeCode(setOut(toured, 'museum'))), setOut(toured, 'museum'));
}

// ---- What Astoria's mechanic adds to the car ----
{
  const { fitted: _f, cumin: _c, ...before } = { ...newTrip(0, 'A', 3), town: 2, reached: 2, stops: [null, null], bike: 3, car: CAR_JOBS.length, moose: WON_OVER, stash: { food: 3, scrap: 1, parts: 5 } };
  const t = readTrip(before)!;
  assert.deepEqual([t.fitted, t.cumin, t.stash.parts, t.car], [[], 0, 5, CAR_JOBS.length], 'a save from before them keeps its parts, and has neither');
  for (const cumin of [0, 1, 2, 3]) assert.equal(readCode(makeCode({ ...t, cumin }))!.cumin, cumin);
  for (const cumin of [-1, 4, 1.5, 'x', null]) assert.equal(readTrip({ ...t, cumin })!.cumin, 0);
  for (const fitted of [null, 'rack', 7, ['wings']]) assert.deepEqual(readTrip({ ...t, fitted })!.fitted, []);
  assert.deepEqual(fittingsOf(t).map((id) => [id, FITTINGS[id].parts, fittingState(t, id)]), [['heater', 2, 'ready'], ['rack', 3, 'ready'], ['seat', 4, 'ready']]);
  assert.deepEqual([partsToGo(t), partsToGo({ ...t, fitted: ['heater', 'rack'] })], [9, 4], 'the shop knows you still need them');
  // In either order, and only parts change hands
  for (const order of [['heater', 'rack'], ['rack', 'heater']] as const) {
    let b = t;
    for (const id of order) {
      const was = b;
      b = fit(b, id)!;
      assert.deepEqual({ ...b, friends: was.friends }, { ...was, fitted: [...was.fitted, id], stash: { ...was.stash, parts: was.stash.parts - FITTINGS[id].parts } });
      assert.equal(fit({ ...b, stash: { ...b.stash, parts: 9 } }, id), null, 'each only once');
    }
    assert.deepEqual([b.stash.parts, b.friends.moose.points, [...readCode(makeCode(b))!.fitted].sort()], [0, HEATER_PUSH, ['heater', 'rack']]);
    assert.deepEqual(milestones(b), milestones(t), 'neither is needed for the road out');
  }
  assert.equal(fit({ ...t, half: 1 }, 'rack'), null, 'by day only');
  assert.equal(fit({ ...t, stash: { ...t.stash, parts: 2 } }, 'rack'), null, 'never short of parts');
  // Cumin's bed, before or after you've met him
  for (const cumin of [0, YOURS]) {
    const bed = fit({ ...t, cumin }, 'seat')!;
    assert.deepEqual([bed.fitted, bed.stash.parts, bed.friends, milestones(bed).find((m) => m.id === 'room')!.done], [['seat'], 1, t.friends, true]);
    assert.deepEqual(readCode(makeCode(bed)), bed);
  }
  for (const town of [0, 1]) assert.deepEqual([fittingsOf({ ...t, town }), fit({ ...t, town }, 'heater')], [[], null], 'only in Astoria');

  // The heater's push is never wasted
  const near = (level: number, points: number, reached = 2) => {
    const at = { ...t, reached, friends: { ...t.friends, moose: { ...newFriend(), level, points } } };
    return headStart(at, 'moose', HEATER_PUSH);
  };
  for (const level of [1, 2, 3]) for (const points of [0, needed(level) - 1, needed(level)]) {
    const pushed = near(level, points);
    assert.equal(pushed.friends.moose.points, points + HEATER_PUSH);
    assert.deepEqual(readCode(makeCode(pushed)), pushed, 'even past a full level, the save keeps it');
    assert.equal(closer(pushed, 'moose', 1).friends.moose.points, Math.max(points + HEATER_PUSH, Math.min(needed(level), points + HEATER_PUSH + 1)), 'and a chat never takes it back');
    if (isReady(pushed, 'moose')) assert.deepEqual([levelUp(pushed, 'moose')!.friends.moose.level, levelUp(pushed, 'moose')!.friends.moose.points], [level + 1, points + HEATER_PUSH - needed(level)], 'the rest counts for the next level');
  }
  const waiting = near(4, 0);
  assert.deepEqual([canGrow(waiting, 'moose'), waiting.friends.moose.points, closer(waiting, 'moose', 1)], [false, HEATER_PUSH, waiting], 'it waits for a level that is not open yet');
  assert.equal(near(TOP, 0).friends.moose.points, 0);
  // Level 4 is Astoria's, and has its story
  assert.deepEqual([1, 2].map((reached) => canGrow(near(3, 0, reached), 'moose')), [false, true]);
  assert.equal(levelUp(near(3, needed(3)), 'moose')!.friends.moose.level, 4);
  assert(STORIES[4]);
  // He brings the heater up first, and never without one
  assert.equal(nextTalk({ ...t, fitted: ['heater'] }, 'moose', TALKS)!.id, 'heater');
  assert.notEqual(nextTalk({ ...t, fitted: ['rack'] }, 'moose', TALKS)!.id, 'heater');
  assert.notEqual(nextTalk(talked({ ...t, fitted: ['heater'] }, 'moose', 'heater', true), 'moose', TALKS)?.id, 'heater');

  // The rack keeps three parts when you move on, and the rest turn into scrap
  const leaving = { ...build, opened: true } as Trip;
  for (const [parts, kept] of [[0, 0], [2, 2], [3, 3], [5, 3]]) {
    const loaded = { ...leaving, fitted: ['rack' as const], stash: { food: 1, scrap: 1, parts } };
    assert.deepEqual([partsKept(loaded), partsFetch(loaded), ride(loaded, 2)!.stash], [kept, (parts - kept) * SWAP_SCRAP, { food: 1, scrap: 1 + (parts - kept) * SWAP_SCRAP, parts: kept }]);
    assert.deepEqual(ride({ ...loaded, fitted: ['heater'] }, 2)!.stash, { food: 1, scrap: 1 + parts * SWAP_SCRAP, parts: 0 }, 'without it, all of them do');
  }
  assert.equal(RACK_HOLDS, 3);
}

// ---- A friendship that grows ----
const mates = (friend: Partial<Friend> = {}, more: Partial<ReturnType<typeof newTrip>> = {}) => ({ ...newTrip(0, 'A', 3), moose: WON_OVER, ...more, friends: { moose: { ...newFriend(), ...friend }, cumin: newFriend(), wren: newFriend() } });
const { friends: _friends, ...beforeFriends } = mates();
assert.deepEqual(readTrip(beforeFriends)!.friends.moose, newFriend(), 'already won over: you start at the first level');
{
  // Before Cumin's friendship, and before fish heads: nothing else about the trip changes
  const { heads: _heads, scenes: _scenes, ...before } = mates({ level: 3, points: 4 }, { town: 2, reached: 2, stops: [null, null], cumin: YOURS, at: campOf({ seed: 3, town: 2 }).start });
  const read = readTrip(JSON.parse(JSON.stringify({ ...before, friends: { moose: before.friends.moose } })))!;
  assert.deepEqual([read.cumin, read.friends, read.heads, read.scenes], [YOURS, { moose: before.friends.moose, cumin: newFriend(), wren: newFriend() }, 0, []], 'a trip that has Cumin already starts at his first level');
  const kept = { ...read, heads: 2, scenes: [0], friends: { ...read.friends, cumin: { level: 2, points: 3, talked: 0, fed: 0, built: null, heard: ['a'] } } };
  assert.deepEqual(readCode(makeCode(kept)), kept, 'and a backup code keeps both');
  for (const bad of [-1, 1.5, '2', null]) assert.equal(readTrip({ ...kept, heads: bad })!.heads, 0);
}
assert.deepEqual([canTalk(newTrip(0, 'A', 3), 'moose'), canGrow(newTrip(0, 'A', 3), 'moose')], [false, false], 'not before he is won over');
let buddy = mates();
const topic = nextTalk(buddy, 'moose', TALKS)!;
buddy = talked(buddy, 'moose', topic.id, true);
assert.deepEqual([buddy.friends.moose.points, nextTalk(buddy, 'moose', TALKS), talked(buddy, 'moose', topic.id, true)], [LIKED, null, buddy], 'one conversation each half-day');
buddy = feed(buddy, 'moose')!;
assert.deepEqual([buddy.friends.moose.points, buddy.stash.food, feed(buddy, 'moose')], [LIKED + 1, 2, null], 'and one snack');
assert.equal(feed(mates({}, { stash: { food: 0, scrap: 9, parts: 9 } }), 'moose'), null, 'which takes food');
buddy = sleep(buddy)!;
assert(canFeed(buddy, 'moose') && nextTalk(buddy, 'moose', TALKS)!.id !== topic.id, 'after a sleep there is something new');
assert.deepEqual(readCode(makeCode(buddy)), buddy, 'a backup code keeps the friendship');
for (const over of ['left', 'lost'] as const) {
  const out = setOut(mates());
  assert.equal(comeBack(out, { ...openRaid(out.raid!), over }).friends.moose.points, 1, 'a raid together counts, however it goes');
}
const alone = setOut(mates({}, { mate: 'nobody' }));
assert.equal(comeBack(alone, { ...openRaid(alone.raid!), over: 'left' }).friends.moose.points, 0);
// Levels: only with enough points, and as far as you've come
const full = closer(mates(), 'moose', 99);
assert.deepEqual([full.friends.moose.points, isReady(full, 'moose'), canFeed(full, 'moose'), levelUp(mates(), 'moose')], [needed(1), true, false, null]);
const second = levelUp(full, 'moose')!;
assert.deepEqual([second.friends.moose.level, second.friends.moose.points], [2, 0]);
assert.deepEqual([canGrow(second, 'moose'), closer(second, 'moose', 5)], [false, second], 'the next level has to wait for Aberdeen');
assert(canGrow({ ...second, reached: 1 }, 'moose') && canGrow({ ...second, town: 0, reached: 1 }, 'moose'), 'and stays open if you ride back');
assert(!canGrow(mates({ level: 3 }, { town: 1, reached: 1 }), 'moose') && !canGrow(mates({ level: TOP }, { town: 1, reached: 1 }), 'moose'));
// What he leaves: from level 2, about one sleep in three, and parts from level 3
for (const level of [1, 2, 3, 4, 5]) {
  const left = Array.from({ length: 3000 }, (_, seed) => leftFor(mates({ level }, { seed, half: seed % 40 }), 'moose'));
  const share = left.filter(Boolean).length / left.length;
  assert(level < 2 ? share === 0 : level < 4 ? share > 0.3 && share < 0.37 : share > 0.46 && share < 0.54, `level ${level}: ${share}`);
  assert.equal(left.includes('parts'), level >= 3);
}
for (let seed = 0; seed < 50; seed++) {
  const t = mates({ level: 3 }, { seed });
  const up = sleep(t)!;
  const left = leftFor(up, 'moose');
  assert.equal(up.stash.food + up.stash.scrap + up.stash.parts, 3 - SLEEP_FOOD + (left ? 1 : 0), 'it is in the stash when you wake up');
}
// ---- Cumin's friendship: the same, but Astoria opens his second level, and what he leaves is mostly no use ----
{
  const pup = (friend: Partial<Friend> = {}, more: Partial<Trip> = {}): Trip => {
    const t = mates({}, { town: 2, reached: 2, stops: [null, null], cumin: YOURS, calls: { moose: HEARD }, at: campOf({ seed: 3, town: 2 }).start, ...more });
    return { ...t, friends: { ...t.friends, cumin: { ...newFriend(), ...friend } } };
  };
  assert.deepEqual([canTalk(pup({}, { cumin: 2 }), 'cumin'), canTalk(pup(), 'cumin'), canGrow(pup(), 'cumin')], [false, true, true], 'once he is yours');
  const chat = talked(pup(), 'cumin', 'tent', true);
  assert.deepEqual([chat.friends.cumin.points, chat.friends.moose, canTalk(chat, 'cumin'), canTalk(chat, 'moose')], [LIKED, newFriend(), false, true], 'each has a conversation of his own');
  assert.equal(feed(chat, 'cumin')!.friends.cumin.points, LIKED + 1);
  for (const over of ['left', 'lost'] as const) {
    const back = (mate: Trip['mate']) => {
      const out = setOut(pup({}, { mate }), 'docks');
      const { friends } = comeBack(out, { ...openRaid(out.raid!), over });
      return [friends.moose.points, friends.cumin.points];
    };
    assert.deepEqual([back('moose'), back('cumin'), back('nobody')], [[1, 0], [0, 1], [0, 0]], 'a raid counts for whoever came');
  }
  const full = closer(pup(), 'cumin', 99);
  assert.deepEqual([full.friends.cumin.points, isReady(full, 'cumin')], [needed(1), true]);
  const braver = levelUp(full, 'cumin')!;
  assert.deepEqual([braver.friends.cumin.level, canGrow(braver, 'cumin'), closer(braver, 'cumin', 5)], [2, false, braver], 'the third has to wait for another town');
  for (let level = 2; level <= TOP; level++) if (canGrow(pup({ level: level - 1 }, { reached: 99 }), 'cumin')) assert(dogTalk.STORIES[level], `level ${level} is open, so it has a story`);
  assert.equal(nextTalk(pup({ level: 2 }), 'cumin', dogTalk.TALKS.filter((k) => k.id === 'tent')), null, 'by then the tent is no longer scary');
  // By day and by night there is always something to say
  for (const half of [0, 1]) assert(nextTalk(pup({ level: 2, heard: dogTalk.TALKS.map((k) => k.id) }, { half }), 'cumin', dogTalk.TALKS));
  const left = Array.from({ length: 4000 }, (_, seed) => leftFor(pup({ level: 2 }, { seed, half: seed % 40 }), 'cumin'));
  const share = (list: unknown[]) => list.length / left.length;
  assert(Math.abs(share(left.filter(Boolean)) - 1 / 4) < 0.03 && Math.abs(share(left.filter((g) => g && g !== 'silly')) - 1 / 12) < 0.02 && !left.includes('parts'));
  assert.equal(leftFor(pup(), 'cumin'), null);
  for (let seed = 0; seed < 80; seed++) {
    const up = sleep(pup({ level: 2 }, { seed }))!;
    const got = leftFor(up, 'cumin');
    assert.deepEqual(up.stash, { food: 2 + (got === 'food' ? 1 : 0), scrap: got === 'scrap' ? 1 : 0, parts: 0 }, 'a stick is not in the stash');
  }
  const longest = (list: readonly string[]) => Math.max(...list.map((l) => l.replace('{}', 'a bit of scrap').length));
  assert(longest(LEFT) + 1 + longest([...dogTalk.LEFT, ...dogTalk.LEFT_SILLY]) <= 190, 'both can leave something on the same morning');

  // His scenes with Moose: each once, by day, every other day
  const of = SCENES.length;
  let t = pup();
  assert.deepEqual([sceneDue(t, of), sceneDue({ ...t, half: 1 }, of), sceneDue({ ...t, cumin: 2 }, of), sceneDue({ ...t, moose: 2 }, of), sceneDue({ ...t, calls: {} }, of)], [0, null, null, null, null], 'by day, with both of them, once Moose talks');
  const when: number[] = [];
  for (t = { ...t, half: 0 }; t.half < 60; t = { ...t, half: t.half + 1 }) if (sceneDue(t, of) !== null) {
    when.push(t.half);
    t = sawScene(t);
    assert.deepEqual(readCode(makeCode(t))!.scenes, t.scenes);
  }
  assert.deepEqual(when, SCENES.map((_, i) => i * SCENE_EVERY));
  assert.equal(sceneDue(sawScene(pup({}, { half: 2 })), of), null);
  for (const [scenes, want] of [['x', []], [[0, -1, 'a', 1.5, 900], [0]]]) assert.deepEqual(readTrip({ ...pup(), scenes })!.scenes, want);
  for (const { who, line } of SCENES.flat()) assert(line.length + (who ? 7 : 0) <= 92, `too long for the strip: ${line}`);

  // Moose sits nearer as time goes on, and never moves off again
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((n) => nearness(pup({}, { half: 40, scenes: Array(n).fill(0) }))), [0, 1, 1, 2, 2, 3, 3]);
  assert.deepEqual([nearness(sawScene(pup())), nearness(pup({ level: 2 })), nearness(pup({ level: 2 }, { cumin: 2 }))], [0, 1, 0], 'not the moment a scene ends');
  let [beside, level] = [0, 0];
  for (let seed = 0; seed < 300; seed++) {
    const c = campOf({ seed, town: 2 });
    const usual = seat(c, c.start, 4)!;
    const dog = dogSeat(c, c.start, usual)!;
    const far = [1, 2, 3].map((near) => {
      const s = sitBy(c, c.start, dog, usual, near);
      assert(!thingAt(c, s) && !same(s, c.start) && !same(s, dog));
      return steps(s, dog);
    });
    assert(far[0] <= Math.max(3, steps(usual, dog)) && far[1] <= far[0] && far[2] <= far[1], `${seed}: ${far}`);
    if (far[2] === 1) beside++;
    if (sitBy(c, c.start, dog, usual, 3).y === dog.y) level++;
  }
  assert(beside === 300 && level === 300, `right beside him in the end, ${beside} of 300, and ${level} in the same row`);
}
// ---- Wren's friendship: the same, but having her build something takes the place of raids ----
{
  const at = (town: number) => ({ town, reached: town, stops: Array(town).fill(null), at: campOf({ seed: 3, town }).start });
  const bird = (friend: Partial<Friend> = {}, more: Partial<Trip> = {}): Trip => {
    const t = mates({}, { ...at(3), cumin: YOURS, wren: RIDDEN, grade: 'A', bike: REPAIRS.length, car: CAR_JOBS.length, stash: { food: 5, scrap: 0, parts: 20 }, ...more });
    return { ...t, friends: { ...t.friends, wren: { ...newFriend(), ...friend } } };
  };
  const points = (t: Trip) => t.friends.wren.points;
  assert.deepEqual([canTalk(bird({}, { wren: 2 }), 'wren'), canTalk(bird(), 'wren'), canGrow(bird(), 'wren')], [false, true, true], 'once she has moved in');

  // A trip saved before this, with her at camp already, and one from before she could be met. Nothing else about either changes
  for (const wren of [RIDDEN, 2, 0]) {
    const whole = JSON.parse(JSON.stringify(bird({}, { wren, grade: wren === RIDDEN ? 'A-' : null, half: 40, fitted: ['seat', 'sidecar'] })));
    const old = JSON.parse(JSON.stringify(whole));
    delete old.friends.wren;
    for (const who of ['moose', 'cumin']) delete old.friends[who].built;
    old.friends.moose = { level: 3, points: 5, talked: 39, fed: 38, heard: ['radio'] };
    for (const read of [readTrip(old)!, readCode(makeCode(old))!]) assert.deepEqual(read, { ...whole, friends: { ...whole.friends, moose: { ...old.friends.moose, built: null } } });
  }
  const kept = bird({ level: 2, points: 3, talked: 7, fed: 6, built: 5, heard: ['noise'] }, { half: 8 });
  assert.deepEqual([readTrip(JSON.parse(JSON.stringify(kept))), readCode(makeCode(kept))], [kept, kept], 'and what is new is kept');
  for (const built of [-1, 9, 1.5, 'x']) assert.equal(readFriend({ built }, 8).built, null);

  // Each once a half-day: a talk, a plate of food, and something she built, on the car or at her workbench
  let t = talked(bird(), 'wren', 'noise', true);
  t = feed(t, 'wren')!;
  assert.deepEqual([points(t), t.stash.food, canTalk(t, 'wren'), feed(t, 'wren')], [LIKED + 1, 4, false, null]);
  t = fit(t, 'sidecar')!;
  assert.equal(points(t), LIKED + 2);
  t = fit(t, 'rack')!;
  assert.deepEqual([points(t), t.fitted, builtYou(t)], [LIKED + 2, ['sidecar', 'rack'], t], 'two things on one day count once');
  t = sleep(t)!;
  const both = fit(t, 'helmet')!;
  assert.deepEqual([points(both), both.friends.cumin.points], [LIKED + 3, HELMET_PUSH], 'the helmet counts for both of them');
  assert.equal(points(fit(bird({}, { ...at(2), place: 'town' }), 'rack')!), 0, "a garage in town isn't her work");
  assert.equal(points(fit(bird({}, { ...at(2), wren: 0, grade: null, place: 'town' }), 'heater')!), 0);
  const table = bird({}, { ...at(4), bottles: 3, stash: { food: 5, scrap: 5, parts: 5 } });
  const clock = recipeFor(table, 'scrap', 'parts')!;
  const one = make(table, clock)!;
  assert.deepEqual([points(one), points(make(one, clock)!), points(make({ ...one, half: 1 }, clock)!)], [1, 1, 2]);
  assert.equal(make({ ...table, stash: { food: 0, scrap: 0, parts: 0 } }, clock), null, 'nothing built, nothing gained');

  // 3 or 4 half-days to her story without building anything, with a plate of food each time
  for (const [liked, most] of [[true, 3], [false, 4]] as const) {
    let [k, n] = [bird({}, { stash: { food: 20, scrap: 0, parts: 0 } }), 0];
    for (; !isReady(k, 'wren'); n++, k = { ...k, half: k.half + 1 }) {
      k = talked(k, 'wren', nextTalk(k, 'wren', wrenTalk.TALKS)!.id, liked);
      k = feed(k, 'wren') ?? k;
    }
    assert.equal(n, most);
  }

  // Bend opens level 3, and level 4 isn't there yet: whatever you do, she has nothing to tell, and takes no food
  const second = levelUp(closer(bird(), 'wren', 99), 'wren')!;
  assert.deepEqual([second.friends.wren.level, points(second), canGrow(second, 'wren')], [2, 0, false], 'not in Portland');
  const inBend = closer({ ...second, ...at(4) }, 'wren', 99);
  assert.deepEqual([points(inBend), isReady(inBend, 'wren'), isReady({ ...inBend, ...at(3), reached: 4 }, 'wren')], [needed(2), true, true], 'and it stays open if you ride back');
  const third = levelUp(inBend, 'wren')!;
  assert.deepEqual([third.friends.wren.level, points(third), readCode(makeCode({ ...third, ...at(3) }))!.friends.wren.level], [3, 0, 3]);
  for (const town of TOWNS.keys()) for (const n of [0, needed(3), needed(3) + HEATER_PUSH]) {
    const waits = { ...third, ...at(town), reached: 99, friends: { ...third.friends, wren: { ...third.friends.wren, points: n } } };
    assert.deepEqual([canGrow(waits, 'wren'), isReady(waits, 'wren'), canFeed(waits, 'wren'), levelUp(waits, 'wren'), closer(waits, 'wren', 5)], [false, false, false, null, waits]);
    assert(canTalk(waits, 'wren'), 'you can still talk');
  }
  for (let level = 2; level <= TOP; level++) assert.equal(canGrow(bird({ level: level - 1 }, { reached: 99 }), 'wren'), !!wrenTalk.STORIES[level], `level ${level} is open once it has a story`);

  // What she leaves: scrap, one sleep in four, from level 2
  const left = Array.from({ length: 4000 }, (_, seed) => leftFor(bird({ level: 2 }, { seed, half: seed % 40 }), 'wren'));
  assert(left.every((l) => l === null || l === 'scrap') && Math.abs(left.filter(Boolean).length / left.length - 1 / 4) < 0.03);
  assert.equal(leftFor(bird(), 'wren'), null);
  for (let seed = 0; seed < 80; seed++) {
    const up = sleep(bird({ level: 2 }, { seed }))!;
    assert.equal(up.stash.scrap, leftFor(up, 'wren') ? 1 : 0, 'it is in the stash when you wake up');
  }
  // From level 3, one time in three it's an alarm clock or marbles, but never a third of either
  {
    const gifts = Array.from({ length: 6000 }, (_, seed) => leftFor(bird({ level: 3 }, { seed, half: seed % 40 }), 'wren')).filter((g) => g !== null);
    const share = (id: string) => gifts.filter((g) => g === id).length / gifts.length;
    assert(Math.abs(gifts.length / 6000 - 1 / 4) < 0.03 && Math.abs(share('scrap') - 2 / 3) < 0.05 && Math.abs(share('alarm') - 1 / 6) < 0.04 && Math.abs(share('marbles') - 1 / 6) < 0.04);
    for (const had of [0, 1, MAX_GADGETS]) for (let seed = 0; seed < 150; seed++) {
      const t = bird({ level: 3 }, { seed, gadgets: { ...noGadgets(), alarm: had, marbles: had } });
      const got = leftTonight(t).wren;
      const up = sleep(t)!;
      assert(!(had === MAX_GADGETS && got && isTested(got)), 'scrap, if you have two already');
      assert.deepEqual([up.stash.scrap, up.gadgets], [got === 'scrap' ? 1 : 0, { ...t.gadgets, ...(got && isTested(got) ? { [got]: had + 1 } : {}) }], 'what she says she left is what you get');
      assert.deepEqual([t.gadgets.alarm, readCode(makeCode(up))], [had, up]);
    }
  }
  // In words, whoever left something: it fits, and nobody is left out
  assert.equal(morning({}, 3), '');
  for (let half = 0; half < 12; half++) for (const moose of [null, 'food', 'scrap', 'parts'] as const) for (const cumin of [null, 'silly', 'scrap'] as const) for (const wren of [null, 'scrap', 'alarm', 'marbles'] as const) {
    const text = morning({ moose, cumin, wren }, half);
    assert(text.length <= STRIP && !text.includes('{'), text);
    assert.deepEqual([/Moose left/, /Cumin left/, /Wren left/].map((r) => r.test(text)), [!!moose, !!cumin, !!wren], text);
    if (wren) assert(text.includes({ scrap: 'Wren left you a bit of scrap', alarm: 'Wren left you an alarm clock', marbles: 'Wren left you a bag of marbles' }[wren]), text);
    if (wren && !moose && !cumin) assert(text.endsWith('”'), 'on her own, there is room for what she says');
  }

  // Her scenes with Cumin and Moose: by day, from level 2 and from level 3, once each, and never on a day with one of Moose and Cumin's own
  {
    const of = SCENES.length;
    const heard = { moose: HEARD } as const;
    const seen = { scenes: Array(of).fill(0), half: 20, calls: heard };
    const due = (level: number, more: Partial<Trip> = {}) => errandDue(bird({ level }, { ...seen, ...more }), of);
    assert.equal(ERRANDS.length, ERRAND_LEVELS.length);
    assert.deepEqual([due(1), due(2), due(3), due(2, { errands: [0] }), due(3, { errands: [0] }), due(3, { errands: [18] }), due(5, { errands: [0, 4] })], [null, 0, 0, null, 1, null, null]);
    assert.deepEqual([due(3, { half: 21 }), due(3, { moose: 2 }), due(3, { cumin: 2 }), due(3, { wren: 2, grade: null }), due(3, { grade: null }), due(3, { calls: {} })], [null, null, null, null, null, null], 'by day, with all three of them, once Moose talks and her bike has a grade');
    assert.deepEqual([due(3, { scenes: [] }), due(3, { scenes: [20] }), due(3, { scenes: [18] })], [null, null, 0], "Moose and Cumin's own goes first");
    // However close you are already, whether it's Portland or Bend, and whatever you've seen: each once, in order, and always on a day of its own
    for (const town of [3, 4]) for (const level of [2, 3]) for (const before of [0, 2, of]) {
      let k = bird({ level }, { ...at(town), half: 20, calls: heard, scenes: Array(before).fill(0) });
      const days: string[] = [];
      for (; k.half < 90; k = { ...k, half: k.half + 1 }) {
        const ball = sceneDue(k, of);
        const wrench = errandDue(k, of);
        assert(ball === null || wrench === null);
        if (ball !== null) k = sawScene(k), days.push('ball');
        else if (wrench !== null) k = ranErrand(k), days.push(`wrench ${wrench}`);
        else continue;
        assert.deepEqual([sceneDue(k, of), errandDue(k, of)], [null, null], 'nothing more that day');
        assert.deepEqual(readCode(makeCode(k)), readTrip(JSON.parse(JSON.stringify(k))));
        assert.deepEqual(readCode(makeCode(k))!.errands, k.errands);
      }
      assert.deepEqual(days.filter((d) => d !== 'ball'), level === 2 ? ['wrench 0'] : ['wrench 0', 'wrench 1']);
      assert.equal(days.filter((d) => d === 'ball').length, of - before, "none of Moose and Cumin's is lost");
    }
    // Saves from before: nothing else about them changes, and the first scene is still to come
    for (const town of [3, 4]) for (const level of [2, 3]) {
      const whole = readTrip(JSON.parse(JSON.stringify(bird({ level }, { ...at(town), ...seen }))))!;
      const { errands: _errands, ...old } = whole;
      for (const read of [readTrip(JSON.parse(JSON.stringify(old)))!, readCode(makeCode(old as Trip))!]) assert.deepEqual([read, errandDue(read, of)], [whole, 0]);
    }
    for (const [errands, want] of [['x', []], [[0, -1, 'a', 1.5, 900], [0]]]) assert.deepEqual(readTrip({ ...bird(), errands })!.errands, want);
    for (const { who, line } of ERRANDS.flat()) assert(line.length + (who ? who.length + 2 : 0) <= 92, `too long for the strip: ${line}`);
    for (const line of WRENCH_WAITS) assert(line.length <= 125, line);
    // There's room by her for whoever brings her something, and nobody else stands there
    for (const town of [3, 4, 5]) for (let seed = 0; seed < 120; seed++) {
      const c = campOf({ seed, town });
      const kept = keepBack(c);
      const cat = seat(kept, c.start, 1 + (seed % 3))!;
      const dog = dogSeat(kept, c.start, cat)!;
      const her = benchAt(kept, c.start, [cat, dog]);
      const taken = [cat, dog, c.start, ...(c.back ? [workbenchAt(kept, c.start, her, [cat, dog])!] : [])];
      if (town === 4) taken.push(tapeAt(kept, c.start, her, taken.filter((s) => s !== c.start))!); // the overdue tape
      const { front, back } = byWren(kept, her, taken);
      assert(steps(front, back) === 1 && steps(front, her) <= 3 && [front, back].every((s) => !thingAt(kept, s) && ![her, ...taken].some((o) => same(o, s))), `${town} ${seed}: ${steps(front, her)}`);
    }
  }

  // Her conversations: in every town there's enough, and those about a thing only once it's there
  const says = (k: Trip) => nextTalk(k, 'wren', wrenTalk.TALKS)!.id;
  assert.deepEqual([says(bird()), says(bird({}, { fitted: ['sidecar'] })), says(bird({}, { fitted: ['helmet'] })), says(bird({}, { fitted: ['rack'] })), says(bird({}, at(4)))], ['portland', 'sidecar', 'helmet', 'rack', 'bench']);
  assert.deepEqual([says(bird({ heard: ['bench'] }, at(4))), says(bird({ heard: ['portland'] }))], ['bend', 'noise']);
  for (const town of [3, 4, 5]) {
    let k = bird({ level: 2 }, at(town));
    const heard: string[] = [];
    for (let i = 0; i < 40; i++) {
      heard.push(says(k));
      k = { ...talked(k, 'wren', heard[i], false), half: k.half + 1 };
    }
    const again = heard.findIndex((id, i) => heard.indexOf(id) < i);
    assert(again >= 5 && heard.every((id, i) => !i || id !== heard[i - 1]), `${TOWNS[town].name}: something again after ${again}`);
  }
  // At level 3 she has new things to say, even if you've heard all the rest. First about the bench, and then what came with the level
  {
    const old = wrenTalk.TALKS.filter((k) => !k.from).map((k) => k.id);
    let k = bird({ level: 3, heard: old }, at(4));
    const fresh: string[] = [];
    for (; !fresh.includes(says(k)); k = { ...talked(k, 'wren', says(k), true), half: k.half + 1 }) if (!old.includes(says(k))) fresh.push(says(k));
    assert.deepEqual([...fresh].sort(), wrenTalk.TALKS.filter((k) => k.from).map((k) => k.id).sort());
    assert.deepEqual([fresh[0], says(bird({ level: 3, heard: ['testing', 'bench', 'borrowed'] }, { ...at(4), half: 1 })), says(bird({ level: 2, heard: ['bench', 'bend'] }, { ...at(4), half: 1 }))], ['testing', 'horn', 'deer']);
  }
  // Kevin being a wrench is for her story to say, and so is the big rig, which is only ever shopping. And nothing says why else she watches the road
  const words = (talks: typeof wrenTalk.TALKS) => talks.flatMap((k) => [k.line, ...k.replies.flatMap((r) => [r.say, r.back])]);
  const leaves = [...wrenTalk.LEFT, ...Object.values(wrenTalk.LEFT_TESTED).flat()];
  for (const text of [...words(wrenTalk.TALKS.filter((k) => (k.from ?? 1) < 3)), ...wrenTalk.FED, ...leaves]) assert(!/big rig|\brig\b|Kevin('s| is) (a |missing)/i.test(text), text);
  for (const text of [...words(wrenTalk.TALKS), ...wrenTalk.FED, ...leaves, ...Object.values(wrenTalk.STORIES).flatMap((s) => s!.flatMap((b) => [b.line, ...b.replies])), ...ERRANDS.flat().map((b) => b.line), ...WRENCH_WAITS]) assert(!/waiting for|(come|coming|comes) back for/i.test(text), text);
}
// Nonsense in a save
for (const bad of [null, 'x', 7, { level: 9 }, { level: 0, points: -1 }, { points: 99, talked: 50, fed: 'x', heard: 'x' }]) assert.deepEqual(readFriend(bad, 4), newFriend());
assert.deepEqual(readFriend({ level: 2, points: 3, talked: 4, fed: 3, heard: ['a', 'a', 4, 'b'] }, 4), { level: 2, points: 3, talked: 4, fed: 3, built: null, heard: ['a', 'b'] });
// His words: they fit, and there's always something to say
assert.equal(new Set(TALKS.map((k) => k.id)).size, TALKS.length, 'every conversation has an id of its own');
assert.equal(new Set(dogTalk.TALKS.map((k) => k.id)).size, dogTalk.TALKS.length);
assert.equal(new Set(wrenTalk.TALKS.map((k) => k.id)).size, wrenTalk.TALKS.length);
assert.deepEqual([LEVELS.length, dogTalk.LEVELS.length, wrenTalk.LEVELS.length], [TOP, TOP, TOP]);
for (const { id, line, replies } of [...TALKS, ...dogTalk.TALKS, ...wrenTalk.TALKS]) {
  assert.deepEqual([replies.length, replies.filter((r) => r.liked).length], [3, 1], `${id}: three replies, and he likes one`);
  for (const text of [line, ...replies.map((r) => r.back)]) assert(text.length <= 125, `${id} is too long: ${text}`);
  for (const { say } of replies) assert(say.length <= 34, `${id} is too long: ${say}`);
}
for (const story of [...Object.values(STORIES), ...Object.values(dogTalk.STORIES), ...Object.values(wrenTalk.STORIES)]) for (const { line, replies } of story!) assert(line.length <= 125 && replies.length > 0 && replies.every((s) => s.length <= 34), line);
for (const town of TOWNS.keys()) {
  let t = mates({}, { town, reached: town });
  const heard: string[] = [];
  for (let i = 0; i < 40; i++) {
    const k = nextTalk(t, 'moose', TALKS)!;
    assert(k && (!k.when || k.when === (isNight(t.half) ? 'night' : 'day')) && (k.town ?? town) === town);
    heard.push(k.id);
    t = { ...talked(t, 'moose', k.id, false), half: t.half + 1 };
  }
  const firstAgain = heard.findIndex((id, i) => heard.indexOf(id) < i);
  assert(firstAgain >= 8, `${TOWNS[town].name}: nothing twice for a good while, not after ${firstAgain}`);
  assert(heard.every((id, i) => !i || id !== heard[i - 1]), 'and never twice in a row');
}

// ---- Dad's calls ----
{
  const PLACES = ['gas', 'grocery', 'road', 'other'] as const;
  const waits = (t: Trip) => PLACES.map((p) => townWaits(t, p));
  const went = (t: Trip, over: 'left' | 'lost') => {
    const out = setOut(t);
    return comeBack(out, { ...openRaid(out.raid!), over });
  };
  const fresh = newTrip(0, 'A', 5);
  assert(signWaits(fresh) && nextCall(fresh) === 'hello' && onRadio(fresh) === 'call' && !knowsGoals(fresh), 'a new trip starts with who Dad is');
  const told = hear(fresh, 'hello');
  assert(!signWaits(told) && nextCall(told) === null && onRadio(told) === null);
  assert.deepEqual(waits(told), [null, 'gas', 'gas', 'gas'], 'then only the gas station is open');
  assert.deepEqual(waits(setOut({ ...told, stash: { food: 0, scrap: 0, parts: 0 } }).raid ? told : fresh), waits(told), 'which you can go to even without food');
  for (const over of ['left', 'lost'] as const) {
    const back = went(told, over);
    assert(nextCall(back) === 'town0' && !signWaits(back), `going there is enough, even if you ${over}`);
    assert.deepEqual(waits(back), ['radio', 'radio', 'radio', null], 'the shops open, and raids wait for the second call');
    const knows = hear(back, 'town0');
    assert(knowsGoals(knows) && !nextCall(knows));
    assert.deepEqual(waits(knows), [null, null, null, null], 'and then everything is open');
    const won = { ...knows, moose: WON_OVER };
    assert(holds(won, 'moose') && nextCall(won) === 'moose' && !signWaits(won), 'Moose waits for his call, and town does not');
    assert.deepEqual(waits(won), [null, null, null, null]);
    const ready = { ...won, bike: REPAIRS.length, packed: true };
    assert.deepEqual(waits(ready), [null, null, 'moose', null], 'but you hear it before you ride off');
    const next = ride(hear(ready, 'moose'), 1)!;
    assert(signWaits(next) && nextCall(next) === 'town1' && !knowsGoals(next), 'a new camp starts with its call');
    const there = hear(next, 'town1');
    assert(!signWaits(there) && !nextCall(there));
    assert.deepEqual(waits(there), [null, null, null, null]);
    assert.deepEqual(readCode(makeCode(there)), there, 'what you have heard is in the save and the code');
    assert.deepEqual(readCode(makeCode(next)), next, 'and so is what you have not');
  }
  // Trips from before the calls, wherever they were: nothing waits, before or after you listen
  const old = (more: Partial<Trip>) => {
    const { calls: _, tuned: __, ...rest } = { ...newTrip(0, 'A', 5), ...more };
    return readTrip(JSON.parse(JSON.stringify(rest)))!;
  };
  const olds: [string, Trip][] = [
    ['just begun', old({})], ['in town, before any raid', old({ place: 'town' })], ['after some raids', old({ raids: 4, half: 6 })],
    ['in the middle of a raid', old(setOut(newTrip(0, 'A', 5)))], ['talking with Moose', old({ raids: 6, moose: WON_OVER })],
    ['with the road open', old({ raids: 9, moose: WON_OVER, bike: REPAIRS.length, packed: true, opened: true })],
    ['in Aberdeen', old({ raids: 9, moose: WON_OVER, bike: REPAIRS.length, town: 1, reached: 1, stops: [null] })],
    ['back in Forks', old({ raids: 9, moose: WON_OVER, bike: REPAIRS.length, town: 0, reached: 1, stops: [null] })],
  ];
  for (const [where, first] of olds) {
    let t = first;
    for (let i = 0; i < 5; i++) {
      assert(!signWaits(t) && !holds(t, 'moose') && knowsGoals(t), `${where}: nothing waits`);
      assert.deepEqual(waits(t), [null, null, null, null], `${where}: nor in town`);
      assert.deepEqual(readTrip(JSON.parse(JSON.stringify(t))), t, `${where}: the same once saved again`);
      const id = nextCall(t);
      if (id) t = hear(t, id);
    }
    assert.equal(nextCall(t), null);
    assert.equal(nextCall(first), first.reached > first.town ? null : first.town ? 'town1' : 'hello', `${where}: this town's calls can still be heard`);
  }
  assert(olds[3][1].raid, 'and the raid goes on');
  assert(signWaits(ride(olds[5][1], 1)!), 'the next town has its call for them too');
  assert(holds({ ...olds[2][1], moose: WON_OVER }, 'moose'), 'and so does Moose, if he was still to be found');
  for (const calls of [null, 7, 'x', [2]]) assert(!signWaits(readTrip({ ...fresh, calls })!), 'damaged ones hold nothing back');
  assert.deepEqual(readTrip({ ...fresh, calls: { hello: 9, town0: HEARD, moon: 2 } })!.calls, { town0: HEARD });
  // Ordinary days
  const day = { ...olds[2][1], calls: Object.fromEntries(ALL_CALLS.map((id) => [id, HEARD])) };
  assert.deepEqual([onRadio(day), onRadio(tuneIn(day)), onRadio({ ...tuneIn(day), half: 7 }), onRadio(tuneIn({ ...day, half: 7 }))], ['day', null, 'night', null], 'something new each half-day, until you listen');
  // His words
  assert.equal(GOALS.length, TOWNS.length, 'every town has its call');
  const inWords = (l: Said) => (typeof l === 'string' ? l : l.moose);
  const fits = (text: string) => assert(text.replace('{name}', 'M'.repeat(12)).length <= 125, `too long: ${text}`);
  for (const id of ALL_CALLS) for (const l of callFor(id).lines) {
    fits(typeof l === 'string' ? l : 'moose' in l ? l.moose : l.line);
    if (typeof l === 'string' || !('replies' in l)) continue;
    assert(id === 'town2' || id === 'town3' || id === 'town4' || id === 'town5' || id === 'town6' || id === 'dog' || id === 'wren' || id === 'fuel' || id === 'canoe', 'nobody answers him before Astoria');
    assert.equal(l.replies.length, 3);
    for (const { say, back } of l.replies) {
      assert(say.length <= 34 && back.length > 0, say);
      for (const b of back) fits(inWords(b));
    }
  }
  assert.equal(callFor(goalsCall(1)), GOALS[1]);
}

// ---- The tutorial cards ----
{
  const fresh = newTrip(0, 'A', 5);
  const wanted = (t: Trip) => TIPS.filter((id) => wantsTip(t, id));
  assert.deepEqual(wanted(fresh), ['camp', 'raid', 'spotted'], 'a new trip gets them, but not the town card yet');
  const been = hear({ ...fresh, raids: 1 }, 'hello');
  assert(!wantsTip(been, 'town'), 'the street is still shut');
  assert(wantsTip(hear(been, 'town0'), 'town'), 'open, once Dad has given the goals');
  assert(!wantsTip({ ...hear(been, 'town0'), town: 1, reached: 1 }, 'town'), 'it is about Forks');
  let t = hear(been, 'town0');
  for (const id of TIPS) {
    t = { ...t, tips: sawTips(t, [id]) };
    assert(!wantsTip(t, id), 'each only once');
    assert.deepEqual(readCode(makeCode(t)), t, 'and that is kept');
  }
  // Each resource, once you're at camp with some you found
  assert.deepEqual(newLoot(fresh), [], 'not for the food you set out with');
  const raid = setOut(fresh);
  const back = (bag: Raid['bag'], over: 'left' | 'lost') => comeBack(raid, { ...openRaid(raid.raid!), bag, over });
  assert.deepEqual(newLoot(back(['parts', 'food'], 'left')), ['food', 'parts'], 'what you came back with');
  assert.deepEqual(newLoot(back(['parts', 'food'], 'lost')), [], 'nothing, if you lost it');
  const told = back(['scrap'], 'left');
  assert.deepEqual(newLoot(told), ['scrap']);
  assert.deepEqual(newLoot({ ...told, tips: sawTips(told, ['scrap']), stash: { food: 2, scrap: 3, parts: 1 } }), ['parts'], 'and later only what is new');
  assert.deepEqual(readTrip(JSON.parse(JSON.stringify(back(['food'], 'left'))))!.foundFood, true);
  for (let half = 0; half < 20; half++) {
    const found = scavenge({ ...fresh, half });
    assert.deepEqual(newLoot(found), [underTheSeats({ ...fresh, half })], 'from the wreck too');
  }
  // From before the cards: nothing to learn, wherever they were, and a raid goes on
  for (const [where, now] of Object.entries({ camp: fresh, raid: setOut(fresh), town: { ...hear(been, 'town0'), place: 'town' as const } })) {
    const { tips: _, ...before } = now;
    const old = readTrip(JSON.parse(JSON.stringify(before)))!;
    assert.deepEqual(wanted(old), [], `${where}: no beginners' cards`);
    assert.deepEqual(old, { ...now, tips: [...TIPS] }, `${where}: the rest is the same`);
    assert.deepEqual(readCode(makeCode(before as Trip)), old, `${where}: from a backup code too`);
  }
  assert.deepEqual(readTrip({ ...fresh, tips: ['raid', 'moon', 'raid'] })!.tips, ['raid']);
}

// ---- The book from the bookstore, at camp ----
{
  const at = (wins: number, half: number, more: Partial<Trip> = {}): Trip => ({ ...newTrip(0, 'Riley', 5), town: 3, moose: WON_OVER, calls: { moose: HEARD }, won: { bookstore: wins }, half, ...more });
  const halves = [0, 1, 2, 3, 4, 5];
  const naps = (wins: number, more: Partial<Trip> = {}) => halves.map((half) => asleepOnBook(at(wins, half, more)));
  assert.deepEqual([hasBook({ ...at(0, 0), won: {} }), hasBook(at(0, 0)), hasBook(at(1, 0)), hasBook(readCode(makeCode(at(1, 0)))!)], [false, false, true, true]);
  assert(naps(0).every((n) => !n), 'no book, no nap');
  assert(naps(1).every((n) => n), 'while it is new he never gets off it');
  assert.deepEqual(naps(2), [true, true, false, true, true, false], 'later two in three, awake once by day and once by night');
  assert(naps(1, { moose: 2 }).every((n) => !n) && naps(1, { calls: {} }).every((n) => !n), 'not before he is back, or while he stares at the radio');
}

// ---- Whose line is next in the street ----
{
  const next = turns();
  const [a, b] = [['a1', 'a2'], ['b1', 'b2', 'b3']];
  assert.deepEqual([next('a', a), next('b', b), next('a', a), next('b', b), next('b', b), next('a', a), next('b', b)], ['a1', 'b1', 'a2', 'b2', 'b3', 'a1', 'b1'], 'each in their own order, however you mix them');
}

// ---- Moose in the rain ----
{
  const [day, night] = [{ bike: 3, half: 0 }, { bike: 3, half: 1 }];
  for (const level of [1, 2, 3, 4, 5]) {
    assert.equal(restsAt(day, level, true, true), 'car', 'by day, in the car');
    assert.equal(restsAt(night, level, true, true), level < 3 ? 'car' : 'tarp', 'by night, by your tent once he likes you');
    assert.equal(restsAt(day, level, true, false), 'tarp', 'never out in it');
    assert.deepEqual([restsAt(day, level, false, true), restsAt(night, level, false, true)], ['basket', 'open'], 'as ever where it is dry');
  }
  const out = newRaid({ seed: 5, night: false, hungry: false, tier: 0, site: 'cannery', withMoose: true });
  assert(inPack(out), 'out in the yard, he is in your backpack');
  out.at = { x: 3, y: 5 };
  assert(inPack(out), 'and still, while he would be left outside');
  out.pal!.at = { x: 3, y: 4 };
  assert(!inPack(out), 'but not under a roof');
  assert(!inPack(newRaid({ seed: 5, night: false, hungry: false, tier: 0, withMoose: true })), 'nor where it is dry');
}

// ---- The intro ----
for (const { text } of INTRO) {
  assert(text.length <= 90, `fits in three rows: ${text}`);
  assert(!/tracker/i.test(text), 'Dad tells you about that himself');
}

// ---- Sea lions in the street ----
for (let seed = 0; seed < 50; seed++)
  for (let half = 0; half < 40; half++) {
    const now = lying(seed, half, 18, 8);
    assert(new Set(now).size === 8 && now.every((i) => i >= 0 && i < 18), 'each has a place of its own');
    assert.deepEqual(now, lying(seed, half, 18, 8), 'and stays there until the time changes');
    assert(!lying(seed, half + 1, 18, 8).some((i) => now.includes(i)), 'when they all move');
  }

// ---- The music ----
for (const { from, tunes } of REGIONS) for (const [mood, both] of Object.entries(tunes))
  for (const [when, tune] of Object.entries<Tune>(both)) {
    const which = `${mood} ${when}, from ${from} on`;
    for (const bar of Object.values(tune.parts).flat(2)) {
      const picks = bar.split(' ');
      assert(picks.length === 8, `eight picks to a bar in ${which}: ${bar}`);
      for (const one of picks.filter((x) => x !== '-')) {
        const notes = one.split('+');
        assert(notes.every((n) => /^[1-6]\.\d+[h/=~,]*$/.test(n)), `can be read, in ${which}: ${bar}`);
        assert(new Set(notes.map((n) => n[0])).size === notes.length, `one note to a string in ${which}: ${bar}`);
      }
    }
    assert(tune.ways.length > 1 && tune.ways.every((w) => w.split(' ').every((part) => tune.parts[part])), `every part is written in ${which}`);
    let last = '';
    for (let i = 0; i < 20; i++) {
      const { way, notes, parts, len } = perform(tune, last);
      assert(way !== last, 'never the same way twice running');
      assert(parts[0] === 0 && notes.every((n) => n.at >= -0.05 && n.at < len), 'and every note is inside it');
      last = way;
    }
  }
{
  const at = (name: string) => TOWNS.findIndex((t) => t.name === name);
  const starts = REGIONS.map((r) => at(r.from));
  assert(starts[0] === 0 && starts.every((s, i) => i === 0 || s > starts[i - 1]), 'each region starts in a town, further on than the one before');
  for (const mood of Object.keys(TUNES) as Mood[]) for (const night of [false, true]) {
    const when = night ? 'night' : 'day';
    assert.equal(tuneFor(mood, night), TUNES[mood][when], 'without a trip, it plays the first tunes');
    for (const town of ['Forks', 'Aberdeen', 'Astoria', 'Portland']) assert.equal(tuneFor(mood, night, at(town)), TUNES[mood][when], `${town} sounds like the coast`);
    for (const town of ['Burns', 'Boise']) assert.equal(tuneFor(mood, night, at(town)), tuneFor(mood, night, at('Bend')), `${town} sounds like Bend`);
  }
  for (const mood of ['camp', 'town', 'raid', 'ride'] as const) for (const night of [false, true]) assert.notEqual(tuneFor(mood, night, at('Bend')), tuneFor(mood, night), `Bend has its own for ${mood}`);
  for (const song of ['song0', 'song1', 'song2'] as const) assert.equal(tuneFor(song, true, at('Burns')), TUNES[song].night, 'the jukebox keeps its songs');
}
// ---- The last roundabout in Bend: everybody finds the way out, in one line ----
for (const many of [4, 6, 7]) for (let wait = 0; wait < 60; wait++) for (const secs of [1 / 60, 1 / 10]) {
  const r = goingRound(many);
  for (let t = 0; t < wait * 0.5; t += secs) goOn(r, secs);
  assert(!r.them.some((z) => z.follows) && !allGone(r), 'nobody leaves on his own');
  let t = 0;
  for (; !hasRoom(r); t += secs) goOn(r, secs);
  assert(t < 8, `she gets a gap soon, not after ${t}`);
  letGo(r);
  let read = 0;
  for (t = 0; !allGone(r); t += secs) {
    const before = r.them.map((z) => z.s);
    goOn(r, secs);
    if (atSign(r)) read += secs;
    for (const [i, z] of r.them.entries()) {
      assert(z.s >= before[i], 'nobody walks back');
      if (i) assert(z.s - r.them[i - 1].s > GAP * 0.9, 'nobody pushes');
      assert(z.follows || z.s < OUT, 'nobody goes past the exit without it');
    }
    assert(t < 18, 'and it never takes long');
  }
  assert(r.them.every((z) => z.follows) && read > 2.5, 'the last one stops to read the sign');
}

// ---- Bend: its ride, its camp by the river, and Dad's first call ----
{
  const BEND = TOWNS.findIndex((t) => t.name === 'Bend');
  assert(!TOWNS[BEND].closed, 'open');
  const heard = Object.fromEntries(ALL_CALLS.filter((id) => id !== goalsCall(BEND)).map((id) => [id, HEARD])) as Trip['calls'];
  const base = newTrip(0, 'A', 5);
  const portland = { seed: 5, town: BEND - 1 };
  const done: Trip = { ...base, ...portland, reached: BEND - 1, at: campOf(portland).start, stops: Array(BEND - 1).fill(null), moose: WON_OVER, cumin: YOURS, wren: RIDDEN, grade: 'A', bike: REPAIRS.length, car: CAR_JOBS.length, crank: true, fitted: ['rack', 'seat', 'sidecar'], packed: true, opened: true, calls: heard, stash: { food: 20, scrap: 20, parts: 3 } };
  assert.deepEqual(readCode(makeCode(done)), done, 'a trip that waited in Portland while Bend was closed is whole');
  assert(roadOpen(done) && !endOfTheRoad(done) && !waitsForTown(done, BEND) && canRide(done, BEND) && !canRideBack(done), 'and can ride on');
  for (const part of [{ packed: false }, { wren: RIDDEN - 1 }, { fitted: ['rack', 'seat'] as Trip['fitted'] }]) assert.equal(ride({ ...done, ...part }, BEND), null, 'whoever is still busy in Portland stays there');
  const guest = ride(done, BEND)!;
  assert.deepEqual([guest.reached, guest.stops.length, guest.stops[BEND - 1]], [BEND, BEND, { half: done.half, raids: done.raids }], "with Portland's postcard");
  assert.deepEqual([guest.town, guest.place, guest.packed, guest.opened, guest.stash], [BEND, 'camp', false, false, { food: 20, scrap: 20, parts: 3 }]);
  assert(signWaits(guest) && nextCall(guest) === goalsCall(BEND), 'it starts with his call');
  const told = hear(guest, goalsCall(BEND));
  assert(!signWaits(told) && knowsGoals(told) && !endOfTheRoad(told) && canFinish(told));
  assert.deepEqual(milestones(pack(told)!).map((m) => [m.id, m.done]), [['kettle', false], ['fuel', false], ['supplies', true]]);
  assert.deepEqual(TOWNS[BEND].supplies, { food: 16, scrap: 12 });
  assert(!roadOpen({ ...pack(told)!, opened: true, fitted: ['heater', 'rack', 'seat', 'sidecar', 'helmet'] }));
  // Wren still builds what you skipped, day and night, and nothing else
  for (const half of [2, 3]) assert.deepEqual([fit({ ...told, half }, 'helmet')?.fitted, fit({ ...told, half }, 'sidecar'), fit({ ...told, half }, 'heater')], [['rack', 'seat', 'sidecar', 'helmet'], null, null]);
  // A backup code keeps you there, with everything that's Bend's
  const busy: Trip = { ...told, place: 'town', kettle: true, gifted: true, pack: { day: { hand: 'bat', loops: ['light'] }, night: null }, won: { brewery: 1 } };
  for (const t of [guest, told, busy]) assert.deepEqual(readCode(makeCode(t)), t, 'whole');
  // The spot behind the car stays free, for what it will pull, and there's room for a workbench beside Wren
  let roomy = 0;
  let far = 0;
  for (let seed = 0; seed < 600; seed++) {
    const c = campOf({ seed, town: BEND });
    const { back } = c;
    const car = c.cells.indexOf('car');
    assert(back && back.y * c.w + back.x === car - 1 && !thingAt(c, back) && !same(back, c.start) && fair(keepBack(c)), `${seed}: right behind it, and it can be filled`);
    const kept = keepBack(c);
    const cat = seat(kept, c.start, 1 + (seed % 3))!;
    const dog = dogSeat(kept, c.start, cat)!;
    const wren = benchAt(kept, c.start, [cat, dog]);
    assert(![cat, dog, wren].some((s) => same(s, back)), `${seed}: and nobody sits there`);
    if (Math.min(steps(wren, { x: back.x + 1, y: back.y }), steps(wren, { x: back.x + 2, y: back.y })) > 4) far++;
    const taken = { ...kept, cells: kept.cells.map((t, i) => (!t && [cat, dog, wren].some((s) => i === s.y * c.w + s.x) ? 'stump' as const : t)) };
    if (DIRS.some((d) => {
      const i = (wren.y + STEP[d].y) * c.w + wren.x + STEP[d].x;
      return !taken.cells[i] && i !== c.start.y * c.w + c.start.x && fair({ ...taken, cells: taken.cells.map((t, k) => (k === i ? 'stump' : t)) });
    })) roomy++;
  }
  assert(roomy > 590 && far < 40, `room for a workbench beside her, ${roomy} times in 600, and ${far} times more than four steps from the car`);
  for (const town of TOWNS.keys()) assert.equal(!!makeCamp(5, town).back, !!TOWNS[town].trailer, 'camps before it are as they were');
  // What's said there fits in the strip
  const { camp, ride: way } = LOOKS[BEND];
  const said = [camp.bike(told), camp.car!.about(told), ...[2, 3, 4, 5, 6, 7, 8, 9].map((half) => camp.radio({ ...told, name: 'M'.repeat(12), half }))];
  for (const text of [...said, ...way!.map((l) => l.text('M'.repeat(12)))]) assert(text.length <= 125, `too long: ${text}`);

  // Its street: both raids, and a road nobody can open yet
  const { street, loungers, hello, road, mechanic, wreck, shop } = LOOKS[BEND];
  assert.deepEqual([street.raid1.raid, street.raid2.raid, TOWNS[BEND].raids], ['video', 'brewery', ['video', 'brewery']]);
  assert(road.rounds && road.opened && road.ready && road.clears?.scene === 'round', 'somebody has a plan for the roundabout');
  for (const line of [road.ready, road.packed, road.blocked]) assert(line.length <= 125, `fits in the strip: ${line}`);
  assert(!canRideBack(told), 'it has a raid, so the way back is closed');
  assert('nobody' in mechanic, 'Wren does the car, at camp');
  const about = [2, 3].flatMap((half) => loungers!({ ...told, name: 'M'.repeat(12), half }));
  for (const half of [2, 3]) assert.equal(loungers!({ ...told, half }).filter((l) => l.still).length, 4, 'the sculptures are there day and night');
  const names = loungers!({ ...told, half: 3 }).map((l) => l.person!.name);
  assert.equal(new Set(names).size, names.length, 'or they would take turns with each other');
  for (const text of [...about.flatMap((l) => l.person!.says), hello.day, hello.night, road.blocked, road.packed, ...mechanic.found, ...Object.values(wreck.finds).flat().map((l) => `Night falls. ${l} +1 scrap.`)]) assert(text.length <= 125, `too long: ${text}`);
  for (const line of [...shop.hello.day, ...shop.hello.night]) assert(line.length <= 100, `too long for the bubble: ${line}`);
}
// ---- Burns: the ride with the hitchhiker, the camp in the round barn, and Dad's first call ----
{
  const BURNS = TOWNS.findIndex((t) => t.name === 'Burns');
  assert(!TOWNS[BURNS].closed && TOWNS[BURNS - 1].name === 'Bend' && BURNS === LAST_OPEN, 'after Bend, and the game ends here for now');
  const from = { seed: 5, town: BURNS - 1 };
  const bend: Trip = { ...newTrip(0, 'A', 5), ...from, reached: BURNS - 1, at: campOf(from).start, stops: Array(BURNS - 1).fill(null), moose: WON_OVER, cumin: YOURS, wren: RIDDEN, grade: 'A', bike: REPAIRS.length, car: CAR_JOBS.length, crank: true, fitted: ['seat', 'sidecar'], packed: true, opened: true };
  assert(!canRide(bend, BURNS) && ride(bend, BURNS) === null, 'not with Bend unfinished');
  // A trip that waited in Bend while this was closed is whole, and rides on with Bend's postcard
  const heard = Object.fromEntries(ALL_CALLS.filter((id) => id !== goalsCall(BURNS) && id !== 'canoe').map((id) => [id, HEARD])) as Trip['calls'];
  const waited: Trip = { ...bend, half: 60, raids: 30, kettle: true, still: true, fueled: true, jars: 2, gifted: true, pack: { day: null, night: null }, gadgets: { ...bend.gadgets, toy: 1 }, calls: heard, stash: { food: 5, scrap: 4, parts: 2 } };
  assert.deepEqual(readCode(makeCode(waited)), waited);
  const { carkey: _, suv: _1, dead: _2, gate: _3, panel: _4, ...older } = waited;
  assert.deepEqual(readTrip(JSON.parse(JSON.stringify(older))), waited, 'also one from before the SUV');
  assert(!waitsForTown(waited, BURNS) && canRide(waited, BURNS) && !canRideBack(waited));
  for (const part of [{ packed: false }, { kettle: false }, { fueled: false }]) assert.equal(ride({ ...waited, ...part }, BURNS), null, 'whoever is still busy in Bend stays there');
  const t = ride(waited, BURNS)!;
  assert.deepEqual([t.town, t.reached, t.place, t.packed, t.opened, t.stops.length, t.stops[BURNS - 1]], [BURNS, BURNS, 'camp', false, false, BURNS, { half: 60, raids: 30 }]);
  assert.deepEqual([t.fueled, t.jars, t.gadgets.toy, t.stash], [true, 2, 1, { food: 5, scrap: 4 + 2 * SWAP_SCRAP, parts: 0 }], 'everything else comes along');
  assert(endOfTheRoad(t) && milestones(t).map((m) => m.id).join() === 'newcar,supplies');
  assert(signWaits(t) && nextCall(t) === goalsCall(BURNS), 'it starts with his call');
  assert(canFinish(t) && !roadOpen({ ...t, packed: true }) && !canRideBack(t));
  for (const x of [t, hear(t, goalsCall(BURNS))]) assert.deepEqual(readCode(makeCode(x)), x, 'and a code keeps you there');
  // The barn: the car under its sheet near the middle, on two tiles side by side, the way out clear, and the fire beside it
  for (let seed = 0; seed < 600; seed++) {
    const c = campOf({ seed, town: BURNS });
    const [l, r] = [c.cells.indexOf('coverL'), c.cells.indexOf('coverR')];
    const [x, y] = [l % c.w, Math.floor(l / c.w)];
    assert(l >= 0 && r === l + 1 && c.cells.filter((o) => o === 'coverL' || o === 'coverR').length === 2, `${seed}: one car, in one piece`);
    assert(Math.hypot(x - 3.5, y - 5) <= 1.6 && besideThing(c, 'coverL').length > 0, `${seed}: in the middle, and you can walk up to it`);
    assert([3, 4, 5].every((k) => { const o = c.cells[c.w + k]; return !o || o === 'fire' || isUsable(o); }), `${seed}: nothing in the doorway`);
    const fire = c.cells.indexOf('fire');
    assert(Math.hypot((fire % c.w) - 4, Math.floor(fire / c.w) - 1) < 1.6, `${seed}: the fire is by the door`);
    assert(fair(c) && fair(keepBack(c)) && c.back && c.cells.includes('car'), `${seed}: everything in reach`);
  }
  for (const town of TOWNS.keys()) assert.equal(makeCamp(5, town).cells.includes('coverL'), !!TOWNS[town].barn, 'only in a barn');
  // His words are Matt's, to the letter
  const { SIGN, MINUS } = await import('../src/talks/hitchhiker.ts');
  assert.equal(SIGN.join(' '), '6, 7... 6, 7... 6, 7 miles lift. No cap, these zombos chopped');
  assert(readFileSync('docs/DESIGN.md', 'utf8').includes(`“${SIGN.join(' ')}”`) && MINUS.endsWith('bussssss'));
  // The ride makes sense whatever you skipped, and what's said fits in the strip
  const { camp, ride: way, arrive } = LOOKS[BURNS];
  const M = 'M'.repeat(12);
  const lines = (fitted: Trip['fitted']) => way!.map((l) => l.text(M, { ...t, fitted }));
  assert(!lines(['seat', 'sidecar']).some((l) => l.includes('Plug in my helmet')) && lines(['heater', 'seat', 'sidecar', 'helmet']).some((l) => l.includes('Plug in my helmet')));
  assert(lines(['seat', 'sidecar']).some((l) => l.includes("don't freaking even HAVE a heater")));
  const lately = (l: Lately) => [l.moose, l.cumin, l.wren].flatMap((by) => Object.values(by ?? {}).flat() as string[]);
  const says = [...lines(['seat', 'sidecar']), ...lines(['heater', 'rack', 'seat', 'sidecar', 'helmet']), arrive, camp.bike(t), camp.car!.about(t), camp.covered!(t), camp.covered!({ ...t, carkey: true, suv: true }), ...[0, 1, 2, 3, 4, 5].map((half) => camp.radio({ ...t, name: M, half })), ...Object.values(camp.moose!).flat() as string[], ...Object.values(camp.cumin!).flat(), ...camp.wren!.day, ...camp.wren!.night, ...lately(camp.built!)];
  for (const text of [...says, ...lately(camp.dead!), ...lately(camp.powered!), ...lately(camp.going!)]) assert(text.length <= 125, `too long: ${text}`);
  for (const text of [camp.settle.enter, camp.settle.look!, camp.settle.seen!, camp.settle.camp]) assert(text.length <= 105, `too long: ${text}`);
  // That the new car won't start is a surprise
  for (const text of [...says, JSON.stringify(callFor(goalsCall(BURNS)))]) assert(!GIVEAWAY.test(text), `gives it away: ${text}`);
  // Its street: the gate waits for the car (below), and nothing opens the road
  const { street, loungers, hello, road, mechanic, wreck, shop } = LOOKS[BURNS];
  assert(TOWNS[BURNS].street && hasStreet(BURNS) && hasStreet(0));
  assert.deepEqual([TOWNS[BURNS].raids, street.raid1.raid, street.raid2.raid], [['dance', 'farm'], 'dance', 'farm'], 'the dance hall, and the farm behind the gate');
  assert(street.raid1.shut && street.raid2.shut, 'both say that they are shut: on a real trip the gate waits for the car');
  assert(road.opened && road.ready && road.clears, 'the shade moves, and that opens the road');
  assert('nobody' in mechanic, 'Wren does the car, at camp');
  const people = [2, 3].map((half) => loungers!({ ...t, name: M, half }).map((l) => l.person!));
  for (const now of people) assert.deepEqual(now.map((who) => who.name).slice(1), ['Town poet', 'Ice lady'], 'and the folks who are with them');
  const finds = Object.values(wreck.finds).flat();
  const outside = [...people.flat(2).flatMap((who) => who.says), hello.day, hello.night, street.raid1.shut!, street.raid2.shut!, road.blocked, road.packed, ...mechanic.found, wreck.about, ...finds, ...Object.values(street).map((b) => b.name)];
  for (const text of [...outside, ...finds.map((l) => `Night falls. ${l} +1 scrap.`)]) assert(text.length <= 125, `too long: ${text}`);
  for (const line of [...shop.hello.day, ...shop.hello.night]) assert(line.length <= 100, `too long for the bubble: ${line}`);
  // Nobody hints at the surprise, or at the farm. Only she may say what she used to sell, and never that somebody could use one
  for (const text of outside) assert(!/batter|solar|panel|power|farm|won't start/i.test(text), `gives it away: ${text}`);
  for (const text of [shop.hello, shop.pitch, shop.swapNeeded, shop.sold, shop.notNow, shop.about].map((words) => JSON.stringify(words))) assert(!/batter|power|charg|farm|won't start|\bcar\b/i.test(text), `gives it away: ${text}`);
  assert('nobody' in mechanic && mechanic.gives && Object.values(mechanic.gives).every((l) => l.length <= 125 && !GIVEAWAY.test(l)), 'the ball of string gives you your first piece');
  // It has nothing of its own yet, but the poles for anyone who skipped them in Bend, and never fish heads or crates
  assert.deepEqual(stockOf({ ...t, gear: ['bat', 'bag', 'coat', 'rod', 'lamp'] }), ['food', 'bottle', 'poles', 'foil', 'flash', 'swap']);
  assert(!stockOf({ ...t, gear: ['poles'] }).includes('poles'));
  assert.deepEqual(newGoods(t), ['foil', 'flash']);
  // His card comes once, also for a trip from before the cards
  assert(way!.some((l) => l.tip === 'hitchhiker') && wantsTip(t, 'hitchhiker'));
  const seen = { ...t, tips: sawTips(t, ['hitchhiker']) };
  assert(!wantsTip(seen, 'hitchhiker') && readCode(makeCode(seen))!.tips.includes('hitchhiker'));
  assert(wantsTip(readTrip((({ tips: _, ...old }) => old)(t))!, 'hitchhiker'));
}
// ---- The road out of Burns: the shade moves off it, and everybody asleep in it goes along ----
{
  const all = Array.from({ length: SLEEPERS }, (_, i) => i);
  for (const hour of HOURS) for (const i of all) assert(isShaded(hour, bed(i, hour)), `${i} is in the shade at ${hour}`);
  const blocking = HOURS.map((hour) => all.filter((i) => onRoad(bed(i, hour))).length);
  assert(blocking[0] >= 5 && blocking[3] === 0, `they block it at first, and nobody does in the end: ${blocking}`);
  for (let n = 1; n < HOURS.length; n++) assert(HOURS[n] > HOURS[n - 1] && blocking[n] <= blocking[n - 1], 'each time you do nothing, it helps');
  assert(onRoad(bed(SLEEPERS - 1, HOURS[2])) && !isShaded(1, bed(SLEEPERS - 1, HOURS[2])), 'the last one is left lying in the sun');
  for (let v = 0; v <= 1; v += 0.1) { const end = inShade(1, 1, v); assert(end.x < ROAD.mid - ROAD.half(end.d), 'the shade is off the road too'); }
  // At night: in a heap on the road, and then out in the first sun, where the billboard's shade isn't
  assert(all.filter((i) => onRoad(heap(i))).length >= 6);
  for (const i of all) {
    const to = sunny(i);
    assert(!onRoad(to) && !isShaded(DAWN, to) && to.x > 0.03, `${i} stands in the sun`);
    for (const j of all.slice(0, i)) assert(Math.hypot(to.x - sunny(j).x, to.d - sunny(j).d) > 0.08, 'with room for everybody');
  }
  // The words fit, and say as much by day as by night, since the scene can't tell where you are otherwise
  for (const { before, after, cheer, GOING, LAST } of [SHADE_DAY, SHADE_NIGHT]) {
    for (const text of [...before, ...after].map((l) => l.text).concat(GOING, LAST)) assert(text.length <= 125, `fits in the strip: ${text}`);
    for (const go of [cheer, ...before.flatMap((l) => l.go ?? [])]) assert(go.length <= 18, `fits on the button: ${go}`);
    assert.deepEqual([before.length, after.length, before.slice(-3).map((l) => !!l.go)], [SHADE_DAY.before.length, SHADE_DAY.after.length, [true, true, false]]);
    for (const who of ['Moose', 'Cumin', 'Wren']) assert([...before, ...after].some((l) => l.who === who), `${who} has something to say`);
  }
  const BURNS = TOWNS.findIndex((t) => t.name === 'Burns');
  const { road, hello } = LOOKS[BURNS];
  assert(road.opened && road.ready && road.clears?.scene === 'shade' && hello.open && hello.openNight);
  for (const line of [road.ready, road.packed, road.blocked, hello.open, hello.openNight]) assert(line.length <= 125, `fits in the strip: ${line}`);
  // It ends at the map, with the next town on it, where nobody can go yet
  const t: Trip = { ...newTrip(0, 'A', 5), town: BURNS, reached: BURNS, packed: true, opened: true };
  assert(placeAfter(BURNS)?.name === 'Boise' && waitsForTown(t, BURNS + 1) && !canRide(t, BURNS + 1) && canRide(t, BURNS + 1, true), 'except on a practice link');
}

// ---- The SUV: the key, building it, the click, and the gate ----
{
  const BURNS = TOWNS.findIndex((t) => t.name === 'Burns');
  const from = { seed: 5, town: BURNS };
  const t: Trip = { ...newTrip(0, 'A', 5), ...from, reached: BURNS, at: campOf(from).start, stops: Array(BURNS).fill(null), half: 20, moose: WON_OVER, cumin: YOURS, wren: RIDDEN, grade: 'A', bike: REPAIRS.length, car: CAR_JOBS.length, crank: true, fitted: ['heater', 'rack', 'seat', 'sidecar', 'helmet'], kettle: true, still: true, fueled: true, calls: Object.fromEntries(ALL_CALLS.map((c) => [c, HEARD])), stash: { food: 6, scrap: 2, parts: 0 }, place: 'town' };
  const ids = (x: Trip) => milestones(x).map((m) => [m.id, m.done]);
  // The key: in the coat check while you haven't got it, and only then
  const out = setOut(t, 'dance');
  const r = openRaid(out.raid!);
  const coats = r.tiles.indexOf('q');
  assert.deepEqual([out.raid!.carkey, r.finds[coats]], [true, ['carkey', 'parts', 'parts']]);
  assert(!setOut(t, 'farm').raid!.carkey, 'nowhere else');
  // Carried home it's yours, and it's enough to call the raid won. Lost on the way, it's still there
  const home = comeBack(out, { ...r, gotCarKey: true, bag: [], over: 'left' });
  assert.deepEqual([home.carkey, home.won.dance, home.stash.parts], [true, 1, 0]);
  const beaten = comeBack(out, { ...r, gotCarKey: true, bag: [], over: 'lost' });
  assert.deepEqual([beaten.carkey, beaten.won.dance, setOut(beaten, 'dance').raid!.carkey], [false, undefined, true]);
  const again = setOut({ ...home, place: 'town' }, 'dance');
  const bare = openRaid(again.raid!);
  assert.deepEqual([again.raid!.carkey, bare.finds[bare.tiles.indexOf('q')]], [undefined, []], 'then the coat check is bare');
  assert.equal(partsToGo({ ...t, carkey: true }), SUV_PARTS);

  // Building it: the key, 2 parts, and Wren
  assert(!keyHome(t) && keyHome(home) && !canBuildSuv(home) && buildSuv(home) === null);
  const ready = { ...home, place: 'camp' as const, stash: { ...home.stash, parts: 3 } };
  assert(!canBuildSuv({ ...ready, wren: 0 }) && !canBuildSuv({ ...ready, carkey: false }) && !canBuildSuv({ ...ready, town: BURNS - 1 }));
  const built = buildSuv(ready)!;
  assert.deepEqual([built.suv, built.stash.parts, built.fitted, built.still, built.fueled, built.dead], [true, 3 - SUV_PARTS, t.fitted, true, true, false], 'and everything moves over');
  assert(!keyHome(built) && buildSuv(built) === null && partsToGo(built) === 0, 'once');
  // The click
  assert(!canGetIn(ready) && canGetIn(built) && turnKey(ready) === null && !isQuiet(built));
  const dead = turnKey(built)!;
  assert(!canGetIn(dead) && turnKey(dead) === null && isQuiet(dead));
  // And the pitch, which opens the gate
  assert.deepEqual([t, home, ready, built, dead].map((x) => [siteOpen(x, 'farm'), siteOpen(x, 'dance'), pitchWaits(x)]), [[false, true, false], [false, true, false], [false, true, false], [false, true, false], [false, true, true]]);
  const told = hearPitch(dead)!;
  assert(siteOpen(told, 'farm') && !pitchWaits(told) && hearPitch(told) === null && hearPitch(built) === null);

  // The list: nothing about power until it's needed, and the road stays blocked until the car goes
  for (const x of [t, home, ready, built]) assert.deepEqual(ids(x), [['newcar', false], ['supplies', false]]);
  for (const x of [dead, told]) assert.deepEqual(ids(x), [['newcar', true], ['power', false], ['supplies', false]]);
  for (const x of [t, home, ready, built, dead, told]) assert(canFinish(x) && !allDone(x) && !roadOpen({ ...x, packed: true }) && !canRideBack(x));
  // The radio is silent from then on, whatever was still to be said
  for (const x of [dead, told]) assert.deepEqual([nextCall({ ...x, calls: {} }), onRadio({ ...x, calls: {} })], [null, null]);
  assert(nextCall({ ...built, calls: {} }), 'and not before');

  // ---- The panel: in the shed while you lack it, and only then
  {
    const going = setOut({ ...told, place: 'town' }, 'farm');
    const there = openRaid(going.raid!);
    const shed = (x: typeof there) => x.finds[x.tiles.indexOf('d')];
    assert.deepEqual([going.raid!.panel, shed(there), setOut(told, 'dance').raid!.panel], [true, ['panel', 'scrap'], undefined]);
    const lost = comeBack(going, { ...there, gotPanel: true, bag: [], over: 'lost' });
    assert.deepEqual([lost.panel, lost.won.farm, isQuiet(lost), setOut(lost, 'farm').raid!.panel], [false, undefined, true, true], 'lost on the way, it is back in the shed');
    const got = comeBack(going, { ...there, gotPanel: true, bag: [], over: 'left' });
    assert.deepEqual([got.panel, got.won.farm, got.stash.parts], [true, 1, told.stash.parts], 'nothing but the panel is still a win');
    const later = setOut(got, 'farm');
    assert.deepEqual([later.raid!.panel, shed(openRaid(later.raid!))], [undefined, ['scrap']]);
    assert(comeBack(later, { ...openRaid(later.raid!), over: 'left' }).panel, 'and it stays yours');
    // The radio is back, and Dad comes first
    assert(!isQuiet(got) && panelLeans(got) && !carGoes(got) && nextCall(got) !== 'canoe', 'he was heard already in this trip');
    const silent = { ...got, calls: { ...got.calls, canoe: undefined } };
    assert.deepEqual([nextCall(silent), holds(silent, 'canoe'), onRadio(silent), nextCall({ ...silent, panel: false })], ['canoe', true, 'call', null]);
    const listened = hear(silent, 'canoe');
    assert(nextCall(listened) === null && !holds(listened, 'canoe'));
    // The sidecar: for the panel, 5 parts and 10 scrap. Before the panel is home, nothing offers it, but its parts count as needed once the car has clicked
    const rich = { ...listened, place: 'camp' as const, stash: { food: 20, scrap: 30, parts: 9 } };
    assert(!fittingsOf(told).includes('solar') && fit({ ...rich, panel: false }, 'solar') === null);
    assert.deepEqual([built, dead, told, rich].map(partsToGo), [0, SOLAR_PARTS, SOLAR_PARTS, SOLAR_PARTS]);
    assert.deepEqual([{ parts: SOLAR_PARTS - 1, scrap: 99 }, { parts: 9, scrap: SOLAR_SCRAP - 1 }, { parts: SOLAR_PARTS, scrap: SOLAR_SCRAP }].map((s) => fittingState({ ...rich, stash: { food: 0, ...s } }, 'solar')), ['short', 'short', 'ready']);
    const runs = fit(rich, 'solar')!;
    assert.deepEqual([runs.stash, runs.panel, carGoes(runs), panelLeans(runs), partsToGo(runs), isQuiet(runs), fit(runs, 'solar')], [{ food: 20, scrap: 30 - SOLAR_SCRAP, parts: 9 - SOLAR_PARTS }, true, true, false, 0, false, null]);
    // The goal: half done with the panel, done once the car goes. And with the supplies, the road opens, but there's nowhere to go yet
    const power = (x: Trip) => { const m = milestones(x).find((o) => o.id === 'power')!; return [m.n, m.of, m.done]; };
    assert.deepEqual([told, got, runs].map(power), [[0, 2, false], [1, 2, false], [2, 2, true]]);
    const packed = pack(runs)!;
    assert(allDone(packed) && !allDone(pack(rich)!));
    assert(roadOpen(packed) && canFinish(packed) && !hasOpened(packed) && !roadOpen(runs) && !roadOpen(pack(rich)!) && !canRide(packed, BURNS + 1));
    // Batteries: one set, for sleeping through a day without any. It lasts one night raid, like a bought one
    const day = { ...got, half: 20, batteries: 0 };
    for (const x of [day, { ...day, fitted: runs.fitted }]) assert.deepEqual([chargesTonight(x), sleep(x)!.batteries], [true, 1]);
    assert.deepEqual([sleep({ ...day, half: 21 })!.batteries, sleep({ ...day, batteries: 2 })!.batteries, sleep({ ...day, panel: false })!.batteries], [0, 2, 0], 'not by night, not on top of others, and not without it');
    const evening = setOut({ ...sleep(day)!, pack: null, town: 0 }, 'gas');
    assert.deepEqual([evening.raid!.batteries, evening.batteries], [true, 0]);
    assert(morning({}, 3, true) === SOLAR_WORDS.CHARGED && !morning({}, 3));
    for (let half = 0; half < 12; half++) for (const cumin of ['silly', 'scrap'] as const) for (const wren of ['scrap', 'alarm', 'marbles'] as const) {
      const text = morning({ moose: 'parts', cumin, wren }, half, true);
      assert(text.length <= STRIP && text.endsWith(SOLAR_WORDS.CHARGED), text);
    }
    // Saved, and never without what comes before it
    const kept = readTrip(runs)!;
    assert.deepEqual(kept, runs);
    assert.deepEqual([kept.panel, carGoes(kept), readCode(makeCode(kept))], [true, true, kept]);
    for (const no of [{ gate: false }, { dead: false }, { carkey: false }, { panel: false }]) {
      const x = readTrip({ ...kept, ...no })!;
      assert.deepEqual([x.panel, carGoes(x), x.fitted], [false, false, t.fitted]);
    }
    assert(!carGoes(readTrip({ ...kept, fitted: ['seat', 'solar'] })!), 'nor without a sidecar to put it on');
    assert.equal(readTrip({ ...kept, raid: going.raid })!.raid!.panel, true, 'a raid that is halfway keeps its panel');
    assert.deepEqual([readTrip({ ...kept, panel: false, raid: { ...going.raid!, rules: RAID_RULES - 1 } })!.raid], [null], 'one from before this is called off');
    // What they say at camp goes along, and so does the car
    const { camp } = LOOKS[BURNS];
    assert.deepEqual([built, dead, got, runs].map((x) => campNow(x)), [camp.built, camp.dead, camp.powered, camp.going]);
    const about = [built, dead, got, runs].map((x) => camp.car!.about(x));
    assert(new Set(about.slice(1)).size === 3);
    for (const [who, talks] of [['moose', TALKS], ['cumin', dogTalk.TALKS], ['wren', wrenTalk.TALKS]] as const) {
      const old = talks.filter((k) => k.id !== 'solar').map((k) => k.id);
      const about = (x: Trip) => nextTalk({ ...x, friends: { ...x.friends, [who]: { ...x.friends[who], heard: old } } }, who, talks)!.id;
      assert(about(runs) === 'solar' && about(got) !== 'solar', `${who} has something to say about the sidecar, and not before it's there`);
    }
    // And the shopkeeper is glad once her first customer has a panel
    const { hello, glad } = LOOKS[BURNS].shop;
    for (const half of [20, 21]) assert.deepEqual([told, got, runs].map((x) => shopHello({ ...x, half })), [hello, glad!, glad!].map((l) => l[half % 2 ? 'night' : 'day']));
    assert.equal(shopHello({ ...runs, town: 0 }), LOOKS[0].shop.hello.day, 'nobody else has any idea');
    for (const line of [...glad!.day, ...glad!.night]) assert(line.length <= 100, `too long for the bubble: ${line}`);
  }

  // Saved as it is, and a save from before it has none of it. No step without the one before it
  const base = readTrip(t)!;
  const reread = (x: Trip) => readTrip(JSON.parse(JSON.stringify(x)))!;
  const all4 = { ...base, carkey: true, suv: true, dead: true, gate: true };
  for (const x of [{ ...base, carkey: true }, { ...base, carkey: true, suv: true }, { ...all4, gate: false }, all4]) assert.deepEqual([reread(x), readCode(makeCode(x))], [x, x]);
  const { carkey: _, suv: _1, dead: _2, gate: _3, ...older } = base;
  assert.deepEqual([readTrip(JSON.parse(JSON.stringify(older))), base.carkey], [base, false]);
  assert.equal(reread({ ...base, raid: { ...out.raid! } }).raid!.carkey, true, 'a raid that is halfway keeps its key');
  for (const [lost, left] of [['carkey', [false, false, false, false]], ['suv', [true, false, false, false]], ['dead', [true, true, false, false]]] as const) {
    const x = reread({ ...all4, [lost]: false });
    assert.deepEqual([x.carkey, x.suv, x.dead, x.gate], left);
  }
  const whole = { ...told, pack: { day: null, night: null }, gifted: true, jars: 2, gadgets: { ...told.gadgets, toy: 1 } };
  assert.deepEqual(readCode(makeCode(whole)), whole, 'with everything from Bend');

  // The words: they fit, and nothing before the click gives it away
  const all = (words: unknown): string[] => typeof words === 'string' ? [words] : typeof words === 'function' ? [0, 1].map((n) => (words as (n: number) => string)(n)) : Array.isArray(words) ? words.flatMap(all) : words && typeof words === 'object' ? Object.entries(words).flatMap(([k, w]) => (k === 'who' ? [] : all(w))) : [];
  const before = [...all(SUV_WORDS), ...all(CANOE)];
  assert(before.length > 25);
  for (const text of before) assert(!GIVEAWAY.test(text), `gives it away: ${text}`);
  for (const w of [...all(SUV_WORDS.WAITS), ...all(SUV_WORDS.need), SUV_WORDS.OFF, SUV_WORDS.MOVES, SUV_WORDS.TUCKED, SUV_WORDS.SHELL, SUV_WORDS.WAITING, SUV_WORDS.CLIMB, AFTER_CLICK.CAR, ...AFTER_CLICK.RADIO]) assert(w.length <= 125, `too long: ${w}`);
  for (const w of [...all(SUV_WORDS.BYE.lines), ...all(AFTER_CLICK.lines), ...all(PITCH.lines)]) assert(w.length <= 105, `too long to stand beside a picture: ${w}`);
  const { lines: runs, TIP: _tip, CHARGES: _charges, ...strips } = SOLAR_WORDS;
  for (const w of [...Object.values(strips), AFTER_CLICK.CAR_HOPES, AFTER_CLICK.CAR_GOES]) assert(w.length <= 125, `too long: ${w}`);
  for (const w of all(runs)) assert(w.length <= 105, `too long to stand beside a picture: ${w}`);
  const first = CANOE_END.lines[0];
  assert(typeof first !== 'string' && 'line' in first && first.line === "“...and that's why I don't own a canoe.”", 'it starts with the end');
  for (const w of all(CANOE)) assert(w.replace('{name}', 'M'.repeat(12)).length <= 125, `too long: ${w}`);
}
// ---- Wren's workbench ----
{
  const there: Trip = { ...newTrip(0, 'A', 5), town: 4, reached: 4, wren: RIDDEN, grade: 'A', stash: { food: 5, scrap: 12, parts: 6 }, bottles: 3, gear: ['rod'] };
  const of = (a: (typeof STUFF)[number], b: (typeof STUFF)[number]) => recipeFor(there, a, b)!;
  assert(hasBench(there) && !hasBench({ ...there, wren: 0 }) && !hasBench({ ...there, town: 3 }), 'from Bend on, once she has moved in');

  // What makes what, in either order
  const pairs = STUFF.flatMap((a, i) => STUFF.slice(i + 1).map((b) => [a, b] as const));
  for (const [a, b] of pairs) {
    assert.equal(recipeFor(there, a, b), recipeFor(there, b, a));
    assert.equal(pairOf(a, b), pairOf(b, a));
    assert.equal(!!NOT_YET[pairOf(a, b)], !recipeFor(there, a, b), `she has a word for ${pairOf(a, b)}, and only one`);
    assert.equal(recipeFor(there, a, a), null);
  }
  assert.equal(Object.keys(NOT_YET).length + RECIPES.filter((r) => !r.after && !r.from).length, pairs.length);
  const words = [...BENCH.FIRST, ...BENCH.HELLO, BENCH.AND, BENCH.FULL, BENCH.FOAM, ...Object.values(GADGET_WORDS).flatMap((w) => [w.line, w.said]), ...Object.values(BETTER_WORDS).flatMap((w) => [w.line, w.done]), ...Object.values(NOT_YET)];
  for (const w of words) assert(w.length <= 106, `too long to stand beside her: ${w}`);
  for (const w of [BENCH.WAITS, BENCH_RAID.POUCH, ...Object.values(BENCH_RAID).flatMap((w) => (typeof w === 'string' ? [w] : Object.values(w).flatMap((o) => (typeof o === 'string' ? [o] : Object.values(o)))))]) assert(w.length <= 125, `too long: ${w}`);

  // One of each, two at most, and nothing for what you can't afford
  const clock = make(there, of('scrap', 'parts'))!;
  assert.deepEqual([clock.gadgets, clock.stash, clock.bottles], [{ ...noGadgets(), alarm: 1 }, { food: 5, scrap: 11, parts: 5 }, 3]);
  const jar = make(there, of('bottle', 'scrap'))!;
  assert.deepEqual([jar.gadgets.marbles, jar.stash.scrap, jar.bottles], [1, 11, 2]);
  const soup = make(there, of('food', 'bottle'))!;
  assert.deepEqual([soup.gadgets.soup, soup.stash.food, soup.bottles], [1, 4, 2]);
  const two = make(clock, of('scrap', 'parts'))!;
  assert.deepEqual([two.gadgets.alarm, recipeState(two, of('scrap', 'parts')), make(two, of('scrap', 'parts'))], [MAX_GADGETS, 'full', null]);
  assert.equal(make({ ...there, bottles: 0 }, of('food', 'bottle')), null);
  assert.deepEqual(shortOf({ ...there, bottles: 0 }, of('food', 'bottle')), { id: 'bottle', n: 1 });
  assert.equal(make({ ...there, town: 3 }, of('scrap', 'parts')), null, 'not without a bench');

  // Upgrades take the old one's place, and last
  const quiet = make(there, of('bat', 'scrap'))!;
  assert.deepEqual([quiet.better, quiet.stash.scrap, recipeState(quiet, of('bat', 'scrap')), make(quiet, of('bat', 'scrap'))], [['bat'], 6, 'done', null], 'a bat everybody has, bought or not');
  const both = make(quiet, of('parts', 'rod'))!;
  assert.deepEqual([both.better, both.stash.parts, both.gear], [['bat', 'rod'], 4, ['rod']]);
  assert.equal(shortOf({ ...there, stash: { ...there.stash, scrap: 4 } }, of('bat', 'scrap'))!.n, 2);
  assert(!onBench({ ...there, gear: [] }).includes('rod') && make({ ...there, gear: [] }, of('rod', 'parts')) === null, 'no rod, no gears in it');
  assert.deepEqual([kitOf(there).rod, kitOf(both).rod, kitOf(there).quiet, kitOf(both).quiet], [CASTS, CASTS + EXTRA_CASTS, undefined, 1]);

  // Her present, once
  assert(giftWaits(there) && !giftWaits({ ...there, town: 3 }));
  const given = takeGift({ ...there, stash: { food: 0, scrap: 0, parts: 0 } });
  assert.deepEqual([given.stash, given.gifted, giftWaits(given), takeGift(given)], [{ food: 0, scrap: 1, parts: 1 }, true, false, given]);
  assert(make(given, of('scrap', 'parts')), 'just enough for the first alarm clock');

  // Saved, and in the code. Older saves have none of it, and nonsense is left out
  const full: Trip = { ...both, gadgets: { ...noGadgets(), alarm: 2, marbles: 1, soup: 2 }, gifted: true, learned: [...LESSONS] };
  const inPortland = { ...full, town: 3, reached: 3, at: newTrip(0, 'A', 5).at };
  const back = readCode(makeCode(inPortland))!;
  assert.deepEqual([back.better, back.gadgets, back.gifted], [['bat', 'rod'], full.gadgets, true]);
  const { better: _b, gadgets: _g, gifted: _t, ...older } = inPortland;
  assert.deepEqual([readTrip(older)!.better, readTrip(older)!.gadgets, readTrip(older)!.gifted], [[], noGadgets(), false]);
  const odd = readTrip({ ...inPortland, better: ['rod', 'hat', 'bat'], gear: [], gadgets: { alarm: 9, marbles: -1, soup: 'x' } })!;
  assert.deepEqual([odd.better, odd.gadgets], [['bat'], noGadgets()]);

  // On a raid they're in the kit, and what you didn't use comes home, won or lost
  const out = setOut({ ...full, place: 'town' }, 'video');
  assert.deepEqual(GADGETS.map((g) => out.raid!.kit![g]), [2, 1, 2, ...Array(GADGETS.length - 3).fill(undefined)]);
  const saved = readTrip({ ...out, town: 3, reached: 3, at: inPortland.at, raid: { ...out.raid!, site: 'workshop', acts: ['ga', 'N', 'gm'] } })!;
  assert.deepEqual([saved.raid!.kit, saved.raid!.acts], [out.raid!.kit, ['ga', 'N', 'gm']], 'and in a raid that was saved halfway');
  for (const over of ['left', 'lost'] as const) {
    const r = openRaid({ ...out.raid!, acts: ['ga'] });
    r.over = over;
    assert.deepEqual(comeBack(out, r).gadgets, { ...noGadgets(), alarm: 1, marbles: 1, soup: 2 });
  }

  // The clock: down now, and it rings from the third turn after. It draws even those after you, and goes on for a while
  const kit = { bottles: 0, hits: 0, room: 0, hearts: 0, alarm: 2, marbles: 2, soup: 2 };
  const with3 = (more: Partial<Raid> = {}): Raid => ({ ...empty(), kit, gadgets: { ...noGadgets(), alarm: 2, marbles: 2, soup: 2 }, ...more });
  const kinds = (r: Raid, a: Act) => act(r, a).filter((e) => e.t !== 'noise').map((e) => e.t);
  {
    const r = with3();
    const at = { ...r.at };
    const seen = [act(r, 'ga'), ...Array.from({ length: TICKS + RINGS }, (_, i) => act(r, i < 3 ? 'N' : '.'))].map((ev) => ev.some((e) => e.t === 'noise' && e.from === 'alarm'));
    assert.deepEqual([seen.indexOf(true), seen.filter(Boolean).length, seen.lastIndexOf(true)], [TICKS, RINGS, TICKS + RINGS - 1]);
    assert.deepEqual([r.clocks.length, r.gadgets.alarm], [0, 1]);
    assert(at.y > r.at.y);
  }
  {
    const r = with3({ at: { x: 1, y: 6 }, zombies: [zombie(7, 6, { mood: 'chase', goal: { x: 1, y: 6 }, timer: 3 })], clocks: [{ at: { x: 7, y: 3 }, left: 0, rings: RINGS }] });
    act(r, 'S');
    assert.deepEqual([r.zombies[0].mood, r.zombies[0].lured, r.zombies[0].goal], ['curious', true, { x: 7, y: 3 }], 'even one that was after you');
  }
  assert.deepEqual([kinds(with3({ clocks: [{ at: { x: 4, y: 7 }, left: 0, rings: 1 }] }), 'N').includes('stopped'), clockAt(with3(), { x: 4, y: 7 })], [true, undefined]);

  // Marbles: whoever steps there falls flat, and forgets what it was up to. Once
  {
    const r = with3({ at: { x: 4, y: 7 }, marbles: [idx({ x: 4, y: 5 })], zombies: [zombie(4, 4, { mood: 'chase', goal: { x: 4, y: 7 }, timer: 3, face: 'S' })] });
    let ev = act(r, 'S');
    for (let i = 0; i < 3 && !ev.some((e) => e.t === 'slipped'); i++) ev = act(r, 'S');
    assert(ev.some((e) => e.t === 'slipped'));
    assert.deepEqual([r.zombies[0].flat, r.zombies[0].mood, r.zombies[0].stun, r.marbles], [true, 'search', FLAT, []]);
  }
  for (const [name, z] of Object.entries({ strolling: zombie(4, 4, { face: 'S', pace: true }), asleep: zombie(4, 4, { mood: 'asleep' }) })) {
    const r = with3({ at: { x: 0, y: 10 }, night: true, marbles: [idx({ x: 4, y: 5 })], zombies: [z] });
    let fell = false;
    for (let i = 0; i < 4; i++) fell ||= act(r, '.').some((e) => e.t === 'slipped');
    assert.equal(fell, name === 'strolling', name);
  }
  assert.deepEqual(bringing({ bottles: 0, gadgets: noGadgets(), better: [] }), []);
  assert.deepEqual(bringing({ bottles: 1, gadgets: noGadgets(), better: [] }), ["You're bringing 1 extra bottle."]);
  assert.deepEqual(bringing({ bottles: 2, gadgets: { ...noGadgets(), alarm: 1, soup: 2 }, better: ['rod'] }), ["You're bringing 2 extra bottles, 1 clock and 2 soups.", 'Your rod has 4 casts.']);
  {
    // Also on the way to a seat in front of a TV
    let fell = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const r = newRaid({ seed, night: false, hungry: false, tier: 2, site: 'video', kit });
      r.at = { x: 0, y: 11 };
      press(r, r.tvs[0], []);
      r.marbles = r.tiles.flatMap((_, i) => (open(r.tiles[i]) ? [i] : []));
      for (let i = 0; i < 6; i++) fell += act(r, '.').filter((e) => e.t === 'slipped').length;
    }
    assert(fell > 20);
  }
  {
    // You can walk over them, and they stay
    const r = with3();
    act(r, 'gm');
    const put = [...r.marbles];
    act(r, 'N');
    act(r, 'S');
    assert.deepEqual([r.marbles, r.hp], [put, r.hearts]);
    assert.deepEqual([cantUse(r, 'marbles'), cantUse(r, 'alarm'), act(r, 'gm').length, r.gadgets.marbles], ['here', 'here', 0, 1], 'one thing to a tile, and it costs nothing to try');
  }

  // Soup, only when it helps
  {
    const r = with3();
    const turn = r.turn;
    assert.deepEqual([cantUse(r, 'soup'), act(r, 'gs').length, r.turn - turn, r.gadgets.soup], ['well', 0, 0, 2]);
    r.hp = 1;
    assert.deepEqual([kinds(r, 'gs').includes('slurped'), r.hp, r.gadgets.soup, r.turn - turn], [true, 2, 1, 1]);
  }
  assert.equal(cantUse({ ...with3(), gadgets: noGadgets() }, 'alarm'), 'none');
  for (const a of ['ga', 'gm', 'gs']) assert(isAct(a));
  assert(!isAct('gx') && !isAct('g') && isAct('gift'));

  // The quiet bat
  const hit = (quiet: boolean, bat = 5) => act({ ...empty(), bat, kit: { ...kit, ...(quiet ? { quiet: 1 } : {}) }, zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 6 } })] }, 'N').some((e) => e.t === 'noise' && e.from === 'fight');
  assert.deepEqual([hit(false), hit(true), hit(true, 1), hit(true, 0)], [true, false, false, true], 'silent up to the hit that breaks it. A shove never is');

  // Whole raids replay the same with all of it
  for (const site of ['gas', 'museum', 'workshop', 'video'] as const)
    for (let seed = 1; seed <= 4; seed++) {
      const setup: Setup = { seed, night: seed % 2 === 0, hungry: false, tier: 2, site, kit: { ...kit, quiet: 1, rod: CASTS + EXTRA_CASTS } };
      const live = newRaid(setup);
      const acts: Act[] = [];
      for (let i = 0; i < 60 && !live.over; i++) {
        const a = (['ga', 'N', 'N', 'gm', 'W', 'N', 'E', 'gs', '.', 'N', 'S'] as const)[(i * 7 + seed) % 11];
        act(live, a);
        acts.push(a);
      }
      assert.deepEqual(replay(setup, acts), live);
    }

  // Where it stands: next to her where it can, never behind the car, and nothing is cut off
  let beside = 0;
  for (let seed = 0; seed < 150; seed++) {
    const c = makeCamp(seed, 4);
    const kept = keepBack(c);
    const her = benchAt(kept, c.start, []);
    const s = workbenchAt(kept, c.start, her, [])!;
    assert(s && !thingAt(c, s) && !(s.x === c.back!.x && s.y === c.back!.y) && !(s.x === her.x && s.y === her.y) && !(s.x === c.start.x && s.y === c.start.y), `camp ${seed}`);
    beside += Number(steps(s, her) === 1);
  }
  assert(beside >= 145, `beside her in ${beside} of 150`);
}

// ---- The bottle rocket, the toy car and the bear bell ----
{
  const kit = { bottles: 0, hits: 0, room: 0, hearts: 0, rocket: 2, toy: 2, bell: 2 };
  const site = (more: Partial<Raid> = {}): Raid => ({ ...empty(), toys: [], kit, gadgets: { ...noGadgets(), rocket: 2, toy: 2, bell: 2 }, ...more });
  const walls = (...at: [number, number][]) => { const tiles = [...empty().tiles]; for (const [x, y] of at) tiles[idx({ x, y })] = '#'; return tiles; };
  const heard = (ev: Event[], from: string) => ev.flatMap((e) => (e.t === 'noise' && e.from === from ? [e.heard] : []));

  // At the bench, once there's fuel. The bell isn't hers
  const brewed: Trip = { ...newTrip(0, 'A', 5), town: 4, reached: 4, wren: RIDDEN, kettle: true, still: true, fueled: true, jars: 2, bottles: 1, stash: { food: 0, scrap: 5, parts: 1 } };
  const rocket = make(brewed, recipeFor(brewed, 'fuel', 'bottle')!)!;
  assert.deepEqual([rocket.gadgets.rocket, rocket.jars, rocket.bottles], [1, 1, 0]);
  const toy = make(rocket, recipeFor(rocket, 'parts', 'fuel')!)!;
  assert.deepEqual([toy.gadgets.toy, toy.jars, toy.stash.parts], [1, 0, 0]);
  assert(!onBench({ ...brewed, fueled: false }).includes('fuel') && make({ ...brewed, jars: 0 }, recipeFor(brewed, 'fuel', 'bottle')!) === null, 'nothing without fuel');
  assert(!RECIPES.some((o) => 'gadget' in o && (o.gadget as string) === 'bell'));
  const one = buy(brewed, 'bell')!;
  const two = buy(one, 'bell')!;
  assert.deepEqual([one.gadgets.bell, one.stash.scrap, two.gadgets.bell, wareState(two, 'bell'), buy(two, 'bell')], [1, 3, 2, 'full', null]);
  assert(!stockOf({ ...brewed, town: 3 }).includes('bell') && !stockOf({ ...brewed, town: 5 }).includes('bell'), 'only in Bend');
  assert(knows(one, 'bell') && !knows(brewed, 'bell'));
  assert.deepEqual(GADGETS.filter(isAimed), ['rocket', 'toy', 'bell', 'yoyo', 'flash']);
  for (const a of ['b75', 'vN', 'jW']) assert(isAct(a));
  for (const a of ['b', 'bN', 'v3', 'jX', 'gz']) assert(!isAct(a), a);

  // Saved with the trip and with a raid. Saves from before have none
  const packed: Trip = { ...two, gadgets: { ...two.gadgets, rocket: 1, toy: 2 }, town: 3, reached: 3, place: 'town' };
  const out = setOut(packed, 'workshop');
  const back = readTrip(JSON.parse(JSON.stringify({ ...out, raid: { ...out.raid!, acts: ['N', 'vW', 'b75', 'jN'] } })))!;
  assert.deepEqual([back.gadgets, back.raid!.kit, back.raid!.acts], [packed.gadgets, out.raid!.kit, ['N', 'vW', 'b75', 'jN']]);
  const old = readTrip(JSON.parse(JSON.stringify({ ...out, gadgets: { alarm: 1, marbles: 2, soup: 0, foam: 1 }, raid: { ...out.raid!, kit: { bottles: 0, hits: 0, room: 0, hearts: 0, alarm: 1 }, acts: ['ga', 'N'] } })))!;
  assert.deepEqual([old.gadgets, old.raid!.acts, openRaid(old.raid!).toys], [{ ...noGadgets(), alarm: 1, marbles: 2, foam: 1 }, ['ga', 'N'], []], 'a raid under way goes on');

  // The rocket: over a wall, 12 steps, also those after you, and it never goes on your own tile or into a wall
  {
    const wall = walls(...Array.from({ length: 8 }, (_, x) => [x, 5] as [number, number]));
    const r = site({ tiles: wall, at: { x: 2, y: 8 }, zombies: [zombie(6, 8, { mood: 'chase', goal: { x: 2, y: 8 }, timer: 3 }), zombie(1, 2, { id: 2 })] });
    const to = { x: 4, y: 1 };
    assert(canLaunch(r, to) && !canLaunch(r, r.at) && !canLaunch(r, { x: 3, y: 5 }) && !canLaunch(r, { x: -1, y: 3 }));
    assert.deepEqual(wouldCome(r, to, HEAR_BANG).map((z) => z.id), [1, 2]);
    const ev = act(r, `b${idx(to)}`);
    assert.deepEqual([heard(ev, 'bang'), r.zombies.map((z) => [z.mood, z.lured]), r.gadgets.rocket], [[[1, 2]], [['curious', true], ['curious', true]], 1], 'who was shown is who comes');
    assert(act(r, `b${idx({ x: 3, y: 5 })}`).length === 0 && r.gadgets.rocket === 1, "into a wall: no turn, and it's kept");
    assert.deepEqual([cantUse(site({ tiles: Array(108).fill('c') }), 'rocket'), cantUse({ ...site(), gadgets: noGadgets() }, 'rocket')], ['here', 'none']);
  }
  {
    const r = site({ at: { x: 4, y: 8 }, zombies: [zombie(4, 7, { mood: 'chase', goal: { x: 4, y: 8 }, timer: 3, stun: 2 })] });
    assert.deepEqual([wouldCome(r, { x: 0, y: 0 }, HEAR_BANG), heard(act(r, 'b0'), 'bang')], [[], [[]]], 'not one that is right on you');
  }

  // The toy car: a tile a turn to the end of the line, then it buzzes. Whoever is near trails behind
  {
    const r = site({ at: { x: 0, y: 6 }, tiles: walls([7, 6]), zombies: [zombie(3, 3), zombie(8, 0, { id: 2 })] });
    assert.deepEqual([toyWay(r, 'E').length, canDrive(r, 'E'), canDrive(r, 'W')], [6, true, false]);
    assert.deepEqual(act(r, 'vW').length, 0);
    const near = wouldFollow(r, 'E').map((z) => z.id);
    assert(near.includes(1) && HEAR_TOY === 6);
    const at: number[] = [];
    const seen: string[] = [];
    let ev = act(r, 'vE');
    for (let i = 0; i < 12; i++) {
      seen.push(...ev.map((e) => e.t).filter((t) => t === 'letgo' || t === 'bumped' || t === 'spent'));
      if (r.toys.length) at.push(r.toys[0].at.x);
      ev = act(r, '.');
    }
    assert.deepEqual([at, seen], [[1, 2, 3, 4, 5, 6, ...Array(BUZZ - 1).fill(6)], ['letgo', 'bumped', 'spent']]);
    assert(steps(r.zombies[0].at, { x: 6, y: 6 }) <= 1, 'it has come all the way along');
    assert.deepEqual([r.gadgets.toy, r.toys], [1, []]);
  }

  // The bell: only on one who has no idea. It walks about, and the others come with it
  {
    const r = site({ at: { x: 4, y: 6 }, zombies: [zombie(4, 5), zombie(8, 5, { id: 2 }), zombie(0, 11, { id: 3 })] });
    assert.deepEqual([clipOn(r, 'N')?.id, clipOn(r, 'S'), cantUse(r, 'bell')], [1, null, null]);
    const follow = wouldCome(r, { x: 4, y: 5 }, HEAR_JINGLE, r.zombies[0]).map((z) => z.id);
    assert.deepEqual(follow, [2]);
    assert(!heard(act(r, 'jN'), 'jingle').length && r.zombies[0].bell === JINGLES);
    let rang = 0;
    for (let i = 0; i < JINGLES + 3; i++) {
      for (const ids of heard(act(r, '.'), 'jingle')) rang++, assert(!ids.includes(1), 'he never follows himself');
      if (i === 5) assert(r.zombies[1].lured && steps(r.zombies[1].at, r.zombies[0].at) <= 2);
    }
    assert.deepEqual([rang, r.zombies[0].bell, r.gadgets.bell], [JINGLES, undefined, 1]);
    assert(!same(r.zombies[0].at, { x: 4, y: 5 }), 'one that only ever stood there walks off to look for it');
  }
  for (const [name, z] of Object.entries({ 'after you': { mood: 'chase' as const, goal: { x: 4, y: 6 }, timer: 3, stun: 3 }, asleep: { mood: 'asleep' as const }, 'belled already': { bell: 4 } })) {
    const r = site({ at: { x: 4, y: 6 }, zombies: [zombie(4, 5, z)] });
    assert.deepEqual([cantUse(r, 'bell'), act(r, 'jN').length, r.gadgets.bell], ['nobody', 0, 2], name);
  }

  const used = noGadgets();
  // All three, at random, at every site: what's shown is what comes, and a raid replays the same
  for (const name of Object.keys(SITES) as Site[])
    for (let seed = 1; seed <= 4; seed++) {
      const setup: Setup = { seed, night: seed % 2 === 0, hungry: false, tier: 2, site: name, kit };
      const live = newRaid(setup);
      const acts: Act[] = [];
      const d = dice(seed, 'lures');
      for (let i = 0; i < 60 && !live.over; i++) {
        const clips = DIRS.filter((w) => clipOn(live, w));
        const cars = DIRS.filter((w) => canDrive(live, w));
        const spots = live.tiles.flatMap((_, k) => (canLaunch(live, spot(k)) ? [k] : []));
        const a: Act = clips.length && live.gadgets.bell ? `j${clips[0]}` : i % 9 === 4 && cars.length ? `v${d.pick(cars)}` : i % 13 === 6 && spots.length ? `b${d.pick(spots)}` : d.pick([...DIRS, '.'] as Act[]);
        const would = a[0] === 'b' ? wouldCome(live, spot(Number(a.slice(1))), HEAR_BANG).map((z) => z.id) : null;
        const ev = act(live, a);
        if (would) assert.deepEqual(heard(ev, 'bang')[0] ?? [], would);
        acts.push(a);
      }
      assert.deepEqual(replay(setup, acts), live);
      for (const g of ['rocket', 'toy', 'bell'] as const) used[g] += 2 - live.gadgets[g];
    }
  assert(used.rocket > 40 && used.toy > 40 && used.bell > 3, `they really get used: ${JSON.stringify(used)}`);

  const said = [BENCH_RAID.POUCH_ALL, ...Object.values(BENCH_RAID.POINT).flatMap((w) => Object.values(w)), ...Object.values(BENCH_RAID.MISSED), ...Object.values(BENCH_RAID.BANG)];
  for (const w of said) assert(w.length <= 105, `too long: ${w}`);
  const kinds3 = Object.values(BENCH_RAID.POUCHED).sort((a, b) => b.length - a.length).slice(0, 3).join(' ');
  assert(kinds3.length <= 125, `three in the pouch: ${kinds3}`);
}

// ---- String, from Burns on ----
{
  const BURNS = STRING_TOWN;
  const there: Trip = { ...newTrip(0, 'A', 5), town: BURNS, reached: BURNS, stops: Array(BURNS).fill(null), wren: RIDDEN, grade: 'A', gifted: true, place: 'town', stash: { food: 9, scrap: 12, parts: 6 }, bottles: 3, gear: ['bag'], fueled: true, jars: 2, still: true, kettle: true };
  assert.equal(TOWNS[BURNS].name, 'Burns');

  // The first piece, once, from its porch. Nothing of it is on the bench before that, and there's none to find
  assert(stringWaits(there) && !stringWaits({ ...there, town: 4 }));
  assert(!onBench(there).includes('string') && !onBench(there).includes('bag') && stringHere(there) === 0 && setOut(there, 'dance').raid!.string === undefined);
  const mine = takeString(there);
  assert.deepEqual([mine.string, mine.strung, stringWaits(mine), takeString(mine)], [1, true, false, mine]);
  assert(onBench(mine).includes('string') && onBench(mine).includes('bag') && !onBench({ ...mine, gear: [] }).includes('bag') && stringNews(mine));

  // Older saves have none of it, and lose nothing. Also one in Burns already: it waits on the porch
  {
    const rich: Trip = { ...mine, string: 5, better: ['bag'], gadgets: { ...noGadgets(), cans: 2, yoyo: 1, fire: 1, soup: 1 } };
    assert.deepEqual(readCode(makeCode(rich)), rich, 'all of it is in the save and the code');
    const { strung: _s, string: _n, ...before } = there;
    const gadgets = { alarm: 1, marbles: 0, soup: 2, foam: 0, rocket: 1, toy: 0, bell: 0 };
    for (const back of [readTrip(JSON.parse(JSON.stringify({ ...before, gadgets }))), readCode(makeCode({ ...before, gadgets } as unknown as Trip))]) {
      assert.deepEqual(back, { ...there, gadgets: { ...noGadgets(), ...gadgets } }, 'a trip in Burns from before string loads whole');
      assert(stringWaits(back!));
    }
    for (const odd of [{ string: -1 }, { string: 'x' }, { string: 2.5 }]) assert.equal(readTrip({ ...mine, ...odd })!.string, 0);
    assert.deepEqual([readTrip({ ...there, string: 4 })!.string, readTrip({ ...mine, better: ['bag'], gear: [] })!.better], [0, []]);
    // And a raid from before string goes on just as it was
    const { kit, string: _r, ...log } = setOut(there, 'dance').raid!;
    const raid = { ...log, kit, acts: ['N', 'N', '.'] };
    const again = readTrip(JSON.parse(JSON.stringify({ ...before, raid })))!;
    assert.deepEqual([again.raid!.acts, openRaid(again.raid!).gotString, Object.values(openRaid(again.raid!).finds).flat().includes('string')], [raid.acts, 0, false]);
  }

  // Raids under way in Burns in the version before string (f72f18b), halfway, with everything you could bring then: recorded with its code, and they have to go on from exactly there.
  // Once RAID_RULES goes up, such raids are called off instead, and this can go, with its file
  const underWay = JSON.parse(readFileSync(new URL('./raids-under-way.json', import.meta.url), 'utf8')) as { raid: RaidLog; now: Record<string, unknown> }[];
  assert(underWay.length === 16 && underWay.every(({ raid }) => raid.rules === RAID_RULES && raid.string === undefined));
  for (const { raid, now } of underWay) {
    const { strung: _s, string: _n, ...before } = there;
    const r = openRaid(readTrip(JSON.parse(JSON.stringify({ ...before, raid })))!.raid!);
    const { turn, hp, at, bag, bottles, bat, over, finds } = r;
    assert.deepEqual(JSON.parse(JSON.stringify({ turn, hp, at, bag, bottles, bat, over, finds, zombies: r.zombies.map((z) => [z.id, z.at.x, z.at.y, z.face, z.mood, z.hp]) })), now, `a raid from before string goes on: ${raid.site} ${raid.seed}`);
  }

  // One on a raid by day and two by night, in Burns and after. It changes nothing else, and needs no room
  for (const [half, n] of [[2, 1], [3, 2]]) for (const site of ['farm', 'dance'] as const)
    for (let raids = 0; raids < 40; raids++) {
      const out = setOut({ ...mine, half, raids }, site);
      assert.equal(out.raid!.string, n);
      assert.equal(readTrip(JSON.parse(JSON.stringify(out)))!.raid!.string, n);
      const r = openRaid(out.raid!);
      const shelves = Object.entries(r.finds).filter(([, f]) => f.includes('string')).map(([i]) => Number(i));
      assert.equal(shelves.length, n, 'each on a shelf of its own');
      assert(shelves.every((i) => r.tiles[i] === 's' && canReach(r, i)), 'that you can get to');
      const { string: _, ...plain } = out.raid!;
      const bare = openRaid(plain);
      assert.deepEqual(Object.fromEntries(Object.entries(r.finds).map(([i, f]) => [i, f.filter((x) => x !== 'string')])), bare.finds);
      assert.deepEqual([r.tiles, r.zombies], [bare.tiles, bare.zombies]);
    }
  assert.equal(setOut({ ...mine, town: 4 }, 'video').raid!.string, undefined, 'none in the towns before');
  // And it goes on in Boise, which has no porch with string, and may have no raids yet
  {
    const on: Trip = { ...mine, town: BURNS + 1, reached: BURNS + 1, string: 5 };
    assert.equal(TOWNS[on.town].name, 'Boise');
    assert(!stringWaits(on) && !stringWaits({ ...on, strung: false }) && takeString(on) === on);
    assert.deepEqual([stringHere({ ...on, half: 2 }), stringHere({ ...on, half: 3 }), stringHere({ ...on, strung: false })], [1, 2, 0]);
    assert(hasBench(on) && onBench(on).includes('string') && onBench(on).includes('bag'));
    for (const [a, b] of [['string', 'scrap'], ['string', 'bottle'], ['scrap', 'fuel'], ['bag', 'string']] as const) assert(make(on, recipeFor(on, a, b)!), `${a} and ${b}, in Boise`);
    for (const site of TOWNS[on.town].raids) assert.equal(setOut({ ...on, half: 2 }, site).raid!.string, 1);
  }
  {
    const r: Raid = { ...empty(), bag: Array(BAG).fill('food'), string: 1 };
    const i = idx({ x: 4, y: 5 });
    r.tiles[i] = 's';
    r.finds[i] = ['string'];
    act(r, 'N');
    assert.deepEqual([r.gotString, r.bag.length], [1, BAG], 'also with a full bag');
    const out = setOut({ ...mine, half: 2 }, 'dance');
    for (const [over, n] of [['left', 2], ['lost', 1]] as const) assert.equal(comeBack(out, { ...r, over }).string, n, `${over}: it's only yours if you make it out`);
  }

  // At the bench
  const of = (t: Trip, a: (typeof STUFF)[number], b: (typeof STUFF)[number]) => recipeFor(t, a, b)!;
  const rich = { ...mine, string: 5 };
  const cans = make(rich, of(rich, 'string', 'scrap'))!;
  assert.deepEqual([cans.gadgets.cans, cans.string, cans.stash.scrap], [1, 4, 11]);
  const yoyo = make(rich, of(rich, 'bottle', 'string'))!;
  assert.deepEqual([yoyo.gadgets.yoyo, yoyo.string, yoyo.bottles], [1, 4, 2]);
  const fire = make(rich, of(rich, 'scrap', 'fuel'))!;
  assert.deepEqual([fire.gadgets.fire, fire.jars, fire.stash.scrap, fire.string], [1, 1, 11, 5]);
  assert.equal(recipeFor({ ...rich, town: 4, reached: 4 }, 'scrap', 'fuel'), null, 'in Bend it is still a can that is angry');
  const bag = make(rich, of(rich, 'bag', 'string'))!;
  assert.deepEqual([bag.better, bag.string, kitOf(bag).tied, kitOf(rich).tied, recipeState(bag, of(bag, 'bag', 'string'))], [['bag'], 2, 1, undefined, 'done']);
  assert(make(mine, of(mine, 'bag', 'string')) === null && make({ ...rich, string: 0 }, of(rich, 'scrap', 'string')) === null);
  assert(!recipeFor(rich, 'food', 'string') && NOT_YET[pairOf('food', 'string')].includes('necklace'));
  assert(!stringNews(cans) && !stringNews(bag));

  const kit = { bottles: 0, hits: 0, room: 0, hearts: 0, cans: 2, yoyo: 2, fire: 2 };
  const site = (more: Partial<Raid> = {}): Raid => ({ ...empty(), kit, gadgets: { ...noGadgets(), cans: 2, yoyo: 2, fire: 2 }, ...more });
  const heard = (ev: Event[], from: string) => ev.flatMap((e) => (e.t === 'noise' && e.from === from ? [e.heard] : []));

  // The cans: down here, then three rattles from anywhere. One lot at a time
  {
    const r = site({ zombies: [zombie(4, 1, { face: 'N' })] });
    assert.equal(act(r, 'gr').length, 0, 'nothing to rattle yet');
    act(r, 'gc');
    assert.deepEqual([r.cans, r.gadgets.cans, cantUse(r, 'cans'), act(r, 'gc').length], [{ at: { x: 4, y: 6 }, left: RATTLES }, 1, 'out', 0]);
    act(r, 'S');
    act(r, 'S');
    const would = wouldCome(r, r.cans!.at, HEAR_RATTLE).map((z) => z.id);
    const turn = r.turn;
    const ev = act(r, 'gr');
    assert.deepEqual([heard(ev, 'rattle'), would, r.turn - turn, r.zombies[0].goal, r.cans!.left], [[[1]], [1], 1, { x: 4, y: 6 }, RATTLES - 1]);
    act(r, 'gr');
    assert(act(r, 'gr').some((e) => e.t === 'frayed') && !r.cans && !act(r, 'gr').length && cantUse(r, 'cans') !== 'out');
  }
  // The bottle on a string: a bottle that comes back, three times
  {
    const r = site({ gadgets: { ...noGadgets(), yoyo: 1 }, bottles: 0, zombies: [zombie(8, 4)] });
    for (let n = THROWS - 1; n >= 0; n--) {
      const ev = act(r, `y${idx({ x: 4, y: 3 })}`);
      assert.deepEqual([heard(ev, 'clonk').length, r.yoyo, r.gadgets.yoyo, r.bottles], [1, n, 0, 0]);
    }
    assert.deepEqual([cantUse(r, 'yoyo'), act(r, 'y31').length], ['none', 0]);
    assert(!canSling(site(), { x: 4, y: 6 }) && canSling(site(), { x: 4, y: 3 }));
  }
  // The fire can: at night only. It lights a room, and out in the desert whoever is up comes to lie down by it
  {
    assert.deepEqual([cantUse(site(), 'fire'), act(site(), 'gl').length], ['day', 0]);
    for (const [name, comes] of [['dance', true], ['gas', false]] as const) {
      const r = site({ night: true, site: name, zombies: [zombie(1, 3)] });
      assert(!firelit(r, { x: 4, y: 3 }));
      act(r, 'gl');
      assert(firelit(r, { x: 4, y: 3 }) && !firelit(r, { x: 4, y: 1 }));
      for (let i = 0; i < 4; i++) act(r, 'S');
      assert(lit(r, { x: 4, y: 3 }) && !lit({ ...r, fires: [] }, { x: 4, y: 3 }), 'also once you have walked off');
      for (let i = 0; i < 10; i++) act(r, '.');
      const [z] = r.zombies;
      assert.equal(!!z.bed && same(z.at, z.bed) && dozing(z) && steps(z.at, r.fires[0]) <= 2, comes, name);
    }
  }
  // The drawstring: the first bite takes nothing out of the bag, and the next one does
  {
    const r = site({ tied: true, hp: 3, bag: ['food', 'scrap', 'parts'], zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 9 })] });
    const bites: number[] = [];
    for (let i = 0; i < 12 && bites.length < 2; i++) if (act(r, '.').some((e) => e.t === 'bitten')) bites.push(r.bag.length);
    assert.deepEqual(bites, [3, 2]);
    assert(newRaid({ seed: 1, night: false, hungry: false, tier: 0, kit: { ...kit, tied: 1 } }).tied);
  }
  // All of it at random, at every site: what's shown is what comes, and a raid replays the same
  const used = { cans: 0, rattles: 0, yoyo: 0, fire: 0, gathers: 0 };
  for (const name of Object.keys(SITES) as Site[])
    for (let seed = 1; seed <= (SITES[name].desert ? 16 : 4); seed++) {
      const setup: Setup = { seed, night: seed % 2 === 0, hungry: false, tier: 2, site: name, string: 2, kit: { ...kit, tied: 1 } };
      const live = newRaid(setup);
      const acts: Act[] = [];
      const d = dice(seed, 'string test');
      for (let i = 0; i < 60 && !live.over; i++) {
        const spots = live.tiles.flatMap((_, k) => (canSling(live, spot(k)) ? [k] : []));
        const a: Act = i % 7 === 2 && !cantUse(live, 'cans') ? 'gc' : i % 7 === 5 && live.cans ? 'gr' : i % 11 === 3 && spots.length ? `y${d.pick(spots)}` : i % 9 === 8 && !cantUse(live, 'fire') ? 'gl' : d.pick([...DIRS, '.'] as Act[]);
        const would = a === 'gr' ? wouldCome(live, live.cans!.at, HEAR_RATTLE).map((z) => z.id) : null;
        const ev = act(live, a);
        if (would) assert.deepEqual(heard(ev, 'rattle')[0] ?? [], would), used.rattles++;
        used.gathers += ev.filter((e) => e.t === 'gathers').length;
        acts.push(a);
      }
      assert(acts.every(isAct));
      assert.deepEqual(replay(setup, acts), live);
      for (const g of ['cans', 'yoyo', 'fire'] as const) used[g] += 2 - live.gadgets[g];
    }
  assert(used.cans > 20 && used.rattles > 40 && used.yoyo > 20 && used.fire > 20 && used.gathers > 0, `they really get used: ${JSON.stringify(used)}`);
}

// ---- The foil blanket and the sample tile, from Burns' shop ----
{
  const BURNS = STRING_TOWN;
  const there: Trip = { ...newTrip(0, 'A', 5), town: BURNS, reached: BURNS, stops: Array(BURNS).fill(null), wren: RIDDEN, grade: 'A', gifted: true, place: 'town', stash: { food: 9, scrap: 30, parts: 6 }, bottles: 3, fueled: true, jars: 2, strung: true, string: 4, kettle: true, still: true };

  // Bought once, and it lasts. The tile is used up, and you keep two
  const owner = buy(there, 'foil')!;
  assert.deepEqual([owner.gear, owner.stash.scrap, wareState(owner, 'foil'), kitOf(owner).foil, kitOf(there).foil], [['foil'], 20, 'owned', 1, undefined]);
  const two = buy(buy(there, 'flash')!, 'flash')!;
  assert.deepEqual([two.gadgets.flash, two.stash.scrap, wareState(two, 'flash'), kitOf(two).flash], [2, 26, 'full', 2]);
  assert(!stockOf({ ...there, town: 4, reached: 4 }).some((id) => id === 'foil' || id === 'flash'), 'not in Bend');
  assert(stockOf({ ...there, town: BURNS + 1 }).includes('foil') && !stockOf({ ...there, town: BURNS + 1 }).includes('flash'), 'skipped gear goes on sale later, and samples do not');

  // The leash: two pieces of string, and then it's spread twice
  assert(onBench(owner).includes('foil') && !onBench(there).includes('foil') && !onBench({ ...owner, strung: false, string: 0 }).includes('foil'));
  const leashed = make(owner, recipeFor(owner, 'string', 'foil')!)!;
  assert.deepEqual([leashed.better, leashed.string, kitOf(leashed).foil], [['foil'], 2, LEASHED]);
  assert(!recipeFor(there, 'foil', 'food') && make(there, recipeFor(there, 'foil', 'string')!) === null);
  for (const id of STUFF) if (id !== 'foil' && id !== 'string') assert(NOT_YET[pairOf(id, 'foil')], `${id} and the blanket`);

  // It takes a loop, or stays home
  const pack = (t: Trip, ...loops: (typeof LOOPS)[number][]): Trip => ({ ...t, pack: { day: { hand: 'bat', loops }, night: { hand: 'bat', loops } } });
  assert.deepEqual([kitOf(pack(leashed, 'foil')).foil, kitOf(pack(leashed, 'coat')).foil, kitOf(pack(two, 'flash')).flash, kitOf(pack(two)).flash], [LEASHED, undefined, 2, undefined]);
  const home = comeBack(setOut(pack(two, 'flash'), 'dance'), { ...openRaid(setOut(pack(two, 'flash'), 'dance').raid!), gadgets: { ...noGadgets(), flash: 1 }, over: 'lost' });
  assert.equal(home.gadgets.flash, 1, 'what you used is gone, and the rest comes home');

  // Saves: all of it is in there, and a trip from before, with a raid under way, loads whole
  const rich: Trip = { ...pack(leashed, 'foil', 'flash'), gadgets: { ...noGadgets(), flash: 2 }, looked: ['foil', 'flash'] };
  const away = setOut(rich, 'farm');
  for (const t of [rich, away]) assert.deepEqual([readCode(makeCode(t)), readTrip(JSON.parse(JSON.stringify(t)))], [t, t]);
  {
    const { flash: _, ...gadgets } = { ...noGadgets(), cans: 1, rocket: 2 };
    const before = setOut({ ...there, gear: ['bat', 'rod'], better: ['rod'] }, 'farm');
    const old = { ...before, gadgets, raid: { ...before.raid!, acts: ['N', 'N'] as Act[] } } as unknown as Trip;
    for (const back of [readTrip(JSON.parse(JSON.stringify(old))), readCode(makeCode(old))]) {
      assert.deepEqual(back, { ...old, gadgets: { ...noGadgets(), cans: 1, rocket: 2 } });
      const r = openRaid(back!.raid!);
      assert.deepEqual([r.turn, r.spreads, r.foil, r.gadgets.flash], [2, 0, null, 0]);
    }
  }

  const site = (foil: number, more: Partial<Raid> = {}): Raid => ({ ...empty(), kit: { bottles: 0, hits: 0, room: 0, hearts: 0, foil, flash: 2 }, spreads: foil, gadgets: { ...noGadgets(), flash: 2 }, ...more });
  const walkOff = (r: Raid, n: number) => { for (let i = 0; i < n; i++) act(r, 'S'); };
  const napping = (r: Raid) => r.zombies.filter((z) => z.mood === 'asleep').map((z) => z.id);

  // Your first spread comes with a word from whoever is along, and both fit in the strip
  {
    const { FOIL } = BENCH_RAID;
    for (const line of [FOIL.SPREAD_ELSEWHERE, ...Object.values(FOIL.SPREAD_DESERT)]) for (const word of [FOIL.MOOSE, FOIL.CUMIN]) assert(`${line} ${word}`.length <= 125, `too long: ${line} ${word}`);
  }

  // Away from Burns nobody comes by himself. A bottle right on it brings one all the way, and he sleeps until there's a noise near him
  {
    const r = site(1, { zombies: [zombie(4, 2, { face: 'N' })] });
    act(r, 'gb');
    assert.deepEqual([r.foil, r.spreads, cantSpread(r), act(r, 'gb').length, canPull(r), act(r, 'gp').length], [{ at: { x: 4, y: 6 } }, 0, 'out', 0, false, 0]);
    walkOff(r, 4);
    assert(!r.zombies[0].bed && same(r.zombies[0].at, { x: 4, y: 2 }));
    act(r, `t${idx({ x: 4, y: 6 })}`);
    const seen: string[] = [];
    for (let i = 0; i < 9; i++) seen.push(...act(r, '.').map((e) => e.t));
    assert.deepEqual([napping(r), r.zombies[0].at, seen.filter((t) => t === 'napped').length, inviting(r, { x: 4, y: 6 })], [[1], { x: 4, y: 6 }, 1, false]);
    for (let i = 0; i < 30; i++) act(r, '.');
    assert.deepEqual(napping(r), [1], 'with nothing to hear, he sleeps as long as you like');
    act(r, 'N');
    assert(act(r, `t${idx({ x: 6, y: 6 })}`).some((e) => e.t === 'woke'));
    // And it has done its job: nobody lies down there again
    r.zombies = [zombie(4, 5, { id: 2, mood: 'curious', goal: { x: 4, y: 6 }, timer: 3, lured: true })];
    for (let i = 0; i < 6; i++) act(r, '.');
    assert.deepEqual(napping(r), []);
  }
  // One that's after you runs right over it
  {
    const r = site(1, { at: { x: 4, y: 8 }, foil: { at: { x: 4, y: 6 } }, zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 8 }, timer: 9 })] });
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) seen.push(...act(r, '.').map((e) => e.t));
    assert(seen.includes('trampled') && !seen.includes('napped') && r.foil!.by === undefined);
  }
  // With the leash it comes back from anywhere. Whoever was napping sleeps on, and another can lie down
  {
    const r = site(LEASHED, { zombies: [zombie(4, 3, { mood: 'asleep' }), zombie(8, 9, { id: 2, face: 'E' })], foil: { at: { x: 4, y: 3 }, by: 1 }, spreads: 1 });
    assert(canPull(r));
    assert.deepEqual(act(r, 'gp').filter((e) => e.t === 'leashed'), [{ t: 'leashed', at: { x: 4, y: 3 }, id: 1 }]);
    assert.deepEqual([r.foil, napping(r), cantSpread(r)], [null, [1], null]);
    act(r, 'gb');
    assert(r.foil && !canPull(r) && !r.spreads);
  }
  // In Burns they come by themselves, by day and by night, one at a time. Pulled away under his nose, he's up and about again
  for (const night of [false, true]) {
    const r = site(LEASHED, { site: 'dance', night, zombies: [zombie(1, 3), zombie(7, 2, { id: 2 })] });
    const first = act(r, 'gb').filter((e) => e.t === 'tempted');
    assert.equal(first.length, 1);
    act(r, 'gp');
    assert(r.zombies.every((z) => !z.bed));
    act(r, 'gb');
    walkOff(r, 3);
    for (let i = 0; i < 12; i++) act(r, '.');
    assert.equal(napping(r).length, 1, `one of them, by ${night ? 'night' : 'day'}`);
    assert(r.zombies.every((z) => z.mood === 'asleep' || !z.bed));
  }
  // At the solar farm the nearest one with a clear way gets up out of his shade for it. Boxed in by the others, nobody waits for him
  {
    let came = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const r = newRaid({ seed, night: seed % 2 === 0, hungry: false, tier: 2, site: 'farm', kit: { bottles: 0, hits: 0, room: 0, hearts: 9, foil: LEASHED } });
      act(r, 'N');
      if (cantSpread(r) === 'here') act(r, 'N'); // a locker
      const beds = new Map(r.zombies.map((z) => [z.id, z.bed]));
      const ev = act(r, 'gb');
      const off = ev.find((e) => e.t === 'tempted');
      if (!off) continue;
      const again = structuredClone(r);
      act(again, 'gp');
      if (!r.night) assert.deepEqual(again.zombies.find((z) => z.id === off.id)!.bed, beds.get(off.id), 'pulled away in time, he stays in his own shade');
      r.at = { x: off.at.x < 4 ? 8 : 0, y: 11 }; // well out of his way
      for (let i = 0; i < 25 && r.foil!.by === undefined; i++) act(r, '.');
      if (r.foil!.by !== undefined) came++;
    }
    assert(came >= 15, `only ${came} came`);
  }
  // Not on a hiding place, the road, or on top of another gadget
  for (const t of ['c', 'H', 'E'] as const) {
    const r = site(1);
    r.tiles[idx(r.at)] = t;
    assert.equal(cantSpread(r), 'here');
  }
  assert.equal(cantSpread(site(1, { marbles: [idx({ x: 4, y: 6 })] })), 'here');
  {
    const r = site(1, { gadgets: { ...noGadgets(), marbles: 1, cans: 1, alarm: 1 } });
    act(r, 'gb');
    for (const id of ['marbles', 'cans', 'alarm'] as const) assert.equal(cantUse(r, id), 'here');
  }

  // The tile: no sound, and for 3 more turns you can walk past right under its nose
  {
    const r = site(0, { at: { x: 4, y: 7 }, zombies: [zombie(4, 2, { face: 'S' })] });
    assert(canFlash(r, { x: 4, y: 2 }) && !canFlash(r, { x: 5, y: 2 }));
    const ev = act(r, `l${idx({ x: 4, y: 2 })}`);
    assert.deepEqual([ev.map((e) => e.t), r.gadgets.flash, r.zombies[0].blind, watched(r, r.zombies[0]), cantUse(r, 'flash')], [['flashed'], 1, BLIND, [], 'nobody']);
    for (let i = 0; i < BLIND; i++) assert(!act(r, 'N').some((e) => e.t === 'spotted'));
    assert(!r.zombies[0].blind && watched(r, r.zombies[0]).length, 'and then it sees again');
  }
  // One that's after you has lost you, even right beside you
  {
    const r = site(0, { zombies: [zombie(4, 5, { mood: 'chase', goal: { x: 4, y: 6 }, timer: 9, face: 'S' })] });
    assert(act(r, `l${idx({ x: 4, y: 5 })}`).some((e) => e.t === 'flashed' && e.lost));
    const ev = [...act(r, 'S'), ...act(r, 'S'), ...act(r, 'E')];
    assert(!ev.some((e) => e.t === 'bitten' || e.t === 'spotted') && r.zombies[0].mood !== 'chase');
  }
  // Not through a wall, out of reach, at a sleeper, from a hiding place, or with no light of your own at night
  {
    const at = { x: 4, y: 2 };
    const wall = site(0, { zombies: [zombie(4, 2)] });
    assert(canFlash(wall, at));
    wall.tiles[idx({ x: 4, y: 4 })] = '#';
    const hidden = site(0, { zombies: [zombie(4, 2)] });
    hidden.tiles[idx(hidden.at)] = 'H';
    assert(!canFlash(wall, at) && !canFlash(hidden, at) && !canFlash(site(0, { zombies: [zombie(4, 2, { mood: 'asleep' })] }), at));
    assert(!canFlash(site(0, { at: { x: 4, y: 3 + FLASH_RANGE }, zombies: [zombie(4, 2)] }), at));
    const dark = site(0, { night: true, zombies: [zombie(4, 5)] });
    assert(canFlash(dark, { x: 4, y: 5 }) && !canFlash({ ...dark, zombies: [zombie(4, 1)] }, { x: 4, y: 1 }));
    assert.equal(cantUse({ ...dark, kit: { ...dark.kit!, dark: 1 } }, 'flash'), 'dark');
  }

  // All of it at random, at every site: a raid replays the same, and never are two on their way to the blanket
  const used = { spread: 0, leashed: 0, napped: 0, tempted: 0, flashed: 0 };
  for (const name of Object.keys(SITES) as Site[])
    for (let seed = 1; seed <= (SITES[name].desert ? 16 : 5); seed++) {
      const setup: Setup = { seed, night: seed % 2 === 0, hungry: false, tier: 2, site: name, kit: { bottles: 3, hits: 0, room: 0, hearts: 3, foil: LEASHED, flash: 2 } };
      const live = newRaid(setup);
      const acts: Act[] = [];
      const d = dice(seed, 'foil test');
      for (let i = 0; i < 70 && !live.over; i++) {
        const on = live.zombies.filter((z) => canFlash(live, z.at)).map((z) => idx(z.at));
        const a: Act = i % 15 === 3 && !cantSpread(live) ? 'gb' : i % 15 === 14 && canPull(live) ? 'gp' : i % 9 === 5 && on.length ? `l${d.pick(on)}` : d.pick([...DIRS, '.'] as Act[]);
        for (const e of act(live, a)) if (e.t in used) used[e.t as keyof typeof used]++;
        acts.push(a);
        const { foil } = live;
        const off = live.zombies.filter((z) => z.bed && z.rack === undefined && (!foil || same(z.bed, foil.at)));
        assert(off.length <= (foil ? 1 : 0) && (!off.length || inviting(live, foil!.at)));
      }
      assert(acts.every(isAct));
      assert.deepEqual(replay(setup, acts), live);
    }
  assert(used.spread > 80 && used.leashed > 20 && used.napped > 8 && used.tempted > 20 && used.flashed > 30, `they really get used: ${JSON.stringify(used)}`);
}

// ---- Packing, from Bend on ----
{
  const all: Trip = { ...newTrip(0, 'A', 5), town: 4, reached: 4, wren: RIDDEN, grade: 'A', stash: { food: 5, scrap: 12, parts: 6 }, bottles: 3, heads: 4, batteries: 2, gear: ['bat', 'bag', 'coat', 'rod', 'lamp', 'poles'], better: ['bat', 'rod'], gadgets: { ...noGadgets(), alarm: 2, marbles: 1, soup: 2 }, place: 'town' };
  const everything = { bottles: 3, hits: 5, room: 1, hearts: 0, light: 2, coat: 1, rod: CASTS + EXTRA_CASTS, heads: 4, quiet: 1, alarm: 2, marbles: 1, soup: 2 };
  const pack = (t: Trip, hand: 'bat' | 'poles', ...loops: (typeof LOOPS)[number][]): Trip => ({ ...t, pack: { day: { hand, loops }, night: { hand, loops } } });

  // Before the belt, and in every earlier town whatever the save says, everything comes along
  assert(needsBelt(all) && !packs(all) && !needsBelt({ ...all, town: 3 }));
  assert.deepEqual(kitOf(all), everything);
  assert.deepEqual(kitOf({ ...pack(all, 'poles'), town: 3 }), everything, 'nothing changes before Bend');

  // Only what you've packed. The bag, the free bottles and the fish heads always come
  assert.deepEqual(kitOf(pack(all, 'bat')), { bottles: 0, hits: 5, room: 1, hearts: 0, heads: 4, quiet: 1 });
  assert.deepEqual(kitOf(pack(all, 'poles', 'coat', 'soup', 'bottles')), { bottles: 3, hits: 0, room: 1, hearts: 0, coat: 1, heads: 4, poles: 1, soup: 2 });
  assert.equal(openRaid(setOut(pack(all, 'poles'), 'video').raid!).bat, 0);
  assert.equal(openRaid(setOut(pack(all, 'bat'), 'video').raid!).bottles, 3);
  const loaded: Trip = { ...all, gadgets: { ...all.gadgets, foam: 1, rocket: 1, toy: 1, bell: 1, cans: 1, yoyo: 1, fire: 1, flash: 1 }, gear: [...all.gear, 'foil'] };
  for (const id of LOOPS) assert(brings(pack(loaded, 'bat', id), id) && !brings(pack(loaded, 'bat'), id));

  // By night, no light means the tiles beside you, and no batteries used up
  const dusk = { ...all, half: 1 };
  const dim = setOut(pack(dusk, 'bat', 'rod'), 'video');
  assert.deepEqual([dim.raid!.kit!.dark, dim.raid!.kit!.light, dim.batteries, dim.raid!.batteries], [1, undefined, 2, undefined]);
  const bright = setOut(pack(dusk, 'bat', 'light'), 'video');
  assert.deepEqual([bright.raid!.kit!.dark, bright.raid!.kit!.light, bright.batteries, bright.raid!.batteries], [undefined, 3, 1, true]);
  assert.equal(kitOf(pack(all, 'bat')).dark, undefined, 'by day it makes no difference');
  {
    const r: Raid = { ...empty(), night: true, kit: { ...dim.raid!.kit! }, at: { x: 4, y: 6 } };
    const seen = r.tiles.flatMap((_, i) => (lit(r, spot(i)) ? [spot(i)] : []));
    assert.equal(seen.length, 9);
    assert(seen.every((s) => Math.abs(s.x - 4) <= 1 && Math.abs(s.y - 6) <= 1));
  }

  // Picking: three loops, a memory for day and one for night, and what's run out keeps its place while there's room
  let t: Trip = { ...all, pack: { day: null, night: null } };
  assert(packs(t) && !needsBelt(t) && !hasPick(t));
  for (const id of ['coat', 'rod', 'alarm'] as const) t = { ...t, pack: toggleLoop(t, id)! };
  assert.deepEqual([pickOf(t).loops, toggleLoop(t, 'soup'), hasPick(t), hasPick({ ...t, half: 1 })], [['coat', 'rod', 'alarm'], null, true, false]);
  assert.deepEqual(pickOf({ ...t, half: 1 }).loops, ['coat', 'rod', 'alarm'], 'the first night starts from what you took by day');
  const night: Trip = { ...t, half: 1, pack: toggleLoop({ ...t, half: 1 }, 'coat') };
  assert.deepEqual([pickOf(night).loops, pickOf({ ...night, half: 2 }).loops], [['rod', 'alarm'], ['coat', 'rod', 'alarm']]);
  const usedUp: Trip = { ...t, gadgets: noGadgets() };
  assert.deepEqual([pickOf(usedUp).loops, pickOf({ ...usedUp, gadgets: { ...noGadgets(), alarm: 1 } }).loops], [['coat', 'rod'], ['coat', 'rod', 'alarm']]);
  assert.deepEqual(pickOf({ ...all, pack: toggleLoop(usedUp, 'light') }).loops, ['coat', 'rod', 'light'], 'and gives it up for something else');
  assert.deepEqual([handsOf(all), handsOf({ ...all, gear: [] }), loopsOf({ ...newTrip(0, 'A', 5) })], [['bat', 'poles'], ['bat'], ['light']]);
  assert.deepEqual([pickOf({ ...t, pack: holdThis(t, 'poles') }).hand, pickOf({ ...t, pack: holdThis(t, 'poles'), gear: [] }).hand], ['poles', 'bat'], 'nobody holds what they do not own');

  // What stays home is still there afterwards, won or lost, and what you used is gone
  for (const over of ['left', 'lost'] as const) {
    const home = setOut(pack(all, 'bat', 'alarm'), 'video');
    const r = { ...openRaid(home.raid!), over };
    assert.deepEqual([comeBack(home, { ...r, bottles: 0, gadgets: { ...noGadgets(), alarm: 1 } }).bottles, comeBack(home, { ...r, gadgets: { ...noGadgets(), alarm: 1 } }).gadgets], [3, { ...noGadgets(), alarm: 1, marbles: 1, soup: 2 }]);
    const brought = setOut(pack(all, 'bat', 'bottles'), 'video');
    assert.equal(comeBack(brought, { ...openRaid(brought.raid!), over, bottles: 1 }).bottles, 1);
  }

  // Saved, with the raid. Saves from before have no belt yet, and nonsense is left out
  const kept = setOut(pack(dusk, 'poles', 'soup', 'coat'), 'video');
  const read = readTrip(JSON.parse(JSON.stringify(kept)))!;
  assert.deepEqual([read.pack, read.raid!.kit, read.gear], [kept.pack, kept.raid!.kit, all.gear]);
  assert.deepEqual(openRaid(read.raid!), openRaid(kept.raid!));
  const { pack: _p, ...older } = kept;
  assert.equal(readTrip(older)!.pack, null);
  assert.deepEqual(readTrip(JSON.parse(JSON.stringify({ ...kept, town: 5, reached: 5 })))!.pack, kept.pack, 'from a practice link in a closed town too: the belt is from an open one');
  assert.deepEqual([readPacks('x'), readPacks({ day: 7 }), readPacks({ day: { hand: 'axe', loops: ['soup', 'soup', 'moon', 'rod', 'coat', 'light'] } })], [null, { day: null, night: null }, { day: { hand: 'bat', loops: ['soup', 'rod', 'coat'] }, night: null }]);
  {
    // A raid under way from before packing, with all of it along, goes on as it was
    const { pack: _q, ...before } = { ...setOut({ ...all, town: 3, reached: 3 }, 'workshop') };
    const goesOn = readTrip(JSON.parse(JSON.stringify({ ...before, raid: { ...before.raid!, acts: ['N', 'ga', '.'] } })))!;
    assert.deepEqual(goesOn.raid!.kit, everything);
    assert.deepEqual([openRaid(goesOn.raid!).bat, openRaid(goesOn.raid!).gadgets.alarm, goesOn.raid!.acts.length], [15, 1, 3]);
  }

  // The poles: two steps back, flat, silent, and it forgets you. Not again for 8 turns
  const kit = { bottles: 0, hits: 0, room: 0, hearts: 0, poles: 1 };
  const shove = (z: Partial<Raid['zombies'][number]> = {}, more: Partial<Raid> = {}) => {
    const r: Raid = { ...empty(), bat: 0, kit, at: { x: 4, y: 8 }, zombies: [zombie(4, 7, { mood: 'chase', goal: { x: 4, y: 8 }, timer: 3, ...z })], ...more };
    return { r, ev: act(r, 'N') };
  };
  {
    const { r, ev } = shove();
    assert.deepEqual([r.zombies[0].at, r.zombies[0].flat, r.zombies[0].stun, r.zombies[0].mood, r.hp], [{ x: 4, y: 7 - POLES.back }, true, POLES.flat, 'search', r.hearts]);
    assert(ev.some((e) => e.t === 'tipped') && !ev.some((e) => e.t === 'noise'));
    act(r, 'N');
    const again = act(r, 'N');
    assert.deepEqual([again.some((e) => e.t === 'tipped'), r.zombies[0].at, r.zombies[0].hp], [false, { x: 4, y: 5 }, 2], 'nothing more, for now, and it never hurts');
  }
  assert.deepEqual([shove({}, { marbles: [idx({ x: 4, y: 6 })] }).r.zombies[0].at, shove({}, { marbles: [idx({ x: 4, y: 6 })] }).r.marbles], [{ x: 4, y: 6 }, []], 'marbles on the way stop it');
  assert(!shove({ braced: 99 }).ev.some((e) => e.t === 'tipped' || e.t === 'noise'));
  {
    const plain: Raid = { ...empty(), bat: 0, at: { x: 4, y: 8 }, zombies: [zombie(4, 7, { mood: 'chase', goal: { x: 4, y: 8 }, timer: 3, stun: 0 })] };
    const ev = act(plain, 'N');
    assert(ev.some((e) => e.t === 'noise' && e.from === 'fight') && !plain.zombies[0].flat, 'a shove with a broken bat is what it always was');
  }

  // The words fit
  for (const lines of Object.values(CLANKING)) for (const { text } of lines) assert(text.length <= 106, `too long to stand beside them: ${text}`);
  for (const line of [PACK.START, PACK.FULL, PACK.DARK, BELT_CARD.note, ...POLING.TIPPED, POLING.WISE, ...[all, dusk, { ...dusk, gear: [] }].flatMap((o) => [...LOOPS.map((id) => loopLine(o, id)), handLine(o, 'bat'), handLine(o, 'poles')])]) assert(line.length <= 110, `too long: ${line}`);
  for (const id of LOOPS) assert(loopName(all, id).length <= 10);
  assert.equal(MAX_LOOPS, 3);
}
// ---- Bend's brewery: taps, foam, the kettle, and the foam bottle ----
{
  const plain = (more: Partial<Raid> = {}): Raid => ({ ...empty(), site: 'brewery', tiles: Array.from({ length: 108 }, (_, i) => (i >= 99 ? 'E' : i === 40 ? 'X' : '.')) as Raid['tiles'], at: { x: 4, y: 5 }, zombies: [], ...more }); // the tap is at (4, 4)
  const sizes = (r: Raid) => covered(r.foams[0]).length;
  {
    // A step further each of 4 turns, the first being the one you open it on. Then 8 more, counted down
    const r = plain();
    assert(act(r, 'N').some((e) => e.t === 'tapped') && r.turn === 1);
    const seen = [[sizes(r), leftOf(r.foams[0])]];
    assert(foamy(r, r.at) && !foamy(r, { x: 4, y: 7 }) && nextFoam(r.foams[0]).includes(idx({ x: 4, y: 6 })), 'you are in it at once, and see where it goes');
    let gone = 0;
    while (r.foams.length) {
      const ev = act(r, '.');
      gone++;
      if (r.foams.length) seen.push([sizes(r), leftOf(r.foams[0])]);
      else assert(ev.some((e) => e.t === 'sunk'));
    }
    assert.deepEqual(seen.slice(0, 5).map(([n]) => n), [4, 12, 24, 40, 40], 'it grows by a ring each turn');
    assert.deepEqual(seen.slice(SPREAD - 1).map(([, left]) => left), [8, 7, 6, 5, 4, 3, 2, 1]);
    assert.equal(gone, SPREAD + STAYS - 1);
    // Once is all there is, and trying again costs nothing
    const turn = r.turn;
    assert.deepEqual([act(r, 'N').map((e) => e.t), r.turn], [['drained'], turn]);
    const on = plain();
    act(on, 'N');
    assert.deepEqual([act(on, 'N').map((e) => e.t), on.turn], [['foaming'], 1]);
  }
  {
    // It goes round walls, and never onto the road
    const tiles = plain().tiles.map((t, i) => (i >= 45 && i < 53 ? '#' : t)) as Raid['tiles'];
    assert(flows({ tiles }, { x: 4, y: 4 }).flat().every((i) => tiles[i] === '.' && i < 45));
    const low = Array.from({ length: 108 }, (_, i) => (i >= 99 ? 'E' : i === 94 ? 'X' : '.')) as Raid['tiles'];
    assert(flows({ tiles: low }, spot(94)).flat().every((i) => i < 99));
  }
  // Nobody sees in or out of it, but for whoever is right in front of you
  const foam = { at: { x: 4, y: 4 }, rings: [[idx({ x: 4, y: 5 })]], age: 1, stays: 8, tap: true };
  const from = (y: number, foams: Raid['foams']) => {
    const r = plain({ foams, zombies: [zombie(4, y, { face: 'N' })] });
    return watched(r, r.zombies[0]).includes(idx(r.at));
  };
  assert.deepEqual([from(8, []), from(8, [foam]), from(7, [foam]), from(6, [foam])], [true, false, false, true]);
  {
    const lump = plain({ at: { x: 4, y: 8 }, foams: [foam], zombies: [zombie(4, 5, { face: 'S' })] });
    assert.deepEqual(watched(lump, lump.zombies[0]), [idx({ x: 4, y: 6 })], 'a lump only sees what is under its nose');
    // One that was after you loses you in there
    const r = plain({ foams: [{ ...foam, stays: 99 }], zombies: [zombie(4, 9, { mood: 'chase', goal: { x: 4, y: 5 }, timer: 3 })] });
    const lost = plain({ ...r, foams: [], zombies: [zombie(4, 9, { mood: 'chase', goal: { x: 4, y: 5 }, timer: 3 })] });
    for (const o of [r, lost]) act(o, '.'), act(o, '.');
    assert.deepEqual([r.zombies[0].timer < 3, lost.zombies[0].timer], [true, 3]);
  }

  // The kettle comes home with you, or not at all. It takes no room, and counts as a win even with an empty bag
  const kettleless: Trip = { ...newTrip(0, 'A', 3), town: 4, reached: 4, stops: [null, null, null, null], moose: WON_OVER, cumin: YOURS, wren: RIDDEN, grade: 'A' };
  const toBrew = setOut(kettleless, 'brewery');
  assert.deepEqual([toBrew.raid!.kettle, setOut(kettleless, 'video').raid!.kettle], [true, undefined]);
  const inBrew = openRaid(toBrew.raid!);
  const stand = inBrew.tiles.indexOf('k');
  const got: Event[] = [];
  assert(search(inBrew, stand, got) && inBrew.gotKettle && !inBrew.bag.length && got[0].t === 'found');
  assert(!canCast({ ...inBrew, casts: 3, at: { x: spot(stand).x, y: spot(stand).y + 2 } }, spot(stand)), 'nobody reels in a bathtub');
  assert.deepEqual([comeBack(toBrew, { ...inBrew, over: 'lost' }).kettle, comeBack(toBrew, { ...inBrew, over: 'lost' }).won.brewery], [false, undefined], 'lose, and it is back there');
  const brewed = comeBack(toBrew, { ...inBrew, over: 'left' });
  assert.deepEqual([brewed.kettle, brewed.won.brewery, setOut(brewed, 'brewery').raid!.kettle], [true, 1, undefined]);
  assert.deepEqual(milestones(brewed).map((m) => [m.id, m.done]), [['kettle', true], ['fuel', false], ['supplies', false]]);
  // Saved with the raid under way, and missing from older saves. From a practice link in a closed town it stays yours
  assert.equal(readTrip(JSON.parse(JSON.stringify(toBrew)))!.raid!.kettle, true);
  const { kettle: _k, ...before } = { ...toBrew, raid: null };
  assert.deepEqual([readTrip(before)!.kettle, readTrip({ ...before, kettle: true })!.kettle, readTrip({ ...brewed })!.kettle, readTrip({ ...brewed, town: 5, reached: 5 })!.kettle], [false, true, true, true]);

  // The foam bottle: only once you've been there, and then like the other gadgets
  const rich: Trip = { ...kettleless, bottles: 3, stash: { food: 5, scrap: 5, parts: 5 } };
  const wise: Trip = { ...rich, won: { brewery: 1 } };
  const recipe = RECIPES.find((o) => 'gadget' in o && o.gadget === 'foam')!;
  assert.deepEqual([recipeFor(rich, 'bottle', 'parts'), make(rich, recipe), recipeFor(wise, 'bottle', 'parts')], [null, null, recipe]);
  assert(NOT_YET['parts+bottle'] && foamNews(wise) && !foamNews(rich));
  const one = make(wise, recipe)!;
  assert.deepEqual([one.gadgets.foam, one.bottles, one.stash.parts, foamNews(one)], [1, 2, 4, false]);
  assert.equal(make(make(one, recipe)!, recipe), null, 'two is all you keep');
  {
    const kit = { bottles: 0, hits: 0, room: 0, hearts: 0, foam: 2 };
    const r = plain({ kit, gadgets: { ...noGadgets(), foam: 2 } });
    assert(isAct('gf') && act(r, 'gf').some((e) => e.t === 'squirted'));
    assert.deepEqual([covered(r.foams[0]).length, leftOf(r.foams[0]), r.gadgets.foam, r.turn, cantUse(r, 'foam')], [8, SQUIRT, 1, 1, 'here'], 'your tile and those around it, but not the tank');
    let n = 0;
    while (r.foams.length) act(r, '.'), n++;
    assert.equal(n, SQUIRT);
    assert.equal(comeBack({ ...wise, gadgets: { ...noGadgets(), foam: 2 }, raid: { ...toBrew.raid!, kit } }, { ...r, over: 'lost' }).gadgets.foam, 1);
  }
  // Whole raids replay the same with all of it, at any site
  for (const site of ['gas', 'docks', 'museum', 'workshop', 'video', 'brewery', 'farm', 'dance'] as const)
    for (let seed = 1; seed <= 8; seed++) {
      const setup = { seed, night: seed % 2 === 1, hungry: false, tier: seed % 3, site, kit: { bottles: 0, hits: 0, room: 0, hearts: 0, foam: 2 }, ...(seed % 3 ? { withCumin: true } : { withMoose: true }) };
      const live = newRaid(setup);
      const acts: Act[] = [];
      for (let i = 0; i < 40; i++) {
        const a = (['N', 'gf', 'N', 'W', 'N', 'E', 'cN', 'N', '.', 'S'] as const)[(i * 7 + seed) % 10];
        act(live, a);
        acts.push(a);
      }
      assert.deepEqual(replay(setup, acts), live);
    }

  // The words fit
  const { TAPPED, MOOSE, CUMIN, ABOUT, ...lines } = BREWERY;
  for (const text of [...Object.values(lines), ...Object.values(ABOUT), ...Object.values(ON_KETTLE).flat()]) assert(text.length <= 125, `too long: ${text}`);
  for (const a of TAPPED) for (const b of [MOOSE, CUMIN]) assert(a.length + b.length < 160, `too long together: ${a} ${b}`);
  // What it's for stays a surprise
  for (const text of [...Object.values(lines), ...Object.values(ON_KETTLE).flat(), KETTLE.about, KETTLE.note, BREWERY_CARD.kettle]) assert(!/fuel|still\b|distill|moonshine|ethanol/i.test(text), `gives it away: ${text}`);
}
// ---- The still: food into fuel ----
{
  const BEND = 4;
  const bare: Trip = { ...newTrip(0, 'A', 3), town: BEND, reached: BEND, stops: [null, null, null, null], moose: WON_OVER, cumin: YOURS, wren: RIDDEN, grade: 'A', car: CAR_JOBS.length, fitted: ['seat', 'sidecar'], stash: { food: 9, scrap: 0, parts: 4 }, calls: { [goalsCall(BEND)]: HEARD, wren: HEARD, dog: HEARD, moose: HEARD } };
  const home: Trip = { ...bare, kettle: true };
  // It takes the kettle, 3 parts, and Wren
  assert.deepEqual([stillState(bare), stillState(home), buildStill(bare), buildStill({ ...home, stash: { ...home.stash, parts: STILL_PARTS - 1 } }), buildStill({ ...home, wren: 0 })], [null, 'kettle', null, null, null]);
  assert(brew(home) === null && pour(home) === null, 'a kettle is only a kettle');
  const built = buildStill(home)!;
  assert.deepEqual([stillState(built), built.stash.parts, built.friends.wren.built, buildStill(built)], ['idle', 1, home.half, null]);
  // On the road, nothing shows before it's built, and once the car runs the fire never goes out
  assert.deepEqual([bare, home, built].map(towed), [null, null, { fire: false, full: 0 }], 'a kettle stays at camp');
  assert.deepEqual([{ ...built, brewing: built.half }, { ...built, fueled: true }, { ...built, fueled: true, brewing: built.half, half: built.half + 1 }].map((t) => towed(t)!.fire), [true, true, true]);
  assert.deepEqual([partsToGo(home) - partsToGo(built)], [STILL_PARTS], 'the shop knows you need them');
  assert.equal(partsToGo({ ...home, town: 5 }), partsToGo({ ...built, town: 5 }));
  // The first brew: 6 food, until the next half-day, however that comes. Then the car runs, for good
  assert(brew({ ...built, stash: { food: FIRST_FOOD - 1, scrap: 0, parts: 0 } }) === null);
  const on = brew(built)!;
  assert.deepEqual([stillState(on), on.stash.food, pour(on), brew(on)], ['brewing', 9 - FIRST_FOOD, null, null]);
  const slept = sleep(on)!;
  const raided = comeBack(setOut(on, 'video'), { ...openRaid(setOut(on, 'video').raid!), over: 'lost' });
  assert.deepEqual([slept, raided, { ...on, half: on.half + 7 }].map(stillState), ['ready', 'ready', 'ready'], 'and it waits for you');
  assert(!slept.fueled && nextCall(slept) === null, 'nothing runs until you have come to see');
  const runs = pour(slept)!;
  assert.deepEqual([runs.fueled, runs.jars, stillState(runs), nextCall(runs), holds(runs, 'fuel')], [true, 0, 'idle', 'fuel', true]);
  assert(!signWaits(runs) && townWaits(runs, 'video') === null, 'only the road waits for that call');
  // After that 2 food makes 2 jars, up to 4, in any town
  for (const town of [BEND, 5]) {
    let t: Trip = { ...runs, town, reached: town, stash: { food: 9, scrap: 0, parts: 0 } };
    for (const jars of [2, 4]) {
      t = pour({ ...brew(t)!, half: t.half + 1 })!;
      assert.equal(t.jars, jars);
    }
    assert.deepEqual([t.stash.food, shelfFull(t), brew(t)], [9 - 2 * BREW_FOOD, true, null]);
    assert.equal(brew({ ...t, jars: 3 }), null, 'no brew that would go to waste');
  }
  // On the bench once you've brewed, even with none left
  assert.deepEqual([onBench(built).includes('fuel'), onBench(runs).includes('fuel'), haveOf({ ...runs, jars: 3 }, 'fuel')], [false, true, 3]);

  // The goals: all done, and the road is open. Each of them counts, and being packed isn't enough
  const all: Trip = { ...runs, packed: true };
  assert(milestones(all).every((m) => m.done) && allDone(all) && roadOpen(all) && canFinish(all) && !hasOpened(all));
  for (const part of [{ packed: false }, { kettle: false }, { fueled: false }]) assert(!roadOpen({ ...all, ...part }) && !canRide({ ...all, ...part }, 5), 'not without each of them');
  assert(townWaits(all, 'road') === 'fuel', "Dad's call about the fuel comes before the road");
  // Then the road leads on to Burns
  assert(!endOfTheRoad(all) && !waitsForTown(all, 5) && canRide(all, 5));
  const onward = ride({ ...all, opened: true }, 5)!;
  assert.deepEqual([onward.town, onward.packed, onward.opened, onward.stops.length, hasOpened({ ...onward, town: BEND })], [5, false, false, BEND + 1, true]);
  assert.deepEqual([home, built, on, slept, runs].map((t) => milestones(t)[1].done), [false, false, false, false, true]);
  // It comes along on the ride, bubbling or not
  const there = ride({ ...all, brewing: runs.half, jars: 2 }, 5)!;
  assert.deepEqual([there.still, there.fueled, there.jars, stillState(there)], [true, true, 2, 'ready']);

  // Saves: whole while the town is open, nothing from before it, and nothing that can't be
  const as = (t: Trip) => ({ ...t, at: campOf(t).start });
  const keep = (t: object) => { const { still, brewing, fueled, jars } = readTrip(JSON.parse(JSON.stringify(t)))!; return [still, brewing, fueled, jars]; };
  assert.deepEqual([keep(as(built)), keep(as(on)), keep(as({ ...runs, jars: 3 }))], [[true, null, false, 0], [true, on.half, false, 0], [true, null, true, 3]]);
  assert.deepEqual(readCode(makeCode(as({ ...runs, jars: 3 }))), as({ ...runs, jars: 3 }));
  const { still: _s, brewing: _b, fueled: _f, jars: _j, ...older } = as(home);
  assert.deepEqual([keep(older), readTrip(older)!.kettle], [[false, null, false, 0], true]);
  assert.deepEqual([keep({ ...as(runs), kettle: false }), keep({ ...as(on), brewing: 99, jars: 4 }), keep({ ...as(runs), brewing: 'x', jars: 9 })], [[false, null, false, 0], [true, null, false, 0], [true, null, true, 0]]);
  const early = readTrip({ ...runs, town: 5, reached: 5, jars: 2, calls: { ...runs.calls, fuel: HEARD } })!;
  assert.deepEqual([keep(early), early.kettle, early.calls.fuel], [[true, null, true, 2], true, HEARD], 'after a practice link in a closed town it is all still yours');

  // The words fit, and nothing gives it away before it's built
  const { WAITS, need, OFFER, title, GIVE } = KETTLE_WORDS;
  const { CARD, HELLO, BREWING, POUR, RUNS, title: _t, ...strips } = STILL_WORDS;
  const { FIRST, FIRST_SHORT, SHORT, FULL, ...rest } = strips;
  for (const w of [OFFER, FIRST, FIRST_SHORT, SHORT, FULL, ...HELLO, ...POUR]) assert(w.length <= 106, `too long to stand beside her: ${w}`);
  const { running } = LOOKS[BEND].camp;
  const chatter = Object.values(running!).flatMap((who) => Object.values(who as Record<string, string[]>).flat());
  for (const w of [WAITS, need(0), need(2), ...BREWING, ...Object.values(rest), ...chatter, LOOKS[BEND].camp.bike(runs), LOOKS[BEND].camp.car!.about(runs)]) assert(w.length <= 125, `too long: ${w}`);
  const before = LOOKS[BEND];
  const calls = ALL_CALLS.filter((id) => id !== 'fuel').map((id) => JSON.stringify(callFor(id)));
  for (const w of [WAITS, need(0), need(2), OFFER, title, GIVE, ...calls, before.camp.bike(home), before.camp.car!.about(home), ...[before.camp.moose, before.camp.cumin, before.camp.wren].flatMap((who) => Object.values(who!).flat()), ...(before.mechanic as { found: string[] }).found, ...TALKS.filter((k) => !k.still).map((k) => JSON.stringify(k)), ...Object.entries(NOT_YET).filter(([k]) => !k.includes('fuel')).map(([, w]) => w)]) assert(!/\b(a|the) still\b|distill|moonshine|ethanol|eats beans/i.test(w), `gives it away: ${w}`);
  assert(nextTalk(home, 'wren', wrenTalk.TALKS)!.id !== 'still' && [...Array(20)].reduce<string[]>((l, _, i) => { const k = nextTalk({ ...built, half: i, friends: { ...built.friends, wren: { ...built.friends.wren, heard: l } } }, 'wren', wrenTalk.TALKS)!; return [...l, k.id]; }, []).includes('still'));
}
// ---- Burns' dance hall: act like one of them ----
{
  const at = (x: number, y: number) => y * 9 + x;
  const SIDE = 0;
  /** A floor of 7 by 5 with a room around it, and dancers where you say as the song starts. */
  const hall = (dancers: [number, number][] = [], more: Partial<Raid> = {}, song = SIDE): Raid => {
    const tiles = Array.from({ length: 108 }, (_, i) => { const [x, y] = [i % 9, Math.floor(i / 9)]; return y === 11 ? 'E' : !x || x === 8 || !y ? '#' : y >= 3 && y <= 7 ? '=' : '.'; }) as Raid['tiles'];
    tiles[at(1, 9)] = 'j';
    return { ...empty(), site: 'dance', tiles, dance: { song, beat: 0, inStep: false }, at: { x: 4, y: 8 }, zombies: dancers.map(([x, y], i) => ({ ...zombie(x, y), id: i + 1, dances: true as const, slot: { x, y } })), ...more };
  };
  for (const song of SONGS) {
    assert(song.length === 6 && song.filter((b) => b === '*').length === 2, 'six steps, two of them claps');
    for (const [a, b] of [['N', 'S'], ['E', 'W']]) assert.equal(song.filter((o) => o === a).length, song.filter((o) => o === b).length, 'and it ends where it began');
  }
  // Everybody does it at once, and after a whole song they're back
  {
    const r = hall([[2, 4], [4, 5]]);
    const seen = [r.zombies[0].at.x];
    for (let i = 0; i < 6; i++) act(r, '.'), seen.push(r.zombies[0].at.x);
    assert.deepEqual([seen, r.dance!.beat, r.zombies[1].at], [[2, 3, 4, 4, 3, 2, 2], 0, { x: 4, y: 5 }]);
  }
  // In step right beside one, and nobody minds, by the button or by a swipe. Out of step it does, and it was red
  for (const a of [DANCE, 'E'] as const) {
    const r = hall([[3, 4]], { at: { x: 3, y: 5 } });
    assert.deepEqual([unminded(r), wayAhead(r)], [[at(4, 5)], [{ x: 4, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 5 }, { x: 4, y: 5 }]], 'and you see where it takes you');
    assert(!act(r, a).length && same(r.at, { x: 4, y: 5 }) && same(r.zombies[0].at, { x: 4, y: 4 }) && r.dance!.inStep);
  }
  {
    const r = hall([[3, 4]], { at: { x: 4, y: 6 } });
    assert(minds(r, r.zombies[0]).includes(at(4, 5)) && watched(r, r.zombies[0]).includes(at(4, 5)));
    assert(act(r, 'N').some((e) => e.t === 'spotted') && r.zombies[0].mood === 'chase');
  }
  // Two steps off is fine, whatever you do
  {
    const r = hall([[3, 4]], { at: { x: 4, y: 6 } });
    assert(!act(r, '.').length);
  }
  // On a clap you can go any way, right past them. But not hit one
  {
    const clap = { song: SIDE, beat: 2, inStep: false };
    const r = hall([], { zombies: hall([[2, 4]]).zombies.map((z) => ({ ...z, at: { x: 4, y: 4 } })), dance: { ...clap }, at: { x: 4, y: 6 } });
    assert(dancing(r, r.zombies[0]) && !minds(r, r.zombies[0]).length && unminded(r).length === 5);
    assert(!act(r, 'N').length && same(r.at, { x: 4, y: 5 }));
    const two = hall([], { zombies: hall([[2, 4], [3, 5]]).zombies.map((z, i) => ({ ...z, at: { x: 4 + i, y: 4 + i }, hp: 3 })), dance: { ...clap }, at: { x: 4, y: 5 } });
    act(two, 'N');
    assert.equal(two.zombies.find((z) => z.id === 2)!.mood, 'chase', 'the one beside you minds a hit');
  }
  // Up against a wall you stamp, and that counts
  {
    const r = hall([[2, 4]], { at: { x: 7, y: 5 } });
    r.zombies.push({ ...zombie(7, 4), id: 9, dances: true, slot: { x: 7, y: 4 } });
    assert.deepEqual(unminded(r), [at(7, 5)]);
    assert.deepEqual(act(r, DANCE).map((e) => e.t), ['stamped']);
    assert(same(r.at, { x: 7, y: 5 }) && r.dance!.inStep);
  }
  // Only on the floor
  assert(!canDance(hall()) && canDance(hall([], { at: { x: 4, y: 7 } })) && isStep(hall([], {}, 1), 'N') && !isStep(hall(), 'E'), 'stepping onto it with them counts');
  {
    const r = hall();
    act(r, DANCE);
    assert.equal(r.turn, 0, 'elsewhere the button does nothing');
  }
  // One who loses you goes back to the line, and from then on does the steps
  {
    const r = hall([[2, 4], [4, 4]]);
    r.zombies[0] = { ...r.zombies[0], at: { x: 6, y: 9 } };
    delete r.zombies[0].slot;
    r.tiles[at(1, 10)] = 'H';
    r.at = { x: 1, y: 10 };
    for (let i = 0; i < 25; i++) act(r, '.');
    assert(r.zombies.every((z) => dancing(r, z)));
  }
  // The jukebox: a scrap puts on the next song, from its first step, and nobody minds you that turn
  {
    const r = hall([[2, 4]], { at: { x: 1, y: 8 } });
    assert(act(r, 'S').some((e) => e.t === 'nocoin') && r.dance!.song === SIDE, 'not without one');
    r.bag = ['scrap', 'scrap'];
    assert(act(r, 'S').some((e) => e.t === 'song'));
    assert.deepEqual([r.bag, r.dance!.song, r.dance!.beat, [0, 1, 2].map((n) => beatAt(r, n))], [['scrap'], 1, 0, ['N', 'N', '*']]);
    assert(dancing(r, r.zombies[0]), 'and they all know it');
  }
  // Over the music, only those near a bottle hear it
  {
    const r = hall([[2, 4], [5, 4]], { at: { x: 2, y: 8 }, bottles: 1 });
    act(r, `t${at(1, 6)}`);
    assert.deepEqual(r.zombies.map((z) => z.mood), ['curious', 'calm']);
  }
  // The key takes no room, and the rod can't get it
  {
    const r = newRaid({ seed: 3, night: false, hungry: false, tier: 1, site: 'dance', carkey: true, kit: { bottles: 0, hits: 0, room: 0, hearts: 0, rod: 3 } });
    const q = spot(r.tiles.indexOf('q'));
    Object.assign(r, { zombies: [], bag: Array(5).fill('parts'), at: { x: q.x, y: q.y + 1 } });
    assert(!canCast(r, q));
    act(r, 'N');
    assert(r.gotCarKey && r.bag.length === 5);
  }
  // The words fit, and give nothing away
  const { HINT, STAMPED, MOOSE, CUMIN, ASK, ...lines } = HALL;
  const strip = [...Object.values(lines), ...Object.values(HINT), ...STAMPED, ASK.broke, ...Object.values(MOOSE), ...Object.values(CUMIN)];
  for (const text of strip) assert(text.length <= 125, `too long: ${text}`);
  for (const song of SONG_TITLES) assert(song.length <= 12, 'there is room for it beside the steps');
  assert.equal(SONG_TITLES.length, SONGS.length);
  for (const text of [...strip, ...Object.values(DANCE_CARD), CARKEY.name, CARKEY.about, CARKEY.note]) assert(!/batter|charg|solar|panel|power|farm|won't start/i.test(text), `gives it away: ${text}`);
}

// ---- Burns' solar farm: shade by day, warmth by night ----
{
  // One row across, its control on the left, its box on the right, and a second box further down
  const at = (x: number, y: number) => y * 9 + x;
  const farm = (night: boolean, more: Partial<Raid> = {}): Raid => {
    const tiles = Array.from({ length: 108 }, (_, i) => (i >= 99 ? 'E' : ',')) as Raid['tiles'];
    for (const [x, y, t] of [[1, 4, 'w'], [2, 4, 'a'], [3, 4, 'a'], [4, 4, 'a'], [5, 4, 'h'], [1, 8, 'w'], [2, 8, 'a'], [3, 8, 'a'], [4, 8, 'a'], [5, 8, 'h']] as const) tiles[at(x, y)] = t;
    const rack = (id: number, y: number, on: boolean) => ({ id, at: { x: 1, y }, panels: [2, 3, 4].map((x) => at(x, y)), box: { x: 5, y }, flat: true, side: 0 as const, on });
    return { ...empty(), site: 'farm', night, tiles, racks: [rack(0, 4, night), rack(1, 8, night)], at: { x: 0, y: 4 }, zombies: [], ...more };
  };
  const dozer = (x: number, y: number, rack = 0) => zombie(x, y, { bed: { x, y }, rack });

  // Dozing, it only notices you right beside it, on any side
  for (const night of [false, true]) {
    const r = farm(night, { zombies: [dozer(3, 3)] });
    assert.deepEqual(watched(r, r.zombies[0]).sort((a, b) => a - b), [at(3, 2), at(2, 3), at(4, 3)]);
    r.at = { x: 3, y: 1 };
    assert(!act(r, '.').some((e) => e.t === 'spotted') && act(r, 'S').some((e) => e.t === 'spotted'), 'two steps off is fine, one is not');
  }
  // The shade moves over, and they go along: a turn to notice, one under the panels, and there. It says so beforehand
  {
    const r = farm(false, { zombies: [dozer(3, 3), dozer(4, 3)] });
    const [k] = r.racks;
    assert.deepEqual([shadeOf(k), shadeOf(k, 1)], [[2, 3, 4].map((x) => at(x, 3)), [2, 3, 4].map((x) => at(x, 5))]);
    const told = wouldMove(r, k);
    assert.deepEqual([told.map((o) => o.to), k.side, r.zombies[0].at], [[{ x: 3, y: 5 }, { x: 4, y: 5 }], 0, { x: 3, y: 3 }], 'and asking changes nothing');
    assert.deepEqual(act(r, 'E').map((e) => e.t), ['tilted']);
    const path = [r.zombies[0].at.y];
    for (let i = 0; i < 3; i++) act(r, '.'), path.push(r.zombies[0].at.y);
    assert.deepEqual([path, r.turn, k.side], [[3, 4, 5, 5], 4, 1]);
    assert(r.zombies.every((z, i) => same(z.at, told[i].to!) && inBed(z)));
    for (let i = 0; i < 30; i++) act(r, '.');
    assert(r.zombies.every(inBed), 'and it stays that way');
  }
  // A noise gets them up, and once that's over they go back to the shade
  {
    const r = farm(false, { zombies: [dozer(3, 3)], at: { x: 8, y: 10 }, bottles: 1 });
    act(r, `t${at(8, 7)}`);
    assert(!dozing(r.zombies[0]) && r.zombies[0].mood === 'curious');
    for (let i = 0; i < 60; i++) act(r, '.');
    assert(inBed(r.zombies[0]));
  }
  // By night: off with one box, and they go to the other. The last one off, and they are up. On again, and they come
  {
    const r = farm(true, { zombies: [dozer(5, 3), dozer(6, 3)] });
    assert(lit(r, { x: 6, y: 9 }) && !lit(r, { x: 8, y: 9 }), 'a box that is on lights up what is around it');
    const told = wouldMove(r, r.racks[0]);
    assert(told.length === 2 && told.every((o) => warmOf(r, r.racks[1]).includes(idx(o.to!))));
    assert.deepEqual(act(r, 'E').map((e) => e.t), ['boxoff']);
    assert(r.zombies.every((z, i) => same(z.bed!, told[i].to!)));
    for (let i = 0; i < 20; i++) act(r, '.');
    assert(r.zombies.every((z) => inBed(z) && z.rack === 1));
    r.at = { x: 0, y: 8 };
    assert.deepEqual(wouldMove(r, r.racks[1]).map((o) => o.to), [undefined, undefined]);
    assert.deepEqual(act(r, 'E').map((e) => e.t), ['boxoff', 'allcold']);
    assert(!r.zombies.some(dozing), 'with nowhere warm, they are up');
    assert.deepEqual(act(r, 'E').map((e) => e.t), ['boxon']);
    assert(r.zombies.every((z) => z.bed && z.rack === 1));
  }
  // The panel takes no room, and the rod can't get it
  {
    const seed = 3;
    const r = newRaid({ seed, night: false, hungry: false, tier: 1, site: 'farm', panel: true, kit: { bottles: 0, hits: 0, room: 0, hearts: 0, rod: 3 } });
    const door = r.tiles.indexOf('d');
    r.zombies = [];
    r.bag = ['parts', 'parts', 'parts', 'parts', 'parts'];
    r.at = { x: door % 9, y: 3 };
    r.tiles[door + 18] = ',';
    assert(!canCast(r, { x: door % 9, y: 0 }));
    r.at = { x: door % 9, y: 1 };
    act(r, 'N');
    assert(r.gotPanel && r.bag.length === 5);
  }
  // The words fit, and give nothing away
  const { HINT, ABOUT, BOX, TILTED, OFF, MOOSE, CUMIN, ...lines } = FARM;
  const strip = [...Object.values(lines), ...Object.values(HINT), ...Object.values(ABOUT), ...Object.values(BOX), ...TILTED, ...OFF];
  for (const text of strip) assert(text.length <= 125, `too long: ${text}`);
  for (const [says, time] of [[TILTED, 'day'], [OFF, 'night']] as const) for (const a of says) for (const b of [MOOSE[time], CUMIN[time]]) assert(a.length + b.length < 160, `too long together: ${a} ${b}`);
  for (const text of [...strip, ...Object.values(MOOSE), ...Object.values(CUMIN), ...Object.values(FARM_CARD), PANEL.name, PANEL.about, PANEL.note]) assert(!/batter|charg|\bcar\b|radio|won't start|sidecar/i.test(text), `gives it away: ${text}`);
}

// ---- Driving to the next town ----
{
  for (const [to, course] of Object.entries(COURSES)) {
    // The talk and the road go together
    const lines = LOOKS[Number(to)].ride!;
    assert.equal(course!.talks, lines.length, `the road to ${TOWNS[Number(to)].name} has a stretch for each line`);
    assert.equal(course!.from, lines.findIndex((l) => l.cue === { wind: 'bridge', puddles: 'rain', hedges: 'city', weeds: 'desert', mirages: 'melt', boxes: 'boxes' }[course!.trick]), 'the trick starts with its line');
    // Every line is said once, in order, whether on its own stretch or while you stand still
    const told = [...Array(stretches(course!)).keys()].flatMap((n) => [...Array(n === course!.stop?.line ? 1 + course!.stop.says : 1).keys()].map((i) => lineOn(course!, n) + i));
    assert.deepEqual(told, [...lines.keys()]);
    for (const n of Array(stretches(course!)).keys()) assert.equal(stretchOf(course!, lineOn(course!, n)), n);
    for (let seed = 0; seed < 300; seed++) {
      const road = layRoad(seed, course!);
      assert.deepEqual(layRoad(seed, course!), road, 'the same seed, the same road');
      assert(road.things.every((t, i) => !i || t.at >= road.things[i - 1].at), 'in order');
      assert.equal(road.things.filter((t) => t.kind === 'food' && !t.mirage).length, course!.food);
      assert.equal(road.things.filter((t) => t.kind === 'scrap').length, course!.scrap);
      for (const t of road.things) assert(t.at - lineAt(talkAt(road, t.at)) >= CLEAR, 'time to read each line first');
      for (const g of road.gusts) assert(g.from > trickAt(road) && !road.things.some((t) => !isLoot(t.kind) && t.at > g.from && t.at < g.from + 14), 'the wind only blows on the bridge, and you have a moment to feel it');

      assert.deepEqual([road.gusts, road.puddles, road.hedges, road.things.filter((t) => t.kind === 'weed'), road.things.filter((t) => t.mirage), road.things.filter((t) => t.drop)].map((l) => l.length > 0), ['wind', 'puddles', 'hedges', 'weeds', 'mirages', 'boxes'].map((t) => t === course!.trick), 'each ride has its own trick');
      for (const p of road.puddles) assert(p.from - lineAt(talkAt(road, p.from)) >= CLEAR && !road.things.some((t) => !isLoot(t.kind) && t.at > p.from - 25 && t.at < p.from), 'time to line up');
      for (const h of road.hedges) {
        assert(h.from - lineAt(talkAt(road, h.from)) >= CLEAR);
        assert(road.things.every((t) => t.at < h.from || t.at > h.to || (isLoot(t.kind) && Math.abs(t.x - gapAt(road, t.at)!.x) < 0.01)), 'only finds in the gap');
      }

      // There's a way through without a bump, for somebody who looks two seconds ahead and is no faster than a thumb
      const d = setOff();
      while (!d.over) {
        const next = road.things.slice(d.met).filter((t) => !isLoot(t.kind) && !t.mirage && t.at < d.at + 2 * SPEED);
        const row = next.filter((t) => t.at - next[0].at < 5);
        const free = [...Array(33).keys()].map((i) => (i - 16) * 0.05).filter((x) => row.every((t) => Math.abs(t.x - x) > REACH[t.kind] + 0.06));
        let goal = free.sort((a, b) => Math.abs(a - d.x) - Math.abs(b - d.x))[0] ?? d.x;
        const gap = gapAt(road, d.at + 7);
        if (gap) goal = gap.x;
        drive(d, road, 50, true, Math.max(-0.1, Math.min(0.1, goal - windAt(road, d.at) - d.aim)));
        if (d.stop === 'there') letThrough(d);
        assert(Math.abs(d.x) <= EDGE + 1e-9, 'it stays on the road');
      }
      assert.equal(d.bumps, 0, `a way through, with seed ${seed}`);
      assert.equal(rideMood(d), 'clean');

      // Someone who never steers bumps into plenty, and never owes anything
      const asleep = setOff();
      while (!asleep.over) {
        let had = asleep.haul.food + asleep.haul.scrap;
        for (const e of drive(asleep, road, 16, true)) {
          if (e.t === 'got') had++;
          if (e.t === 'bump') assert.equal(e.lost === null, had === 0), (had -= e.lost ? 1 : 0);
        }
        if (asleep.stop === 'there') letThrough(asleep);
        assert.equal(asleep.haul.food + asleep.haul.scrap, had, 'a bump costs one thing at most');
        assert(asleep.haul.food >= 0 && asleep.haul.scrap >= 0);
      }
    }
  }

  // Tumbleweeds, on the way to Bend: steer for where each one just was, and it misses you
  {
    let [behind, ahead, still, weeds] = [0, 0, 0, 0];
    for (let seed = 0; seed < 300; seed++) {
      const road = layRoad(seed, COURSES[4]!);
      const all = road.things.filter((t) => t.kind === 'weed');
      weeds += all.length;
      all.forEach((t, i) => {
        assert(t.at > trickAt(road));
        assert(Math.sign(t.x) === Math.sign(t.drift), 'past the middle as you get there');
        assert(Math.abs(where(t, t.at - 2 * SPEED)) > 1.2 && Math.sign(where(t, t.at - 2 * SPEED)) !== Math.sign(t.x), 'two seconds before, it still has the whole road to cross');
        assert(Math.abs(where(t, t.at - 2 * SPEED) - where(t, t.at)) > 5 * 0.007 * 2 * SPEED * 0.8, 'nothing like a zombie');
        assert(i < 2 || new Set(all.slice(i - 2, i + 1).map((o) => Math.sign(o.drift))).size > 1, 'never three the same way');
      });
      assert(!road.things.some((t) => t.kind === 'zombie' && t.at > trickAt(road)));
      // Each one by itself, for somebody in the middle who makes up their mind a second before
      const hits = (goal: (t: (typeof all)[number]) => number) => all.filter((t) => {
        const d = { ...setOff(), at: t.at - SPEED, speed: 1 };
        const only = { ...road, things: [t] };
        const to = Math.max(-EDGE, Math.min(EDGE, goal(t)));
        while (!d.met) drive(d, only, 16, true, Math.max(-0.04, Math.min(0.04, to - d.aim)));
        return d.bumps > 0;
      }).length;
      behind += hits((t) => where(t, t.at - SPEED));
      ahead += hits((t) => -where(t, t.at - SPEED));
      still += hits(() => 0);
    }
    assert.equal(behind, 0, 'where it just was is always free');
    assert(ahead > weeds * 0.5, `getting out of its way the wrong way mostly fails: ${ahead} of ${weeds}`);
    assert(still > weeds * 0.25, `staying in the middle isn't enough: ${still} of ${weeds}`);
  }

  // Mirages, on the way to Burns: only what has a shadow is real
  {
    const course = COURSES[5]!;
    let walls = 0;
    for (let seed = 0; seed < 300; seed++) {
      const road = layRoad(seed, course);
      assert(road.things.every((t) => casts(t) === !t.mirage), 'real things cast a shadow, and mirages never do');
      const fake = road.things.filter((t) => t.mirage);
      assert(fake.every((t) => t.at > trickAt(road) && t.kind !== 'scrap'));
      for (const kind of ['hole', 'wreck', 'zombie'] as const) assert(road.things.some((t) => t.kind === kind && casts(t)), `${kind}: a real one on the way`);
      const snacks = fake.filter((t) => t.kind === 'food').length;
      assert(snacks === 3);
      // Row by row: whatever is real leaves a lane free, and some rows have no way around
      const rows = Map.groupBy(road.things.filter((t) => t.at > trickAt(road)), (t) => t.at);
      assert.equal(rows.size, 4 * (stretches(road) - stretchOf(road, road.from)));
      for (const row of rows.values()) {
        const lanes = row.filter((t) => !isLoot(t.kind));
        assert(lanes.filter(casts).length < 3);
        if (lanes.length < 3) continue;
        walls++;
        assert.equal(lanes.filter(casts).length, 2, 'straight through the one without a shadow');
      }
      for (let n = stretchOf(road, road.from); n < stretches(road); n++) assert([...rows].some(([at, row]) => talkAt(road, at) === n && row.filter((t) => !isLoot(t.kind)).length === 3), 'each stretch has one of those');

      // Going for every find, real or not, never costs a bump, and a mirage changes nothing
      const d = setOff();
      let through = 0;
      while (!d.over) {
        const next = road.things.slice(d.met).filter((t) => t.at < d.at + 2 * SPEED);
        const row = next.filter((t) => t.at - next[0].at < 5);
        const real = row.filter((t) => !isLoot(t.kind) && casts(t));
        const free = [...Array(33).keys()].map((i) => (i - 16) * 0.05).filter((x) => real.every((t) => Math.abs(t.x - x) > REACH[t.kind] + 0.06));
        const snack = row.find((t) => t.mirage && isLoot(t.kind)) ?? row.find((t) => isLoot(t.kind));
        const goal = snack ? snack.x : free.sort((a, b) => Math.abs(a - d.x) - Math.abs(b - d.x))[0] ?? d.x;
        const before = { ...d.haul };
        const ev = drive(d, road, 50, true, Math.max(-0.1, Math.min(0.1, goal - d.aim)));
        if (ev.length && ev.every((e) => e.t === 'through')) assert.deepEqual(d.haul, before);
        through += ev.filter((e) => e.t === 'through').length;
        if (d.stop === 'there') letThrough(d);
      }
      assert.deepEqual([d.bumps, d.fooled], [0, 3], `seed ${seed}: harmless`);
      assert(through >= 3);
    }
    assert(walls >= 300 * 4);

    // You have to stop for him. With your thumb down it rolls up to him and no further, and lifting it a little early counts too
    const road = layRoad(3, course);
    const halt = road.halt!;
    assert(!road.things.some((t) => talkAt(road, t.at) === course.stop!.line), 'nothing else in the way there');
    const pushy = { ...setOff(), at: halt - 100, speed: 1, met: road.things.length };
    const ev = [...Array(600)].flatMap(() => drive(pushy, road, 16, true));
    assert.deepEqual([ev, pushy.at, pushy.speed, pushy.stop], [[{ t: 'halt' }], halt, 0, 'there']);
    const early = { ...setOff(), at: halt - 60, speed: 1, met: road.things.length };
    for (let i = 0; i < 100; i++) drive(early, road, 16, false);
    assert(early.stop === 'ahead' && early.at < halt - CLOSE, 'too far off: you can drive on up to him');
    for (let i = 0; i < 400 && early.stop === 'ahead'; i++) drive(early, road, 16, early.at < halt - CLOSE);
    assert(early.stop === 'there' && early.at < halt && !early.speed);
    letThrough(pushy);
    for (let i = 0; i < 100; i++) drive(pushy, road, 16, true);
    assert(pushy.at > halt + 20 && pushy.stop === 'done', 'and then the road is yours');
  }

  // Lift your thumb, and it all stands still: the car, the zombies and the wind
  const road = layRoad(3, COURSES[2]!);
  const d = setOff();
  for (let i = 0; i < 300; i++) drive(d, road, 16, true);
  const rolled = d.at;
  while (d.speed) drive(d, road, 16, false);
  assert(d.at - rolled < 8, 'it stops within a few meters');
  const parked = structuredClone(d);
  for (let i = 0; i < 1000; i++) assert.deepEqual(drive(d, road, 100, false, 0.3), []);
  assert.deepEqual(d, parked);
  const z = road.things.find((t) => t.kind === 'zombie')!;
  assert.equal(where(z, z.at), z.x);
  // Slowly into something costs nothing
  const n = road.things.findIndex((t) => t.kind === 'wreck');
  // In a puddle your steering does next to nothing, and it works again after
  const wet = layRoad(3, COURSES[1]!);
  const p = wet.puddles[0];
  const rider = { ...setOff(), at: p.from + 0.1, speed: 1, met: wet.things.length };
  while (inPuddle(wet, rider.at)) drive(rider, wet, 16, true, 0.1);
  assert(Math.abs(rider.x) < 0.2 && Math.abs(rider.aim - rider.x) < 0.4, `straight on: ${rider.x}`);
  // Leaning into a hedge costs one thing, then nothing for a while, and never puts you outside the gap
  const green = layRoad(3, COURSES[3]!);
  const h = green.hedges[0];
  const car = { ...setOff(), at: h.from + 30, speed: 1, met: green.things.length, haul: { food: 2, scrap: 0 } };
  let bumps = 0;
  while (car.at < h.from + 60) {
    bumps += drive(car, green, 16, true, 0.1).filter((e) => e.t === 'bump').length;
    const gap = gapAt(green, car.at)!;
    assert(Math.abs(car.x - gap.x) <= gap.half + 1e-9);
  }
  assert.deepEqual([bumps, car.haul.food], [1, 1]);
  const slow = { ...setOff(), at: road.things[n].at - 0.5, x: road.things[n].x, aim: road.things[n].x, met: n, haul: { food: 2, scrap: 0 } };
  assert.equal(drive(slow, road, 250, true)[0]?.t, 'gentle');
  assert.deepEqual([slow.bumps, slow.haul.food], [0, 2]);

  const t = newTrip(0, 'Riley', 1);
  const there = unload(t, { ...setOff(), haul: { food: 2, scrap: 3 } });
  assert.deepEqual([there.stash.food, there.stash.scrap, there.foundFood], [t.stash.food + 2, t.stash.scrap + 3, true]);
  assert.deepEqual(unload(t, setOff()), { stash: t.stash, foundFood: t.foundFood }, 'skipping right away changes nothing');
}
// ---- Boise: boxes on parachutes, and a camp in a potato ----
{
  const BOISE = TOWNS.findIndex((t) => t.name === 'Boise');
  const course = COURSES[BOISE]!;
  // Each one shows four seconds before you get there, is down a second and a half before, and always leaves a lane free. What's in the free lane is food
  let [hits, rows] = [0, 0];
  for (let seed = 0; seed < 300; seed++) {
    const road = layRoad(seed, course);
    const drops = road.things.filter((t) => t.drop);
    assert(drops.every((t) => t.at > trickAt(road) && falling(t, t.at - 4 * SPEED) === 0 && falling(t, t.at - 3 * SPEED) > 0.1 && falling(t, t.at - 1.5 * SPEED) === 1));
    assert(!road.things.some((t) => t.kind === 'box' && !t.drop) && road.things.filter((t) => t.kind === 'food' && t.at > trickAt(road)).every((t) => t.drop || talkAt(road, t.at) > course.rider!));
    for (const row of Map.groupBy(drops, (t) => t.at).values()) {
      const boxes = row.filter((t) => t.kind === 'box');
      const free = LANES.filter((x) => boxes.every((t) => Math.abs(t.x - x) > REACH.box + 0.06));
      assert(boxes.length > 0 && free.length > 0, 'always a way around');
      for (const t of row) if (t.kind === 'food') assert(free.some((x) => Math.abs(x - t.x) < 0.1), 'and the food is in it');
      rows++;
    }
    // He gets out on the side he's nearer to, and never comes back into your way
    for (const t of drops) if (t.kind === 'box') assert(beaverAt(t, t.at - 1.5 * SPEED) === t.x && Math.sign(beaverAt(t, t.at) - t.x) === t.drop && Math.sign(t.x) !== -t.drop! || Math.abs(t.x) < 0.1);
    // Whoever stays in one lane gets hit, in every lane
    for (const x of LANES) {
      const d = { ...setOff(), x, aim: x };
      while (!d.over) drive(d, { ...road, things: road.things.filter((t) => t.kind === 'box') }, 50, true);
      hits += d.bumps;
      assert(d.rider, 'and the last one comes along, whoever you are');
    }
    // The last one: once, on the roof, wherever you steer, and it costs nothing
    const roof = road.roof!;
    assert(talkAt(road, roof) === course.rider && !road.things.some((t) => talkAt(road, t.at) === course.rider), 'with the road to itself');
    for (const x of [-EDGE, 0, EDGE]) {
      const d = { ...setOff(), at: roof - 100, x, aim: x, speed: 1, met: road.things.filter((t) => t.at < roof).length, haul: { food: 1, scrap: 1 } };
      const ev = [...Array(300)].flatMap(() => (d.at < roof + 20 ? drive(d, road, 16, true) : []));
      assert.deepEqual([ev, d.haul, d.bumps, d.rider], [[{ t: 'rider' }], { food: 1, scrap: 1 }, 0, true]);
    }
    assert(roofing(road, roof - 130) === 0 && roofing(road, roof) === 1);
  }
  assert(hits > rows * 0.6, `staying put doesn't work: ${hits} hits for ${rows} rows`);

  // The potato: three tiles, its door at the front, and the fire and the bike near it. Nothing you use is behind it
  for (let seed = 0; seed < 300; seed++) {
    const c = campOf({ seed, town: BOISE });
    const door = c.cells.indexOf('tent');
    assert.deepEqual([c.cells[door - 1], c.cells[door + 1], c.cells[door - c.w], c.cells[door + c.w], c.cells.filter((t) => t === 'spud').length], ['spud', 'spud', 'tree', null, 2]);
    assert(reachable(c).has(door + c.w) && bikeOff(c) < 2.3 && c.cells.includes('fire') && c.back, 'you can walk up to it, and everything came along');
    for (const i of [door - 1, door + 1]) assert(![ 'bike', 'radio', 'fire' ].includes(c.cells[i - c.w] ?? ''));
  }
  for (const [town, { potato }] of TOWNS.entries()) if (!potato) assert(!campOf({ seed: 3, town }).cells.includes('spud'));

  // Moose won't sleep in a vegetable: until the first morning, and that morning he has
  const t: Trip = { ...newTrip(0, 'A', 5), town: BOISE, reached: BOISE, moose: WON_OVER, stash: { food: 20, scrap: 0, parts: 0 } };
  assert(firstNight(t) && !firstMorning(t));
  const woke = t.half % 2 ? sleep(t)! : sleep(sleep(t)!)!;
  assert(!firstNight(woke) && firstMorning(woke) && !firstMorning(sleep(woke)!) && !firstNight(sleep(woke)!));
  // What can't be done yet stays blocked kindly, and a real trip can't get here at all
  assert(TOWNS[BOISE].closed && !roadOpen(t) && !canFinish(t) && milestones(t).every((m) => !m.done));
  const { camp, ride: way, arrive, pitch } = LOOKS[BOISE];
  const { settle, fresh, dawn } = camp;
  const says = [...way!.map((l) => l.text('M'.repeat(12), t)), arrive, camp.bike(t), camp.car!.about(t), ...[0, 1, 2, 3, 4, 5].map((half) => camp.radio({ ...t, name: 'M'.repeat(12), half })), ...[camp.moose!, fresh!, camp.cumin!].flatMap((by) => Object.values(by).flat() as string[]), ...dawn!.moose, ...camp.wren!.day, ...camp.wren!.night, AFTER_DRIVE.rider];
  for (const text of says) assert(text.length <= 125, `too long: ${text}`);
  for (const text of [settle.enter, settle.look!, settle.seen!, settle.camp, dawn!.wake]) assert(text.length <= 105, `too long: ${text}`);
  // On the map in Burns already, where the car not starting is a surprise. And the launcher is one here
  assert(pitch && !GIVEAWAY.test(pitch));
  for (const text of [...says, JSON.stringify(callFor(goalsCall(BOISE)))]) assert(!/launch|cannon|hood/i.test(text), `gives it away: ${text}`);
}

// ---- Nobody at camp is ever boxed in ----
// Seats everyone the way Camp.ts does, in every way they can be there together, and then walks from where you are
{
  const same = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y;
  type Who = Partial<Record<'moose' | 'cumin' | 'book' | 'wren' | 'workbench' | 'still' | 'tape', Spot>>;
  /** `mode`: Moose on a tile of his own (on his book or not), in the basket with the book out, or off it all, in the basket or the car. */
  const seated = (c: Camp, town: number, you: Spot, level: number, mode: 'open' | 'book' | 'away', near: number): Who => {
    const free = keepBack(c);
    const who: Who = {};
    const need = <T>(s: T | null) => (assert(s, `${TOWNS[town].name}: there's a place for everybody`), s);
    if (mode !== 'away') who[mode === 'open' ? 'moose' : 'book'] = need(seat(free, you, level));
    if (town > 1) {
      who.cumin = need(dogSeat(free, you, who.moose ?? who.book ?? null));
      if (near) who.moose = sitBy(free, you, who.cumin, who.moose!, near);
    }
    const others = Object.values(who);
    if (town > 2) who.wren = benchAt(free, you, others);
    if (c.back) Object.assign(who, { workbench: need(workbenchAt(free, you, who.wren!, others)), still: c.back });
    if (TOWNS[town].raids.includes('video')) who.tape = need(tapeAt(free, you, who.wren!, [...others, who.workbench!]));
    return who;
  };
  let hidden = 0;
  let behind = 0; // the still, where only a head shows too
  let sets = 0;
  for (const [town, { name }] of TOWNS.entries())
    for (let seed = 0; seed < 30; seed++) {
      const c = campOf({ seed, town });
      const open = c.cells.flatMap((t, i) => (t || i === (c.back ? c.back.y * c.w + c.back.x : -1) ? [] : [{ x: i % c.w, y: Math.floor(i / c.w) }]));
      const ways: [number, 'open' | 'book' | 'away', number][] = [[1, 'away', 0]];
      for (const level of [1, 2, 3]) {
        for (const near of town > 1 ? [0, 1, 2, 3] : [0]) ways.push([level, 'open', near]);
        if (town > 2) ways.push([level, 'book', 0]);
      }
      for (const you of [c.start, open[(seed * 13 + 5) % open.length]])
        for (const [level, mode, near] of ways) {
          const who = seated(c, town, you, level, mode, near);
          const all = Object.values(who);
          const full: Camp = { ...c, start: you, cells: c.cells.map((t, i) => (all.some((s) => s.y * c.w + s.x === i) ? 'stump' : t)) };
          const can = reachable(full);
          const near1 = (s: Spot) => DIRS.some((d) => can.has((s.y + STEP[d].y) * c.w + s.x + STEP[d].x));
          const where = `${name}, camp ${seed}, you at ${you.x},${you.y}, Moose at level ${level}, ${mode}, ${near} near`;
          for (const [one, s] of Object.entries(who)) {
            assert(near1(s), `${where}: you can walk up to the ${one}`);
            assert(!same(s, you) && !thingAt(c, s) && all.filter((o) => same(o, s)).length === 1, `${where}: the ${one} has a tile alone`);
          }
          assert(full.cells.every((t, i) => (t ? !isUsable(t) || near1({ x: i % c.w, y: Math.floor(i / c.w) }) : can.has(i))), `${where}: and everything else is in reach`);
          sets++;
          if (who.wren && thingAt(c, { x: who.wren.x, y: who.wren.y + 1 }) === 'car') hidden++;
          if (c.back && [who.moose, who.cumin, who.wren].some((s) => s && s.x === c.back!.x && s.y + 1 === c.back!.y)) behind++;
        }
    }
  assert(hidden < sets * 0.03, `Wren is hardly ever half hidden behind the car: ${hidden} of ${sets}`);

  // ---- Found in the rehearsal for the whole playtest ----
  assert(behind < sets * 0.02, `and hardly anybody is half hidden behind the still: ${behind} of ${sets}`);
  // Dad's star lady can only have seen you once you've been out at night
  const nights = (t: Trip) => [0, 1, 2, 3, 4, 5, 6, 7].map((n) => LOOKS[4].camp.radio({ ...t, half: n * 2 + 1 }));
  const inBend: Trip = { ...newTrip(4, 'Riley', 5), town: 4, reached: 4 };
  assert(!nights(inBend).some((s) => /star lady saw you/.test(s)) && nights({ ...inBend, won: { video: 1 } }).some((s) => /star lady saw you/.test(s)));
  // Nobody says what stopped being true: that Dad can't hear you, that there's no car yet, or that there are trees around the barn
  for (const [id, last] of [['radio', 1], ['driver', 1], ['squirrel', 4]] as const) {
    const only = TALKS.filter((k) => k.id === id);
    for (let town = 0; town < 7; town++) assert.equal(!!nextTalk({ ...newTrip(4, 'Riley', 5), town, reached: town, moose: 3, half: 2 }, 'moose', only), town <= last, `${id} in town ${town}`);
  }
}
// ---- The overdue tape, in Bend ----
{
  const BEND = TOWNS.findIndex((t) => t.raids.includes('video'));
  const t: Trip = { ...newTrip(0, 'A', 5), town: BEND, reached: BEND, stops: [null, null, null, { half: 60, raids: 30 }], half: 61 };
  const won = { ...t, won: { video: 1 } };
  assert(!hasTape(t) && hasTape(won) && TOWNS.every((_, town) => hasTape({ ...won, town }) === (town === BEND)), "it's there once you've been, and only there");
  let last = 0;
  for (let half = 61; half < 61 + 2 * 39; half++) {
    const fee = lateFee(daysLate({ ...won, half }))!;
    assert(half === 61 || half % 2 ? fee === last || half === 61 : fee > last, 'more every morning, and the same that night');
    last = fee;
  }
  assert.deepEqual([daysLate(won), lateFee(0), lateFee(6), lateFee(39), lateFee(40), lateFee(900)], [0, 1, 64, 549755813888, null, null]);
  assert.equal(daysLate({ half: 12, stops: [null, null, null, null] }), 6, 'an old trip counts from its first day');
  for (const line of OVERDUE.LINES) for (const fee of ['$549,755,813,888', OVERDUE.ALL]) assert(line.includes('{}') && line.replace('{}', fee).length <= 125, `too long: ${line}`);
}
// ---- Learning a new item by using it ----
/** A trip with that one still to learn. */
function met(item: Lesson, more: Partial<Trip> = {}): Trip {
  return { ...newTrip(0, '', 5), town: 4, reached: 4, stops: [null, null, null, null], wren: RIDDEN, moose: WON_OVER, cumin: YOURS, place: 'town', gifted: true, unlocked: [item], learned: LESSONS.filter((id) => id !== item), ...more };
}
/** Every lesson at one site, in that site's own process. */
function lessonsAt(site: Site) {
  if (!TOWNS.slice(4).some((t) => t.raids.includes(site))) return;
  /** Everything about a raid but the lesson itself. */
  const rest = ({ lesson, cupboard, tiles, finds, gadgets, spreads, ...r }: Raid) => r;
  const makes = (item: Lesson): Act[] => ({ alarm: ['ga'], foam: ['gf'], rocket: ['b'], toy: ['v'], bell: ['j'], cans: ['gc'], yoyo: ['y'], fire: ['gl'], foil: ['gb'], flash: ['l'] } as unknown as Record<Lesson, Act[]>)[item];
  const reach = (r: Raid) => flood(r.tiles, [idx(r.at)], () => false);
  for (const item of LESSONS) {
    let past = 0;
    let plays = 0;
      for (const night of [false, true].filter((night) => lessonFor(met(item, { half: night ? 1 : 0 }), site) === item))
        for (let seed = 0; seed < 16; seed++) {
          const where = `${item}, ${site}, ${night ? 'night' : 'day'} ${seed}`;
          const setup = { seed, night, hungry: false, tier: 1, site };
          const [with_, without] = [newRaid({ ...setup, lesson: item }), newRaid(setup)];
          const c = with_.cupboard!;
          const at = idx(c.at);
          // The same raid as without it, but for one wall
          assert.deepEqual(rest(with_), rest(without), `${where}: nothing else changes`);
          assert(without.tiles[at] === '#' && with_.tiles.every((t, i) => (i === at ? t === 'z' : t === without.tiles[i])), `${where}: it's in a wall`);
          assert(!without.cupboard && with_.finds[at].length === 2 && (item === 'foil' ? with_.spreads === 1 && !without.spreads : with_.gadgets[item] === 1 && !without.gadgets[item]), `${where}: two things, and one on loan`);
          assert(reach(with_).has(idx(inFront(c))), `${where}: you can get to it`);
          const ways = [...reach(with_)].filter((i) => !['c', 'H'].includes(with_.tiles[i])).map(spot);
          const from = (at: Spot) => ({ ...with_, at });
          assert(STAYS_PUT.includes(item) || item === 'bell' ? true : item === 'toy' ? ways.some((w) => DIRS.some((d) => canDrive(from(w), d) && toyWay(from(w), d).some((o) => inEarshot(c, o)))) : ways.some((w) => inEarshot(c, w) && steps(c.at, w) >= 4), `${where}: there's somewhere to use it that isn't beside him`);
          if (item === 'bell') assert(with_.zombies.some((z) => z.mood !== 'asleep'), `${where}: there's somebody to clip it on`);
          // Nothing else opens it: whatever bots get up to, with everything else there is, and no clock
          if (seed < 4) {
            const kit = { bottles: 3, hits: 0, room: 0, hearts: 0, rod: CASTS, ...Object.fromEntries(GADGETS.filter((g) => g !== item).map((g) => [g, 2])), ...(item === 'foil' ? {} : { foil: 2 }) };
            const r = newRaid({ ...setup, kit, lesson: item, ...(seed % 2 ? { withCumin: true } : { withMoose: true }) });
            if (item === 'foil') r.spreads = 0;
            else r.gadgets[item] = 0;
            const d = dice(seed, 'without');
            for (let n = 0; n < 150 && !r.over; n++) {
              const front = inFront(r.cupboard!);
              if (same(r.at, front) && !r.dance?.inStep) assert.deepEqual(act(r, 'N').map((e) => e.t), ['guarded'], `${where}: he's in the way, and it takes no turn`);
              const any = ['N', 'E', 'S', 'W', '.', 'ga', 'gm', 'gf', ...DIRS.map((o) => `j${o}`), 'gc', 'gr', 'gl', 'gb', 'gp', `l${at}`, 'whistle', 'fetch', ...DIRS.flatMap((o) => [`v${o}`, `c${o}`]), `t${idx(front)}`, `b${idx(front)}`, `y${idx(front)}`, `r${at}`, `t${at}`, `r${idx(front)}`] as Act[];
              act(r, d.next() < 0.6 ? d.pick([...DIRS]) : d.pick(any.filter((a) => a !== makes(item)[0])));
              r.hp = r.hearts; // so they get round to all of it
              assert(r.tiles[at] === 'z' && r.finds[at].length === 2 && !r.cupboard!.past && !r.cupboard!.up, `${where}: nothing else moves him`);
            }
          }
          // And with it, they get past him
          if (seed < 10) {
            const { r } = play(seed, night, 'careful', 1, site, { lesson: item });
            plays++;
            if (r.cupboard!.past) past++;
            assert.equal(r.tiles[at], r.cupboard!.past ? 'i' : 'z');
          }
        }
    assert(past >= plays * (item === 'bell' ? 0.4 : 0.6), `${site}: the ${item} gets them past him: ${past} of ${plays}`);
  }
}
{
  // By hand: the clock rings on its third turn, he gets up, and follows it. Too far off, or beside him, and what comes of that
  const room = (at: Spot): Raid => { const r = { ...empty(), at, lesson: 'alarm' as const, gadgets: { ...noGadgets(), alarm: 1 }, cupboard: { item: 'alarm' as const, at: { x: 4, y: 0 }, up: null, past: false } }; r.tiles = r.tiles.map((t, i) => (i === 4 ? 'z' : t)); r.finds = { ...r.finds, 4: ['food', 'food'] }; return r; };
  const near = room({ x: 4, y: 5 });
  act(near, 'ga');
  const evs = Array.from({ length: TICKS }, () => act(near, 'E'));
  assert(evs.slice(0, -1).every((ev) => !ev.some((e) => e.t === 'overslept')) && evs.at(-1)!.some((e) => e.t === 'overslept') && evs.at(-1)!.some((e) => e.t === 'offtowork'));
  const late = near.zombies.find((z) => z.late)!;
  assert(late.lured && same(late.goal!, { x: 4, y: 5 }) && near.tiles[4] === 'i' && near.cupboard!.past, 'off to work');
  const blocked = room({ x: 4, y: 1 });
  act(blocked, 'ga');
  for (let i = 0; i < TICKS; i++) act(blocked, '.');
  assert(blocked.cupboard!.up && !blocked.cupboard!.past, "he can't get out while you stand there");
  act(blocked, 'W');
  assert(blocked.cupboard!.past, 'and does as soon as he can');
  assert(!inEarshot(blocked.cupboard!, { x: 8, y: 6 }) && inEarshot(blocked.cupboard!, { x: 4, y: 9 }), 'nine steps, like any zombie');

  // Which raid teaches it, and what's kept
  const t = met('alarm');
  const [raid] = [setOut(t, 'video').raid!];
  assert.equal(raid.lesson, 'alarm');
  assert(!setOut({ ...t, gifted: false, unlocked: [] }, 'video').raid!.lesson && !setOut({ ...t, learned: [...LESSONS] }, 'video').raid!.lesson, 'not before you could have one, nor twice');
  for (const [town, { raids }] of TOWNS.slice(0, 4).entries()) for (const site of raids) assert(!setOut({ ...t, unlocked: [], town, reached: town }, site).raid!.lesson, 'nothing before Bend');
  const out = setOut(t, 'video');
  assert.deepEqual(readTrip(JSON.parse(JSON.stringify(out)))!.raid, out.raid, 'it stays with the raid');
  assert.deepEqual(readCode(makeCode(out))!.learned, t.learned, 'and in a code');
  const home = (past: boolean, over: 'left' | 'lost', left = 1) => { const r = openRaid(out.raid!); r.cupboard!.past = past; r.gadgets.alarm = left; r.over = over; return comeBack(out, r); };
  assert(home(true, 'left', 0).learned.includes('alarm') && home(true, 'lost', 0).learned.includes('alarm'), "once you're past him you know");
  assert(!home(false, 'left').learned.includes('alarm') && setOut(home(false, 'left', 0), 'brewery').raid!.lesson === 'alarm', 'otherwise the next raid has another go');
  for (const left of [0, 1]) assert.equal(home(false, 'left', left).gadgets.alarm, t.gadgets.alarm, "what's on loan goes back");
  // With several waiting the newest goes first, and the foam waits for a place without taps
  const fresh: Trip = { ...t, learned: [], unlocked: [] };
  assert.equal(lessonFor({ ...fresh, won: { brewery: 1 } }, 'video'), 'foam');
  assert.equal(lessonFor({ ...fresh, won: { brewery: 1 } }, 'brewery'), 'alarm');
  assert.equal(lessonFor({ ...fresh, fueled: true }, 'brewery'), 'toy');
  assert.equal(lessonFor({ ...fresh, fueled: true, learned: ['toy'] }, 'brewery'), 'rocket');
  const bought: Trip = { ...fresh, unlocked: ['alarm', 'rocket', 'toy'], fueled: true, gadgets: { ...noGadgets(), bell: 1 } };
  assert.equal(lessonFor(bought, 'video'), 'bell', 'bought after the fuel, so it goes first');
  assert(lessonFor({ ...bought, gadgets: noGadgets() }, 'video') === 'toy' && setOut(bought, 'video').unlocked.at(-1) === 'bell', 'not before you buy one, and remembered once you have');
  assert.equal(lessonFor({ ...setOut(bought, 'video'), gadgets: noGadgets() }, 'video'), 'bell', 'even once yours is used up');
  // The foam, by hand: only in it, and right in front of him
  const guard = { ...room({ x: 4, y: 1 }), gadgets: { ...noGadgets(), foam: 1 } };
  guard.cupboard!.item = 'foam';
  assert.deepEqual(act(guard, 'N').map((e) => e.t), ['guarded']);
  act(guard, 'gf');
  assert(act(guard, 'N').some((e) => e.t === 'reachedpast') && guard.cupboard!.past && guard.tiles[4] === 'i' && !guard.zombies.some((z) => z.late), 'he stays, and you reach past');
  // Flashed, he sees spots for 3 turns, and that's how long you have
  for (const late of [0, 1]) {
    const proud = { ...room({ x: 4, y: 4 }), gadgets: { ...noGadgets(), flash: 1 } };
    proud.cupboard!.item = 'flash';
    assert(act(proud, 'l4').some((e) => e.t === 'dazzled') && !proud.gadgets.flash);
    if (late) act(proud, '.');
    for (let n = 0; n < 3; n++) act(proud, 'N');
    assert.equal(act(proud, 'N').some((e) => e.t === 'reachedpast'), false, 'from three steps off it takes a turn too many');
    const close = { ...room({ x: 4, y: 3 - late }), gadgets: { ...noGadgets(), flash: 1 } };
    close.cupboard!.item = 'flash';
    act(close, 'l4');
    for (let n = 0; n < 3; n++) act(close, 'N');
    assert(close.cupboard!.past && close.tiles[4] === 'i', 'from two steps off there is just time');
  }
  // The doorman counts to three, and only what he hears
  const door = { ...room({ x: 4, y: 5 }), gadgets: { ...noGadgets(), yoyo: 1 } };
  door.cupboard!.item = 'yoyo';
  const knocks = [1, 2, 3].map(() => act(door, `y${idx({ x: 4, y: 3 })}` as Act).flatMap((e) => (e.t === 'counted' ? [e.n] : e.t === 'offtowork' ? ['off'] : [])));
  assert.deepEqual(knocks, [[1], [2], [3, 'off']]);
  // A fire can by night only, the blanket and the tile once bought, and the two with string once there is string
  const desert: Trip = { ...fresh, town: 5, reached: 5, fueled: true, learned: ['alarm', 'foam', 'bell', 'rocket', 'toy'] };
  assert.deepEqual([0, 1].map((half) => lessonFor({ ...desert, half }, 'dance')), [null, 'fire']);
  assert.equal(lessonFor({ ...desert, strung: true }, 'dance'), 'yoyo');
  assert.deepEqual([lessonFor({ ...desert, gear: ['foil'] }, 'dance'), lessonFor({ ...desert, gadgets: { ...noGadgets(), flash: 1 } }, 'dance')], ['foil', 'flash']);
  assert(openRaid(setOut({ ...desert, gear: ['foil'] }, 'dance').raid!).spreads === 1, 'your own blanket, without a loop');
  // The shop's mark: from Bend on, until you've been in, and a word about it once you've been on a raid
  const shopless: Trip = { ...t, shops: [], looked: [], gadgets: noGadgets(), gear: [], pack: null, won: {} };
  assert(shopWaits(shopless) && !remindsOfShop(shopless) && remindsOfShop({ ...shopless, won: { video: 1 } }));
  assert(!shopWaits(enterShop(shopless)) && enterShop(enterShop(shopless)).shops.length === 1 && !shopWaits({ ...shopless, town: 3 }) && !shopWaits({ ...shopless, looked: ['bell'] }));
  assert(shopWaits({ ...enterShop(shopless), town: 5 }), 'each town has its own');
  assert.deepEqual(readTrip(JSON.parse(JSON.stringify({ ...t, shops: [4], unlocked: ['toy', 'alarm'] })))!.unlocked, ['toy', 'alarm']);
  assert.deepEqual([readTrip({ ...t, shops: 'x', unlocked: ['x', 'toy', 'toy'] })!].map((o) => [o.shops, o.unlocked])[0], [[], ['toy']]);
  for (const { line } of Object.values(SHOP_REMINDER)) assert(line.length <= 110 && !GIVEAWAY.test(line), `too long, or gives it away: ${line}`);

  // Saves from before there were lessons
  const { learned: _, ...old } = t;
  assert.deepEqual(readTrip(JSON.parse(JSON.stringify(old)))!.learned, []);
  assert.deepEqual(readTrip({ ...t, learned: ['alarm', 'alarm', 'x', 5] })!.learned, ['alarm']);
  assert.deepEqual(readTrip({ ...t, learned: 'alarm' })!.learned, []);

  // The words: what's in the strip fits, and nothing gives Burns away
  for (const w of Object.values(LESSON_WORDS)) {
    for (const text of [w.OUT ?? '', AIM_FLASH, w.GUARD, w.HERE.yes, w.HERE.no, w.POINT?.yes ?? '', w.POINT?.no ?? '', `${w.UP} ${w.GONE}`]) assert(text.length <= 125, `too long: ${text}`);
    for (const text of [...KNOCKS, ...Object.values(PAST), w.card.name, w.card.about, w.card.note, w.GUARD, w.UP, w.GONE, w.HERE.yes, w.HERE.no]) assert(!GIVEAWAY.test(text), `gives it away: ${text}`);
  }
}

// ---- Favors: somebody in the street asks for something from a raid ----
/** Every raid with a favor at one site, in that site's own process. */
function favorsAt(site: Site) {
  for (const favor of FAVOR_IDS.filter((id) => FAVORS[id].site === site)) {
    let home = 0;
    for (let seed = 0; seed < 200; seed++) {
      const where = `${favor}, ${seed}`;
      const setup: Setup = { seed, night: seed % 2 === 1, hungry: false, tier: seed % 3, site, ...(seed % 4 === 1 ? { withMoose: true } : seed % 4 === 2 ? { withCumin: true } : {}), ...(site === 'workshop' ? { wren: seed % 4 } : {}) };
      const [plain, asked] = [newRaid(setup), newRaid({ ...setup, favor })];
      const at = favorAt(asked)!;
      const walk = flood(asked.tiles, [idx(asked.at)], () => false); // without moving a thing
      assert(asked.tiles[at] === 's' && DIRS.some((d) => walk.has(idx({ x: spot(at).x + STEP[d].x, y: spot(at).y + STEP[d].y }))) && favorAt(plain) === null, `${where}: on a shelf you can get to, and only once you're asked`);
      const without = ({ favor: _, finds, ...r }: Raid) => ({ ...r, finds: Object.fromEntries(Object.entries(finds).map(([i, f]) => [i, f.filter((x) => x !== 'favor')])) });
      assert.deepEqual(without(asked), without(plain), `${where}: nothing else changes`);
      // With a lesson on the same raid, each is where it would be on its own
      const both = newRaid({ ...setup, favor, lesson: 'alarm' });
      const taught = newRaid({ ...setup, lesson: 'alarm' });
      assert.deepEqual([favorAt(both), both.cupboard, without(both)], [at, taught.cupboard, without(taught)], `${where}: a lesson isn't in its way`);
      // It needs no room, and takes one turn
      const full: Raid = { ...newRaid({ ...setup, favor }), bag: Array(BAG * 2).fill('food') };
      assert(search(full, at, []) && full.gotFavor && full.bag.length === BAG * 2 && favorAt(full) === null, `${where}: also with a full bag`);
      if (seed < 12) home += Number(play(seed, seed % 2 === 1, 'careful', 1, site, { favor }).r.gotFavor);
    }
    assert(home >= 9, `bots can get the ${favor}: ${home} of 12`);
  }
}
{
  const { FAVOR_WORDS, WARNINGS } = await import('../src/favors.ts'); // now that there's a page to speak of
  const PORTLAND = 3;
  const there: Trip = { ...newTrip(0, 'A', 5), town: PORTLAND, reached: PORTLAND, stops: [null, null, null], moose: WON_OVER, cumin: YOURS, place: 'town', stash: { food: 9, scrap: 0, parts: 0 } };
  const kept = (t: Trip) => readTrip(JSON.parse(JSON.stringify(t)))!;
  assert.deepEqual(there.favors, {});
  assert(FAVOR_IDS.every((id) => !favorWaits(there, id) && favorFor(there, FAVORS[id].site) === null && TOWNS[PORTLAND].raids.includes(FAVORS[id].site)));
  // A raid anywhere else asks nothing. The first one in Portland does, however it ended, and at either place
  const end = (t: Trip, site: Site, over: 'left' | 'lost', got = false) => { const out = setOut(t, site); return comeBack(out, { ...openRaid(out.raid!), over, gotFavor: got }); };
  assert.deepEqual(end(there, 'docks', 'left').favors, {});
  for (const site of ['bookstore', 'workshop'] as const) for (const over of ['left', 'lost'] as const) assert.deepEqual(end(there, site, over).favors, { mitten: 'open', dynamo: 'open' });
  const open = end(there, 'workshop', 'lost');
  for (const id of FAVOR_IDS) {
    const { site, pays } = FAVORS[id];
    // Nothing to find until they've asked
    assert(favorWaits(open, id) && setOut(open, site).raid!.favor === undefined && giveFavor(open, id) === open);
    const asked = hearFavor(open, id);
    assert(!favorWaits(asked, id) && hearFavor(asked, id) === asked);
    assert.equal(setOut(asked, site).raid!.favor, id);
    assert.equal(setOut(asked, site === 'bookstore' ? 'workshop' : 'bookstore').raid!.favor, undefined, 'only at its own site');
    assert.deepEqual(kept(setOut(asked, site)), setOut(asked, site), 'kept in the save, halfway through a raid too');
    assert.deepEqual(readCode(makeCode(asked)), asked);
    // Lost, or left behind: it's there again
    for (const again of [end(asked, site, 'lost', true), end(asked, site, 'left')]) assert(again.favors[id] === 'asked' && setOut(again, site).raid!.favor === id);
    const got = end(asked, site, 'left', true);
    assert(favorWaits(got, id) && setOut(got, site).raid!.favor === undefined);
    const done = giveFavor(got, id);
    assert.deepEqual([done.favors[id], done.stash[pays.what] - got.stash[pays.what], favorWaits(done, id), giveFavor(done, id) === done], ['done', pays.n, false, true], 'paid once');
    assert(end(done, site, 'left').favors[id] === 'done' && setOut(done, site).raid!.favor === undefined, 'and never asked again');
    assert.deepEqual(kept(done), done);
  }
  // They never count for the road
  assert.deepEqual(milestones({ ...there, favors: {} }), milestones({ ...there, favors: { mitten: 'done', dynamo: 'done' } }));
  // Saves from before: whoever has made it out of a raid there is asked right away, and nobody else
  const { favors: _, ...old } = there;
  assert.deepEqual(readTrip({ ...old })!.favors, {});
  assert.deepEqual(readTrip({ ...old, won: { workshop: 2 } })!.favors, { mitten: 'open', dynamo: 'open' });
  assert.deepEqual(readTrip({ ...old, town: 5, reached: 5, won: { bookstore: 1, dance: 1 } })!.favors, { mitten: 'open', dynamo: 'open' }, 'also from farther on, for when you come back');
  for (const odd of ['x', 5, [], { mitten: 'x', other: 'open' }]) assert(Object.keys(readFavors(odd, {})).length === 0);
  assert.equal(readTrip({ ...there, raid: { ...setOut(there, 'bookstore').raid!, favor: 'x' } })!.raid!.favor, undefined);
  // Riding on with one unfinished: Moose says so, once, and only about those you've been asked
  const warned = (favors: Trip['favors']) => favorWarning({ ...there, favors });
  for (const mitten of [undefined, ...FAVOR_STEPS]) for (const dynamo of [undefined, ...FAVOR_STEPS]) {
    const favors = { ...(mitten && { mitten }), ...(dynamo && { dynamo }) };
    const left = FAVOR_IDS.filter((id) => favors[id] === 'asked' || favors[id] === 'got');
    const want = !left.length ? null : `${left.length === 2 ? 'both' : left[0]}-${left.some((id) => favors[id] === 'got') ? 'got' : 'asked'}`;
    assert.equal(warned(favors), want, JSON.stringify(favors));
    assert.equal(favorWarning({ ...there, favors, tips: sawTips(there, ['favors']) }), null, 'never again');
    for (const town of [2, 4, 5]) assert.equal(favorWarning({ ...there, favors, town, reached: 5 }), null, 'only where they are');
  }
  assert.deepEqual([warned({}), warned({ mitten: 'open', dynamo: 'done' }), warned({ mitten: 'done', dynamo: 'asked' }), warned({ mitten: 'asked', dynamo: 'got' })], [null, null, 'dynamo-asked', 'both-got']);
  for (const text of Object.values(WARNINGS)) assert(text.length <= 125 && !/wren|mechanic/i.test(text), text);
  {
    // Kept in the save and the backup code. Whatever was saved before it, a raid under way too, loads as it was and hasn't heard it
    const asking: Trip = { ...there, favors: { mitten: 'asked', dynamo: 'asked' } };
    const heard = { ...asking, tips: sawTips(asking, ['favors']) };
    for (const t of [kept(heard), readCode(makeCode(heard))!]) assert.deepEqual([t, favorWarning(t)], [heard, null]);
    for (const tips of [undefined, [], ['camp', 'queue'], [...TIPS, 'hitchhiker', 'queue']]) for (const t of [asking, setOut(asking, 'bookstore')]) {
      const before = { ...t, tips } as Trip;
      for (const now of [kept(before), readCode(makeCode(before))!]) {
        assert.deepEqual(now, { ...t, tips: tips ?? [...TIPS] });
        assert.equal(favorWarning(now), 'both-asked');
      }
    }
    // And a raid plays the same whether you've heard it or not
    assert.deepEqual(setOut(heard, 'workshop').raid, setOut(asking, 'workshop').raid);
  }
  // Who's in the street: the same as ever until they ask, and then by day too
  const names = (favors: Trip['favors'], half: number) => LOOKS[PORTLAND].loungers!({ ...there, favors, half }).map((l) => l.person!.name);
  assert.deepEqual([names({}, 0), names({}, 1)], [['Somebody asleep'], ['Mitten trader', 'Record trader']]);
  for (const step of ['open', 'asked', 'got'] as const) assert.deepEqual(names({ mitten: step, dynamo: step }, 0), ['Mitten trader', 'Record trader', 'Somebody asleep']);
  for (const half of [0, 1]) assert(names({ mitten: 'done', dynamo: 'done' }, half).includes('Sock trader'));
  // The words: they fit, and nobody gives Wren away
  for (const w of Object.values(FAVOR_WORDS)) {
    for (const text of [...w.waits, w.goal, w.found, w.there, w.after.day, w.after.night]) assert(text.length <= 125, `too long: ${text}`);
    for (const text of [...w.asks, w.asked, ...w.thanks]) assert(text.length <= 115, `too long for a bubble: ${text}`);
    assert(!/wren|mechanic/i.test(JSON.stringify(w)), 'Wren stays a surprise');
  }
}

// ---- Notes from a playtest ----
{
  const { moreLine, notesText, readNotes, readReplay, replayCode, whereLine } = await import('../src/rules/notes.ts');
  const camp = newTrip(0, 'Riley', 5);
  assert.equal(whereLine(camp, 'Camp near Forks'), 'Camp near Forks, day 1, daytime');
  assert.equal(whereLine({ ...camp, half: 3, town: 1 }, 'street', true), 'Aberdeen, street, day 2, night (practice)');
  assert.equal(moreLine(camp, 'x'), `build x, seed 5, standing at ${camp.at.x},${camp.at.y}`);
  const out = setOut({ ...camp, moose: WON_OVER, half: 1 }, 'gas');
  const acts: Act[] = ['.', '.', 't40', '.'];
  for (const raid of [out.raid!, { ...out.raid!, acts }]) {
    const back = readReplay(replayCode(raid));
    assert.deepEqual(back, raid, 'a raid comes back from its code as it was');
    assert.deepEqual(openRaid(back), openRaid(raid), 'and is at the very same moment');
  }
  const there = { ...out, raid: { ...out.raid!, acts } };
  assert.equal(whereLine(there, 'Gas station'), `Forks, Gas station, day 1, night, turn ${openRaid(there.raid).turn}, with Moose`);
  assert(!moreLine(there, 'x').includes('oose'), 'what it takes to replay a raid gives nothing away');
  assert.deepEqual(readNotes(null), []);
  const good = { text: 'Zombies \u{1F9DF}\nare slow', where: 'a', more: 'b' };
  assert.deepEqual(readNotes([good, null, 3, { where: 'x' }, { text: 'bare' }]), [good, { text: 'bare', where: '', more: '' }], 'whatever else is in there, your words stay');
  assert.equal(notesText([good, good]), 'Roadtrip notes: 2\n\n1. a\nZombies \u{1F9DF}\nare slow\n\n2. a\nZombies \u{1F9DF}\nare slow\n\nFor Claude, to look into them:\n1: b\n2: b');
}
await others;
console.log('Rules: all good');
