// Content of the road prototype (index.html?dev=new): which questions are a chapter's core, the
// placeholders for chapters that are still short, the side stops and the prototype's own texts.
import { CHAPTERS } from './data/chapters.js';
import { questionById, questionsFor } from './data/questions.js';

export const CORE_SIZE = 5;

/** The core questions of the chapters with more than five, in story order. A provisional choice. */
export const CORE = {
  dutch: ['d-amsterdam', 'd-rembrandt', 'd-cherem', 'd-london', 'd-bevis'],
  newworld: ['n-1654', 'n-stuyvesant', 'n-curacao', 'n-newport', 'n-washington'],
};

/** Who Knew? stops beside the road: after this many chapters, this many questions. */
export const SIDE_STOPS = { 3: 3, 6: 3, 9: 2 };

/**
 * The ten-question trip: one question from every chapter, in road order. A provisional choice. A
 * chapter without a real question is left out until it has one.
 */
export const TRIP = {
  sepharad: 'h-maimonides', expulsion: 'h-1492', dutch: 'd-amsterdam', italy: 'it-ferrara', ottoman: 'h-ladino',
  newworld: 'n-washington', east: 'e-aleppo', shoah: 'sh-sarajevo', today: 'h-citizenship',
};
/** Asked without sounds, cheers or an automatic Next (user, 2026-12-28). */
export const CALM = ['sh-sarajevo'];
/** The trip's own page in the diary. */
export const TRIP_STOP = { id: 'trip', title: 'A short trip', era: 'One story from each chapter' };

/** Milestones: after these chapters the "milestones" option offers an ending. */
export const MILESTONES = [3, 6, 10];

// A placeholder states nothing about history: it only stands where a question still has to be written.
const RIGHT = 'Answer right (placeholder)';
const WRONG = 'Answer wrong (placeholder)';
function placeholder(chapter, n) {
  return {
    id: `placeholder-${chapter.id}-${n}`,
    placeholder: true,
    chapter: chapter.id,
    format: 'choice',
    difficulty: 1,
    emblem: 'scroll',
    hook: `${chapter.title}, question ${n}`,
    prompt: 'Placeholder question',
    options: [RIGHT, WRONG],
    answer: 0,
    fixedOrder: true,
    reveal: 'This question still has to be written. Its story will appear here.',
    more: 'Placeholder text. The longer story, with its sources, will appear here once the question is written.',
    route: [],
    source: [{ label: 'No source yet: placeholder' }],
  };
}

const coreCache = {};
/** The five core questions of a chapter; placeholders fill the places still open. */
export function coreOf(chapterId) {
  if (!coreCache[chapterId]) {
    const chapter = CHAPTERS.find((c) => c.id === chapterId);
    const real = CORE[chapterId] ? CORE[chapterId].map(questionById) : questionsFor(chapterId).slice(0, CORE_SIZE);
    const open = Array.from({ length: CORE_SIZE - real.length }, (_, i) => placeholder(chapter, real.length + i + 1));
    coreCache[chapterId] = [...real, ...open];
  }
  return coreCache[chapterId];
}

/** The questions left for the optional "Dig deeper" round. */
export function deeperOf(chapterId) {
  const core = coreOf(chapterId).map((q) => q.id);
  return questionsFor(chapterId).filter((q) => !core.includes(q.id));
}

/** Any question of the prototype by id, placeholders included. */
export function anyQuestion(id) {
  return questionById(id) || CHAPTERS.flatMap((c) => coreOf(c.id)).find((q) => q.id === id);
}

export const T = {
  // the opening
  openingSub: 'Surprising facts and general knowledge.',
  seeRoad: 'See the road',
  // the road
  roadTitle: 'The road from Sepharad',
  roadIntro: 'Ten stops, from Córdoba to today. Go as far as you like: every stop earns a stamp.',
  roadDone: 'You have walked the whole road.',
  start: 'Start the journey',
  startAt: 'First stop: {title}',
  startShort: 'A short trip',
  shortNote: 'One question from each chapter, then your souvenir.',
  tripText: 'See the whole road in a few minutes, or pick the one chapter you are curious about.',
  tripTen: '{n} questions in a row',
  tripTenNote: 'One from each chapter.',
  tripGoOn: 'Go on with your short trip',
  tripPick: 'Or choose one chapter',
  tripAgain: 'Choose another chapter',
  tripOpen: 'Every chapter is open to you.',
  stopAnytime: 'You can stop after any chapter and still get your souvenir.',
  tripDone: 'That was your short trip. Your souvenir is ready, or you can choose another chapter.',
  go: 'Continue the journey',
  goAt: 'Next stop: {title}',
  chapterN: 'Chapter {n}',
  here: 'You are here',
  closed: 'Opens later on the road',
  play: 'Play',
  sideStop: 'Play this Who Knew? stop',
  sideWants: {
    right: 'Who Knew? opens at {need} right answers. You have {have}.',
    perfect: 'Who Knew? opens after {need} chapters without mistakes. You have {have}.',
    read: 'Who Knew? opens when you have read {need} stories in "Tell me more". You have read {have}.',
  },
  sideNews: 'You opened a Who Knew? stop.',
  sidePlay: 'Play it now',
  sideResult: 'Who Knew?',
  calm: { right: 'That is right.', wrong: 'That is not right.' },
  // Challenge mode
  challengeOffer: 'Want it harder? In Challenge mode a chapter only opens with {need} of {total} right in the one before, and the Who Knew? stops ask for more.',
  challengeOn: 'Turn on Challenge mode',
  challengeOff: 'Turn off Challenge mode',
  challengeIs: 'Challenge mode: a chapter opens with {need} of {total} right in the one before.',
  sideDone: 'Who Knew? visited',
  deeper: 'Dig deeper ({n} more)',
  deeperDone: 'Dug deeper',
  replay: 'Play again',
  right: '{k} of {total} right',
  // how the road is chosen
  askTitle: 'How much time do you have?',
  askText: 'You can always change your mind on the way.',
  askShort: 'About ten minutes',
  askShortNote: 'One or two chapters, then your souvenir.',
  askLong: 'I have time',
  askLongNote: 'The whole road, at your own pace.',
  // chapter end: no sentences, only the stars and the score (user, 2026-12-28 and 2026-12-30)
  finishHere: 'Finish here',
  finishNote: 'You get your souvenir now. The road stays open.',
  toEnding: 'See your souvenir',
  toRoad: 'Look at the road',
  // gates
  gateTitle: 'The next stop is still closed',
  gateText: '{title} opens at {need} of {total} right. You have {have}.',
  softTitle: 'A moment before you go on',
  softText: 'You have {have} of the last {total} right. With {need} the road is easier to follow. You can also just go on.',
  gateReplay: 'Try the {n} you missed again',
  gateReplayOne: 'Try the one you missed again',
  gateAnyway: 'Go on anyway',
  // second chances
  second: 'Second chances',
  secondN: 'Second chances ({n})',
  secondSub: 'Questions you missed earlier. Get one right and it leaves the list.',
  secondOffer: 'Before you go on: {n} from this chapter to try again',
  secondOfferOne: 'Before you go on: 1 from this chapter to try again',
  secondOfferLast: 'Before your souvenir: {n} from the whole road to try again',
  secondOfferLastOne: 'Before your souvenir: 1 from the whole road to try again',
  secondEnd: 'Second chances',
  secondEndText: '{left} still on the list.',
  secondEndAll: 'All right now. Nothing left on the list.',
  secondAgain: 'Try the rest again',
  // dig deeper
  deeperEnd: 'You dug deeper',
  deeperEndText: 'The extra stories of {title}.',
  // Who Knew? beside the road
  sideIntroTitle: 'You earned this stop',
  sideIntro: 'Here are {n} surprising questions, and {n} new tiles for your mosaic.',
  sideIntroOne: 'Here is one surprising question, and a new tile for your mosaic.',
  sideSub: 'A side stop: surprising facts and general knowledge.',
  // endings
  endOneTitle: 'A journey of one stop',
  endShortTitle: 'A journey of {n} stops',
  endLongTitle: 'You walked the whole road',
  endFirstTitle: 'You opened the first door',
  endTripTitle: 'A short trip along the whole road',
  endText: 'You met {n} stories. This is yours to keep.',
  endPlaceholders: '(Plus {n} placeholders.)',
  endChapters: 'You stopped at {list}.',
  endAllRight: 'And you got every single one of them right.',
  endPrint: 'Print or save',
  endBack: 'Back to the road',
  endAllSouvenirs: 'Compare all four souvenirs',
  // souvenirs
  souvenir: { diary: 'Your diary', map: 'Your migration map', mosaic: 'Your mosaic', figure: 'A life that crossed your road' },
  diaryOpening: 'Who Knew?',
  diaryRight: '{k} of {total} right',
  diaryPages: '{k} of {total} pages filled',
  diaryFull: 'Every page is filled.',
  diaryBlank: 'Pages still empty',
  diaryNoStory: 'The stories of this chapter still have to be written.',
  mapNote: 'In gold: the roads of the stories you met.',
  mapEmpty: 'The stories you met so far have no route on the map yet.',
  mosaicNote: 'One colour for each stop. A gold star marks the ones you got right.',
  // what is still to win after the first souvenir
  growNext: 'Every story you meet adds a tile. Your next stop adds {n}.',
  growAny: 'Every story you meet adds a tile. A chapter adds up to five.',
  growStops: 'The last empty places belong to the Who Knew? stops. The road shows what opens them.',
  growStars: 'You have walked the whole road. Get a missed question right, and its tile gets a gold star.',
  growDeeper: 'You have walked the whole road. The empty places are waiting in the extra stories.',
  growRest: 'You have walked the whole road.',
  growDone: 'Every place is filled, and every tile has its gold star.',
  figureWhy: 'Why this person? {name}\'s road went through {places}, and so did the stories you met.',
  figureMap: 'The road of {name}',
  figureTie: 'Someone else whose road you crossed',
  figureNone: 'Play a chapter with places on the map, and someone\'s road will cross yours.',
};
