// Pack your bag: tap what the rules of the time let you take; it goes into the suitcase. Close the
// suitcase to answer. Right only if everything allowed is in it and nothing else.
// `items` [{ id, label, art, ok, why }]: `ok` whether it was allowed, `why` shown after the answer.
import { esc, shuffle } from '../../ui.js';
import { S } from '../../strings.js';
import { sceneArt } from '../scene-art.js';

export function renderPack(q, slot, onAnswer) {
  const Q = S.quiz;
  slot.innerHTML = `
    <div class="pack-items">${shuffle(q.items).map((it) => `
      <button type="button" class="pack-item" data-id="${it.id}" aria-pressed="false">${sceneArt(it.art)}<span class="pack-label">${esc(it.label)}</span><span class="pack-state">${esc(Q.packOut)}</span></button>`).join('')}</div>
    <button type="button" class="btn primary check-btn" disabled>${esc(Q.packClose)}</button>`;
  const items = [...slot.querySelectorAll('.pack-item')];
  const close = slot.querySelector('.check-btn');
  const packed = new Set();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    items.forEach((b) => {
      const it = q.items.find((x) => x.id === b.dataset.id);
      const right = it.ok === packed.has(it.id);
      b.disabled = true;
      b.classList.add(right ? 'right' : 'missed');
      b.querySelector('.pack-state').textContent = it.why;
    });
    close.hidden = true;
    onAnswer({ correct: q.items.every((it) => it.ok === packed.has(it.id)) });
  };
  items.forEach((b) => b.addEventListener('click', () => {
    const { id } = b.dataset;
    if (packed.has(id)) packed.delete(id); else packed.add(id);
    b.setAttribute('aria-pressed', String(packed.has(id)));
    b.querySelector('.pack-state').textContent = packed.has(id) ? Q.packIn : Q.packOut;
    close.disabled = !packed.size;
  }));
  close.addEventListener('click', finish);
  return { lock: finish };
}
