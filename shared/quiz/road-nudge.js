// The quiet nudge: how long does this player seem to want to stay? It only decides which button is
// the main suggestion; every button stays visible. Nothing is sent or counted elsewhere.
//
// ALL WEIGHTS ARE HERE. They are guesses, to be tuned by watching people play.
// Plus = the longer journey, minus = the short route.
export const NUDGE = {
  shortAt: -3, // at this score or lower, the short route becomes the main button
  lowest: -6, // the score never drops below this, so a player can climb back by reading
  curiousAt: 6, // at this score or higher when the road first appears, "Dig deeper" gets a full button; see isCurious() for the other signs
  fade: 0.5, // what is left of a plus score after each chapter, so recent behaviour counts most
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

export const EMPTY_NUDGE = { score: 0, sums: {}, earlyRow: 0, scholarEver: false, log: [] };

const LOG_SIZE = 6;

/** Add a signal. Returns a new state; the log keeps the last few with the effect each had. */
export function addSignal(state, name) {
  const s = { ...EMPTY_NUDGE, ...state };
  let effect = 0;
  let earlyRow = s.earlyRow;
  if (name === 'scholar') {
    return { ...s, scholarEver: true, log: [{ name, effect: 0 }, ...s.log].slice(0, LOG_SIZE) };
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
  const sum = s.sums[name] || 0;
  const limit = NUDGE.limits[name];
  // An older save may already be past a limit or below the floor: it then stays where it is.
  if (limit !== undefined) effect = limit < 0 ? Math.max(effect, Math.min(0, limit - sum)) : Math.min(effect, Math.max(0, limit - sum));
  if (effect < 0) effect = Math.max(effect, Math.min(0, NUDGE.lowest - s.score));
  effect += 0; // no minus zero
  return {
    ...s,
    earlyRow,
    score: s.score + effect,
    sums: { ...s.sums, [name]: sum + effect },
    log: [{ name, effect }, ...s.log].slice(0, LOG_SIZE),
  };
}

/**
 * A chapter is finished: older points fade, so a player who has grown tired is noticed. Only a plus
 * fades. A minus is small already, and halving it too would keep a hurried player from ever
 * reaching the short route; reading brings that player back.
 */
export function fadeScore(state) {
  const s = { ...EMPTY_NUDGE, ...state };
  if (s.score <= 0) return s;
  const score = Math.floor(s.score * NUDGE.fade * 4) / 4; // in quarters, to keep it readable
  return { ...s, score, log: [{ name: 'fade', effect: score - s.score }, ...s.log].slice(0, LOG_SIZE) };
}

/** 'short' or 'long': which route gets the main button. Scholar mode, once on, rules out 'short'. */
export function suggestion(state) {
  const s = { ...EMPTY_NUDGE, ...state };
  return !s.scholarEver && s.score <= NUDGE.shortAt ? 'short' : 'long';
}

/** With "Ask directly" the answer decides; with "Neither" it is always the journey. */
export function mainRoute({ time, nudge, asked, scholarEver = false }) {
  if (time === 'nudge') return suggestion({ ...nudge, scholarEver: scholarEver || nudge?.scholarEver });
  if (time === 'ask') return asked === 'short' && !scholarEver && !nudge?.scholarEver ? 'short' : 'long';
  return 'long';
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
 * takes the main button from the short route, and the guess counts only while the nudge is in use.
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
  fade: 'Chapter finished, older points fade',
};
