// Starts the game on the front page. A developer can switch between the game as players see it and
// the new version with the road, on the same page:
//   index.html?dev       shows the switch and remembers it in this browser
//   index.html?dev=new   the same, with the new version on (?dev=old: off)
//   index.html?dev=off   hides the switch again
// Without it nothing changes: every other visitor gets the game. Each version keeps its own progress.
import { devMode } from './dev-mode.js';

const KEY = 'dd.dev';
const params = new URLSearchParams(location.search);
let kept = null;
try { kept = localStorage.getItem(KEY); } catch { /* no storage: the address decides */ }
const mode = params.has('embed') ? null : devMode(params.get('dev'), kept);
const keep = (value) => {
  try { if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY); } catch { /* not kept */ }
};
if (params.has('dev')) keep(mode);

if (mode === 'new') {
  document.title += ' (new version)';
  document.body.classList.add('road-page');
  const panel = document.createElement('aside');
  panel.className = 'proto';
  panel.id = 'proto';
  panel.setAttribute('aria-label', 'Developer options');
  document.body.append(panel);
  await new Promise((done) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('./road.css', import.meta.url);
    css.onload = done;
    css.onerror = done;
    document.head.append(css);
  });
  await import('./road-demo.js');
  panel.append(toggle(true));
} else {
  await import('./main.js');
  if (mode === 'old') document.body.append(toggle(false));
}

/** Plain on purpose, so it never passes for a part of the game. */
function toggle(on) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dev-switch';
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-checked', String(on));
  b.textContent = `New version: ${on ? 'on' : 'off'}`;
  b.style.cssText = `font: 14px/1.4 system-ui, sans-serif; color: ${on ? '#fff' : '#16181d'}; background: ${on ? '#1a5fd0' : '#fff'};
    border: 1px solid #70757f; border-radius: .4rem; padding: .45rem .7rem; cursor: pointer; align-self: flex-start;
    ${on ? '' : 'position: fixed; left: .6rem; bottom: 1.1rem; z-index: 30;'}`;
  b.addEventListener('click', () => {
    const next = on ? 'old' : 'new';
    keep(next);
    location.href = `${location.pathname}?dev=${next}`;
  });
  return b;
}
