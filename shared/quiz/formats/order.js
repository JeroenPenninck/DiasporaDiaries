// Quick order: tap the cards in the order they happened. Years stay hidden until the answer.
// When every card is a different place, a toggle lets the player order the places on a map instead.
import { esc, shuffle } from '../../ui.js';
import { S } from '../../strings.js';
import { createMap } from '../../map.js';
import { getProgress, update } from '../progress.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Map mode needs a distinct place on every card. */
export function hasMapMode(q) {
  const places = q.cards.map((c) => c.place);
  return places.every(Boolean) && new Set(places).size === places.length;
}

export function renderOrder(q, slot, onAnswer) {
  const Q = S.quiz;
  let cards = shuffle(q.cards.map((c, i) => ({ ...c, i })));
  // Never start in the right order.
  if (cards.every((c, n) => c.i === n)) cards = [...cards.slice(1), cards[0]];
  // Scholar mode offers no map view: the geography could give the order away.
  const withMap = hasMapMode(q);
  let scholar = getProgress().scholar;
  let onMap = withMap && !scholar && getProgress().orderOnMap;
  const picked = [];
  let done = false;
  slot.innerHTML = `
    ${withMap ? `<button type="button" class="btn ghost view-toggle" aria-pressed="false"></button>` : ''}
    <p class="note order-help"></p>
    <ol class="order-cards">${cards.map((c) => `<li><button type="button" class="order-card" data-i="${c.i}">
      <span class="num" aria-hidden="true"></span><span class="txt">${esc(c.text)}</span><span class="year"></span>
    </button></li>`).join('')}</ol>
    <div class="order-map" hidden></div>
    <button type="button" class="btn ghost undo">↶ ${esc(Q.orderUndo)}</button>`;
  const buttons = [...slot.querySelectorAll('.order-card')];
  const undo = slot.querySelector('.undo');
  const list = slot.querySelector('.order-cards');
  const mapSlot = slot.querySelector('.order-map');
  const toggle = slot.querySelector('.view-toggle');

  // The map: one clickable dot per card; a numbered badge on each place once it is picked.
  let map = null;
  const badges = {};
  if (withMap) {
    const places = q.cards.map((c) => c.place);
    const backdrop = q.from && !places.includes(q.from) ? [q.from] : [];
    map = createMap({ places, backdrop, title: Q.orderMapTitle });
    map.clickable(places);
    map.el.setAttribute('role', 'group'); // holds clickable places, so not a plain image
    places.forEach((id) => {
      map.setClass(id, 'hint');
      const [x, y] = map.point(id);
      const t = document.createElementNS(SVG, 'text');
      t.setAttribute('class', 'order-badge');
      t.setAttribute('x', x);
      t.setAttribute('y', y + map.radius * 0.45);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', map.radius * 1.3);
      map.el.append(t);
      badges[id] = t;
    });
    map.onPick((id) => pick(q.cards.findIndex((c) => c.place === id)));
    mapSlot.append(map.el);
  }

  const drawPath = (order) => {
    if (!map) return;
    map.clearRoutes();
    const stops = order.map((i) => q.cards[i].place);
    if (q.from && stops.length) stops.unshift(q.from);
    if (stops.length > 1) map.drawRoute(stops);
  };

  const paint = () => {
    buttons.forEach((b) => {
      const pos = picked.indexOf(Number(b.dataset.i));
      b.querySelector('.num').textContent = pos >= 0 ? pos + 1 : '';
      b.classList.toggle('chosen', pos >= 0);
      b.setAttribute('aria-pressed', pos >= 0 ? 'true' : 'false');
    });
    if (map && !done) {
      q.cards.forEach((c, i) => {
        const pos = picked.indexOf(i);
        badges[c.place].textContent = pos >= 0 ? pos + 1 : '';
        map.setClass(c.place, 'hint', pos < 0);
        map.setClass(c.place, 'picked', pos >= 0);
        map.el.querySelector(`.city[data-id="${c.place}"]`)
          ?.setAttribute('aria-label', pos >= 0 ? `${c.text}: ${pos + 1}` : c.text);
      });
      drawPath(picked);
    }
    undo.disabled = done || picked.length === 0;
    undo.hidden = done;
  };

  const setView = (toMap) => {
    onMap = toMap;
    list.hidden = toMap && !done;
    mapSlot.hidden = !toMap;
    slot.querySelector('.order-help').textContent = toMap ? Q.orderMapHelp : Q.orderHelp;
    if (toggle) {
      toggle.textContent = toMap ? Q.orderShowCards : Q.orderShowMap;
      toggle.setAttribute('aria-pressed', toMap ? 'true' : 'false');
    }
  };

  const finish = () => {
    done = true;
    const correct = picked.length === q.cards.length && picked.every((v, n) => v === n);
    buttons.forEach((b) => {
      const i = Number(b.dataset.i);
      b.disabled = true;
      b.querySelector('.num').textContent = i + 1;
      b.querySelector('.year').textContent = q.cards[i].year;
      b.classList.add(picked.indexOf(i) === i ? 'right' : 'missed');
    });
    // Show the cards in the right order.
    [...list.children].sort((a, b) => Number(a.firstElementChild.dataset.i) - Number(b.firstElementChild.dataset.i))
      .forEach((li) => list.append(li));
    if (map) {
      // The map shows the true route, each place numbered and marked right or wrong.
      q.cards.forEach((c, i) => {
        map.setClass(c.place, 'hint', false);
        map.setClass(c.place, 'picked', false);
        map.setClass(c.place, picked.indexOf(i) === i ? 'done' : 'wrong');
        badges[c.place].textContent = i + 1;
      });
      drawPath(q.cards.map((_, i) => i));
      map.el.querySelectorAll('.city.clickable').forEach((g) => { g.classList.remove('clickable'); g.setAttribute('tabindex', '-1'); });
    }
    if (toggle) toggle.hidden = true;
    slot.querySelector('.order-help').hidden = true;
    list.hidden = false; // the answer always shows the cards with their years
    paint();
    onAnswer({ correct });
  };

  function pick(i) {
    if (done || i < 0 || picked.includes(i)) return;
    picked.push(i);
    paint();
    if (picked.length === q.cards.length) finish();
  }

  buttons.forEach((b) => b.addEventListener('click', () => pick(Number(b.dataset.i))));
  undo.addEventListener('click', () => { picked.pop(); paint(); });
  toggle?.addEventListener('click', () => {
    setView(!onMap);
    update((p) => { p.orderOnMap = onMap; });
  });
  // The player switched Scholar mode in the menu while this question is open; the picks stay.
  const setScholar = (on) => {
    scholar = on;
    if (!toggle || done) return;
    toggle.hidden = scholar;
    setView(!scholar && getProgress().orderOnMap);
  };
  if (toggle) toggle.hidden = Boolean(scholar);
  setView(onMap);
  paint();
  return { lock: () => { if (!done) finish(); }, setScholar };
}
