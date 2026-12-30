/**
 * Which version does the front page start? `asked` is ?dev in the address (null when absent), `kept`
 * what this browser remembers. Returns 'new', 'old' (the game, with the switch) or null (the game).
 */
export function devMode(asked, kept) {
  const known = (x) => (x === 'new' || x === 'old' ? x : null);
  if (asked === null) return known(kept);
  if (asked === 'off') return null;
  return known(asked) || known(kept) || 'old';
}
