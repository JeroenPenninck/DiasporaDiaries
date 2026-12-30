// Developer mode, switched on in the menu and remembered in this browser (user, 2026-12-30).
// null: off, everyone gets the game; 'on': the game with the developer's panel; 'old': the old version.
const KEY = 'dd.developer';

export function devMode() {
  try {
    const kept = localStorage.getItem(KEY);
    return kept === 'on' || kept === 'old' ? kept : null;
  } catch { return null; }
}

export function setDevMode(mode) {
  try { if (mode) localStorage.setItem(KEY, mode); else localStorage.removeItem(KEY); } catch { /* not kept */ }
}

/** An embedded game is only the game: no developer mode there. */
export const devAllowed = () => !new URLSearchParams(globalThis.location?.search).has('embed');
