// Tap the map: the clue gives the reason to go; the player taps one of the glowing places.
import { createMap } from '../../map.js';
import { PLACES } from '../../data/places.js';
import { esc } from '../../ui.js';
import { S } from '../../strings.js';

export function renderMap(q, slot, onAnswer) {
  slot.innerHTML = `<p class="clue"><span class="clue-label">${esc(S.quiz.clue)}</span> ${esc(q.clue)}</p>
    <div class="map-slot"></div>
    <div class="answers place-list" aria-label="${esc(S.quiz.orPick)}">${q.places
      .map((id) => `<button type="button" class="answer small" data-id="${id}">${esc(PLACES[id].name)}</button>`)
      .join('')}</div>`;
  const backdrop = q.from && !q.places.includes(q.from) ? [q.from] : [];
  const map = createMap({ places: q.places, backdrop, title: S.quiz.mapTitle });
  map.clickable(q.places);
  map.el.setAttribute('role', 'group'); // holds clickable places, so not a plain image
  q.places.forEach((id) => map.setClass(id, 'hint'));
  slot.querySelector('.map-slot').append(map.el);
  const buttons = [...slot.querySelectorAll('.answer')];
  let done = false;
  const finish = (picked) => {
    if (done) return;
    done = true;
    q.places.forEach((id) => map.setClass(id, 'hint', false));
    map.setClass(q.answer, 'done');
    if (picked && picked !== q.answer) map.setClass(picked, 'wrong');
    if (q.from) map.drawRoute([q.from, q.answer]);
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.id === q.answer) b.classList.add('right');
      else if (b.dataset.id === picked) b.classList.add('missed');
    });
    onAnswer({ correct: picked === q.answer });
  };
  map.onPick(finish);
  buttons.forEach((b) => b.addEventListener('click', () => finish(b.dataset.id)));
  return { lock: () => finish(null) };
}
