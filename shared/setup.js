// Setup page: 1. character, 2. skill level, 3. one to four game modes, then Start.
import { S } from './strings.js';
import { FIGURES, GAME_MODES, figureById } from './data/figures.js';
import { DIFFICULTIES, getDifficulty, getSetup, setDifficulty, setSetup } from './state.js';
import { KIND_LABEL, mountMatchHint } from './onboarding.js';
import { mountChrome } from './runner.js';
import { esc } from './ui.js';

let suggestions = [];

// The ticked game modes, in the fixed playing order. Older saved setups held one `game`.
function chosenGames(setup) {
  const list = setup.games || (setup.game ? [setup.game] : []);
  return GAME_MODES.filter((m) => list.includes(m));
}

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

  const games = chosenGames(setup);
  document.getElementById('games').innerHTML = GAME_MODES.map((id) => `
    <label class="card check-card ${games.includes(id) ? 'selected' : ''}">
      <span class="check-row">
        <input type="checkbox" name="games" value="${id}" ${games.includes(id) ? 'checked' : ''}>
        <span class="check-title">${esc(S.games[id].title)}</span>
      </span>
      <p>${esc(S.games[id].pitch)}</p>
    </label>`).join('');

  const ready = setup.character && games.length > 0;
  const summary = document.getElementById('summary');
  summary.textContent = ready
    ? [figureById(setup.character).name, S.difficulty[skill], games.map((g) => S.games[g].title).join(', ')].join(' · ')
    : setup.character ? S.needGame : S.chooseAll;
  const start = document.getElementById('start');
  start.classList.toggle('disabled', !ready);
  start.setAttribute('aria-disabled', String(!ready));
  start.href = ready
    ? `play.html?character=${setup.character}&games=${games.join(',')}`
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

document.getElementById('games').addEventListener('change', (e) => {
  if (e.target.name !== 'games') return;
  const setup = getSetup();
  const games = new Set(chosenGames(setup));
  if (e.target.checked) games.add(e.target.value);
  else games.delete(e.target.value);
  const { game, ...rest } = setup;
  setSetup({ ...rest, games: GAME_MODES.filter((m) => games.has(m)) });
  render();
  document.querySelector(`input[name="games"][value="${e.target.value}"]`)?.focus();
});

document.getElementById('skill').addEventListener('change', (e) => {
  setDifficulty(e.target.value);
  render();
});

document.getElementById('intro').textContent = S.setupIntro;
document.getElementById('title').textContent = S.gameTitle;
document.getElementById('subtitle').textContent = S.gameSubtitle;
document.getElementById('footer').textContent = S.draftNote;
['step1', 'step2', 'step3'].forEach((k) => { document.getElementById(k).textContent = S[k]; });
document.getElementById('start').textContent = S.start;

mountMatchHint(document.getElementById('match'), (cards) => {
  suggestions = cards;
  render();
});
render();
