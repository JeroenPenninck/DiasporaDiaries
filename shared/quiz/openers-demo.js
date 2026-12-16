// Opener examples (openers.html): four kinds of first question, for the user to choose from.
// A demo page, not linked from the game. Facts are drafts with their sources; images and sound
// for the puzzle are crops stored in assets/openers/; the sound still loads from Wikimedia Commons.
import { esc, shuffle, draftStamp } from '../ui.js';
import { emblem } from './emblems.js';
import { renderChoice } from './formats/choice.js';

const COMMONS = 'https://commons.wikimedia.org/wiki/';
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

// A small pie chart for a share (0–100), drawn with one SVG circle.
function pie(percent) {
  const r = 15.915; // circumference 100, so the dash length is the percentage
  return `<svg class="pie" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="${r}" class="pie-rest"/>
    <circle cx="32" cy="32" r="${r}" class="pie-part" stroke-dasharray="${percent} ${100 - percent}" stroke-dashoffset="25"/>
    <circle cx="32" cy="32" r="31" class="pie-ring"/>
  </svg>`;
}

function showNumber() {
  const options = shuffle([10, 33, 68]);
  const answer = 68;
  const root = screen({
    hook: 'Guess the size.',
    prompt: 'In 1613, what share of the people of Salonica, today Thessaloniki in Greece, were Jewish?',
    emblemName: 'ship',
  });
  const slot = root.querySelector('.fmt');
  slot.innerHTML = `<div class="answers pies">${options.map((n) => `
    <button type="button" class="answer pie-answer" data-n="${n}">${pie(n)}<span class="pie-label">${n}%</span></button>`).join('')}</div>`;
  const buttons = [...slot.querySelectorAll('.answer')];
  buttons.forEach((b) => b.addEventListener('click', () => {
    const picked = Number(b.dataset.n);
    buttons.forEach((x) => {
      x.disabled = true;
      if (Number(x.dataset.n) === answer) x.classList.add('right');
      else if (x === b) x.classList.add('missed');
    });
    showReveal(root, {
      correct: picked === answer,
      text: 'More than two in three: 68%. Most were Sephardi exiles from Spain and Portugal and their descendants.',
      more: 'The exiles began arriving after 1492. By 1519 Jews were already 56% of the city, and by 1613 68%. Shipping and business in the port stopped on Saturdays, the Jewish Sabbath.',
      sources: [SALONICA_SOURCE],
      again: showNumber,
    });
  }));
}

// ------------------------------------------------------------------ 2. a puzzle that looks wrong

const BOOKS = [
  {
    id: 'polyglot',
    file: 'Complutensian_Polyglot_Bible_-_Genesis_1.1.png',
    alt: 'A printed page in Hebrew letters',
    label: 'Book 1',
    caption: 'Complutensian Polyglot Bible, Alcalá, 1510s: a Catholic Bible with Hebrew, Greek and Latin side by side.',
  },
  {
    id: 'yusuf',
    file: 'Poema_de_Yusuf.jpg',
    alt: 'A handwritten page in Arabic letters',
    label: 'Book 2',
    caption: 'Poema de Yuçuf: a Muslim poem in Spanish, written in Arabic letters (aljamiado).',
  },
  {
    id: 'ferrara',
    file: 'Ferrara_Bible.jpg',
    alt: 'A printed title page in Spanish: "Biblia en lengua española"',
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
      <img src="assets/openers/${b.id}.jpg" alt="${esc(b.alt)}">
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
      more: 'The Ferrara Bible (1553) put the Hebrew Bible into Spanish, word for word, for former conversos returning to Judaism. Its title page even says it was "seen and examined by the office of the Inquisition". The Complutensian Polyglot, a Catholic Bible printed at Alcalá in the 1510s for Cardinal Cisneros, set Hebrew, Greek and Latin side by side. The Poema de Yuçuf is aljamiado: Spanish written in Arabic letters by Muslims in Spain.',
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

// "La cantiga del fuego", a Ladino song about the Great Fire of Salonica (Sephardica, 2018,
// CC BY 3.0; the recording Sephardi Spaces uses in Ondas de Sefarad). No published lyrics of this
// version exist, so "Read it" gives the opening line and what the song tells, as Sephardi Spaces
// describes it, for players who can't hear it.
function showSoundFire() {
  const root = screen({
    hook: 'Listen first, or read it.',
    prompt: 'This Ladino song follows a disaster street by street. Which one?',
    top: `<div class="sound-box">
      <audio controls preload="none" src="assets/openers/salonica-fuego.mp3"></audio>
      <button type="button" class="btn ghost read-btn" aria-expanded="false" aria-controls="spoken-text">Read it</button>
      <div class="spoken-text" id="spoken-text" hidden>
        <p>It begins: <strong>«Día de Shabat la tadre…»</strong>, "On the Sabbath day, in the afternoon…"</p>
        <p class="spoken-note">Sung by Ángeles Núñez with Sephardica (Seville, 2018). The verses follow a fire from street to street and tell of families left homeless.</p>
      </div>
    </div>`,
  });
  const read = root.querySelector('.read-btn');
  read.addEventListener('click', () => {
    const text = root.querySelector('.spoken-text');
    text.hidden = !text.hidden;
    read.setAttribute('aria-expanded', String(!text.hidden));
    read.textContent = text.hidden ? 'Read it' : 'Hide the text';
  });
  const q = {
    options: ['The Great Fire of London, 1666', 'The Great Fire of Salonica, 1917', 'The San Francisco earthquake, 1906'],
    answer: 1,
  };
  renderChoice(q, root.querySelector('.fmt'), ({ correct }) => showReveal(root, {
    correct,
    text: 'The Great Fire of Salonica, on 18 August 1917. It began on a Saturday afternoon and burned most of the Jewish quarters.',
    more: 'The song is a copla, and many versions exist; Salonican emigrants were already recording it in the United States in 1924. This one is sung by Ángeles Núñez with Sephardica (Emilio Villalba, lute; Sara Marina, darbuka), Seville 2018.',
    sources: [
      { label: 'Sephardi Spaces, Ondas de Sefarad: "La cantiga del fuego"', url: 'https://sepharad.miami.edu/music/' },
      { label: 'Wikimedia Commons, "La cantiga de fuego. Música sefardí. Emilio Villalba & Sephardica" (CC BY)', url: `${COMMONS}File:La_cantiga_de_fuego._M%C3%BAsica_sefard%C3%AD._Emilio_Villalba_%26_Sephardica.webm` },
    ],
    again: showSoundFire,
  }));
}

// "Los guisados de la berenjena", a traditional Ladino song (Sephardica, Seville 2019, CC BY 3.0;
// the recording Sephardi Spaces uses in Ondas de Sefarad). "Read the lyrics" shows the words as
// published in Gerard Edery's Ladino Song Project, so players who can't hear it can take part.
const BERENJENA_LADINO = [
  ['Siete modos de guisados se guisa la merenjena', 'La primera que la guisa es la vava de Elena', 'Ya la hace bocadicos y la mete en una cena', 'Esta comida la llaman comida de merenjena'],
  ['A mi tio Cerasi que le agrada bever vino', 'Con el vino, vino, vino, muncho y bien a el le vino'],
  ['La segunda que la guisa es la mujer del Shamas', 'La cavaca por arientro y la hinchi d\u2019aromat', 'Esta comida la llaman la comida la dolma'],
  ['La tracera que la guisa es mi prima Ester di Chiote', 'La cavaca por arientro y la hinchi d\u2019arroz moti', 'Esta comida la llaman la comida l\u2019almondrote'],
  ['En las mesas de las fiestas siempre brilla el jandrajo', 'Ya l\u2019hacemos pastelicos ellos brillan en los platos', 'Asperando ser servidos con los guevos jaminados'],
];
// After Gerard Edery's translation, corrected where it strays from the Ladino (fact-checked
// 2026-12-16): vava = grandmother; "la cavaca ... y la hinchi" = hollows it out and fills it (no
// meat); dolma and almodrote are named dishes; handrajo = eggplant pastry filling, not a
// tablecloth; pastelicos = little pies; guevos jaminados = slow-cooked eggs, not raw; two English
// lines without a Ladino original are dropped. "Moti" (in "arroz moti") is left untranslated.
const BERENJENA_ENGLISH = [
  ['There are seven ways to cook eggplant', 'The first to cook it is Elena\u2019s grandmother', 'She makes little morsels and puts them in a meal', 'They call this eggplant food'],
  ['My uncle Cerasi likes to drink wine', 'With the wine much good has come to him'],
  ['Second to cook it is the Shamas\u2019 wife', 'She hollows it out inside and fills it with aromatics', 'They call this dish dolma, \u201cstuffed\u201d'],
  ['Third to cook it is my cousin Ester di Chiote', 'She hollows it out inside and fills it with rice (moti)', 'They call this dish almodrote'],
  ['On festive tables the handrajo always shines', 'We make it into little pies that shine on the plates', 'Waiting to be served with haminados, eggs slow-cooked for hours'],
];
const verses = (list) => list.map((v) => `<p>${v.map(esc).join('<br>')}</p>`).join('');

function showSound() {
  const root = screen({
    hook: 'Listen first, or read along.',
    prompt: 'A song from a Sephardi kitchen. Which language is it in?',
    top: `<div class="sound-box">
      <audio controls preload="none" src="assets/openers/berenjena.mp3"></audio>
      <button type="button" class="btn ghost read-btn" aria-expanded="false" aria-controls="lyrics">Read the lyrics</button>
      <div class="lyrics" id="lyrics" hidden>
        <div class="lyrics-original" lang="lad"><h3>The lyrics</h3>${verses(BERENJENA_LADINO)}</div>
        <div class="lyrics-english" lang="en" hidden><h3>In English</h3>${verses(BERENJENA_ENGLISH)}</div>
        <p class="lyrics-credit">Lyrics: Gerard Edery, The Ladino Song Project. Translation after Edery, with corrections.</p>
      </div>
    </div>`,
  });
  const read = root.querySelector('.read-btn');
  const lyrics = root.querySelector('.lyrics');
  read.addEventListener('click', () => {
    lyrics.hidden = !lyrics.hidden;
    read.setAttribute('aria-expanded', String(!lyrics.hidden));
    read.textContent = lyrics.hidden ? 'Read the lyrics' : 'Hide the lyrics';
  });
  const q = { options: ['Spanish', 'Portuguese', 'Ladino'], answer: 2 };
  renderChoice(q, root.querySelector('.fmt'), ({ correct }) => {
    // After the guess: name the language and show the English translation beside the lyrics.
    root.querySelector('.lyrics-original h3').textContent = 'Ladino';
    root.querySelector('.lyrics-english').hidden = false;
    lyrics.classList.add('with-english');
    if (lyrics.hidden) read.click();
    showReveal(root, {
      correct,
      text: 'Ladino, the Spanish of the Sephardi exiles. The song lists seven ways to cook eggplant, "merenjena", the favourite vegetable of Ottoman Sephardi kitchens.',
      more: 'Nobody knows who wrote these coplas or where; Elena Romero included the song in her 1988 anthology of Sephardi coplas. One of the dishes it names, the almodrote, an eggplant and cheese bake, is in La Meza de Oy, the Sephardi Spaces recipe almanac. Sung here by Ángeles Núñez with Sephardica (Emilio Villalba, Renaissance guitar; Sara Marina, square frame drum), Seville 2019. The English translation is now shown beside the lyrics.',
      sources: [
        { label: 'Sephardi Spaces, Ondas de Sefarad: "Los guisados de la berenjena"', url: 'https://sepharad.miami.edu/music/' },
        { label: 'Gerard Edery, The Ladino Song Project (lyrics and translation)', url: 'https://www.gerardedery.com/the-ladino-song-project' },
      { label: 'Wiktionary, "bava" (grandma), "handrajo" (eggplant pastry filling), "almodrote"; Wikipedia, "Haminados" and "Dolma" (corrections to the translation)', url: 'https://en.wiktionary.org/wiki/handrajo' },
        { label: 'Wikimedia Commons, "Los guisados de la berengena. Música sefardí. Emilio Villalba & Sephardica" (CC BY)', url: `${COMMONS}File:Los_guisados_de_la_berengena._M%C3%BAsica_sefard%C3%AD._Emilio_Villalba_%26_Sephardica.webm` },
      ],
      again: showSound,
    });
  });
}

// "Which language?": a native speaker from Istanbul reads the opening of a story from El Amaneser,
// a Ladino newspaper. Text and recording: the Ladino TTS corpus by Col\u00b7lectivaT and the Sephardic
// Center of Istanbul (CC BY-NC 4.0), segments karen_artikolo04_145.08 to 160.92 (four consecutive
// segments, joined with short pauses). Checked against the audio with a speech recognizer; the
// English is our own translation. "Read the words" shows the Ladino text before the guess; the
// English appears after it.
const STORY_LADINO = [
  'Kuando tinia katorze anyos, me sonyi de mis amigas de la skola ke vinian a dizirme ke el aktor Paul Newman estava en Milano.',
  'Eyas ya savian kuanto me agradava',
  '(i a ken no?)',
  'i ke no pedri dinguno de sus filmos.',
];
const STORY_ENGLISH = [
  'When I was fourteen, I dreamed that my school friends came to tell me that the actor Paul Newman was in Milan.',
  'They already knew how much I liked him',
  '(and who doesn\u2019t?)',
  'and that I never missed one of his films.',
];
const lines = (list) => list.map((l) => `<p>${esc(l)}</p>`).join('');

function showSoundLanguage() {
  const root = screen({
    hook: 'Listen first, or read the words.',
    prompt: 'A story about a famous actor, read aloud by a native speaker. Which language is it?',
    top: `<div class="sound-box">
      <audio controls preload="none" src="assets/openers/ladino-story.mp3"></audio>
      <p class="note">Read aloud by a native speaker from Istanbul</p>
      <button type="button" class="btn ghost read-btn" aria-expanded="false" aria-controls="story-words">Read the words</button>
      <div class="lyrics" id="story-words" hidden>
        <div class="lyrics-original" lang="lad"><h3>The words</h3>${lines(STORY_LADINO)}</div>
        <div class="lyrics-english" lang="en" hidden><h3>In English</h3>${lines(STORY_ENGLISH)}</div>
        <p class="lyrics-credit">Text and recording: Col\u00b7lectivaT and the Sephardic Center of Istanbul (CC BY-NC 4.0). English: our own translation.</p>
      </div>
    </div>`,
  });
  const read = root.querySelector('.read-btn');
  const words = root.querySelector('.lyrics');
  read.addEventListener('click', () => {
    words.hidden = !words.hidden;
    read.setAttribute('aria-expanded', String(!words.hidden));
    read.textContent = words.hidden ? 'Read the words' : 'Hide the words';
  });
  const q = { options: ['Ladino', 'Haketia', 'Hebrew', 'Aramaic'], answer: 0 };
  renderChoice(q, root.querySelector('.fmt'), ({ correct }) => {
    // After the guess: name the language and show the English beside the words.
    root.querySelector('.lyrics-original h3').textContent = 'Ladino';
    root.querySelector('.lyrics-english').hidden = false;
    words.classList.add('with-english');
    if (words.hidden) read.click();
    showReveal(root, {
      correct,
      text: 'Ladino, the language of the Sephardim, still written and read today. This is the start of a dream story from El Amaneser, a Ladino newspaper published in Istanbul.',
      more: 'In the story the dream goes on: the narrator finds the actor on a stage in Milan, shorter than she imagined and not so handsome, until a chorus urges her to give him her hand. Years later, in Israel, she meets the man who becomes her husband and calls him "my Paul Newman". Ladino is severely endangered, and it is now mainly written in Latin letters, as here, where k stands for the hard c sound (ke, kon), though for centuries it was printed in Hebrew letters. Haketia is the other famous Sephardi language: the Judeo-Spanish of northern Morocco, spoken in cities such as Tétouan and Tangier, with many elements of Moroccan Arabic. Hebrew and Aramaic are both Semitic languages and would sound completely different; Aramaic is the language of the Talmud and of the Kol Nidre prayer that opens Yom Kippur.',
      sources: [
        { label: 'Col\u00b7lectivaT and Sephardic Center of Istanbul, Ladino TTS corpus (CC BY-NC 4.0): text and recording', url: 'https://huggingface.co/datasets/collectivat/ladino-karen-TTS' },
        { label: '"Preparing an Endangered Language for the Digital Age: The Case of Judeo-Spanish" (the corpus paper, EURALI 2022)', url: 'https://aclanthology.org/2022.eurali-1.18/' },
        { label: 'Wikipedia, "El Amaneser"', url: 'https://en.wikipedia.org/wiki/El_Amaneser' },
        { label: 'Wikipedia, "Judaeo-Spanish"', url: 'https://en.wikipedia.org/wiki/Judaeo-Spanish' },
        { label: 'Wikipedia, "Haketia"', url: 'https://en.wikipedia.org/wiki/Haketia' },
        { label: 'Wikipedia, "Aramaic" and "Kol Nidre"', url: 'https://en.wikipedia.org/wiki/Kol_Nidre' },
      ],
      again: showSoundLanguage,
    });
  });
}

// ------------------------------------------------------------------ tabs

const TABS = [
  { id: 'number', label: 'A shocking number', show: showNumber },
  { id: 'puzzle', label: 'A puzzle that looks wrong', show: showPuzzle },
  { id: 'fire', label: 'A sound: the fire song', show: showSoundFire },
  { id: 'sound', label: 'A sound: the eggplant song', show: showSound },
  { id: 'language', label: 'A sound: which language?', show: showSoundLanguage },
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
