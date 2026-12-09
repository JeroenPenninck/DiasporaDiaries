// The migration chapters of "More Than You Know". Each chapter is a place and an era on the
// Sephardi map. `anchor` is the place id (shared/data/places.js) where its pin sits.
// status: 'ready' = playable, 'soon' = shown on the map as coming soon.

export const HIGHLIGHTS = {
  id: 'highlights',
  title: 'Highlights',
  era: 'Things you may already know',
  status: 'ready',
};

// In chronological order: this is also the suggested path.
export const CHAPTERS = [
  {
    id: 'sepharad',
    title: 'Sepharad before 1492',
    era: 'Córdoba, Toledo, Granada · 900s–1400s',
    anchor: 'cordoba',
    status: 'soon',
    teaser: 'Poets, philosophers and royal physicians: the Jewish world of medieval Iberia.',
  },
  {
    id: 'expulsion',
    title: 'Convert or leave',
    era: 'Spain and Portugal · 1391–1500s',
    anchor: 'seville',
    status: 'soon',
    teaser: '1492 in Spain, 1497 in Portugal: the choice that scattered a people.',
  },
  {
    id: 'dutch',
    title: 'The Dutch Jerusalem',
    era: 'Antwerp, Amsterdam, London · 1500s–1700s',
    anchor: 'amsterdam',
    status: 'ready',
    teaser: 'How a city with no Inquisition became the "Dutch Jerusalem", and who was banned there.',
  },
  {
    id: 'ottoman',
    title: 'The Ottoman refuge',
    era: 'Salonica, Istanbul, Smyrna · 1492–1900s',
    anchor: 'salonica',
    status: 'soon',
    teaser: 'Where Spanish lived on as Ladino, and printing presses ran in Hebrew letters.',
  },
  {
    id: 'newworld',
    title: 'New World',
    era: 'Curaçao, New York, Newport, Charleston · 1600s–1800s',
    anchor: 'newyork',
    status: 'ready',
    teaser: '23 refugees, one angry governor, and a letter from George Washington.',
  },
  {
    id: 'east',
    title: 'North Africa & the Middle East',
    era: 'Fez, Tunis, Cairo, Baghdad · through the centuries',
    anchor: 'fez',
    status: 'soon',
    teaser: 'Sephardi and Mizrahi worlds, from the Atlas mountains to the Tigris.',
  },
  {
    id: 'modern',
    title: 'The 20th-century moves',
    era: 'Ellis Island, Israel, France, Miami · 1900s',
    anchor: 'miami',
    status: 'soon',
    teaser: 'Ladino speakers at Ellis Island, exits from the Arab world, and new homes in Miami.',
  },
];

export const ALL_CHAPTERS = [HIGHLIGHTS, ...CHAPTERS];

export function chapterById(id) {
  return ALL_CHAPTERS.find((c) => c.id === id);
}

// External pages, shown only on round-end screens and in the journal (opened in a new tab).
export const EXPLORE_LINKS = [
  { label: 'Sephardi Spaces: the Archive', url: 'https://sepharad.miami.edu/archive/' },
  { label: 'Sephardi Spaces: the Atlas', url: 'https://sepharad.miami.edu/atlas/' },
  { label: 'American Sephardi Home', url: 'https://sepharad.miami.edu/american-sephardi-home/' },
];
