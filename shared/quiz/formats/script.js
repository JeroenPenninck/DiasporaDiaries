// Crack the script: a few words in Hebrew letters and a key. The player reads from right to left and
// taps each letter's sound in the key; the words then appear in Latin letters. A wrong tap costs
// nothing. The answer that counts is what the words mean.
// `script` [[key ids of one word, in reading order], ...]; `key` [{ id, he, name, la }];
// `ask` the question about the meaning; `options` [strings], `answer` (index).
import { esc, shuffle } from '../../ui.js';
import { S, t } from '../../strings.js';

export function renderScript(q, slot, onAnswer) {
  const Q = S.quiz;
  const byId = Object.fromEntries(q.key.map((k) => [k.id, k]));
  const letters = q.script.flat();
  const order = shuffle(q.options.map((text, i) => ({ text, i })));
  let n = -1;
  const word = (ids) => `<span class="script-word">${ids.map((id) => {
    n += 1;
    return `<span class="script-letter" data-n="${n}">${esc(byId[id].he)}</span>`;
  }).join('')}</span>`;
  slot.innerHTML = `
    <p class="script-line" dir="rtl" lang="lad" aria-hidden="true">${q.script.map(word).join(' ')}</p>
    <p class="script-out"></p>
    <p class="note script-help" aria-live="polite"></p>
    <div class="script-key" role="group" aria-label="${esc(Q.scriptKey)}">${shuffle(q.key).map((k) => `
      <button type="button" class="answer small key-btn" data-id="${k.id}" aria-label="${esc(`${k.name}: ${k.la}`)}"><span class="key-he" lang="he">${esc(k.he)}</span><span class="key-la">${esc(k.la)}</span></button>`).join('')}</div>
    <div class="script-ask" hidden><p class="script-question" tabindex="-1">${esc(q.ask)}</p>
      <div class="answers">${order.map((o) => `<button type="button" class="answer" data-i="${o.i}">${esc(o.text)}</button>`).join('')}</div></div>`;
  const out = slot.querySelector('.script-out');
  const help = slot.querySelector('.script-help');
  const key = slot.querySelector('.script-key');
  const ask = slot.querySelector('.script-ask');
  const answers = [...ask.querySelectorAll('.answer')];
  let at = 0;
  let done = false;

  // The decoded words, in Latin letters and from left to right, with a line for what is still to come.
  const paint = () => {
    let i = 0;
    out.textContent = q.script.map((ids) => ids.map((id) => (i++ < at ? byId[id].la : '·')).join('')).join(' ');
    slot.querySelectorAll('.script-letter').forEach((s) => {
      s.classList.toggle('past', Number(s.dataset.n) < at);
      s.classList.toggle('now', Number(s.dataset.n) === at);
    });
  };
  const say = (wrong) => {
    const next = byId[letters[at]];
    help.textContent = `${wrong ? `${Q.scriptAgain} ` : ''}${t(Q.scriptFind, { n: at + 1, total: letters.length, name: next.name })}`;
  };
  const decoded = () => {
    at = letters.length;
    paint();
    key.hidden = true;
    help.textContent = '';
    ask.hidden = false;
  };
  const finish = (picked) => {
    if (done) return;
    done = true;
    if (at < letters.length) decoded();
    answers.forEach((b) => {
      b.disabled = true;
      const i = Number(b.dataset.i);
      if (i === q.answer) b.classList.add('right');
      else if (i === picked) b.classList.add('missed');
    });
    onAnswer({ correct: picked === q.answer });
  };
  key.addEventListener('click', (e) => {
    const b = e.target.closest('.key-btn');
    if (!b || done) return;
    const right = b.dataset.id === letters[at];
    if (right) at += 1;
    if (at === letters.length) { decoded(); ask.querySelector('.script-question').focus({ preventScroll: true }); return; }
    paint();
    say(!right);
  });
  answers.forEach((b) => b.addEventListener('click', () => finish(Number(b.dataset.i))));
  paint();
  say(false);
  return { lock: () => finish(-1) };
}
