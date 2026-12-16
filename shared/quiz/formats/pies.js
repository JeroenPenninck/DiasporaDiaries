// Pie charts: a share guessed from pictures, with the number beside each (Arabic numerals).
// `options` [percentages 0-100], `answer` the index of the right one.
import { shuffle } from '../../ui.js';

// A small pie for a share (0-100), drawn with one SVG circle: the circumference is 100, so the
// dash length is the percentage.
function pie(percent) {
  const r = 15.915;
  return `<svg class="pie" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="${r}" class="pie-rest"/>
    <circle cx="32" cy="32" r="${r}" class="pie-part" stroke-dasharray="${percent} ${100 - percent}" stroke-dashoffset="25"/>
    <circle cx="32" cy="32" r="31" class="pie-ring"/>
  </svg>`;
}

export function renderPies(q, slot, onAnswer) {
  const order = shuffle(q.options.map((n, i) => ({ n, i })));
  slot.innerHTML = `<div class="answers pies">${order.map((o) => `
    <button type="button" class="answer pie-answer" data-i="${o.i}">${pie(o.n)}<span class="pie-label">${o.n}%</span></button>`).join('')}</div>`;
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
