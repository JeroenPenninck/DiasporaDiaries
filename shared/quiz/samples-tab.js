// TEMPORARY: the tab "New question types" on the front page (user, 2026-12-30), where the user tries
// one sample per new type. Nothing here is saved: no stars, no discoveries, no signals to the game.
// To remove it: delete this file, samples.css and data/samples.js, their two lines in index.html, and
// the checks for `samples-open` in screens.js and shared/ui.js.
import { esc } from '../ui.js';
import { S } from '../strings.js';
import { emblem } from './emblems.js';
import { dialog, pick, verdictMark } from './screens.js';
import { devAllowed } from './dev-mode.js';
import { SAMPLES } from './data/samples.js';
import { renderWhoAmI } from './formats/whoami.js';
import { renderScript } from './formats/script.js';
import { renderScene } from './formats/scene.js';
import { renderPack } from './formats/pack.js';

const Q = S.quiz;
const FORMATS = { whoami: renderWhoAmI, script: renderScript, scene: renderScene, pack: renderPack };
const CALM = { right: 'That is right.', wrong: 'That is not right.' };

const game = document.getElementById('app');
const panel = document.createElement('section');
let open = -1; // the sample on screen
let gameScroll = 0;

function openMore(q) {
  const d = dialog(`
    <div class="story-head">${emblem(q.emblem)}<p class="kicker">${esc(q.hook)}</p></div>
    <p class="reveal-text">${esc(q.reveal)}</p>
    ${q.more.split('\n').map((line) => `<p class="more-text">${esc(line)}</p>`).join('')}
    ${q.quote ? `<blockquote class="doc-quote">${esc(q.quote.text)}<cite>${esc(q.quote.cite)}</cite></blockquote>` : ''}
    <p class="label">${esc(Q.sourcesLabel)}</p>
    <ul class="sources">${q.source.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>
    <div class="sheet-actions"><button type="button" class="btn primary close-btn">Close</button></div>`, 'more');
  d.querySelector('.close-btn').addEventListener('click', () => d.close());
  d.querySelector('.close-btn').focus({ preventScroll: true });
  d.scrollTop = 0;
}

function showSample(n) {
  open = n;
  const q = SAMPLES[n];
  panel.innerHTML = `
    <p class="samples-intro">Try each new type. Nothing here counts for your game.</p>
    <nav class="samples-nav" aria-label="New question types">${SAMPLES.map((s, i) =>
      `<button type="button" class="sample-pick" data-n="${i}" ${i === n ? 'aria-current="true"' : ''}>${esc(s.type)}</button>`).join('')}</nav>
    <div class="screen question">
      <article class="q-card fmt-${q.format}">
        <div class="q-emblem">${emblem(q.emblem)}</div>
        <p class="kicker">${esc(q.hook)}</p>
        <h1 class="prompt" tabindex="-1">${esc(q.prompt)}</h1>
        <div class="fmt"></div>
      </article>
      <div class="reveal" hidden aria-live="polite"></div>
    </div>`;
  panel.querySelectorAll('.sample-pick').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.n))));
  FORMATS[q.format](q, panel.querySelector('.fmt'), ({ correct }) => {
    const reveal = panel.querySelector('.reveal');
    const feedback = q.calm ? CALM[correct ? 'right' : 'wrong'] : pick(correct ? Q.right : Q.soft);
    reveal.innerHTML = `
      <p class="feedback ${correct ? 'good' : 'soft'}">${verdictMark(correct)}<span>${esc(feedback)}</span></p>
      <p class="reveal-text">${esc(q.reveal)}</p>
      <div class="reveal-actions">
        <button type="button" class="btn ghost more-btn">${esc(Q.more)}</button>
        <button type="button" class="btn ghost again-btn">Try again</button>
        ${n + 1 < SAMPLES.length ? '<button type="button" class="btn primary next-btn">Next sample</button>' : ''}
      </div>`;
    reveal.hidden = false;
    panel.querySelector('.q-emblem').innerHTML = verdictMark(correct, 'big');
    panel.querySelector('.q-card').classList.add('answered');
    panel.querySelector('.screen').classList.add('answered');
    reveal.querySelector('.more-btn').addEventListener('click', () => openMore(q));
    reveal.querySelector('.again-btn').addEventListener('click', () => go(n));
    reveal.querySelector('.next-btn')?.addEventListener('click', () => go(n + 1));
    (reveal.querySelector('.next-btn') || reveal.querySelector('.again-btn')).focus({ preventScroll: true });
    reveal.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });
}

function go(n) {
  showSample(n);
  window.scrollTo(0, 0);
  panel.querySelector('.prompt').focus({ preventScroll: true });
}

function switchTo(samples) {
  if (samples === document.body.classList.contains('samples-open')) return;
  if (samples) {
    gameScroll = window.scrollY;
    document.querySelectorAll('audio').forEach((a) => a.pause());
  }
  document.body.classList.toggle('samples-open', samples); // pauses the game's timers too
  game.hidden = samples;
  panel.hidden = !samples;
  bar.querySelectorAll('button').forEach((b) => {
    const on = (b.dataset.tab === 'samples') === samples;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  if (samples && open < 0) showSample(0);
  window.scrollTo(0, samples ? 0 : gameScroll);
}

const bar = document.createElement('div');
if (devAllowed()) { // an embedded game is only the game
  bar.className = 'samples-tabs';
  bar.setAttribute('role', 'tablist');
  bar.setAttribute('aria-label', 'Parts of this page');
  bar.innerHTML = `
    <button type="button" role="tab" id="tab-game" data-tab="game" aria-controls="app" aria-selected="true">Game</button>
    <button type="button" role="tab" id="tab-samples" data-tab="samples" aria-controls="samples" aria-selected="false" tabindex="-1">New question types</button>`;
  panel.id = 'samples';
  panel.className = 'stage samples';
  panel.hidden = true;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-samples');
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) switchTo(b.dataset.tab === 'samples'); });
  bar.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const other = bar.querySelector('[aria-selected="false"]');
    switchTo(other.dataset.tab === 'samples');
    other.focus();
  });
  document.body.prepend(bar);
  game.after(panel);
  document.body.classList.add('has-samples');
}
