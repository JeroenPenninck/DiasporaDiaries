// An ink-on-paper map of the Atlantic world, as inline SVG.
// Coastlines: Natural Earth 1:50m land (public domain), pre-built into data/land.js. No borders.
import { PLACES, MAP_SIZE, LAND_BOUNDS, project } from './data/places.js';
import { LAND_PATH } from './data/land.js';
import { S } from './strings.js';
import { esc } from './ui.js';

let mapCount = 0;

// The usual window, and the wider one for places outside it: [x0, y0, x1, y1].
const HOME = [0, 0, MAP_SIZE.w, MAP_SIZE.h];
const WIDE = [...project(LAND_BOUNDS.north, LAND_BOUNDS.west), ...project(LAND_BOUNDS.south, LAND_BOUNDS.east)];
const isHome = ([x, y]) => x >= HOME[0] - 1e-6 && x <= HOME[2] + 1e-6 && y >= HOME[1] - 1e-6 && y <= HOME[3] + 1e-6;

// The view box that frames a set of places, at the map's aspect ratio (or the one asked for).
// Without an explicit pad the margin follows the size of the area, so small areas are zoomed
// in further.
function frame(placeIds, pad, aspect) {
  const ratio = aspect || MAP_SIZE.w / MAP_SIZE.h;
  if (!placeIds?.length) placeIds = null;
  if (!placeIds) {
    if (!aspect) return [0, 0, MAP_SIZE.w, MAP_SIZE.h];
    const h = Math.min(MAP_SIZE.h, MAP_SIZE.w / ratio);
    return [(MAP_SIZE.w - h * ratio) / 2, (MAP_SIZE.h - h) / 2, h * ratio, h];
  }
  const pts = placeIds.map((id) => project(PLACES[id].lat, PLACES[id].lon));
  const [lx0, ly0, lx1, ly1] = pts.every(isHome) ? HOME : WIDE;
  const bx0 = Math.min(...pts.map((p) => p[0]));
  const bx1 = Math.max(...pts.map((p) => p[0]));
  const by0 = Math.min(...pts.map((p) => p[1]));
  const by1 = Math.max(...pts.map((p) => p[1]));
  const m = pad ?? Math.min(60, Math.max(18, Math.max(bx1 - bx0, (by1 - by0) * ratio) * 0.15));
  let x0 = bx0 - m;
  let y0 = by0 - m;
  let w = bx1 - bx0 + 2 * m;
  let h = by1 - by0 + 2 * m;
  if (w / h < ratio) { const nw = h * ratio; x0 -= (nw - w) / 2; w = nw; }
  else { const nh = w / ratio; y0 -= (nh - h) / 2; h = nh; }
  // Never closer than about 15 degrees across, so the region stays recognisable.
  const MIN_W = 100;
  if (w < MIN_W) { x0 -= (MIN_W - w) / 2; y0 -= (MIN_W / ratio - h) / 2; w = MIN_W; h = MIN_W / ratio; }
  // Too large for the map: shrink to the largest box of this shape, centred on the places.
  if (w > lx1 - lx0 || h > ly1 - ly0) {
    const k = Math.min((lx1 - lx0) / w, (ly1 - ly0) / h);
    const cx = x0 + w / 2;
    const cy = y0 + h / 2;
    w *= k; h *= k; x0 = cx - w / 2; y0 = cy - h / 2;
  }
  x0 = Math.min(Math.max(x0, lx0), lx1 - w);
  y0 = Math.min(Math.max(y0, ly0), ly1 - h);
  return [x0, y0, w, h];
}

// Label placement: every label tries the positions around its dot (its preferred side first)
// and takes the first one that overlaps no other label and no dot and stays inside the map;
// if none is free, the one with the least overlap.
const SIDES = [[1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1], [0, 1]];
// Text width from the browser's own font metrics (label font at 100 units, scaled).
let measureCtx;
function textWidth(text, size) {
  measureCtx ||= document.createElement('canvas').getContext('2d');
  measureCtx.font = '100px Georgia, "Times New Roman", serif';
  return (measureCtx.measureText(text).width / 100) * size;
}
function placeLabels(items, dots, view) {
  const [vx, vy, vw, vh] = view;
  const boxes = [];
  const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0))
    * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  // Crowded places choose first, while there is still room around them.
  const crowd = (it) => dots.filter((d) => Math.hypot(d.x - it.x, d.y - it.y) < it.fs * 6).length;
  const order = items.map((it, n) => n).sort((a, b) => crowd(items[b]) - crowd(items[a]));
  const result = [];
  for (const n of order) result[n] = placeOne(items[n]);
  return result;

  function placeOne(it) {
    // A small margin keeps neighbouring labels from touching.
    const w = textWidth(it.text, it.fs) + it.fs * 0.3;
    const h = it.fs * 1.05;
    const g = it.rr * 1.6;
    const prefer = [it.dx ?? 1, it.dy ?? 0];
    const order = [prefer, ...SIDES.filter(([a, b]) => a !== prefer[0] || b !== prefer[1])];
    let best = null;
    // First right next to the dot; if nothing is free there, further out with a leader line.
    for (const reach of [1, 2.4, 3.8, 5.2]) {
      for (const [dx, dy] of order) {
        const gap = g * reach;
        const left = dx > 0 ? it.x + gap : dx < 0 ? it.x - gap - w : it.x - w / 2;
        const top = dy < 0 ? it.y - gap * 0.55 - h : dy > 0 ? it.y + gap * 0.55 : it.y - h / 2;
        const box = { x0: left, y0: top, x1: left + w, y1: top + h };
        let cost = 0;
        for (const b of boxes) cost += overlap(box, b);
        for (const d of dots) {
          if (d.x === it.x && d.y === it.y) continue;
          cost += overlap(box, { x0: d.x - d.r * 1.3, y0: d.y - d.r * 1.3, x1: d.x + d.r * 1.3, y1: d.y + d.r * 1.3 });
        }
        const inside = overlap(box, { x0: vx, y0: vy, x1: vx + vw, y1: vy + vh });
        cost += (w * h - inside) * 3;
        // A leader line must not run through another dot or label.
        if (reach > 1) {
          const ex = Math.min(Math.max(it.x, box.x0), box.x1);
          const ey = Math.min(Math.max(it.y, box.y0), box.y1);
          for (let k = 1; k < 12; k++) {
            const px = it.x + ((ex - it.x) * k) / 12;
            const py = it.y + ((ey - it.y) * k) / 12;
            for (const d of dots) {
              if (d.x === it.x && d.y === it.y) continue;
              if (Math.hypot(px - d.x, py - d.y) < d.r * 1.5) cost += w * h * 0.25;
            }
            for (const b of boxes) if (px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1) cost += w * h * 0.25;
          }
        }
        // A label must sit nearer its own dot than any other, or it reads as the wrong place.
        const near = (px, py) => Math.hypot(Math.max(box.x0 - px, 0, px - box.x1), Math.max(box.y0 - py, 0, py - box.y1));
        const own = near(it.x, it.y);
        let unclear = 0;
        // With a leader line it is clear which dot the label belongs to.
        if (reach === 1) for (const d of dots) {
          if (d.x === it.x && d.y === it.y) continue;
          if (near(d.x, d.y) < own + it.fs * 0.2) unclear += 1;
        }
        // Overlaps weigh most; then an unclear label; then distance from the dot.
        const score = cost * 1000 + unclear * 10 + reach;
        if (!best || score < best.score) {
          best = {
            score, cost, unclear, box,
            anchor: dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle',
            tx: dx > 0 ? left : dx < 0 ? left + w : it.x,
            ty: top + h * 0.8,
            leader: reach > 1 ? {
              x1: it.x, y1: it.y,
              x2: Math.min(Math.max(it.x, box.x0), box.x1),
              y2: Math.min(Math.max(it.y, box.y0), box.y1),
            } : null,
          };
        }
        if (cost === 0 && !unclear) break;
      }
      if (best.cost === 0 && !best.unclear) break;
    }
    boxes.push(best.box);
    return best;
  }
}

/**
 * createMap({ places, backdrop, focus, labels, title })
 *   places:   cities that can take part in the game (dots that may become clickable)
 *   backdrop: cities shown for orientation only: small hollow dots, never clickable
 *   focus:    ids to frame (default: places and backdrop)
 * Returns { el, setClass, clickable, onPick, drawRoute, clearRoutes }.
 */
// `aspect` sets the map's width-to-height shape (default: the whole map's); `scale` enlarges dots
// and labels, e.g. for a map shown large on its own; `names` overrides place names on this map.
export function createMap({ places = [], backdrop = [], focus, labels = true, title = 'Map', pad, aspect, scale = 1, names = {} } = {}) {
  const nameOf = (c) => names[c] || PLACES[c].name;
  const id = `map${++mapCount}`;
  const all = [...places, ...backdrop.filter((b) => !places.includes(b))];
  const [vx, vy, vw, vh] = frame(focus || all, pad, aspect);
  const isUsual = [[vx, vy], [vx + vw, vy + vh]].every(isHome);
  const unit = (vw / 1000) * scale;
  const r = 9 * unit;
  const fs = 19 * unit;
  const grat = [];
  for (let lon = -120; lon <= 80; lon += 10) {
    const [x] = project(0, lon);
    grat.push(`<line x1="${x}" y1="${WIDE[1]}" x2="${x}" y2="${WIDE[3]}"/>`);
  }
  for (let lat = -10; lat <= 60; lat += 10) {
    const [, y] = project(lat, 0);
    grat.push(`<line x1="${WIDE[0]}" y1="${y}" x2="${WIDE[2]}" y2="${y}"/>`);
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
  const cityMarkup = places.map((c) => {
    const [x, y] = xy[c];
    const rc = r;
    return `<g class="city" data-id="${c}" tabindex="-1" role="button" aria-label="${esc(nameOf(c))}">
      <circle class="hit" cx="${x}" cy="${y}" r="${hitRadius(c)}"/>
      <circle class="ring" cx="${x}" cy="${y}" r="${rc * 1.9}" style="stroke-width:${rc * 0.45}"/>
      <circle class="dot" cx="${x}" cy="${y}" r="${rc}" style="stroke-width:${rc * 0.38}"/>
    </g>`;
  });
  // Game places get the first pick of label positions, orientation-only places after them.
  const extra = backdrop.filter((b) => !places.includes(b));
  const dots = [...places.map((c) => ({ x: xy[c][0], y: xy[c][1], r })),
    ...extra.map((c) => ({ x: xy[c][0], y: xy[c][1], r: r * 0.55 }))];
  const items = [
    ...places.map((c) => ({ c, x: xy[c][0], y: xy[c][1], rr: r, fs, cls: 'city-label', stroke: 0.16 })),
    ...extra.map((c) => ({ c, x: xy[c][0], y: xy[c][1], rr: r * 0.55, fs: fs * 0.85, cls: 'city-label backdrop', stroke: 0.14 })),
  ].map((it) => ({ ...it, text: nameOf(it.c), dx: PLACES[it.c].dx, dy: PLACES[it.c].dy }));
  const spots = labels ? placeLabels(items, dots, [vx, vy, vw, vh]) : [];
  // Labels sit in their own layer under all dots, so a label never hides a neighbour's dot.
  const labelMarkup = spots.map(({ anchor, tx, ty, leader }, n) => {
    const it = items[n];
    const line = leader
      ? `<line class="${it.cls} leader" data-label="${it.c}" x1="${leader.x1}" y1="${leader.y1}" x2="${leader.x2}" y2="${leader.y2}" style="stroke-width:${it.fs * 0.09}"/>`
      : '';
    return `${line}<text class="${it.cls}" data-label="${it.c}" x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="${it.fs}" style="stroke-width:${it.fs * it.stroke}">${esc(it.text)}</text>`;
  });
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
    ${isUsual
    ? `<rect class="sea" x="0" y="0" width="${MAP_SIZE.w}" height="${MAP_SIZE.h}" fill="url(#${id}-sea)"/>`
    : `<rect class="sea" x="${WIDE[0]}" y="${WIDE[1]}" width="${WIDE[2] - WIDE[0]}" height="${WIDE[3] - WIDE[1]}" fill="url(#${id}-sea)"/>`}
    <g class="grat">${grat.join('')}</g>
    <path class="land-shadow" d="${LAND_PATH}" transform="translate(${shadow} ${shadow})"/>
    <path class="land" d="${LAND_PATH}"/>
    <g class="routes"></g>
    <g class="labels">${labelMarkup.join('')}</g>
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
      svg.querySelectorAll(`.city-label[data-label="${c}"]`).forEach((l) => l.classList.toggle(cls, on));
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
