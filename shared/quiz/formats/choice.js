// Multiple choice: large buttons in random order (three, or four in two columns). `answer` is the
// index of the right option, or a list of indexes when more than one is right (a trick question
// where every pick counts). `fixedOrder: true` keeps the options in the order written.
import { esc, shuffle } from '../../ui.js';

export function renderChoice(q, slot, onAnswer) {
  const right = [].concat(q.answer);
  const options = q.options.map((text, i) => ({ text, i }));
  const order = q.fixedOrder ? options : shuffle(options);
  slot.innerHTML = `<div class="answers${q.options.length === 4 ? ' two' : ''}">${order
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
      if (right.includes(i)) b.classList.add('right');
      else if (i === picked) b.classList.add('missed');
    });
    onAnswer({ correct: right.includes(picked) });
  };
  buttons.forEach((b) => b.addEventListener('click', () => finish(Number(b.dataset.i))));
  return { lock: () => finish(-1) };
}
