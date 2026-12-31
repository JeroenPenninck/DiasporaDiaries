import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, EASY_OPENER, OPENERS, OPENINGS, FIRST_ROUND, questionById, questionsFor } from '../shared/quiz/data/questions.js';
import { CHAPTERS } from '../shared/quiz/data/chapters.js';
import { DID_YOU_KNOW, factsFor } from '../shared/quiz/data/didyouknow.js';
import { EMBLEM_NAMES } from '../shared/quiz/emblems.js';
import { SCENE_ART } from '../shared/quiz/scene-art.js';
import { PLACES } from '../shared/data/places.js';
import { nextLevel, pickNext, needsVariety, planRound, FOLLOW, ROUND_SIZE } from '../shared/quiz/adaptive.js';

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
    (q.route || []).flat().forEach((p) => assert.ok(PLACES[p], `${q.id} unknown place ${p}`));
  }
});

test('each format carries what it needs', () => {
  for (const q of QUESTIONS) {
    if (q.format === 'choice') {
      // Three options, or four; one right answer or a list of them (a trick question).
      assert.ok([3, 4].includes(q.options.length), q.id);
      [].concat(q.answer).forEach((a) => assert.ok(Number.isInteger(a) && a >= 0 && a < q.options.length, q.id));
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
    } else if (q.format === 'whoami') {
      assert.ok(q.clues.length >= 3 && q.options.length === 4 && q.options[q.answer], q.id);
    } else if (q.format === 'script') {
      q.script.flat().forEach((id) => assert.ok(q.key.some((k) => k.id === id), `${q.id}: ${id} not in the key`));
      assert.ok(q.ask && q.options[q.answer], q.id);
    } else if (q.format === 'scene') {
      assert.ok(q.answer.length && q.answer.length < q.items.length, q.id);
      q.answer.forEach((id) => assert.ok(q.items.some((it) => it.id === id), `${q.id}: ${id}`));
    } else if (q.format === 'pack') {
      assert.ok(q.items.some((it) => it.ok) && q.items.some((it) => !it.ok), q.id);
      q.items.forEach((it) => assert.ok(it.why, `${q.id}: ${it.id} says why`));
    } else if (q.format === 'pictures' || q.format === 'pies') {
      assert.ok(Number.isInteger(q.answer), q.id); // checked in detail by the pictures, pies and sound test
    } else {
      assert.fail(`${q.id} unknown format ${q.format}`);
    }
    (q.items || []).forEach((it) => assert.ok(SCENE_ART.includes(it.art), `${q.id}: no drawing ${it.art}`));
    if (q.photos) {
      assert.equal(q.photos.length, 4, `${q.id}: photos come as a 2x2 grid`);
      assert.equal(q.photoNames?.length, q.photos.length, `${q.id}: a name per photo`);
    }
  }
});

test('ready chapters have enough questions for a round, with every format in the mix', () => {
  assert.ok(CHAPTERS.every((c) => c.status === 'ready'), 'every chapter has its questions');
  for (const id of ['highlights', ...CHAPTERS.filter((c) => c.status === 'ready').map((c) => c.id)]) {
    const pool = questionsFor(id);
    assert.ok(pool.length >= ROUND_SIZE, `${id} has only ${pool.length} questions`);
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
  assert.deepEqual(OPENINGS, ['easy', 'seinfeld', 'eisenkot', 'stew', 'puzzle']);
  Object.keys(OPENERS).forEach((o) => assert.ok(OPENINGS.includes(o), `opener for unknown opening ${o}`));
  assert.equal(EASY_OPENER, OPENERS.easy);
});

test('opening rounds: round 1 holds the five fixed questions, round 2 opens with the doors', () => {
  assert.deepEqual(FIRST_ROUND, ['h-sepharad', 'h-seinfeld', 'h-eisenkot', 'h-stew', 'h-books']);
  assert.equal(FIRST_ROUND.length, ROUND_SIZE, 'the fixed questions fill round 1');
  assert.equal(questionById('h-timeline'), undefined, 'the 1492-1497-2015 order question was removed');
  const sorted = (ids) => [...ids].sort();
  const seenFree = new Set();
  for (const first of Object.values(OPENERS)) {
    for (let run = 0; run < 40; run++) {
      const p = planRound(first, FIRST_ROUND, 'h-doors');
      assert.equal(p[0], first);
      assert.equal(p.length, ROUND_SIZE);
      assert.ok(!p.includes('h-doors') && !p.includes(FOLLOW), 'no doors in round 1');
      assert.deepEqual(sorted(p.filter(Boolean)), sorted(FIRST_ROUND), `${first}: round 1 holds the five fixed questions`);
      seenFree.add(p.indexOf(first) === 0 ? p.slice(1).join() : '');
    }
  }
  assert.ok(seenFree.size > 3, 'the fixed questions after the opener are shuffled');
  // Round 2: the doors, then the question behind the picked door, then free picks.
  assert.deepEqual(planRound('h-doors', [], 'h-doors'), ['h-doors', FOLLOW, null, null, null]);
  assert.deepEqual(planRound(undefined), [null, null, null, null, null], 'other rounds are picked freely');
  // Round 1 is not only multiple choice (the puzzle is pictures).
  const pool = questionsFor('highlights').filter((q) => q.format !== 'doors');
  for (const first of Object.values(OPENERS)) {
    for (let run = 0; run < 20; run++) {
      const plan = planRound(first, FIRST_ROUND, 'h-doors');
      const asked = [];
      plan.forEach((step, n) => {
        const pending = plan.slice(n + 1).filter(Boolean).map(questionById);
        asked.push(step ? questionById(step) : pickNext({
          pool, used: [...asked.map((q) => q.id), ...FIRST_ROUND], level: 1,
          lastFormat: asked.at(-1)?.format, needVariety: needsVariety([...asked, ...pending]),
        }));
      });
      assert.equal(new Set(asked.map((q) => q.id)).size, ROUND_SIZE);
      assert.ok(asked.some((q) => q.format !== 'choice'), `${first}: round 1 of only multiple choice`);
    }
  }
});

test('round 2 fixes only the doors and the question behind them; the rest come from the questions left', () => {
  const pool = questionsFor('highlights').filter((q) => q.format !== 'doors');
  // Plays both opening rounds as main.js does.
  const play = (plan, before, behindDoor) => {
    const asked = [];
    const planned = plan.filter((id) => id && id !== FOLLOW);
    plan.forEach((step, n) => {
      if (step === FOLLOW) { asked.push(questionById(behindDoor)); return; }
      const pending = plan.slice(n + 1).filter((id) => id && id !== FOLLOW).map(questionById);
      asked.push(step ? questionById(step) : pickNext({
        pool, used: [...before, ...asked.map((q) => q.id), ...planned, behindDoor], level: 1, anyLevel: Boolean(behindDoor),
        lastFormat: asked.at(-1)?.format, needVariety: needsVariety([...asked, ...pending]),
      }));
    });
    return asked.map((q) => q.id);
  };
  const doors = questionById('h-doors').doors.map((d) => d.id);
  const drawn = new Set();
  for (const first of Object.values(OPENERS)) {
    for (let run = 0; run < 20; run++) {
      const one = play(planRound(first, FIRST_ROUND, 'h-doors'), [], null);
      const plan2 = planRound('h-doors', [], 'h-doors');
      assert.deepEqual(plan2.slice(0, 2), ['h-doors', FOLLOW]);
      assert.ok(plan2.slice(2).every((step) => step === null), 'only the first two questions of round 2 are fixed');
      const behind = doors[run % doors.length];
      const two = play(plan2, one, behind);
      const both = [...one, ...two];
      assert.equal(new Set(both).size, both.length, 'no question twice across the two rounds');
      FIRST_ROUND.forEach((id) => assert.ok(one.includes(id), `${id} not in round 1`));
      two.slice(2).forEach((id) => { assert.ok(!one.includes(id)); drawn.add(id); });
    }
  }
  // The free places are drawn from all the leftover questions, not always the same three.
  const leftover = pool.filter((q) => !FIRST_ROUND.includes(q.id)).map((q) => q.id);
  leftover.forEach((id) => assert.ok(drawn.has(id), `${id} never drawn in round 2`));
});

test('did-you-know cards have sources', () => {
  DID_YOU_KNOW.forEach((d) => assert.ok(d.text && d.source?.length && d.chapter, d.id));
  DID_YOU_KNOW.forEach((d) => assert.ok(CHAPTERS.some((c) => c.id === d.chapter), `${d.id}: factoids belong to a chapter, not to Highlights`));
});

test('anyLevel draws without regard to difficulty', () => {
  const pool = [{ id: 'a', format: 'choice', difficulty: 1 }, { id: 'b', format: 'myth', difficulty: 3 }];
  const picks = new Set();
  for (let i = 0; i < 40; i++) picks.add(pickNext({ pool, level: 1, anyLevel: true }).id);
  assert.deepEqual([...picks].sort(), ['a', 'b']);
  assert.equal(pickNext({ pool, level: 1, rand: () => 0.99 }).id, 'a', 'without anyLevel the level still decides');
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

test('pictures, pies and sound questions are well formed', () => {
  for (const q of QUESTIONS.filter((x) => x.format === 'pictures')) {
    assert.equal(q.pictures.length, 3);
    assert.ok(q.pictures[q.answer], `${q.id} answer`);
    q.pictures.forEach((pic) => assert.ok(pic.alt && pic.caption && pic.src, `${q.id} picture`));
  }
  for (const q of QUESTIONS.filter((x) => x.format === 'pies')) {
    assert.ok(q.options.every((n) => n >= 0 && n <= 100), `${q.id} percentages`);
    assert.ok(q.options[q.answer] !== undefined, `${q.id} answer`);
  }
  for (const q of QUESTIONS.filter((x) => x.audio)) {
    assert.ok(q.words?.original?.length && q.words.credit, `${q.id} needs its words written out`);
    assert.ok(q.words.button && q.words.hide && q.words.heading, `${q.id} labels`);
  }
});

test('every asset a question points to exists', async () => {
  const { existsSync } = await import('node:fs');
  for (const q of QUESTIONS) {
    const files = [q.audio?.src, ...(q.pictures || []).map((p) => p.src)].filter(Boolean);
    files.forEach((f) => assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${q.id}: ${f} missing`));
  }
});

test('the Sabbath stew question keeps its answers in their original order', () => {
  const q = questionById('h-stew');
  assert.equal(q.fixedOrder, true);
  assert.deepEqual(q.options, ['Hamin', 'Dafina', 'Skhina', 'Tfina']);
});

test('no question or factoid cites Wikipedia or Wiktionary', () => {
  for (const item of [...QUESTIONS, ...DID_YOU_KNOW]) {
    (item.source || []).forEach((s) => {
      assert.doesNotMatch(`${s.label} ${s.url || ''}`, /wikipedia|wiktionary/i, `${item.id} cites ${s.label}`);
    });
  }
});

test('the script puzzle spells the newspaper\'s real title', () => {
  const q = questionById('ot-script');
  const read = (part) => q.script.map((w) => w.map((id) => q.key.find((k) => k.id === id)[part]).join('')).join(' ');
  assert.equal(read('he'), 'איל טיימפו');
  assert.equal(read('la'), 'el tiempo');
});

test('cards the player has not seen yet come first', () => {
  const [a, b] = DID_YOU_KNOW.filter((d) => d.chapter === 'ottoman').map((d) => d.id);
  assert.deepEqual(factsFor('ottoman', { facts: [a] }).map((d) => d.id), [b]);
  assert.equal(factsFor('ottoman', { facts: [a, b] }).length, 2, 'all seen: they may come again');
  assert.equal(factsFor('ottoman', { facts: [a, b] }, false).length, 0, 'Dig deeper shows only a new one');
  // Mansa Musa's card names the mapmaker, which is the answer of the atlas question.
  assert.ok(!factsFor('sepharad').some((d) => d.id === 'dyk-musa'));
  assert.ok(factsFor('sepharad', { answers: { 'se-atlas': false } }).some((d) => d.id === 'dyk-musa'));
  DID_YOU_KNOW.filter((d) => d.needs).forEach((d) => assert.equal(questionById(d.needs)?.chapter, d.chapter, d.id));
  assert.ok(factsFor('shoah').every((d) => d.calm));
  assert.equal(new Set(DID_YOU_KNOW.map((d) => d.id)).size, DID_YOU_KNOW.length);
});

test('card pictures exist, and labels that give the answer away wait for the answer', async () => {
  const { IMAGES } = await import('../shared/quiz/data/images.js');
  DID_YOU_KNOW.forEach((d) => assert.ok(!d.image || IMAGES[d.image], d.id));
  const { QUESTION_CLASSIFICATION } = await import('../shared/quiz/data/classifications.js');
  ['se-atlas', 'e-music', 'ex-teresa', 'sh-sarajevo'].forEach((id) => assert.equal(QUESTION_CLASSIFICATION[id].after, true, id));
});
