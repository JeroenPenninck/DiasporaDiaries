// The old version of the game, only reachable in Developer mode since 2026-12-30 (see start.js).
// Diaspora Diaries, the quiz: the Sephardi migration trivia game.
// Flow: opening (easy first question | Seinfeld first | Eisenkot first | stew first | puzzle first; at random) →
// Highlights round 1 → journey slides → Highlights round 2, opened by the doors → migration intro →
// chapter map → chapter rounds of 5 → round end → … ; a journal keeps every discovery.
// The screens themselves (question card, slides, journal, menu) are in screens.js.
import { S, t } from '../strings.js';
import { esc } from '../ui.js';
import { createMap } from '../map.js';
import { rosette } from './emblems.js';
import { CHAPTERS, HIGHLIGHTS, chapterById, EXPLORE_LINKS } from './data/chapters.js';
import { questionById, questionsFor, OPENINGS, OPENERS, FIRST_ROUND, DOORS_OPENER } from './data/questions.js';
import { ROUND_SIZE, DYK_AFTER, nextLevel, pickNext, needsVariety, startLevel, planRound, FOLLOW } from './adaptive.js';
import { getProgress, update, finishRound, resetProgress } from './progress.js';
import {
  configureScreens, setHighlights, show, pick, askQuestion, showDidYouKnow, showIntro, showJournal,
  counters, menuButton, wireMenu, quiet, paths,
} from './screens.js';

const Q = S.quiz;

const params = new URLSearchParams(location.search);
const EMBED = params.has('embed');

// The game is the site's front page and shows no tab bar; ?embed=1 is kept for embeds.
if (EMBED) document.body.classList.add('embed');

// A chapter opens as soon as it has one question; its rounds stay shorter than five until it has
// five (user, 2026-12-18). `status` in data/chapters.js only marks the chapters with a full set.
const isOpen = (c) => questionsFor(c.id).length > 0;
const INTERLUDE_SIZE = 2; // Highlights questions after each finished chapter

// The opening is drawn at random every time a first round starts (nothing is counted or sent).
// To test one: ?open=<id> in the address.
function openingVariant() {
  const fromUrl = params.get('open');
  if (OPENINGS.includes(fromUrl)) return fromUrl;
  return pick(OPENINGS);
}

// ------------------------------------------------------------------ opening

function startOpening() {
  const variant = openingVariant();
  playRound('highlights', { firstId: OPENERS[variant], mustInclude: FIRST_ROUND, firstHalf: true });
}

// ------------------------------------------------------------------ rounds

// The game starts with two Highlights rounds (user, 2026-12-15): the fixed opening round, the
// journey slides, then the second round. Only its first two questions are fixed: the doors and
// the question behind the picked door; the rest are drawn from the Highlights questions left
// (user, 2026-12-21). The score comes only after both rounds.
function playSecondRound() {
  const carry = getProgress().firstRound;
  playRound('highlights', { carry, kicker: Q.roundTwoKicker, firstId: DOORS_OPENER, anyLevel: true });
}

// Back from Your discoveries, a round goes on where it was: at the same question, or at the next one
// if this one was answered. Only while the page stays open; null when no round is under way.
let resume = null;
let whenAnswered = null; // what the round keeps the moment a question is answered

/** Ask one question of a round. `record` keeps its answer, `again` and `onward` say where to go on. */
async function askInRound(q, n, total, chapter, opts, { record, again, onward }) {
  resume = again;
  // The doors wait for Next: only then is the chosen door known.
  whenAnswered = (answer, correct) => {
    if (answer.id !== q.id || q.format === 'doors') return;
    whenAnswered = null;
    record(correct);
    resume = onward;
  };
  const { correct, picked } = await askQuestion(q, n, total, chapter, opts);
  whenAnswered = null;
  if (q.format === 'doors') record(correct, picked);
}

function playRound(chapterId, { firstId, kicker, mustInclude = [], firstHalf = false, carry = null, anyLevel = false } = {}) {
  const chapter = chapterById(chapterId);
  const pool = questionsFor(chapterId);
  const seen = getProgress().discoveries;
  let level = carry ? carry.level : startLevel(chapterId, getProgress().level);
  let streak = carry ? carry.streak : 0;
  const before = carry ? carry.asked.map(questionById).filter(Boolean) : [];
  const asked = [];
  const results = [];
  const dykShown = new Set(carry ? carry.dyk : []);
  const total = Math.min(ROUND_SIZE, pool.length - before.length);
  // Question numbers run on across the two opening rounds: the first shows 5 stops, and the
  // tracker grows to 10 when the second begins (1–5 done, then 6–10).
  const offset = before.length;
  const shownTotal = offset + total;
  // The fixed questions of the two opening rounds (see planRound); the doors only open round 2.
  const plan = planRound(firstId, mustInclude.filter(questionById), DOORS_OPENER, total);
  const planned = plan.filter((id) => id && id !== FOLLOW);
  const free = pool.filter((q) => q.format !== 'doors');
  let doorPick = null;
  const choose = (n) => {
    const step = plan[n];
    return step === FOLLOW
      ? questionById(doorPick || pick(questionById(DOORS_OPENER).doors).id)
      : step
        ? questionById(step)
        : pickNext({ pool: free, used: [...before, ...asked].map((a) => a.id).concat(planned), seen, level, anyLevel, lastFormat: asked.at(-1)?.format, needVariety: needsVariety([...asked, ...plan.slice(n + 1).filter((id) => id && id !== FOLLOW).map(questionById)], total) });
  };
  const play = async (from) => {
    setHighlights(chapterId === HIGHLIGHTS.id);
    for (let n = from; n < total; n++) {
      const q = asked[n] || choose(n);
      if (!q) break;
      asked[n] = q;
      await askInRound(q, offset + n, shownTotal, chapter, { kicker: n === 0 ? kicker : undefined, moreToCome: firstHalf }, {
        record(correct, picked) {
          if (q.format === 'doors') doorPick = picked;
          results.push(correct);
          ({ level, streak } = nextLevel(level, streak, correct));
        },
        again: () => play(n),
        onward: async () => { await card(n); play(n + 1); },
      });
      await card(n);
    }
    finish();
  };
  // No "Did you know?" card in the opening round (user, 2026-12-21).
  const card = async (n) => {
    if (!firstHalf && n + 1 === DYK_AFTER && n + 1 < total) await showDidYouKnow(chapterId, dykShown);
  };
  const finish = () => {
    resume = null;
    if (firstHalf) {
      update((p) => { p.firstRound = { asked: asked.map((q) => q.id), results, level, streak, dyk: [...dykShown] }; });
      showIntro();
      return;
    }
    const all = [...before, ...asked];
    const stars = [...(carry ? carry.results : []), ...results].filter(Boolean).length;
    finishRound(chapterId, stars, level);
    if (carry) update((p) => { p.firstRound = null; });
    showRoundEnd(chapter, all, stars);
  };
  play(0);
}

// After a finished chapter, before the player moves on: a short Highlights break of questions
// they have not met yet (user, 2026-12-18). No score screen; it ends where the player was going.
function playInterlude(then) {
  const seen = getProgress().discoveries;
  const pool = questionsFor(HIGHLIGHTS.id).filter((q) => q.format !== 'doors' && !seen.includes(q.id));
  const total = Math.min(INTERLUDE_SIZE, pool.length);
  if (total) {
    const asked = [];
    const play = async (from) => {
      setHighlights(true);
      for (let n = from; n < total; n++) {
        const q = asked[n] || pickNext({ pool, used: asked.map((a) => a.id), level: 1, lastFormat: asked.at(-1)?.format });
        asked[n] = q;
        await askInRound(q, n, total, HIGHLIGHTS, { moreToCome: true, sub: Q.interludeSub },
          { record() {}, again: () => play(n), onward: () => play(n + 1) });
      }
      resume = null;
      setHighlights(false);
      then();
    };
    play(0);
  } else then();
}

function nextReadyChapter(after) {
  const p = getProgress();
  const ready = CHAPTERS.filter(isOpen);
  const unplayed = ready.filter((c) => !p.chapters[c.id] && c.id !== after);
  if (unplayed.length) return unplayed[0];
  const idx = ready.findIndex((c) => c.id === after);
  return ready[(idx + 1) % ready.length];
}

async function share(asked, stars) {
  const fact = pick(asked).reveal;
  const url = location.href.replace(/[?#].*$/, '');
  const text = t(Q.shareText, { k: stars, total: asked.length, fact });
  try {
    if (navigator.share) { await navigator.share({ title: Q.title, text, url }); return null; }
    await navigator.clipboard.writeText(`${text} ${url}`);
    return Q.shared;
  } catch {
    return null;
  }
}

function showRoundEnd(chapter, asked, stars) {
  const p = getProgress();
  const isHighlights = chapter.id === HIGHLIGHTS.id;
  const next = isHighlights ? null : nextReadyChapter(chapter.id);
  const root = show(`
    <div class="hud"><span class="hud-chapter">${esc(chapter.title)}</span><span class="hud-right">${counters()}${menuButton()}</span></div>
    <article class="end-card">
      <div class="end-rosette">${rosette()}</div>
      <h1 data-autofocus>${esc(Q.roundTitle)}</h1>
      ${isHighlights ? `<p class="hl-sub">${esc(Q.highlightsSub)}</p>` : ''}
      <p class="summary">${esc(t(asked.length === 1 ? Q.roundSummaryOne : Q.roundSummary, { n: asked.length, k: stars, total: asked.length }))}</p>
      <p class="stars-line" aria-hidden="true">${'★'.repeat(stars)}${'☆'.repeat(asked.length - stars)}</p>
      <div class="end-map"></div>
      ${isHighlights
        ? `<p class="teaser">${esc(Q.highlightsHook)}</p>
           <div class="end-actions"><button type="button" class="btn primary" data-go="journey">${esc(Q.followJourney)}</button></div>`
        : `${next && next.id !== chapter.id ? `<p class="teaser">${esc(next.teaser)}</p>` : ''}
           <div class="end-actions">
             ${next && next.id !== chapter.id ? `<button type="button" class="btn primary" data-go="next">${esc(t(Q.nextChapter, { title: next.title }))}</button>` : ''}
             <button type="button" class="btn ghost" data-go="map">${esc(Q.chooseChapter)}</button>
             <button type="button" class="btn ghost" data-go="again">${esc(Q.playAgain)}</button>
           </div>`}
      <div class="end-secondary">
        <button type="button" class="link-btn" data-go="share">${esc(Q.share)}</button>
        <button type="button" class="link-btn" data-go="journal">${esc(Q.journal)} (${p.discoveries.length})</button>
        <span class="share-note" aria-live="polite"></span>
      </div>
      <nav class="explore" aria-label="${esc(Q.explore)}">
        <p class="label">${esc(Q.explore)}</p>
        <ul>${EXPLORE_LINKS.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></li>`).join('')}</ul>
      </nav>
    </article>`, 'round-end');
  wireMenu(root);
  // Light up every stop of this round's stories.
  const places = [...new Set(asked.flatMap((q) => [...paths(q.route).flat(), ...(q.format === 'map' ? [q.answer] : [])]))];
  if (places.length) {
    const map = createMap({ places, title: Q.mapHeading });
    places.forEach((id) => map.setClass(id, 'done'));
    asked.forEach((q) => paths(q.route).forEach((r) => { if (r.length > 1) map.drawRoute(r); }));
    quiet(map);
    map.el.classList.add('lit-map');
    root.querySelector('.end-map').append(map.el);
  }
  root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', async () => {
    const go = b.dataset.go;
    if (go === 'journey') { if (getProgress().introSeen) showChapterMap(); else showIntro(); }
    if (go === 'next') playInterlude(() => playRound(next.id));
    if (go === 'again') playRound(chapter.id);
    if (go === 'map') { if (isHighlights) showChapterMap(); else playInterlude(showChapterMap); }
    if (go === 'journal') showJournal();
    if (go === 'share') {
      const note = await share(asked, stars);
      if (note) root.querySelector('.share-note').textContent = note;
    }
  }));
}

// ------------------------------------------------------------------ chapter map

function showChapterMap() {
  resume = null;
  setHighlights(false);
  const p = getProgress();
  const suggested = CHAPTERS.find((c) => isOpen(c) && !p.chapters[c.id])
    || CHAPTERS.find(isOpen);
  const root = show(`
    <div class="hud"><span class="hud-chapter">${esc(Q.title)}</span><span class="hud-right">${counters()}${menuButton()}</span></div>
    <header class="map-head"><h1 data-autofocus>${esc(Q.mapHeading)}</h1><p>${esc(Q.mapIntro)}</p></header>
    <div class="chapter-map"></div>
    <ol class="chapters">${CHAPTERS.map((c, i) => {
      const played = p.chapters[c.id];
      const ready = isOpen(c);
      const size = questionsFor(c.id).length;
      const badge = !ready ? Q.soon : c === suggested ? Q.suggested : played ? `${Q.played} · ★${played.bestStars}` : '';
      return `<li class="chapter ${ready ? 'ready' : 'soon'} ${c === suggested ? 'suggested' : ''}">
        <button type="button" data-id="${c.id}" ${ready ? '' : 'disabled'}>
          <span class="ch-num">${i + 1}</span>
          <span class="ch-body"><span class="ch-title">${esc(c.title)}</span><span class="ch-era">${esc(c.era)}</span>
          ${ready ? `<span class="ch-teaser">${esc(c.teaser)}</span>` : ''}
          ${ready && size < ROUND_SIZE ? `<span class="ch-short">${esc(t(size === 1 ? Q.shortRoundOne : Q.shortRound, { n: size }))}</span>` : ''}</span>
          ${badge ? `<span class="ch-badge">${esc(badge)}</span>` : ''}
        </button></li>`;
    }).join('')}</ol>
    <div class="map-foot">
      <button type="button" class="btn ghost" data-go="journal">${esc(Q.journal)} (${p.discoveries.length})</button>
      <button type="button" class="btn ghost" data-go="highlights">${esc(HIGHLIGHTS.title)}</button>
    </div>
    <p class="hl-sub map-sub">${esc(HIGHLIGHTS.title)}: ${esc(Q.highlightsSub)}</p>`, 'chapter-select');
  wireMenu(root);
  const anchors = CHAPTERS.map((c) => c.anchor);
  const map = createMap({ places: anchors, title: Q.mapHeading });
  CHAPTERS.forEach((c) => {
    if (isOpen(c)) map.setClass(c.anchor, 'hint');
    else map.setClass(c.anchor, 'soon');
    if (p.chapters[c.id]) map.setClass(c.anchor, 'done');
  });
  map.clickable(CHAPTERS.filter(isOpen).map((c) => c.anchor));
  map.el.setAttribute('role', 'group'); // holds clickable places, so not a plain image
  map.onPick((id) => { const c = CHAPTERS.find((x) => x.anchor === id); if (c) playRound(c.id); });
  root.querySelector('.chapter-map').append(map.el);
  root.querySelectorAll('.chapter button').forEach((b) => b.addEventListener('click', () => playRound(b.dataset.id)));
  root.querySelector('[data-go="journal"]').addEventListener('click', showJournal);
  root.querySelector('[data-go="highlights"]').addEventListener('click', () => playRound('highlights'));
}

// ------------------------------------------------------------------ start

function home() {
  const p = getProgress();
  if (!p.chapters.highlights) {
    if (!p.firstRound) startOpening();
    else if (!p.introSeen) showIntro();
    else playSecondRound();
  } else if (!p.introSeen) showIntro();
  else showChapterMap();
}

// Make sure every fixed question exists (a typo would break the opening).
if (![...Object.values(OPENERS), ...FIRST_ROUND, DOORS_OPENER].every(questionById)) {
  console.error('Quiz data: a door or opener question is missing.');
}

configureScreens({
  onMenu(go) {
    if (go === 'journal') showJournal();
    if (go === 'map') showChapterMap();
    if (go === 'restart') { resetProgress(); startOpening(); }
  },
  onBack: () => (resume || home)(),
  onSignal(name, detail) { if (name === 'answer') whenAnswered?.(detail.q, detail.correct); },
  onIntroDone(toRoundTwo) { if (toRoundTwo) playSecondRound(); else showChapterMap(); },
});
home();
