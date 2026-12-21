// Places used on the map. country = ISO 3166-1 of today's country, sub = ISO 3166-2 where useful.
// dx/dy nudge the label so neighbouring cities stay readable.
export const PLACES = {
  lisbon: { name: 'Lisbon', lat: 38.72, lon: -9.14, country: 'PT', dx: -1, dy: 1 },
  mogador: { name: 'Mogador', lat: 31.51, lon: -9.77, country: 'MA', dx: 1, dy: 1 },
  gibraltar: { name: 'Gibraltar', lat: 36.14, lon: -5.35, country: 'GI', dx: 1, dy: 1 },
  madeira: { name: 'Madeira', lat: 32.65, lon: -16.91, country: 'PT', dy: -1 },
  madrid: { name: 'Madrid', lat: 40.42, lon: -3.70, country: 'ES', dy: -1 },
  cordoba: { name: 'Córdoba', lat: 37.88, lon: -4.78, country: 'ES', dx: 1, dy: -1 },
  valencia: { name: 'Valencia', lat: 39.47, lon: -0.38, country: 'ES', dx: 1 },
  seville: { name: 'Seville', lat: 37.39, lon: -5.99, country: 'ES', dy: 1 },
  fez: { name: 'Fez', lat: 34.03, lon: -5.0, country: 'MA', dy: 1 },
  safi: { name: 'Safi', lat: 32.30, lon: -9.24, country: 'MA', dx: -1, dy: 1 },
  marrakesh: { name: 'Marrakesh', lat: 31.63, lon: -7.99, country: 'MA', dy: 1 },
  casablanca: { name: 'Casablanca', lat: 33.57, lon: -7.59, country: 'MA', dx: -1 },
  tetouan: { name: 'Tetouan', lat: 35.57, lon: -5.37, country: 'MA', dx: 1 },
  antwerp: { name: 'Antwerp', lat: 51.22, lon: 4.4, country: 'BE', dx: 1, dy: 1 },
  middelburg: { name: 'Middelburg', lat: 51.5, lon: 3.61, country: 'NL', dx: -1, dy: 1 },
  bruges: { name: 'Bruges', lat: 51.21, lon: 3.22, country: 'BE', dx: -1, dy: 1 },
  amsterdam: { name: 'Amsterdam', lat: 52.37, lon: 4.9, country: 'NL', dx: 1, dy: -1 },
  thehague: { name: 'The Hague', lat: 52.08, lon: 4.3, country: 'NL', dx: -1, dy: -1 },
  paris: { name: 'Paris', lat: 48.86, lon: 2.35, country: 'FR', dx: 1, dy: 1 },
  london: { name: 'London', lat: 51.51, lon: -0.13, country: 'GB', dx: -1, dy: -1 },
  venice: { name: 'Venice', lat: 45.44, lon: 12.32, country: 'IT', dx: 1 },
  ancona: { name: 'Ancona', lat: 43.62, lon: 13.52, country: 'IT', dx: 1 },
  pesaro: { name: 'Pesaro', lat: 43.91, lon: 12.91, country: 'IT', dx: -1, dy: -1 },
  sarajevo: { name: 'Sarajevo', lat: 43.86, lon: 18.41, country: 'BA', dx: 1, dy: -1 },
  ferrara: { name: 'Ferrara', lat: 44.84, lon: 11.62, country: 'IT', dx: -1, dy: 1 },
  leszno: { name: 'Leszno', lat: 51.84, lon: 16.57, country: 'PL', dx: 1 },
  salonica: { name: 'Salonica', lat: 40.64, lon: 22.94, country: 'GR', dx: -1 },
  constantinople: { name: 'Constantinople', lat: 41.01, lon: 28.98, country: 'TR', dx: 1 },
  smyrna: { name: 'Smyrna', lat: 38.42, lon: 27.14, country: 'TR', dx: -1 },
  rhodes: { name: 'Rhodes', lat: 36.43, lon: 28.22, country: 'GR', dx: 1, dy: 1 },
  tiberias: { name: 'Tiberias', lat: 32.79, lon: 35.53, country: 'IL', dx: 1 },
  eilat: { name: 'Eilat', lat: 29.56, lon: 34.95, country: 'IL', dx: 1, dy: 1 },
  jerusalem: { name: 'Jerusalem', lat: 31.78, lon: 35.22, country: 'IL', dx: 1, dy: 1 },
  aleppo: { name: 'Aleppo', lat: 36.20, lon: 37.16, country: 'SY', dx: 1, dy: -1 },
  tripoli: { name: 'Tripoli', lat: 32.89, lon: 13.19, country: 'LY', dy: 1 },
  acre: { name: 'Acre', lat: 32.93, lon: 35.08, country: 'IL', dx: -1, dy: -1 },
  cairo: { name: 'Cairo (Fustat)', lat: 30.04, lon: 31.24, country: 'EG', dx: -1, dy: 1 },
  baghdad: { name: 'Baghdad', lat: 33.31, lon: 44.37, country: 'IQ', dx: -1 },
  curacao: { name: 'Curaçao', lat: 12.12, lon: -68.88, country: 'CW', dy: 1 },
  kingston: { name: 'Kingston', lat: 17.97, lon: -76.79, country: 'JM', dy: 1 },
  havana: { name: 'Havana', lat: 23.11, lon: -82.37, country: 'CU', dy: 1 },
  stthomas: { name: 'St Thomas', lat: 18.34, lon: -64.93, country: 'VI', dx: 1 },
  nevis: { name: 'Nevis', lat: 17.14, lon: -62.62, country: 'KN', dx: 1, dy: 1 },
  albany: { name: 'Albany', lat: 42.65, lon: -73.76, country: 'US', sub: 'US-NY', dx: -1, dy: -1 },
  newport: { name: 'Newport', lat: 41.49, lon: -71.31, country: 'US', sub: 'US-RI', dx: 1, dy: 1 },
  leicester: { name: 'Leicester, Mass.', lat: 42.25, lon: -71.91, country: 'US', sub: 'US-MA', dx: 1, dy: -1 },
  stratford: { name: 'Stratford', lat: 41.18, lon: -73.13, country: 'US', sub: 'US-CT', dx: 1, dy: -1 },
  newyork: { name: 'New York', lat: 40.71, lon: -74.01, country: 'US', sub: 'US-NY', dx: -1, dy: 1 },
  portchester: { name: 'Port Chester', lat: 41.0, lon: -73.67, country: 'US', sub: 'US-NY', dx: -1 },
  philadelphia: { name: 'Philadelphia', lat: 39.95, lon: -75.17, country: 'US', sub: 'US-PA', dx: -1 },
  washington: { name: 'Washington', lat: 38.9, lon: -77.04, country: 'US', sub: 'US-DC', dx: -1 },
  charleston: { name: 'Charleston', lat: 32.78, lon: -79.93, country: 'US', sub: 'US-SC', dx: 1 },
  savannah: { name: 'Savannah', lat: 32.08, lon: -81.09, country: 'US', sub: 'US-GA', dx: 1 },
  atlanta: { name: 'Atlanta', lat: 33.75, lon: -84.39, country: 'US', sub: 'US-GA', dx: -1 },
  micanopy: { name: 'Micanopy', lat: 29.5, lon: -82.28, country: 'US', sub: 'US-FL', dx: -1 },
  miami: { name: 'Miami', lat: 25.76, lon: -80.19, country: 'US', sub: 'US-FL', dx: 1 },
};

// Equirectangular projection onto an SVG plane covering 100°W–50°E and 5°N–62°N.
export const MAP_BOUNDS = { west: -100, east: 50, south: 5, north: 62 };
const K = 1000 / (MAP_BOUNDS.east - MAP_BOUNDS.west);
export const MAP_SIZE = { w: 1000, h: (MAP_BOUNDS.north - MAP_BOUNDS.south) * K };

export function project(lat, lon) {
  return [(lon - MAP_BOUNDS.west) * K, (MAP_BOUNDS.north - lat) * K];
}
