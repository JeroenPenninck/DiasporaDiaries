// Everything the player enters stays in this browser (localStorage) and can be wiped with forgetMe().
const KEYS = {
  player: 'dd.player',
  match: 'dd.match',
  difficulty: 'dd.difficulty',
  rotation: 'dd.rotation',
};

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or storage disabled: the game still works, it just forgets.
  }
}

export const DIFFICULTIES = ['easy', 'medium', 'scholar'];

export function getPlayer() { return read(KEYS.player); }
export function setPlayer(player) { write(KEYS.player, player); }

export function getMatch() { return read(KEYS.match); }
export function setMatch(match) { write(KEYS.match, match); }
export function clearMatch() { localStorage.removeItem(KEYS.match); }

export function getDifficulty() {
  const d = read(KEYS.difficulty);
  return DIFFICULTIES.includes(d) ? d : 'medium';
}
export function setDifficulty(d) {
  if (DIFFICULTIES.includes(d)) write(KEYS.difficulty, d);
}

// A counter that makes repeat visitors from the same place meet different figures.
export function nextRotation() {
  const n = (read(KEYS.rotation) || 0) + 1;
  write(KEYS.rotation, n);
  return n;
}

export function forgetMe() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
