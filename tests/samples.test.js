// The new question types on trial. Goes along with the temporary samples tab.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLES } from '../shared/quiz/data/samples.js';
import { SCENE_ART } from '../shared/quiz/scene-art.js';
import { EMBLEM_NAMES } from '../shared/quiz/emblems.js';

test('every sample is complete and sourced, without Wikipedia', () => {
  assert.equal(new Set(SAMPLES.map((q) => q.id)).size, SAMPLES.length);
  for (const q of SAMPLES) {
    for (const k of ['type', 'format', 'hook', 'prompt', 'reveal', 'more']) assert.ok(q[k], `${q.id} lacks ${k}`);
    assert.ok(EMBLEM_NAMES.includes(q.emblem), q.id);
    assert.ok(q.source.length, q.id);
    q.source.forEach((s) => assert.doesNotMatch(`${s.label} ${s.url}`, /wikipedia|wiktionary/i, q.id));
  }
});

test('every sample has one right answer', () => {
  for (const q of SAMPLES) {
    if (q.format === 'whoami' || q.format === 'script') assert.ok(q.options[q.answer], q.id);
    if (q.format === 'whoami') assert.ok(q.clues.length >= 3, q.id);
    if (q.format === 'script') q.script.flat().forEach((id) => assert.ok(q.key.some((k) => k.id === id), `${q.id}: ${id} not in the key`));
    if (q.format === 'scene') q.answer.forEach((id) => assert.ok(q.items.some((it) => it.id === id), `${q.id}: ${id}`));
    if (q.format === 'pack') {
      assert.ok(q.items.some((it) => it.ok) && q.items.some((it) => !it.ok), q.id);
      q.items.forEach((it) => assert.ok(it.why, `${q.id}: ${it.id} says why`));
    }
    (q.items || []).forEach((it) => assert.ok(SCENE_ART.includes(it.art), `${q.id}: no drawing ${it.art}`));
  }
});

test('the script puzzle spells the newspaper\'s real title', () => {
  const q = SAMPLES.find((s) => s.format === 'script');
  const read = (part) => q.script.map((w) => w.map((id) => q.key.find((k) => k.id === id)[part]).join('')).join(' ');
  assert.equal(read('he'), 'איל טיימפו');
  assert.equal(read('la'), 'el tiempo');
});
