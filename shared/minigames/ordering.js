// Life-story ordering: put the events of a life from first to last.
import { S, t } from '../strings.js';
import { esc, shuffle, startTimer } from '../ui.js';

export function playOrdering(container, figure, difficulty) {
  return new Promise((resolve) => {
    const correct = figure.game.events;
    let items = shuffle(correct);
    // Make sure the puzzle never starts solved.
    while (items.every((e, i) => e === correct[i])) items = shuffle(correct);
    const showYears = difficulty === 'easy';

    container.innerHTML = `
      <h3>${esc(S.orderTitle)} ${difficulty === 'scholar' ? '<span class="timer"></span>' : ''}</h3>
      <p>${esc(t(S.orderIntro, { figure: figure.short }))}</p>
      <ol class="order"></ol>
      <button class="btn" data-act="check">${esc(S.orderCheck)}</button>
      <p class="feedback" aria-live="polite"></p>`;
    const list = container.querySelector('ol');
    const feedback = container.querySelector('.feedback');
    let locked = false;

    const render = (marks) => {
      list.innerHTML = items.map((e, i) => `
        <li class="${marks ? (marks[i] ? 'right' : 'wrong') : ''}">
          ${showYears || marks ? `<span class="yr">${e.year}</span>` : ''}
          <span class="txt">${esc(e.text)}</span>
          ${locked ? '' : `
            <button data-i="${i}" data-dir="-1" aria-label="${esc(S.up)}" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button data-i="${i}" data-dir="1" aria-label="${esc(S.down)}" ${i === items.length - 1 ? 'disabled' : ''}>↓</button>`}
        </li>`).join('');
    };
    render();

    list.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || locked) return;
      const i = Number(b.dataset.i);
      const j = i + Number(b.dataset.dir);
      [items[i], items[j]] = [items[j], items[i]];
      render();
      list.querySelector(`button[data-i="${j}"][data-dir="${b.dataset.dir}"]`)?.focus()
        || list.querySelector(`button[data-i="${j}"]`)?.focus();
    });

    const check = (timedOut) => {
      if (locked) return;
      locked = true;
      stop();
      const marks = items.map((e, i) => e === correct[i]);
      const right = marks.filter(Boolean).length;
      render(marks);
      const score = Math.round((right / correct.length) * 100);
      setTimeout(() => {
        items = [...correct];
        render(items.map(() => true));
      }, 1800);
      container.querySelector('[data-act="check"]').disabled = true;
      feedback.className = `feedback ${right === correct.length ? 'good' : 'bad'}`;
      feedback.textContent = `${timedOut ? `${S.timeUp} ` : ''}${t(S.orderResult, { right, total: correct.length })} ${t(S.points, { n: score })}`;
      resolve({ score, max: 100 });
    };
    const stop = difficulty === 'scholar'
      ? startTimer(container.querySelector('.timer'), 75, () => check(true))
      : () => {};
    container.querySelector('[data-act="check"]').addEventListener('click', () => check(false));
  });
}
