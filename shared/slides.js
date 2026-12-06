import { S } from './strings.js';
import { clear, esc } from './ui.js';

// Shows intro slides one at a time. Resolves when the player reaches the end or skips.
export function showSlides(root, slides) {
  return new Promise((resolve) => {
    let i = 0;
    const render = () => {
      clear(root);
      const s = slides[i];
      const page = document.createElement('section');
      page.className = 'page slide';
      page.innerHTML = `
        ${s.kicker ? `<p class="progress">${esc(s.kicker)}</p>` : ''}
        <h2>${esc(s.title)}</h2>
        ${(Array.isArray(s.text) ? s.text : [s.text]).map((p) => `<p>${esc(p)}</p>`).join('')}
        <div class="actions">
          ${i > 0 ? `<button class="btn ghost" data-act="back">${esc(S.back)}</button>` : ''}
          <button class="btn" data-act="next">${esc(i === slides.length - 1 ? S.play : S.next)}</button>
          ${i < slides.length - 1 ? `<button class="btn ghost small" data-act="skip">${esc(S.skipIntro)}</button>` : ''}
        </div>
        <div class="dots">${slides.map((_, j) => `<span class="${j === i ? 'on' : ''}"></span>`).join('')}</div>`;
      page.addEventListener('click', (e) => {
        const act = e.target.dataset.act;
        if (act === 'back') { i -= 1; render(); }
        if (act === 'next') { if (i === slides.length - 1) resolve(); else { i += 1; render(); } }
        if (act === 'skip') resolve();
      });
      root.append(page);
      page.querySelector('[data-act="next"]').focus();
    };
    render();
  });
}
