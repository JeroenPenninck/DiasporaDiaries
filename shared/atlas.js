// Atlas Explorer: every place linked to a character. Open a place, then play each of its
// characters' four game modes in any order. A place turns green when all its games are done.
import { S, t } from './strings.js';
import { FIGURES, GAME_MODES } from './data/figures.js';
import { PLACES } from './data/places.js';
import { createMap } from './map.js';
import { getAtlas, getDifficulty, markAtlas, resetAtlas } from './state.js';
import { mountChrome, playStop } from './runner.js';
import { clear, draftStamp, esc } from './ui.js';

const root = document.getElementById('app');
mountChrome('atlas');
document.title = `${S.atlasTitle} · ${S.gameTitle}`;

// place id → [{ figure, link }]
const BY_PLACE = {};
FIGURES.forEach((figure) => {
  figure.links.forEach((link) => {
    const list = (BY_PLACE[link.place] ||= []);
    if (!list.some((x) => x.figure.id === figure.id)) list.push({ figure, link });
  });
});
const REGIONS = {
  northwest: { label: S.regionNorthwest, test: (p) => p.lon > -30 && p.lat >= 46, pad: 30 },
  europe: { label: S.regionMediterranean, test: (p) => p.lon > -30 && p.lat < 46, pad: 45 },
  northeast: { label: S.regionNortheast, test: (p) => p.lon <= -30 && p.lat >= 37, pad: 8 },
  south: { label: S.regionSouth, test: (p) => p.lon <= -30 && p.lat < 37, pad: 50 },
};
let region = 'europe';

function placeDone(placeId) {
  const done = getAtlas();
  return BY_PLACE[placeId].every(({ figure }) => GAME_MODES.every((m) => done[`${figure.id}:${m}`]));
}

function showMap() {
  clear(root);
  const ids = Object.keys(BY_PLACE).filter((id) => REGIONS[region].test(PLACES[id]));
  const done = getAtlas();
  const total = FIGURES.length * GAME_MODES.length;
  const played = Object.keys(done).length;
  const page = document.createElement('section');
  page.className = 'page';
  page.innerHTML = `
    ${draftStamp()}
    <h2>${esc(S.atlasTitle)}</h2>
    <p>${esc(S.atlasIntro)}</p>
    <p class="note">${esc(t(S.atlasSkill, { skill: S.difficulty[getDifficulty()] }))} ${esc(t(S.atlasProgress, { done: played, total }))}</p>
    <div class="region-tabs" role="tablist">
      ${Object.entries(REGIONS).map(([id, r]) => `<button class="btn small ${id === region ? '' : 'ghost'}" role="tab" aria-selected="${id === region}" data-region="${id}">${esc(r.label)}</button>`).join('')}
    </div>
    <div class="map-slot"></div>
    <div class="actions"><button class="btn ghost small" data-act="reset">${esc(S.resetAtlas)}</button></div>`;
  root.append(page);
  const map = createMap({ places: ids, title: S.atlasTitle, pad: REGIONS[region].pad });
  ids.forEach((id) => map.setClass(id, placeDone(id) ? 'visited' : 'sealed'));
  map.clickable(ids);
  map.onPick(showPlace);
  page.querySelector('.map-slot').append(map.el);
  page.addEventListener('click', (e) => {
    if (e.target.dataset.region) { region = e.target.dataset.region; showMap(); }
    if (e.target.dataset.act === 'reset') { resetAtlas(); showMap(); }
  });
}

function showPlace(placeId) {
  clear(root);
  const place = PLACES[placeId];
  const done = getAtlas();
  const page = document.createElement('section');
  page.className = 'page';
  page.innerHTML = `
    ${draftStamp()}
    <p><button class="btn ghost small" data-act="map">${esc(S.backToMap)}</button></p>
    <h2>${esc(place.name)}</h2>
    <p>${esc(placeDone(placeId) ? S.placeDone : t(S.atlasPlaceIntro, { place: place.name }))}</p>
    <div class="grid two">
      ${BY_PLACE[placeId].map(({ figure, link }) => `
        <div class="card">
          <h3>${esc(figure.name)}</h3>
          <p class="meta">${esc(figure.dates)} · ${esc(S.verbs[link.type] || S.verbs.linked)} ${esc(place.name)}</p>
          <div class="mode-list">
            ${GAME_MODES.map((m) => {
              const ok = done[`${figure.id}:${m}`];
              return `<button class="btn small ${ok ? 'ghost' : ''}" data-figure="${figure.id}" data-mode="${m}">${ok ? '✓ ' : ''}${esc(S.games[m].title)}</button>`;
            }).join('')}
          </div>
        </div>`).join('')}
    </div>`;
  root.append(page);
  page.addEventListener('click', async (e) => {
    if (e.target.dataset.act === 'map') { showMap(); return; }
    const b = e.target.closest('button[data-mode]');
    if (!b) return;
    await playStop(root, b.dataset.figure, { mode: b.dataset.mode });
    markAtlas(b.dataset.figure, b.dataset.mode);
    showPlace(placeId);
  });
}

showMap();
