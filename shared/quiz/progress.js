// Progress of "More Than You Know", kept in this browser only.

const KEY = 'dd.quiz.v1';

const EMPTY = {
  discoveries: [], // question ids whose reveal the player has seen, in order
  opened: [], // question ids whose "Tell me more" was opened
  stars: 0,
  chapters: {}, // id -> { rounds, bestStars }
  introSeen: false,
  level: 1,
  opening: null, // developer mode: an opening (OPENINGS in data/questions.js) to use instead of a random one
  dev: false, // developer mode: shows the opening picker in the menu
  scholar: false,
};

function read() {
  try {
    return { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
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
    if (correct) p.stars += 1;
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
  write({ ...EMPTY, opening: keep.opening, dev: keep.dev, scholar: keep.scholar });
}
