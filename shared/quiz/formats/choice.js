// Multiple choice: three large buttons in random order.
import { esc, shuffle } from '../../ui.js';

export function renderChoice(q, slot, onAnswer) {
  const order = shuffle(q.options.map((text, i) => ({ text, i })));
  slot.innerHTML = `<div class="answers">${order
    .map((o) => `<button type="button" class="answer" data-i="${o.i}">${esc(o.text)}</button>`)
    .join('')}</div>`;
  const buttons = [...slot.querySelectorAll('.answer')];
  let done = false;
  const finish = (picked) => {
    if (done) return;
    done = true;
    buttons.forEach((b) => {
      b.disabled = true;
      const i = Number(b.dataset.i);
      if (i === q.answer) b.classList.add('right');
      else if (i === picked) b.classList.add('missed');
    });
    onAnswer({ correct: picked === q.answer });
  };
  buttons.forEach((b) => b.addEventListener('click', () => finish(Number(b.dataset.i))));
  return { lock: () => finish(-1) };
}
