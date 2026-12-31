// Who am I?: clues about one person come one at a time, from hard to easy. The names are there from
// the start, so the player can guess as soon as they dare. `clues` [strings], `options` [names],
// `answer` the index of the right one. Clues are documented facts, never invented speech.
import { esc, shuffle, el } from '../../ui.js';
import { S, t } from '../../strings.js';

export function renderWhoAmI(q, slot, onAnswer) {
  const Q = S.quiz;
  const order = shuffle(q.options.map((text, i) => ({ text, i })));
  slot.innerHTML = `
    <ol class="clues" aria-live="polite"></ol>
    <button type="button" class="btn ghost next-clue"></button>
    <p class="note guess-note">${esc(Q.guessNow)}</p>
    <div class="answers two">${order.map((o) => `<button type="button" class="answer" data-i="${o.i}">${esc(o.text)}</button>`).join('')}</div>`;
  const list = slot.querySelector('.clues');
  const more = slot.querySelector('.next-clue');
  const buttons = [...slot.querySelectorAll('.answer')];
  let shown = 0;
  let done = false;
  const addClue = () => {
    list.append(el(`<li>${esc(q.clues[shown])}</li>`));
    shown += 1;
    more.hidden = shown === q.clues.length;
    more.textContent = t(Q.nextClue, { n: shown + 1, total: q.clues.length });
  };
  const finish = (picked) => {
    if (done) return;
    done = true;
    const used = shown;
    while (shown < q.clues.length) addClue();
    more.hidden = true;
    slot.querySelector('.guess-note').textContent = picked === q.answer ? t(used === 1 ? Q.cluesUsedOne : Q.cluesUsed, { n: used }) : '';
    buttons.forEach((b) => {
      b.disabled = true;
      const i = Number(b.dataset.i);
      if (i === q.answer) b.classList.add('right');
      else if (i === picked) b.classList.add('missed');
    });
    onAnswer({ correct: picked === q.answer });
  };
  addClue();
  more.addEventListener('click', () => {
    addClue();
    if (more.hidden) buttons[0].focus({ preventScroll: true });
  });
  buttons.forEach((b) => b.addEventListener('click', () => finish(Number(b.dataset.i))));
  return { lock: () => finish(-1) };
}
