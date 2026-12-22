// The quiet nudge: how long does this player seem to want to stay? It only decides which button is
// the main suggestion; every button stays visible. Nothing is sent or counted elsewhere.
//
// ALL WEIGHTS ARE HERE. They are guesses, to be tuned by watching people play.
// Plus = the longer journey, minus = the short route.
export const NUDGE = {
  shortAt: -3, // at this score or lower, the short route becomes the main button
  weights: {
    moreRead: 2, // "Tell me more" open for at least half its reading time
    moreSkimmed: 0.25, // opened and closed at once
    journal: 2, // Your discoveries opened unasked
    song: 1.5, // a song played past its first seconds
    lyrics: 1, // the words of a song opened by hand
    anotherDay: 5, // came back on another day
    nextEarly: -1, // Next before the bar ran out, from the `earlyFrom`-th time in a row
    slideFast: -0.75, // tapped through a journey slide
    leftTab: -0.5,
  },
  limits: { leftTab: -1, journal: 4 }, // the most a signal can add up to
  wordsPerMinute: 230,
  readShare: 0.5, // "read" = open for this share of the reading time
  readCap: 2, // the reading clock stops at this many times the reading time
  songSeconds: 5,
  earlyFrom: 3,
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
  if (name === 'nextWaited') return { ...s, earlyRow: 0 }; // the bar ran out: the row is broken
  if (name === 'nextEarly') {
    earlyRow += 1;
    if (earlyRow >= NUDGE.earlyFrom) effect = NUDGE.weights.nextEarly;
  } else {
    effect = NUDGE.weights[name] ?? 0;
    if (name === 'moreRead') earlyRow = 0; // a reader who then taps Next is not in a hurry
  }
  const sum = s.sums[name] || 0;
  const limit = NUDGE.limits[name];
  if (limit !== undefined) effect = limit < 0 ? Math.max(effect, limit - sum) : Math.min(effect, limit - sum);
  effect += 0; // no minus zero
  return {
    ...s,
    earlyRow,
    score: s.score + effect,
    sums: { ...s.sums, [name]: sum + effect },
    log: [{ name, effect }, ...s.log].slice(0, LOG_SIZE),
  };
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

export const SIGNAL_NAMES = {
  moreRead: 'Read "Tell me more"',
  moreSkimmed: 'Opened "Tell me more" briefly',
  journal: 'Opened Your discoveries',
  song: 'Listened to a song',
  lyrics: 'Opened the lyrics',
  anotherDay: 'Came back another day',
  nextEarly: 'Next before the bar ran out',
  slideFast: 'Tapped through a slide',
  leftTab: 'Left the tab',
  scholar: 'Scholar mode on',
};
