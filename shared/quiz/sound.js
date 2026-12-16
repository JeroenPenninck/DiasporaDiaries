// A sound on the question card: a player plus a button that shows the words, so deaf and
// hard-of-hearing players can take part. After the answer the English appears beside the words.
// Question fields: audio { src, note? }, words { lang, button, hide, heading, headingAfter?,
// original [[line, ...], ...], english? [[line, ...], ...], credit }.
import { esc } from '../ui.js';

const verses = (list) => list.map((v) => `<p>${v.map(esc).join('<br>')}</p>`).join('');

export function soundBox(q) {
  if (!q.audio) return '';
  const w = q.words;
  return `<div class="sound-box">
    <audio controls preload="none" src="${esc(q.audio.src)}"></audio>
    ${q.audio.note ? `<p class="note">${esc(q.audio.note)}</p>` : ''}
    <button type="button" class="btn ghost read-btn" aria-expanded="false" aria-controls="sound-words">${esc(w.button)}</button>
    <div class="lyrics" id="sound-words" hidden>
      <div class="lyrics-original" lang="${esc(w.lang)}"><h3>${esc(w.heading)}</h3>${verses(w.original)}</div>
      ${w.english ? `<div class="lyrics-english" lang="en" hidden><h3>In English</h3>${verses(w.english)}</div>` : ''}
      <p class="lyrics-credit">${esc(w.credit)}</p>
    </div>
  </div>`;
}

/** Make the "read" button work. */
export function wireSound(root, q) {
  const read = root.querySelector('.read-btn');
  if (!read) return;
  const box = root.querySelector('.lyrics');
  read.addEventListener('click', () => {
    box.hidden = !box.hidden;
    read.setAttribute('aria-expanded', String(!box.hidden));
    read.textContent = box.hidden ? q.words.button : q.words.hide;
  });
}

/** After the answer: name the language and show the English beside the words. */
export function revealWords(root, q) {
  const box = root.querySelector('.lyrics');
  if (!box) return;
  if (q.words.headingAfter) root.querySelector('.lyrics-original h3').textContent = q.words.headingAfter;
  const english = root.querySelector('.lyrics-english');
  if (english) { english.hidden = false; box.classList.add('with-english'); }
  if (box.hidden) root.querySelector('.read-btn').click();
}
