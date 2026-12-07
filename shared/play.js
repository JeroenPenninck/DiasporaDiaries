// One playthrough: the chosen life in the chosen game modes, then the ending.
import { S } from './strings.js';
import { GAME_MODES, figureById } from './data/figures.js';
import { mountChrome, playLife, showEnding } from './runner.js';

const params = new URLSearchParams(location.search);
const character = params.get('character');
// games=route,document (older links used game=route); always played in the fixed order.
const wanted = (params.get('games') || params.get('game') || '').split(',');
const modes = GAME_MODES.filter((m) => wanted.includes(m));

if (!figureById(character) || !modes.length) {
  location.replace('index.html');
} else {
  const root = document.getElementById('app');
  mountChrome('play');
  document.title = `${figureById(character).name} · ${S.gameTitle}`;
  (async () => {
    const points = await playLife(root, character, modes);
    showEnding(root, { figureId: character, modes, points, againHref: `play.html${location.search}` });
  })();
}
