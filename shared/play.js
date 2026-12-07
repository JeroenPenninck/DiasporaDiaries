// One playthrough: the chosen life in the chosen game mode, then the ending.
import { S } from './strings.js';
import { GAME_MODES, figureById } from './data/figures.js';
import { mountChrome, playStop, showEnding } from './runner.js';

const params = new URLSearchParams(location.search);
const character = params.get('character');
const game = params.get('game');

if (!figureById(character) || !GAME_MODES.includes(game)) {
  location.replace('index.html');
} else {
  const root = document.getElementById('app');
  mountChrome('play');
  document.title = `${figureById(character).name} · ${S.gameTitle}`;
  (async () => {
    const points = await playStop(root, character, { mode: game });
    showEnding(root, { figureId: character, points, againHref: `play.html${location.search}` });
  })();
}
