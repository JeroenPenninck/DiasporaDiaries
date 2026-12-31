// "Did you know?" cards, at most one per round. Drafts with sources. For a good fact that has another
// point than Sephardi history itself, but the text must still say what the Sephardi link is (user,
// 2026-12-31). `image`: a key of images.js; `calm`: no automatic Next; `needs`: the id of a question
// the card would give away, so it comes only after that question.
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
    text: 'Spinoza, born into Amsterdam\'s Portuguese-Jewish community, earned part of his living by grinding lenses for microscopes and telescopes.',
    source: [{ label: 'Stanford Encyclopedia of Philosophy, "Baruch Spinoza"', url: 'https://plato.stanford.edu/entries/spinoza/' }],
  },
  {
    id: 'dyk-colossus',
    chapter: 'newworld',
    text: 'Emma Lazarus, from an old Sephardi family of New York, wrote "The New Colossus" in 1883 to help raise money for the Statue of Liberty\'s pedestal. It was set on a plaque inside the pedestal in 1903.',
    source: [{ label: 'National Park Service, Statue of Liberty: "The New Colossus"' }],
  },
  {
    id: 'dyk-sand',
    chapter: 'newworld',
    text: 'Only a handful of synagogues in the world still keep a floor of sand, a tradition of Dutch and Portuguese Jews. One of them is in Curaçao, another in Kingston, Jamaica.',
    source: [{ label: 'Smithsonian Magazine, "Why Sand Covers the Floor of One of the Western Hemisphere\'s Oldest Synagogues"', url: 'https://www.smithsonianmag.com/travel/Caribbean-synagogue-sand-floor-180963581/' }],
  },
  {
    id: 'dyk-musa',
    chapter: 'sepharad',
    text: 'This famous portrait of an African king, Mansa Musa of Mali, is on the Catalan Atlas of about 1375. The atlas is attributed to a Jew of medieval Spain: Cresques Abraham of Majorca.',
    needs: 'se-atlas',
    image: 'catalan-atlas-musa',
    source: [
      { label: 'Laure Rioust, on the Catalan Atlas, Bibliothèque nationale de France, Gallica blog', url: 'https://gallica.bnf.fr/accueil/fr/html/entre-mythes-et-geopolitique-latlas-catalan-du-roi-charles-v' },
      { label: 'Encyclopaedia Judaica, 2nd ed., "Cresques, Abraham", via Encyclopedia.com', url: 'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/cresques-abraham' },
    ],
  },
  {
    id: 'dyk-carvajal',
    chapter: 'expulsion',
    text: 'Luis de Carvajal, from a converso family, was burned by the Inquisition in Mexico in 1596 because he lived as a Jew in secret. He left his life story in a book smaller than a hand. Stolen in 1932, it turned up at auctions in London and New York more than 80 years later, and in 2017 it went home to Mexico.',
    source: [
      { label: 'Princeton Alumni Weekly, on Leonard Milberg and the Carvajal manuscripts (2018)', url: 'https://paw.princeton.edu/article/leonard-milberg-53-helps-return-16th-century-texts-rightful-home' },
      { label: 'The Guardian, "Missing 400-year-old Jewish manuscript to return to Mexico" (4 March 2017)', url: 'https://www.theguardian.com/world/2017/mar/04/missing-400-year-old-jewish-manuscript-to-return-to-mexico' },
    ],
  },
  {
    id: 'dyk-pereira',
    chapter: 'dutch',
    text: 'In 1750 Jacob Rodrigues Pereira, a Portuguese Jew from Bordeaux, was presented to King Louis XV with a deaf pupil he had taught to speak. He also spoke for the "Portuguese nation" of Bordeaux, and wrote on its behalf to the communities of Amsterdam and London.',
    source: [
      { label: 'Evelyne Oliel-Grausz, article in Archives Juives 37/1 (2004)', url: 'https://shs.cairn.info/revue-archives-juives1-2004-1-page-28?lang=fr' },
      { label: 'Susan Plann, A Silent Minority, University of California Press, ch. 3', url: 'https://publishing.cdlib.org/ucpressebooks/view?docId=ft338nb1x6&chunk.id=d0e1559' },
    ],
  },
  {
    id: 'dyk-ghetto',
    chapter: 'italy',
    text: 'The word "ghetto" probably comes from a copper foundry that once stood in that part of Venice. From 1589 merchants of Spanish and Portuguese converso families could live there openly as Jews. The rules of their synagogue became a model for the Sephardi community of Amsterdam, and later for London and New York.',
    source: [
      { label: 'Encyclopaedia Judaica, 2nd ed., "Venice", via Jewish Virtual Library', url: 'https://jewishvirtuallibrary.org/jsource/judaica/ejud_0002_0020_0_20364.html' },
      { label: 'Benjamin Ravid, "From Geographical Realia to Historiographical Symbol: The Odyssey of the Word Ghetto"', url: 'https://faculty.history.umd.edu/BCooperman/NewCity/Geographical.html' },
    ],
  },
  {
    id: 'dyk-kira',
    chapter: 'ottoman',
    text: 'Kiras, usually Jewish women, bought goods and carried letters for the women of the sultan\'s harem. The best known, Esther Handali, was of Sephardi origin: in 1582, ninety years after the expulsion, she wrote to Venice in Spanish.',
    source: [
      { label: 'Encyclopaedia Judaica, 2nd ed., "Kiera", via Encyclopedia.com', url: 'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/kiera' },
      { label: 'Encyclopaedia Judaica, 2nd ed., "Handali, Esther", via Jewish Virtual Library', url: 'https://jewishvirtuallibrary.org/esther-handali' },
    ],
  },
  {
    id: 'dyk-eskenazi',
    chapter: 'ottoman',
    text: 'Roza Eskenazi, born into a Sephardi family in Constantinople, became the queen of rebetiko, the music of the Greek cities and ports. Her real age she kept a secret all her life.',
    source: [
      { label: 'Jewish Women\'s Archive, "Roza Eskenazi"', url: 'https://jwa.org/encyclopedia/article/eskenazi-roza' },
      { label: 'The Guardian, "Roza Eskenazi: My Sweet Canary" (4 November 2014)', url: 'https://www.theguardian.com/music/2014/nov/04/roza-eskenazi-my-sweet-canary' },
    ],
  },
  {
    id: 'dyk-carvalho',
    chapter: 'newworld',
    text: 'In the winter of 1853–54 Solomon Nunes Carvalho, from a Sephardi family in Charleston, crossed the Rocky Mountains as a photographer with the explorer John C. Frémont. In his book he also tells how hard it was to keep kosher on the way.',
    source: [
      { label: 'Library of Congress, Picture This blog, on Solomon Nunes Carvalho (2017)', url: 'https://blogs.loc.gov/picturethis/2017/11/camera-and-locomotive-two-tracks-across-the-continent-solomon-nunes-carvalho-expedition-photographer/' },
      { label: 'Jewish Museum of the American West, "Solomon Nunes Carvalho"', url: 'https://www.jmaw.org/solomon-nunes-carvalho-early-jewish-community-pioneer-artist-photographer' },
    ],
  },
  {
    id: 'dyk-geniza',
    chapter: 'east',
    text: 'For centuries the Ben Ezra Synagogue in Old Cairo kept its worn-out Hebrew writings, because they might contain God\'s name. Among the hundreds of thousands of pages are about 60 in the handwriting of Maimonides, the great scholar from Córdoba, and also a shopping list with a fat chicken.',
    source: [
      { label: 'Cambridge Digital Library, "Cairo Genizah"', url: 'https://cudl.lib.cam.ac.uk/collections/genizah/' },
      { label: 'University of Cambridge, "Discarded History: Treasures of the Cairo Genizah"', url: 'https://www.cam.ac.uk/stories/discarded-history-treasures-of-the-cairo-genizah' },
      { label: 'University of Cambridge, "New, handwritten Maimonides texts discovered at Cambridge University Library" (2023)', url: 'https://www.cam.ac.uk/stories/maimonides-fragments-discovered' },
    ],
  },
  {
    id: 'dyk-montalcini',
    chapter: 'shoah',
    text: 'Rita Levi-Montalcini came from a family that Italy\'s national biographical dictionary calls Sephardi. When the racial laws of 1938 drove her out of the University of Turin, she went on with her research in her bedroom, with instruments made from sewing needles. In 1986 she shared the Nobel Prize in Medicine.',
    calm: true,
    source: [
      { label: 'NobelPrize.org, "Rita Levi-Montalcini: Biographical"', url: 'https://www.nobelprize.org/prizes/medicine/1986/levi-montalcini/biographical/' },
      { label: 'NobelPrize.org, "Women who changed science: Rita Levi-Montalcini"', url: 'https://www.nobelprize.org/stories/women-who-changed-science/rita-levi-montalcini/' },
      { label: 'Treccani, Dizionario Biografico degli Italiani, "Levi-Montalcini, Rita" (in Italian)', url: 'https://www.treccani.it/enciclopedia/rita-levi-montalcini_(Dizionario-Biografico)/' },
    ],
  },
  {
    id: 'dyk-canetti',
    chapter: 'after1948',
    text: 'The writer Elias Canetti grew up with Ladino in Ruse, Bulgaria, but wrote in German, his third language. In 1981 he won the Nobel Prize in Literature.',
    source: [
      { label: 'NobelPrize.org, "Elias Canetti: Biographical"', url: 'https://www.nobelprize.org/prizes/literature/1981/canetti/biographical/' },
      { label: 'Encyclopaedia Britannica, "Elias Canetti"', url: 'https://www.britannica.com/biography/Elias-Canetti' },
    ],
  },
  {
    id: 'dyk-cassin',
    chapter: 'after1948',
    text: 'René Cassin, born in Bayonne and partly from a family of Spanish Jews, helped draft the Universal Declaration of Human Rights in 1948. Twenty years later he received the Nobel Peace Prize.',
    source: [
      { label: 'Jay Winter and Antoine Prost, René Cassin and Human Rights, Cambridge University Press, 2013 (chapter summary)', url: 'https://www.cambridge.org/core/books/abs/rene-cassin-and-human-rights/family-and-education-18871914/9A9FA3C17336C0833FE36FC4F54189E7' },
      { label: 'NobelPrize.org, "René Cassin: Biographical"', url: 'https://www.nobelprize.org/prizes/peace/1968/cassin/biographical/' },
    ],
  },
].map((d) => ({ status: 'draft', ...d }));

/**
 * The cards a round of a chapter can draw from: those the player has not seen yet, and when all are
 * seen, all of them again (`again`: false gives none instead). `facts` and `answers` come from the
 * player's progress. A card that `needs` a question waits until that question has been answered.
 */
export function factsFor(chapter, { facts = [], answers = {} } = {}, again = true) {
  const all = DID_YOU_KNOW.filter((d) => d.chapter === chapter && (!d.needs || d.needs in answers));
  const fresh = all.filter((d) => !facts.includes(d.id));
  return fresh.length || !again ? fresh : all;
}
