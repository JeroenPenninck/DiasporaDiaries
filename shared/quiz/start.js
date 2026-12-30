// Starts the game on the front page. Developer mode, a switch in the menu (see dev-mode.js), adds a
// panel with the choices that are still open, and a button for the old version of the game (main.js).
import { devAllowed, devMode, setDevMode } from './dev-mode.js';

const isOld = devAllowed() && devMode() === 'old';
let panel = document.body;

if (isOld) {
  document.body.classList.remove('road-page');
  document.getElementById('road-css').remove();
  await import('./main.js');
} else panel = (await import('./road-demo.js')).proto;

/** Plain on purpose, so it never passes for a part of the game. */
function versionButton() {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'dev-switch';
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-checked', String(isOld));
  b.textContent = `Old version: ${isOld ? 'on' : 'off'}`;
  b.style.cssText = `font: 14px/1.4 system-ui, sans-serif; color: ${isOld ? '#fff' : '#16181d'}; background: ${isOld ? '#1a5fd0' : '#fff'};
    border: 1px solid #70757f; border-radius: .4rem; padding: .45rem .7rem; cursor: pointer; align-self: flex-start;
    ${isOld ? 'position: fixed; left: .6rem; bottom: 1.1rem; z-index: 30;' : ''}`;
  b.addEventListener('click', () => restart(isOld ? 'on' : 'old'));
  return b;
}

function restart(mode) {
  setDevMode(mode);
  location.href = location.pathname;
}

panel.append(versionButton());
const showPanel = () => { if (!isOld) document.body.append(panel); };
if (devAllowed() && devMode()) showPanel();

document.addEventListener('change', (e) => {
  if (e.target.name !== 'dev') return;
  if (e.target.checked) { setDevMode('on'); showPanel(); return; }
  // Off means back to the game that everyone gets, without other options.
  if (isOld || location.search) { restart(null); return; }
  setDevMode(null);
  panel.remove();
});
