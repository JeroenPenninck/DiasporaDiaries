// A hand-drawn style ink map of the Atlantic world, as inline SVG.
import { PLACES, MAP_SIZE, project } from './data/places.js';
import { esc } from './ui.js';

// Coastlines simplified to a few points each (lon, lat): a journal sketch, not a survey.
const LAND = [
  // North and Central America
  [[-100, 62], [-78, 62], [-64, 60], [-61, 56], [-56, 52], [-60, 47], [-66, 45], [-70, 43.5], [-70.5, 41.8],
    [-74, 40.6], [-75.5, 38.5], [-76, 35.5], [-78, 34], [-81, 31.5], [-80, 27], [-80.3, 25.3], [-81.5, 25.8],
    [-82.7, 28], [-84, 30], [-89, 30.2], [-94, 29.5], [-97.5, 27], [-97.5, 22], [-95.5, 18.7], [-91, 19],
    [-90.5, 21], [-87, 21.5], [-88, 16], [-84, 15.5], [-83.5, 11], [-81.5, 9], [-79, 9.3], [-77.5, 8.5],
    [-80, 7.3], [-83, 8.3], [-85.7, 10.8], [-87.5, 13], [-92, 14.5], [-96, 15.7], [-100, 17]],
  // South America (northern edge)
  [[-77.5, 8.5], [-76, 9.5], [-75, 11], [-71.5, 12.4], [-70, 11.5], [-68, 10.5], [-64, 10.6], [-61.5, 10.3],
    [-60, 8.5], [-57, 6], [-54, 5.8], [-51.5, 4.5], [-50, 5], [-50, 5], [-77, 5]],
  // Cuba, Hispaniola, Jamaica, Puerto Rico
  [[-85, 21.9], [-82, 23.1], [-77.5, 22], [-74.2, 20.2], [-77.5, 19.9], [-80.5, 21.6], [-84, 21.8]],
  [[-74.4, 18.4], [-72.8, 19.9], [-69.5, 19.6], [-68.4, 18.5], [-71.5, 17.6]],
  [[-78.3, 18.4], [-76.2, 18.3], [-76.4, 17.9], [-77.8, 17.9]],
  [[-67.2, 18.5], [-65.6, 18.4], [-65.8, 18], [-67.2, 18]],
  // Britain and Ireland
  [[-5.6, 50.1], [1.4, 51.2], [1.7, 52.7], [0.2, 53.5], [-1.5, 55.5], [-2, 57.6], [-3.5, 58.6], [-5, 58.6],
    [-6.2, 56.5], [-5, 55], [-3.2, 54.5], [-4.5, 53.3], [-4.1, 51.6]],
  [[-10, 51.6], [-6.2, 52.2], [-6, 54], [-7.5, 55.3], [-9.8, 54.2]],
  // Scandinavia
  [[5, 62], [5.2, 58.8], [7, 58], [10.5, 59.3], [11.8, 58.2], [12.8, 55.5], [14.3, 55.6], [16.5, 57.2],
    [18.8, 59.8], [17.3, 62]],
  // Europe, Anatolia, the Levant, North Africa and Arabia, drawn as one mass
  [[-9, 43.2], [-9.5, 39], [-8.9, 37], [-6.3, 36.5], [-5.5, 36], [-2, 36.8], [-0.4, 38.5], [0.5, 40.5],
    [3.2, 42], [3.2, 43.2], [6.5, 43.1], [8.8, 44.4], [10.4, 43.4], [12.2, 41.8], [15.6, 40], [16, 38],
    [17, 39], [18.5, 40.2], [16, 41.4], [13.6, 43.6], [12.3, 45.2], [13.7, 45.7], [15, 45], [19.4, 42],
    [19.4, 40.3], [21.1, 38.3], [22.2, 36.5], [23.1, 37.8], [24, 38.2], [22.9, 40.4], [24.4, 40.9],
    [26.1, 40.6], [29, 41.1], [28.2, 41.6], [28.6, 43.4], [30, 45.8], [33.5, 46], [36.6, 45.4], [38.2, 47.1],
    [39.8, 46.6], [38, 44.6], [40, 43.4], [41.6, 41.6], [36, 41.7], [33, 42], [29, 41.1], [26.4, 40.2],
    [26.5, 39], [27.3, 37], [28.5, 36.7], [30.5, 36.4], [33, 36.1], [36, 36.8], [35.9, 35.4], [35.1, 33],
    [34.5, 31.6], [32.3, 31.3], [30, 31.4], [25, 31.6], [20.1, 32.2], [19.8, 30.6], [15.6, 31.7], [11.1, 33.3],
    [10.3, 36.9], [7.6, 37], [3, 36.8], [-1.9, 35.1], [-5.9, 35.8], [-6.9, 34], [-9.7, 30.4], [-13, 27.5],
    [-17, 21], [-17.2, 14.7], [-16.7, 12.3], [-13.5, 9.5], [-12.5, 7.5], [-10, 5.8], [-7.5, 4.4], [50, 5],
    [50, 11.5], [43.5, 11.6], [42.7, 15.3], [39.3, 21.4], [35.1, 28], [34.2, 27.8], [32.6, 29.9],
    [33.8, 27.5], [35.8, 23.9], [37.4, 18.6], [39.3, 15.9], [43.3, 12.7], [45, 12.8], [50, 15.2],
    [50, 26], [48.4, 28.5], [48, 30], [50, 30], [50, 62], [30, 62], [29.6, 60.2], [23.4, 59.4], [21.4, 57.2],
    [21, 55.3], [19.5, 54.4], [14.3, 53.9], [12, 54.2], [10.9, 54], [10.8, 55.6], [9.6, 57.4], [8.1, 56.6],
    [8.6, 53.9], [7, 53.5], [4.8, 53], [3.6, 51.5], [1.6, 50.9], [-1.4, 49.7], [-4.7, 48.4], [-2.3, 47.2],
    [-1.3, 44.3], [-1.8, 43.4]],
];
// Seas cut out of the land mass.
const WATER = [
  [[27.5, 41.2], [28.2, 43.5], [30, 45.6], [33.5, 45.3], [36.4, 45.1], [38.2, 46.8], [39.6, 46.3], [37.8, 44.6],
    [39.8, 43.3], [41.4, 41.6], [36.2, 41.5], [33, 41.9], [29.2, 41.2]],
  [[47, 46], [48.5, 42], [49.3, 40.3], [49, 38.5], [50, 37.2], [50, 47]],
];
const ISLANDS = [
  [[8.4, 41], [9.7, 41.1], [9.6, 39.2], [8.4, 39]],
  [[8.6, 43], [9.5, 43], [9.5, 41.4], [8.6, 41.6]],
  [[12.4, 38.1], [15.6, 38.3], [15.1, 36.7], [12.6, 37.6]],
  [[23.5, 35.3], [26.3, 35.3], [26, 35], [23.6, 35]],
  [[32.3, 35], [34.6, 35.7], [34, 34.6], [32.5, 34.7]],
  [[27.7, 36.4], [28.3, 36.5], [28.2, 35.9], [27.8, 36]],
];

function pathOf(points) {
  return 'M' + points.map(([lon, lat]) => project(lat, lon).map((n) => n.toFixed(1)).join(',')).join('L') + 'Z';
}

// The view box that frames a set of places, with padding, at the map's aspect ratio or wider.
function frame(placeIds, pad = 60) {
  if (!placeIds?.length) return [0, 0, MAP_SIZE.w, MAP_SIZE.h];
  const pts = placeIds.map((id) => project(PLACES[id].lat, PLACES[id].lon));
  let x0 = Math.min(...pts.map((p) => p[0])) - pad;
  let x1 = Math.max(...pts.map((p) => p[0])) + pad;
  let y0 = Math.min(...pts.map((p) => p[1])) - pad;
  let y1 = Math.max(...pts.map((p) => p[1])) + pad;
  const ratio = MAP_SIZE.w / MAP_SIZE.h;
  let w = x1 - x0;
  let h = y1 - y0;
  if (w / h < ratio) { const nw = h * ratio; x0 -= (nw - w) / 2; w = nw; }
  else { const nh = w / ratio; y0 -= (nh - h) / 2; h = nh; }
  if (w > MAP_SIZE.w) return [0, 0, MAP_SIZE.w, MAP_SIZE.h];
  x0 = Math.min(Math.max(x0, 0), MAP_SIZE.w - w);
  y0 = Math.min(Math.max(y0, 0), MAP_SIZE.h - h);
  return [x0, y0, w, h];
}

/**
 * createMap({ places, focus, labels }) → { el, setClass, drawRoute, clearRoutes, onPick }
 *   places: ids of the cities to show; focus: ids to frame (default: places)
 */
export function createMap({ places = [], focus, labels = true, title = 'Map' } = {}) {
  const [vx, vy, vw, vh] = frame(focus || places);
  const unit = vw / 1000;
  const r = Math.max(3.2 * unit * 1.6, 1.6);
  const fs = Math.max(13 * unit * 1.4, 4.5);
  const grat = [];
  for (let lon = -90; lon <= 40; lon += 10) {
    const [x] = project(0, lon);
    grat.push(`<line class="grat" x1="${x}" y1="0" x2="${x}" y2="${MAP_SIZE.h}" style="stroke-width:${0.4 * unit * 2}"/>`);
  }
  for (let lat = 10; lat <= 60; lat += 10) {
    const [, y] = project(lat, 0);
    grat.push(`<line class="grat" x1="0" y1="${y}" x2="${MAP_SIZE.w}" y2="${y}" style="stroke-width:${0.4 * unit * 2}"/>`);
  }
  const xy = Object.fromEntries(places.map((id) => [id, project(PLACES[id].lat, PLACES[id].lon)]));
  // Click areas grow around small dots but never overlap a neighbour's.
  const hitRadius = (id) => {
    const [x, y] = xy[id];
    const nearest = Math.min(...places.filter((o) => o !== id).map((o) => Math.hypot(xy[o][0] - x, xy[o][1] - y)));
    return Math.max(r, Math.min(r * 2.4, nearest / 2));
  };
  const cities = places.map((id) => {
    const p = PLACES[id];
    const [x, y] = xy[id];
    const anchor = p.dx < 0 ? 'end' : 'start';
    const tx = x + (p.dx < 0 ? -1.6 : 1.6) * r;
    const ty = y + (p.dy > 0 ? fs * 1.05 : p.dy < 0 ? -fs * 0.4 : fs * 0.35);
    return `<g class="city" data-id="${id}" tabindex="-1" role="button" aria-label="${esc(p.name)}">
      <circle class="hit" cx="${x}" cy="${y}" r="${hitRadius(id)}"/>
      <circle class="dot" cx="${x}" cy="${y}" r="${r}" style="stroke-width:${r * 0.35}"/>
      ${labels ? `<text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="${fs}">${esc(p.name)}</text>` : ''}
    </g>`;
  });
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `<svg class="map" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${esc(title)}">
    <rect x="0" y="0" width="${MAP_SIZE.w}" height="${MAP_SIZE.h}" fill="var(--sea)"/>
    ${grat.join('')}
    ${LAND.concat(ISLANDS).map((pts) => `<path class="land" d="${pathOf(pts)}" style="stroke-width:${0.8 * unit * 1.5}"/>`).join('')}
    ${WATER.map((pts) => `<path class="water" d="${pathOf(pts)}" style="stroke-width:${0.8 * unit * 1.5}"/>`).join('')}
    <g class="routes"></g>
    ${cities.join('')}
  </svg>`;
  const svg = wrapper.firstElementChild;
  const routes = svg.querySelector('.routes');
  const node = (id) => svg.querySelector(`.city[data-id="${id}"]`);

  return {
    el: svg,
    setClass(id, cls, on = true) { node(id)?.classList.toggle(cls, on); },
    clickable(ids) {
      ids.forEach((id) => {
        const n = node(id);
        if (!n) return;
        n.classList.add('clickable');
        n.setAttribute('tabindex', '0');
      });
    },
    onPick(cb) {
      svg.addEventListener('click', (e) => {
        const g = e.target.closest('.city.clickable');
        if (g) cb(g.dataset.id);
      });
      svg.addEventListener('keydown', (e) => {
        const g = e.target.closest?.('.city.clickable');
        if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); cb(g.dataset.id); }
      });
    },
    drawRoute(ids, color) {
      const pts = ids.map((id) => project(PLACES[id].lat, PLACES[id].lon));
      if (pts.length < 2) return;
      const d = pts.map((p, i) => {
        if (i === 0) return `M${p[0]},${p[1]}`;
        const [px, py] = pts[i - 1];
        const mx = (px + p[0]) / 2;
        const my = (py + p[1]) / 2 - Math.hypot(p[0] - px, p[1] - py) * 0.18;
        return `Q${mx},${my} ${p[0]},${p[1]}`;
      }).join(' ');
      routes.insertAdjacentHTML('beforeend',
        `<path class="route" d="${d}" style="stroke-width:${r * 0.7};${color ? `stroke:${color}` : ''}"/>`);
    },
    clearRoutes() { routes.innerHTML = ''; },
  };
}
