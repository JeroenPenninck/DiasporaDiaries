// Frame 2: the archive detective. The player rebuilds lives from documents and dates.
import { S } from '../../shared/strings.js';
import { showSlides } from '../../shared/slides.js';
import { mountChrome, playStop, showEnding, showEpilogue, withMatch } from '../../shared/runner.js';

const demo = S.demos.detective;
const root = document.getElementById('app');
mountChrome(demo.title);

const slides = [
  {
    kicker: demo.title,
    title: 'Case files',
    text: [
      'You are a researcher at a Sephardi archive. On your desk: boxes of poems, letters, passenger lists and congregation records.',
      'Some pages are damaged. Some dates are missing. Your task is to put the lives back together.',
    ],
  },
  {
    title: 'How it works',
    text: [
      'Each case opens with what the archive already knows. Then you restore a damaged document or put a scattered life back in order.',
      'Everything you see is documented. Where words are quoted, the source is given.',
    ],
  },
];

const FRAMES = {
  lazarus: 'Case 1: a poem with missing words, from a family of the oldest congregation in New York.',
  seixas: 'Case 2: a box of loose papers about one minister\'s life. The dates have fallen out of order.',
  _default: 'A new file arrives on your desk.',
};

async function run() {
  await showSlides(root, slides);
  const ids = withMatch(['lazarus', 'seixas']);
  let points = 0;
  for (const [i, id] of ids.entries()) {
    points += await playStop(root, id, { n: i + 1, total: ids.length, frame: FRAMES[id] || FRAMES._default });
  }
  await showEpilogue(root);
  showEnding(root, {
    figureIds: ids,
    points,
    demo: demo.title,
    extraNote: 'Cases closed. Many more files are waiting in the Sephardi Spaces archive.',
  });
}

run();
