// The screens every version of the quiz shares: the question card with its reveal, "Tell me more",
// the menu, "Did you know?", the journey slides and Your discoveries. The flow between them lives in
// road-demo.js (the game) and main.js (the old version, in Developer mode); each passes in what differs
// through configureScreens().
import { S, t } from '../strings.js';
import { esc, startTimer } from '../ui.js';
import { createMap } from '../map.js';
import { emblem, rosette } from './emblems.js';
import { CHAPTERS, HIGHLIGHTS, EXPLORE_LINKS } from './data/chapters.js';
import { questionById } from './data/questions.js';
import { factsFor } from './data/didyouknow.js';
import { imageFor, cardImageFor, imageByKey } from './data/images.js';
import { classificationFor } from './data/classifications.js';
import { getProgress, update, addDiscovery, markOpened } from './progress.js';
import { play as playSfx } from './sfx.js';
import { devAllowed, devMode } from './dev-mode.js';
import { renderChoice } from './formats/choice.js';
import { renderMyth } from './formats/myth.js';
import { renderMap } from './formats/map.js';
import { renderOrder } from './formats/order.js';
import { renderDoors } from './formats/doors.js';
import { renderPictures } from './formats/pictures.js';
import { renderPies } from './formats/pies.js';
import { renderWhoAmI } from './formats/whoami.js';
import { renderScript } from './formats/script.js';
import { renderScene } from './formats/scene.js';
import { renderPack } from './formats/pack.js';
import { soundBox, wireSound, revealWords } from './sound.js';

const Q = S.quiz;
const FORMATS = { choice: renderChoice, myth: renderMyth, map: renderMap, order: renderOrder, doors: renderDoors, pictures: renderPictures, pies: renderPies,
  whoami: renderWhoAmI, script: renderScript, scene: renderScene, pack: renderPack };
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
export function autoAdvance(next, seconds = AUTO_NEXT_SECONDS) {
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

/**
 * What the page around the screens decides:
 *   onMenu(go)     a menu button was pressed: 'journal' | 'map' | 'restart' | the id of an extra item
 *   menuExtra()    more menu buttons: [{ id, label }]
 *   onBack()       where Back in Your discoveries goes
 *   onIntroDone(toRoundTwo)  after the last journey slide
 *   onSignal(name, detail)   what the player does: question, answer, next, more, slide
 */
const hooks = { onMenu() {}, menuExtra: () => [], onBack() {}, onIntroDone() {}, onSignal() {} };
export function configureScreens(h) { Object.assign(hooks, h); }

const app = document.getElementById('app');

export const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Highlights screens wear their own colours, so the player sees they are a side trip and not
// the main journey (user, 2026-12-18). Set by the round being played; see show().
let highlightsNow = false;
export function setHighlights(on) { highlightsNow = on; }

export function show(markup, cls = '') {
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
export function archImage(img, fallback = '', decorative = false) {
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

export function figure(img, cls, withLinks) {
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
  return `<p class="q-class" ${getProgress().scholar || c.after ? 'hidden' : ''}><span class="visually-hidden">${esc(Q.classificationLabel)} </span>${esc(c.label)}</p>`;
}

/** A drawn tick or cross: the answer's verdict at a glance. The words around it say the same for screen readers. */
export function verdictMark(correct, cls = '') {
  const path = correct ? 'M7 12.5l3.2 3.2L17 8.8' : 'M8 8l8 8M16 8l-8 8';
  return `<span class="verdict ${correct ? 'good' : 'bad'} ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${path}"/></svg></span>`;
}

export function counters() {
  const p = getProgress();
  return `<span class="counter" title="${esc(t(Q.discoveries, { n: p.discoveries.length }))}">${rosette()}<span>${p.discoveries.length}</span></span>
    <span class="counter stars" title="${esc(t(Q.stars, { n: p.stars }))}">★<span>${p.stars}</span></span>`;
}

export function menuButton() {
  return `<button type="button" class="icon-btn menu-btn" aria-label="${esc(Q.menu)}" title="${esc(Q.menu)}">
    <span></span><span></span><span></span></button>`;
}

export function wireMenu(root) {
  root.querySelectorAll('.menu-btn').forEach((b) => b.addEventListener('click', openMenu));
}

// ------------------------------------------------------------------ one question

/** A map that only illustrates: its dots must not read as buttons to assistive technology. */
export function quiet(map) {
  map.el.querySelectorAll('.city').forEach((g) => {
    g.removeAttribute('role'); g.removeAttribute('tabindex'); g.removeAttribute('aria-label');
  });
  return map;
}

/** A question's route: one path of place ids, or a list of paths (e.g. two parents from two cities). */
export function paths(route) {
  if (!route?.length) return [];
  return Array.isArray(route[0]) ? route : [route];
}

export function routeMap(route, extraCls = '') {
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

// Lets the open question follow the Scholar switch in the menu at once; see askQuestion().
let followScholar = null;

/**
 * The row of diamonds, one per question, `n` answered so far. A "Did you know?" is no question, so
 * it gets a rosette of its own after `factAfter` questions, and only once it has appeared.
 */
function progressDots(n, total, { factAfter, factNow = false } = {}) {
  const dots = Array.from({ length: total }, (_, i) =>
    `<span class="dot ${i < n ? 'past' : ''} ${i === n && !factNow ? 'now' : ''}"></span>`);
  if (factAfter && n >= factAfter) dots.splice(factAfter, 0, `<span class="fact-mark ${factNow ? 'now' : ''}">${rosette()}</span>`);
  return dots.join('');
}

export function askQuestion(q, n, total, chapter, opts = {}) {
  return new Promise((resolve) => {
    // Scholar mode keeps every hint back until the answer: the lead-in line, the archive label
    // and the card's portrait (shown as the emblem until then).
    let scholar = getProgress().scholar;
    const cardPhoto = portrait(q);
    const drawing = `<div class="q-emblem">${emblem(q.emblem)}</div>`;
    const root = show(`
      <div class="hud">
        <span class="hud-chapter">${esc(chapter.title)}</span>
        <span class="progress" role="img" aria-label="${esc(t(Q.questionOf, { n: n + 1, total }))}">${progressDots(n, total, { factAfter: opts.factAfter })}</span>
        <span class="hud-right">${counters()}${menuButton()}</span>
      </div>
      ${chapter.id === HIGHLIGHTS.id ? `<p class="hl-sub">${esc(opts.sub || Q.highlightsSub)}</p>` : ''}
      <article class="q-card fmt-${q.format}">
        ${photoGrid(q) || soundBox(q) || (!scholar && cardPhoto) || drawing}
        <p class="kicker" ${scholar ? 'hidden' : ''}>${esc(opts.kicker || q.hook)}</p>
        ${classLabel(q)}
        <h1 class="prompt">${esc(q.prompt)}</h1>
        <div class="fmt"></div>
        <p class="timer" aria-live="off"></p>
      </article>
      <div class="reveal" hidden aria-live="polite"></div>`, 'question');
    wireMenu(root);
    wireSound(root, q);
    hooks.onSignal('question', { q, root });
    let stop = () => {};
    let timedOut = false;
    let answered = false;
    const handle = FORMATS[q.format](q, root.querySelector('.fmt'), ({ correct, picked }) => {
      answered = true;
      stop();
      if (!q.calm) playSfx(correct ? 'right' : 'wrong');
      root.querySelector('.timer').textContent = '';
      const p = addDiscovery(q.id, correct);
      hooks.onSignal('answer', { q, correct });
      root.querySelector('.hud-right').innerHTML = counters() + menuButton();
      wireMenu(root);
      const feedback = timedOut ? Q.timeUp : q.calm ? Q.calm[correct ? 'right' : 'wrong'] : correct ? pick(Q.right) : pick(Q.soft);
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
      next.addEventListener('click', (e) => hooks.onSignal('next', { byHand: e.isTrusted }), { once: true });
      next.addEventListener('click', () => resolve({ correct, picked, discoveries: p.discoveries.length }), { once: true });
      if (!q.calm) autoAdvance(next);
    });
    const startScholar = () => {
      if (q.audio) {
        // Listening takes longer than the timer allows, so sound questions have no limit; say so there.
        root.querySelector('.timer').innerHTML = `<span class="no-limit">${esc(Q.noTimeLimit)}</span>`;
        return;
      }
      stop = startTimer(root.querySelector('.timer'), SCHOLAR_SECONDS, () => {
        if (!root.isConnected) return; // the player left this question, for instance for Your discoveries
        timedOut = true;
        handle.lock();
      });
    };
    if (scholar) startScholar();
    // Switched in the menu while this question is open (user, 2026-12-23): the hints go or come back
    // at once, and the timer gets its full time, counted from the moment the menu closes.
    followScholar = (on, menu) => {
      if (answered || !root.isConnected || on === scholar) return;
      scholar = on;
      stop();
      root.querySelector('.timer').textContent = '';
      root.querySelector('.kicker').hidden = on;
      const label = root.querySelector('.q-class');
      if (label) label.hidden = on || Boolean(classificationFor(q).after);
      const picture = root.querySelector(on ? '.q-portrait' : '.q-emblem');
      if (cardPhoto && picture) picture.outerHTML = on ? drawing : cardPhoto;
      handle.setScholar?.(on);
      if (on) menu.addEventListener('close', () => {
        if (scholar && !answered && root.isConnected) { stop(); startScholar(); }
      }, { once: true });
    };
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

export function dialog(inner, cls = '') {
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
  hooks.onSignal('more', { q, sheet: d });
}

/** An on/off switch in the game's own style: an eight-pointed star slides along a tile. */
function toggle(name, on, label, note = '') {
  return `<label class="switch">
    <span class="switch-text">${esc(label)}${note ? `<span class="switch-note">${esc(note)}</span>` : ''}</span>
    <input type="checkbox" role="switch" name="${name}" ${on ? 'checked' : ''}>
    <span class="switch-track" aria-hidden="true"><span class="switch-on">${esc(Q.switchOn)}</span><span class="switch-off">${esc(Q.switchOff)}</span><span class="switch-star">${rosette()}</span></span>
  </label>`;
}

function openMenu() {
  const p = getProgress();
  const d = dialog(`
    <h2>${esc(Q.menu)}</h2>
    <div class="switches">${toggle('scholar', p.scholar, Q.scholar, Q.scholarNote)}${toggle('sfx', p.sfx !== false, Q.sfx)}${devAllowed() ? toggle('dev', Boolean(devMode()), Q.dev, Q.devNote) : ''}</div>
    <div class="menu-links">
      <button type="button" class="btn ghost" data-go="journal">${esc(Q.journal)}</button>
      ${p.introSeen ? `<button type="button" class="btn ghost" data-go="map">${esc(Q.chooseChapter)}</button>` : ''}
      <button type="button" class="btn ghost" data-go="restart">${esc(Q.restart)}</button>${hooks.menuExtra().map((x) => `
      <button type="button" class="btn ghost" data-go="${x.id}">${esc(x.label)}</button>`).join('')}
    </div>
    <div class="sheet-actions"><button type="button" class="btn primary close-btn">${esc(Q.close)}</button></div>`, 'menu');
  d.querySelector('input[name="scholar"]').addEventListener('change', (e) => {
    update((x) => { x.scholar = e.target.checked; });
    followScholar?.(e.target.checked, d);
  });
  d.querySelector('input[name="sfx"]').addEventListener('change', (e) => update((x) => { x.sfx = e.target.checked; }));
  d.querySelector('.close-btn').addEventListener('click', () => d.close());
  d.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    const go = b.dataset.go;
    if (go === 'restart' && !confirm(Q.restartConfirm)) return;
    d.close();
    hooks.onMenu(go);
  }));
}

/** `row` ({ title, after, total }) puts the progress row above the card. */
export function showDidYouKnow(chapterId, row) {
  return new Promise((resolve) => {
    const pool = factsFor(chapterId, getProgress().facts);
    if (!pool.length) { resolve(); return; }
    const card = pick(pool);
    update((p) => { if (!p.facts.includes(card.id)) p.facts = [...p.facts, card.id]; });
    const img = imageByKey(card.image);
    const hud = row ? `<div class="hud"><span class="hud-chapter">${esc(row.title)}</span>
        <span class="progress" aria-hidden="true">${progressDots(row.after, row.total, { factAfter: row.after, factNow: true })}</span>
        <span class="hud-right">${counters()}${menuButton()}</span></div>` : '';
    const root = show(`${hud}
      <article class="dyk-card">
        <div class="dyk-rosette">${rosette()}</div>
        <p class="dyk-label" data-autofocus>${esc(Q.dykLabel)}</p>
        ${img ? `<img class="dyk-image" src="${esc(img.src)}" alt="${esc(img.alt)}">` : ''}
        <p class="dyk-text">${esc(card.text)}</p>
        <p class="dyk-source">${img ? `${esc(img.credit)} ` : ''}${card.source.map((s) => esc(s.label)).join(' · ')}</p>
        <button type="button" class="btn primary">${esc(row ? Q.next : Q.continue)}</button>
      </article>`, 'dyk');
    wireMenu(root);
    const b = root.querySelector('.dyk-card button');
    b.focus({ preventScroll: true });
    b.addEventListener('click', resolve, { once: true });
    // A longer card gets the time to read it: about 230 words a minute, and a moment to start.
    if (!card.calm) autoAdvance(b, Math.max(AUTO_NEXT_SECONDS, Math.ceil(card.text.split(' ').length / 3.8) + 3));
  });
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

export function showIntro(step = 0) {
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
    hooks.onIntroDone(toRoundTwo);
  };
  const next = root.querySelector('.next-btn');
  const shownAt = performance.now();
  next.addEventListener('click', (e) => {
    hooks.onSignal('slide', { card, byHand: e.isTrusted, ms: performance.now() - shownAt });
    go(step + 1);
  }, { once: true });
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

// ------------------------------------------------------------------ journal

export function showJournal() {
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
  root.querySelector('.back').addEventListener('click', () => hooks.onBack());
}
