// The game: the real questions along a road of chapters. Developer mode (start.js) adds a panel with
// the choices that are still open and jumps for testing.
// Flow: Who Knew? round 1 → slides → Who Knew? round 2 → the road → chapters of five, or a short
// trip → an ending with a souvenir, after any number of chapters. Side stops open by a challenge.
import { S, t } from '../strings.js';
import { esc } from '../ui.js';
import { createMap } from '../map.js';
import { rosette } from './emblems.js';
import { CHAPTERS, HIGHLIGHTS, EXPLORE_LINKS } from './data/chapters.js';
import { questionById, questionsFor, OPENINGS, OPENERS, FIRST_ROUND, DOORS_OPENER } from './data/questions.js';
import { ROUND_SIZE, nextLevel, pickNext, needsVariety, planRound, FOLLOW } from './adaptive.js';
import { getProgress, update, addDiscovery, finishRound, resetProgress, useProgressKey, adoptProgress } from './progress.js';
import {
  configureScreens, setHighlights, show, pick, askQuestion, showDidYouKnow, showIntro, showJournal,
  counters, menuButton, wireMenu, quiet, paths,
} from './screens.js';
import { devMode } from './dev-mode.js';
import { CORE_SIZE, OPEN_CHAPTERS, SIDE_STOPS, MILESTONES, TRIP, TRIP_STOP, T, coreOf, deeperOf } from './road-data.js';
import { OPTIONS, readOptions, optionsQuery, gateFor, challengeAt, needOf, STRONG, chapterChances, offersEnding, wrongQuestions, openingAnswer, factAfter } from './road-logic.js';
import { EMPTY_NUDGE, NUDGE, SIGNAL_NAMES, addSignal, anyInterest, deeperPlace, endChapter, finishPlace, isCurious, moreSignal, nextSignal, slideSignal, startChapter, suggestsEnding, tripPlace } from './road-nudge.js';
import { souvenir, stamp, mosaicArt } from './road-souvenirs.js';
import './road-bar.js';
import { mosaicTiles } from './road-rings.js';
import { factsFor } from './data/didyouknow.js';

useProgressKey('dd.road-demo.v1');
adoptProgress('dd.quiz.v1');

const Q = S.quiz;
const ORDER = OPEN_CHAPTERS.map((c) => c.id); // the chapters that can be played
const CORE_IDS = Object.fromEntries(ORDER.map((id) => [id, coreOf(id).map((q) => q.id)]));
const chapterOf = (id) => CHAPTERS.find((c) => c.id === id);
const params = new URLSearchParams(location.search);
let options = readOptions(devMode() ? location.search : ''); // other options only in Developer mode

// ------------------------------------------------------------------ the road's own progress

const EMPTY_ROAD = {
  done: [], // finished chapters
  current: null, // a chapter under way: { id, list, n, fact }, `fact` as in factAfter()
  passed: [], // chapters whose gate was passed
  sides: [], // side stops visited, by position
  side: null, // a side stop under way: { position, list, n }
  deeper: [], // chapters with Dig deeper finished
  earned: [], // side stops opened, by position; they stay open
  told: {}, // position -> the chapter whose end told the player
  challenge: false, // Challenge mode
  offered: null, // the chapter whose end offered it
  trip: null, // the ten-question trip: { list, n, done }
  route: null, // 'short' or 'long', once the player said so
  asked: false, // "How much time do you have?" was answered
  read: [], // stories whose "Tell me more" already counted for the nudge
  nudge: EMPTY_NUDGE,
  curious: null, // judged when the road first appears, or true from the first clear sign, see isCurious()
  souvenir: false, // had a souvenir: from then on the mosaic shows at every chapter's end
  pages: [], // the diary pages the last souvenir showed
  opening: null, // an opening round under way, see openingAnswer()
  lastDay: null,
};
const road = () => ({ ...EMPTY_ROAD, ...getProgress().road });
const change = (fn) => update((p) => { p.road = { ...EMPTY_ROAD, ...p.road }; fn(p.road, p); });
const answers = () => getProgress().answers;
const add = (list, id) => (list.includes(id) ? list : [...list, id]);

/** Screens that can be drawn again when an option changes; null while a question is open. */
let redraw = null;
function view(fn, ...args) {
  redraw = () => fn(...args);
  setHighlights(false);
}

// ------------------------------------------------------------------ the quiet nudge

function signal(name) {
  if (!name) return;
  change((r) => {
    r.nudge = addSignal(r.nudge, name);
    if (name === 'scholar') r.curious = isCurious(r.nudge);
  });
  drawNudge();
}

/** Scholar mode stays switched on after "Start over", so the road has to note it again. */
function noteScholar() {
  const { nudge, curious } = road();
  if (getProgress().scholar && !(nudge.scholarEver && curious)) signal('scholar');
}

const finishShown = () => {
  const r = road();
  return finishPlace({ time: options.time, nudge: r.nudge, asked: r.route, done: r.done.length });
};

/** A clock that only runs while the tab is in view. */
function viewClock() {
  let total = 0;
  let since = document.hidden ? null : performance.now();
  const flip = () => {
    if (document.hidden && since !== null) { total += performance.now() - since; since = null; }
    else if (!document.hidden && since === null) since = performance.now();
  };
  document.addEventListener('visibilitychange', flip);
  return () => {
    document.removeEventListener('visibilitychange', flip);
    return total + (since === null ? 0 : performance.now() - since);
  };
}

let whenAnswered = null; // what an opening round keeps the moment a question is answered
let answered = null; // the question just answered, whether it was right, and when its answer line appeared

const onSignal = {
  question({ q, root }) {
    redraw = null;
    const audio = root.querySelector('audio');
    if (audio) {
      const heard = () => {
        if (audio.currentTime < NUDGE.songSeconds) return;
        audio.removeEventListener('timeupdate', heard);
        signal('song');
      };
      audio.addEventListener('timeupdate', heard);
      const lyrics = (e) => {
        if (!e.isTrusted) return; // the answer opens the words by itself
        root.querySelector('.read-btn').removeEventListener('click', lyrics);
        signal('lyrics');
      };
      root.querySelector('.read-btn').addEventListener('click', lyrics);
    }
  },
  answer({ q, correct }) {
    answered = { q, correct, at: performance.now() };
    whenAnswered?.(q, correct);
  },
  next({ byHand }) {
    signal(byHand ? nextSignal(answered.q.reveal, performance.now() - answered.at, answered.correct) : 'nextWaited');
  },
  slide({ card, byHand, ms }) { if (byHand) signal(slideSignal(`${card.title} ${card.text}`, ms)); },
  more({ q, sheet }) {
    const stop = viewClock();
    sheet.addEventListener('close', () => {
      const ms = stop();
      if (road().read.includes(q.id)) return;
      const name = moreSignal(`${q.more} ${q.quote?.text || ''}`, ms);
      if (name === 'moreRead') change((r) => { r.read = add(r.read, q.id); });
      signal(name);
    }, { once: true });
  },
};

document.addEventListener('visibilitychange', () => { if (document.hidden) signal('leftTab'); });
document.addEventListener('change', (e) => { if (e.target.name === 'scholar' && e.target.checked) signal('scholar'); });

function openJournal() {
  change((r) => { r.curious = isCurious(r.nudge, true); });
  signal('journal');
  showJournal();
}

// ------------------------------------------------------------------ rounds

/** Ask a list of questions one after another. Returns how many were right. */
async function ask(ids, chapter, { from = 0, last = true, sub, onStep, fact } = {}) {
  let right = 0;
  whenAnswered = null;
  for (let n = from; n < ids.length; n++) {
    setHighlights(chapter.id === HIGHLIGHTS.id);
    const { correct } = await askQuestion(questionById(ids[n]), n, ids.length, chapter, { sub, moreToCome: !last, factAfter: fact });
    if (correct) right += 1;
    onStep?.(n + 1);
    if (fact && n + 1 === fact) await showDidYouKnow(chapter.id, { title: chapter.title, after: fact, total: ids.length });
  }
  return right;
}

/** The two opening rounds, as in the game: five fixed questions, then the doors and what follows. */
async function playOpening() {
  const carry = getProgress().firstRound;
  let round = road().opening;
  if (!round || round.second !== Boolean(carry)) {
    const wanted = params.get('open');
    const first = carry ? DOORS_OPENER : OPENERS[OPENINGS.includes(wanted) ? wanted : pick(OPENINGS)];
    round = {
      second: Boolean(carry), plan: planRound(first, carry ? [] : FIRST_ROUND, DOORS_OPENER),
      asked: [], results: [], level: carry?.level || 1, streak: carry?.streak || 0, door: null,
    };
  }
  const save = (next) => { round = next; change((r) => { r.opening = next; }); };
  const before = carry ? carry.asked : [];
  const pool = questionsFor(HIGHLIGHTS.id).filter((q) => q.format !== 'doors');
  for (let n = round.results.length; n < ROUND_SIZE; n++) {
    const planned = round.plan.filter((id) => id && id !== FOLLOW);
    const id = round.plan[n] === FOLLOW ? round.door || pick(questionById(DOORS_OPENER).doors).id : round.plan[n];
    const q = id ? questionById(id) : pickNext({
      pool, used: [...before, ...round.asked, ...planned], level: round.level, anyLevel: Boolean(carry),
      lastFormat: questionById(round.asked.at(-1))?.format, needVariety: needsVariety(round.asked.map(questionById)),
    });
    save({ ...round, plan: round.plan.map((x, i) => (i === n ? q.id : x)) });
    setHighlights(true);
    // Kept at once, not only after Next. The doors wait for Next: only then is the chosen door known.
    whenAnswered = (answer, correct) => {
      if (answer.id === q.id && q.format !== 'doors') save(openingAnswer(round, q.id, correct, nextLevel));
    };
    const { correct, picked } = await askQuestion(q, before.length + n, before.length + ROUND_SIZE, HIGHLIGHTS,
      { kicker: carry && n === 0 ? Q.roundTwoKicker : undefined, sub: T.openingSub, moreToCome: true });
    whenAnswered = null;
    if (q.format === 'doors') save({ ...openingAnswer(round, q.id, correct, nextLevel), door: picked });
  }
  const { asked, results, level, streak } = round;
  change((r) => { r.opening = null; });
  if (!carry) {
    update((p) => { p.firstRound = { asked, results, level, streak, dyk: [] }; });
    redraw = null;
    showIntro();
    return;
  }
  finishRound(HIGHLIGHTS.id, [...carry.results, ...results].filter(Boolean).length, level);
  update((p) => { p.firstRound = null; });
  showOpeningEnd([...carry.asked, ...asked]);
}

/** A short pause before the road and its choices: the stamp and the stars, as at a chapter's end. */
function showOpeningEnd(ids) {
  view(showOpeningEnd, ids);
  setHighlights(true);
  const root = page('round-end opening-end', HIGHLIGHTS.title, `
    <article class="end-card">
      <div class="end-stamp">${stamp(HIGHLIGHTS, { perfect: rightIn(ids) === ids.length })}</div>
      <h1 data-autofocus>${esc(HIGHLIGHTS.title)}</h1>
      ${stars(ids)}${score(ids)}
      <div class="end-actions stack">${button('road', T.seeRoad, true)}</div>
    </article>`);
  wire(root, { road: toRoad });
}

// ------------------------------------------------------------------ gates

function gate(id) {
  const r = road();
  if (r.done.includes(id) || r.passed.includes(id) || r.current?.id === id) return { open: true };
  const mode = r.challenge ? 'points' : r.route === 'short' ? 'open' : 'soft';
  return gateFor({ mode, index: ORDER.indexOf(id), order: ORDER, core: CORE_IDS, answers: answers(), done: r.done });
}

const nextChapter = () => ORDER.find((id) => !road().done.includes(id));

/** The Who Knew? questions the player has not met yet. */
const freshWhoKnew = () => questionsFor(HIGHLIGHTS.id).filter((q) => q.format !== 'doors' && !(q.id in answers()));

/** The side stop waiting at this point of the road, if any: its position, else null. */
function sideStopAt(position) {
  const { sides, side } = road();
  if (side?.position === position) return position;
  return SIDE_STOPS[position] && !sides.includes(position) && freshWhoKnew().length ? position : null;
}

/** Walk on: through a gate to the next chapter, or to the end of the road. */
function goOn() {
  const id = nextChapter();
  if (id) enter(id); else showEnding();
}

function enter(id, anyway = false) {
  const g = gate(id);
  if (!g.open && !anyway) { showGate(id); return; }
  change((r) => { r.passed = add(r.passed, id); });
  playChapter(id);
}

function meter(have, total, need) {
  return `<p class="meter" role="img" aria-label="${esc(t(T.right, { k: have, total }))}">${Array.from({ length: total }, (_, i) =>
    `<span class="${i < have ? 'on' : ''} ${i + 1 === need ? 'need' : ''}"></span>`).join('')}</p>`;
}

function showGate(id) {
  view(showGate, id);
  const g = gate(id);
  if (g.open) { enter(id); return; }
  const chapter = chapterOf(id);
  const missed = g.missed.length;
  const canFinish = canEnd();
  const locked = finishShown() === 'link';
  const root = page('gate-page', chapter.title, `
    <article class="end-card gate-card">
      <div class="gate-arch" aria-hidden="true"></div>
      <h1 data-autofocus>${esc(g.soft ? T.softTitle : T.gateTitle)}</h1>
      <p class="summary">${esc(t(g.soft ? T.softText : T.gateText, { title: chapter.title, need: g.need, have: g.have, total: g.total }))}</p>
      ${meter(g.have, g.total, g.need)}
      <div class="end-actions stack">
        ${button('replay', missed === 1 ? T.gateReplayOne : t(T.gateReplay, { n: missed }), true)}
        ${g.soft ? button('anyway', T.gateAnyway) : ''}
        ${canFinish && !locked ? button('finish', T.finishHere) : ''}
        ${button('road', T.toRoad)}
      </div>
      <div class="end-secondary">${g.soft ? '' : button('calm', T.challengeOff, false, '', 'link-btn')}
        ${canFinish && locked ? button('finish', T.finishHere, false, '', 'link-btn') : ''}</div>
    </article>`);
  wire(root, {
    async replay() { await ask(g.missed, { id: 'second', title: T.second }); goOn(); },
    calm: () => { setChallenge(false); goOn(); },
    anyway: () => enter(id, true),
    finish: showEnding,
    road: showRoad,
  });
}

// ------------------------------------------------------------------ Who Knew? beside the road

function pickWhoKnew(size) {
  const pool = freshWhoKnew();
  const ids = [];
  while (ids.length < Math.min(size, pool.length)) {
    ids.push(pickNext({ pool, used: ids, level: 1, anyLevel: true, lastFormat: questionById(ids.at(-1))?.format }).id);
  }
  return ids;
}

/** How far the player is with the stop at this position. Once open, it stays open. */
function stopAt(position) {
  const { done, read, challenge, earned, sides } = road();
  const at = challengeAt({ position, challenge, core: CORE_IDS, answers: answers(), done, read });
  return { ...at, open: at.open || earned.includes(position), played: sides.includes(position) };
}
const STOPS = Object.keys(SIDE_STOPS).map(Number);

/** Keep the stops that are open now. Returns the ones still to play. */
function keepStops() {
  const open = STOPS.filter((p) => stopAt(p).open);
  if (open.some((p) => !road().earned.includes(p))) change((r) => { r.earned = open; });
  return open.filter(sideStopAt);
}

function setChallenge(on) {
  change((r) => { r.challenge = on; });
  drawNudge();
}

/** The questions of a side stop. Left halfway, it goes on where it was. */
async function playSide(position) {
  let { side } = road();
  if (side?.position !== position) {
    side = { position, list: pickWhoKnew(SIDE_STOPS[position]), n: 0 };
    change((r) => { r.side = side; });
  }
  await ask(side.list, HIGHLIGHTS, { from: side.n, sub: T.sideSub, last: false, onStep: (n) => change((r) => { r.side = { ...side, n }; }) });
  change((r) => { r.sides = add(r.sides, position); r.side = null; });
  showResult(T.sideResult, '', side.list);
}

/** A side stop introduces itself; the player opened it and came here by choice. */
function showSideStop(position) {
  if (road().side?.position === position) { playSide(position); return; }
  view(showSideStop, position);
  setHighlights(true);
  const n = Math.min(SIDE_STOPS[position], freshWhoKnew().length);
  const root = page('side-page', HIGHLIGHTS.title, `
    <article class="end-card side-card">
      <div class="end-rosette">${rosette()}</div>
      <h1 data-autofocus>${esc(T.sideIntroTitle)}</h1>
      <p class="summary">${esc(n === 1 ? T.sideIntroOne : t(T.sideIntro, { n }))}</p>
      <div class="end-actions stack">${button('visit', Q.continue, true)}</div>
    </article>`);
  wire(root, { visit: () => playSide(position) });
}

// ------------------------------------------------------------------ a short trip

/** One question from every chapter in a row, or one chapter of the player's choice. */
function showTrip() {
  view(showTrip);
  const n = tripList().length;
  const root = page('trip-page', TRIP_STOP.title, `
    <article class="end-card side-card">
      <div class="end-rosette">${rosette()}</div>
      <h1 data-autofocus>${esc(TRIP_STOP.title)}</h1>
      <p class="summary">${esc(T.tripText)}</p>
      <div class="end-actions stack">${button('ten', t(T.tripTen, { n }), true, T.tripTenNote)}</div>
      <p class="label">${esc(T.tripPick)}</p>
      <ul class="trip-chapters">${OPEN_CHAPTERS.map((c) => `<li><button type="button" class="link-btn" data-chapter="${c.id}">${esc(c.title)}</button></li>`).join('')}</ul>
      <div class="end-secondary">${button('road', T.toRoad, false, '', 'link-btn')}</div>
    </article>`);
  const short = () => change((r) => { r.route = 'short'; });
  wire(root, { ten: () => { short(); playTrip(); }, road: showRoad });
  root.querySelectorAll('[data-chapter]').forEach((b) => b.addEventListener('click', () => { short(); enter(b.dataset.chapter); }));
}

const tripList = () => ORDER.map((id) => TRIP[id]).filter(Boolean);

/** The trip goes on where it was, and ends with the souvenir. No facts or side stops on the way. */
async function playTrip() {
  if (!road().trip) change((r) => { r.trip = { list: tripList(), n: 0, done: false }; });
  const { trip } = road();
  await ask(trip.list, TRIP_STOP, { from: trip.n, onStep: (n) => change((r) => { r.trip = { ...trip, n }; }) });
  change((r) => { r.trip = { ...trip, n: trip.list.length, done: true }; });
  showEnding();
}

/** Has the player seen enough for a souvenir? */
const canEnd = () => Boolean(road().trip?.done) || offersEnding(options.ending, road().done.length, MILESTONES);

// ------------------------------------------------------------------ chapters

async function playChapter(id) {
  let { current } = road();
  if (current?.id !== id) {
    const list = CORE_IDS[id];
    current = { id, list, n: 0, fact: factsFor(id, getProgress()).length ? factAfter(list.length) : null };
    change((r) => { r.current = current; r.nudge = startChapter(r.nudge); });
  }
  await ask(current.list, chapterOf(id), { from: current.n, fact: current.fact, onStep: (n) => change((r) => { r.current = { ...current, n }; }) });
  finishChapter(id);
}

function finishChapter(id) {
  change((r) => {
    // Playing a chapter again is a sign of interest, not a moment to suggest the ending.
    if (r.done.includes(id)) r.nudge = { ...r.nudge, rushed: false, ending: false };
    else r.nudge = endChapter(r.nudge, r.done.length + 1);
    r.done = add(r.done, id);
    r.current = null;
  });
  drawNudge();
  finishRound(id, rightIn(CORE_IDS[id]), getProgress().level);
  showChapterEnd(id);
}

const rightIn = (ids) => ids.filter((id) => answers()[id]).length;
/** One star per question, filled when the answer was right. The words are for screen readers. */
const stars = (ids, cls = 'stars-line') => `<p class="${cls}" role="img" aria-label="${esc(t(T.right, { k: rightIn(ids), total: ids.length }))}">${ids.map((id) => (answers()[id] ? '★' : '☆')).join('')}</p>`;
/** The same as a number, at the end of every round (user, 2026-12-30). The stars already say it to screen readers. */
const score = (ids) => `<p class="total-score" aria-hidden="true">${rightIn(ids)}/${ids.length}</p>`;
/** Every question answered so far, in the order of the game. */
const met = () => Object.keys(answers());

function showChapterEnd(id) {
  view(showChapterEnd, id);
  const chapter = chapterOf(id);
  const r = road();
  const ids = CORE_IDS[id];
  const k = rightIn(ids);
  const next = nextChapter();
  const more = deeperOf(id);
  const again = chapterChances({ met: met(), answers: answers(), core: ids, last: !next });
  const offer = next ? [T.secondOfferOne, T.secondOffer] : [T.secondOfferLastOne, T.secondOfferLast];
  const canFinish = canEnd();
  const finishing = finishShown();
  const short = next && canFinish && finishing === 'main';
  const trip = next && r.route === 'short'; // every chapter is open: the road is where to choose
  const tripDone = trip && canFinish && r.done.length === 1 && !r.trip?.done;
  // Said once, at the end of one chapter: a stop that opened, and the offer of Challenge mode.
  const news = keepStops().filter((p) => (r.told[p] ?? id) === id);
  const opening = rightIn(questionsFor(HIGHLIGHTS.id).map((q) => q.id));
  const strong = r.nudge.scholarEver || (r.done.length === 1 && opening >= STRONG.opening && k >= needOf(STRONG.chapter, ids.length));
  const offered = next && !trip && !r.challenge && (r.offered ? r.offered === id : strong);
  if (offered || news.some((p) => !r.told[p])) change((x) => { if (offered) x.offered = id; x.told = { ...x.told, ...Object.fromEntries(news.map((p) => [p, id])) }; });
  const place = more.length && !r.deeper.includes(id)
    ? deeperPlace({ time: options.time, curious: r.curious, dug: r.deeper.length > 0, short }) : null;
  const deeper = place ? button('deeper', t(T.deeper, { n: more.length }), place === 'main', '', place === 'link' ? 'link-btn' : '') : '';
  const inRow = place === 'link' ? '' : deeper;
  const main = place === 'main' ? 'deeper' : short || !next ? 'finish' : 'on';
  const going = trip ? button('road', T.tripAgain, main === 'on', T.tripOpen) : next ? button('on', T.go, main === 'on', t(T.goAt, { title: chapterOf(next).title })) : '';
  // Once the player is on the journey, the road takes the clear button's place.
  const locked = next && finishing === 'link';
  const finish = !canFinish || locked ? '' : button('finish', next ? T.finishHere : T.toEnding, main === 'finish', next ? T.finishNote : '');
  const clear = !locked ? finish : trip ? '' : button('road', T.toRoad);
  const row = { on: [going, inRow, clear], finish: [clear, inRow, going], deeper: [inRow, going, clear] }[main];
  const root = page('round-end chapter-end', chapter.title, `
    <article class="end-card">
      <div class="end-stamp">${stamp(chapter, { perfect: k === ids.length })}</div>
      <h1 data-autofocus>${esc(chapter.title)}</h1>
      ${stars(ids)}${score(ids)}
      ${again.length ? `<div class="second-offer"><p>${esc(again.length === 1 ? offer[0] : t(offer[1], { n: again.length }))}</p>${button('again', T.second)}</div>` : ''}
      ${news.length ? `<div class="second-offer"><p>${esc(T.sideNews)}</p>${button('side', T.sidePlay)}</div>` : ''}
      ${offered ? `<div class="second-offer"><p>${esc(T.challengeOffer)}</p>${button('challenge', T.challengeOn)}</div>` : ''}
      ${r.challenge ? `<p class="note">${esc(T.challengeIs)}</p>` : ''}
      ${r.souvenir ? `<div class="end-mosaic">${mosaicArt(mosaic(), ids)}</div>` : '<div class="end-map"></div>'}
      ${tripDone ? `<p class="trip-done">${esc(T.tripDone)}</p>` : ''}
      <div class="end-actions routes">${row.join('')}</div>
      <div class="end-secondary">
        ${place === 'link' ? deeper : ''}
        ${locked || trip ? '' : button('road', T.toRoad, false, '', 'link-btn')}
        ${button('journal', `${Q.journal} (${getProgress().discoveries.length})`, false, '', 'link-btn')}
        ${locked && canFinish ? button('finish', T.finishHere, false, '', 'link-btn') : ''}
      </div>
    </article>`);
  if (!r.souvenir) litMap(root.querySelector('.end-map'), ids.map(questionById));
  wire(root, {
    on: () => goOn(),
    finish: showEnding,
    again: () => secondChances(again, () => showChapterEnd(id)),
    side: () => showSideStop(news[0]),
    challenge: () => { setChallenge(true); showChapterEnd(id); },
    deeper: () => playDeeper(id),
    road: showRoad,
    journal: openJournal,
  });
}

function litMap(slot, questions) {
  const places = [...new Set(questions.flatMap((q) => [...paths(q.route).flat(), ...(q.format === 'map' ? [q.answer] : [])]))];
  if (!places.length) { slot.remove(); return; }
  const map = quiet(createMap({ places, title: Q.mapHeading }));
  places.forEach((p) => map.setClass(p, 'done'));
  questions.forEach((q) => paths(q.route).forEach((r) => { if (r.length > 1) map.drawRoute(r); }));
  map.el.classList.add('lit-map');
  slot.append(map.el);
}

async function playDeeper(id) {
  const ids = deeperOf(id).map((q) => q.id);
  // One more card, if the chapter still has one the player has not seen.
  const fact = factsFor(id, getProgress(), false).length ? factAfter(ids.length) : null;
  const chapter = chapterOf(id);
  await ask(ids, { ...chapter, title: `${chapter.title} · ${T.deeper.split(' (')[0]}` }, { fact });
  change((r) => { r.deeper = add(r.deeper, id); });
  signal('deeper');
  showResult(T.deeperEnd, t(T.deeperEndText, { title: chapter.title }), ids);
}

// ------------------------------------------------------------------ second chances

async function secondChances(ids, then) {
  await ask(ids, { id: 'second', title: T.second });
  change((r) => { r.curious = isCurious(r.nudge, true); });
  signal('second');
  const left = wrongQuestions(ids, answers());
  showResult(T.secondEnd, left.length ? t(T.secondEndText, { left: left.length }) : T.secondEndAll, ids, left, then);
}

/** The end of an extra round: what came of it, then back. */
function showResult(title, text, ids, left = [], then = showRoad) {
  view(showResult, title, text, ids, left, then);
  const next = nextChapter();
  const canGoOn = then === showRoad && next && road().done.length > 0 && road().route !== 'short';
  const root = page('round-end', title, `
    <article class="end-card">
      <div class="end-rosette">${rosette()}</div>
      <h1 data-autofocus>${esc(title)}</h1>
      ${text ? `<p class="summary">${esc(text)}</p>` : ''}
      ${stars(ids)}${score(ids)}
      <div class="end-map"></div>
      <div class="end-actions stack">
        ${left.length ? button('again', T.secondAgain, true) : ''}
        ${canGoOn ? button('on', T.go, !left.length, t(T.goAt, { title: chapterOf(next).title })) : ''}
        ${button('back', then === showRoad ? T.toRoad : Q.continue, !left.length && !canGoOn)}
      </div>
    </article>`);
  litMap(root.querySelector('.end-map'), ids.map(questionById));
  wire(root, { again: () => secondChances(left, then), on: () => goOn(), back: then });
}

// ------------------------------------------------------------------ the road

function toRoad() {
  const r = road();
  if (r.curious === null && !r.done.length && !r.current) {
    change((x) => { x.curious = isCurious(x.nudge); });
    drawNudge();
  }
  if (options.time === 'ask' && !road().asked && !road().done.length) showAsk(); else showRoad();
}

function showAsk() {
  view(toRoad);
  const root = page('ask-page', Q.title, `
    <article class="end-card side-card">
      <div class="end-rosette">${rosette()}</div>
      <h1 data-autofocus>${esc(T.askTitle)}</h1><p class="summary">${esc(T.askText)}</p>
      <div class="end-actions routes">${button('short', T.askShort, false, T.askShortNote)}${button('long', T.askLong, false, T.askLongNote)}</div>
    </article>`);
  const choose = (which) => () => { change((r) => { r.asked = true; r.route = which; }); showRoad(); };
  wire(root, { short: choose('short'), long: choose('long') });
}

function showRoad() {
  view(showRoad);
  const r = road();
  const p = getProgress();
  const next = nextChapter();
  const all = !next;
  const fresh = !r.done.length && !r.current && !r.trip?.done;
  keepStops();
  const wrong = wrongQuestions(met(), answers());
  const canFinish = canEnd();
  const finishing = finishShown();
  const short = !all && canFinish && finishing === 'main';
  let actions;
  let tripLink = '';
  let finishLink = '';
  if (all) actions = button('finish', T.toEnding, true);
  else if (fresh) {
    // Without an ending after one chapter there is no short trip to offer.
    const place = options.ending === 'chapter'
      ? tripPlace({ time: options.time, nudge: r.nudge, curious: r.curious, asked: r.route }) : null;
    const long = button('on', T.start, place !== 'main', t(T.startAt, { title: chapterOf(next).title }));
    const name = r.trip ? T.tripGoOn : T.startShort;
    const trip = place === 'main' || place === 'button' ? button('short', name, place === 'main', T.shortNote) : '';
    if (place === 'link') tripLink = button('short', name, false, '', 'link-btn');
    actions = place === 'main' ? trip + long : long + trip;
  } else {
    const long = button('on', T.go, !short, t(T.goAt, { title: chapterOf(next).title }));
    const finish = canFinish && finishing !== 'link' ? button('finish', T.finishHere, short, T.finishNote) : '';
    if (canFinish && finishing === 'link') finishLink = button('finish', T.finishHere, false, '', 'link-btn');
    actions = short ? finish + long : long + finish;
  }
  const root = page('road-screen', Q.title, `
    <header class="map-head"><h1 data-autofocus>${esc(T.roadTitle)}</h1><p>${esc(all ? T.roadDone : T.roadIntro)}</p>${r.challenge ? `<p>${esc(T.challengeIs)}</p>` : ''}</header>
    <div class="road-actions"><div class="end-actions routes">${actions}</div>
      ${fresh && options.ending === 'chapter' ? `<p class="second-note">${esc(T.stopAnytime)}</p>` : ''}${tripLink}
      ${wrong.length ? `${button('second', t(T.secondN, { n: wrong.length }), false, '', 'link-btn')}${fresh ? '' : `<p class="second-note">${esc(T.secondSub)}</p>`}` : ''}${finishLink}</div>
    <div class="chapter-map"></div>
    <ol class="road">${CHAPTERS.map((c, i) => roadStop(c, i, next)).join('')}</ol>
    <div class="map-foot">${button('journal', `${Q.journal} (${p.discoveries.length})`)}</div>`);
  const map = createMap({ places: CHAPTERS.map((c) => c.anchor), title: Q.mapHeading });
  CHAPTERS.forEach((c) => map.setClass(c.anchor, r.done.includes(c.id) ? 'done' : c.id === next ? 'hint' : 'soon'));
  quiet(map);
  root.querySelector('.chapter-map').append(map.el);
  wire(root, {
    on: () => { if (fresh) change((x) => { x.route = 'long'; }); goOn(); },
    short: () => (r.trip ? playTrip() : showTrip()),
    finish: showEnding,
    second: () => secondChances(wrong, showRoad),
    journal: openJournal,
  });
  root.querySelectorAll('[data-chapter]').forEach((b) => b.addEventListener('click', () => enter(b.dataset.chapter)));
  root.querySelectorAll('[data-deeper]').forEach((b) => b.addEventListener('click', () => playDeeper(b.dataset.deeper)));
  root.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => showSideStop(Number(b.dataset.side))));
}

function roadStop(c, i, next) {
  const r = road();
  const done = r.done.includes(c.id);
  const here = c.id === next;
  const g = gate(c.id);
  const reachable = !ORDER.includes(c.id) ? false : done || here || g.open;
  const k = done ? rightIn(CORE_IDS[c.id]) : 0;
  const deeper = done ? deeperOf(c.id) : [];
  const soon = !ORDER.includes(c.id); // no questions yet
  const position = i + 1;
  const side = SIDE_STOPS[position];
  const at = side && stopAt(position);
  const sideOpen = side && at.open && sideStopAt(position);
  const label = done ? T.replay : T.play;
  const status = soon ? T.soon : here ? T.here : reachable ? '' : T.closed;
  return `<li class="stop ${done ? 'done' : ''} ${here ? 'here' : ''} ${reachable ? '' : 'closed'} ${i % 2 ? 'odd' : ''}" ${here ? 'aria-current="step"' : ''}>
      <span class="stop-mark" aria-hidden="true">${done ? stamp(c, { perfect: k === CORE_IDS[c.id].length }) : `<span class="ch-num"><span>${position}</span></span>`}</span>
      <div class="stop-body"><h2><span class="visually-hidden">${esc(t(T.chapterN, { n: position }))}: </span>${esc(c.title)}</h2>
        <p class="ch-era">${esc(c.era)}</p>
        ${here ? `<p class="ch-teaser">${esc(c.teaser)}</p>` : ''}
        ${done ? stars(CORE_IDS[c.id], 'stop-status stop-stars') : status ? `<p class="stop-status">${esc(status)}</p>` : ''}
        ${reachable && !here ? `<button type="button" class="link-btn" data-chapter="${c.id}">${esc(label)}<span class="visually-hidden">: ${esc(c.title)}</span></button>` : ''}
        ${deeper.length ? (r.deeper.includes(c.id) ? `<span class="stop-status">${esc(T.deeperDone)}</span>`
    : `<button type="button" class="link-btn" data-deeper="${c.id}">${esc(t(T.deeper, { n: deeper.length }))}</button>`) : ''}</div>
    </li>
    ${side ? `<li class="side-stop ${sideOpen ? 'open' : at.played ? 'past' : 'closed'}"><span class="side-mark" aria-hidden="true">${rosette()}</span>
      ${sideOpen ? `<button type="button" class="link-btn" data-side="${position}">${esc(T.sideStop)}</button>`
    : `<span>${esc(at.open ? T.sideDone : t(T.sideWants[at.kind], at))}</span>`}</li>` : ''}`;
}

// ------------------------------------------------------------------ the ending

/** Every stop with all its questions: the whole mosaic. */
const PLAN = [
  { chapter: HIGHLIGHTS, ids: questionsFor(HIGHLIGHTS.id).map((q) => q.id) },
  ...OPEN_CHAPTERS.map((c) => ({ chapter: c, ids: [...CORE_IDS[c.id], ...deeperOf(c.id).map((q) => q.id)] })),
];
const mosaic = () => mosaicTiles(PLAN, answers());

/** What the player did, stop by stop, for the souvenirs. */
function journey() {
  const r = road();
  const a = answers();
  const stopOf = (chapter, ids) => ({
    chapter,
    met: ids.map(questionById),
    right: ids.filter((id) => a[id]),
    total: ids.length,
  });
  const whoKnew = questionsFor(HIGHLIGHTS.id).map((q) => q.id).filter((id) => id in a);
  const stops = r.done.length ? ORDER.filter((id) => r.done.includes(id)) : [];
  return {
    answers: a,
    tiles: mosaic(),
    blank: OPEN_CHAPTERS.filter((c) => !r.done.includes(c.id)),
    fresh: r.pages.length ? stops.filter((id) => !r.pages.includes(id)) : [],
    stops: [
      ...(whoKnew.length ? [stopOf(HIGHLIGHTS, whoKnew)] : []),
      ...(r.trip?.done ? [stopOf(TRIP_STOP, r.trip.list)] : []),
      ...stops.map((id) => stopOf(chapterOf(id), [...CORE_IDS[id], ...deeperOf(id).map((q) => q.id).filter((q) => q in a)])),
    ],
  };
}

/** What there still is to win after a souvenir: a line of text and the button that goes for it. */
function playOn(wrong) {
  const next = nextChapter();
  if (next && road().route === 'short') return { text: T.growAny, go: button('road', T.tripAgain, true, T.tripOpen), road: true };
  if (next) {
    const n = CORE_IDS[next].filter((id) => !(id in answers())).length;
    return { text: n ? t(T.growNext, { n }) : '', go: button('on', T.go, true, t(T.goAt, { title: chapterOf(next).title })) };
  }
  if (wrong.length) return { text: T.growStars, go: button('second', t(T.secondN, { n: wrong.length }), true) };
  const open = ORDER.find((id) => !road().deeper.includes(id) && deeperOf(id).length);
  if (open) return { text: T.growDeeper, go: button('deeper', t(T.deeper, { n: deeperOf(open).length }), true, chapterOf(open).title), open };
  const [stop] = keepStops();
  if (stop) return { text: T.sideNews, go: button('side', T.sidePlay, true), stop };
  if (STOPS.some(sideStopAt)) return { text: T.growStops, go: button('road', T.toRoad, true), road: true };
  return { text: mosaic().every((x) => x.right) ? T.growDone : T.growRest, go: '' };
}

/** The souvenir, then the mosaic that keeps growing: the reason to play on (user, 2026-12-28). */
function showEnding(compare = false) {
  view(showEnding, compare);
  const j = journey();
  change((x) => { x.souvenir = true; x.pages = [HIGHLIGHTS.id, ...x.done]; });
  const r = road();
  const n = r.done.length;
  const all = n === ORDER.length;
  const stories = getProgress().discoveries.length;
  const wrong = wrongQuestions(met(), answers());
  const title = all ? T.endLongTitle : n === 1 ? T.endOneTitle : n ? t(T.endShortTitle, { n }) : r.trip?.done ? T.endTripTitle : T.endFirstTitle;
  const names = new Intl.ListFormat('en').format(ORDER.filter((id) => r.done.includes(id)).map((id) => chapterOf(id).title));
  const kinds = compare ? Object.keys(T.souvenir) : [...new Set([options.souvenir, 'mosaic'])];
  const more = playOn(wrong);
  const root = page('ending', Q.title, `
    <header class="map-head"><h1 data-autofocus>${esc(title)}</h1>
      <p>${esc(t(T.endText, { n: stories }))} ${esc(all && !wrong.length ? T.endAllRight : !all && n ? t(T.endChapters, { list: names }) : '')}</p></header>
    <div class="souvenirs ${compare ? 'compare' : ''}"></div>
    <div class="play-on">${more.text ? `<p>${esc(more.text)}</p>` : ''}${more.go}</div>
    <div class="end-actions ending-actions">
      ${button('print', T.endPrint, !more.go)}${more.road ? '' : button('road', T.endBack)}${button('journal', `${Q.journal} (${getProgress().discoveries.length})`)}
      ${compare || !devMode() ? '' : button('compare', T.endAllSouvenirs, false, '', 'link-btn')}
    </div>
    <nav class="explore" aria-label="${esc(Q.explore)}"><p class="label">${esc(Q.explore)}</p>
      <ul>${EXPLORE_LINKS.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></li>`).join('')}</ul></nav>`);
  kinds.forEach((kind) => root.querySelector('.souvenirs').append(souvenir(kind, j)));
  // The way on belongs to the mosaic: it stands on the same card.
  if (!compare) root.querySelector('.souvenir-mosaic').append(root.querySelector('.play-on'));
  wire(root, {
    on: () => goOn(),
    deeper: () => playDeeper(more.open),
    side: () => showSideStop(more.stop),
    print: () => window.print(),
    road: showRoad,
    journal: openJournal,
    compare: () => showEnding(true),
    second: () => secondChances(wrong, () => showEnding(compare)),
  });
}

// ------------------------------------------------------------------ small parts

function page(cls, title, body) {
  const root = show(`<div class="hud"><span class="hud-chapter">${esc(title)}</span><span class="hud-right">${counters()}${menuButton()}</span></div>${body}`, cls);
  wireMenu(root);
  return root;
}

function button(go, label, primary = false, note = '', cls = '') {
  return `<button type="button" class="${cls || `btn ${primary ? 'primary' : 'ghost'}`} ${note ? 'with-note' : ''}" data-go="${go}">${esc(label)}${note ? `<span class="btn-note">${esc(note)}</span>` : ''}</button>`;
}

function wire(root, actions) {
  root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => actions[b.dataset.go]()));
}

// ------------------------------------------------------------------ the developer's panel

/** Always kept up to date, but only on the page in Developer mode; see start.js. */
export const proto = document.createElement('aside');
proto.className = 'proto';
proto.id = 'proto';
proto.setAttribute('aria-label', 'Developer options');
const openingDone = () => Boolean(getProgress().chapters.highlights);

function drawPanel() {
  proto.innerHTML = `
    <div class="proto-bar">
      <button type="button" class="proto-toggle" aria-expanded="false" aria-controls="proto-panel">Options</button>
      <button type="button" class="proto-toggle nudge-toggle" aria-expanded="false" aria-controls="proto-nudge"></button>
    </div>
    <div id="proto-nudge" class="proto-box" hidden></div>
    <div id="proto-panel" class="proto-box" hidden>
      ${Object.entries(OPTIONS).map(([k, o]) => `<label>${esc(o.label)}<select name="${k}">${Object.entries(o.values).map(([v, name], i) =>
        `<option value="${v}" ${options[k] === v ? 'selected' : ''}>${esc(name)}${i ? '' : ' (R)'}</option>`).join('')}</select></label>`).join('')}
      <fieldset><legend>Jump ahead</legend>
        <button type="button" data-jump="opening">Skip the opening</button>
        <label>Finish this chapter with <select name="right">${[0, 1, 2, 3, 4, 5].map((n) => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select> of 5 right</label>
        <button type="button" data-jump="chapter">Finish this chapter</button>
        <label>Chapter <select name="to">${OPEN_CHAPTERS.map((c, i) => `<option value="${i}">${i + 1}. ${esc(c.title)}</option>`).join('')}</select></label>
        <button type="button" data-jump="to">Jump to this chapter</button>
        <button type="button" data-jump="ending">Go to the ending</button>
        <button type="button" data-jump="everything">Everything done and right</button>
      </fieldset>
      <button type="button" data-jump="link">Copy link to these options</button>
      <button type="button" data-jump="reset">Start fresh</button>
      <p class="proto-note" aria-live="polite"></p>
    </div>`;
  proto.querySelectorAll('.proto-toggle').forEach((b) => b.addEventListener('click', () => {
    proto.querySelectorAll('.proto-toggle').forEach((x) => {
      const open = x === b && x.getAttribute('aria-expanded') === 'false';
      x.setAttribute('aria-expanded', String(open));
      proto.querySelector(`#${x.getAttribute('aria-controls')}`).hidden = !open;
    });
  }));
  proto.querySelectorAll(Object.keys(OPTIONS).map((k) => `select[name="${k}"]`).join()).forEach((s) => s.addEventListener('change', () => {
    options = { ...options, [s.name]: s.value };
    history.replaceState(null, '', optionsQuery(options) + (params.has('open') ? `&open=${encodeURIComponent(params.get('open'))}` : ''));
    redraw?.();
    s.focus({ preventScroll: true });
    drawNudge();
  }));
  proto.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => jumps[b.dataset.jump]()));
  drawNudge();
}

function drawNudge() {
  const r = road();
  const { nudge, curious, deeper } = r;
  const fresh = !r.done.length && !r.current;
  const trip = tripPlace({ time: 'nudge', nudge, curious });
  const guess = fresh ? { main: 'short trip', button: 'whole journey', link: 'whole journey, curious' }[trip]
    : suggestsEnding({ time: 'nudge', nudge, done: r.done.length }) ? 'suggests the ending' : 'walk on';
  const sign = (n) => `${n > 0 ? '+' : ''}${n}`.replace('-', '−');
  const last = nudge.log[0];
  const { early, interest } = nudge.chapter || EMPTY_NUDGE.chapter;
  proto.querySelector('.nudge-toggle').textContent = `Nudge ${sign(nudge.score)}: ${guess}${last ? ` · ${SIGNAL_NAMES[last.name]} ${sign(last.effect)}` : ''}`;
  const lines = [
    `<strong>Score ${sign(nudge.score)}</strong>, any interest: ${anyInterest(nudge, curious) ? 'yes' : 'no'}. “A short trip” is the main button only at ${sign(NUDGE.overtAt)} or lower without any interest.`,
    `<strong>Since the last chapter:</strong> ${early} wrong answers left unread, interest: ${interest ? 'yes' : 'no'}. The ending is suggested from chapter ${NUDGE.firstEnding}, at ${NUDGE.rushedTaps} or more without interest. From chapter ${NUDGE.lockedFrom} “Finish here” is a small link, unless the last chapter was rushed (${nudge.rushed ? 'it was' : 'it was not'}).`,
    options.time === 'nudge' ? '' : 'The nudge is switched off in the options; it still keeps count.',
    nudge.scholarEver ? 'Scholar mode was on: never the short route.' : '',
    r.challenge ? 'Challenge mode is on.' : '',
    r.route ? `The player chose the ${r.route === 'short' ? 'short trip' : 'whole journey'}.` : '',
    deeper.length ? 'Digs deeper: “Dig deeper” is the main button, unless the ending is suggested.'
      : curious ? `Curious: “Dig deeper” ${options.time === 'nudge' ? 'gets' : 'would get'} a full button.` : '',
  ];
  proto.querySelector('#proto-nudge').innerHTML = `${lines.filter(Boolean).map((x) => `<p>${x}</p>`).join('')}
    <ol>${nudge.log.map((x) => `<li>${esc(SIGNAL_NAMES[x.name] || x.name)} <b>${sign(x.effect)}</b></li>`).join('') || '<li>No signals yet</li>'}</ol>`;
}

// Jumps answer the questions for the player; they never touch the nudge.
function answerAll(ids, right) {
  ids.forEach((id, i) => {
    addDiscovery(id, i < right);
  });
}
/** All right in every chapter means a strong opening too, so Challenge mode can be tried. */
function skipOpening(right = chosenRight() === CORE_SIZE ? 10 : 7) {
  if (openingDone()) return;
  const free = questionsFor(HIGHLIGHTS.id).map((q) => q.id).filter((id) => id !== DOORS_OPENER && !FIRST_ROUND.includes(id));
  answerAll([...FIRST_ROUND, DOORS_OPENER, ...free.slice(0, 4)], right);
  finishRound(HIGHLIGHTS.id, right, 1);
  update((p) => { p.firstRound = null; p.introSeen = true; });
  change((r) => { r.opening = null; });
}
function skipChapter(id, right) {
  answerAll(CORE_IDS[id], right);
  change((r) => { r.done = add(r.done, id); r.passed = add(r.passed, id); r.current = null; });
}
const chosenRight = () => Number(proto.querySelector('[name="right"]').value);
const jumps = {
  opening() { skipOpening(); toRoad(); },
  chapter() {
    skipOpening();
    const id = road().current?.id || nextChapter();
    if (!id) { showEnding(); return; }
    skipChapter(id, chosenRight());
    showChapterEnd(id);
  },
  to() {
    skipOpening();
    const index = Number(proto.querySelector('[name="to"]').value);
    ORDER.slice(0, index).filter((id) => !road().done.includes(id)).forEach((id) => skipChapter(id, chosenRight()));
    change((r) => { r.current = null; });
    playChapter(ORDER[index]);
  },
  ending() { skipOpening(); showEnding(); },
  everything() {
    skipOpening();
    answerAll(questionsFor(HIGHLIGHTS.id).map((q) => q.id), 99);
    ORDER.forEach((id) => { skipChapter(id, 99); answerAll(deeperOf(id).map((q) => q.id), 99); });
    change((r) => { r.deeper = ORDER.filter((id) => deeperOf(id).length); r.sides = Object.keys(SIDE_STOPS).map(Number); });
    showEnding();
  },
  async link() {
    const url = location.origin + location.pathname + optionsQuery(options);
    const note = proto.querySelector('.proto-note');
    try { await navigator.clipboard.writeText(url); note.textContent = 'Link copied.'; } catch { note.textContent = url; }
  },
  reset() { resetProgress(); noteScholar(); drawNudge(); home(); },
};

// ------------------------------------------------------------------ start

function home() {
  const p = getProgress();
  if (openingDone()) {
    const { current } = road();
    const { trip } = road();
    if (current) playChapter(current.id); else if (trip && !trip.done) playTrip(); else toRoad();
  } else if (p.firstRound && !p.introSeen) { redraw = null; showIntro(); }
  else playOpening();
}

configureScreens({
  onMenu(go) {
    if (go === 'journal') openJournal();
    if (go === 'map') { if (openingDone()) showRoad(); else home(); }
    if (go === 'restart') { resetProgress(); noteScholar(); drawNudge(); home(); }
    if (go === 'finish') showEnding();
    if (go === 'challenge') { setChallenge(!road().challenge); redraw?.(); }
    if (go === 'second') secondChances(wrongQuestions(met(), answers()), showRoad);
  },
  menuExtra() {
    const wrong = openingDone() ? wrongQuestions(met(), answers()).length : 0;
    const { challenge, route } = road();
    return [
      ...(openingDone() && route !== 'short' ? [{ id: 'challenge', label: challenge ? T.challengeOff : T.challengeOn }] : []),
      ...(wrong ? [{ id: 'second', label: t(T.secondN, { n: wrong }) }] : []),
      ...(options.ending === 'menu' && openingDone() ? [{ id: 'finish', label: T.finishHere }] : []),
    ];
  },
  onBack: () => (redraw || home)(), // from Your discoveries, back to the page it was opened from
  onIntroDone: playOpening,
  onSignal: (name, detail) => onSignal[name]?.(detail),
});

/** Leave out what no longer exists, such as a question that was removed or a chapter that is closed. */
function tidy() {
  const real = (ids) => ids.filter(questionById);
  const open = (ids) => ids.filter((id) => ORDER.includes(id));
  update((p) => {
    p.answers = Object.fromEntries(Object.entries(p.answers).filter(([id]) => questionById(id)));
    p.discoveries = real(p.discoveries);
    if (!p.road) return;
    const r = p.road;
    ['done', 'passed', 'deeper'].forEach((k) => { r[k] = open(r[k] || []); });
    if (r.current && (!ORDER.includes(r.current.id) || r.current.list.some((id) => !questionById(id)))) r.current = null;
    if (r.trip) r.trip = { ...r.trip, list: real(r.trip.list) };
  });
}

const today = new Date().toLocaleDateString('sv'); // the player's own day, as 2026-12-22
tidy();
drawPanel();
if (road().lastDay && road().lastDay !== today) signal('anotherDay');
change((r) => { r.lastDay = today; });
noteScholar();
home();
