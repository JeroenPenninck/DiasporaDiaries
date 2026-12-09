// Quick order: tap the cards in the order they happened. Years stay hidden until the answer.
import { esc, shuffle } from '../../ui.js';
import { S } from '../../strings.js';

export function renderOrder(q, slot, onAnswer) {
  let cards = shuffle(q.cards.map((c, i) => ({ ...c, i })));
  // Never start in the right order.
  if (cards.every((c, n) => c.i === n)) cards = [...cards.slice(1), cards[0]];
  const picked = [];
  let done = false;
  slot.innerHTML = `<p class="note">${esc(S.quiz.orderHelp)}</p>
    <ol class="order-cards">${cards.map((c) => `<li><button type="button" class="order-card" data-i="${c.i}">
      <span class="num" aria-hidden="true"></span><span class="txt">${esc(c.text)}</span><span class="year"></span>
    </button></li>`).join('')}</ol>
    <button type="button" class="link-btn undo" hidden>${esc(S.quiz.orderUndo)}</button>`;
  const buttons = [...slot.querySelectorAll('.order-card')];
  const undo = slot.querySelector('.undo');
  const paint = () => {
    buttons.forEach((b) => {
      const pos = picked.indexOf(Number(b.dataset.i));
      b.querySelector('.num').textContent = pos >= 0 ? pos + 1 : '';
      b.classList.toggle('chosen', pos >= 0);
      b.setAttribute('aria-pressed', pos >= 0 ? 'true' : 'false');
    });
    undo.hidden = done || picked.length === 0;
  };
  const finish = () => {
    done = true;
    const correct = picked.length === q.cards.length && picked.every((v, n) => v === n);
    buttons.forEach((b) => {
      const i = Number(b.dataset.i);
      b.disabled = true;
      b.querySelector('.num').textContent = i + 1;
      b.querySelector('.year').textContent = q.cards[i].year;
      b.classList.add(picked.indexOf(i) === i ? 'right' : 'missed');
    });
    // Show the cards in the right order.
    const list = slot.querySelector('.order-cards');
    [...list.children].sort((a, b) => Number(a.firstElementChild.dataset.i) - Number(b.firstElementChild.dataset.i))
      .forEach((li) => list.append(li));
    paint();
    onAnswer({ correct });
  };
  buttons.forEach((b) => b.addEventListener('click', () => {
    if (done) return;
    const i = Number(b.dataset.i);
    if (picked.includes(i)) return;
    picked.push(i);
    paint();
    if (picked.length === q.cards.length) finish();
  }));
  undo.addEventListener('click', () => { picked.pop(); paint(); });
  return { lock: () => { if (!done) finish(); } };
}
