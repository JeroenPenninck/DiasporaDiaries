// Seed figures for the demos. Draft texts written from published sources; every entry
// needs review by the Sephardi Spaces team before release.
//
// Fields:
//   names     given names the figure used (for name matching)
//   links     places by link type: born | lived | passed | died | descendants | linked
//             verified:false marks a link that still has to be checked
//   route     place ids in order, used for the map and for the route game
//   game      the figure's fixed mini-game type and its data
//   voice     narrator text; quotes only where the words are documented

export const FIGURES = [
  {
    id: 'gracia',
    name: 'Gracia Mendes Nasi',
    short: 'Doña Gracia',
    names: ['Gracia', 'Beatriz', 'Hannah'],
    dates: 'c. 1510 – 1569',
    classification: 'Western / Crypto-Sephardi',
    pin: 'ferrara',
    links: [
      { type: 'born', place: 'lisbon' },
      { type: 'lived', place: 'antwerp' },
      { type: 'lived', place: 'venice' },
      { type: 'lived', place: 'ferrara' },
      { type: 'lived', place: 'constantinople' },
      { type: 'linked', place: 'tiberias' },
    ],
    route: ['lisbon', 'antwerp', 'venice', 'ferrara', 'constantinople'],
    narrator: [
      'Born in Lisbon around 1510 into a family of conversos, Jews forced to become Christians, she was known as Beatriz de Luna. She married the merchant Francisco Mendes, and after his death in 1535 she took charge of one of the great trading houses of Europe.',
      'She moved her family and fortune from Lisbon to Antwerp, then to Venice and Ferrara, where she could live openly as a Jew under the name Gracia Nasi. In 1553 she settled in Constantinople, capital of the Ottoman Empire, and used her network to help other conversos escape the Inquisition.',
    ],
    record: {
      text: 'The Ferrara Bible (1553), a Spanish translation of the Hebrew Bible made for former conversos, appeared in an edition dedicated to Doña Gracia.',
    },
    game: {
      type: 'route',
      distractors: ['salonica', 'london', 'seville', 'fez'],
    },
    bonus: {
      q: 'Which name did she use while living as a Christian in Lisbon?',
      options: ['Beatriz de Luna', 'Isabel Mendes', 'Maria Nunes'],
      answer: 0,
    },
  },
  {
    id: 'lopez',
    name: 'Aaron Lopez',
    short: 'Aaron Lopez',
    names: ['Aaron', 'Duarte'],
    dates: '1731 – 1782',
    classification: 'Western / Crypto-Sephardi',
    pin: 'newport',
    links: [
      { type: 'born', place: 'lisbon' },
      { type: 'lived', place: 'newport' },
      { type: 'lived', place: 'leicester' },
      { type: 'died', place: 'newport', note: 'near Providence, Rhode Island' },
    ],
    route: ['lisbon', 'newport', 'leicester'],
    narrator: [
      'Born in Lisbon in 1731 as Duarte Lopez, into a converso family, he sailed to Newport, Rhode Island, in 1752. There he could live openly as a Jew, and he took the name Aaron.',
      'He became one of the leading merchants of colonial New England, trading in candles, ships and goods across the Atlantic, and supported Newport\'s synagogue, dedicated in 1763, which is today\'s Touro Synagogue. His trade also included voyages in the Atlantic slave trade, a part of his story this game does not hide.',
    ],
    game: {
      type: 'dilemma',
      situation:
        'December 1776. British troops occupy Newport. Aaron Lopez, a supporter of the American cause, has ships, warehouses and a large household in the town.',
      options: [
        { text: 'Stay in Newport and try to protect the business.' },
        { text: 'Move the family inland, to a town in Patriot hands.' },
        { text: 'Sail for the Caribbean, where you have trading partners.' },
      ],
      actual: 1,
      hint: 'Think about where the Patriots were strong.',
      outcome:
        'Lopez left Newport and settled his family in Leicester, Massachusetts, where they stayed for most of the war. In 1782, on the road back towards Newport, he drowned in a pond near Providence when his carriage went into the water.',
    },
    bonus: {
      q: 'Which Newport building did Lopez help to establish?',
      options: ['The Colony House', 'Touro Synagogue', 'The Brick Market'],
      answer: 1,
    },
  },
  {
    id: 'lazarus',
    name: 'Emma Lazarus',
    short: 'Emma Lazarus',
    names: ['Emma'],
    dates: '1849 – 1887',
    classification: 'Western Sephardi',
    pin: 'newyork',
    links: [
      { type: 'born', place: 'newyork' },
      { type: 'lived', place: 'newport', note: 'summers' },
      { type: 'passed', place: 'london' },
      { type: 'died', place: 'newyork' },
    ],
    route: ['newyork', 'newport', 'london', 'newyork'],
    narrator: [
      'Emma Lazarus was born in New York in 1849 into a family of Shearith Israel, the Spanish and Portuguese congregation founded by Sephardi Jews in the 1650s. She became a poet and translator and wrote about Jewish history, including a poem on the old synagogue of Newport (1867).',
      'In the 1880s she worked to help Jewish refugees arriving from Eastern Europe. In 1883 she wrote a sonnet to raise money for the pedestal of the Statue of Liberty. She travelled to England and France, and died in New York in 1887.',
    ],
    game: {
      type: 'document',
      title: '"The New Colossus" (1883), closing lines',
      source: 'Emma Lazarus, "The New Colossus", 1883. Placed on a plaque at the Statue of Liberty in 1903.',
      documented: true,
      text: 'Give me your {0}, your poor,\nYour huddled masses yearning to {1},\nThe wretched refuse of your teeming shore.\nSend these, the homeless, {2} to me,\nI lift my lamp beside the {3}!',
      blanks: [
        { answer: 'tired', options: ['weary', 'hungry'], extra: ['lost', 'brave'] },
        { answer: 'breathe free', options: ['be free', 'live free'], extra: ['find home', 'be heard'] },
        { answer: 'tempest-tost', options: ['storm-tossed', 'far-flung'], extra: ['sea-worn', 'wave-tossed'] },
        { answer: 'golden door', options: ['open door', 'harbor gate'], extra: ['silver gate', 'shining shore'] },
      ],
    },
    bonus: {
      q: 'In which year was the poem placed on a plaque at the Statue of Liberty?',
      options: ['1886', '1903', '1924'],
      answer: 1,
    },
  },
  {
    id: 'seixas',
    name: 'Gershom Mendes Seixas',
    short: 'Gershom Seixas',
    names: ['Gershom'],
    dates: '1745 – 1816',
    classification: 'Western Sephardi',
    pin: 'philadelphia',
    links: [
      { type: 'born', place: 'newyork' },
      { type: 'lived', place: 'stratford' },
      { type: 'lived', place: 'philadelphia' },
      { type: 'died', place: 'newyork' },
    ],
    route: ['newyork', 'stratford', 'philadelphia', 'newyork'],
    narrator: [
      'Gershom Mendes Seixas was born in New York in 1745, the son of a Portuguese converso father and an Ashkenazi mother. At 23 he became hazzan (minister) of Shearith Israel, the city\'s Spanish and Portuguese congregation.',
      'When the British took New York in 1776 he left with the congregation\'s Torah scrolls rather than serve under occupation. After the war he returned and became a public figure of the new republic.',
    ],
    game: {
      type: 'ordering',
      events: [
        { year: 1745, text: 'Born in New York' },
        { year: 1768, text: 'Becomes hazzan of Shearith Israel' },
        { year: 1776, text: 'Leaves British-occupied New York for Stratford, Connecticut' },
        { year: 1780, text: 'Leads Mikveh Israel in Philadelphia' },
        { year: 1784, text: 'Returns to Shearith Israel in New York' },
        { year: 1789, text: 'Among the clergy at George Washington\'s first inauguration' },
        { year: 1816, text: 'Dies in New York' },
      ],
    },
    bonus: {
      q: 'Seixas was a trustee of which college?',
      options: ['Harvard', 'Yale', 'Columbia'],
      answer: 2,
    },
  },
  {
    id: 'cardozo',
    name: 'Benjamin N. Cardozo',
    short: 'Benjamin Cardozo',
    names: ['Benjamin'],
    dates: '1870 – 1938',
    classification: 'Western Sephardi',
    pin: 'washington',
    links: [
      { type: 'born', place: 'newyork' },
      { type: 'lived', place: 'washington' },
      { type: 'died', place: 'portchester' },
    ],
    route: ['newyork', 'washington', 'portchester'],
    narrator: [
      'Benjamin Nathan Cardozo was born in New York in 1870 into a Sephardi family of Portuguese descent, members of Shearith Israel since colonial times.',
      'He became one of the most influential judges in American history: first on New York\'s highest court, then on the United States Supreme Court, where he was the second Jewish justice.',
    ],
    game: {
      type: 'ordering',
      events: [
        { year: 1870, text: 'Born in New York' },
        { year: 1889, text: 'Graduates from Columbia College' },
        { year: 1914, text: 'Joins the New York Court of Appeals' },
        { year: 1927, text: 'Becomes its Chief Judge' },
        { year: 1932, text: 'Appointed to the US Supreme Court' },
        { year: 1938, text: 'Dies in Port Chester, New York' },
      ],
    },
    bonus: {
      q: 'Whose seat on the Supreme Court did Cardozo take?',
      options: ['Oliver Wendell Holmes', 'Louis Brandeis', 'Felix Frankfurter'],
      answer: 0,
    },
  },
  {
    id: 'salomon',
    name: 'Haym Salomon',
    short: 'Haym Salomon',
    names: ['Haym'],
    dates: '1740 – 1785',
    classification: 'Other Sephardi',
    pin: 'philadelphia',
    links: [
      { type: 'born', place: 'leszno' },
      { type: 'lived', place: 'newyork' },
      { type: 'lived', place: 'philadelphia' },
      { type: 'died', place: 'philadelphia' },
    ],
    route: ['leszno', 'newyork', 'philadelphia'],
    narrator: [
      'Haym Salomon was born in 1740 in Leszno, Poland. According to family tradition he was of Sephardic descent; historians still discuss his origins. He reached New York around 1775 and joined the Patriot cause.',
      'As a broker in Philadelphia, where he belonged to the Spanish and Portuguese congregation Mikveh Israel, he sold bills of exchange that helped finance the Revolution, working with Superintendent of Finance Robert Morris. He died in 1785, leaving his family with little money.',
    ],
    game: {
      type: 'dilemma',
      situation:
        '1778, British-occupied New York. Salomon, recently married to Rachel Franks, has been arrested by the British for a second time and is in serious danger.',
      options: [
        { text: 'Stay, keep quiet and work for the occupiers.' },
        { text: 'Escape alone to Patriot territory and send for the family later.' },
        { text: 'Sail for Europe and start again.' },
      ],
      actual: 1,
      hint: 'The Continental Congress sat in Philadelphia.',
      outcome:
        'Salomon escaped to Philadelphia, where his family later joined him. Starting again with almost nothing, he became a broker and the Office of Finance\'s agent.',
    },
    bonus: {
      q: 'Which Philadelphia congregation did Salomon join?',
      options: ['Shearith Israel', 'Mikveh Israel', 'Touro'],
      answer: 1,
    },
  },
  {
    id: 'menasseh',
    name: 'Menasseh ben Israel',
    short: 'Menasseh ben Israel',
    names: ['Menasseh', 'Manoel'],
    dates: '1604 – 1657',
    classification: 'Western / Crypto-Sephardi',
    pin: 'amsterdam',
    links: [
      { type: 'born', place: 'madeira', verified: false },
      { type: 'lived', place: 'amsterdam' },
      { type: 'lived', place: 'london' },
      { type: 'died', place: 'middelburg' },
    ],
    route: ['madeira', 'amsterdam', 'london', 'middelburg'],
    narrator: [
      'Born around 1604 into a converso family, probably on Madeira, as Manoel Dias Soeiro. Around 1610 his family settled in Amsterdam, where they could return openly to Judaism.',
      'He became a rabbi, a scholar read by Jews and Christians alike, and in 1626 he founded the first Hebrew printing press in Amsterdam. In 1655 he went to London to ask Oliver Cromwell to let Jews live in England again. No formal decision was made, but a small Jewish community was soon allowed to live openly in London. He died in Middelburg in 1657.',
    ],
    record: {
      text: 'The Humble Addresses of Menasseh ben Israel, a Divine and Doctor of Physick, in behalf of the Jewish Nation (London, 1655).',
    },
    game: {
      type: 'route',
      distractors: ['lisbon', 'venice', 'fez', 'salonica'],
    },
    bonus: {
      q: 'Which English leader did Menasseh petition?',
      options: ['Charles I', 'Oliver Cromwell', 'Elizabeth I'],
      answer: 1,
    },
  },
  {
    id: 'pallache',
    name: 'Samuel Pallache',
    short: 'Samuel Pallache',
    names: ['Samuel'],
    dates: 'c. 1550 – 1616',
    classification: 'North African',
    pin: 'fez',
    links: [
      { type: 'born', place: 'fez' },
      { type: 'lived', place: 'amsterdam' },
      { type: 'died', place: 'thehague' },
    ],
    route: ['fez', 'amsterdam', 'thehague'],
    narrator: [
      'Samuel Pallache was born in Fez around 1550, into a family of rabbis descended from Jews expelled from Spain. He served the sultans of Morocco as a merchant and diplomat.',
      'Around 1608 he came to the Dutch Republic as an envoy of the Moroccan sultan, and he was among the first Jews to live in Amsterdam. Sephardi Spaces calls him "the Rabbi Pirate": he also sailed as a privateer against Spanish ships.',
    ],
    game: {
      type: 'document',
      title: 'A life on one card',
      source: 'Summary written for the game from published biographies.',
      documented: false,
      text: 'Samuel Pallache, born in {0} around 1550, served the Sultan of {1}. In {2} he helped conclude a treaty of friendship between Morocco and the Dutch Republic. He also sailed as a {3} against Spanish ships, and died in The Hague in 1616.',
      blanks: [
        { answer: 'Fez', options: ['Tetouan', 'Salonica'], extra: ['Seville', 'Lisbon'] },
        { answer: 'Morocco', options: ['the Ottoman Empire', 'Spain'], extra: ['Portugal', 'Venice'] },
        { answer: '1610', options: ['1492', '1654'], extra: ['1588', '1700'] },
        { answer: 'privateer', options: ['fisherman', 'admiral'], extra: ['missionary', 'whaler'] },
      ],
    },
    bonus: {
      q: 'Where is Pallache buried?',
      options: ['Bevis Marks, London', 'Beth Haim, Ouderkerk aan de Amstel', 'The Lido, Venice'],
      answer: 1,
    },
  },
  {
    id: 'gratz',
    name: 'Rebecca Gratz',
    short: 'Rebecca Gratz',
    names: ['Rebecca'],
    dates: '1781 – 1869',
    classification: 'Other Sephardi',
    pin: 'philadelphia',
    links: [
      { type: 'born', place: 'philadelphia' },
      { type: 'lived', place: 'philadelphia' },
      { type: 'died', place: 'philadelphia' },
    ],
    route: ['philadelphia'],
    narrator: [
      'Rebecca Gratz was born in Philadelphia in 1781. Her family had come from Central Europe, but they prayed at Mikveh Israel, the city\'s congregation of the Spanish and Portuguese rite; for that reason Sephardi Spaces counts her among the "Other Sephardi".',
      'She never married, and spent her life founding and running charities: for poor women, for orphans of every faith, and for Jewish children. Her Hebrew Sunday School, opened in 1838, became the model for Jewish religious schools across America.',
    ],
    game: {
      type: 'ordering',
      events: [
        { year: 1781, text: 'Born in Philadelphia' },
        { year: 1801, text: 'Helps found a society for women and children in need' },
        { year: 1815, text: 'Helps found the Philadelphia Orphan Asylum' },
        { year: 1819, text: 'Founds the Female Hebrew Benevolent Society' },
        { year: 1838, text: 'Opens the Hebrew Sunday School' },
        { year: 1855, text: 'Helps found the Jewish Foster Home' },
        { year: 1869, text: 'Dies in Philadelphia' },
      ],
    },
    bonus: {
      q: 'A popular legend links her to which novel\'s Jewish heroine?',
      options: ['Ivanhoe', 'Oliver Twist', 'Daniel Deronda'],
      answer: 0,
    },
  },
];

export const figureById = (id) => FIGURES.find((f) => f.id === id);
