import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../shared/quiz/data/chapters.js';
import { questionById, questionsFor } from '../shared/quiz/data/questions.js';
import { FIGURES } from '../shared/data/figures.js';
import { CORE, CORE_SIZE, SIDE_STOPS, MILESTONES, TRIP, OPEN_CHAPTERS, coreOf, deeperOf } from '../shared/quiz/road-data.js';
import {
  OPTIONS, DEFAULTS, readOptions, optionsQuery, gateFor, needOf, challengeAt, CHALLENGES, wrongQuestions, chapterChances, offersEnding, factAfter, matchFigures, openingAnswer,
} from '../shared/quiz/road-logic.js';
import { nextLevel } from '../shared/quiz/adaptive.js';
import { NUDGE, EMPTY_NUDGE, addSignal, INTEREST, anyInterest, deeperPlace, endChapter, finishPlace, isCurious, moreSignal, nextSignal, slideSignal, readingMs, startChapter, suggestsEnding, tripPlace, SIGNAL_NAMES } from '../shared/quiz/road-nudge.js';

const order = CHAPTERS.map((c) => c.id);
// The rules are tested on a full road: ten chapters of five.
const core = Object.fromEntries(order.map((id) => [id, [1, 2, 3, 4, 5].map((n) => `${id}-${n}`)]));
const answersFor = (chapterId, right) => Object.fromEntries(core[chapterId].map((id, i) => [id, i < right]));

test('road: a chapter has at most five core questions, all real, and Dig deeper holds the rest', () => {
  for (const id of order) {
    const ids = coreOf(id).map((q) => q.id);
    const all = questionsFor(id).map((q) => q.id);
    assert.equal(ids.length, Math.min(all.length, CORE_SIZE), id);
    assert.deepEqual([...ids, ...deeperOf(id).map((q) => q.id)].sort(), all.sort(), `${id}: each question in one of the two`);
  }
  Object.entries(CORE).forEach(([id, ids]) => ids.forEach((q) => assert.equal(questionById(q)?.chapter, id, q)));
  assert.deepEqual(OPEN_CHAPTERS.map((c) => c.id), order.filter((id) => questionsFor(id).length), 'a chapter without questions stays closed');
});

test('road: the side stops use exactly the Who Knew? questions the opening leaves', () => {
  const left = questionsFor('highlights').length - 10;
  assert.equal(Object.values(SIDE_STOPS).reduce((a, b) => a + b, 0), left);
});

test('road options: every combination has a link that reads back the same', () => {
  assert.deepEqual(readOptions(''), DEFAULTS);
  assert.deepEqual(readOptions('?souvenir=nonsense&time=toString'), DEFAULTS);
  for (const [k, o] of Object.entries(OPTIONS)) {
    for (const v of Object.keys(o.values)) {
      const options = { ...DEFAULTS, [k]: v };
      assert.deepEqual(readOptions(optionsQuery(options)), options);
    }
  }
});

test('gate: Challenge mode asks for 4 of 5 in the chapter before; replaying makes up the difference', () => {
  const at = (right, index = 1, done = [order[0]]) => gateFor({ mode: 'points', index, order, core, answers: answersFor(order[0], right), done });
  assert.equal(at(4).open, true);
  assert.equal(at(3).open, false);
  assert.equal(at(3).missed.length, 2);
  assert.equal(at(0, 0, []).open, true, 'the first chapter is always open');
  assert.equal(at(5, 2).open, false, 'no chapter can be skipped');
  assert.equal(gateFor({ mode: 'open', index: 9, order, core, answers: {}, done: [] }).open, true, 'a short trip opens everything');
});

test('gate: a chapter that is still short asks for the same share', () => {
  assert.deepEqual([1, 2, 3, 5].map((n) => needOf(4 / 5, n)), [1, 2, 3, 4]);
  assert.deepEqual([3, 8, 15].map((n) => needOf(8 / 15, n)), [2, 5, 8]);
});

test('challenges: each Who Knew? stop opens in its own way, and Challenge mode asks for more', () => {
  const base = { core, answers: { ...answersFor(order[0], 5), ...answersFor(order[1], 5), ...answersFor(order[2], 4) }, done: order.slice(0, 3), read: [...'abcdefgh'] };
  const at = (position, x = {}) => challengeAt({ position, challenge: false, ...base, ...x });
  assert.deepEqual(Object.keys(CHALLENGES), Object.keys(SIDE_STOPS));
  assert.deepEqual(at(3), { kind: 'right', need: 15, have: 14, open: false });
  assert.equal(at(3, { answers: { ...base.answers, x: true } }).open, true);
  assert.deepEqual(at(6), { kind: 'perfect', need: 2, have: 2, open: true });
  assert.equal(at(6, { done: [order[0], order[2]] }).have, 1, 'a chapter with a mistake left does not count');
  assert.equal(at(9).open, true);
  assert.equal(at(9, { read: ['a'] }).have, 1);
  STOPS_HARDER.forEach((position) => assert.equal(at(position, { challenge: true }).open, false));
});
const STOPS_HARDER = [3, 6, 9];

test('trip: at most one real question from each chapter, in road order', () => {
  Object.entries(TRIP).forEach(([chapter, id]) => assert.equal(questionById(id)?.chapter, chapter));
  assert.deepEqual(order.filter((id) => TRIP[id]), order.filter((id) => questionsFor(id).length), 'every chapter that has one');
  questionsFor('shoah').forEach((q) => assert.equal(q.calm, true, `${q.id} is asked calmly`));
});

test('gate: the soft gate looks at three chapters, only before chapters 4, 7 and 10', () => {
  const answers = Object.assign({}, ...order.map((id) => answersFor(id, 2)));
  const at = (index, a = answers) => gateFor({ mode: 'soft', index, order, core, answers: a, done: order.slice(0, index) });
  const stops = order.map((_, i) => i).filter((i) => !at(i).open).map((i) => i + 1);
  assert.deepEqual(stops, [4, 7, 10]);
  assert.equal(at(3).soft, true);
  assert.equal(at(3).have, 6);
  assert.equal(at(3, { ...answers, ...answersFor(order[0], 4) }).open, true, '8 of 15 is enough');
});

test('wrong questions: only the latest answer counts, in the order they were met', () => {
  const met = ['a', 'b', 'c', 'd'];
  assert.deepEqual(wrongQuestions(met, { a: false, b: true, c: false }), ['a', 'c']);
  assert.deepEqual(wrongQuestions(met, { a: true, b: true, c: true, d: true }), []);
});

test('wrong questions: a chapter offers its own again, the last one everything that is left', () => {
  const met = ['a', 'b', 'c', 'd'];
  const answers = { a: false, b: false, c: false, d: true };
  assert.deepEqual(chapterChances({ met, answers, core: ['c', 'd'], last: false }), ['c']);
  assert.deepEqual(chapterChances({ met, answers, core: ['c', 'd'], last: true }), ['a', 'b', 'c']);
  assert.deepEqual(chapterChances({ met, answers: { a: true }, core: ['a'], last: true }), []);
});

test('endings: after each chapter, at the milestones, or only in the menu', () => {
  const last = OPEN_CHAPTERS.length;
  const offered = (o) => Array.from({ length: last }, (_, i) => i + 1).filter((n) => offersEnding(o, n, MILESTONES));
  assert.equal(offered('chapter').length, last);
  assert.deepEqual(offered('milestones'), [...new Set([3, 6, last])]);
  assert.deepEqual(offered('menu'), [last], 'the last chapter always has an ending');
  assert.equal(offersEnding('chapter', 0, MILESTONES), false);
});

test('Did you know?: at every place between two questions, never before the first or after the last', () => {
  const places = Array.from({ length: 100 }, (_, i) => factAfter(5, () => i / 100));
  assert.deepEqual([...new Set(places)], [1, 2, 3, 4]);
  assert.equal(factAfter(5, () => 0.999999), 4);
  assert.equal(factAfter(1), null, 'no place in a round of one');
});

test('figure match: most shared places first, ties kept, none without places', () => {
  const m = matchFigures(FIGURES, ['amsterdam', 'london', 'madeira']);
  assert.deepEqual(m.map((x) => x.figure.id), ['menasseh']);
  assert.deepEqual(m[0].places, ['madeira', 'amsterdam', 'london']);
  assert.ok(matchFigures(FIGURES, ['newyork']).length > 1);
  assert.deepEqual(matchFigures(FIGURES, []), []);
});

const run = (...names) => names.reduce(addSignal, EMPTY_NUDGE);
const trip = (nudge, curious) => tripPlace({ time: 'nudge', nudge, curious });

test('nudge: every weight has a name to show', () => {
  Object.keys(NUDGE.weights).forEach((k) => assert.ok(SIGNAL_NAMES[k], k));
});

test('nudge: reading counts, opening and closing hardly does', () => {
  const text = 'word '.repeat(115); // half a minute at 230 words a minute
  assert.equal(readingMs(text), 30000);
  assert.equal(moreSignal(text, 15000), 'moreRead');
  assert.equal(moreSignal(text, 14000), 'moreSkimmed');
  assert.equal(slideSignal(text, 11000), 'slideFast');
  assert.equal(slideSignal(text, 13000), null);
});

test('nudge: early taps count from the second in a row, and waiting or reading breaks the row', () => {
  assert.equal(run('nextEarly').score, 0);
  assert.equal(run('nextEarly', 'nextEarly', 'nextEarly').score, 2 * NUDGE.weights.nextEarly);
  assert.equal(run('nextEarly', 'nextWaited', 'nextEarly').score, 0);
  assert.equal(run('nextEarly', 'moreRead', 'nextEarly').score, NUDGE.weights.moreRead);
});

test('nudge: Next counts as early only while the answer line is unread', () => {
  const line = 'word '.repeat(23); // six seconds at 230 words a minute
  assert.equal(nextSignal(line, 3500, false), 'nextEarly');
  assert.equal(nextSignal(line, 3700, false), 'nextRead');
  assert.equal(nextSignal(line, 3500, true), null, 'who knew the answer need not read it');
  assert.equal(nextSignal(line, 3700, true), 'nextRead');
  assert.equal(run(...Array(20).fill('nextRead')).score, 0);
  assert.equal(run('nextEarly', 'nextRead', 'nextEarly').score, 0);
});

test('nudge: the score has a floor, so a player can climb back by reading', () => {
  const hurried = run(...Array(5).fill('slideFast'), ...Array(30).fill('nextEarly'), 'leftTab');
  assert.equal(hurried.score, NUDGE.lowest);
  assert.equal(trip(hurried), 'main');
  // A save from before the floor existed gets no points back for hurrying.
  const old = { ...EMPTY_NUDGE, score: -16, sums: { nextEarly: -16 }, earlyRow: 18 };
  assert.equal(addSignal(old, 'nextEarly').score, -16);
});

test('nudge: the slides alone never make the short trip lead', () => {
  const tapped = run(...Array(9).fill('slideFast'));
  assert.equal(tapped.score, NUDGE.limits.slideFast);
  assert.equal(trip(tapped), 'button');
  assert.equal(trip(run(...Array(9).fill('slideFast'), ...Array(9).fill('leftTab'))), 'button', 'nor together with leaving the tab');
  // A save from before this limit gets no points back.
  assert.equal(addSignal({ ...EMPTY_NUDGE, score: -3, sums: { slideFast: -3 } }, 'slideFast').score, -3);
});

test('nudge: leaving the tab is at most a small push', () => {
  assert.equal(run(...Array(9).fill('leftTab')).score, NUDGE.limits.leftTab);
});

test('nudge: A short trip leads only for a player in an open hurry without any interest', () => {
  const hurried = run(...Array(8).fill('nextEarly'));
  assert.equal(trip(hurried), 'main');
  assert.equal(trip(EMPTY_NUDGE), 'button');
  assert.equal(trip(undefined), 'button');
  assert.equal(trip(run('nextEarly', 'nextEarly', 'nextEarly', 'nextEarly')), 'button', 'a little hurry is not enough');
  INTEREST.forEach((name) => {
    assert.ok(name in NUDGE.weights, name);
    const s = run(name, ...Array(30).fill('nextEarly'));
    assert.equal(s.score, NUDGE.lowest);
    assert.equal(anyInterest(s), true);
    assert.notEqual(trip(s), 'main', name);
  });
  assert.equal(trip(run('moreRead', 'moreRead', 'moreRead')), 'link');
  assert.equal(trip(hurried, true), 'link', 'curious');
  assert.equal(trip(addSignal(hurried, 'scholar')), 'link');
  assert.equal(tripPlace({ time: 'off', nudge: hurried }), 'button');
  assert.equal(tripPlace({ time: 'ask', asked: 'long', nudge: hurried }), 'button');
  assert.equal(tripPlace({ time: 'ask', asked: 'short' }), 'main');
  assert.equal(tripPlace({ time: 'ask', asked: 'short', nudge: run('scholar') }), 'button');
});

test('nudge: the ending is suggested from chapter 2, after a rushed chapter, and not twice in a row', () => {
  const play = (state, done, ...names) => endChapter(names.reduce(addSignal, startChapter(state)), done);
  const says = (nudge, done, time = 'nudge', asked) => suggestsEnding({ time, nudge, done, asked });
  const rush = ['nextEarly', 'nextEarly', 'nextEarly'];
  let s = play(run(...Array(20).fill('nextEarly')), 1, ...rush);
  assert.equal(says(s, 1), false, 'never after one chapter');
  assert.equal(says(play(s, 2), 2), false, 'hurry before this chapter no longer counts');
  assert.equal(says(play(s, 2, 'nextEarly'), 2), false, 'one unread answer is not rushing');
  s = play(s, 2, ...rush);
  assert.equal(says(s, 2), true);
  assert.equal(says(s, 2, 'off'), false);
  assert.equal(says(addSignal(s, 'journal'), 2), false, 'interest takes the suggestion back');
  assert.equal(says(addSignal(s, 'scholar'), 2), false);
  s = play(s, 3, ...rush);
  assert.equal(says(s, 3), false, 'the player walked on: one chapter of rest');
  s = play(s, 4, ...rush);
  assert.equal(says(s, 4), true);
  INTEREST.forEach((name) => assert.equal(says(play(EMPTY_NUDGE, 5, ...rush, name), 5), false, name));
  assert.equal(says(play(addSignal(endChapter(EMPTY_NUDGE, 4), 'second'), 5, ...rush), 5), false, 'also interest between two chapters');
  assert.equal(says(play(play(run('moreRead'), 4), 5, ...rush), 5), true, 'interest long ago does not hide that someone got tired');
  assert.equal(says(play(run('scholar'), 5, ...rush), 5), false, 'never after Scholar mode');
  assert.equal(says(undefined, 1, 'ask', 'short'), false);
  assert.equal(says(undefined, 2, 'ask', 'short'), true);
});

test('nudge: Finish here is a small link from chapter 2, unless that chapter was rushed', () => {
  const place = (nudge, done, time = 'nudge') => finishPlace({ time, nudge, done });
  const play = (state, done, ...names) => endChapter(names.reduce(addSignal, startChapter(state)), done);
  const rush = ['nextEarly', 'nextEarly'];
  assert.equal(place(play(EMPTY_NUDGE, 1), 1), 'button', 'a clear second button after chapter 1');
  assert.equal(place(play(EMPTY_NUDGE, 1, ...rush), 1), 'button', 'never the main button after chapter 1');
  assert.equal(place(play(EMPTY_NUDGE, 2), 2), 'link');
  let s = play(EMPTY_NUDGE, 2, ...rush);
  assert.equal(place(s, 2), 'main');
  assert.equal(place(s, 2, 'off'), 'link', 'without the nudge nothing is judged');
  assert.equal(place(addSignal(s, 'journal'), 2), 'link', 'interest takes it back');
  s = play(s, 3, ...rush);
  assert.equal(place(s, 3), 'button', 'rushed again in the chapter of rest: clear, but not the main button');
  assert.equal(place(addSignal(s, 'scholar'), 3), 'link');
  assert.equal(place(play(s, 4), 4), 'link', 'a calm chapter makes it small again');
  assert.equal(place(undefined, 2, 'ask'), 'link');
});

test('nudge: Dig deeper stands out for the curious, and leads once the player has dug deeper', () => {
  const at = (score) => isCurious({ ...EMPTY_NUDGE, score });
  assert.deepEqual([at(5.75), at(6), isCurious(undefined)], [false, true, false]);
  assert.equal(isCurious(EMPTY_NUDGE, true), true, 'one look at Your discoveries or one round of second chances is enough');
  assert.equal(isCurious(run('scholar')), true, 'Scholar mode');
  assert.equal(isCurious(run('scholar', 'nextEarly', 'nextEarly', 'nextEarly')), true, 'also later on, with a low score');
  assert.equal(isCurious(run('scholar'), true), true);
  assert.equal(isCurious(run('nextEarly', 'nextEarly')), false);
  const place = (curious, dug, short = false, time = 'nudge') => deeperPlace({ time, curious, dug, short });
  assert.equal(place(false, false), 'link');
  assert.equal(place(null, false), 'link', 'a save from before this rule');
  assert.equal(place(true, false), 'button');
  assert.equal(place(true, false, true), 'button');
  assert.equal(place(false, true), 'main');
  assert.equal(place(true, true), 'main');
  assert.equal(place(true, true, true), 'button', 'a suggested ending keeps the main button');
  ['ask', 'off'].forEach((time) => {
    assert.equal(place(true, false, false, time), 'link', 'no guessing with the nudge off');
    assert.equal(place(false, true, false, time), 'main', "the player's own choice always counts");
  });
});

test('opening: every answer is kept, so the round can go on where it was', () => {
  const start = { second: false, plan: ['a', 'b'], asked: [], results: [], level: 1, streak: 0, door: null };
  const one = openingAnswer(start, 'a', true, nextLevel);
  const two = openingAnswer(JSON.parse(JSON.stringify(one)), 'b', false, nextLevel);
  assert.deepEqual([two.asked, two.results, two.plan], [['a', 'b'], [true, false], ['a', 'b']]);
  assert.deepEqual({ level: one.level, streak: one.streak }, nextLevel(1, 0, true));
  assert.deepEqual(start.asked, [], 'the earlier state is left alone');
});

test('progress: another key leaves the real game\'s progress alone', async () => {
  const store = { 'dd.quiz.v1': '{"stars":0,"answers":{},"discoveries":["x"]}' };
  const before = store['dd.quiz.v1'];
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const p = await import('../shared/quiz/progress.js?road');
  p.useProgressKey('dd.road-demo.v1');
  p.addDiscovery('a', true);
  p.resetProgress();
  assert.equal(store['dd.quiz.v1'], before);
  assert.ok(store['dd.road-demo.v1']);
  delete globalThis.localStorage;
});

test('progress: the new version starts from a copy of the old, once, and leaves the old alone', async () => {
  const old = '{"answers":{"h-1492":true},"discoveries":["h-1492"]}';
  const store = { 'dd.quiz.v1': old };
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const p = await import('../shared/quiz/progress.js?adopt');
  p.useProgressKey('dd.road-demo.v1');
  p.adoptProgress('dd.quiz.v1');
  assert.equal(p.getProgress().stars, 1);
  p.addDiscovery('h-fish', true);
  p.adoptProgress('dd.quiz.v1');
  assert.equal(p.getProgress().stars, 2, 'not copied again');
  assert.equal(store['dd.quiz.v1'], old);
  delete globalThis.localStorage;
});

test('mosaic: every tile has a place and every ring is closed, at any number', async () => {
  const { mosaicRings } = await import('../shared/quiz/road-rings.js');
  for (let n = 1; n <= 100; n++) {
    const rings = mosaicRings(n);
    assert.equal(rings.reduce((a, b) => a + b, 0), n);
    assert.ok(rings.every((c, i) => c > 0 && c <= 8 * (i + 1)), `${n}: ${rings}`);
  }
  assert.deepEqual(mosaicRings(80), [8, 16, 24, 32]);
});

test('mosaic: a place for every story of the game, and a tile never moves', async () => {
  const { mosaicTiles } = await import('../shared/quiz/road-rings.js');
  const plan = [{ chapter: 'one', ids: ['a', 'b', 'c'] }, { chapter: 'two', ids: ['d', 'e'] }];
  const ids = (answers) => mosaicTiles(plan, answers).map((x) => x.id);
  assert.deepEqual(ids({}), [null, null, null, null, null]);
  assert.deepEqual(ids({ c: true }), ['c', null, null, null, null]);
  assert.deepEqual(ids({ c: true, e: false, a: false }), ['c', 'a', null, 'e', null]);
  assert.deepEqual(mosaicTiles(plan, { c: true, a: false }).map((x) => x.right), [true, false, false, false, false]);
});

test('developer mode: off unless switched on, and kept apart from the progress', async () => {
  const store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } };
  const { devMode, setDevMode } = await import('../shared/quiz/dev-mode.js');
  assert.equal(devMode(), null);
  setDevMode('on');
  assert.equal(devMode(), 'on');
  assert.deepEqual(Object.keys(store), ['dd.developer']);
  setDevMode(null);
  assert.equal(devMode(), null);
  store['dd.developer'] = 'nonsense';
  assert.equal(devMode(), null);
  delete globalThis.localStorage;
  assert.equal(devMode(), null, 'without storage everyone gets the game');
});
