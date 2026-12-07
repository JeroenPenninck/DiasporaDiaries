// Setup page: 1. character, 2. skill level, 3. story mode, 4. game mode, then Start.
import { S } from './strings.js';
import { FIGURES, GAME_MODES, figureById } from './data/figures.js';
import { DIFFICULTIES, getDifficulty, getSetup, setDifficulty, setSetup } from './state.js';
import { KIND_LABEL, mountMatchHint } from './onboarding.js';
import { mountChrome } from './runner.js';
import { esc } from './ui.js';

const STORIES = Object.keys(S.stories);
let suggestions = [];

function card({ group, value, selected, title, body, badge }) {
  return `
    <div class="card ${selected ? 'selected' : ''}">
      ${badge || ''}
      <h3>${esc(title)}</h3>
      ${body}
      <button class="btn small ${selected ? '' : 'ghost'}" data-group="${group}" data-value="${value}" aria-pressed="${selected}">
        ${esc(selected ? S.chosen : S.choose)}
      </button>
    </div>`;
}

function render() {
  const setup = getSetup();
  const skill = getDifficulty();
  mountChrome('play');

  document.getElementById('characters').innerHTML = FIGURES.map((f) => {
    const s = suggestions.find((c) => c.figureId === f.id);
    return card({
      group: 'character',
      value: f.id,
      selected: setup.character === f.id,
      title: f.name,
      badge: s ? `<span class="badge">${esc(KIND_LABEL[s.kind])}</span>` : '',
      body: `<p class="meta">${esc(f.dates)}<br>${esc(f.classification)}</p>
        ${s ? `<p class="why-small"><strong>${esc(S.whyThisPerson)}</strong> ${esc(s.reason)}</p>` : '<p></p>'}`,
    });
  }).join('');

  document.getElementById('skill').innerHTML = DIFFICULTIES.map((d) => `
    <label><input type="radio" name="difficulty" value="${d}" ${d === skill ? 'checked' : ''}>${esc(S.difficulty[d])}</label>`).join('');
  document.getElementById('skill-help').textContent = S.difficultyHelp[skill];

  document.getElementById('stories').innerHTML = STORIES.map((id) => card({
    group: 'story', value: id, selected: setup.story === id,
    title: S.stories[id].title, body: `<p>${esc(S.stories[id].pitch)}</p>`,
  })).join('');

  document.getElementById('games').innerHTML = GAME_MODES.map((id) => card({
    group: 'game', value: id, selected: setup.game === id,
    title: S.games[id].title, body: `<p>${esc(S.games[id].pitch)}</p>`,
  })).join('');

  const ready = setup.character && setup.story && setup.game;
  const summary = document.getElementById('summary');
  summary.textContent = ready
    ? [figureById(setup.character).name, S.difficulty[skill], S.stories[setup.story].title, S.games[setup.game].title].join(' · ')
    : S.chooseAll;
  const start = document.getElementById('start');
  start.classList.toggle('disabled', !ready);
  start.setAttribute('aria-disabled', String(!ready));
  start.href = ready
    ? `play.html?character=${setup.character}&story=${setup.story}&game=${setup.game}`
    : '#';
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-group]');
  if (b) {
    setSetup({ ...getSetup(), [b.dataset.group]: b.dataset.value });
    render();
    document.querySelector(`button[data-group="${b.dataset.group}"][data-value="${b.dataset.value}"]`)?.focus();
  }
  const start = e.target.closest('#start');
  if (start && start.getAttribute('aria-disabled') === 'true') e.preventDefault();
});

document.getElementById('skill').addEventListener('change', (e) => {
  setDifficulty(e.target.value);
  render();
});

document.getElementById('intro').textContent = S.setupIntro;
document.getElementById('title').textContent = S.gameTitle;
document.getElementById('subtitle').textContent = S.gameSubtitle;
document.getElementById('footer').textContent = S.draftNote;
['step1', 'step2', 'step3', 'step4'].forEach((k) => { document.getElementById(k).textContent = S[k]; });
document.getElementById('start').textContent = S.start;

mountMatchHint(document.getElementById('match'), (cards) => {
  suggestions = cards;
  render();
});
render();
