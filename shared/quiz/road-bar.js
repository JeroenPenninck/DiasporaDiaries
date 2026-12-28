// The bar along the bottom of the road prototype on phones: it holds the way on, whichever button is
// the main one, so nobody has to scroll to find it (user, 2026-12-28). The button itself moves to
// the bar and back; it is never copied. "Next" stays on the card:
// after a question, on "Did you know?" and on the slides.
const BAR = {
  phones: '(max-width: 48rem), (max-height: 30rem) and (pointer: coarse)', // a phone, also held sideways
  deafMs: 500, // a tap this soon after the screen changed was meant for the screen before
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
  const button = phones.matches ? app.querySelector('.screen:not(.question, .dyk, .intro) .btn.primary') : null;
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

// The top line gets a background of its own once something slides under it.
const scrolled = () => document.body.classList.toggle('scrolled', scrollY > 4);
addEventListener('scroll', scrolled, { passive: true });

// Runs after a screen is complete, with its buttons wired.
new MutationObserver(settle).observe(app, { childList: true, subtree: true });
phones.addEventListener('change', settle);
new ResizeObserver(measure).observe(bar);
bar.addEventListener('click', (e) => {
  if (!e.isTrusted || !e.detail || performance.now() - since >= BAR.deafMs) return; // detail 0: a keyboard
  e.preventDefault();
  e.stopImmediatePropagation();
}, true);
