// Labels for the quiz: the classifications of the Sephardi Spaces Archive
// (https://sepharad.miami.edu/archive/), used as is so the game and the site speak the same
// language. Each question about a person or a community gets one; questions about a concept or an
// event (1492, the citizenship laws, the timelines, the name "Sepharad") get none.
//
// `archive`: the id of the person's Archive profile (https://sepharad.miami.edu/character/<id>/),
// whose classification is used. Without it, the person or community is not in the Archive and the
// label is the game's own choice of the closest classification, to be confirmed by Dr. Cohen.

export const CLASSIFICATIONS = [
  'Western Sephardi',
  'Eastern Sephardi',
  'Mizrahi Sephardi',
  'North African Sephardi',
  'Iberian Sephardi',
  'Crypto-Sephardi (Converso Legacy)',
  'Other Sephardi',
];

export const QUESTION_CLASSIFICATION = {
  // Highlights
  'h-doors': { label: 'Western Sephardi' }, // Spinoza, Lazarus and Pissarro, all three Western
  'h-lazarus': { label: 'Western Sephardi', archive: 133 },
  'h-spinoza': { label: 'Western Sephardi' }, // Amsterdam's Portuguese-Jewish community
  'h-ottoman': { label: 'Eastern Sephardi' }, // the exiles in the Ottoman Empire
  'h-pissarro': { label: 'Western Sephardi', archive: 616 }, // Portuguese-Jewish family via Bordeaux and St Thomas
  'h-cardozo': { label: 'Western Sephardi', archive: 64 },
  'h-maimonides': { label: 'Iberian Sephardi', archive: 375 },
  'h-fish': { label: 'Western Sephardi' }, // the Portuguese Jews of London
  'h-ladino': { label: 'Eastern Sephardi' }, // Ladino of the Ottoman Sephardim
  'h-disraeli': { label: 'Western Sephardi', archive: 403 },
  'h-torres': { label: 'Iberian Sephardi', archive: 618 }, // a converso; the Archive's own label
  'h-eisenkot': { label: 'North African Sephardi', archive: 320 },
  'h-salonica': { label: 'Eastern Sephardi' }, // the Sephardim of Ottoman Salonica
  'h-seinfeld': { label: 'Mizrahi Sephardi', archive: 617 }, // mother's family from Aleppo; the user's decision (2026-12-13)
  // The Dutch Jerusalem
  'd-amsterdam': { label: 'Western Sephardi' },
  'd-antwerp': { label: 'Crypto-Sephardi (Converso Legacy)' }, // New Christian merchants
  'd-vives': { label: 'Crypto-Sephardi (Converso Legacy)' }, // a converso family
  'd-press': { label: 'Western Sephardi', archive: 246 },
  'd-rembrandt': { label: 'Western Sephardi', archive: 246 },
  'd-london': { label: 'Western Sephardi', archive: 246 },
  'd-humble': { label: 'Western Sephardi', archive: 246 },
  'd-cherem': { label: 'Western Sephardi' }, // Spinoza, Amsterdam
  'd-ricardo': { label: 'Western Sephardi', archive: 432 },
  'd-bevis': { label: 'Western Sephardi' }, // London's Spanish and Portuguese congregation
  // New World
  'n-1654': { label: 'Western Sephardi' }, // the refugees from Dutch Brazil
  'n-stuyvesant': { label: 'Western Sephardi' },
  'n-shearith': { label: 'Western Sephardi' },
  'n-newport': { label: 'Western Sephardi' },
  'n-washington': { label: 'Western Sephardi', archive: 58 }, // Moses Seixas's letter
  'n-lopez': { label: 'Crypto-Sephardi (Converso Legacy)', archive: 57 },
  'n-curacao': { label: 'Western Sephardi' },
  'n-seixas': { label: 'Western Sephardi', archive: 52 },
  'n-yulee': { label: 'North African Sephardi', archive: 59 },
  'n-charleston': { label: 'Western Sephardi', archive: 145 }, // Isaac Harby
  // Sepharad before 1492
  'se-nagid': { label: 'Iberian Sephardi' },
  // Convert or leave
  'ex-suspicion': { label: 'Crypto-Sephardi (Converso Legacy)' },
  // The Ottoman refuge
  'ot-script': { label: 'Eastern Sephardi' }, // Istanbul's Ladino press
  // Italy: ghettos and free ports
  'it-ancona': { label: 'Crypto-Sephardi (Converso Legacy)' }, // Portuguese conversos of Ancona
  'it-ferrara': { label: 'Crypto-Sephardi (Converso Legacy)' }, // printed for returning conversos
  // Emigration and the Shoah
  'sh-sarajevo': { label: 'Eastern Sephardi' }, // Sephardi community in Ottoman lands since the 1500s
  'sh-farhud': { label: 'Mizrahi Sephardi' }, // the Jews of Baghdad
  // North Africa & the Middle East
  'e-tripoli': { label: 'North African Sephardi' }, // the Jews of Libya
  'e-aleppo': { label: 'Mizrahi Sephardi' }, // both Sephardi and Mizrahi roots; see the question
};

export function classificationFor(q) {
  return (q && QUESTION_CLASSIFICATION[q.id]) || null;
}
