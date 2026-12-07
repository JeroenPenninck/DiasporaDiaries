// Whose Journey? A migration path unfolds on the map with its dates; the player guesses whose it is.
import { S, t } from './strings.js';
import { FIGURES, figureById } from './data/figures.js';
import { PLACES } from './data/places.js';
import { createMap } from './map.js';
import { travelEstimate } from './travel.js';
import { getDifficulty } from './state.js';
import { mountChrome } from './runner.js';
import { clear, draftStamp, esc, shuffle } from './ui.js';

const ROUNDS = 5;
// Animation pace: each leg takes 2–4 s depending on how much of the map it crosses,
// with a short stop at every place. The traveller always moves smoothly: the moving
// path is the game itself, so it is shown even when the device asks for reduced motion.
const LEG_MIN_MS = 2000;
const LEG_MAX_MS = 4000;
const STOP_PAUSE_MS = 1200;
const CHOICES = { easy: 3, medium: 4, scholar: 4 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const yearOf = (label) => Number(String(label).replace(/\D/g, '')) || 0;

const root = document.getElementById('app');
mountChrome('guess');
document.title = `${S.guessTitle} · ${S.gameTitle}`;
const difficulty = getDifficulty();

function intro() {
  clear(root);
  root.innerHTML = `
    <section class="page">
      ${draftStamp()}
      <h2>${esc(S.guessTitle)}</h2>
      <p>${esc(S.guessIntro)}</p>
      <p class="note">${esc(S.guessTravelNote)}</p>
      ${difficulty === 'scholar' ? `<p class="note">${esc(S.guessIntroScholar)}</p>` : ''}
      <div class="actions"><button class="btn" data-act="start">${esc(S.guessStart)}</button></div>
    </section>`;
  root.querySelector('[data-act="start"]').addEventListener('click', () => play());
}

/**
 * Animates one journey on the map. Returns a controller:
 * { done: Promise, reached(): number of stops shown, finish(): show everything at once }.
 */
function animateJourney(map, figure, stamp, log) {
  const { route, routeYears } = figure;
  const distinct = [...new Set(route)];
  const yearEl = stamp.querySelector('.yr');
  const subEl = stamp.querySelector('.sub');
  let reached = 0;
  let fast = false;
  let cancelled = false;
  const traveller = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  traveller.setAttribute('class', 'traveller');
  traveller.setAttribute('r', map.radius * 0.9);
  const approx = (label) => (String(label).startsWith('c.') ? 'c. ' : '');
  const showYear = (label) => { yearEl.textContent = label; };

  const legs = route.map((p, i) => (i === 0 ? null
    : travelEstimate(route[i - 1], p, yearOf(routeYears[i]), figure.routeTravel[i])));

  const arrive = (i) => {
    const place = route[i];
    map.setClass(place, 'pending', false);
    map.setClass(place, 'visited');
    map.setClass(place, 'arrived', false);
    void map.el.getBoundingClientRect();
    map.setClass(place, 'arrived');
    showYear(routeYears[i]);
    subEl.textContent = '';
    stamp.classList.remove('tick');
    void stamp.offsetWidth;
    stamp.classList.add('tick');
    const name = difficulty === 'scholar' ? '' : ` · ${PLACES[place].name}`;
    const trip = legs[i] ? ` <span class="meta">(${esc(tripText(legs[i]))})</span>` : '';
    log.insertAdjacentHTML('beforeend', `<li><strong>${esc(routeYears[i])}</strong>${esc(name)}${trip}</li>`);
    reached = i + 1;
  };

  // A pause that ends early when the player answers or the journey is replayed.
  const pause = async (ms) => {
    const t0 = performance.now();
    while (!fast && !cancelled && performance.now() - t0 < ms) await wait(100);
  };

  // While the person lives in a place, the years pass: the stamp counts up to the next move.
  const stay = (i) => new Promise((resolve) => {
    const y0 = yearOf(routeYears[i]);
    const y1 = yearOf(routeYears[i + 1]);
    const years = Math.max(0, y1 - y0);
    const duration = STOP_PAUSE_MS + Math.min(1200, years * 25);
    subEl.textContent = years > 0
      ? (difficulty === 'scholar' ? S.guessStaying : t(S.guessStayingIn, { place: PLACES[route[i]].name }))
      : '';
    const t0 = performance.now();
    const step = (now) => {
      if (cancelled || fast) { resolve(); return; }
      const k = Math.min(1, (now - t0) / duration);
      if (years > 0) {
        const eased = (1 - Math.cos(Math.PI * k)) / 2;
        // Counting between an approximate date and another stays approximate.
        showYear(`${approx(routeYears[i]) || approx(routeYears[i + 1])}${Math.round(y0 + years * eased)}`);
      }
      if (k < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });

  // While the traveller moves, only the days of the journey itself pass.
  const drawLeg = (i) => new Promise((resolve) => {
    const leg = map.leg(route[i - 1], route[i]);
    map.routesLayer.append(leg);
    const length = leg.getTotalLength();
    if (fast) { resolve(); return; }
    // Longer legs (relative to the map's frame) take longer, up to LEG_MAX_MS.
    const share = Math.min(1, length / (map.radius * 70));
    const duration = LEG_MIN_MS + (LEG_MAX_MS - LEG_MIN_MS) * share;
    leg.style.strokeDasharray = `${length}`;
    leg.style.strokeDashoffset = `${length}`;
    map.routesLayer.append(traveller);
    const { days, mode } = legs[i];
    showYear(routeYears[i]);
    const t0 = performance.now();
    const step = (now) => {
      if (cancelled) { resolve(); return; }
      const k = fast ? 1 : Math.min(1, (now - t0) / duration);
      const eased = (1 - Math.cos(Math.PI * k)) / 2;
      leg.style.strokeDashoffset = `${length * (1 - eased)}`;
      const pt = leg.getPointAtLength(length * eased);
      traveller.setAttribute('cx', pt.x);
      traveller.setAttribute('cy', pt.y);
      subEl.textContent = t(S.guessDay, { n: Math.max(1, Math.round(days * eased)), mode: S.travelModes[mode] });
      if (k < 1) requestAnimationFrame(step);
      else {
        leg.style.strokeDasharray = '';
        leg.style.strokeDashoffset = '';
        resolve();
      }
    };
    requestAnimationFrame(step);
  });

  const run = async () => {
    distinct.forEach((p) => map.setClass(p, 'pending'));
    arrive(0);
    for (let i = 1; i < route.length; i++) {
      if (cancelled) return;
      await stay(i - 1);
      await pause(300);
      await drawLeg(i);
      if (cancelled) return;
      arrive(i);
    }
    traveller.remove();
  };

  return {
    done: run(),
    reached: () => reached,
    finish() { fast = true; },
    cancel() { cancelled = true; traveller.remove(); },
  };
}

function tripText({ days, mode }) {
  const span = days < 14 ? t(days === 1 ? S.guessOneDay : S.guessDays, { n: days })
    : t(S.guessWeeks, { n: Math.round(days / 7) });
  return `${span} ${S.travelModes[mode]}`;
}

function roundPage(figure, n, options) {
  clear(root);
  const page = document.createElement('section');
  page.className = 'page';
  page.innerHTML = `
    ${draftStamp()}
    <p class="progress">${esc(t(S.guessRound, { n, total: ROUNDS }))}</p>
    <h2>${esc(S.guessQuestion)}</h2>
    <div class="journey">
      <div class="map-slot"></div>
      <div class="year-stamp" aria-live="polite"><span class="yr"></span><span class="sub"></span></div>
    </div>
    <div class="journey-log"><span class="label">${esc(S.guessLog)}</span><ol></ol></div>
    <div class="choices guess-choices">
      ${options.map((f) => `<button class="choice" data-id="${f.id}">${esc(f.name)}</button>`).join('')}
    </div>
    <p class="feedback" aria-live="polite"></p>
    <div class="actions">
      <button class="btn ghost small" data-act="replay">${esc(S.guessReplay)}</button>
      <button class="btn" data-act="next" hidden></button>
    </div>`;
  root.append(page);
  return page;
}

function playRound(figure, n) {
  return new Promise((resolve) => {
    const others = shuffle(FIGURES.filter((f) => f.id !== figure.id)).slice(0, CHOICES[difficulty] - 1);
    const options = shuffle([figure, ...others]);
    const page = roundPage(figure, n, options);
    const distinct = [...new Set(figure.route)];
    let map;
    let anim;

    const start = () => {
      anim?.cancel();
      map = createMap({ places: distinct, labels: difficulty !== 'scholar', title: S.guessTitle });
      const slot = page.querySelector('.map-slot');
      slot.innerHTML = '';
      slot.append(map.el);
      page.querySelector('.journey-log ol').innerHTML = '';
      anim = animateJourney(map, figure, page.querySelector('.year-stamp'), page.querySelector('.journey-log ol'));
    };
    start();

    let answered = false;
    let points = 0;
    page.addEventListener('click', (e) => {
      if (e.target.closest('[data-act="replay"]')) { start(); return; }
      if (e.target.closest('[data-act="next"]')) { anim.cancel(); resolve({ figure, points, right: points > 0 }); return; }
      const b = e.target.closest('.choice');
      if (!b || answered) return;
      answered = true;
      const right = b.dataset.id === figure.id;
      // Scholar: up to 50 extra points for answering before the whole path is shown.
      const unseen = Math.max(0, figure.route.length - anim.reached()) / Math.max(1, figure.route.length - 1);
      const early = right && difficulty === 'scholar' ? Math.round(50 * unseen) : 0;
      points = right ? 100 + early : 0;
      page.querySelectorAll('.choice').forEach((c) => {
        c.disabled = true;
        if (c.dataset.id === figure.id) c.classList.add('right');
        else if (c === b) c.classList.add('wrong');
      });
      anim.finish();
      const fb = page.querySelector('.feedback');
      fb.className = `feedback ${right ? 'good' : 'bad'}`;
      fb.textContent = `${t(right ? S.guessRight : S.guessWrong, { name: figure.name })} ${early ? t(S.guessEarly, { n: early }) : ''} ${t(S.points, { n: points })}`;
      const next = page.querySelector('[data-act="next"]');
      next.textContent = n === ROUNDS ? S.guessFinish : S.guessNext;
      next.hidden = false;
      next.focus();
    });
  });
}

function result(rounds) {
  clear(root);
  const total = rounds.reduce((a, r) => a + r.points, 0);
  const max = ROUNDS * (difficulty === 'scholar' ? 150 : 100);
  root.innerHTML = `
    <section class="page">
      ${draftStamp()}
      <h2>${esc(S.guessResultTitle)}</h2>
      <p><span class="score">${total}</span> / ${max}</p>
      <ul class="guess-results">
        ${rounds.map((r) => `<li>${r.right ? '✓' : '✗'} ${esc(r.figure.name)} <span class="meta">(${esc(r.figure.dates)})</span></li>`).join('')}
      </ul>
      <div class="actions">
        <button class="btn" data-act="again">${esc(S.guessPlayAgain)}</button>
        <a class="btn ghost" href="index.html">${esc(S.tabPlay)}</a>
        <a class="btn ghost" href="atlas.html">${esc(S.openAtlas)}</a>
      </div>
    </section>`;
  root.querySelector('[data-act="again"]').addEventListener('click', () => play());
}

async function play() {
  const lives = shuffle(FIGURES).slice(0, ROUNDS);
  const rounds = [];
  for (const [i, f] of lives.entries()) rounds.push(await playRound(figureById(f.id), i + 1));
  result(rounds);
}

intro();
