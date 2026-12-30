// The quiet nudge: how long does this player seem to want to stay? It only decides which button is
// the main suggestion; every button stays visible. Nothing is sent or counted elsewhere.
//
// ALL WEIGHTS ARE HERE. They are guesses, to be tuned by watching people play.
// Plus = interest, minus = hurry. The score is used once, when the road first appears; after that
// only the chapter just played counts (see endChapter()).
export const NUDGE = {
  overtAt: -5, // at this score or lower, and without any interest, "A short trip" becomes the main button
  lockedFrom: 2, // from this many chapters on, "Finish here" is a small link, unless the last one was rushed
  firstEnding: 2, // the game never suggests the ending before this many chapters
  rushedTaps: 2, // a chapter is rushed from this many wrong answers left unread
  restChapters: 1, // after a suggestion the player walked past, this many chapters without one
  lowest: -6, // the score never drops below this, so a player can climb back by reading
  curiousAt: 6, // at this score or higher when the road first appears, "Dig deeper" gets a full button; see isCurious() for the other signs
  weights: {
    moreRead: 2, // "Tell me more" open for at least half its reading time
    moreSkimmed: 0.25, // opened and closed at once
    journal: 2, // Your discoveries opened unasked
    song: 1.5, // a song played past its first seconds
    lyrics: 1, // the words of a song opened by hand
    anotherDay: 5, // came back on another day
    nextEarly: -1, // after a wrong answer, Next before the answer line can be read; from the `earlyFrom`-th time in a row
    slideFast: -0.75, // tapped through a journey slide
    leftTab: -0.5,
    second: 0, // a round of second chances finished: a sign of interest, no points
    deeper: 0, // the same for "Dig deeper"
  },
  limits: { slideFast: -2, leftTab: -1, journal: 4 }, // the most a signal can add up to
  wordsPerMinute: 230,
  readShare: 0.5, // "read" = open for this share of the reading time
  readCap: 2, // the reading clock stops at this many times the reading time
  songSeconds: 5,
  earlyFrom: 2,
  nextShare: 0.6, // "unread" = under this share of the answer line's reading time, so fast readers don't count
  slideShare: 0.4, // "fast" = under this share of the slide's reading time
};

export const wordCount = (text) => (String(text || '').match(/\S+/g) || []).length;
export const readingMs = (text) => (wordCount(text) / NUDGE.wordsPerMinute) * 60000;

/** Was "Tell me more" read? `openMs` is the time it was open with the tab in view. */
export function moreSignal(text, openMs) {
  const need = readingMs(text);
  return Math.min(openMs, need * NUDGE.readCap) >= need * NUDGE.readShare ? 'moreRead' : 'moreSkimmed';
}

export function slideSignal(text, ms) {
  return ms < readingMs(text) * NUDGE.slideShare ? 'slideFast' : null;
}

/**
 * Next tapped by hand, `ms` after the answer line appeared: could the line have been read?
 * After a right answer a quick tap says nothing: the player may simply have known it.
 */
export function nextSignal(text, ms, correct) {
  if (ms >= readingMs(text) * NUDGE.nextShare) return 'nextRead';
  return correct ? null : 'nextEarly';
}

/** What only an interested player does. */
export const INTEREST = ['moreRead', 'moreSkimmed', 'journal', 'song', 'lyrics', 'anotherDay', 'second', 'deeper'];

export const EMPTY_NUDGE = {
  score: 0, sums: {}, earlyRow: 0, scholarEver: false, log: [],
  chapter: { early: 0, interest: false }, // since the last chapter ended
  rushed: false, // was the last chapter rushed, without any interest since
  ending: false, endingAt: 0, // is the ending suggested, and after how many chapters was it last
};

const LOG_SIZE = 6;

/** Add a signal. Returns a new state; the log keeps the last few with the effect each had. */
export function addSignal(state, name) {
  const s = { ...EMPTY_NUDGE, ...state };
  let effect = 0;
  let earlyRow = s.earlyRow;
  if (name === 'scholar') {
    return { ...s, scholarEver: true, rushed: false, ending: false, log: [{ name, effect: 0 }, ...s.log].slice(0, LOG_SIZE) };
  }
  // The line was read, or the bar ran out: no effect, but the row is broken.
  if (name === 'nextRead' || name === 'nextWaited') return { ...s, earlyRow: 0 };
  if (name === 'nextEarly') {
    earlyRow += 1;
    if (earlyRow >= NUDGE.earlyFrom) effect = NUDGE.weights.nextEarly;
  } else {
    effect = NUDGE.weights[name] ?? 0;
    if (name === 'moreRead') earlyRow = 0; // a reader who then taps Next is not in a hurry
  }
  const interest = INTEREST.includes(name);
  const chapter = {
    early: s.chapter.early + (name === 'nextEarly' ? 1 : 0),
    interest: s.chapter.interest || interest,
  };
  const sum = s.sums[name] || 0;
  const limit = NUDGE.limits[name];
  // An older save may already be past a limit or below the floor: it then stays where it is.
  if (limit !== undefined) effect = limit < 0 ? Math.max(effect, Math.min(0, limit - sum)) : Math.min(effect, Math.max(0, limit - sum));
  if (effect < 0) effect = Math.max(effect, Math.min(0, NUDGE.lowest - s.score));
  effect += 0; // no minus zero
  return {
    ...s,
    earlyRow,
    chapter,
    rushed: s.rushed && !interest,
    ending: s.ending && !interest,
    score: s.score + effect,
    sums: { ...s.sums, [name]: sum + effect },
    log: [{ name, effect }, ...s.log].slice(0, LOG_SIZE),
  };
}

/** Did the player show any interest at all, however small? */
export function anyInterest(state, curious = false) {
  const s = { ...EMPTY_NUDGE, ...state };
  return Boolean(curious || s.scholarEver || INTEREST.some((name) => name in s.sums));
}

/**
 * How "A short trip" shows when the road first appears: 'main', 'button' or 'link'. The main button
 * only for a player who clearly wants to be done and showed no interest at all; a small link for a
 * curious one. With "Ask directly" the answer decides, with "Neither" it is a plain button.
 * Scholar mode, once on, never makes it the main button.
 */
export function tripPlace({ time, nudge, curious, asked }) {
  const s = { ...EMPTY_NUDGE, ...nudge };
  if (time === 'ask') return asked === 'short' && !s.scholarEver ? 'main' : 'button';
  if (time !== 'nudge') return 'button';
  if (isCurious(s, curious)) return 'link';
  return !anyInterest(s) && s.score <= NUDGE.overtAt ? 'main' : 'button';
}

/** A chapter begins: hurry before it no longer counts, a sign of interest between chapters does. */
export function startChapter(state) {
  const s = { ...EMPTY_NUDGE, ...state };
  return { ...s, earlyRow: 0, chapter: { ...s.chapter, early: 0 } };
}

/**
 * A chapter is finished, the `done`-th. May the game suggest the ending? Only from the second
 * chapter on, only if the player rushed through this one without a sign of interest, and not again
 * right after a suggestion the player walked past.
 */
export function endChapter(state, done) {
  const s = { ...EMPTY_NUDGE, ...state };
  const rushed = s.chapter.early >= NUDGE.rushedTaps && !s.chapter.interest && !s.scholarEver;
  const ending = rushed && done >= NUDGE.firstEnding && (!s.endingAt || done - s.endingAt > NUDGE.restChapters);
  return { ...s, rushed, ending, endingAt: ending ? done : s.endingAt, chapter: EMPTY_NUDGE.chapter };
}

/** Is "Finish here" the main button after `done` chapters? With "Ask directly" the answer decides. */
export function suggestsEnding({ time, nudge, asked, done }) {
  const s = { ...EMPTY_NUDGE, ...nudge };
  if (s.scholarEver || done < NUDGE.firstEnding) return false;
  if (time === 'ask') return asked === 'short';
  return time === 'nudge' && s.ending;
}

/**
 * How "Finish here" shows after `done` chapters: 'main', 'button' or 'link'. Whoever walked on once
 * is on the journey: a small link is then enough, unless they rushed through the last chapter.
 */
export function finishPlace({ time, nudge, asked, done }) {
  if (suggestsEnding({ time, nudge, asked, done })) return 'main';
  return done < NUDGE.lockedFrom || (time === 'nudge' && nudge?.rushed) ? 'button' : 'link';
}

/**
 * Who may want extra questions? A reader (the score), whoever looks for more unasked (`wantsMore`:
 * Your discoveries opened, or a round of second chances finished) and whoever tests themselves in
 * Scholar mode, also after it is switched off. The last two are the player's own idea: once is enough.
 */
export function isCurious(state, wantsMore = false) {
  const s = { ...EMPTY_NUDGE, ...state };
  return wantsMore || s.scholarEver || s.score >= NUDGE.curiousAt;
}

/**
 * How "Dig deeper" shows at the end of a chapter: 'link', 'button' or 'main'. The opening can only
 * guess who wants everything (`curious`); finishing one such round (`dug`) confirms it. It never
 * takes the main button from a suggested ending, and the guess counts only while the nudge is in use.
 */
export function deeperPlace({ time, curious, dug, short }) {
  if (dug) return short ? 'button' : 'main';
  return time === 'nudge' && curious ? 'button' : 'link';
}

export const SIGNAL_NAMES = {
  moreRead: 'Read "Tell me more"',
  moreSkimmed: 'Opened "Tell me more" briefly',
  journal: 'Opened Your discoveries',
  song: 'Listened to a song',
  lyrics: 'Opened the lyrics',
  anotherDay: 'Came back another day',
  nextEarly: 'Next before the answer was read',
  slideFast: 'Tapped through a slide',
  leftTab: 'Left the tab',
  scholar: 'Scholar mode on',
  second: 'Retried missed questions',
  deeper: 'Dug deeper',
};
