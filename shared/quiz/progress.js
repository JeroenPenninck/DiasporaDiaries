// Progress of the quiz, kept in this browser only.

let KEY = 'dd.quiz.v1';

/** Keep progress under another key, so two versions never touch each other's progress. */
export function useProgressKey(key) { KEY = key; }

/** Start from a copy of what the player did in another version, which stays as it is. Only once. */
export function adoptProgress(from) {
  try {
    const old = localStorage.getItem(from);
    if (old && !localStorage.getItem(KEY)) localStorage.setItem(KEY, old);
  } catch { /* no storage: a fresh start */ }
}

const EMPTY = {
  discoveries: [], // question ids whose reveal the player has seen, in order
  opened: [], // question ids whose "Tell me more" was opened
  facts: [], // ids of the "Did you know?" cards the player has seen
  answers: {}, // question id -> was the latest answer right?
  stars: 0, // questions whose latest answer was right (kept in step with answers)
  chapters: {}, // id -> { rounds, bestStars }
  introSeen: false,
  firstRound: null, // the first Highlights round, played but not scored yet: { asked, results, level, streak }
  level: 1,
  scholar: false,
  sfx: true, // sound effects on button presses and answers
  orderOnMap: false, // order questions: the player prefers the map view
};

function countStars(answers) {
  return Object.values(answers).filter(Boolean).length;
}

function read() {
  try {
    const p = { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
    // Older saves added a star for every right answer, repeats included; recount from answers.
    p.answers = p.answers || {};
    p.stars = countStars(p.answers);
    return p;
  } catch {
    return { ...EMPTY };
  }
}

function write(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage may be blocked in an iframe */ }
}

export function getProgress() { return read(); }

export function update(fn) {
  const p = read();
  fn(p);
  write(p);
  return p;
}

export function addDiscovery(id, correct) {
  return update((p) => {
    if (!p.discoveries.includes(id)) p.discoveries.push(id);
    // Only the latest answer to a question counts, so ★ never exceeds the discoveries.
    p.answers[id] = Boolean(correct);
    p.stars = countStars(p.answers);
  });
}

export function markOpened(id) {
  return update((p) => { if (!p.opened.includes(id)) p.opened.push(id); });
}

export function finishRound(chapterId, stars, level) {
  return update((p) => {
    const c = p.chapters[chapterId] || { rounds: 0, bestStars: 0 };
    c.rounds += 1;
    c.bestStars = Math.max(c.bestStars, stars);
    p.chapters[chapterId] = c;
    p.level = level;
  });
}

export function resetProgress() {
  const keep = read();
  write({ ...EMPTY, answers: {}, scholar: keep.scholar, sfx: keep.sfx, orderOnMap: keep.orderOnMap });
}
