// The rules of the road prototype. Pure functions: no DOM, no storage.
import { CHAPTERS } from './data/chapters.js';

/** The switches. The first value of each is the earlier recommendation and the default. */
export const OPTIONS = {
  gate: { label: 'Opening the next chapter', values: { finish: 'Finishing opens it', points: 'Points: 3 of 5 right', soft: 'Soft gate before chapters 4, 7, 10', open: 'Everything open' } },
  souvenir: { label: 'Souvenir', values: { diary: 'Diary with stamps', map: 'Migration map in gold', mosaic: 'Tile mosaic', figure: 'Matching Sephardi figure' } },
  wrong: { label: 'Wrong questions come back', values: { anytime: 'Second chances, any time', end: 'After the last chapter', chapter: 'At the end of each chapter', mixed: 'Mixed into later chapters' } },
  ending: { label: 'Ending for a short player', values: { chapter: 'Finish here after each chapter', milestones: 'At chapters 3, 6 and 10', menu: 'A button in the menu' } },
  bonus: { label: 'Bonus points in Who Knew?', values: { off: 'Off', on: 'On' } },
  time: { label: 'Time preference', values: { nudge: 'Quiet nudge', ask: 'Ask directly', off: 'Neither' } },
  scholar: { label: 'Scholar star', values: { question: 'Marked per question', chapter: 'Per chapter', none: 'Not marked' } },
};

export const DEFAULTS = Object.fromEntries(Object.entries(OPTIONS).map(([k, o]) => [k, Object.keys(o.values)[0]]));

/** Options from the address; anything unknown falls back to the default. */
export function readOptions(search = '') {
  const params = new URLSearchParams(search);
  return Object.fromEntries(Object.entries(OPTIONS).map(([k, o]) => {
    const v = params.get(k);
    return [k, v !== null && Object.hasOwn(o.values, v) ? v : DEFAULTS[k]];
  }));
}

/** The address of a combination: every option written out, so the link keeps its meaning. */
export function optionsQuery(options) {
  return `?${new URLSearchParams(Object.keys(OPTIONS).map((k) => [k, options[k]]))}`;
}

// ------------------------------------------------------------------ gates

export const GATE = { need: 3, softBefore: [4, 7, 10], softSpan: 3, softNeed: 8 };

/**
 * May the player go on to chapter `index` (0-based)?
 *   order   chapter ids in road order
 *   core    id -> its core question ids
 *   answers question id -> is the latest answer right?
 *   done    ids of finished chapters
 *   bonus   points from Who Knew? that count for this gate (0 when the option is off)
 * Returns { open, soft, need, have, total, missed, bonus }: `missed` are the questions to replay.
 */
export function gateFor({ gate, index, order, core, answers, done, bonus = 0 }) {
  const pass = { open: true, soft: false, need: 0, have: 0, total: 0, missed: [], bonus: 0 };
  if (index <= 0 || gate === 'open') return pass;
  // Except when everything is open, the road is walked in order.
  if (!order.slice(0, index).every((id) => done.includes(id))) return { ...pass, open: false, order: true };
  if (gate === 'finish') return pass;
  const soft = gate === 'soft';
  if (soft && !GATE.softBefore.includes(index + 1)) return pass;
  const span = soft ? order.slice(Math.max(0, index - GATE.softSpan), index) : [order[index - 1]];
  const ids = span.flatMap((id) => core[id]);
  const missed = ids.filter((id) => !answers[id]);
  const need = soft ? GATE.softNeed : GATE.need;
  const right = ids.length - missed.length;
  const used = Math.min(bonus, Math.max(0, need - right));
  return { open: right + used >= need, soft, need, have: right + used, total: ids.length, missed, bonus: used };
}

// ------------------------------------------------------------------ wrong questions

/** Every question whose latest answer was wrong, in the order the player met them. */
export function wrongQuestions(met, answers) {
  return met.filter((id) => answers[id] === false);
}

export const MIX_MAX = 2;

/**
 * Which missed questions come back, and where, for each option.
 *   moment: 'road' (the road screen), 'chapterEnd', 'chapterStart' or 'roadEnd'
 */
export function comingBack({ option, moment, met, answers, chapterCore = [] }) {
  const wrong = wrongQuestions(met, answers);
  if (option === 'anytime') return moment === 'road' || moment === 'roadEnd' ? wrong : [];
  if (option === 'end') return moment === 'roadEnd' ? wrong : [];
  if (option === 'chapter') return moment === 'chapterEnd' ? wrong.filter((id) => chapterCore.includes(id)) : [];
  if (option === 'mixed') return moment === 'chapterStart' ? wrong.filter((id) => !chapterCore.includes(id)).slice(0, MIX_MAX) : [];
  return [];
}

/** The rounds' order with earlier misses spread between the core questions, never first or last. */
export function mixIn(core, extra) {
  const out = [...core];
  extra.forEach((id, i) => out.splice(Math.min(2 + i * 2, out.length - 1), 0, id));
  return out;
}

// ------------------------------------------------------------------ endings

/** Does this moment offer "Finish here"? `done` counts finished chapters. */
export function offersEnding(option, done, milestones) {
  if (done >= CHAPTERS.length) return true;
  if (option === 'chapter') return done > 0;
  if (option === 'milestones') return milestones.includes(done);
  return false;
}

// ------------------------------------------------------------------ Scholar star

/**
 * Is a chapter (or question) marked? `marks` holds the ids answered right in Scholar mode,
 * `played` the ids answered in Scholar mode at all.
 */
export function scholarMarks(option, ids, marks, played) {
  if (option === 'question') return { questions: ids.filter((id) => marks.includes(id)), chapter: false };
  if (option === 'chapter') return { questions: [], chapter: ids.length > 0 && ids.every((id) => played.includes(id)) };
  return { questions: [], chapter: false };
}

// ------------------------------------------------------------------ the matching figure

/** The figures that share most places with the player's stories: [{ figure, places }], best first, ties together. */
export function matchFigures(figures, visited) {
  const seen = new Set(visited);
  const scored = figures
    .map((figure) => ({ figure, places: [...new Set(figure.route)].filter((p) => seen.has(p)) }))
    .filter((m) => m.places.length);
  const best = Math.max(0, ...scored.map((m) => m.places.length));
  return scored.filter((m) => m.places.length === best);
}

/**
 * An opening round under way, kept after every answer so that a look at Your discoveries or a
 * reload carries on at the same place: { second, plan, asked, results, level, streak, door }.
 */
export function openingAnswer(opening, id, correct, nextLevel) {
  return {
    ...opening,
    asked: [...opening.asked, id],
    results: [...opening.results, Boolean(correct)],
    ...nextLevel(opening.level, opening.streak, correct),
  };
}
