// Optional hint on the setup page: first name + country (+ US state) → 2–3 suggested characters.
// It only marks character cards; the player still chooses.
import { S } from './strings.js';
import { COUNTRIES, US_STATES } from './data/geo.js';
import { FIGURES } from './data/figures.js';
import { findMatches } from './matching.js';
import { forgetMe, getPlayer, nextRotation, setPlayer } from './state.js';
import { esc } from './ui.js';

export const KIND_LABEL = { name: S.cardName, place: S.cardPlace, surprise: S.cardSurprise };

/** onSuggest(cards) is called with the suggestions (or [] after "Forget me"). */
export function mountMatchHint(box, onSuggest) {
  const p = getPlayer() || {};
  box.innerHTML = `
    <details ${p.name || p.country ? 'open' : ''}>
      <summary>${esc(S.matchToggle)}</summary>
      <p>${esc(S.matchIntro)}</p>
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
          <button class="btn small" type="submit">${esc(S.suggest)}</button>
          <button class="btn ghost small" type="button" data-act="forget">${esc(S.forgetMe)}</button>
        </div>
        <p class="note" role="status">${esc(S.privacy)}</p>
      </form>
    </details>`;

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
    if (!player.name && !player.country) return;
    setPlayer(player);
    onSuggest(findMatches(player, FIGURES, { rotation: nextRotation() }));
  });
  box.querySelector('[data-act="forget"]').addEventListener('click', () => {
    forgetMe();
    form.reset();
    box.querySelector('.state-field').hidden = true;
    box.querySelector('.note').textContent = S.forgotten;
    onSuggest([]);
  });

  // Returning visitor: show their suggestions again.
  if (p.name || p.country) onSuggest(findMatches(p, FIGURES, { rotation: 0, random: () => 0 }));
}
