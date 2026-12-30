// Pictures: tiles that show a picture and nothing else, so the answer can't be read off a label.
// `pictures` [{ id, src, alt, caption }], `answer` the index of the right one. The captions appear
// after the answer.
import { esc, shuffle } from '../../ui.js';

export function renderPictures(q, slot, onAnswer) {
  const order = shuffle(q.pictures.map((p, i) => ({ ...p, i })));
  slot.innerHTML = `<div class="tiles${q.tall ? ' tall' : ''}">${order.map((p) => `
    <button type="button" class="tile" data-i="${p.i}">
      <img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" decoding="async">
      <span class="tile-caption" hidden>${esc(p.caption)}</span>
    </button>`).join('')}</div>`;
  const tiles = [...slot.querySelectorAll('.tile')];
  let done = false;
  const finish = (picked) => {
    if (done) return;
    done = true;
    tiles.forEach((t) => {
      t.disabled = true;
      t.querySelector('.tile-caption').hidden = false;
      const i = Number(t.dataset.i);
      if (i === q.answer) t.classList.add('right');
      else if (i === picked) t.classList.add('missed');
    });
    onAnswer({ correct: picked === q.answer });
  };
  tiles.forEach((t) => t.addEventListener('click', () => finish(Number(t.dataset.i))));
  return { lock: () => finish(-1) };
}
