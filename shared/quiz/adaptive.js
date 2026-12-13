// Invisible adaptive difficulty and round assembly. Pure functions, no DOM.

export const ROUND_SIZE = 5;

/** Formats that count as multiple choice when a round's mix of formats is checked. */
const choiceLike = (q) => q.format === 'choice' || q.format === 'doors';
export const DYK_AFTER = 3; // the "Did you know?" card follows this question number

/** New level after an answer: two right in a row step up, a miss steps down. */
export function nextLevel(level, streak, correct) {
  if (!correct) return { level: Math.max(1, level - 1), streak: 0 };
  const s = streak + 1;
  if (s >= 2) return { level: Math.min(3, level + 1), streak: 0 };
  return { level, streak: s };
}

/**
 * Pick the next question from a pool.
 *   pool:     questions of the chapter
 *   used:     ids already asked in this round
 *   seen:     ids the player has met in earlier rounds (asked again only when nothing else is left)
 *   level:    1–3, the difficulty to aim for
 *   lastFormat, needVariety: avoid repeating a format; force a non-choice format if the round has none yet
 *   rand:     random source (injectable for tests)
 */
export function pickNext({ pool, used = [], seen = [], level = 1, lastFormat, needVariety = false, rand = Math.random }) {
  const open = pool.filter((q) => !used.includes(q.id));
  if (!open.length) return null;
  const fresh = open.filter((q) => !seen.includes(q.id));
  let cands = fresh.length ? fresh : open;
  if (needVariety) {
    const varied = cands.filter((q) => !choiceLike(q));
    if (varied.length) cands = varied;
  }
  const notSame = cands.filter((q) => q.format !== lastFormat);
  if (notSame.length) cands = notSame;
  const best = Math.min(...cands.map((q) => Math.abs(q.difficulty - level)));
  const top = cands.filter((q) => Math.abs(q.difficulty - level) === best);
  return top[Math.floor(rand() * top.length)];
}

/** Does the round so far still need a non-choice format to reach the end with some variety? */
export function needsVariety(asked, total = ROUND_SIZE) {
  const hasOther = asked.some((q) => !choiceLike(q));
  return !hasOther && asked.length >= total - 2;
}

/**
 * Where questions that must be in the round go (0 is the opening question), spread out so the
 * picked questions sit between them: one goes third, two go second and fourth, three go second,
 * fourth and fifth.
 */
export function forcedSlots(count, total = ROUND_SIZE) {
  if (count === 1) return [Math.min(2, total - 1)];
  if (count === 2 && total >= 4) return [1, 3];
  if (count === 3 && total >= 5) return [1, 3, 4];
  return Array.from({ length: count }, (_, i) => i + 1).filter((n) => n < total);
}

/** Level to start a round with: highlights stay easy; later rounds start from the saved level. */
export function startLevel(chapterId, savedLevel = 1) {
  return chapterId === 'highlights' ? 1 : Math.max(1, Math.min(3, savedLevel));
}
