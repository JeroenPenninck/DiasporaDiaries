// Frame 3: the anthology. A gallery of lives; the player opens any two.
import { S, t } from '../../shared/strings.js';
import { FIGURES } from '../../shared/data/figures.js';
import { showSlides } from '../../shared/slides.js';
import { matchedFigure, mountChrome, playStop, showEnding, showEpilogue } from '../../shared/runner.js';
import { clear, draftStamp, esc } from '../../shared/ui.js';

const demo = S.demos.anthology;
const root = document.getElementById('app');
mountChrome(demo.title);

const GAME_NAMES = {
  route: 'Route plotting',
  ordering: 'Life-story ordering',
  document: 'Document puzzle',
  dilemma: 'Choices and dilemmas',
};

const slides = [
  {
    kicker: demo.title,
    title: 'A shelf of diaries',
    text: [
      'Each volume on this shelf holds one life: where it began, where it travelled, where it ended.',
      'Choose any two. Each life comes with its own kind of challenge.',
    ],
  },
];

function chooseTwo() {
  return new Promise((resolve) => {
    clear(root);
    const match = matchedFigure();
    const chosen = new Set(match ? [match.figure.id] : []);
    const page = document.createElement('section');
    page.className = 'page';
    const render = () => {
      page.innerHTML = `
        ${draftStamp()}
        <h2>${esc(S.galleryTitle)}</h2>
        <p>${esc(t(S.galleryIntro, { n: chosen.size }))}</p>
        <div class="grid three">
          ${FIGURES.map((f) => `
            <div class="card ${chosen.has(f.id) ? 'selected' : ''}">
              ${match?.figure.id === f.id ? `<span class="badge">${esc(S.yourMatch)}</span>` : ''}
              ${f.placeholder ? '<span class="badge">Placeholder</span>' : ''}
              <h3>${esc(f.name)}</h3>
              <p class="meta">${esc(f.dates)}<br>${esc(f.classification)}<br><em>${esc(GAME_NAMES[f.game.type])}</em></p>
              <button class="btn small ${chosen.has(f.id) ? '' : 'ghost'}" data-id="${f.id}" aria-pressed="${chosen.has(f.id)}">
                ${chosen.has(f.id) ? 'Chosen' : 'Choose'}
              </button>
            </div>`).join('')}
        </div>
        <div class="actions"><button class="btn" data-act="go" ${chosen.size === 2 ? '' : 'disabled'}>${esc(S.startReading)}</button></div>`;
    };
    page.addEventListener('click', (e) => {
      const id = e.target.closest('[data-id]')?.dataset.id;
      if (id) {
        if (chosen.has(id)) chosen.delete(id);
        else if (chosen.size < 2) chosen.add(id);
        render();
        page.querySelector(`[data-id="${id}"]`)?.focus();
      }
      if (e.target.dataset.act === 'go' && chosen.size === 2) resolve([...chosen]);
    });
    render();
    root.append(page);
  });
}

async function run() {
  await showSlides(root, slides);
  const ids = await chooseTwo();
  let points = 0;
  for (const [i, id] of ids.entries()) {
    points += await playStop(root, id, { n: i + 1, total: ids.length });
  }
  await showEpilogue(root);
  showEnding(root, {
    figureIds: ids,
    points,
    demo: demo.title,
    extraNote: 'Two volumes read. The shelf will keep growing as new lives are added.',
  });
}

run();
