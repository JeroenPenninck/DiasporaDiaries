// All interface text in one place, ready for translation.
export const S = {
  gameTitle: 'Diaspora Diaries',
  gameSubtitle: 'Sephardi Lives on the Move',
  hubIntro:
    'Four ways to tell the same stories. Each demo is a short slice: two lives, a Miami epilogue and an ending. Play them all and compare.',
  draft: 'Draft',
  draftLong: 'Draft content, pending review by Sephardi Spaces (University of Miami)',
  draftNote:
    'Demo build. All stories are drafts written from published sources and still need review by the Sephardi Spaces team.',
  backToDemos: '← All demos',

  // onboarding
  meetTitle: 'Meet someone whose story crosses yours',
  meetIntro:
    'Tell us your first name and where you are from, and we will suggest a life from the Sephardi past that touches yours. This is optional, and it stays in this browser.',
  nameLabel: 'First name',
  countryLabel: 'Country of origin',
  countryPlaceholder: 'Choose a country',
  stateLabel: 'US state',
  statePlaceholder: 'Choose a state',
  findMatch: 'Find my match',
  skip: 'Skip',
  privacy:
    'Your name and place are kept only in this browser, never sent anywhere. "Forget me" erases them.',
  pickTitle: 'Who would you like to follow?',
  pickIntro: 'Pick one. They will appear in each demo you play.',
  followThis: 'Follow this life',
  companionTitle: 'You are following',
  chosenFor: 'chosen for {name}',
  companionNote: 'They will appear in each demo below.',
  changeMatch: 'Choose again',
  forgetMe: 'Forget me',
  forgotten: 'Done. Nothing about you is stored any more.',
  noPlayer: 'No match chosen. The demos will use their own figures.',
  cardName: 'Shares your name',
  cardPlace: 'Linked to your place',
  cardSurprise: 'Surprise me',
  whyThisPerson: 'Why this person?',

  // reasons (templates)
  reasonNameSame: '{figure} was also called {matched}.',
  reasonNameVariant: '{player} and {matched} are forms of the same name. {figure} went by {matched}.',
  reasonState: '{figure} {verb} {place}{inRegion}, your state.',
  reasonUsRegion:
    'No one in our pool is linked to {state} yet. Closest by region ({usRegion}): {figure} {verb} {place}{inRegion}.',
  reasonUs: 'No one in our pool is linked to {state} or its region yet, but {figure} {verb} {place}, in the United States.',
  reasonCountry: '{figure} {verb} {place}, in {country}.',
  reasonRegion:
    'No one in our pool is linked to {country} yet. From the same part of the world ({worldRegion}): {figure} {verb} {place}.',
  reasonAnywhere:
    'No one in our pool is linked to {country} yet. {figure} crossed more borders than anyone else here; start with them.',
  reasonSurprise: 'A life chosen at random from the pool.',
  unverified: '(link still to be checked)',
  verbs: {
    born: 'was born in',
    lived: 'lived in',
    passed: 'passed through',
    died: 'died in',
    descendants: 'has descendants who settled in',
    linked: 'is linked to',
  },

  // difficulty
  difficultyLabel: 'Difficulty',
  difficulty: { easy: 'Easy', medium: 'Medium', scholar: 'Scholar' },
  difficultyHelp: {
    easy: 'Hints and generous tolerance.',
    medium: 'The standard game.',
    scholar: 'A timer, extra distractors and bonus questions.',
  },

  // demos
  demosTitle: 'Choose a demo',
  playDemo: 'Play this demo',
  demos: {
    heirloom: {
      title: 'The Traveling Heirloom',
      pitch: 'Follow one object as it passes from hand to hand across oceans and centuries.',
      types: 'Route plotting · choices and dilemmas',
    },
    detective: {
      title: 'The Archive Detective',
      pitch: 'You are a researcher. Rebuild lost life stories from poems, records and dates.',
      types: 'Document puzzle · life-story ordering',
    },
    anthology: {
      title: 'The Anthology',
      pitch: 'A gallery of lives. Open any two and play their stories.',
      types: 'Each figure has their own mini-game',
    },
    atlas: {
      title: 'The Atlas Explorer',
      pitch: 'Start from the map. Travel to a city to unlock the lives that passed through it.',
      types: 'Route plotting · document puzzle',
    },
  },

  // runner
  stopOf: 'Stop {n} of {total}',
  play: 'Begin',
  next: 'Next',
  back: 'Back',
  skipIntro: 'Skip intro',
  continue: 'Continue',
  narrator: 'Narrator',
  documented: 'Documented words',
  recordNote: 'Record card (summary written for the game)',
  timeUp: 'Time is up.',
  bonusTitle: 'Bonus question',
  bonusRight: 'Correct! +50',
  bonusWrong: 'Not quite. The answer: {answer}.',
  points: '{n} points',
  startTag: 'Start',
  legendStart: 'Start',
  legendDone: 'Plotted',
  legendOpen: 'Not yet plotted',
  legendVisited: 'Visited',
  legendSealed: 'Sealed: click to travel',
  legendBackdrop: 'For orientation',
  mapCredit: 'Coastlines: Natural Earth',
  routeTitle: 'Plot the journey',
  routeIntro: 'Click the places in the order {figure} lived in them. The first one, marked Start, is already placed.',
  routeHint: 'Hint: the next stop is pulsing.',
  routeWrong: 'Not there. Try another place.',
  routeDone: 'Journey complete.',
  orderTitle: 'Put the life in order',
  orderIntro: 'Use the arrows to place the events of {figure}\'s life from first to last.',
  orderCheck: 'Check the order',
  orderResult: '{right} of {total} in the right place. Here is the correct order.',
  up: 'Move up',
  down: 'Move down',
  docTitle: 'Restore the document',
  docIntro: 'Some words are missing. Choose the right word for each gap.',
  docCheck: 'Check',
  docResult: '{right} of {total} correct.',
  dilemmaTitle: 'A choice',
  dilemmaYou: 'If you were in their place, what would you do?',
  dilemmaActual: 'What did {figure} actually do?',
  hintPrefix: 'Hint:',
  right: 'Right.',
  wrong: 'Not this one.',
  whatHappened: 'What happened',
  epilogueTitle: 'Epilogue: Miami',
  epilogueText:
    'Many journeys end, for now, in Miami. The city is home to Sephardi families from Cuba, Turkey, Morocco, Greece, Latin America and beyond. The Sephardi Atlas tells ten of their lives, among them the Pardo family, Jack Selanikio and Mercedes Hayon Cohen.',
  epilogueKept:
    'These stories are kept today at Sephardi Spaces, the University of Miami\'s project on the impact of migration on Sephardi identity.',
  endingTitle: 'Your journey map',
  endingScore: 'Score',
  endingLives: 'Lives you followed',
  exploreFurther: 'Explore further',
  linkArchive: 'Sephardi Spaces Archive',
  linkAtlas: 'Sephardi Atlas',
  linkAmerican: 'American Sephardi Home',
  playAgain: 'Play again',
  yourMatch: 'Your match',

  // anthology
  galleryTitle: 'The gallery',
  galleryIntro: 'Choose two lives to open. ({n} chosen)',
  startReading: 'Open these two lives',

  // atlas
  atlasTitle: 'The map',
  atlasIntro: 'Sealed cities hold a story. Travel to one to unlock it.',
  atlasNext: 'Travel to the next sealed city.',
  atlasMiami: 'All stories unlocked. One more city is waiting: Miami.',
};

export function t(template, vars = {}) {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
