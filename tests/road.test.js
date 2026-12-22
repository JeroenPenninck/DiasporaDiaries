import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../shared/quiz/data/chapters.js';
import { questionById, questionsFor } from '../shared/quiz/data/questions.js';
import { FIGURES } from '../shared/data/figures.js';
import { CORE, CORE_SIZE, SIDE_STOPS, MILESTONES, coreOf, deeperOf, anyQuestion } from '../shared/quiz/road-data.js';
import {
  OPTIONS, DEFAULTS, readOptions, optionsQuery, gateFor, wrongQuestions, comingBack, mixIn, offersEnding, scholarMarks, matchFigures, openingAnswer,
} from '../shared/quiz/road-logic.js';
import { nextLevel } from '../shared/quiz/adaptive.js';
import { NUDGE, EMPTY_NUDGE, addSignal, deeperPlace, fadeScore, isCurious, suggestion, mainRoute, moreSignal, nextSignal, slideSignal, readingMs, SIGNAL_NAMES } from '../shared/quiz/road-nudge.js';

const order = CHAPTERS.map((c) => c.id);
const core = Object.fromEntries(order.map((id) => [id, coreOf(id).map((q) => q.id)]));
const answersFor = (chapterId, right) => Object.fromEntries(core[chapterId].map((id, i) => [id, i < right]));

test('road: every chapter has five core questions and Dig deeper holds the rest', () => {
  for (const id of order) {
    const ids = core[id];
    assert.equal(ids.length, CORE_SIZE, id);
    assert.equal(new Set(ids).size, CORE_SIZE, id);
    const deeper = deeperOf(id).map((q) => q.id);
    assert.ok(!deeper.some((q) => ids.includes(q)), `${id}: a question in both`);
    questionsFor(id).forEach((q) => assert.ok(ids.includes(q.id) || deeper.includes(q.id), `${q.id} is nowhere`));
  }
  Object.entries(CORE).forEach(([id, ids]) => ids.forEach((q) => assert.equal(questionById(q)?.chapter, id, q)));
});

test('road: placeholders are labelled and state nothing', () => {
  const all = order.flatMap((id) => coreOf(id)).filter((q) => q.placeholder);
  assert.ok(all.length > 0);
  all.forEach((q) => {
    assert.equal(q.prompt, 'Placeholder question');
    assert.ok(!questionById(q.id), 'never among the real questions');
    assert.equal(anyQuestion(q.id), q);
    assert.deepEqual(q.route, []);
    assert.doesNotMatch(`${q.reveal} ${q.more}`, /\d/, 'no years or figures');
  });
});

test('road: the side stops use exactly the Who Knew? questions the opening leaves', () => {
  const left = questionsFor('highlights').length - 10;
  assert.equal(Object.values(SIDE_STOPS).reduce((a, b) => a + b, 0), left);
});

test('road options: every combination has a link that reads back the same', () => {
  assert.deepEqual(readOptions(''), DEFAULTS);
  assert.deepEqual(readOptions('?gate=nonsense&bonus=toString'), DEFAULTS);
  for (const [k, o] of Object.entries(OPTIONS)) {
    for (const v of Object.keys(o.values)) {
      const options = { ...DEFAULTS, [k]: v };
      assert.deepEqual(readOptions(optionsQuery(options)), options);
    }
  }
});

test('gate: finishing opens the next chapter whatever the score, and only the next', () => {
  const base = { gate: 'finish', order, core, answers: answersFor(order[0], 0) };
  assert.equal(gateFor({ ...base, index: 0, done: [] }).open, true);
  assert.equal(gateFor({ ...base, index: 1, done: [] }).open, false);
  assert.equal(gateFor({ ...base, index: 1, done: [order[0]] }).open, true);
  assert.equal(gateFor({ ...base, index: 2, done: [order[0]] }).open, false);
  assert.equal(gateFor({ ...base, gate: 'open', index: 9, done: [] }).open, true);
});

test('gate: points ask for 3 of 5; replaying or bonus points make up the difference', () => {
  const at = (right, bonus = 0) => gateFor({ gate: 'points', index: 1, order, core, answers: answersFor(order[0], right), done: [order[0]], bonus });
  assert.equal(at(3).open, true);
  assert.equal(at(2).open, false);
  assert.equal(at(2).missed.length, 3);
  assert.deepEqual([at(1, 1).open, at(1, 2).open], [false, true]);
  assert.equal(at(2, 9).bonus, 1, 'only the points needed are used');
  assert.equal(at(5, 9).bonus, 0);
});

test('gate: the soft gate looks at three chapters, only before chapters 4, 7 and 10', () => {
  const answers = Object.assign({}, ...order.map((id) => answersFor(id, 2)));
  const at = (index, a = answers) => gateFor({ gate: 'soft', index, order, core, answers: a, done: order.slice(0, index) });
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

test('wrong questions: each option brings them back at its own moment only', () => {
  const met = ['a', 'b', 'c', 'd'];
  const answers = { a: false, b: false, c: false, d: true };
  const at = (option, moment, chapterCore = ['c', 'd']) => comingBack({ option, moment, met, answers, chapterCore });
  assert.deepEqual(at('anytime', 'road'), ['a', 'b', 'c']);
  assert.deepEqual(at('anytime', 'chapterEnd'), []);
  assert.deepEqual(at('end', 'road'), []);
  assert.deepEqual(at('end', 'roadEnd'), ['a', 'b', 'c']);
  assert.deepEqual(at('chapter', 'chapterEnd'), ['c']);
  assert.deepEqual(at('chapter', 'roadEnd'), []);
  assert.deepEqual(at('mixed', 'chapterStart'), ['a', 'b'], 'at most two');
  assert.deepEqual(mixIn(['1', '2', '3', '4', '5'], ['a', 'b']), ['1', '2', 'a', '3', 'b', '4', '5']);
});

test('endings: after each chapter, at the milestones, or only in the menu', () => {
  const offered = (o) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => offersEnding(o, n, MILESTONES));
  assert.equal(offered('chapter').length, 10);
  assert.deepEqual(offered('milestones'), [3, 6, 10]);
  assert.deepEqual(offered('menu'), [10], 'the last chapter always has an ending');
  assert.equal(offersEnding('chapter', 0, MILESTONES), false);
});

test('Scholar star: per question, per whole chapter, or not at all', () => {
  const ids = ['a', 'b', 'c'];
  assert.deepEqual(scholarMarks('question', ids, ['b'], ['a', 'b']), { questions: ['b'], chapter: false });
  assert.equal(scholarMarks('chapter', ids, ['b'], ['a', 'b']).chapter, false);
  assert.equal(scholarMarks('chapter', ids, [], ['a', 'b', 'c']).chapter, true);
  assert.deepEqual(scholarMarks('none', ids, ids, ids), { questions: [], chapter: false });
});

test('figure match: most shared places first, ties kept, none without places', () => {
  const m = matchFigures(FIGURES, ['amsterdam', 'london', 'madeira']);
  assert.deepEqual(m.map((x) => x.figure.id), ['menasseh']);
  assert.deepEqual(m[0].places, ['madeira', 'amsterdam', 'london']);
  assert.ok(matchFigures(FIGURES, ['newyork']).length > 1);
  assert.deepEqual(matchFigures(FIGURES, []), []);
});

const run = (...names) => names.reduce(addSignal, EMPTY_NUDGE);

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
  assert.equal(suggestion(hurried), 'short');
  assert.equal(suggestion(['moreRead', 'moreRead'].reduce(addSignal, hurried)), 'long');
  // A save from before the floor existed gets no points back for hurrying.
  const old = { ...EMPTY_NUDGE, score: -16, sums: { nextEarly: -16 }, earlyRow: 18 };
  assert.equal(addSignal(old, 'nextEarly').score, -16);
});

test('nudge: the slides alone never give the short route', () => {
  const tapped = run(...Array(9).fill('slideFast'));
  assert.equal(tapped.score, NUDGE.limits.slideFast);
  assert.equal(suggestion(tapped), 'long');
  // A save from before this limit gets no points back.
  assert.equal(addSignal({ ...EMPTY_NUDGE, score: -3, sums: { slideFast: -3 } }, 'slideFast').score, -3);
});

test('nudge: leaving the tab is at most a small push', () => {
  assert.equal(run(...Array(9).fill('leftTab')).score, NUDGE.limits.leftTab);
});

test('nudge: Scholar mode rules out the short route, also after it is switched off', () => {
  const hurried = run(...Array(8).fill('nextEarly'));
  assert.equal(suggestion(hurried), 'short');
  assert.equal(suggestion(addSignal(hurried, 'scholar')), 'long');
  assert.equal(suggestion(run('scholar', ...Array(20).fill('nextEarly'))), 'long');
  assert.equal(mainRoute({ time: 'ask', asked: 'short', nudge: run('scholar') }), 'long');
});

test('nudge: the time option decides whether the score or the answer counts', () => {
  const hurried = run(...Array(8).fill('nextEarly'));
  assert.equal(mainRoute({ time: 'nudge', nudge: hurried }), 'short');
  assert.equal(mainRoute({ time: 'off', nudge: hurried }), 'long');
  assert.equal(mainRoute({ time: 'ask', asked: 'long', nudge: hurried }), 'long');
  assert.equal(mainRoute({ time: 'ask', asked: 'short', nudge: EMPTY_NUDGE }), 'short');
});

test('nudge: a plus fades after a chapter, a minus stays', () => {
  const after = (score) => fadeScore({ ...EMPTY_NUDGE, score }).score;
  assert.deepEqual([after(8), after(2.5), after(0.25), after(0), after(-2), after(-6)], [4, 1.25, 0, 0, -2, -6]);
  assert.equal(fadeScore(undefined).score, 0);
  assert.equal(fadeScore({ ...EMPTY_NUDGE, score: 8 }).log[0].name, 'fade');
  assert.ok(SIGNAL_NAMES.fade);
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
  assert.equal(place(true, true, true), 'button', 'the short route keeps the main button');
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

test('mosaic: every tile has a place and every ring is closed, at any number', async () => {
  const { mosaicRings } = await import('../shared/quiz/road-rings.js');
  for (let n = 1; n <= 100; n++) {
    const rings = mosaicRings(n);
    assert.equal(rings.reduce((a, b) => a + b, 0), n);
    assert.ok(rings.every((c, i) => c > 0 && c <= 8 * (i + 1)), `${n}: ${rings}`);
  }
  assert.deepEqual(mosaicRings(80), [8, 16, 24, 32]);
});
