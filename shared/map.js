// An ink-on-paper map of the Atlantic world, as inline SVG.
// Coastlines: Natural Earth 1:50m land (public domain), pre-built into data/land.js. No borders.
import { PLACES, MAP_SIZE, project } from './data/places.js';
import { LAND_PATH } from './data/land.js';
import { S } from './strings.js';
import { esc } from './ui.js';

let mapCount = 0;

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
 * createMap({ places, backdrop, focus, labels, title })
 *   places:   cities that can take part in the game (dots that may become clickable)
 *   backdrop: cities shown for orientation only: small hollow dots, never clickable
 *   focus:    ids to frame (default: places and backdrop)
 * Returns { el, setClass, clickable, onPick, drawRoute, clearRoutes }.
 */
export function createMap({ places = [], backdrop = [], focus, labels = true, title = 'Map', pad } = {}) {
  const id = `map${++mapCount}`;
  const all = [...places, ...backdrop.filter((b) => !places.includes(b))];
  const [vx, vy, vw, vh] = frame(focus || all, pad);
  const unit = vw / 1000;
  const r = 9 * unit;
  const fs = 19 * unit;
  const grat = [];
  for (let lon = -90; lon <= 40; lon += 10) {
    const [x] = project(0, lon);
    grat.push(`<line x1="${x}" y1="0" x2="${x}" y2="${MAP_SIZE.h}"/>`);
  }
  for (let lat = 10; lat <= 60; lat += 10) {
    const [, y] = project(lat, 0);
    grat.push(`<line x1="0" y1="${y}" x2="${MAP_SIZE.w}" y2="${y}"/>`);
  }

  const xy = Object.fromEntries(all.map((c) => [c, project(PLACES[c].lat, PLACES[c].lon)]));
  // Every dot has the same size. Where two places sit closer than that allows (Venice and
  // Ferrara), their dots are nudged apart a little, as printed maps do.
  const minGap = r * 2.6;
  for (let pass = 0; pass < 12; pass++) {
    let moved = false;
    for (let i = 0; i < places.length; i++) {
      for (let j = i + 1; j < places.length; j++) {
        const a = xy[places[i]];
        const b = xy[places[j]];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const d = Math.hypot(dx, dy) || 0.01;
        if (d < minGap) {
          const push = (minGap - d) / 2;
          const ux = dx / d;
          const uy = dy / d;
          xy[places[i]] = [a[0] - ux * push, a[1] - uy * push];
          xy[places[j]] = [b[0] + ux * push, b[1] + uy * push];
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  const at = (c) => xy[c] || project(PLACES[c].lat, PLACES[c].lon);
  const curveTo = (from, to) => {
    const [px, py] = at(from);
    const [x, y] = at(to);
    const mx = (px + x) / 2;
    const my = (py + y) / 2 - Math.hypot(x - px, y - py) * 0.18;
    return `Q${mx},${my} ${x},${y}`;
  };
  // Click areas grow around the dots but never overlap a neighbour's.
  const hitRadius = (c) => {
    const [x, y] = xy[c];
    const others = places.filter((o) => o !== c).map((o) => Math.hypot(xy[o][0] - x, xy[o][1] - y));
    return Math.max(r, Math.min(r * 2, Math.min(...others, Infinity) / 2));
  };
  const label = (c, x, y, rr) => {
    const p = PLACES[c];
    const anchor = p.dx < 0 ? 'end' : 'start';
    const tx = x + (p.dx < 0 ? -1.5 : 1.5) * rr;
    const ty = y + (p.dy > 0 ? fs * 1.1 : p.dy < 0 ? -fs * 0.45 : fs * 0.35);
    return { anchor, tx, ty };
  };

  const cityMarkup = places.map((c) => {
    const [x, y] = xy[c];
    const rc = r;
    const { anchor, tx, ty } = label(c, x, y, rc);
    return `<g class="city" data-id="${c}" tabindex="-1" role="button" aria-label="${esc(PLACES[c].name)}">
      <circle class="hit" cx="${x}" cy="${y}" r="${hitRadius(c)}"/>
      <circle class="ring" cx="${x}" cy="${y}" r="${rc * 1.9}" style="stroke-width:${rc * 0.45}"/>
      <circle class="dot" cx="${x}" cy="${y}" r="${rc}" style="stroke-width:${rc * 0.38}"/>
    </g>`;
  });
  const backdropLabels = labels ? backdrop.filter((b) => !places.includes(b)).map((c) => {
    const [x, y] = xy[c];
    const { anchor, tx, ty } = label(c, x, y, r * 0.55);
    return `<text class="city-label backdrop" x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="${fs * 0.85}" style="stroke-width:${fs * 0.14}">${esc(PLACES[c].name)}</text>`;
  }) : [];
  // Labels sit in their own layer under all dots, so a label never hides a neighbour's dot.
  const labelMarkup = labels ? places.map((c) => {
    const [x, y] = xy[c];
    const { anchor, tx, ty } = label(c, x, y, r);
    return `<text class="city-label" data-label="${c}" x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="${fs}" style="stroke-width:${fs * 0.16}">${esc(PLACES[c].name)}</text>`;
  }) : [];
  const backdropMarkup = backdrop.filter((b) => !places.includes(b)).map((c) => {
    const [x, y] = xy[c];
    const rb = r * 0.55;
    return `<g class="city backdrop" aria-hidden="true">
      <circle class="dot" cx="${x}" cy="${y}" r="${rb}" style="stroke-width:${rb * 0.45}"/>
    </g>`;
  });

  const shadow = 1.4 * unit;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `<svg class="map" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${esc(title)}">
    <defs>
      <radialGradient id="${id}-sea" cx="50%" cy="45%" r="75%">
        <stop offset="0%" stop-color="#e3e6dc"/>
        <stop offset="100%" stop-color="#c9d1c8"/>
      </radialGradient>
    </defs>
    <rect class="sea" x="0" y="0" width="${MAP_SIZE.w}" height="${MAP_SIZE.h}" fill="url(#${id}-sea)"/>
    <g class="grat">${grat.join('')}</g>
    <path class="land-shadow" d="${LAND_PATH}" transform="translate(${shadow} ${shadow})"/>
    <path class="land" d="${LAND_PATH}"/>
    <g class="routes"></g>
    <g class="labels">${backdropLabels.join('')}${labelMarkup.join('')}</g>
    ${backdropMarkup.join('')}
    ${cityMarkup.join('')}
    <text class="credit" x="${vx + vw - fs * 0.4}" y="${vy + vh - fs * 0.4}" text-anchor="end" font-size="${fs * 0.55}">${esc(S.mapCredit)}</text>
  </svg>`;
  const svg = wrapper.firstElementChild;
  const routes = svg.querySelector('.routes');
  const node = (c) => svg.querySelector(`.city[data-id="${c}"]`);

  return {
    el: svg,
    setClass(c, cls, on = true) {
      node(c)?.classList.toggle(cls, on);
      svg.querySelector(`.city-label[data-label="${c}"]`)?.classList.toggle(cls, on);
    },
    clickable(ids) {
      ids.forEach((c) => {
        const n = node(c);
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
      if (ids.length < 2) return;
      const d = ids.map((c, i) => (i === 0 ? `M${at(c)[0]},${at(c)[1]}` : curveTo(ids[i - 1], c))).join(' ');
      routes.insertAdjacentHTML('beforeend',
        `<path class="route" d="${d}" style="stroke-width:${r * 0.5};${color ? `stroke:${color}` : ''}"/>`);
    },
    /** One curved leg between two places, as a path element (not yet attached). */
    leg(from, to) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M${at(from)[0]},${at(from)[1]} ${curveTo(from, to)}`);
      path.setAttribute('class', 'route');
      path.style.strokeWidth = r * 0.5;
      return path;
    },
    routesLayer: routes,
    point: at,
    radius: r,
    clearRoutes() { routes.innerHTML = ''; },
  };
}
