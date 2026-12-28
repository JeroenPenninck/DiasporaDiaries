// The four souvenirs of the road prototype. Each takes the same journey and returns an element:
//   stops    [{ chapter, met: [questions], right: [ids], total }], the opening first
//   blank    the chapters not finished yet: the diary's empty pages
//   fresh    ids of the chapters that are new since the last souvenir
//   answers  question id -> right?
//   tiles    every place of the mosaic, see mosaicTiles()
// The diary and the mosaic also show what is still missing: the reason to play on (user, 2026-12-28).
import { esc } from '../ui.js';
import { t } from '../strings.js';
import { createMap } from '../map.js';
import { PLACES } from '../data/places.js';
import { FIGURES } from '../data/figures.js';
import { rosette } from './emblems.js';
import { imageFor } from './data/images.js';
import { HIGHLIGHTS } from './data/chapters.js';
import { archImage, paths, quiet } from './screens.js';
import { mosaicRings } from './road-rings.js';
import { matchFigures } from './road-logic.js';
import { T } from './road-data.js';

const list = (items) => new Intl.ListFormat('en').format(items);
const el = (markup) => { const d = document.createElement('div'); d.innerHTML = markup.trim(); return d.firstElementChild; };

// One colour per stop, for stamps and tiles: tile glazes and inks that hold up on parchment.
const COLOURS = {
  highlights: '#1f5f5b', sepharad: '#9e4526', expulsion: '#74293b', dutch: '#2b3670', italy: '#4e6b2f', ottoman: '#1d6a86',
  trip: '#5b4a2e', newworld: '#8a5a14', east: '#6a3f7a', shoah: '#3d4152', after1948: '#2f6b4a', today: '#a03a55',
};
export const colourOf = (id) => COLOURS[id] || COLOURS.dutch;

const real = (stops) => stops.flatMap((s) => s.met).filter((q) => !q.placeholder);
const placesOf = (q) => [...paths(q.route).flat(), ...(q.format === 'map' ? [q.answer] : [])];

/** The stamp of a chapter: its name and place around a star. Gold when every answer was right. */
export function stamp(chapter, { perfect = false } = {}) {
  const place = chapter.anchor ? PLACES[chapter.anchor].name : '';
  return `<span class="stamp-mark ${perfect ? 'perfect' : ''}" style="--stamp:${colourOf(chapter.id)}">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" class="stamp-edge"/><circle cx="50" cy="50" r="40"/>
      <path d="M50 14l9 17 19-6-6 19 17 9-17 9 6 19-19-6-9 17-9-17-19 6 6-19-17-9 17-9-6-19 19 6z"/>
    </svg>
    <span class="stamp-place">${esc(place || chapter.title)}</span>
  </span>`;
}

// ------------------------------------------------------------------ the diary

function diary({ stops, blank, fresh, answers }) {
  const pages = stops.map((s) => {
    const stories = s.met.filter((q) => !q.placeholder && q.format !== 'doors');
    // The page keeps one story: preferably one the player got right, with a picture.
    const score = (q) => (answers[q.id] ? 2 : 0) + (imageFor(q) ? 1 : 0);
    const best = [...stories].sort((a, b) => score(b) - score(a))[0];
    const img = best && imageFor(best);
    const right = s.right.length;
    return `<li class="diary-page ${fresh.includes(s.chapter.id) ? 'new' : ''}">
      <div class="diary-top">${stamp(s.chapter, { perfect: right === s.total })}
        <div><h3>${esc(s.chapter.id === HIGHLIGHTS.id ? T.diaryOpening : s.chapter.title)}</h3>
        <p class="diary-era">${esc(s.chapter.era)}</p></div></div>
      ${best ? `<div class="diary-story">${img ? archImage(img) : ''}<p>${esc(best.reveal)}</p></div>` : `<p class="diary-story none">${esc(T.diaryNoStory)}</p>`}
      <p class="diary-foot" role="img" aria-label="${esc(t(T.diaryRight, { k: right, total: s.total }))}">${s.met.map((q) => (answers[q.id] ? '★' : '☆')).join('')}</p>
    </li>`;
  });
  const empty = blank.map((c) => `<li><span class="blank-stamp" aria-hidden="true"></span>${esc(c.title)}</li>`);
  const total = stops.length + blank.length;
  return el(`<div><p class="diary-count">${esc(blank.length ? t(T.diaryPages, { k: stops.length, total }) : T.diaryFull)}</p>
    <ol class="diary">${pages.join('')}</ol>
    ${empty.length ? `<ul class="diary-blank" aria-label="${esc(T.diaryBlank)}">${empty.join('')}</ul>` : ''}</div>`);
}

// ------------------------------------------------------------------ the migration map

function goldMap({ stops }) {
  const met = real(stops);
  const places = [...new Set(met.flatMap(placesOf))];
  if (!places.length) return el(`<p class="souvenir-note">${esc(T.mapEmpty)}</p>`);
  const map = quiet(createMap({ places, title: T.souvenir.map, scale: places.length > 20 ? 0.75 : 1.15 }));
  places.forEach((id) => map.setClass(id, 'done'));
  const drawn = new Set();
  met.forEach((q) => paths(q.route).forEach((r) => {
    if (r.length < 2 || drawn.has(r.join())) return;
    drawn.add(r.join());
    map.drawRoute(r);
  }));
  map.el.classList.add('gold-map');
  const box = el(`<div><p class="souvenir-note">${esc(T.mapNote)}</p></div>`);
  box.prepend(map.el);
  return box;
}

// ------------------------------------------------------------------ the mosaic

/**
 * A round of rings of tiles around a star: a plain design choice, not a documented Sephardi motif.
 * It has a place for every story of the game, so it grows as the player goes on. The tiles of the
 * questions in `fresh` drop in.
 */
export function mosaicArt(tiles, fresh = []) {
  const rings = mosaicRings(tiles.length);
  const inner = 30;
  const depth = 34;
  const size = inner + rings.length * depth + 10;
  const at = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
  const star = (x, y, r) => `M${Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const rr = i % 2 ? r * 0.62 : r;
    return `${(x + rr * Math.sin(a)).toFixed(2)} ${(y - rr * Math.cos(a)).toFixed(2)}`;
  }).join('L')}Z`;
  let n = 0;
  const body = rings.map((count, ring) => {
    const r0 = inner + ring * depth + 2;
    const r1 = r0 + depth - 4;
    return Array.from({ length: count }, (_, i) => {
      const tile = tiles[n++];
      const step = (2 * Math.PI) / count;
      const gap = 2 / r0;
      const a0 = i * step + gap;
      const a1 = (i + 1) * step - gap;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      const mid = (a0 + a1) / 2;
      const rm = (r0 + r1) / 2;
      const d = `M${at(r0, a0)}A${r0} ${r0} 0 ${big} 1 ${at(r0, a1)}L${at(r1, a1)}A${r1} ${r1} 0 ${big} 0 ${at(r1, a0)}Z`;
      if (!tile.id) return `<path class="tile-empty" d="${d}"/>`;
      return `<g class="${fresh.includes(tile.id) ? 'tile-new' : ''}"><path d="${d}" fill="${colourOf(tile.chapter.id)}"/><path class="${tile.right ? 'tile-star' : 'tile-dot'}" d="${star(rm * Math.sin(mid), -rm * Math.cos(mid), tile.right ? 9 : 4)}"/></g>`;
    }).join('');
  }).join('');
  const laid = tiles.filter((x) => x.id).length;
  const right = tiles.filter((x) => x.right).length;
  return `<svg class="mosaic" viewBox="${-size} ${-size} ${2 * size} ${2 * size}" role="img"
      aria-label="${esc(`${T.souvenir.mosaic}: ${laid} tiles, ${right} with a gold star, ${tiles.length - laid} places still empty`)}">
      <circle r="${size - 2}" class="mosaic-bed"/><path class="mosaic-heart" d="${star(0, 0, inner - 5)}"/>${body}</svg>`;
}

function mosaic({ tiles }) {
  const chapters = [...new Set(tiles.filter((x) => x.id).map((x) => x.chapter))];
  return el(`<div>${mosaicArt(tiles)}
    <ul class="mosaic-key">${chapters.map((c) => `<li><span style="background:${colourOf(c.id)}"></span>${esc(c.title)}</li>`).join('')}</ul>
    <p class="souvenir-note">${esc(T.mosaicNote)}</p></div>`);
}

// ------------------------------------------------------------------ the matching figure

function figureCard({ stops }) {
  const matches = matchFigures(FIGURES, real(stops).flatMap(placesOf));
  if (!matches.length) return el(`<p class="souvenir-note">${esc(T.figureNone)}</p>`);
  const box = el('<div class="life"></div>');
  const draw = (m, focus) => {
    const f = m.figure;
    const others = matches.filter((x) => x !== m);
    box.innerHTML = `<h3 tabindex="-1">${esc(f.name)}</h3><p class="diary-era">${esc(f.dates)} · ${esc(f.classification)}</p>
      <p class="life-why">${esc(t(T.figureWhy, { name: f.short, places: list(m.places.map((p) => PLACES[p].name)) }))}</p>
      <div class="life-map"></div>
      ${f.narrator.map((p) => `<p>${esc(p)}</p>`).join('')}
      ${others.length ? `<p class="label">${esc(T.figureTie)}</p><div class="life-others">${others.map((x) =>
        `<button type="button" class="btn ghost" data-id="${x.figure.id}">${esc(x.figure.name)}</button>`).join('')}</div>` : ''}`;
    const places = [...new Set(f.route)];
    const map = quiet(createMap({ places, title: t(T.figureMap, { name: f.name }) }));
    places.forEach((p) => map.setClass(p, m.places.includes(p) ? 'done' : 'unshared'));
    map.drawRoute(f.route);
    map.el.classList.add('gold-map');
    box.querySelector('.life-map').append(map.el);
    box.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => draw(matches.find((x) => x.figure.id === b.dataset.id), true)));
    if (focus) box.querySelector('h3').focus({ preventScroll: true });
  };
  draw(matches[0], false);
  return box;
}

const KINDS = { diary, map: goldMap, mosaic, figure: figureCard };

export function souvenir(kind, journey) {
  const box = el(`<section class="souvenir souvenir-${kind}"><h2>${rosette()} ${esc(T.souvenir[kind])}</h2></section>`);
  box.append(KINDS[kind](journey));
  return box;
}
