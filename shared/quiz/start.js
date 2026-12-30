// Starts the game on the front page. With Developer mode on (in the menu, see dev-mode.js) a button
// switches to the new version with the road, on the same page. Each version keeps its own progress.
import { devAllowed, devMode, setDevMode } from './dev-mode.js';

const isNew = devAllowed() && devMode() === 'new';
let panel = document.body;

if (isNew) {
  document.title += ' (new version)';
  document.body.classList.add('road-page');
  panel = document.createElement('aside');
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
} else await import('./main.js');

/** Plain on purpose, so it never passes for a part of the game. */
function versionButton() {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dev-switch';
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-checked', String(isNew));
  b.textContent = `New version: ${isNew ? 'on' : 'off'}`;
  b.style.cssText = `font: 14px/1.4 system-ui, sans-serif; color: ${isNew ? '#fff' : '#16181d'}; background: ${isNew ? '#1a5fd0' : '#fff'};
    border: 1px solid #70757f; border-radius: .4rem; padding: .45rem .7rem; cursor: pointer; align-self: flex-start;
    ${isNew ? '' : 'position: fixed; left: .6rem; bottom: 1.1rem; z-index: 30;'}`;
  b.addEventListener('click', () => restart(isNew ? 'old' : 'new'));
  return b;
}

function restart(mode) {
  setDevMode(mode);
  location.href = location.pathname;
}

const button = versionButton();
if (devAllowed() && devMode()) panel.append(button);

document.addEventListener('change', (e) => {
  if (e.target.name !== 'dev') return;
  // Off means back to the game that everyone gets.
  if (!e.target.checked && isNew) { restart(null); return; }
  setDevMode(e.target.checked ? 'old' : null);
  if (e.target.checked) panel.append(button); else button.remove();
});
