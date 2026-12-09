// Archival images for "More Than You Know", from Wikimedia Commons, resized and stored with the
// game (assets/quiz/) so an embed does not depend on another site. Only public-domain or
// openly licensed files; every image keeps its credit, license and Commons page.
// Images show documented people, places and objects only: no imagined likenesses.

const COMMONS = 'https://commons.wikimedia.org/wiki/';

export const IMAGES = {
  'sarajevo-haggadah': {
    alt: 'An illuminated page of the Sarajevo Haggadah',
    caption: 'The Sarajevo Haggadah, an illuminated Passover book made in Catalonia around 1350.',
    credit: 'National Museum of Bosnia and Herzegovina. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Sarajevska_hagada.jpg`,
  },
  lazarus: {
    alt: 'Portrait engraving of Emma Lazarus',
    caption: 'Emma Lazarus, engraved by T. Johnson after a photograph by W. Kurtz, 1888.',
    credit: 'Library of Congress. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Emma_Lazarus_-_engraved_by_T._Johnson_;_photographed_by_W._Kurtz._LCCN99402695.jpg`,
  },
  spinoza: {
    alt: 'Painted portrait of Baruch Spinoza with long dark hair',
    caption: 'Baruch Spinoza, anonymous portrait, around 1665.',
    credit: 'Herzog August Bibliothek, Wolfenbüttel. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Spinoza.jpg`,
  },
  'constantinople-1572': {
    alt: 'Bird\'s-eye view of Constantinople and the Golden Horn',
    caption: 'Constantinople in Braun and Hogenberg\'s book of city views, 1572.',
    credit: 'Heidelberg University Library. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Braun_Bzyantium_Constantinopolis_UBHD.jpg`,
  },
  pissarro: {
    alt: 'Self-portrait of Camille Pissarro with a full grey beard',
    caption: 'Camille Pissarro, Self-portrait, 1873.',
    credit: 'Musée d\'Orsay, Paris. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Camille_Pissarro_-_Autoportrait_-_1873.jpg`,
  },
  cardozo: {
    alt: 'Photograph of Justice Benjamin N. Cardozo',
    caption: 'Benjamin N. Cardozo, around 1932. Photograph by Harris & Ewing.',
    credit: 'Library of Congress. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Benjamin_Cardozo.jpg`,
  },
  'moreh-nevukhim-1349': {
    alt: 'A Hebrew manuscript page of the Guide for the Perplexed',
    caption: 'A Hebrew manuscript of Maimonides\' Guide for the Perplexed, 1349.',
    credit: 'Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Maimonides,_Moreh_nevukim_1349_1.png`,
  },
  'avanti-1912': {
    alt: 'Front page of the newspaper Avanti in Hebrew letters',
    caption: 'Avanti, a Ladino newspaper of Salonica, 1912.',
    credit: 'Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Avanti_Ladino_Newspaper.jpg`,
  },
  disraeli: {
    alt: 'Photograph of Benjamin Disraeli in later life',
    caption: 'Benjamin Disraeli, around 1878. Photograph by W. & D. Downey.',
    credit: 'Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Benjamin_Disraeli_by_W%26D_Downey,_c1878.jpg`,
  },
  'esnoga-de-witte': {
    alt: 'Painting of the bright interior of the Portuguese Synagogue in Amsterdam, with worshippers',
    caption: 'Emanuel de Witte, Interior of the Portuguese Synagogue in Amsterdam, around 1680.',
    credit: 'Rijksmuseum, Amsterdam. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Interieur_van_de_Portugese_synagoge_te_Amsterdam_Rijksmuseum_SK-A-3738.jpeg`,
  },
  'menasseh-1642': {
    alt: 'Engraved portrait of Menasseh ben Israel in an oval frame',
    caption: 'Menasseh ben Israel, engraved by Salom Italia, 1642.',
    credit: 'Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Menasseh_ben_Israel_1642.jpg`,
  },
  'piedra-gloriosa': {
    alt: 'Rembrandt etching of the great statue from Nebuchadnezzar\'s dream',
    caption: 'Rembrandt, the statue from Nebuchadnezzar\'s dream, one of his four etchings for Piedra gloriosa, 1655.',
    credit: 'Rijksmuseum, Amsterdam. CC0.',
    license: 'CC0',
    page: `${COMMONS}File:Het_beeld_uit_de_droom_van_Nebukadnezar_Vier_illustraties_voor_Spaans_boek,_RP-P-OB-67A.jpg`,
  },
  'cromwell-cooper': {
    alt: 'Miniature portrait of Oliver Cromwell',
    caption: 'Oliver Cromwell, by Samuel Cooper, 1653.',
    credit: 'Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Cooper,_Oliver_Cromwell.jpg`,
  },
  ricardo: {
    alt: 'Painted portrait of David Ricardo',
    caption: 'David Ricardo, by Thomas Phillips, 1821.',
    credit: 'Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Portrait_of_David_Ricardo_by_Thomas_Phillips.jpg`,
  },
  'bevis-marks': {
    alt: 'Interior of Bevis Marks Synagogue with brass chandeliers and wooden benches',
    caption: 'Bevis Marks Synagogue, London, opened in 1701.',
    credit: 'Photo: Deror avi, 2008. Attribution.',
    license: 'Attribution',
    page: `${COMMONS}File:Bevis_Marks_Synagogue_P6110041.JPG`,
  },
  stuyvesant: {
    alt: 'Painted portrait of Peter Stuyvesant',
    caption: 'Peter Stuyvesant, around 1660, attributed to Hendrick Couturier.',
    credit: 'Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:Petrus_(Peter_Pieter)_Stuyvesant_portrait_c1660_(cropped).jpg`,
  },
  touro: {
    alt: 'The brick front of Touro Synagogue in Newport',
    caption: 'Touro Synagogue, Newport, dedicated in 1763.',
    credit: 'Photo: Kenneth C. Zirkel, 2017. CC BY-SA 4.0.',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}File:Touro_Synagogue,_Newport,_Rhode_Island.jpg`,
  },
  'curacao-synagogue': {
    alt: 'Interior of the Mikvé Israel-Emanuel synagogue in Curaçao',
    caption: 'Mikvé Israel-Emanuel, Willemstad, Curaçao.',
    credit: 'Photo: Dolly442, 2008. CC BY-SA 3.0.',
    license: 'CC BY-SA 3.0',
    page: `${COMMONS}File:Cura%C3%A7ao_synagogue2.jpg`,
  },
  yulee: {
    alt: 'Photograph of David Levy Yulee',
    caption: 'David Levy Yulee, between 1855 and 1865. Photograph by Mathew Brady\'s studio.',
    credit: 'Library of Congress. Public domain.',
    license: 'Public domain',
    page: `${COMMONS}File:David_Levy_Yulee_-_Brady-Handy.jpg`,
  },
  'beth-elohim': {
    alt: 'The columned front of Kahal Kadosh Beth Elohim in Charleston',
    caption: 'Kahal Kadosh Beth Elohim, Charleston.',
    credit: 'Photo: Oleg Yunakov, 2026. CC BY-SA 4.0.',
    license: 'CC BY-SA 4.0',
    page: `${COMMONS}File:Kahal_Kadosh_Beth_Elohim_-_01.jpg`,
  },
};

// Which image goes with which question.
export const QUESTION_IMAGES = {
  'h-sepharad': 'sarajevo-haggadah',
  'h-lazarus': 'lazarus',
  'h-spinoza': 'spinoza',
  'h-ottoman': 'constantinople-1572',
  'h-pissarro': 'pissarro',
  'h-cardozo': 'cardozo',
  'h-maimonides': 'moreh-nevukhim-1349',
  'h-ladino': 'avanti-1912',
  'h-disraeli': 'disraeli',
  'd-amsterdam': 'esnoga-de-witte',
  'd-press': 'menasseh-1642',
  'd-humble': 'menasseh-1642',
  'd-london': 'cromwell-cooper',
  'd-rembrandt': 'piedra-gloriosa',
  'd-cherem': 'spinoza',
  'd-order': 'esnoga-de-witte',
  'd-ricardo': 'ricardo',
  'd-bevis': 'bevis-marks',
  'n-stuyvesant': 'stuyvesant',
  'n-newport': 'touro',
  'n-washington': 'touro',
  'n-curacao': 'curacao-synagogue',
  'n-yulee': 'yulee',
  'n-charleston': 'beth-elohim',
};

export const IMAGE_DIR = 'assets/quiz/';

// Chosen and license-checked, but not yet downloaded: Wikimedia rate-limited the download.
// Fetch them with `python3 tools/fetch_quiz_images.py`, then remove them from this list.
export const PENDING = [
  'sarajevo-haggadah', 'lazarus', 'constantinople-1572', 'pissarro', 'moreh-nevukhim-1349',
  'avanti-1912', 'disraeli', 'esnoga-de-witte', 'menasseh-1642', 'piedra-gloriosa',
  'cromwell-cooper', 'ricardo', 'bevis-marks', 'stuyvesant', 'touro', 'curacao-synagogue',
  'yulee', 'beth-elohim',
];

export function imageFor(q) {
  const key = q && QUESTION_IMAGES[q.id];
  const img = key && !PENDING.includes(key) && IMAGES[key];
  return img ? { ...img, key, src: `${IMAGE_DIR}${key}.jpg` } : null;
}
