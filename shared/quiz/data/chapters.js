// The migration chapters of "More Than You Know". Each chapter is a place and an era on the
// Sephardi map. `anchor` is the place id (shared/data/places.js) where its pin sits.
// status: 'ready' = has a full set of questions, 'soon' = still being written. A chapter is playable
// as soon as it has one question (shorter rounds until it has five); with none it shows as coming soon.

export const HIGHLIGHTS = {
  id: 'highlights',
  title: 'Who Knew?', // called Highlights in the code (user, 2026-12-21)
  era: 'Surprising facts and general knowledge',
  status: 'ready',
};

// In chronological order: this is also the suggested path. Chapter list settled with the user
// on 2026-12-11/12: the whole Sephardi story, one chapter per major centre or period, written one
// at a time in the order Dr. Cohen chooses. A chapter can hold questions with different Archive
// classifications (see classifications.js).
export const CHAPTERS = [
  {
    id: 'sepharad',
    title: 'Sepharad before 1492',
    // "Sepharad" became the usual Hebrew name for Iberia from the end of the 700s (Encyclopaedia
    // Judaica, "Sepharad"). The Roman and Visigothic centuries come as a prologue question or card,
    // labelled as "before Sepharad".
    era: 'Córdoba, Toledo, Granada · 800s–1492',
    anchor: 'cordoba',
    status: 'soon',
    teaser: 'Poets, philosophers and royal physicians, and Jews who lived in Iberia long before anyone called it Sepharad.',
  },
  {
    id: 'expulsion',
    title: 'Convert or leave',
    // Open-ended: from the riots of 1391 through the Inquisition in Spain, Portugal and Spanish
    // America (Lima 1639, Mexico City 1649) to descendants of conversos who are a distinct group today.
    era: 'Spain, Portugal and Spanish America · 1391 to today',
    anchor: 'seville',
    status: 'soon',
    teaser: '1492 in Spain, 1497 in Portugal: the choice that scattered a people, and converso families whose story has not ended.',
  },
  {
    id: 'dutch',
    title: 'The Dutch Jerusalem',
    // Amsterdam, Antwerp and London are the core. Hamburg, Bordeaux and Bayonne are included because
    // they belonged to the same network of the "Portuguese nation": New Christian merchants on the
    // route from Iberia over the Pyrenees to Bayonne and Bordeaux and on to Amsterdam and London,
    // and families moving both ways between Amsterdam and Hamburg, tied by trade, kinship and mutual
    // aid. Each of their questions must make that link to Amsterdam explicit.
    era: 'Antwerp, Amsterdam, London, with Hamburg, Bordeaux and Bayonne · 1500s–1700s',
    anchor: 'amsterdam',
    status: 'ready',
    teaser: 'How a city with no Inquisition became the "Dutch Jerusalem", who was banned there, and how its Portuguese network reached Hamburg, Bordeaux and Bayonne.',
  },
  {
    id: 'italy',
    title: 'Italy: ghettos and free ports',
    // Venice ghetto 1516 (decree of 29 March). Ferrara Bible 1553: Spanish in Latin letters, translated
    // word for word from the Hebrew (Ladino only in the old sense of that translation style), dedicated
    // to Doña Gracia. Ancona: the bull Cum nimis absurdum (July 1555), then in spring 1556 about two
    // dozen conversos burned (sources give 24 or 25), followed by Doña Gracia's boycott of the port.
    // Livorno.
    era: 'Venice, Ferrara, Livorno, Ancona · 1490s–1700s',
    anchor: 'venice',
    status: 'soon',
    teaser: 'The first ghetto, a Bible translated word for word into Spanish for former conversos, and the boycott Doña Gracia led after the burnings at Ancona in 1556.',
  },
  {
    id: 'ottoman',
    title: 'The Ottoman refuge',
    // Includes the Land of Israel under Ottoman rule: Safed (Joseph Karo, kabbalah), Tiberias, Jerusalem.
    era: 'Salonica, Istanbul, Smyrna, Safed · 1492–1900s',
    anchor: 'salonica',
    status: 'soon',
    teaser: 'Where Spanish lived on as Ladino, and where Joseph Karo wrote the code of Jewish law still used today.',
  },
  {
    id: 'newworld',
    title: 'New World',
    // The whole hemisphere before 1900: Dutch Brazil, the Caribbean (Curaçao, Suriname, Jamaica,
    // St Thomas) and North America. Moves within one country count (Dr. Cohen, 10 Dec 2026).
    era: 'Recife, Curaçao, Suriname, New York, Newport, Charleston · 1600s–1800s',
    anchor: 'newyork',
    status: 'ready',
    teaser: '23 refugees, one angry governor, and a letter from George Washington.',
  },
  {
    id: 'east',
    title: 'North Africa & the Middle East',
    // One chapter: the overlap between Sephardi exiles and the older Mizrahi communities is the point.
    // Each question carries an Archive classification so the two stay distinct. Yemenite and
    // Bukharian Jews are not included for now (user's decision, 2026-12-12).
    era: 'Fez, Tunis, Cairo, Aleppo, Baghdad · through the centuries',
    anchor: 'fez',
    status: 'soon',
    teaser: 'Sephardi and Mizrahi worlds, from the Atlas mountains to the Tigris.',
  },
  {
    id: 'shoah',
    title: 'Emigration and the Shoah',
    // Moves to the Americas (e.g. Salonica and Smyrna to New York), the Shoah in Sarajevo (from
    // September 1941), Salonica (from March 1943), Rhodes (July 1944) and occupied Tunisia (1942–43),
    // and the first violence in the Arab world such as the Farhud in Baghdad (June 1941).
    // Death tolls: give the lowest documented figure with "at least", or a range with who says what;
    // never a single uncertain number as fact.
    era: 'Sarajevo, Salonica, Rhodes, New York, Tunis · 1900–1945',
    anchor: 'rhodes',
    status: 'soon',
    teaser: 'Ladino speakers at Ellis Island, and the communities of Salonica and Rhodes deported in 1943 and 1944.',
  },
  {
    id: 'after1948',
    title: '1948 and after',
    // The founding of Israel, the waves of aliyah, the violence and departures from the Arab world
    // (Tripoli 1945, Aleppo and Aden 1947, Egypt after 1956), new homes in France, Montreal, Miami.
    era: 'Israel, Paris, Montreal, Miami · 1948–1990',
    anchor: 'jerusalem',
    status: 'soon',
    teaser: 'A new state, the end of communities that had lived in the Arab world for centuries, and new homes from Paris to Miami.',
  },
  {
    id: 'today',
    title: 'Sephardim today',
    // From 1992: 500 years after the expulsion, King Juan Carlos visited Madrid's Beth Yaacov
    // synagogue (31 March 1992). Contemporary figures (Dr. Cohen's list) go here and into Highlights.
    era: 'Since 1992',
    anchor: 'madrid',
    status: 'soon',
    teaser: 'Five hundred years after the expulsion: a king in a Madrid synagogue, new passports, and living Sephardi lives.',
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
