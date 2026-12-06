// Frame 1: the traveling heirloom. An imagined object links real lives.
import { S } from '../../shared/strings.js';
import { showSlides } from '../../shared/slides.js';
import { mountChrome, playStop, showEnding, showEpilogue, withMatch } from '../../shared/runner.js';

const demo = S.demos.heirloom;
const root = document.getElementById('app');
mountChrome(demo.title);

const slides = [
  {
    kicker: demo.title,
    title: 'One book, many hands',
    text: [
      'Ferrara, 1553. A printer finishes a Spanish translation of the Hebrew Bible, made for families who had lived for generations as Christians and were returning to Judaism.',
      'In this demo we follow one imagined copy of that book as it passes from hand to hand.',
    ],
  },
  {
    title: 'An imagined thread, real lives',
    text: [
      'The book\'s journey is our invention: a way to connect stories. The people who hold it are real, and everything said about them comes from the historical record.',
      'At each stop, help the book\'s owner on their way.',
    ],
  },
];

const FRAMES = {
  gracia: 'Our imagined copy starts with a woman whose name appears in the dedication of one edition.',
  lopez: 'Two centuries later, in our story, the book has crossed the Atlantic to Newport, Rhode Island.',
  _default: 'In our story, the book passes into new hands.',
};

async function run() {
  await showSlides(root, slides);
  const ids = withMatch(['gracia', 'lopez']);
  let points = 0;
  for (const [i, id] of ids.entries()) {
    points += await playStop(root, id, { n: i + 1, total: ids.length, frame: FRAMES[id] || FRAMES._default });
  }
  await showEpilogue(root);
  showEnding(root, {
    figureIds: ids,
    points,
    demo: demo.title,
    extraNote: 'In our story, the book is still travelling. Where would it go next?',
  });
}

run();
