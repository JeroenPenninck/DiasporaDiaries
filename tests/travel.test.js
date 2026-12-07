import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distanceKm, travelEstimate } from '../shared/travel.js';

test('distances are great-circle kilometres', () => {
  const km = distanceKm('lisbon', 'newport');
  assert.ok(km > 5000 && km < 5400, String(km));
});

test('an Atlantic crossing takes weeks by sail and days by steamship', () => {
  const sail = travelEstimate('lisbon', 'newport', 1752, 'sea');
  assert.equal(sail.mode, 'sail');
  assert.ok(sail.days >= 40 && sail.days <= 60, String(sail.days));
  const steam = travelEstimate('newport', 'london', 1883, 'sea');
  assert.equal(steam.mode, 'steam');
  assert.ok(steam.days >= 8 && steam.days <= 15, String(steam.days));
});

test('short trips by rail take a day', () => {
  const r = travelEstimate('newyork', 'albany', 1914, 'land');
  assert.deepEqual(r, { days: 1, mode: 'rail' });
});

test('overland before railways is slow', () => {
  const r = travelEstimate('antwerp', 'venice', 1545, 'land');
  assert.equal(r.mode, 'road');
  assert.ok(r.days >= 25 && r.days <= 40, String(r.days));
});
