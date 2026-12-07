// Shared flow for a playthrough: diary page (with story frame), mini-game, bonus, epilogue, ending.
import { S, t } from './strings.js';
import { createMap } from './map.js';
import { figureById } from './data/figures.js';
import { getDifficulty } from './state.js';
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

function frameBlock(figure, story) {
  if (!story) return '';
  const f = figure.frames[story];
  const label = S.stories[story].label;
  const object = story === 'heirloom' ? ` <strong>${esc(f.object)}</strong>` : '';
  return `<div class="why"><span class="label">${esc(label)}</span>${object}<div>${esc(f.line)}</div></div>`;
}

function diaryPage(figure, { story, mode }) {
  return `
    <section class="page">
      ${draftStamp()}
      <p class="progress">${esc(S.games[mode].title)}${story ? ` · ${esc(S.stories[story].title)}` : ''}</p>
      <h2>${esc(figure.name)}</h2>
      <p class="meta">${esc(figure.dates)} · ${esc(figure.classification)}</p>
      ${frameBlock(figure, story)}
      <span class="label">${esc(S.narrator)}</span>
      ${figure.narrator.map((p) => `<p>${esc(p)}</p>`).join('')}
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

/**
 * Plays one life in one game mode: diary page, mini-game, and on Scholar a bonus question.
 * opts: { mode, story } (story is optional). Resolves with the points earned.
 */
export async function playStop(root, figureId, { mode, story } = {}) {
  const figure = figureById(figureId);
  const difficulty = getDifficulty();
  clear(root);
  root.innerHTML = diaryPage(figure, { story, mode });
  await waitForClick(root.querySelector('[data-act="play"]'));

  clear(root);
  const page = document.createElement('section');
  page.className = 'page';
  page.innerHTML = `${draftStamp()}<p class="progress">${esc(figure.name)}</p><div class="game"></div><div class="after"></div>`;
  root.append(page);
  const { score } = await GAMES[mode](page.querySelector('.game'), figure, difficulty, figure.games[mode]);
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

/** Ending for one life: its journey map, the score and links onward. */
export function showEnding(root, { figureId, points, againHref }) {
  clear(root);
  const f = figureById(figureId);
  const max = getDifficulty() === 'scholar' ? 150 : 100;
  const places = [...new Set([...f.route, 'miami'])];
  root.innerHTML = `
    <section class="page">
      ${draftStamp()}
      <h2>${esc(S.endingTitle)}</h2>
      <p class="subtitle">${esc(f.name)} (${esc(f.dates)})</p>
      <div class="map-slot"></div>
      <p><span class="label">${esc(S.endingScore)}</span><br><span class="score">${points}</span> / ${max}</p>
      <p><span class="label">${esc(S.exploreFurther)}</span></p>
      <ul>${LINKS.map(([href, label]) => `<li><a href="${href}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join('')}</ul>
      <div class="actions">
        <a class="btn" href="index.html">${esc(S.playAnother)}</a>
        <a class="btn ghost" href="${esc(againHref)}">${esc(S.playAgain)}</a>
        <a class="btn ghost" href="atlas.html">${esc(S.openAtlas)}</a>
      </div>
    </section>`;
  const map = createMap({ places: f.route.filter((p, i) => f.route.indexOf(p) === i), backdrop: ['miami'], focus: places, title: S.endingTitle });
  map.drawRoute(f.route);
  root.querySelector('.map-slot').append(map.el);
}

/** Top bar with the two tabs, shared by every page. */
export function mountChrome(active) {
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  bar.innerHTML = `
    <span class="title">${esc(S.gameTitle)}</span>
    <nav class="tabs">
      <a href="index.html" ${active === 'play' ? 'aria-current="page"' : ''}>${esc(S.tabPlay)}</a>
      <a href="atlas.html" ${active === 'atlas' ? 'aria-current="page"' : ''}>${esc(S.tabAtlas)}</a>
    </nav>
    <span>${esc(S.difficulty[getDifficulty()])}</span>`;
}
