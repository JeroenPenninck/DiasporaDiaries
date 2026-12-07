// Matches a player (first name, country, US state) to figures in the pool.
// Pure functions: no DOM, no storage, so they can be tested in Node.
import { PLACES } from './data/places.js';
import { countryByCode, stateByCode, WORLD_REGIONS } from './data/geo.js';
import { S, t } from './strings.js';

// Forms of the same name across Hebrew, Ladino, Spanish, Portuguese, Arabic and English.
const NAME_GROUPS = [
  ['joseph', 'jose', 'yosef', 'youssef', 'yusuf', 'josef', 'giuseppe', 'joe', 'yossi'],
  ['rachel', 'raquel', 'rahel', 'rachele', 'rochel'],
  ['aaron', 'aharon', 'aron', 'harun', 'haroun'],
  ['benjamin', 'binyamin', 'benyamin', 'benjamim', 'beniamino', 'ben', 'benny'],
  ['samuel', 'shmuel', 'semuel', 'samuele', 'sam', 'sammy'],
  ['hannah', 'hanna', 'channah', 'chana', 'ana', 'anna', 'ann', 'anne', 'gracia', 'grace', 'graca'],
  ['beatriz', 'beatrice', 'beatrix', 'bea'],
  ['emma', 'emmy'],
  ['menasseh', 'manasseh', 'menashe', 'manoel', 'manuel', 'manny'],
  ['haym', 'haim', 'chaim', 'hayyim', 'chayim', 'hyam', 'hyman', 'jaime', 'vida'],
  ['gershom', 'gershon', 'gerson'],
  ['duarte', 'eduardo', 'edoardo', 'edward', 'edouard'],
  ['moses', 'moshe', 'moise', 'moises', 'musa', 'mose'],
  ['david', 'davide', 'daoud', 'dawud'],
  ['sarah', 'sara', 'sarai'],
  ['rebecca', 'rebeca', 'rivka', 'rifka', 'rebekah', 'becky'],
  ['isaac', 'yitzhak', 'itzhak', 'isaque', 'ishak', 'isacco'],
  ['jacob', 'yaakov', 'jacobo', 'giacomo', 'yakub', 'jake'],
  ['abraham', 'avraham', 'abram', 'ibrahim', 'abe'],
  ['esther', 'ester', 'estrella', 'estela', 'stella'],
  ['judah', 'yehuda', 'juda', 'jude'],
  ['miriam', 'myriam', 'mariam', 'maria', 'mary', 'marie', 'mirjam'],
];

export function normalizeName(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)[0]
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

function groupOf(normalized) {
  return NAME_GROUPS.find((g) => g.includes(normalized));
}

export function sameName(a, b) {
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const g = groupOf(na);
  return Boolean(g && g.includes(nb));
}

function capitalize(name) {
  const s = String(name).trim().split(/\s+/)[0];
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const LEVELS = ['state', 'us-region', 'us', 'country', 'region'];

// Best link between one figure and the player's place, or null.
function placeLink(figure, { country, state }) {
  const playerCountry = countryByCode(country);
  const playerState = state ? stateByCode(state) : null;
  let best = null;
  for (const link of figure.links) {
    const p = PLACES[link.place];
    if (!p) continue;
    let level = null;
    if (country === 'US') {
      if (playerState && p.sub === playerState.code) level = 'state';
      else if (playerState && p.sub && stateByCode(p.sub)?.region === playerState.region) level = 'us-region';
      else if (p.country === 'US') level = 'us';
    } else if (playerCountry) {
      if (p.country === country) level = 'country';
      else if (countryByCode(p.country)?.region === playerCountry.region && playerCountry.region !== 'other') level = 'region';
    }
    if (level && (!best || LEVELS.indexOf(level) < LEVELS.indexOf(best.level))) {
      best = { level, link, place: p };
    }
  }
  return best;
}

function placeReason(figure, found, player, nobody = S.nobody) {
  const { level, link, place } = found;
  const verb = S.verbs[link.type] || S.verbs.linked;
  const playerState = player.state ? stateByCode(player.state) : null;
  const playerCountry = countryByCode(player.country);
  const vars = {
    figure: figure.name,
    verb,
    place: place.name,
    inRegion: '',
    nobody,
    state: playerState?.name || 'your state',
    usRegion: playerState?.region || '',
    country: playerCountry?.name || '',
    worldRegion: WORLD_REGIONS[playerCountry?.region] || '',
  };
  const stateName = place.sub ? stateByCode(place.sub)?.name : '';
  if (stateName && stateName !== place.name) vars.inRegion = `, in ${stateName}`;
  const templates = {
    'state': S.reasonState,
    'us-region': S.reasonUsRegion,
    'us': S.reasonUs,
    'country': S.reasonCountry,
    'region': S.reasonRegion,
  };
  let text = t(templates[level], vars);
  if (link.verified === false) text += ` ${S.unverified}`;
  return text;
}

function pick(list, rotation) {
  return list.length ? list[Math.abs(rotation) % list.length] : null;
}

/**
 * Returns 1–2 cards: { kind: 'name'|'place'|'surprise', figureId, reason, level }.
 * A surprise card is added only when name and place did not both give a match.
 * There is always at least one card: a fallback is a story, never "no match".
 */
export function findMatches(player, figures, { rotation = 0, random = Math.random } = {}) {
  const pool = figures;
  const cards = [];
  const used = new Set();

  // 1. name
  if (player.name) {
    const byName = pool
      .map((f) => ({ f, matched: f.names.find((n) => sameName(n, player.name)) }))
      .filter((x) => x.matched);
    const chosen = pick(byName, rotation);
    if (chosen) {
      const same = normalizeName(chosen.matched) === normalizeName(player.name);
      cards.push({
        kind: 'name',
        figureId: chosen.f.id,
        level: 'name',
        reason: t(same ? S.reasonNameSame : S.reasonNameVariant, {
          figure: chosen.f.name,
          matched: chosen.matched,
          player: capitalize(player.name),
        }),
      });
      used.add(chosen.f.id);
    }
  }

  // 2. place: the best level any figure reaches, rotating among figures at that level
  if (player.country) {
    // If the name match is also the best place match, say so on its card,
    // and let the place card's reason speak of "no one else".
    let nobody = S.nobody;
    const nameCard = cards.find((c) => c.kind === 'name');
    if (nameCard) {
      const nameFig = pool.find((f) => f.id === nameCard.figureId);
      const nameLink = placeLink(nameFig, player);
      if (nameLink) {
        nameCard.reason += ` ${S.alsoPlace} ${placeReason(nameFig, nameLink, player).replace(/^.*?: /, '')}`;
        nobody = S.nobodyElse;
      }
    }
    const found = pool
      .filter((f) => !used.has(f.id))
      .map((f) => ({ f, link: placeLink(f, player) }))
      .filter((x) => x.link);
    let card = null;
    if (found.length) {
      const bestLevel = Math.min(...found.map((x) => LEVELS.indexOf(x.link.level)));
      const top = found.filter((x) => LEVELS.indexOf(x.link.level) === bestLevel);
      const chosen = pick(top, rotation);
      card = {
        kind: 'place',
        figureId: chosen.f.id,
        level: chosen.link.level,
        reason: placeReason(chosen.f, chosen.link, player, nobody),
      };
    } else {
      // Nobody linked to the country or its region: offer the widest-travelled life.
      const widest = pool
        .filter((f) => !used.has(f.id) && !f.placeholder)
        .sort((a, b) => new Set(b.links.map((l) => PLACES[l.place]?.country)).size
          - new Set(a.links.map((l) => PLACES[l.place]?.country)).size)[0];
      if (widest) {
        card = {
          kind: 'place',
          figureId: widest.id,
          level: 'anywhere',
          reason: t(S.reasonAnywhere, {
            nobody,
            figure: widest.name,
            country: countryByCode(player.country)?.name || 'your country',
          }),
        };
      }
    }
    if (card) {
      cards.push(card);
      used.add(card.figureId);
    }
  }

  // 3. surprise: only when there are fewer than two real matches (name and place)
  const rest = pool.filter((f) => !used.has(f.id));
  if (cards.length < 2 && rest.length) {
    const f = rest[Math.floor(random() * rest.length)];
    cards.push({ kind: 'surprise', figureId: f.id, level: 'surprise', reason: S.reasonSurprise });
  }
  return cards;
}

