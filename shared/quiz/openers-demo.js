// Opener examples (openers.html): four kinds of first question, for the user to choose from.
// A demo page, not linked from the game. Facts are drafts with their sources; images and sound
// load from Wikimedia Commons until a chosen example gets its files stored with the game.
import { esc, shuffle, draftStamp } from '../ui.js';
import { emblem } from './emblems.js';
import { normalizeName } from '../matching.js';
import { questionById } from './data/questions.js';
import { renderChoice } from './formats/choice.js';
import { renderMyth } from './formats/myth.js';
import { renderOrder } from './formats/order.js';

const FORMATS = { choice: renderChoice, myth: renderMyth, order: renderOrder };
const COMMONS = 'https://commons.wikimedia.org/wiki/';
const filePath = (file, width = 500) => `${COMMONS}Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
const app = document.getElementById('app');
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ------------------------------------------------------------------ shared screen parts

function screen({ hook, prompt, top = '', emblemName = 'star' }) {
  app.innerHTML = `
    <section class="screen question">
      <article class="q-card">
        ${draftStamp()}
        ${top || `<div class="q-emblem">${emblem(emblemName)}</div>`}
        <p class="kicker">${esc(hook)}</p>
        <h1 class="prompt">${esc(prompt)}</h1>
        <div class="fmt"></div>
      </article>
      <div class="reveal" hidden aria-live="polite"></div>
    </section>`;
  return app.firstElementChild;
}

function showReveal(root, { correct, text, more, sources = [], again }) {
  const reveal = root.querySelector('.reveal');
  reveal.innerHTML = `
    <p class="feedback ${correct ? 'good' : 'soft'}"><span>${esc(correct ? pick(['Spot on.', 'Exactly.', 'Well spotted.']) : pick(['Good guess. Here\'s the twist…', 'Not quite. In fact…']))}</span></p>
    <div class="reveal-body"><p class="reveal-text">${esc(text)}</p></div>
    ${more ? `<p class="demo-more">${esc(more)}</p>` : ''}
    ${sources.length ? `<ul class="demo-sources">${sources.map((s) => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)}</li>`).join('')}</ul>` : ''}
    <div class="reveal-actions"><button type="button" class="btn primary again-btn">Try it again</button></div>`;
  reveal.hidden = false;
  root.querySelector('.q-card').classList.add('answered');
  root.classList.add('answered');
  reveal.querySelector('.again-btn').addEventListener('click', again);
  reveal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ------------------------------------------------------------------ 1. a shocking number

const SALONICA_SOURCE = { label: 'Wikipedia, "History of the Jews in Thessaloniki" (citing Gilles Veinstein)', url: 'https://en.wikipedia.org/wiki/History_of_the_Jews_in_Thessaloniki' };

function showNumber() {
  const q = {
    options: ['About one in ten', 'About one in three', 'More than two in three'],
    answer: 2,
  };
  const root = screen({
    hook: 'Guess the size.',
    prompt: 'In 1613, what share of the people of Salonica, today Thessaloniki in Greece, were Jewish?',
    emblemName: 'ship',
  });
  renderChoice(q, root.querySelector('.fmt'), ({ correct }) => showReveal(root, {
    correct,
    text: 'More than two in three: 68%. Most were Sephardi exiles from Spain and Portugal and their descendants.',
    more: 'The exiles began arriving after 1492. By 1519 Jews were already 56% of the city, and by 1613 68%. Shipping and business in the port stopped on Saturdays, the Jewish Sabbath.',
    sources: [SALONICA_SOURCE],
    again: showNumber,
  }));
}

// ------------------------------------------------------------------ 2. a puzzle that looks wrong

const BOOKS = [
  {
    id: 'polyglot',
    file: 'Complutensian_Polyglot_Bible_-_Genesis_1.1.png',
    label: 'Book 1',
    caption: 'Complutensian Polyglot Bible, Alcalá, 1510s: a Catholic Bible with Hebrew, Greek and Latin side by side.',
  },
  {
    id: 'yusuf',
    file: 'Poema_de_Yusuf.jpg',
    label: 'Book 2',
    caption: 'Poema de Yuçuf: a Muslim poem in Spanish, written in Arabic letters (aljamiado).',
  },
  {
    id: 'ferrara',
    file: 'Ferrara_Bible.jpg',
    label: 'Book 3',
    caption: 'Ferrara Bible, 1553: the Hebrew Bible in Spanish, printed for Jews by Abraham Usque and Yom-Tob Athias.',
  },
];

function showPuzzle() {
  const root = screen({
    hook: 'Look closely.',
    prompt: 'Three old books from the Spanish-speaking world. Which one was made for Jews?',
    emblemName: 'book',
  });
  const books = shuffle(BOOKS).map((b, i) => ({ ...b, label: `Book ${i + 1}` }));
  const slot = root.querySelector('.fmt');
  slot.innerHTML = `<div class="tiles">${books.map((b) => `
    <button type="button" class="tile" data-id="${b.id}">
      <img src="${esc(filePath(b.file, 400))}" alt="${esc(b.label)}" loading="lazy">
      <span class="tile-label">${esc(b.label)}</span>
      <span class="tile-caption" hidden>${esc(b.caption)}</span>
    </button>`).join('')}</div>`;
  const tiles = [...slot.querySelectorAll('.tile')];
  tiles.forEach((t) => t.addEventListener('click', () => {
    const correct = t.dataset.id === 'ferrara';
    tiles.forEach((x) => {
      x.disabled = true;
      x.querySelector('.tile-caption').hidden = false;
      if (x.dataset.id === 'ferrara') x.classList.add('right');
      else if (x === t) x.classList.add('missed');
    });
    showReveal(root, {
      correct,
      text: 'The one in plain Spanish. The Hebrew-looking page is a Catholic Bible, and the Arabic-looking page is Spanish too, written by Muslims.',
      more: 'The Ferrara Bible (1553) put the Hebrew Bible into Spanish, word for word, for former conversos returning to Judaism. The Complutensian Polyglot, a Catholic Bible printed at Alcalá in the 1510s for Cardinal Cisneros, set Hebrew, Greek and Latin side by side. The Poema de Yuçuf is aljamiado: Spanish written in Arabic letters by Muslims in Spain.',
      sources: [
        { label: 'Wikimedia Commons, "Ferrara Bible" (Jewish Museum Amsterdam; public domain)', url: `${COMMONS}File:Ferrara_Bible.jpg` },
        { label: 'Wikimedia Commons, "Complutensian Polyglot Bible – Genesis 1.1" (World Digital Library; public domain)', url: `${COMMONS}File:Complutensian_Polyglot_Bible_-_Genesis_1.1.png` },
        { label: 'Wikimedia Commons, "Poema de Yusuf" (aljamiado manuscript; public domain)', url: `${COMMONS}File:Poema_de_Yusuf.jpg` },
      ],
      again: showPuzzle,
    });
  }));
}

// ------------------------------------------------------------------ 3. a sound

const BELLA = 'The_National_Library_of_Israel_-_Sihu_Leimi_-_Bulgarian_version_in_Ladino_-_1765170_BELLA.ogg';
const BELLA_DIR = 'https://upload.wikimedia.org/wikipedia/commons/d/d4/';
const BELLA_MP3 = `https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d4/${encodeURIComponent(BELLA)}/${encodeURIComponent(BELLA)}.mp3`;

function showSound() {
  const root = screen({
    hook: 'Listen first.',
    prompt: 'Press play. What language is she singing in?',
    top: `<div class="sound-box">
      <audio controls preload="none">
        <source src="${esc(BELLA_MP3)}" type="audio/mpeg">
        <source src="${esc(BELLA_DIR + encodeURIComponent(BELLA))}" type="audio/ogg">
      </audio>
      <p class="note">Bella Bachar, recorded in 1978</p>
    </div>`,
  });
  const q = { options: ['Spanish', 'Portuguese', 'Ladino'], answer: 2 };
  renderChoice(q, root.querySelector('.fmt'), ({ correct }) => showReveal(root, {
    correct,
    text: 'Ladino, also called Judeo-Spanish: the Spanish the exiles of 1492 carried with them and kept for more than 500 years.',
    more: 'This is "Sihu Leimi" in a version from Bulgaria, sung by Bella Bachar and recorded by Shoshana Weich-Shahak in Jaffa in 1978. The recording is kept in the Music Collection and Sound Archive of the National Library of Israel.',
    sources: [{ label: 'Wikimedia Commons, "Sihu Leimi – Bulgarian version in Ladino" (National Library of Israel; CC BY-SA 3.0)', url: `${COMMONS}File:${BELLA}` }],
    again: showSound,
  }));
}

// ------------------------------------------------------------------ 4. about the player

// Forms of each first name, and the people in the game who carry it. Every fact comes from a
// question already in the game (its id is given), so nothing new is claimed here.
const NAMESAKES = [
  { forms: ['benjamin', 'binyamin', 'benyamin', 'benjamim', 'ben', 'benny'], people: [
    { name: 'Benjamin N. Cardozo', story: 'He came from an old Sephardi family of New York\'s Shearith Israel and sat on the US Supreme Court from 1932 to 1938.', q: 'h-cardozo' },
    { name: 'Benjamin Disraeli', story: 'Twice British prime minister, he was born into a family of London\'s Spanish and Portuguese synagogue, Bevis Marks.', q: 'h-disraeli' },
  ] },
  { forms: ['emma', 'emmy'], people: [
    { name: 'Emma Lazarus', story: 'Her family were Sephardi Jews of New York\'s Shearith Israel, the congregation founded by refugees who arrived in 1654.', q: 'h-lazarus' },
  ] },
  { forms: ['baruch', 'bento', 'benedict', 'benedetto', 'benito'], people: [
    { name: 'Baruch Spinoza', story: 'One of the great philosophers grew up in Amsterdam\'s Portuguese-Jewish community; his family were conversos from Portugal.', q: 'h-spinoza' },
  ] },
  { forms: ['moses', 'moshe', 'moise', 'moises', 'musa', 'mose'], people: [
    { name: 'Moses Maimonides', story: 'Born in Córdoba, he lived across three continents; his Guide for the Perplexed was read in Latin by Christian scholars such as Thomas Aquinas.', q: 'h-maimonides' },
  ] },
  { forms: ['jerry', 'jerome', 'jeronimo'], people: [
    { name: 'Jerry Seinfeld', story: 'His mother\'s family were Syrian Jews from Aleppo, a community that Sephardi exiles joined after 1492.', q: 'h-seinfeld' },
  ] },
  { forms: ['gad', 'gadi'], people: [
    { name: 'Gadi Eisenkot', story: 'Israel\'s prime minister since December 2026; his parents came from Morocco, and the family name was originally Azenkot.', q: 'h-eisenkot' },
  ] },
  { forms: ['camille', 'camilo', 'camillo'], people: [
    { name: 'Camille Pissarro', story: 'The Impressionist painter was born on a Caribbean island into a Sephardi family whose roots ran from Portugal via Bordeaux.', q: 'h-pissarro' },
  ] },
  { forms: ['luis', 'louis', 'luiz', 'luigi', 'lewis', 'lou'], people: [
    { name: 'Luis de Torres', story: 'A converso, he sailed with Columbus in 1492 as the interpreter, hired for his Hebrew and Arabic.', q: 'h-torres' },
  ] },
  { forms: ['juan'], people: [
    { name: 'Juan Luis Vives', story: 'From a converso family in Valencia, he wrote a plan in 1526 for how the city of Bruges could organise care for its poor.', q: 'd-vives' },
  ] },
  { forms: ['david', 'davide', 'daoud', 'dawud', 'dave'], people: [
    { name: 'David Ricardo', story: 'The economist of "comparative advantage" grew up in a Sephardi family of Portuguese origin in London.', q: 'd-ricardo' },
    { name: 'David Levy Yulee', story: 'Born on St Thomas, he became the first Jewish member of the US Senate, for Florida, in 1845.', q: 'n-yulee' },
  ] },
  { forms: ['menasseh', 'manasseh', 'menashe'], people: [
    { name: 'Menasseh ben Israel', story: 'A rabbi of Amsterdam\'s Portuguese community, he founded the city\'s first Hebrew printing press.', q: 'd-press' },
  ] },
];
const ALL_PEOPLE = NAMESAKES.flatMap((n) => n.people);

function findNamesake(first) {
  const n = normalizeName(first);
  const group = NAMESAKES.find((g) => g.forms.includes(n));
  return group ? { match: true, person: pick(group.people) } : { match: false, person: pick(ALL_PEOPLE) };
}

function showName() {
  const root = screen({
    hook: 'Let\'s start with you.',
    prompt: 'What\'s your first name?',
    emblemName: 'quill',
  });
  root.querySelector('.fmt').innerHTML = `
    <form class="name-form">
      <input name="first" autocomplete="given-name" placeholder="Your first name" aria-label="Your first name" required>
      <button type="submit" class="btn primary">Show me</button>
    </form>
    <p class="name-note">Only used on this screen; nothing is saved or sent.</p>`;
  const form = root.querySelector('form');
  form.first.focus();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = form.first.value.trim().split(/\s+/)[0];
    if (!first) return;
    showNamesake(first, findNamesake(first));
  });
}

function showNamesake(first, { match, person }) {
  const title = match ? `${first}? Meet ${person.name}.` : `We don't know a Sephardi ${first} yet. Meet ${person.name}.`;
  app.innerHTML = `
    <section class="screen">
      <article class="q-card namesake">
        ${draftStamp()}
        <h2>${esc(title)}</h2>
        <p>${esc(person.story)}</p>
        <div class="reveal-actions">
          <button type="button" class="btn ghost back-btn">Another name</button>
          <button type="button" class="btn primary play-btn">A question about ${esc(person.name.split(' ')[0])}</button>
        </div>
      </article>
    </section>`;
  app.querySelector('.back-btn').addEventListener('click', showName);
  app.querySelector('.play-btn').addEventListener('click', () => playQuestion(questionById(person.q)));
}

function playQuestion(q) {
  const root = screen({ hook: q.hook, prompt: q.prompt, emblemName: q.emblem });
  FORMATS[q.format](q, root.querySelector('.fmt'), ({ correct }) => showReveal(root, {
    correct, text: q.reveal, more: q.more, sources: q.source, again: showName,
  }));
}

// ------------------------------------------------------------------ tabs

const TABS = [
  { id: 'number', label: 'A shocking number', show: showNumber },
  { id: 'puzzle', label: 'A puzzle that looks wrong', show: showPuzzle },
  { id: 'sound', label: 'A sound', show: showSound },
  { id: 'name', label: 'About you', show: showName },
];

const nav = document.querySelector('.demo-tabs');
nav.innerHTML = TABS.map((t) => `<button type="button" role="tab" data-id="${t.id}">${esc(t.label)}</button>`).join('');
function openTab(id) {
  const tab = TABS.find((t) => t.id === id) || TABS[0];
  nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === tab.id)));
  history.replaceState(null, '', `#${tab.id}`);
  tab.show();
}
nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) openTab(b.dataset.id); });
openTab(location.hash.slice(1));
