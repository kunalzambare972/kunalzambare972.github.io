import test from 'node:test';
import assert from 'node:assert/strict';
import { stationAt, dwell } from '../src/lib/journey.ts';

const stops = [
  { start: 0, end: 500 },
  { start: 1500, end: 1500 }, // a stop shorter than the screen
  { start: 2600, end: 4000 },
];

test('parks at stations and never moves backwards', () => {
  assert.equal(stationAt(0, stops), 0);
  assert.equal(stationAt(9999, stops), 2);
  assert.ok(Math.abs(stationAt(3300, stops) - 2) < 0.06);
  let prev = -1;
  for (let y = -100; y <= 4200; y += 5) {
    const u = stationAt(y, stops);
    assert.ok(u >= prev - 1e-9, `went backwards at ${y}`);
    assert.ok(u >= 0 && u <= 2);
    prev = u;
  }
});

test('dwell is full at a station and zero between two', () => {
  assert.equal(dwell(1), 1);
  assert.equal(dwell(1.5), 0);
});

test('empty line is safe', () => assert.equal(stationAt(10, []), 0));
