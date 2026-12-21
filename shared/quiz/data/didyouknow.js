// "Did you know?" cards, shown once per round after the third question. Drafts with sources.
// Highlights has none: its factoids live in their own chapters (user, 2026-12-21).

export const DID_YOU_KNOW = [
  {
    id: 'dyk-guide',
    chapter: 'sepharad',
    text: 'Maimonides wrote his Guide for the Perplexed in Judeo-Arabic: Arabic written in Hebrew letters.',
    source: [{ label: 'Stanford Encyclopedia of Philosophy, "Maimonides"', url: 'https://plato.stanford.edu/entries/maimonides/' }],
  },
  {
    id: 'dyk-columbus-prologue',
    chapter: 'expulsion',
    text: 'The prologue of Columbus\'s journal of 1492 mentions the expulsion of the Jews from Spain, just before his own orders to sail.',
    source: [{ label: 'Journal of Columbus (Las Casas transcription), Medieval Sourcebook', url: 'https://fordham.edu/Halsall/source/columbus1.asp' }],
  },
  {
    id: 'dyk-esnoga',
    chapter: 'dutch',
    text: 'Amsterdam\'s Portuguese Synagogue, opened in 1675, has never had electric light. It is still lit by hundreds of candles.',
    source: [{ label: 'Jewish Cultural Quarter Amsterdam, "Portuguese Synagogue"', url: 'https://jck.nl/en/location/portuguese-synagogue' }],
  },
  {
    id: 'dyk-lenses',
    chapter: 'dutch',
    text: 'Spinoza earned part of his living by grinding lenses for microscopes and telescopes.',
    source: [{ label: 'Stanford Encyclopedia of Philosophy, "Baruch Spinoza"', url: 'https://plato.stanford.edu/entries/spinoza/' }],
  },
  {
    id: 'dyk-colossus',
    chapter: 'newworld',
    text: 'Emma Lazarus wrote "The New Colossus" in 1883 to help raise money for the Statue of Liberty\'s pedestal. It was set on a plaque inside the pedestal in 1903.',
    source: [{ label: 'National Park Service, Statue of Liberty: "The New Colossus"' }],
  },
  {
    id: 'dyk-sand',
    chapter: 'newworld',
    text: 'Only a handful of synagogues in the world still keep a floor of sand. One of them is in Curaçao, another in Kingston, Jamaica.',
    source: [{ label: 'Smithsonian Magazine, "Why Sand Covers the Floor of One of the Western Hemisphere\'s Oldest Synagogues"', url: 'https://www.smithsonianmag.com/travel/Caribbean-synagogue-sand-floor-180963581/' }],
  },
].map((d) => ({ status: 'draft', ...d }));
