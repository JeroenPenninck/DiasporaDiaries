// Document puzzle: restore the missing words of a poem, letter or record.
import { S, t } from '../strings.js';
import { esc, shuffle, startTimer } from '../ui.js';

const OPTION_COUNT = { easy: 1, medium: 2, scholar: 4 };

export function playDocument(container, figure, difficulty) {
  return new Promise((resolve) => {
    const g = figure.game;
    const parts = g.text.split(/\{(\d+)\}/);
    const body = parts.map((part, i) => {
      if (i % 2 === 0) return esc(part);
      const b = g.blanks[Number(part)];
      const wrong = [...b.options, ...(difficulty === 'scholar' ? b.extra : [])].slice(0, OPTION_COUNT[difficulty]);
      const opts = shuffle([b.answer, ...wrong]);
      return `<select data-b="${part}" aria-label="Gap ${Number(part) + 1}">
        <option value="">…</option>
        ${opts.map((o) => `<option>${esc(o)}</option>`).join('')}
      </select>`;
    }).join('');

    container.innerHTML = `
      <h3>${esc(S.docTitle)} ${difficulty === 'scholar' ? '<span class="timer"></span>' : ''}</h3>
      <p>${esc(S.docIntro)}</p>
      <div class="${g.documented ? 'quote' : 'record'}">
        <span class="label">${esc(g.documented ? S.documented : S.recordNote)}</span>
        <div><strong>${esc(g.title)}</strong></div>
        <div class="doc-text">${body}</div>
        <cite>${esc(g.source)}</cite>
      </div>
      <button class="btn" data-act="check">${esc(S.docCheck)}</button>
      <p class="feedback" aria-live="polite"></p>`;

    let done = false;
    const check = (timedOut) => {
      if (done) return;
      done = true;
      stop();
      let right = 0;
      container.querySelectorAll('select').forEach((sel) => {
        const b = g.blanks[Number(sel.dataset.b)];
        const ok = sel.value === b.answer;
        if (ok) right += 1;
        sel.classList.add(ok ? 'right' : 'wrong');
        if (!ok) sel.value = b.answer;
        sel.disabled = true;
      });
      const score = Math.round((right / g.blanks.length) * 100);
      const feedback = container.querySelector('.feedback');
      feedback.className = `feedback ${right === g.blanks.length ? 'good' : 'bad'}`;
      feedback.textContent = `${timedOut ? `${S.timeUp} ` : ''}${t(S.docResult, { right, total: g.blanks.length })} ${t(S.points, { n: score })}`;
      container.querySelector('[data-act="check"]').disabled = true;
      resolve({ score, max: 100 });
    };
    const stop = difficulty === 'scholar'
      ? startTimer(container.querySelector('.timer'), 60, () => check(true))
      : () => {};
    container.querySelector('[data-act="check"]').addEventListener('click', () => check(false));
  });
}
