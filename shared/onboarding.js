// Hub onboarding: first name + country (+ US state) → 2–3 figure cards → the player's pick.
import { S, t } from './strings.js';
import { COUNTRIES, US_STATES } from './data/geo.js';
import { FIGURES, figureById } from './data/figures.js';
import { findMatches } from './matching.js';
import { clearMatch, forgetMe, getMatch, getPlayer, nextRotation, setMatch, setPlayer } from './state.js';
import { esc } from './ui.js';

const KIND_LABEL = { name: S.cardName, place: S.cardPlace, surprise: S.cardSurprise };

export function mountOnboarding(box) {
  const showForm = (message) => {
    const p = getPlayer() || {};
    box.innerHTML = `
      <h2>${esc(S.meetTitle)}</h2>
      <p>${esc(S.meetIntro)}</p>
      ${message ? `<p class="feedback good" role="status">${esc(message)}</p>` : ''}
      <form class="onboard">
        <label>${esc(S.nameLabel)}
          <input name="name" autocomplete="given-name" maxlength="40" value="${esc(p.name || '')}">
        </label>
        <label>${esc(S.countryLabel)}
          <select name="country">
            <option value="">${esc(S.countryPlaceholder)}</option>
            ${COUNTRIES.map((c) => `<option value="${c.code}" ${p.country === c.code ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
        </label>
        <label class="state-field" ${p.country === 'US' ? '' : 'hidden'}>${esc(S.stateLabel)}
          <select name="state">
            <option value="">${esc(S.statePlaceholder)}</option>
            ${US_STATES.map((s) => `<option value="${s.code}" ${p.state === s.code ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
          </select>
        </label>
        <div>
          <button class="btn" type="submit">${esc(S.findMatch)}</button>
          <button class="btn ghost" type="button" data-act="skip">${esc(S.skip)}</button>
        </div>
        <p class="note">${esc(S.privacy)}</p>
      </form>`;
    const form = box.querySelector('form');
    form.country.addEventListener('change', () => {
      const isUS = form.country.value === 'US';
      box.querySelector('.state-field').hidden = !isUS;
      if (!isUS) form.state.value = '';
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const player = {
        name: form.name.value.trim(),
        country: form.country.value,
        state: form.country.value === 'US' ? form.state.value : '',
      };
      if (!player.name && !player.country) { skip(); return; }
      setPlayer(player);
      showCards(findMatches(player, FIGURES, { rotation: nextRotation() }));
    });
    box.querySelector('[data-act="skip"]').addEventListener('click', skip);
  };

  const skip = () => {
    clearMatch();
    box.innerHTML = `<h2>${esc(S.meetTitle)}</h2><p>${esc(S.noPlayer)}</p>
      <button class="btn ghost small" data-act="again">${esc(S.changeMatch)}</button>`;
    box.querySelector('[data-act="again"]').addEventListener('click', () => showForm());
  };

  const showCards = (cards) => {
    box.innerHTML = `
      <h2>${esc(S.pickTitle)}</h2>
      <p>${esc(S.pickIntro)}</p>
      <div class="grid">
        ${cards.map((c, i) => {
          const f = figureById(c.figureId);
          return `<div class="card">
            <span class="badge">${esc(KIND_LABEL[c.kind])}</span>
            <h3>${esc(f.name)}</h3>
            <p class="meta">${esc(f.dates)}</p>
            <p><strong>${esc(S.whyThisPerson)}</strong> ${esc(c.reason)}</p>
            <button class="btn small" data-i="${i}">${esc(S.followThis)}</button>
          </div>`;
        }).join('')}
      </div>
      <div class="actions"><button class="btn ghost small" data-act="again">${esc(S.changeMatch)}</button></div>`;
    box.addEventListener('click', function pick(e) {
      const i = e.target.dataset.i;
      if (i !== undefined) {
        const c = cards[Number(i)];
        setMatch({ figureId: c.figureId, reason: c.reason, kind: c.kind });
        box.removeEventListener('click', pick);
        showCompanion();
      } else if (e.target.dataset.act === 'again') {
        box.removeEventListener('click', pick);
        showForm();
      }
    });
    box.querySelector('[data-i="0"]')?.focus();
  };

  const showCompanion = () => {
    const m = getMatch();
    const f = m && figureById(m.figureId);
    if (!f) { showForm(); return; }
    const p = getPlayer() || {};
    box.innerHTML = `
      <h2>${esc(S.companionTitle)} ${esc(f.name)}</h2>
      <p class="meta">${esc(f.dates)}${p.name ? ` · ${esc(t(S.chosenFor, { name: p.name }))}` : ''}</p>
      <div class="why"><strong>${esc(S.whyThisPerson)}</strong> ${esc(m.reason)}</div>
      <p class="note">${esc(S.companionNote)}</p>
      <button class="btn ghost small" data-act="again">${esc(S.changeMatch)}</button>
      <button class="btn ghost small" data-act="forget">${esc(S.forgetMe)}</button>`;
    box.querySelector('[data-act="again"]').addEventListener('click', () => showForm());
    box.querySelector('[data-act="forget"]').addEventListener('click', () => {
      forgetMe();
      showForm(S.forgotten);
    });
  };

  if (getMatch()) showCompanion();
  else showForm();
}
