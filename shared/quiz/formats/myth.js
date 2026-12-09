// Myth or fact: one statement, two buttons.
import { S } from '../../strings.js';

export function renderMyth(q, slot, onAnswer) {
  slot.innerHTML = `<div class="answers two">
    <button type="button" class="answer" data-v="myth">${S.quiz.myth}</button>
    <button type="button" class="answer" data-v="fact">${S.quiz.fact}</button>
  </div>`;
  const buttons = [...slot.querySelectorAll('.answer')];
  let done = false;
  const finish = (picked) => {
    if (done) return;
    done = true;
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === q.answer) b.classList.add('right');
      else if (b.dataset.v === picked) b.classList.add('missed');
    });
    onAnswer({ correct: picked === q.answer });
  };
  buttons.forEach((b) => b.addEventListener('click', () => finish(b.dataset.v)));
  return { lock: () => finish(null) };
}
