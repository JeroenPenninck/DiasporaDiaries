// Diaspora Diaries, the quiz: the Sephardi migration trivia game.
// Flow: opening (easy first question | Seinfeld first | Eisenkot first | stew first | puzzle first; at random) →
// Highlights round 1 → journey slides → Highlights round 2, opened by the doors → migration intro →
// chapter map → chapter rounds of 5 → round end → … ; a journal keeps every discovery.
import { S, t } from '../strings.js';
import { esc, startTimer } from '../ui.js';
import { createMap } from '../map.js';
import { emblem, rosette } from './emblems.js';
import { CHAPTERS, HIGHLIGHTS, chapterById, EXPLORE_LINKS } from './data/chapters.js';
import { questionById, questionsFor, OPENINGS, OPENERS, FIRST_ROUND, DOORS_OPENER } from './data/questions.js';
import { DID_YOU_KNOW } from './data/didyouknow.js';
import { imageFor, cardImageFor, imageByKey } from './data/images.js';
import { classificationFor } from './data/classifications.js';
import { ROUND_SIZE, DYK_AFTER, nextLevel, pickNext, needsVariety, startLevel, planRound, FOLLOW } from './adaptive.js';
import { getProgress, update, addDiscovery, markOpened, finishRound, resetProgress } from './progress.js';
import { play as playSfx } from './sfx.js';
import { renderChoice } from './formats/choice.js';
import { renderMyth } from './formats/myth.js';
import { renderMap } from './formats/map.js';
import { renderOrder } from './formats/order.js';
import { renderDoors } from './formats/doors.js';
import { renderPictures } from './formats/pictures.js';
import { renderPies } from './formats/pies.js';
import { soundBox, wireSound, revealWords } from './sound.js';

const Q = S.quiz;
const FORMATS = { choice: renderChoice, myth: renderMyth, map: renderMap, order: renderOrder, doors: renderDoors, pictures: renderPictures, pies: renderPies };
const SCHOLAR_SECONDS = 20;
const AUTO_NEXT_SECONDS = 10; // the next screen starts by itself after this

/** Is a song or recording on the question card playing right now? */
function soundPlaying() {
  return [...document.querySelectorAll('audio')].some((a) => !a.paused && !a.ended && !a.error);
}

/**
 * The round transition, in every mode (user, 2026-12-21), after each answer, on the "Did you know?"
 * card and on the journey slides: a bar along the bottom of the screen runs down, then presses Next
 * (or Continue). It pauses while a sheet ("Tell me more", the menu) is open or a song or recording
 * is playing, and stops when the player moves on by hand or leaves the screen.
 */
function autoAdvance(next, seconds = AUTO_NEXT_SECONDS) {
  const bar = document.createElement('div');
  bar.className = 'auto-next';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', Q.autoNext);
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', String(seconds));
  bar.innerHTML = '<span class="auto-next-fill"></span>';
  // On the page itself, not the screen: an animated screen would pull a fixed bar into its own box.
  document.body.append(bar);
  next.addEventListener('click', () => bar.remove(), { once: true });
  const fill = bar.firstElementChild;
  const total = seconds * 1000;
  let left = total;
  let last = performance.now();
  let shown = seconds;
  const tick = (now) => {
    if (!next.isConnected) { bar.remove(); return; } // the screen was replaced
    const paused = document.querySelector('dialog[open]') || soundPlaying();
    if (!paused) left -= now - last;
    last = now;
    bar.classList.toggle('paused', !!paused);
    fill.style.transform = `scaleX(${Math.max(0, left) / total})`;
    const secs = Math.ceil(Math.max(0, left) / 1000);
    if (secs !== shown) { shown = secs; bar.setAttribute('aria-valuenow', String(secs)); }
    if (left <= 0) { bar.remove(); next.click(); return; }
    requestAnimationFrame(tick);
  };
  bar.setAttribute('aria-valuenow', String(seconds));
  requestAnimationFrame(tick);
}

const params = new URLSearchParams(location.search);
const EMBED = params.has('embed');
const app = document.getElementById('app');

// The game is the site's front page and shows no tab bar; ?embed=1 is kept for embeds.
if (EMBED) document.body.classList.add('embed');

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// A chapter opens as soon as it has one question; its rounds stay shorter than five until it has
// five (user, 2026-12-18). `status` in data/chapters.js only marks the chapters with a full set.
const isOpen = (c) => questionsFor(c.id).length > 0;

// Highlights screens wear their own colours, so the player sees they are a side trip and not
// the main journey (user, 2026-12-18). Set by the round being played; see show().
let highlightsNow = false;
const INTERLUDE_SIZE = 2; // Highlights questions after each finished chapter

// The opening is drawn at random every time a first round starts (nothing is counted or sent).
// To test one: ?open=<id> in the address.
function openingVariant() {
  const fromUrl = params.get('open');
  if (OPENINGS.includes(fromUrl)) return fromUrl;
  return pick(OPENINGS);
}

function show(markup, cls = '') {
  document.body.classList.toggle('theme-highlights', highlightsNow);
  document.body.classList.toggle('theme-journal', cls === 'journal');
  app.innerHTML = `<section class="screen ${cls}">${markup}</section>`;
  app.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  const focus = app.querySelector('[data-autofocus]') || app.querySelector('h1, h2');
  if (focus) { focus.setAttribute('tabindex', '-1'); focus.focus({ preventScroll: true }); }
  return app.firstElementChild;
}

/** An archival image in a horseshoe-arch window. Falls back to the emblem when there is none. */
function archImage(img, fallback = '', decorative = false) {
  if (!img) return fallback;
  return `<span class="arch-window"><img src="${esc(img.src)}" alt="${decorative ? '' : esc(img.alt)}" loading="lazy" decoding="async"></span>`;
}

// If an image fails to load, drop it quietly: the emblem and text carry on without it.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.closest('.arch-window')) return;
  (img.closest('.arch-figure') || img.closest('.arch-window')).remove();
}, true);

/** A photo on the question card itself, before answering (see CARD_IMAGES in data/images.js). */
function portrait(q) {
  const img = cardImageFor(q);
  if (!img) return '';
  return `<figure class="q-portrait">${archImage(img)}<figcaption>${esc(img.credit)}</figcaption></figure>`;
}

/** Photos that are part of the question itself (`photos`: image keys, `photoNames`: their names),
 *  a 2x2 grid for four. Shown in every mode; the names appear only once the player has answered. */
function photoGrid(q) {
  if (!q.photos) return '';
  const imgs = q.photos.map(imageByKey);
  // Credits without the names, so they give nothing away before the answer.
  const credits = imgs.filter(Boolean).map((img) => img.credit.replace(/^Photo: /, ''));
  return `<div class="q-photos">${imgs.map((img, i) => `
      <figure class="q-photo">
        ${img ? `<img src="${esc(img.src)}" alt="${esc(img.alt)}" loading="lazy" decoding="async">` : `<span class="pic-placeholder">${esc(Q.photoPending)}</span>`}
        <figcaption class="q-photo-name" hidden>${esc(q.photoNames[i])}</figcaption>
      </figure>`).join('')}
    </div>${credits.length ? `<p class="pic-credits">${esc(Q.photosCredit)} ${esc(credits.join(' · '))}</p>` : ''}`;
}

function figure(img, cls, withLinks) {
  if (!img) return '';
  const credit = withLinks && img.page
    ? `<a href="${esc(img.page)}" target="_blank" rel="noopener">${esc(img.credit)}</a>`
    : esc(img.credit);
  const note = img.note
    ? `<span class="img-note">${esc(cls === 'margin' ? Q.likenessNote : img.note)}</span>`
    : '';
  return `<figure class="arch-figure ${cls}">${archImage(img)}<figcaption>${esc(img.caption)}${note}<span class="img-credit">${credit}</span></figcaption></figure>`;
}

/** The Sephardi Spaces Archive classification of the question's person or community.
 *  In Scholar mode it appears only after answering, so it cannot hint at the answer. */
function classLabel(q) {
  const c = classificationFor(q);
  if (!c) return '';
  return `<p class="q-class" ${getProgress().scholar ? 'hidden' : ''}><span class="visually-hidden">${esc(Q.classificationLabel)} </span>${esc(c.label)}</p>`;
}

/** A drawn tick or cross: the answer's verdict at a glance. The words around it say the same for screen readers. */
function verdictMark(correct, cls = '') {
  const path = correct ? 'M7 12.5l3.2 3.2L17 8.8' : 'M8 8l8 8M16 8l-8 8';
  return `<span class="verdict ${correct ? 'good' : 'bad'} ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${path}"/></svg></span>`;
}

function counters() {
  const p = getProgress();
  return `<span class="counter" title="${esc(t(Q.discoveries, { n: p.discoveries.length }))}">${rosette()}<span>${p.discoveries.length}</span></span>
    <span class="counter stars" title="${esc(t(Q.stars, { n: p.stars }))}">★<span>${p.stars}</span></span>`;
}

function menuButton() {
  return `<button type="button" class="icon-btn menu-btn" aria-label="${esc(Q.menu)}" title="${esc(Q.menu)}">
    <span></span><span></span><span></span></button>`;
}

function wireMenu(root) {
  root.querySelectorAll('.menu-btn').forEach((b) => b.addEventListener('click', openMenu));
}

// ------------------------------------------------------------------ opening

function startOpening() {
  const variant = openingVariant();
  playRound('highlights', { firstId: OPENERS[variant], mustInclude: FIRST_ROUND, firstHalf: true });
}

// ------------------------------------------------------------------ one question

/** A map that only illustrates: its dots must not read as buttons to assistive technology. */
function quiet(map) {
  map.el.querySelectorAll('.city').forEach((g) => {
    g.removeAttribute('role'); g.removeAttribute('tabindex'); g.removeAttribute('aria-label');
  });
  return map;
}

/** A question's route: one path of place ids, or a list of paths (e.g. two parents from two cities). */
function paths(route) {
  if (!route?.length) return [];
  return Array.isArray(route[0]) ? route : [route];
}

function routeMap(route, extraCls = '') {
  if (!route?.length) return null;
  const places = [...new Set(paths(route).flat())];
  const map = createMap({ places, labels: true, title: S.quiz.mapHeading });
  places.forEach((id) => map.setClass(id, 'done'));
  paths(route).forEach((r) => { if (r.length > 1) map.drawRoute(r); });
  quiet(map);
  map.el.classList.add('mini-map');
  if (extraCls) map.el.classList.add(extraCls);
  return map;
}

function askQuestion(q, n, total, chapter, opts = {}) {
  return new Promise((resolve) => {
    const dots = Array.from({ length: total }, (_, i) =>
      `<span class="dot ${i < n ? 'past' : ''} ${i === n ? 'now' : ''}"></span>`).join('');
    // Scholar mode keeps every hint back until the answer: the lead-in line, the archive label
    // and the card's portrait (shown as the emblem until then).
    const scholar = getProgress().scholar;
    const cardPhoto = portrait(q);
    const root = show(`
      <div class="hud">
        <span class="hud-chapter">${esc(chapter.title)}</span>
        <span class="progress" role="img" aria-label="${esc(t(Q.questionOf, { n: n + 1, total }))}">${dots}</span>
        <span class="hud-right">${counters()}${menuButton()}</span>
      </div>
      ${chapter.id === HIGHLIGHTS.id ? `<p class="hl-sub">${esc(opts.sub || Q.highlightsSub)}</p>` : ''}
      <article class="q-card fmt-${q.format}">
        ${photoGrid(q) || soundBox(q) || (!scholar && cardPhoto) || `<div class="q-emblem">${emblem(q.emblem)}</div>`}
        <p class="kicker" ${scholar ? 'hidden' : ''}>${esc(opts.kicker || q.hook)}</p>
        ${classLabel(q)}
        <h1 class="prompt">${esc(q.prompt)}</h1>
        <div class="fmt"></div>
        <p class="timer" aria-live="off"></p>
      </article>
      <div class="reveal" hidden aria-live="polite"></div>`, 'question');
    wireMenu(root);
    wireSound(root, q);
    let stop = () => {};
    let timedOut = false;
    const handle = FORMATS[q.format](q, root.querySelector('.fmt'), ({ correct, picked }) => {
      stop();
      playSfx(correct ? 'right' : 'wrong');
      root.querySelector('.timer').textContent = '';
      const p = addDiscovery(q.id, correct);
      root.querySelector('.hud-right').innerHTML = counters() + menuButton();
      wireMenu(root);
      const feedback = timedOut ? Q.timeUp : correct ? pick(Q.right) : pick(Q.soft);
      const reveal = root.querySelector('.reveal');
      reveal.innerHTML = `
        <p class="feedback ${correct ? 'good' : 'soft'}">${verdictMark(correct)}<span>${esc(feedback)}</span></p>
        <div class="reveal-body">${figure(imageFor(q), 'margin', false)}<p class="reveal-text">${esc(q.reveal)}</p></div>
        <div class="reveal-map"></div>
        <div class="reveal-actions">
          <button type="button" class="btn ghost more-btn">${esc(Q.more)}</button>
          <button type="button" class="btn primary next-btn">${esc(n + 1 === total && !opts.moreToCome ? Q.seeRound : Q.next)}</button>
        </div>`;
      if (q.format !== 'map') {
        const m = routeMap(q.route);
        if (m) reveal.querySelector('.reveal-map').append(m.el);
      }
      reveal.hidden = false;
      root.querySelector('.q-card').classList.add('answered');
      // Scholar mode: the portrait shows only now, in the drawing's place.
      if (scholar && cardPhoto) root.querySelector('.q-emblem').outerHTML = cardPhoto;
      // The verdict takes the line drawing's place. Photos get no mark (user, 2026-12-15): the
      // tick on the right answer says enough.
      const emblemSlot = root.querySelector('.q-emblem');
      if (emblemSlot) emblemSlot.innerHTML = verdictMark(correct, 'big');
      root.querySelectorAll('.q-photo-name').forEach((name) => { name.hidden = false; });
      revealWords(root, q);
      root.classList.add('answered'); // desktop: question and answer side by side
      const label = root.querySelector('.q-class');
      if (label) label.hidden = false; // Scholar mode keeps these back until now
      root.querySelector('.kicker').hidden = false;
      reveal.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
      reveal.querySelector('.more-btn').addEventListener('click', () => openMore(q));
      const next = reveal.querySelector('.next-btn');
      next.focus({ preventScroll: true });
      next.addEventListener('click', () => resolve({ correct, picked, discoveries: p.discoveries.length }), { once: true });
      autoAdvance(next);
    });
    if (scholar && q.audio) {
      // Listening takes longer than the timer allows, so sound questions have no limit; say so there.
      root.querySelector('.timer').innerHTML = `<span class="no-limit">${esc(Q.noTimeLimit)}</span>`;
    } else if (scholar) {
      stop = startTimer(root.querySelector('.timer'), SCHOLAR_SECONDS, () => { timedOut = true; handle.lock(); });
    }
  });
}

// ------------------------------------------------------------------ overlays

function sourcesList(sources, withLinks) {
  return `<ul class="sources">${sources.map((s) => `<li>${withLinks && s.url
    ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`
    : esc(s.label)}</li>`).join('')}</ul>`;
}

function storyBody(q, withLinks) {
  return `
    <div class="story-head">${emblem(q.emblem)}<p class="kicker">${esc(q.hook)}</p></div>
    ${figure(imageFor(q), 'plate', withLinks)}
    <p class="reveal-text">${esc(q.reveal)}</p>
    ${q.more.split('\n').map((line) => `<p class="more-text">${esc(line)}</p>`).join('')}
    ${q.quote ? `<blockquote class="doc-quote">“${esc(q.quote.text)}”<cite>${esc(q.quote.cite)}</cite></blockquote>` : ''}
    <div class="story-map"></div>
    <p class="label">${esc(Q.sourcesLabel)}</p>
    ${sourcesList(q.source, withLinks)}`;
}

function dialog(inner, cls = '') {
  const d = document.createElement('dialog');
  d.className = `sheet ${cls}`;
  d.innerHTML = `<div class="sheet-inner">${inner}</div>`;
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.showModal();
  return d;
}

function openMore(q) {
  markOpened(q.id);
  const d = dialog(`${storyBody(q, false)}
    <div class="sheet-actions"><button type="button" class="btn primary close-btn">${esc(Q.close)}</button></div>`, 'more');
  const m = routeMap(q.route);
  if (m) d.querySelector('.story-map').append(m.el);
  d.querySelector('.close-btn').addEventListener('click', () => d.close());
  d.querySelector('.close-btn').focus({ preventScroll: true });
  d.scrollTop = 0;
}

function openMenu() {
  const p = getProgress();
  const d = dialog(`
    <h2>${esc(Q.menu)}</h2>
    <label class="menu-toggle"><input type="checkbox" name="scholar" ${p.scholar ? 'checked' : ''}> ${esc(Q.scholar)}</label>
    <label class="menu-toggle"><input type="checkbox" name="sfx" ${p.sfx !== false ? 'checked' : ''}> ${esc(Q.sfx)}</label>
    <div class="menu-links">
      <button type="button" class="btn ghost" data-go="journal">${esc(Q.journal)}</button>
      ${p.introSeen ? `<button type="button" class="btn ghost" data-go="map">${esc(Q.chooseChapter)}</button>` : ''}
      <button type="button" class="btn ghost" data-go="restart">${esc(Q.restart)}</button>
    </div>
    <div class="sheet-actions"><button type="button" class="btn primary close-btn">${esc(Q.close)}</button></div>`, 'menu');
  d.querySelector('input[name="scholar"]').addEventListener('change', (e) => update((x) => { x.scholar = e.target.checked; }));
  d.querySelector('input[name="sfx"]').addEventListener('change', (e) => update((x) => { x.sfx = e.target.checked; }));
  d.querySelector('.close-btn').addEventListener('click', () => d.close());
  d.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    const go = b.dataset.go;
    if (go === 'restart' && !confirm(Q.restartConfirm)) return;
    d.close();
    if (go === 'journal') showJournal();
    if (go === 'map') showChapterMap();
    if (go === 'restart') { resetProgress(); startOpening(); }
  }));
}

function showDidYouKnow(chapterId, shown) {
  return new Promise((resolve) => {
    const pool = DID_YOU_KNOW.filter((d) => d.chapter === chapterId && !shown.has(d.id));
    if (!pool.length) { resolve(); return; }
    const card = pick(pool);
    shown.add(card.id);
    const root = show(`
      <article class="dyk-card">
        <div class="dyk-rosette">${rosette()}</div>
        <p class="dyk-label" data-autofocus>${esc(Q.dykLabel)}</p>
        <p class="dyk-text">${esc(card.text)}</p>
        <p class="dyk-source">${card.source.map((s) => esc(s.label)).join(' · ')}</p>
        <button type="button" class="btn primary">${esc(Q.continue)}</button>
      </article>`, 'dyk');
    const b = root.querySelector('button');
    b.focus({ preventScroll: true });
    b.addEventListener('click', resolve, { once: true });
    autoAdvance(b);
  });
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

async function playRound(chapterId, { firstId, kicker, mustInclude = [], firstHalf = false, carry = null, anyLevel = false } = {}) {
  const chapter = chapterById(chapterId);
  const pool = questionsFor(chapterId);
  const seen = getProgress().discoveries;
  highlightsNow = chapterId === HIGHLIGHTS.id;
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
  for (let n = 0; n < total; n++) {
    const step = plan[n];
    const q = step === FOLLOW
      ? questionById(doorPick || pick(questionById(DOORS_OPENER).doors).id)
      : step
        ? questionById(step)
        : pickNext({ pool: free, used: [...before, ...asked].map((a) => a.id).concat(planned), seen, level, anyLevel, lastFormat: asked.at(-1)?.format, needVariety: needsVariety([...asked, ...plan.slice(n + 1).filter((id) => id && id !== FOLLOW).map(questionById)], total) });
    if (!q) break;
    asked.push(q);
    const { correct, picked } = await askQuestion(q, offset + n, shownTotal, chapter, { kicker: n === 0 ? kicker : undefined, moreToCome: firstHalf });
    if (q.format === 'doors') doorPick = picked;
    results.push(correct);
    ({ level, streak } = nextLevel(level, streak, correct));
    // No "Did you know?" card in the opening round (user, 2026-12-21).
    if (!firstHalf && n + 1 === DYK_AFTER && n + 1 < total) await showDidYouKnow(chapterId, dykShown);
  }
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
}

// After a finished chapter, before the player moves on: a short Highlights break of questions
// they have not met yet (user, 2026-12-18). No score screen; it ends where the player was going.
async function playInterlude(then) {
  const seen = getProgress().discoveries;
  const pool = questionsFor(HIGHLIGHTS.id).filter((q) => q.format !== 'doors' && !seen.includes(q.id));
  const total = Math.min(INTERLUDE_SIZE, pool.length);
  if (total) {
    highlightsNow = true;
    const asked = [];
    for (let n = 0; n < total; n++) {
      const q = pickNext({ pool, used: asked.map((a) => a.id), level: 1, lastFormat: asked.at(-1)?.format });
      asked.push(q);
      await askQuestion(q, n, total, HIGHLIGHTS, { moreToCome: true, sub: Q.interludeSub });
    }
    highlightsNow = false;
  }
  then();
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

// ------------------------------------------------------------------ migration intro

// Each slide zooms to its own places (`lit`); its routes are drawn in one after another.
const INTRO_STEPS = [
  { lit: ['cordoba', 'seville', 'lisbon'], routes: [] },
  { lit: ['seville', 'lisbon', 'fez'], routes: [['seville', 'lisbon'], ['seville', 'fez']] },
  { lit: ['seville', 'lisbon', 'amsterdam', 'salonica', 'constantinople', 'curacao', 'newyork', 'fez'],
    routes: [['seville', 'fez'], ['seville', 'salonica'], ['seville', 'constantinople'], ['lisbon', 'amsterdam'], ['amsterdam', 'curacao'], ['amsterdam', 'newyork']] },
  // Fez and Aleppo: older communities that Sephardi exiles joined (Aleppo: Encyclopaedia Judaica).
  { lit: ['seville', 'fez', 'aleppo'], routes: [['seville', 'fez'], ['seville', 'aleppo']] },
];
const INTRO_ASPECT = 2; // taller than the default map, yet wide enough for the whole world on slide 3
const INTRO_SCALE = 1.7; // dots and labels large enough to read at that size

function showIntro(step = 0) {
  highlightsNow = false;
  const card = Q.intro[step];
  const total = Q.intro.length;
  const last = step === total - 1;
  const toRoundTwo = Boolean(getProgress().firstRound);
  const nextLabel = last ? (toRoundTwo ? Q.introToRoundTwo : Q.introDone) : Q.introNext;
  const root = show(`
    <div class="intro-map"></div>
    <article class="intro-card">
      <div class="intro-rosette">${rosette()}</div>
      <p class="intro-step"><span class="intro-dots" aria-hidden="true">${Q.intro.map((_, i) => `<span class="${i === step ? 'now' : i < step ? 'past' : ''}"></span>`).join('')}</span>
        <span class="intro-count">${esc(t(Q.introStep, { n: step + 1, total }))}</span></p>
      <h1 data-autofocus>${esc(card.title)}</h1>
      <p class="intro-text">${esc(card.text)}</p>
      <div class="intro-actions">
        ${step > 0 ? `<button type="button" class="btn ghost back-btn">${esc(Q.introBack)}</button>` : ''}
        <button type="button" class="btn primary next-btn">${esc(nextLabel)}</button>
      </div>
    </article>`, 'intro');
  const s = INTRO_STEPS[step];
  const all = [...new Set(INTRO_STEPS.flatMap((x) => x.lit))];
  const map = quiet(createMap({ places: all, focus: s.lit, labels: true, title: Q.mapHeading, aspect: INTRO_ASPECT, scale: INTRO_SCALE, names: { constantinople: 'Istanbul' } }));
  all.forEach((id) => map.setClass(id, s.lit.includes(id) ? 'done' : 'pending'));
  // The places new on this slide pop in one by one, then the routes are drawn one after another.
  const before = step > 0 ? INTRO_STEPS[step - 1].lit : [];
  const fresh = s.lit.filter((id) => !before.includes(id));
  fresh.forEach((id, i) => {
    map.setClass(id, 'arrived');
    const delay = `${0.2 + i * 0.15}s`;
    map.el.querySelector(`.city[data-id="${id}"] .dot`)?.style.setProperty('animation-delay', delay);
    map.el.querySelectorAll(`.city-label[data-label="${id}"]`).forEach((l) => l.style.setProperty('animation-delay', delay));
  });
  const routesFrom = 0.3 + fresh.length * 0.15;
  s.routes.forEach((r) => map.drawRoute(r));
  root.querySelector('.intro-map').append(map.el);
  // Each route's real length (measurable only once the map is on the page) drives the drawing,
  // so the animation fits every route at every zoom, in every browser.
  map.el.querySelectorAll('.route').forEach((r, i) => {
    r.style.setProperty('--len', `${Math.ceil(r.getTotalLength()) + 1}px`);
    r.style.animationDelay = `${routesFrom + i * 0.45}s`;
    r.classList.add('drawn');
  });
  let gone = false;
  const go = (to) => {
    if (gone) return;
    gone = true;
    if (to < step) { showIntro(to); return; }
    if (!last) { showIntro(step + 1); return; }
    update((p) => { p.introSeen = true; });
    if (toRoundTwo) playSecondRound(); else showChapterMap();
  };
  const next = root.querySelector('.next-btn');
  next.addEventListener('click', () => go(step + 1), { once: true });
  root.querySelector('.back-btn')?.addEventListener('click', () => go(step - 1));
  autoAdvance(next);
  // Swipe left to go on, right to go back.
  let x0 = null;
  root.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  root.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = x0 - e.clientX;
    x0 = null;
    if (dx > 60) go(step + 1);
    else if (dx < -60 && step > 0) go(step - 1);
  });
}

// ------------------------------------------------------------------ chapter map

function showChapterMap() {
  highlightsNow = false;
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

// ------------------------------------------------------------------ journal

function showJournal() {
  highlightsNow = false;
  const p = getProgress();
  const found = p.discoveries.map(questionById).filter(Boolean);
  const groups = [HIGHLIGHTS, ...CHAPTERS].map((c) => ({ c, items: found.filter((q) => q.chapter === c.id) }))
    .filter((g) => g.items.length);
  const root = show(`
    <div class="hud"><button type="button" class="link-btn back">${esc(Q.back)}</button><span class="hud-right">${counters()}${menuButton()}</span></div>
    <header class="map-head"><h1 data-autofocus>${esc(Q.journal)}</h1><p>${esc(found.length ? Q.journalIntro : Q.journalEmpty)}</p></header>
    ${groups.map((g) => `<section class="journal-group"><h2>${esc(g.c.title)}</h2>
      ${g.items.map((q) => `<details class="journal-item" data-id="${q.id}"><summary>${emblem(q.emblem)}<span>${esc(q.prompt)}</span></summary>
        <div class="journal-body">${storyBody(q, true)}</div></details>`).join('')}</section>`).join('')}
    <nav class="explore" aria-label="${esc(Q.explore)}"><p class="label">${esc(Q.explore)}</p>
      <ul>${EXPLORE_LINKS.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></li>`).join('')}</ul></nav>`, 'journal');
  wireMenu(root);
  root.querySelectorAll('details.journal-item').forEach((d) => d.addEventListener('toggle', () => {
    if (!d.open || d.dataset.mapped) return;
    d.dataset.mapped = '1';
    const q = questionById(d.dataset.id);
    const m = q && routeMap(q.route);
    if (m) d.querySelector('.story-map').append(m.el);
  }));
  root.querySelector('.back').addEventListener('click', home);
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

home();
