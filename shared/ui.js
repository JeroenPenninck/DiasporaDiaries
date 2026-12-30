import { S } from './strings.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function html(strings, ...values) {
  return strings.reduce((out, s, i) => out + s + (i < values.length ? values[i] : ''), '');
}

export function el(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function draftStamp() {
  return `<span class="stamp" title="${esc(S.draftLong)}">${esc(S.draft)}</span>`;
}

export function waitForClick(button) {
  return new Promise((resolve) => button.addEventListener('click', resolve, { once: true }));
}

export function clear(root) {
  root.innerHTML = '';
  window.scrollTo({ top: 0 });
}

// Countdown used on Scholar difficulty. Returns a stop() function.
export function startTimer(target, seconds, onEnd) {
  let left = seconds;
  target.textContent = `${left}s`;
  const id = setInterval(() => {
    if (document.body.classList.contains('samples-open')) return; // temporary, see quiz/samples-tab.js
    left -= 1;
    target.textContent = `${Math.max(left, 0)}s`;
    if (left <= 0) {
      clearInterval(id);
      onEnd();
    }
  }, 1000);
  return () => clearInterval(id);
}
