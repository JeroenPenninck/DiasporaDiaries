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

// place id → [{ figure, links }]: every way each person is linked to that place.
const BY_PLACE = {};
FIGURES.forEach((figure) => {
  figure.links.forEach((link) => {
    const list = (BY_PLACE[link.place] ||= []);
    let entry = list.find((x) => x.figure.id === figure.id);
    if (!entry) { entry = { figure, links: [] }; list.push(entry); }
    entry.links.push(link);
  });
});

const ORDER = ['born', 'lived', 'stayed', 'passed', 'linked', 'descendants', 'died'];

// The documented year for a link, or '' if there is none: birth and death from the life
// dates, other links from the year the person reached the place on their route.
function linkYear(figure, link) {
  if (link.year !== undefined) return link.year;
  const [birth, death] = figure.dates.split('–').map((d) => d.trim());
  if (link.type === 'born') return birth;
  if (link.type === 'died') return death;
  if (link.type === 'lived' || link.type === 'stayed' || link.type === 'passed') {
    // In their birthplace a later route year would be a return, not the start: leave it out.
    if (figure.route[0] === link.place) return '';
    const i = figure.route.indexOf(link.place, 1);
    return i > 0 ? figure.routeYears[i] : '';
  }
  return '';
}

// e.g. "Born here, 1849" · "Lived here from 1752: became a leading merchant"
function relationLines(figure, links) {
  return [...links].sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type)).map((link) => {
    const year = linkYear(figure, link);
    const head = year ? t(S.relYear[link.type] || S.rel[link.type], { year }) : S.rel[link.type];
    const note = link.note ? `: ${link.note}` : '';
    const check = link.verified === false ? ` ${S.unverified}` : '';
    return `${head}${note}${check}`;
  });
}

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
      ${BY_PLACE[placeId].map(({ figure, links }) => {
        const played = GAME_MODES.filter((m) => done[`${figure.id}:${m}`]).length;
        return `
        <button class="card person-card" data-figure="${figure.id}">
          <h3>${esc(figure.name)}</h3>
          <p class="meta">${esc(figure.dates)}</p>
          <ul class="relations">${relationLines(figure, links).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
          <span class="person-progress">${esc(t(S.atlasPersonProgress, { n: played, total: GAME_MODES.length }))} →</span>
        </button>`;
      }).join('')}
    </div>`;
  root.append(page);
  page.addEventListener('click', (e) => {
    if (e.target.closest('[data-act="map"]')) { showMap(); return; }
    const card = e.target.closest('.person-card');
    if (card) showPerson(placeId, card.dataset.figure);
  });
}

function showPerson(placeId, figureId) {
  clear(root);
  const place = PLACES[placeId];
  const { figure, links } = BY_PLACE[placeId].find((x) => x.figure.id === figureId);
  const done = getAtlas();
  const page = document.createElement('section');
  page.className = 'page';
  page.innerHTML = `
    ${draftStamp()}
    <p><button class="btn ghost small" data-act="place">${esc(t(S.backToPlace, { place: place.name }))}</button></p>
    <h2>${esc(figure.name)}</h2>
    <p class="meta">${esc(figure.dates)} · ${esc(figure.classification)}</p>
    <div class="why"><span class="label">${esc(t(S.atlasInPlace, { place: place.name }))}</span>
      <ul class="relations">${relationLines(figure, links).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    </div>
    <h3>${esc(S.atlasChooseGame)}</h3>
    <div class="grid two">
      ${GAME_MODES.map((m) => {
        const ok = done[`${figure.id}:${m}`];
        return `
        <button class="card mode-card ${ok ? 'selected' : ''}" data-mode="${m}">
          <h3>${ok ? '✓ ' : ''}${esc(S.games[m].title)}</h3>
          <p>${esc(S.games[m].pitch)}</p>
        </button>`;
      }).join('')}
    </div>`;
  root.append(page);
  page.addEventListener('click', async (e) => {
    if (e.target.closest('[data-act="place"]')) { showPlace(placeId); return; }
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    await playStop(root, figureId, { mode: b.dataset.mode });
    markAtlas(figureId, b.dataset.mode);
    showPerson(placeId, figureId);
  });
}

showMap();
