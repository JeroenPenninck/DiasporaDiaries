// The bar along the bottom of the road prototype on phones: it holds the way on, whichever button is
// the main one, so nobody has to scroll to find it (user, 2026-12-28). The button itself moves to
// the bar and back; it is never copied.
export const BAR = {
  phones: '(max-width: 48rem), (max-height: 30rem) and (pointer: coarse)', // a phone, also held sideways
  deafMs: 500, // a tap this soon after the screen changed was meant for the screen before
  room: 12, // px between the answer and the bar
  waitMs: 350, // the player first sees which answer was right, then the page moves
  moveMs: 600,
};

const app = document.getElementById('app');
const phones = matchMedia(BAR.phones);
const bar = document.createElement('div');
bar.className = 'way-on';
bar.hidden = true;
app.after(bar);

let held = null; // the button in the bar, and the mark it left behind on the page
let since = 0;

function release() {
  if (!held) return;
  const { button, mark } = held;
  if (mark.isConnected) mark.replaceWith(button); else button.remove();
  held = null;
}

function settle() {
  const button = phones.matches ? app.querySelector('.btn.primary') : null;
  if (held && !button && held.mark.isConnected && phones.matches) return; // still the same screen
  const focused = document.activeElement;
  release();
  if (button) {
    const mark = document.createComment('the way on');
    button.replaceWith(mark);
    bar.append(button);
    held = { button, mark };
    since = performance.now();
  }
  bar.hidden = !button;
  document.body.classList.toggle('has-way-on', !bar.hidden);
  // Moving a button takes the focus off it.
  if (focused?.matches?.('.btn.primary') && focused.isConnected) focused.focus({ preventScroll: true });
  measure();
}

const measure = () => document.documentElement.style.setProperty('--way-on', `${bar.offsetHeight}px`);

// Runs after a screen is complete, with its buttons wired.
new MutationObserver(settle).observe(app, { childList: true, subtree: true });
phones.addEventListener('change', settle);
new ResizeObserver(measure).observe(bar);
bar.addEventListener('click', (e) => {
  if (!e.isTrusted || !e.detail || performance.now() - since >= BAR.deafMs) return; // detail 0: a keyboard
  e.preventDefault();
  e.stopImmediatePropagation();
}, true);

/**
 * How far the page moves after an answer, in px: `line` just far enough to read the answer line,
 * `more` also shows "Tell me more", `whole` far enough for the whole answer card, `quarter` a quarter of the screen, `off` not at all.
 * Never so far that the start of the answer leaves the screen.
 */
export function scrollAmount(how, { top, line, more, whole, view }) {
  const wanted = { line: line + BAR.room - view, more: more + BAR.room - view, whole: whole + BAR.room - view, quarter: view / 4, off: 0 }[how];
  return Math.round(Math.max(0, Math.min(wanted, top - BAR.room)));
}

/** Move gently to the answer. Any touch of the player's own stops it. Returns false when there is no bar. */
export function moveToAnswer(reveal, how) {
  if (!phones.matches) return false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stopped = false;
  const stop = () => { stopped = true; };
  const events = ['touchstart', 'wheel', 'keydown'];
  setTimeout(() => {
    if (!reveal.isConnected) return;
    events.forEach((name) => addEventListener(name, stop, { once: true, passive: true }));
    const from = scrollY;
    const bottom = (sel) => reveal.querySelector(sel).getBoundingClientRect().bottom;
    const by = scrollAmount(how, {
      top: reveal.getBoundingClientRect().top, line: bottom('.reveal-text'), more: bottom('.more-btn'),
      whole: reveal.getBoundingClientRect().bottom, view: innerHeight - bar.offsetHeight,
    });
    const start = performance.now();
    const step = (now) => {
      const x = calm ? 1 : Math.min(1, Math.max(0, now - start) / BAR.moveMs);
      if (!stopped && reveal.isConnected) scrollTo({ top: from + by * (x * x * (3 - 2 * x)), behavior: 'instant' });
      if (x < 1 && !stopped && reveal.isConnected) requestAnimationFrame(step);
      else events.forEach((name) => removeEventListener(name, stop));
    };
    requestAnimationFrame(step);
  }, calm ? 0 : BAR.waitMs);
  return true;
}
