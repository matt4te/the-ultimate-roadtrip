// npm run check: tests the rules (src/rules) without a screen. It also runs as part of every build.
import assert from 'node:assert/strict';
import { DIRS, dayNumber, fair, isNight, isUsable, makeCamp, step, thingAt, USABLES } from '../src/rules/camp.ts';
import { dice } from '../src/rules/dice.ts';
import { cleanName, DEFAULT_NAME, makeCode, newTrip, readCode, readTrip } from '../src/rules/trip.ts';

const roll = (seed: number, name: string) => Array.from({ length: 5 }, ((d) => () => d.next())(dice(seed, name)));
assert.deepEqual(roll(7, 'a'), roll(7, 'a'), 'the same seed rolls the same');
assert.notDeepEqual(roll(7, 'a'), roll(8, 'a'), 'another seed rolls something else');
assert.notDeepEqual(roll(7, 'a'), roll(7, 'b'), 'another name rolls something else');

const seen = new Set<string>();
for (let seed = 0; seed < 2000; seed++) {
  const c = makeCamp(seed);
  assert(fair(c), `camp ${seed}: everything can be reached`);
  for (const u of USABLES) assert.equal(c.cells.filter((t) => t === u).length, 1, `camp ${seed}: one ${u}`);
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
for (const bad of [null, 5, 'x', {}, { v: 2 }]) assert.equal(readTrip(bad), null);
assert.deepEqual(readTrip({ v: 1, look: 99, seed: 5, half: -1, at: { x: 0, y: 0 } }), newTrip(0, DEFAULT_NAME, 5), 'a damaged save is mended');
assert.equal(cleanName('   '), DEFAULT_NAME);
assert.equal([...cleanName('🐢'.repeat(30))].length, 12);
console.log('Rules: all good');
