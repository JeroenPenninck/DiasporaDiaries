// Frame 4: the atlas explorer. The map comes first; travelling unlocks lives.
import { S } from '../../shared/strings.js';
import { figureById } from '../../shared/data/figures.js';
import { PLACES } from '../../shared/data/places.js';
import { createMap } from '../../shared/map.js';
import { showSlides } from '../../shared/slides.js';
import { mountChrome, playStop, showEnding, showEpilogue, withMatch } from '../../shared/runner.js';
import { clear, draftStamp, esc } from '../../shared/ui.js';

const demo = S.demos.atlas;
const root = document.getElementById('app');
mountChrome(demo.title);

const slides = [
  {
    kicker: demo.title,
    title: 'Open the atlas',
    text: [
      'For a thousand years, Sephardi lives have been written across this map: from Iberia and North Africa to Amsterdam, Constantinople, the Caribbean and the Americas.',
      'Sealed cities hold a story. Travel to one to break the seal.',
    ],
  },
];

const BACKDROP = ['lisbon', 'amsterdam', 'london', 'venice', 'salonica', 'constantinople', 'curacao', 'newyork', 'miami'];

function mapPage(stops, visited, unlockMiami) {
  return new Promise((resolve) => {
    clear(root);
    const pins = stops.map((id) => figureById(id).pin);
    const backdrop = BACKDROP.filter((b) => !pins.includes(b) && !(unlockMiami && b === 'miami'));
    const places = unlockMiami ? [...new Set([...pins, 'miami'])] : pins;
    const page = document.createElement('section');
    page.className = 'page';
    page.innerHTML = `
      ${draftStamp()}
      <h2>${esc(S.atlasTitle)}</h2>
      <p>${esc(unlockMiami ? S.atlasMiami : visited.size ? S.atlasNext : S.atlasIntro)}</p>
      <div class="map-slot"></div>
      <p class="map-legend"><span class="lg-sealed">${esc(S.legendSealed)}</span><span class="lg-done">${esc(S.legendVisited)}</span><span class="lg-backdrop">${esc(S.legendBackdrop)}</span></p>
      <ul class="legend">${stops.map((id) => {
        const f = figureById(id);
        return `<li>${visited.has(id) ? '✓' : '✉'} ${esc(visited.has(id) ? f.name : '?')} (${esc(`sealed in ${placeName(f.pin)}`)})</li>`;
      }).join('')}</ul>`;
    root.append(page);
    const map = createMap({ places, backdrop, focus: [...places, ...backdrop], title: S.atlasTitle });
    page.querySelector('.map-slot').append(map.el);
    stops.forEach((id) => {
      const f = figureById(id);
      if (visited.has(id)) { map.setClass(f.pin, 'visited'); map.drawRoute(f.route); }
    });
    const open = unlockMiami ? ['miami'] : stops.filter((id) => !visited.has(id)).map((id) => figureById(id).pin);
    open.forEach((pin) => map.setClass(pin, 'sealed'));
    map.clickable(open);
    map.onPick((pin) => {
      if (pin === 'miami') resolve('miami');
      else resolve(stops.find((id) => !visited.has(id) && figureById(id).pin === pin));
    });
  });
}

const placeName = (id) => PLACES[id].name;

async function run() {
  await showSlides(root, slides);
  const stops = withMatch(['menasseh', 'pallache']);
  const visited = new Set();
  let points = 0;
  while (visited.size < stops.length) {
    const id = await mapPage(stops, visited, false);
    points += await playStop(root, id, {
      n: visited.size + 1,
      total: stops.length,
      frame: 'The seal breaks. A life that passed through this city:',
    });
    visited.add(id);
  }
  await mapPage(stops, visited, true);
  await showEpilogue(root);
  showEnding(root, {
    figureIds: stops,
    points,
    demo: demo.title,
    extraNote: 'The full Sephardi Atlas maps 344 lives and more than 500 places.',
  });
}

run();
