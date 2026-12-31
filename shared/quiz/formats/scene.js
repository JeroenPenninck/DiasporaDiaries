// A drawn scene to search, for two kinds of question: "Spot the intruder" (one thing cannot be there)
// and "Under suspicion" (find all the things on a historical list).
// `scene` 'table' | 'house'; `items` [{ id, label, art }] (art: see ../scene-art.js); `answer` [ids].
// With one thing to find, the first tap answers; with more, the player marks them and then checks.
import { esc, shuffle } from '../../ui.js';
import { S, t } from '../../strings.js';
import { sceneArt } from '../scene-art.js';

export function renderScene(q, slot, onAnswer) {
  const Q = S.quiz;
  const need = q.answer.length;
  slot.innerHTML = `
    <div class="scene scene-${q.scene}">${shuffle(q.items).map((it) => `
      <button type="button" class="scene-item" data-id="${it.id}" ${need > 1 ? 'aria-pressed="false"' : ''}>${sceneArt(it.art)}<span>${esc(it.label)}</span></button>`).join('')}</div>
    <p class="note drawn-note">${esc(Q.sceneDrawn)}</p>
    ${need > 1 ? `<button type="button" class="btn primary check-btn" disabled>${esc(t(Q.sceneCheck, { n: 0, total: need }))}</button>` : ''}`;
  const items = [...slot.querySelectorAll('.scene-item')];
  const check = slot.querySelector('.check-btn');
  const picked = new Set();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    items.forEach((b) => {
      b.disabled = true;
      const right = q.answer.includes(b.dataset.id);
      if (right) b.classList.add('right');
      else if (picked.has(b.dataset.id)) b.classList.add('missed');
    });
    if (check) check.hidden = true;
    onAnswer({ correct: picked.size === need && q.answer.every((id) => picked.has(id)) });
  };
  items.forEach((b) => b.addEventListener('click', () => {
    const { id } = b.dataset;
    if (need === 1) { picked.add(id); finish(); return; }
    if (picked.has(id)) picked.delete(id);
    else if (picked.size < need) picked.add(id);
    b.setAttribute('aria-pressed', String(picked.has(id)));
    check.textContent = t(Q.sceneCheck, { n: picked.size, total: need });
    check.disabled = picked.size < need;
  }));
  check?.addEventListener('click', finish);
  return { lock: finish };
}
