// One playthrough: story-mode intro, the chosen life in the chosen game mode, epilogue, ending.
import { S } from './strings.js';
import { GAME_MODES, figureById } from './data/figures.js';
import { showSlides } from './slides.js';
import { mountChrome, playStop, showEnding, showEpilogue } from './runner.js';

const params = new URLSearchParams(location.search);
const character = params.get('character');
const story = params.get('story');
const game = params.get('game');

if (!figureById(character) || !S.stories[story] || !GAME_MODES.includes(game)) {
  location.replace('index.html');
} else {
  const root = document.getElementById('app');
  const figure = figureById(character);
  mountChrome('play');
  document.title = `${figure.name} · ${S.gameTitle}`;
  (async () => {
    const slides = S.stories[story].slides.map((s, i) => (i === 0 ? { kicker: S.stories[story].title, ...s } : s));
    await showSlides(root, slides);
    const points = await playStop(root, character, { mode: game, story });
    await showEpilogue(root);
    showEnding(root, { figureId: character, points, againHref: `play.html${location.search}` });
  })();
}
