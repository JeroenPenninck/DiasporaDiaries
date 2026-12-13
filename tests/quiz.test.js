import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, EASY_OPENER, OPENERS, OPENINGS, FIRST_ROUND, questionById, questionsFor } from '../shared/quiz/data/questions.js';
import { CHAPTERS } from '../shared/quiz/data/chapters.js';
import { DID_YOU_KNOW } from '../shared/quiz/data/didyouknow.js';
import { EMBLEM_NAMES } from '../shared/quiz/emblems.js';
import { PLACES } from '../shared/data/places.js';
import { nextLevel, pickNext, needsVariety, forcedSlots, ROUND_SIZE } from '../shared/quiz/adaptive.js';

const seq = (...values) => { let i = 0; return () => values[i++ % values.length]; };

test('every question is complete, sourced and marked as draft', () => {
  const ids = new Set();
  for (const q of QUESTIONS) {
    assert.ok(!ids.has(q.id), `duplicate id ${q.id}`);
    ids.add(q.id);
    for (const k of ['chapter', 'format', 'difficulty', 'emblem', 'hook', 'prompt', 'reveal', 'more']) {
      assert.ok(q[k], `${q.id} lacks ${k}`);
    }
    assert.ok([1, 2, 3].includes(q.difficulty), `${q.id} difficulty`);
    assert.ok(EMBLEM_NAMES.includes(q.emblem), `${q.id} emblem ${q.emblem}`);
    assert.ok(Array.isArray(q.source) && q.source.length, `${q.id} has no source`);
    q.source.forEach((s) => assert.ok(s.label, `${q.id} source without label`));
    assert.ok(['draft', 'approved'].includes(q.status), `${q.id} status`);
    (q.route || []).forEach((p) => assert.ok(PLACES[p], `${q.id} unknown place ${p}`));
  }
});

test('each format carries what it needs', () => {
  for (const q of QUESTIONS) {
    if (q.format === 'choice') {
      assert.equal(q.options.length, 3, q.id);
      assert.ok(q.answer >= 0 && q.answer < 3, q.id);
    } else if (q.format === 'myth') {
      assert.ok(['myth', 'fact'].includes(q.answer), q.id);
    } else if (q.format === 'map') {
      assert.ok(q.clue, `${q.id} map question needs a clue (the reason to go)`);
      assert.ok(q.places.includes(q.answer), q.id);
      q.places.forEach((p) => assert.ok(PLACES[p], `${q.id} unknown place ${p}`));
      if (q.from) assert.ok(PLACES[q.from], q.id);
    } else if (q.format === 'order') {
      assert.ok(q.cards.length >= 3, q.id);
      q.cards.forEach((c) => {
        assert.ok(c.text && c.year, q.id);
        assert.doesNotMatch(c.text, /\b(born|dies|died|death|birth)\b/i, `${q.id}: no birth or death cards`);
      });
    } else if (q.format === 'doors') {
      assert.equal(q.doors.length, 3, q.id);
      q.doors.forEach((d) => assert.ok(questionById(d.id) && d.label && EMBLEM_NAMES.includes(d.emblem), `${q.id} door ${d.id}`));
    } else {
      assert.fail(`${q.id} unknown format ${q.format}`);
    }
  }
});

test('ready chapters have enough questions for a round, with every format in the mix', () => {
  for (const id of ['highlights', ...CHAPTERS.filter((c) => c.status === 'ready').map((c) => c.id)]) {
    const pool = questionsFor(id);
    assert.ok(pool.length >= ROUND_SIZE + 3, `${id} has only ${pool.length} questions`);
    const choice = pool.filter((q) => q.format === 'choice').length;
    assert.ok(choice < pool.length, `${id} needs formats other than multiple choice`);
  }
  CHAPTERS.forEach((c) => assert.ok(PLACES[c.anchor], `chapter ${c.id} anchor`));
});

test('openings start with an easy question', () => {
  Object.values(OPENERS).forEach((id) => {
    const q = questionById(id);
    assert.ok(q, `missing ${id}`);
    assert.equal(q.chapter, 'highlights');
    assert.equal(q.difficulty, 1, `${id} should be easy`);
  });
  assert.equal(questionById('h-doors').doors.length, 3);
  assert.deepEqual(OPENINGS, ['door', 'easy', 'seinfeld', 'eisenkot']);
  Object.keys(OPENERS).forEach((o) => assert.ok(OPENINGS.includes(o), `opener for unknown opening ${o}`));
  assert.equal(EASY_OPENER, OPENERS.easy);
});

test('the first round always holds the easy, Seinfeld and Eisenkot questions, whatever the opening', () => {
  assert.deepEqual(FIRST_ROUND, ['h-sepharad', 'h-seinfeld', 'h-eisenkot']);
  assert.deepEqual(forcedSlots(3), [1, 3, 4]);
  assert.deepEqual(forcedSlots(1), [2]);
  assert.deepEqual(forcedSlots(2), [1, 3]);
  assert.deepEqual(forcedSlots(0), []);
  const openers = Object.values(OPENERS);
  for (const first of openers) {
    const forced = FIRST_ROUND.filter((id) => id !== first);
    const slots = forcedSlots(forced.length);
    const round = [first];
    for (let n = 1; n < ROUND_SIZE; n++) {
      const s = slots.indexOf(n);
      round.push(s >= 0 ? forced[s] : `picked-${n}`);
    }
    FIRST_ROUND.forEach((id) => assert.ok(round.includes(id), `${first}: round lacks ${id}`));
    assert.equal(new Set(round).size, ROUND_SIZE, `${first}: a question twice`);
  }
  // Played as main.js does: the free slots still bring a format other than multiple choice.
  const pool = questionsFor('highlights');
  for (const first of openers) {
    for (let run = 0; run < 20; run++) {
      const forced = FIRST_ROUND.filter((id) => id !== first);
      const slots = forcedSlots(forced.length);
      const asked = [questionById(first)];
      for (let n = 1; n < ROUND_SIZE; n++) {
        const s = slots.indexOf(n);
        const pending = forced.filter((id) => !asked.some((q) => q.id === id)).map(questionById);
        asked.push(s >= 0 ? questionById(forced[s]) : pickNext({
          pool, used: [...asked.map((q) => q.id), ...forced, first], level: 1,
          lastFormat: asked.at(-1).format, needVariety: needsVariety([...asked, ...pending]),
        }));
      }
      assert.equal(new Set(asked.map((q) => q.id)).size, ROUND_SIZE, `${first}: a question twice`);
      assert.ok(asked.some((q) => !['choice', 'doors'].includes(q.format)), `${first}: a first round of only multiple choice`);
    }
  }
});

test('did-you-know cards have sources', () => {
  DID_YOU_KNOW.forEach((d) => assert.ok(d.text && d.source?.length && d.chapter, d.id));
});

test('difficulty adapts: two right step up, a miss steps down, within 1–3', () => {
  assert.deepEqual(nextLevel(1, 0, true), { level: 1, streak: 1 });
  assert.deepEqual(nextLevel(1, 1, true), { level: 2, streak: 0 });
  assert.deepEqual(nextLevel(3, 1, true), { level: 3, streak: 0 });
  assert.deepEqual(nextLevel(2, 1, false), { level: 1, streak: 0 });
  assert.deepEqual(nextLevel(1, 0, false), { level: 1, streak: 0 });
});

test('pickNext prefers unseen questions near the level and avoids repeating a format', () => {
  const pool = [
    { id: 'a', difficulty: 1, format: 'choice' },
    { id: 'b', difficulty: 1, format: 'myth' },
    { id: 'c', difficulty: 3, format: 'map' },
    { id: 'd', difficulty: 2, format: 'choice' },
  ];
  assert.equal(pickNext({ pool, level: 1, lastFormat: 'choice', rand: seq(0) }).id, 'b');
  assert.equal(pickNext({ pool, level: 3, rand: seq(0) }).id, 'c');
  assert.equal(pickNext({ pool, level: 1, seen: ['a', 'b'], rand: seq(0) }).id, 'd');
  assert.equal(pickNext({ pool, used: ['a', 'b', 'c', 'd'] }), null);
  assert.equal(pickNext({ pool: [pool[0], pool[3], pool[2]], level: 1, needVariety: true, rand: seq(0) }).id, 'c');
});

test('a simulated round of each ready chapter has 5 different questions and some variety', () => {
  for (const id of ['highlights', 'dutch', 'newworld']) {
    for (let run = 0; run < 30; run++) {
      const pool = questionsFor(id);
      const asked = [];
      let level = 1;
      let streak = 0;
      for (let n = 0; n < ROUND_SIZE; n++) {
        const q = pickNext({ pool, used: asked.map((a) => a.id), level, lastFormat: asked.at(-1)?.format, needVariety: needsVariety(asked) });
        asked.push(q);
        ({ level, streak } = nextLevel(level, streak, Math.random() > 0.4));
      }
      assert.equal(new Set(asked.map((q) => q.id)).size, ROUND_SIZE);
      assert.ok(asked.some((q) => q.format !== 'choice'), `${id}: a round of only multiple choice`);
    }
  }
});

test('every image is licensed for reuse, credited, linked to its source and present on disk', async () => {
  const { IMAGES, QUESTION_IMAGES, CARD_IMAGES, IMAGE_DIR, PENDING } = await import('../shared/quiz/data/images.js');
  const { existsSync } = await import('node:fs');
  const OK = ['Public domain', 'CC0', 'Attribution', 'CC BY 4.0', 'CC BY 3.0', 'CC BY-SA 2.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0', 'CC BY 2.0', 'GODL-India'];
  for (const [key, img] of Object.entries(IMAGES)) {
    assert.ok(OK.includes(img.license), `${key}: license ${img.license} not on the allowed list`);
    for (const k of ['alt', 'caption', 'credit', 'page']) assert.ok(img[k], `${key} lacks ${k}`);
    assert.match(img.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, key);
    if (!PENDING.includes(key)) assert.ok(existsSync(new URL(`../${IMAGE_DIR}${key}.jpg`, import.meta.url)), `${key}.jpg missing`);
  }
  PENDING.forEach((key) => assert.ok(IMAGES[key], `pending image ${key} has no entry`));
  for (const [qid, key] of Object.entries({ ...QUESTION_IMAGES, ...CARD_IMAGES })) {
    assert.ok(questionById(qid), `image mapped to unknown question ${qid}`);
    assert.ok(IMAGES[key], `${qid} -> unknown image ${key}`);
  }
});

test('classification labels use the Sephardi Spaces Archive terms and known questions', async () => {
  const { CLASSIFICATIONS, QUESTION_CLASSIFICATION } = await import('../shared/quiz/data/classifications.js');
  for (const [qid, c] of Object.entries(QUESTION_CLASSIFICATION)) {
    assert.ok(questionById(qid), `label for unknown question ${qid}`);
    assert.ok(CLASSIFICATIONS.includes(c.label), `${qid}: "${c.label}" is not an Archive classification`);
    if (c.archive !== undefined) assert.ok(Number.isInteger(c.archive) && c.archive > 0, `${qid}: archive id`);
  }
  // The North Africa & Middle East chapter must label every story (Sephardi vs Mizrahi matters there).
  questionsFor('east').forEach((q) => assert.ok(QUESTION_CLASSIFICATION[q.id], `${q.id} needs a classification`));
});

test('every chapter has its own pin on the map', () => {
  const anchors = CHAPTERS.map((c) => c.anchor);
  assert.equal(new Set(anchors).size, anchors.length, 'two chapters share a map pin');
  CHAPTERS.forEach((c) => assert.ok(c.title && c.era && c.teaser && ['ready', 'soon'].includes(c.status), c.id));
});

test('order questions with a place on every card can be played on a map', async () => {
  const { hasMapMode } = await import('../shared/quiz/formats/order.js').catch(() => ({}));
  const orderQs = QUESTIONS.filter((q) => q.format === 'order');
  for (const q of orderQs) {
    q.cards.forEach((c) => { if (c.place) assert.ok(PLACES[c.place], `${q.id} unknown place ${c.place}`); });
    if (q.from) assert.ok(PLACES[q.from], q.id);
  }
  if (hasMapMode) assert.ok(hasMapMode(questionById('h-maimonides')), 'Maimonides should offer the map view');
});

test('stars count only the latest answer to each question', async () => {
  const store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const { addDiscovery, getProgress, resetProgress } = await import('../shared/quiz/progress.js');
  resetProgress();
  addDiscovery('a', true);
  addDiscovery('b', false);
  addDiscovery('a', true); // repeat, right again: no extra star
  assert.equal(getProgress().stars, 1);
  addDiscovery('b', true); // repeat, now right
  assert.equal(getProgress().stars, 2);
  addDiscovery('a', false); // repeat, now wrong: its star goes
  assert.equal(getProgress().stars, 1);
  assert.ok(getProgress().stars <= getProgress().discoveries.length);
  delete globalThis.localStorage;
});
