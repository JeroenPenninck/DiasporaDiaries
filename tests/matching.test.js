import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES } from '../shared/data/figures.js';
import { PLACES } from '../shared/data/places.js';
import { findMatches, normalizeName, sameName } from '../shared/matching.js';

const fixed = { rotation: 0, random: () => 0 };

test('names are normalised', () => {
  assert.equal(normalizeName('  José María '), 'jose');
  assert.equal(normalizeName('Émma'), 'emma');
});

test('variant names match', () => {
  assert.ok(sameName('Yosef', 'Joseph'));
  assert.ok(sameName('Raquel', 'Rachel'));
  assert.ok(sameName('Hannah', 'Gracia'));
  assert.ok(!sameName('Emma', 'Aaron'));
  assert.ok(!sameName('', 'Aaron'));
});

test('Emma from New York gets Emma Lazarus by name and a New York figure by place', () => {
  const cards = findMatches({ name: 'Emma', country: 'US', state: 'US-NY' }, FIGURES, fixed);
  assert.equal(cards[0].kind, 'name');
  assert.equal(cards[0].figureId, 'lazarus');
  assert.equal(cards[1].kind, 'place');
  assert.equal(cards[1].level, 'state');
  assert.ok(cards[1].reason.includes('New York'));
  assert.equal(cards.length, 2, 'no surprise pick when name and place both match');
  assert.equal(new Set(cards.map((c) => c.figureId)).size, cards.length);
});

test('a variant name explains the link', () => {
  const [card] = findMatches({ name: 'Eduardo', country: '', state: '' }, FIGURES, fixed);
  assert.equal(card.figureId, 'lopez');
  assert.match(card.reason, /same name/);
});

test('US fallback: state, then region, then any US link', () => {
  const ri = findMatches({ name: '', country: 'US', state: 'US-RI' }, FIGURES, fixed);
  assert.equal(ri[0].level, 'state');
  const nj = findMatches({ name: '', country: 'US', state: 'US-NJ' }, FIGURES, fixed);
  assert.equal(nj[0].level, 'us-region');
  assert.match(nj[0].reason, /Northeast/);
  const ca = findMatches({ name: '', country: 'US', state: 'US-CA' }, FIGURES, fixed);
  assert.equal(ca[0].level, 'us');
});

test('country and region matches outside the US', () => {
  const ma = findMatches({ name: '', country: 'MA', state: '' }, FIGURES, fixed);
  assert.equal(ma[0].figureId, 'pallache');
  assert.equal(ma[0].level, 'country');
  const dz = findMatches({ name: '', country: 'DZ', state: '' }, FIGURES, fixed);
  assert.equal(dz[0].level, 'region');
  const au = findMatches({ name: '', country: 'AU', state: '' }, FIGURES, fixed);
  assert.equal(au[0].level, 'anywhere');
});

test('Moses from Florida gets Moses Elias Levy by name and by state', () => {
  const cards = findMatches({ name: 'Moshe', country: 'US', state: 'US-FL' }, FIGURES, fixed);
  assert.equal(cards[0].figureId, 'levy');
  const place = findMatches({ name: '', country: 'US', state: 'US-FL' }, FIGURES, fixed);
  assert.equal(place[0].figureId, 'levy');
  assert.equal(place[0].level, 'state');
});

test('a surprise pick fills in when only one real match is found', () => {
  const onlyName = findMatches({ name: 'Emma', country: '', state: '' }, FIGURES, fixed);
  assert.deepEqual(onlyName.map((c) => c.kind), ['name', 'surprise']);
  const onlyPlace = findMatches({ name: 'Zzyzx', country: 'MA', state: '' }, FIGURES, fixed);
  assert.deepEqual(onlyPlace.map((c) => c.kind), ['place', 'surprise']);
});

test('there is always at least one card', () => {
  const cards = findMatches({ name: 'Zzyzx', country: '', state: '' }, FIGURES, fixed);
  assert.ok(cards.length >= 1);
});

test('rotation varies the figure among equal place matches', () => {
  const a = findMatches({ name: '', country: 'US', state: 'US-NY' }, FIGURES, { rotation: 0, random: () => 0 });
  const b = findMatches({ name: '', country: 'US', state: 'US-NY' }, FIGURES, { rotation: 1, random: () => 0 });
  assert.notEqual(a[0].figureId, b[0].figureId);
});

test('every figure has data for all four game modes and a valid bonus', () => {
  assert.equal(FIGURES.length, 9);
  for (const f of FIGURES) {
    assert.ok(new Set(f.route).size >= 3, `${f.id}: route needs 3 places`);
    assert.equal(f.routeYears.length, f.route.length, `${f.id}: one date per route stop`);
    for (const p of [...f.route, ...f.games.route.distractors]) assert.ok(PLACES[p], `${f.id}: unknown place ${p}`);
    const years = f.games.ordering.events.map((e) => e.year);
    assert.ok(years.length >= 5, f.id);
    assert.deepEqual(years, [...years].sort((x, y) => x - y), f.id);
    const doc = f.games.document;
    assert.equal(doc.text.match(/\{\d+\}/g).length, doc.blanks.length, f.id);
    const d = f.games.dilemma;
    assert.ok(d.actual < d.options.length && d.outcome && d.hint, f.id);
    assert.ok(f.bonus.answer < f.bonus.options.length, f.id);
  }
});
