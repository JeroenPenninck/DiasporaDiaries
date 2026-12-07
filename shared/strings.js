// All interface text in one place, ready for translation.
export const S = {
  gameTitle: 'Diaspora Diaries',
  gameSubtitle: 'Sephardi Lives on the Move',
  setupIntro:
    'For this demo every combination is open. Choose a life, a skill level, a way of telling the story and a way of playing it, then press Start.',
  draft: 'Draft',
  draftLong: 'Draft content, pending review by Sephardi Spaces (University of Miami)',
  draftNote:
    'Demo build. All stories are drafts written from published sources and still need review by the Sephardi Spaces team.',
  tabPlay: 'Play a life',
  tabAtlas: 'Atlas Explorer',
  backToSetup: '← Setup',

  // matching hint (step 1)
  matchToggle: 'Find someone whose story crosses yours (optional)',
  matchIntro:
    'Give your first name and where you are from, and we will mark the lives that touch yours. You still choose.',
  nameLabel: 'First name',
  countryLabel: 'Country of origin',
  countryPlaceholder: 'Choose a country',
  stateLabel: 'US state',
  statePlaceholder: 'Choose a state',
  suggest: 'Suggest',
  privacy:
    'Your name and place are kept only in this browser, never sent anywhere. "Forget me" erases them.',
  forgetMe: 'Forget me',
  forgotten: 'Done. Nothing about you is stored any more.',
  cardName: 'Shares your name',
  cardPlace: 'Linked to your place',
  cardSurprise: 'Surprise pick',
  whyThisPerson: 'Why this person?',

  // reasons (templates)
  reasonNameSame: '{figure} was also called {matched}.',
  reasonNameVariant: '{player} and {matched} are forms of the same name. {figure} went by {matched}.',
  reasonState: '{figure} {verb} {place}{inRegion}, your state.',
  reasonUsRegion:
    '{nobody} is linked to {state} yet. Closest by region ({usRegion}): {figure} {verb} {place}{inRegion}.',
  reasonUs: '{nobody} is linked to {state} or its region yet, but {figure} {verb} {place}, in the United States.',
  reasonCountry: '{figure} {verb} {place}, in {country}.',
  reasonRegion:
    '{nobody} is linked to {country} yet. From the same part of the world ({worldRegion}): {figure} {verb} {place}.',
  reasonAnywhere:
    '{nobody} is linked to {country} yet. {figure} crossed more borders than anyone else here; start with them.',
  nobody: 'No one in our pool',
  nobodyElse: 'No one else in our pool',
  alsoPlace: 'Also linked to your place:',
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

  // setup steps
  step1: '1 · Choose a character',
  step2: '2 · Choose a skill level',
  step3: '3 · Choose a story mode',
  step4: '4 · Choose a game mode',
  choose: 'Choose',
  chosen: 'Chosen',
  start: 'Start',
  chooseAll: 'Make a choice in each of the four steps.',
  difficulty: { easy: 'Easy', medium: 'Medium', scholar: 'Scholar' },
  difficultyHelp: {
    easy: 'Hints and generous tolerance.',
    medium: 'The standard game.',
    scholar: 'A timer, extra distractors and a bonus question.',
  },
  stories: {
    heirloom: {
      title: 'The Traveling Heirloom',
      pitch: 'An imagined object travels with the person you follow. The object is invented; the life is real.',
      slides: [
        {
          title: 'An imagined heirloom',
          text: [
            'Families on the move carried little: a book, a tool, a letter. In this story mode an imagined object travels with the person you follow.',
            'The object is our invention, a way to hold the story together. The person is real, and everything said about them comes from the historical record.',
          ],
        },
      ],
      label: 'Imagined heirloom',
    },
    detective: {
      title: 'The Archive Detective',
      pitch: 'You are a researcher. Repair a damaged record of a real life.',
      slides: [
        {
          title: 'Case file',
          text: [
            'You are a researcher at a Sephardi archive. On your desk: poems, letters, passenger lists and congregation records.',
            'Some pages are damaged and some dates are missing. Your task is to put a life back together. Where words are quoted, the source is given.',
          ],
        },
      ],
      label: 'Case file',
    },
  },
  games: {
    route: { title: 'Route plotting', pitch: 'Click the places of the life in order on a map.' },
    ordering: { title: 'Life-story ordering', pitch: 'Put the events of the life in order.' },
    document: { title: 'Document puzzle', pitch: 'Fill the gaps in a quoted text or a record card.' },
    dilemma: { title: 'Choices and dilemmas', pitch: 'Choose what you would do, then guess what they did.' },
  },

  // runner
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
  mapCredit: 'Coastlines: Natural Earth',
  routeTitle: 'Plot the journey',
  routeIntro: 'Click the places in the order {figure} lived in them. The first one, {start}, is already placed.',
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
  playAgain: 'Play the same again',
  playAnother: 'Play another combination',
  openAtlas: 'Open the Atlas Explorer',

  // atlas explorer
  atlasTitle: 'Atlas Explorer',
  atlasIntro:
    'Every pulsing place is linked to one or more lives. Open a place, then play each person\'s four game modes in any order. A place turns green when all its games are done.',
  atlasSkill: 'Skill level: {skill} (change it on the setup page).',
  regionNorthwest: 'Northwestern Europe',
  regionMediterranean: 'The Mediterranean and Morocco',
  regionNortheast: 'Northeastern United States',
  regionSouth: 'Florida and the Caribbean',
  atlasProgress: '{done} of {total} games played',
  atlasPlaceIntro: 'Lives linked to {place}:',
  backToMap: '← Back to the map',
  backToPlace: 'Back to {place}',
  resetAtlas: 'Reset Atlas progress',
  placeDone: 'All games here are done.',
};

export function t(template, vars = {}) {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
