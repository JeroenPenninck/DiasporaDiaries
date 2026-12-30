// The rules of the road. Pure functions: no DOM, no storage.
import { OPEN_CHAPTERS } from './road-data.js';

/** The switches. The first value of each is the earlier recommendation and the default. */
export const OPTIONS = {
  souvenir: { label: 'Souvenir', values: { diary: 'Diary with stamps', map: 'Migration map in gold', mosaic: 'Tile mosaic', figure: 'Matching Sephardi figure' } },
  ending: { label: 'Ending for a short player', values: { chapter: 'Finish here after each chapter', milestones: 'At chapters 3, 6 and 10', menu: 'A button in the menu' } },
  time: { label: 'Time preference', values: { nudge: 'Quiet nudge', ask: 'Ask directly', off: 'Neither' } },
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

/** The shares of right answers a gate asks for; a chapter may still have fewer than five questions. */
export const GATE = { need: 4 / 5, softBefore: [4, 7, 10], softSpan: 3, softNeed: 8 / 15 };
export const needOf = (share, total) => Math.ceil(share * total - 1e-9);

/**
 * May the player go on to chapter `index` (0-based)?
 *   mode    'soft' on the journey: a gentle stop now and then, never closed; 'points' in Challenge
 *           mode: every chapter asks for enough right answers in the one before; 'open' on a short trip
 *   order   chapter ids in road order
 *   core    id -> its core question ids
 *   answers question id -> is the latest answer right?
 *   done    ids of finished chapters
 * Returns { open, soft, need, have, total, missed }: `missed` are the questions to replay.
 */
export function gateFor({ mode, index, order, core, answers, done }) {
  const pass = { open: true, soft: false, need: 0, have: 0, total: 0, missed: [] };
  if (index <= 0 || mode === 'open') return pass;
  // Except on a short trip, the road is walked in order.
  if (!order.slice(0, index).every((id) => done.includes(id))) return { ...pass, open: false, order: true };
  const soft = mode === 'soft';
  if (soft && !GATE.softBefore.includes(index + 1)) return pass;
  const span = soft ? order.slice(Math.max(0, index - GATE.softSpan), index) : [order[index - 1]];
  const ids = span.flatMap((id) => core[id]);
  const missed = ids.filter((id) => !answers[id]);
  const need = needOf(soft ? GATE.softNeed : GATE.need, ids.length);
  const have = ids.length - missed.length;
  return { open: have >= need, soft, need, have, total: ids.length, missed };
}

// ------------------------------------------------------------------ challenges

/** Challenge mode is offered to a player who did this well in the opening and chapter 1. */
export const STRONG = { opening: 8, chapter: 4 / 5 };

/**
 * What opens the Who Knew? stops, by position on the road (user, 2026-12-28): right answers in all,
 * chapters without mistakes (a corrected mistake counts as right) or stories read in "Tell me more".
 * `hard` is the bar in Challenge mode.
 */
export const CHALLENGES = {
  3: { kind: 'right', need: 15, hard: 25 },
  6: { kind: 'perfect', need: 2, hard: 4 },
  9: { kind: 'read', need: 8, hard: 12 },
};

/** How far is the player with the stop at `position`? Returns { kind, need, have, open }. */
export function challengeAt({ position, challenge, core, answers, done, read }) {
  const { kind, need: usual, hard } = CHALLENGES[position];
  const need = challenge ? hard : usual;
  const have = {
    right: () => Object.values(answers).filter(Boolean).length,
    perfect: () => done.filter((id) => core[id].every((q) => answers[q])).length,
    read: () => read.length,
  }[kind]();
  return { kind, need, have: Math.min(have, need), open: have >= need };
}

// ------------------------------------------------------------------ wrong questions

/** Every question whose latest answer was wrong, in the order the player met them. */
export function wrongQuestions(met, answers) {
  return met.filter((id) => answers[id] === false);
}

/**
 * The missed questions a finished chapter offers again: its own, and after the last chapter all that
 * are left. At any other time they wait on the road and in the menu (user, 2026-12-28).
 */
export function chapterChances({ met, answers, core, last }) {
  const wrong = wrongQuestions(met, answers);
  return last ? wrong : wrong.filter((id) => core.includes(id));
}

// ------------------------------------------------------------------ endings

/** Does this moment offer "Finish here"? `done` counts finished chapters. */
export function offersEnding(option, done, milestones) {
  if (done >= OPEN_CHAPTERS.length) return true;
  if (option === 'chapter') return done > 0;
  if (option === 'milestones') return milestones.includes(done);
  return false;
}

// ------------------------------------------------------------------ "Did you know?"

/** After how many questions the card comes: at random, never before the first or after the last. */
export function factAfter(questions, random = Math.random) {
  return questions < 2 ? null : 1 + Math.floor(random() * (questions - 1));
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
