// The characters of the demo. Draft texts written from published sources; every entry
// needs review by the Sephardi Spaces team before release.
//
// Fields:
//   names     given names the figure used (for name matching)
//   links     places by link type: born | lived | passed | died | descendants | linked
//             verified:false marks a link that still has to be checked
//   route     place ids in the order of the life, used for maps and the route game
//   narrator  narrator text; the figures speak only through documented words
//   games     data for all four game modes: route, ordering, document, dilemma
//   frames    story-mode framing: heirloom (an imagined object) and detective (a case line)

export const GAME_MODES = ['route', 'ordering', 'document', 'dilemma'];

export const FIGURES = [
  {
    id: 'gracia',
    name: 'Gracia Mendes Nasi',
    short: 'Doña Gracia',
    names: ['Gracia', 'Beatriz', 'Hannah'],
    dates: 'c. 1510 – 1569',
    classification: 'Western / Crypto-Sephardi',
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
    games: {
      route: { distractors: ['salonica', 'london', 'seville', 'fez'] },
      ordering: {
        events: [
          { year: 1510, text: 'Born in Lisbon as Beatriz de Luna' },
          { year: 1528, text: 'Marries the merchant Francisco Mendes' },
          { year: 1535, text: 'Widowed, she takes over the family\'s trading house' },
          { year: 1537, text: 'Moves to Antwerp' },
          { year: 1545, text: 'Leaves Antwerp for Venice' },
          { year: 1549, text: 'Lives openly as a Jew in Ferrara' },
          { year: 1553, text: 'Settles in Constantinople' },
        ],
      },
      document: {
        title: 'A life on one card',
        source: 'Summary written for the game from published biographies.',
        documented: false,
        text: 'Born in {0} around 1510 as Beatriz de Luna, she grew up as a {1}, outwardly Christian. After her husband\'s death in {2} she ran the House of Mendes. In 1553 the Ferrara Bible, a {3} translation of the Hebrew Bible, appeared in an edition dedicated to her.',
        blanks: [
          { answer: 'Lisbon', options: ['Seville', 'Toledo'], extra: ['Granada', 'Porto'] },
          { answer: 'converso', options: ['Protestant', 'Muslim'], extra: ['monk', 'pilgrim'] },
          { answer: '1535', options: ['1492', '1600'], extra: ['1510', '1580'] },
          { answer: 'Spanish', options: ['Latin', 'Greek'], extra: ['Dutch', 'Arabic'] },
        ],
      },
      dilemma: {
        situation:
          'Antwerp, in the 1540s. The emperor\'s officials are investigating secret Jews among the Portuguese merchants, and a powerful Catholic nobleman is pressing to marry Gracia\'s young daughter. The family fortune is at risk.',
        options: [
          { text: 'Agree to the marriage to protect the family.' },
          { text: 'Stay and fight it out in the courts.' },
          { text: 'Quietly leave Antwerp with the family and as much of the fortune as possible.' },
        ],
        actual: 2,
        hint: 'She moved on many times in her life.',
        outcome:
          'She left Antwerp with her daughter and moved to Venice, while the authorities tried to seize what remained of the business. Again and again she moved the family and its wealth towards places where they could live as Jews.',
      },
    },
    frames: {
      heirloom: {
        object: 'a copy of the Ferrara Bible',
        line: 'In our story, a copy of the Ferrara Bible, printed in 1553 in the year she reached Constantinople, travels in her baggage.',
      },
      detective: { line: 'Case file: a merchant who lived under three names. Which records belong to her?' },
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
    games: {
      route: { distractors: ['curacao', 'kingston', 'savannah', 'london'] },
      ordering: {
        events: [
          { year: 1731, text: 'Born in Lisbon as Duarte Lopez' },
          { year: 1752, text: 'Arrives in Newport and takes the name Aaron' },
          { year: 1762, text: 'Refused naturalisation in Rhode Island, he is naturalised in Massachusetts' },
          { year: 1763, text: 'Newport\'s synagogue is dedicated' },
          { year: 1776, text: 'Leaves Newport as war reaches Rhode Island' },
          { year: 1782, text: 'Drowns near Providence on the way back to Newport' },
        ],
      },
      document: {
        title: 'A life on one card',
        source: 'Summary written for the game from published biographies.',
        documented: false,
        text: 'Born in {0} in 1731 as Duarte Lopez, he reached {1} in 1752 and took the name Aaron. Refused naturalisation in Rhode Island, he was naturalised in {2} in 1762. Among his many goods were {3}, made from whale oil.',
        blanks: [
          { answer: 'Lisbon', options: ['Madrid', 'Amsterdam'], extra: ['London', 'Bordeaux'] },
          { answer: 'Newport', options: ['Boston', 'Charleston'], extra: ['Philadelphia', 'Savannah'] },
          { answer: 'Massachusetts', options: ['New York', 'Virginia'], extra: ['Connecticut', 'Georgia'] },
          { answer: 'spermaceti candles', options: ['silk scarves', 'clay pipes'], extra: ['wool hats', 'sugar loaves'] },
        ],
      },
      dilemma: {
        situation:
          'The Revolution reaches Rhode Island. British warships threaten Newport and the town will soon be occupied. Aaron Lopez, a supporter of the American cause, has ships, warehouses and a large household there.',
        options: [
          { text: 'Stay in Newport and try to protect the business.' },
          { text: 'Move the family inland, to a town in Patriot hands.' },
          { text: 'Sail for the Caribbean, where you have trading partners.' },
        ],
        actual: 1,
        hint: 'Think about where the Patriots were strong.',
        outcome:
          'Lopez moved his family inland to Leicester, Massachusetts, where they stayed for most of the war. In 1782, on the road back towards Newport, he drowned in a pond near Providence when his carriage went into the water.',
      },
    },
    frames: {
      heirloom: {
        object: 'a spermaceti-candle mould',
        line: 'In our story, a brass mould from his Newport candle works goes with the family wherever they move.',
      },
      detective: { line: 'Case file: a Lisbon-born merchant with two first names and a town in wartime.' },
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
    links: [
      { type: 'born', place: 'newyork' },
      { type: 'lived', place: 'newport', note: 'summers' },
      { type: 'passed', place: 'london' },
      { type: 'passed', place: 'paris' },
      { type: 'died', place: 'newyork' },
    ],
    route: ['newyork', 'newport', 'london', 'paris', 'newyork'],
    narrator: [
      'Emma Lazarus was born in New York in 1849 into a family of Shearith Israel, the Spanish and Portuguese congregation founded by Sephardi Jews in the 1650s. She became a poet and translator, and wrote about Jewish history, including a poem on the old synagogue of Newport (1867), where her family spent its summers.',
      'In the 1880s she worked to help Jewish refugees arriving from Eastern Europe. In 1883 she wrote a sonnet to raise money for the pedestal of the Statue of Liberty. She travelled to England and France, and died in New York in 1887.',
    ],
    games: {
      route: { distractors: ['lisbon', 'savannah', 'havana', 'venice'] },
      ordering: {
        events: [
          { year: 1849, text: 'Born in New York' },
          { year: 1866, text: 'Publishes her first book of poems and translations' },
          { year: 1867, text: 'Writes a poem on the synagogue of Newport' },
          { year: 1882, text: 'Helps Jewish refugees arriving from Eastern Europe' },
          { year: 1883, text: 'Writes "The New Colossus"' },
          { year: 1887, text: 'Dies in New York' },
          { year: 1903, text: 'Her sonnet is placed on a plaque at the Statue of Liberty' },
        ],
      },
      document: {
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
      dilemma: {
        situation:
          '1883. The organisers of an art auction to pay for the Statue of Liberty\'s pedestal ask Emma Lazarus for a poem. She is a respected poet, and she does not like writing to order.',
        options: [
          { text: 'Politely decline: poems should not be written on demand.' },
          { text: 'Write a new poem about what the statue could mean to newcomers.' },
          { text: 'Send an older poem that is already finished.' },
        ],
        actual: 1,
        hint: 'Think of the refugees she was helping that year.',
        outcome:
          'At first she said no. Persuaded to think of the refugees she was helping, she wrote "The New Colossus", which calls the statue the "Mother of Exiles". The poem was largely forgotten until 1903, when it was placed on a plaque inside the pedestal.',
      },
    },
    frames: {
      heirloom: {
        object: 'a notebook of translations',
        line: 'In our story, a worn notebook of her translations of medieval Hebrew poets from Spain never leaves her desk.',
      },
      detective: { line: 'Case file: a damaged poem whose lines changed how a statue is seen.' },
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
    links: [
      { type: 'born', place: 'newyork' },
      { type: 'lived', place: 'stratford' },
      { type: 'lived', place: 'philadelphia' },
      { type: 'died', place: 'newyork' },
    ],
    route: ['newyork', 'stratford', 'philadelphia', 'newyork'],
    narrator: [
      'Gershom Mendes Seixas was born in New York in 1745, the son of a Portuguese converso father and an Ashkenazi mother. At 23 he became hazzan (minister) of Shearith Israel, the city\'s Spanish and Portuguese congregation.',
      'During the Revolution he sided with independence. After the war he became a public figure of the new republic, and served as a trustee of Columbia College.',
    ],
    games: {
      route: { distractors: ['savannah', 'london', 'curacao', 'kingston'] },
      ordering: {
        events: [
          { year: 1745, text: 'Born in New York' },
          { year: 1768, text: 'Becomes hazzan of Shearith Israel' },
          { year: 1776, text: 'Leaves New York for Stratford, Connecticut' },
          { year: 1780, text: 'Leads Mikveh Israel in Philadelphia' },
          { year: 1784, text: 'Returns to Shearith Israel in New York' },
          { year: 1789, text: 'Among the clergy at George Washington\'s first inauguration' },
          { year: 1816, text: 'Dies in New York' },
        ],
      },
      document: {
        title: 'A life on one card',
        source: 'Summary written for the game from published biographies.',
        documented: false,
        text: 'Born in {0} in 1745, Gershom Mendes Seixas became hazzan of {1}. When the British took the city in {2} he left rather than serve under occupation. In 1789 he was among the clergy at the inauguration of {3}.',
        blanks: [
          { answer: 'New York', options: ['Boston', 'Newport'], extra: ['Charleston', 'London'] },
          { answer: 'Shearith Israel', options: ['Bevis Marks', 'Touro Synagogue'], extra: ['Mikveh Israel', 'Kahal Kadosh'] },
          { answer: '1776', options: ['1754', '1812'], extra: ['1783', '1789'] },
          { answer: 'George Washington', options: ['John Adams', 'Thomas Jefferson'], extra: ['James Madison', 'Benjamin Franklin'] },
        ],
      },
      dilemma: {
        situation:
          '1776. British forces are about to take New York. Seixas, the minister of Shearith Israel, supports independence. Some members of the congregation will stay in the occupied city.',
        options: [
          { text: 'Stay and keep the synagogue open under British rule.' },
          { text: 'Leave the city, taking the congregation\'s Torah scrolls with you.' },
          { text: 'Hide the scrolls in the city and wait.' },
        ],
        actual: 1,
        hint: 'He would not serve under the occupiers.',
        outcome:
          'Seixas closed the synagogue and left with the Torah scrolls, first for Stratford, Connecticut, and later for Philadelphia, where he led Mikveh Israel until he could return to New York in 1784.',
      },
    },
    frames: {
      heirloom: {
        object: 'a silver Torah pointer',
        line: 'In our story, a silver Torah pointer travels with the scrolls he carries out of New York.',
      },
      detective: { line: 'Case file: a minister\'s loose papers. The dates have fallen out of order.' },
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
    links: [
      { type: 'born', place: 'newyork' },
      { type: 'lived', place: 'albany' },
      { type: 'lived', place: 'washington' },
      { type: 'died', place: 'portchester' },
    ],
    route: ['newyork', 'albany', 'washington', 'portchester'],
    narrator: [
      'Benjamin Nathan Cardozo was born in New York in 1870 into a Sephardi family of Portuguese descent, members of Shearith Israel since colonial times.',
      'He became one of the most influential judges in American history: first on New York\'s highest court, which sits in Albany, then on the United States Supreme Court in Washington, where he was the second Jewish justice.',
    ],
    games: {
      route: { distractors: ['newport', 'savannah', 'miami', 'havana'] },
      ordering: {
        events: [
          { year: 1870, text: 'Born in New York' },
          { year: 1889, text: 'Graduates from Columbia College' },
          { year: 1914, text: 'Joins the New York Court of Appeals' },
          { year: 1921, text: 'Writes "Danger invites rescue" in a famous opinion' },
          { year: 1927, text: 'Becomes Chief Judge of the Court of Appeals' },
          { year: 1932, text: 'Appointed to the US Supreme Court' },
          { year: 1938, text: 'Dies in Port Chester, New York' },
        ],
      },
      document: {
        title: 'From an opinion of the New York Court of Appeals (1921)',
        source: 'Benjamin N. Cardozo, opinion in Wagner v. International Railway Co., 1921.',
        documented: true,
        text: '{0} invites {1}. The cry of {2} is the summons to {3}.',
        blanks: [
          { answer: 'Danger', options: ['Courage', 'Silence'], extra: ['Duty', 'Law'] },
          { answer: 'rescue', options: ['caution', 'blame'], extra: ['ruin', 'debate'] },
          { answer: 'distress', options: ['anger', 'triumph'], extra: ['grief', 'protest'] },
          { answer: 'relief', options: ['judgement', 'arms'], extra: ['prayer', 'order'] },
        ],
      },
      dilemma: {
        situation:
          '1932. Justice Oliver Wendell Holmes retires from the US Supreme Court, and many urge President Hoover to name Cardozo. He is Chief Judge of New York\'s highest court, close to his family and his work, and reluctant to leave.',
        options: [
          { text: 'Decline: his work in New York matters more to him.' },
          { text: 'Accept the nomination and move to Washington.' },
          { text: 'Ask the President to choose someone else from New York.' },
        ],
        actual: 1,
        hint: 'The Senate\'s vote was unanimous.',
        outcome:
          'Despite his hesitation he accepted. President Hoover nominated him, and the Senate confirmed him unanimously. He served on the Court until his death in 1938.',
      },
    },
    frames: {
      heirloom: {
        object: 'a law book',
        line: 'In our story, a leather-bound law book, its margins full of notes, goes with him from New York to Washington.',
      },
      detective: { line: 'Case file: a judge\'s most quoted sentence, half washed out.' },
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
    links: [
      { type: 'born', place: 'leszno' },
      { type: 'lived', place: 'newyork' },
      { type: 'lived', place: 'philadelphia' },
      { type: 'died', place: 'philadelphia' },
    ],
    route: ['leszno', 'newyork', 'philadelphia'],
    narrator: [
      'Haym Salomon was born in 1740 in Leszno, Poland. According to family tradition he was of Sephardic descent; historians still discuss his origins. He reached New York around 1775 and joined the Patriot cause.',
      'He belonged to Mikveh Israel, the Spanish and Portuguese congregation of Philadelphia. As a broker he sold bills of exchange that helped finance the Revolution. He died in 1785, leaving his family with little money.',
    ],
    games: {
      route: { distractors: ['amsterdam', 'london', 'newport', 'savannah'] },
      ordering: {
        events: [
          { year: 1740, text: 'Born in Leszno, Poland' },
          { year: 1775, text: 'Arrives in New York' },
          { year: 1776, text: 'Arrested by the British as a suspected spy' },
          { year: 1777, text: 'Marries Rachel Franks' },
          { year: 1778, text: 'Escapes to Philadelphia' },
          { year: 1781, text: 'Becomes broker to the Office of Finance' },
          { year: 1785, text: 'Dies in Philadelphia' },
        ],
      },
      document: {
        title: 'A life on one card',
        source: 'Summary written for the game from published biographies.',
        documented: false,
        text: 'Born in {0} in 1740, Haym Salomon escaped British-held New York for Philadelphia, where he joined the congregation {1}. As broker to the Office of {2}, he worked with Robert {3} to raise money for the Revolution.',
        blanks: [
          { answer: 'Leszno', options: ['Lisbon', 'Salonica'], extra: ['Venice', 'Fez'] },
          { answer: 'Mikveh Israel', options: ['Shearith Israel', 'Bevis Marks'], extra: ['Touro', 'Beth Elohim'] },
          { answer: 'Finance', options: ['War', 'Foreign Affairs'], extra: ['Customs', 'the Navy'] },
          { answer: 'Morris', options: ['Adams', 'Hamilton'], extra: ['Franklin', 'Jay'] },
        ],
      },
      dilemma: {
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
    },
    frames: {
      heirloom: {
        object: 'a broker\'s ledger',
        line: 'In our story, a small leather ledger of loans and bills of exchange is all he carries out of New York.',
      },
      detective: { line: 'Case file: a broker whose origins historians still debate.' },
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
    links: [
      { type: 'born', place: 'madeira', verified: false },
      { type: 'lived', place: 'amsterdam' },
      { type: 'lived', place: 'london' },
      { type: 'died', place: 'middelburg' },
    ],
    route: ['madeira', 'amsterdam', 'london', 'middelburg'],
    narrator: [
      'Born around 1604 into a converso family, probably on Madeira, as Manoel Dias Soeiro. Around 1610 his family settled in Amsterdam, where they could return openly to Judaism.',
      'He became a rabbi, a scholar read by Jews and Christians alike, and a printer. Jews had been banned from England since 1290; Menasseh believed they should be allowed to return.',
    ],
    games: {
      route: { distractors: ['lisbon', 'venice', 'fez', 'salonica'] },
      ordering: {
        events: [
          { year: 1604, text: 'Born, probably on Madeira' },
          { year: 1610, text: 'His family settles in Amsterdam' },
          { year: 1626, text: 'Founds Amsterdam\'s first Hebrew printing press' },
          { year: 1650, text: 'Publishes "The Hope of Israel"' },
          { year: 1655, text: 'Goes to London to petition Oliver Cromwell' },
          { year: 1657, text: 'Dies in Middelburg' },
        ],
      },
      document: {
        title: 'Title page, London, 1655',
        source: 'Title of the petition Menasseh ben Israel addressed to Oliver Cromwell, printed in London in 1655.',
        documented: true,
        text: 'The {0} Addresses of Menasseh ben Israel, a Divine and Doctor of {1}, in behalf of the {2}.',
        blanks: [
          { answer: 'Humble', options: ['Urgent', 'Royal'], extra: ['Learned', 'Last'] },
          { answer: 'Physick', options: ['Law', 'Music'], extra: ['Letters', 'Astronomy'] },
          { answer: 'Jewish Nation', options: ['Dutch Republic', 'English People'], extra: ['Portuguese Merchants', 'Christian Church'] },
        ],
      },
      dilemma: {
        situation:
          '1655. Menasseh wants Jews to be readmitted to England. Going to London himself means leaving his family and his press in Amsterdam for a long time, with no promise of success.',
        options: [
          { text: 'Stay in Amsterdam and argue the case in letters and books.' },
          { text: 'Travel to London and petition Oliver Cromwell in person.' },
          { text: 'Wait for a better moment.' },
        ],
        actual: 1,
        hint: 'A petition with his name on it was printed in London.',
        outcome:
          'He spent two years in London. The Whitehall Conference of 1655 made no formal decision, but a small Jewish community was soon allowed to live and worship openly in London. Menasseh died on the way home, in Middelburg, in 1657.',
      },
    },
    frames: {
      heirloom: {
        object: 'a page from his printing press',
        line: 'In our story, a single printed page from his Amsterdam press is folded into his travelling papers.',
      },
      detective: { line: 'Case file: a rabbi, printer and diplomat. A title page is torn.' },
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
    links: [
      { type: 'born', place: 'fez' },
      { type: 'lived', place: 'amsterdam' },
      { type: 'passed', place: 'london' },
      { type: 'died', place: 'thehague' },
    ],
    route: ['fez', 'amsterdam', 'london', 'thehague'],
    narrator: [
      'Samuel Pallache was born in Fez around 1550, into a family of rabbis descended from Jews expelled from Spain. He served the sultans of Morocco as a merchant and diplomat.',
      'Around 1608 he came to the Dutch Republic as an envoy of the Moroccan sultan, and he was among the first Jews to live in Amsterdam. Sephardi Spaces calls him "the Rabbi Pirate": he also sailed as a privateer against Spanish ships.',
    ],
    games: {
      route: { distractors: ['lisbon', 'seville', 'venice', 'salonica'] },
      ordering: {
        events: [
          { year: 1550, text: 'Born in Fez' },
          { year: 1608, text: 'Arrives in the Dutch Republic as the sultan\'s envoy' },
          { year: 1610, text: 'Helps conclude a treaty between Morocco and the Dutch Republic' },
          { year: 1614, text: 'Arrested in England at Spain\'s demand' },
          { year: 1616, text: 'Dies in The Hague' },
        ],
      },
      document: {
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
      dilemma: {
        situation:
          '1614. Pallache has captured Spanish ships at sea under a commission from the Sultan of Morocco. In England, Spain\'s ambassador demands that he be tried as a pirate.',
        options: [
          { text: 'Admit to piracy and beg for mercy.' },
          { text: 'Argue that he is the sultan\'s envoy, acting for a ruler at war with Spain.' },
          { text: 'Try to escape across the Channel.' },
        ],
        actual: 1,
        hint: 'He carried the sultan\'s papers.',
        outcome:
          'Pallache defended himself as the agent of the Moroccan sultan, who was at war with Spain. He was released and returned to the Dutch Republic, where he died two years later.',
      },
    },
    frames: {
      heirloom: {
        object: 'a letter of credentials from the sultan',
        line: 'In our story, a sealed letter naming him the sultan\'s envoy is the most precious thing he owns.',
      },
      detective: { line: 'Case file: "the Rabbi Pirate". One record card, four gaps.' },
    },
    bonus: {
      q: 'Where is Pallache buried?',
      options: ['Bevis Marks, London', 'Beth Haim, Ouderkerk aan de Amstel', 'The Lido, Venice'],
      answer: 1,
    },
  },
  {
    id: 'levy',
    name: 'Moses Elias Levy',
    short: 'Moses Elias Levy',
    names: ['Moses'],
    dates: '1782 – 1854',
    classification: 'North African',
    links: [
      { type: 'born', place: 'mogador' },
      { type: 'lived', place: 'gibraltar' },
      { type: 'lived', place: 'stthomas' },
      { type: 'lived', place: 'havana' },
      { type: 'lived', place: 'micanopy' },
    ],
    route: ['mogador', 'gibraltar', 'stthomas', 'havana', 'micanopy'],
    narrator: [
      'Moses Elias Levy was born in 1782 in Mogador (today Essaouira), Morocco, where his father served the sultan\'s court. He grew up in Gibraltar and made his fortune as a merchant in the Caribbean, first on the Danish island of St Thomas and later in Havana.',
      'In the 1820s he bought tens of thousands of acres in Florida, newly part of the United States, and set out to build a home there for Jewish settlers. In London he published a plan for the gradual abolition of slavery. His son, David Levy Yulee, became the first Jewish member of the US Senate.',
    ],
    games: {
      route: { distractors: ['lisbon', 'curacao', 'kingston', 'savannah'] },
      ordering: {
        events: [
          { year: 1782, text: 'Born in Mogador, Morocco' },
          { year: 1800, text: 'Settles on St Thomas as a young merchant' },
          { year: 1810, text: 'His son David is born on St Thomas' },
          { year: 1816, text: 'Trades from Havana, Cuba' },
          { year: 1822, text: 'Founds a plantation for Jewish settlers in Florida' },
          { year: 1828, text: 'Publishes a plan to abolish slavery, in London' },
          { year: 1854, text: 'Dies' },
        ],
      },
      document: {
        title: 'A life on one card',
        source: 'Summary written for the game from published biographies.',
        documented: false,
        text: 'Born in {0}, Morocco, in 1782, Moses Elias Levy grew up in {1} and made his fortune as a merchant in the {2}. In the 1820s he bought land in {3}, where he hoped Jewish families from Europe would build new lives as farmers.',
        blanks: [
          { answer: 'Mogador', options: ['Fez', 'Tangier'], extra: ['Tetouan', 'Marrakesh'] },
          { answer: 'Gibraltar', options: ['Lisbon', 'Malta'], extra: ['Livorno', 'Marseille'] },
          { answer: 'Caribbean', options: ['Baltic', 'Levant'], extra: ['Indian Ocean', 'North Sea'] },
          { answer: 'Florida', options: ['Georgia', 'Louisiana'], extra: ['Virginia', 'Texas'] },
        ],
      },
      dilemma: {
        situation:
          'Early 1820s. Florida has just become part of the United States, and Levy owns tens of thousands of acres there. Land prices are rising.',
        options: [
          { text: 'Sell the land at a profit and stay in the Caribbean.' },
          { text: 'Found a farming settlement for Jewish families from Europe.' },
          { text: 'Keep the land and wait for prices to rise further.' },
        ],
        actual: 1,
        hint: 'He had a plan for a new home for Jews.',
        outcome:
          'He founded a plantation he called "Pilgrimage", near today\'s Micanopy, and recruited settlers in Europe. The settlement never grew as he hoped, and it was destroyed in 1835, during the Second Seminole War.',
      },
    },
    frames: {
      heirloom: {
        object: 'a hand-drawn land map of Florida',
        line: 'In our story, a hand-drawn map of his Florida lands, marked with plans for farms and a synagogue, travels with him from Havana.',
      },
      detective: { line: 'Case file: a Moroccan-born merchant with a plan for Florida.' },
    },
    bonus: {
      q: 'His son David became the first Jewish member of which body?',
      options: ['The US Senate', 'The US Supreme Court', 'The British Parliament'],
      answer: 0,
    },
  },
];

export const figureById = (id) => FIGURES.find((f) => f.id === id);
