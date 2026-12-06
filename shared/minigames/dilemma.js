// Choices and dilemmas: choose for yourself, then guess what the real person did.
import { S, t } from '../strings.js';
import { esc, startTimer } from '../ui.js';

export function playDilemma(container, figure, difficulty) {
  return new Promise((resolve) => {
    const g = figure.game;
    const buttons = () => g.options.map((o, i) => `<button class="choice" data-i="${i}">${esc(o.text)}</button>`).join('');
    container.innerHTML = `
      <h3>${esc(S.dilemmaTitle)} ${difficulty === 'scholar' ? '<span class="timer"></span>' : ''}</h3>
      <div class="record"><span class="label">${esc(S.narrator)}</span><div>${esc(g.situation)}</div></div>
      <p><strong>${esc(S.dilemmaYou)}</strong></p>
      <div class="choices" data-step="1">${buttons()}</div>
      <div class="step2" hidden>
        <p><strong>${esc(t(S.dilemmaActual, { figure: figure.short }))}</strong></p>
        ${difficulty === 'easy' ? `<p class="hint">${esc(`${S.hintPrefix} ${g.hint}`)}</p>` : ''}
        <div class="choices" data-step="2">${buttons()}</div>
      </div>
      <div class="outcome" hidden></div>`;

    const step1 = container.querySelector('[data-step="1"]');
    const step2 = container.querySelector('[data-step="2"]');
    let stop = () => {};
    let done = false;

    step1.addEventListener('click', (e) => {
      const b = e.target.closest('.choice');
      if (!b) return;
      step1.querySelectorAll('.choice').forEach((c) => { c.disabled = true; });
      b.classList.add('picked');
      container.querySelector('.step2').hidden = false;
      step2.querySelector('.choice').focus();
      if (difficulty === 'scholar') {
        stop = startTimer(container.querySelector('.timer'), 30, () => answer(-1));
      }
    });

    const answer = (i) => {
      if (done) return;
      done = true;
      stop();
      const right = i === g.actual;
      step2.querySelectorAll('.choice').forEach((c, j) => {
        c.disabled = true;
        if (j === g.actual) c.classList.add('right');
        else if (j === i) c.classList.add('wrong');
      });
      const score = right ? 100 : 0;
      const out = container.querySelector('.outcome');
      out.hidden = false;
      out.innerHTML = `
        <p class="feedback ${right ? 'good' : 'bad'}">${esc(i === -1 ? S.timeUp : right ? S.right : S.wrong)} ${esc(t(S.points, { n: score }))}</p>
        <div class="record"><span class="label">${esc(S.whatHappened)}</span><div>${esc(g.outcome)}</div></div>`;
      resolve({ score, max: 100 });
    };
    step2.addEventListener('click', (e) => {
      const b = e.target.closest('.choice');
      if (b) answer(Number(b.dataset.i));
    });
  });
}
