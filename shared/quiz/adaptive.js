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
 *   anyLevel: ignore difficulty, so every candidate has the same chance (Highlights round 2)
 *   rand:     random source (injectable for tests)
 */
export function pickNext({ pool, used = [], seen = [], level = 1, lastFormat, needVariety = false, anyLevel = false, rand = Math.random }) {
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
  if (anyLevel) return cands[Math.floor(rand() * cands.length)];
  const best = Math.min(...cands.map((q) => Math.abs(q.difficulty - level)));
  const top = cands.filter((q) => Math.abs(q.difficulty - level) === best);
  return top[Math.floor(rand() * top.length)];
}

/** Does the round so far still need a non-choice format to reach the end with some variety? */
export function needsVariety(asked, total = ROUND_SIZE) {
  const hasOther = asked.some((q) => !choiceLike(q));
  return !hasOther && asked.length >= total - 2;
}

/** A plan slot for the question behind the door the player picked. */
export const FOLLOW = 'follow';

/**
 * The plan of a round: per slot a question id, FOLLOW (the question behind the picked door, right
 * after the doors) or null (picked freely).
 * - Opening with the doors (the second Highlights round): the doors, their follow-up, then the
 *   other fixed questions in random order, then free slots.
 * - Any other opening (the first round): the opener, then the other fixed questions and the free
 *   slots together in random order; doors among the fixed questions go last, with their follow-up.
 */
export function planRound(first, mustInclude = [], doorsId = null, total = ROUND_SIZE, rand = Math.random) {
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const pad = (plan) => [...plan, ...Array(total).fill(null)].slice(0, total);
  if (!first) return pad([]);
  const rest = mustInclude.filter((id) => id !== first && id !== doorsId);
  if (first === doorsId) return pad([first, FOLLOW, ...shuffle([...rest, ...Array(Math.max(0, total - 2 - rest.length)).fill(null)])]);
  const tail = doorsId && mustInclude.includes(doorsId) ? [doorsId, FOLLOW] : [];
  const free = Math.max(0, total - 1 - rest.length - tail.length);
  return pad([first, ...shuffle([...rest, ...Array(free).fill(null)]), ...tail]);
}

/** Level to start a round with: highlights stay easy; later rounds start from the saved level. */
export function startLevel(chapterId, savedLevel = 1) {
  return chapterId === 'highlights' ? 1 : Math.max(1, Math.min(3, savedLevel));
}
