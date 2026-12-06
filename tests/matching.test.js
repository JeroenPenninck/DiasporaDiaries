import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES } from '../shared/data/figures.js';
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
  assert.equal(cards[2].kind, 'surprise');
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

test('Rivka is matched to Rebecca Gratz', () => {
  const [card] = findMatches({ name: 'Rivka', country: '', state: '' }, FIGURES, fixed);
  assert.equal(card.figureId, 'gratz');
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

test('every figure has data for its mini-game and a valid bonus', () => {
  for (const f of FIGURES) {
    assert.ok(['route', 'ordering', 'document', 'dilemma'].includes(f.game.type), f.id);
    assert.ok(f.bonus.answer < f.bonus.options.length, f.id);
    if (f.game.type === 'ordering') {
      const years = f.game.events.map((e) => e.year);
      assert.deepEqual(years, [...years].sort((x, y) => x - y), f.id);
    }
  }
});
