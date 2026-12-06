// Shared flow for every demo: diary pages, mini-games, Miami epilogue and the ending.
import { S, t } from './strings.js';
import { createMap } from './map.js';
import { figureById } from './data/figures.js';
import { getDifficulty, getMatch } from './state.js';
import { clear, draftStamp, esc, waitForClick } from './ui.js';
import { playRoute } from './minigames/route.js';
import { playOrdering } from './minigames/ordering.js';
import { playDocument } from './minigames/document.js';
import { playDilemma } from './minigames/dilemma.js';

const GAMES = { route: playRoute, ordering: playOrdering, document: playDocument, dilemma: playDilemma };

const LINKS = [
  ['https://sepharad.miami.edu/archive', S.linkArchive],
  ['https://sepharad.miami.edu/atlas', S.linkAtlas],
  ['https://sepharad.miami.edu/american-sephardi-home', S.linkAmerican],
];

export function matchedFigure() {
  const m = getMatch();
  const f = m && figureById(m.figureId);
  return f ? { figure: f, reason: m.reason } : null;
}

/**
 * Puts the player's matched figure into a demo's list of figure ids:
 * it replaces the stop with the same mini-game type, or else the second stop.
 */
export function withMatch(ids) {
  const m = matchedFigure();
  if (!m || ids.includes(m.figure.id)) return ids;
  const out = [...ids];
  const sameType = out.findIndex((id) => figureById(id).game.type === m.figure.game.type);
  out[sameType >= 0 ? sameType : Math.min(1, out.length - 1)] = m.figure.id;
  return out;
}

function diaryPage(figure, { n, total, frame }) {
  const m = matchedFigure();
  const why = m && m.figure.id === figure.id
    ? `<div class="why"><strong>${esc(S.whyThisPerson)}</strong> ${esc(m.reason)}</div>` : '';
  return `
    <section class="page">
      ${draftStamp()}
      ${n ? `<p class="progress">${esc(t(S.stopOf, { n, total }))}</p>` : ''}
      ${frame ? `<p class="subtitle">${esc(frame)}</p>` : ''}
      <h2>${esc(figure.name)}</h2>
      <p class="meta">${esc(figure.dates)} · ${esc(figure.classification)}</p>
      ${why}
      <span class="label">${esc(S.narrator)}</span>
      ${figure.narrator.map((p) => `<p>${esc(p)}</p>`).join('')}
      ${figure.record ? `<div class="record"><span class="label">${esc(S.documented)}</span><div>${esc(figure.record.text)}</div></div>` : ''}
      <div class="actions"><button class="btn" data-act="play">${esc(S.play)}</button></div>
    </section>`;
}

async function bonus(container, figure) {
  const b = figure.bonus;
  const box = document.createElement('div');
  box.innerHTML = `
    <h3>${esc(S.bonusTitle)}</h3>
    <p>${esc(b.q)}</p>
    <div class="choices">${b.options.map((o, i) => `<button class="choice" data-i="${i}">${esc(o)}</button>`).join('')}</div>
    <p class="feedback" aria-live="polite"></p>`;
  container.append(box);
  const i = await new Promise((resolve) => {
    box.querySelector('.choices').addEventListener('click', (e) => {
      const btn = e.target.closest('.choice');
      if (btn) resolve(Number(btn.dataset.i));
    });
  });
  const right = i === b.answer;
  box.querySelectorAll('.choice').forEach((c, j) => {
    c.disabled = true;
    if (j === b.answer) c.classList.add('right');
    else if (j === i) c.classList.add('wrong');
  });
  const fb = box.querySelector('.feedback');
  fb.className = `feedback ${right ? 'good' : 'bad'}`;
  fb.textContent = right ? S.bonusRight : t(S.bonusWrong, { answer: b.options[b.answer] });
  return right ? 50 : 0;
}

/** Plays one life: diary page, mini-game, optional bonus. Resolves with the points earned. */
export async function playStop(root, figureId, opts = {}) {
  const figure = figureById(figureId);
  const difficulty = getDifficulty();
  clear(root);
  root.innerHTML = diaryPage(figure, opts);
  await waitForClick(root.querySelector('[data-act="play"]'));

  clear(root);
  const page = document.createElement('section');
  page.className = 'page';
  page.innerHTML = `${draftStamp()}<p class="progress">${esc(figure.name)}</p><div class="game"></div><div class="after"></div>`;
  root.append(page);
  const { score } = await GAMES[figure.game.type](page.querySelector('.game'), figure, difficulty);
  const after = page.querySelector('.after');
  let points = score;
  if (difficulty === 'scholar') points += await bonus(after, figure);
  after.insertAdjacentHTML('beforeend', `<div class="actions"><button class="btn" data-act="next">${esc(S.continue)}</button></div>`);
  const next = after.querySelector('[data-act="next"]');
  next.focus();
  await waitForClick(next);
  return points;
}

export async function showEpilogue(root) {
  clear(root);
  root.innerHTML = `
    <section class="page">
      ${draftStamp()}
      <h2>${esc(S.epilogueTitle)}</h2>
      <div class="map-slot"></div>
      <p>${esc(S.epilogueText)}</p>
      <p>${esc(S.epilogueKept)}</p>
      <div class="actions"><button class="btn" data-act="next">${esc(S.continue)}</button></div>
    </section>`;
  const map = createMap({ places: ['miami'], backdrop: ['havana', 'newyork', 'kingston'], focus: ['miami', 'havana', 'newyork', 'kingston'] });
  map.setClass('miami', 'visited');
  root.querySelector('.map-slot').append(map.el);
  await waitForClick(root.querySelector('[data-act="next"]'));
}

const ROUTE_COLORS = ['#8c2f1b', '#2f5d8c', '#2f6b3a', '#7a4f9a', '#b07a1f'];

export function showEnding(root, { figureIds, points, demo, extraNote }) {
  clear(root);
  const figures = figureIds.map(figureById);
  const max = figures.length * (getDifficulty() === 'scholar' ? 150 : 100);
  const places = [...new Set(figures.flatMap((f) => f.route).concat('miami'))];
  root.innerHTML = `
    <section class="page">
      ${draftStamp()}
      <h2>${esc(S.endingTitle)}</h2>
      ${extraNote ? `<p class="subtitle">${esc(extraNote)}</p>` : ''}
      <div class="map-slot"></div>
      <p><span class="label">${esc(S.endingScore)}</span><br><span class="score">${points}</span> / ${max}</p>
      <p><span class="label">${esc(S.endingLives)}</span></p>
      <ul>${figures.map((f, i) => `<li><span style="color:${ROUTE_COLORS[i]}">●</span> ${esc(f.name)} (${esc(f.dates)})</li>`).join('')}</ul>
      <p><span class="label">${esc(S.exploreFurther)}</span></p>
      <ul>${LINKS.map(([href, label]) => `<li><a href="${href}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join('')}</ul>
      <div class="actions">
        <a class="btn" href="../../index.html">${esc(S.backToDemos)}</a>
        <a class="btn ghost" href="./index.html">${esc(S.playAgain)}</a>
      </div>
    </section>`;
  const map = createMap({ places, title: `${S.endingTitle}: ${demo}` });
  figures.forEach((f, i) => map.drawRoute(f.route, ROUTE_COLORS[i]));
  root.querySelector('.map-slot').append(map.el);
}

/** Header used by every demo page. */
export function mountChrome(title) {
  document.title = `${title} · ${S.gameTitle}`;
  const bar = document.querySelector('.topbar');
  if (bar) {
    bar.innerHTML = `<a href="../../index.html">${esc(S.backToDemos)}</a>
      <span class="title">${esc(S.gameTitle)} · ${esc(title)}</span>
      <span>${esc(S.difficulty[getDifficulty()])}</span>`;
  }
}
