// Rough travel times for one leg of a journey, by era. These are estimates for the game's
// day counter, not records of the actual trips.
import { PLACES } from './data/places.js';

// Average distance covered per day, including stops, weather and waiting for a ship or coach.
const KM_PER_DAY = {
  sea: (year) => (year < 1840 ? 110 : year < 1900 ? 500 : 650), // sailing ship, steamship
  land: (year) => (year < 1840 ? 35 : year < 1900 ? 350 : 600), // horse and coach, railway
};
// Real routes are longer than the straight line: coasts, roads and rivers wind.
const DETOUR = { sea: 1.1, land: 1.3 };

export function distanceKm(a, b) {
  const p = PLACES[a];
  const q = PLACES[b];
  const rad = Math.PI / 180;
  const dLat = (q.lat - p.lat) * rad;
  const dLon = (q.lon - p.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/**
 * Estimated days from place `a` to place `b`, travelling by `way` ('sea' | 'land') in `year`.
 * Returns { days, mode } with mode 'sail' | 'steam' | 'road' | 'rail'.
 */
export function travelEstimate(a, b, year, way) {
  const km = distanceKm(a, b) * DETOUR[way];
  const days = Math.max(1, Math.round(km / KM_PER_DAY[way](year)));
  const mode = way === 'sea' ? (year < 1840 ? 'sail' : 'steam') : (year < 1840 ? 'road' : 'rail');
  return { days, mode };
}
