// Pick a door: three arched tiles, each hiding a Sephardi story. Every door is right; the reveal
// says why. The tiles show the image of the question each door stands for, else its emblem.
import { esc } from '../../ui.js';
import { emblem } from '../emblems.js';
import { imageFor } from '../data/images.js';
import { questionById } from '../data/questions.js';

function tile(d) {
  const img = imageFor(questionById(d.id));
  return img
    ? `<span class="arch-window"><img src="${esc(img.src)}" alt="" loading="lazy" decoding="async"></span>`
    : emblem(d.emblem);
}

export function renderDoors(q, slot, onAnswer) {
  slot.innerHTML = `<div class="doors">${q.doors.map((d, i) => `
    <button type="button" class="door" data-i="${i}">
      <span class="door-arch">${tile(d)}</span>
      <span class="door-label">${esc(d.label)}</span>
    </button>`).join('')}</div>`;
  const buttons = [...slot.querySelectorAll('.door')];
  let done = false;
  const finish = (picked) => {
    if (done) return;
    done = true;
    buttons.forEach((b) => {
      b.disabled = true;
      b.classList.add(Number(b.dataset.i) === picked ? 'chosen' : 'also');
    });
    onAnswer({ correct: picked >= 0, picked: picked >= 0 ? q.doors[picked].id : null });
  };
  buttons.forEach((b) => b.addEventListener('click', () => finish(Number(b.dataset.i))));
  return { lock: () => finish(-1) };
}
