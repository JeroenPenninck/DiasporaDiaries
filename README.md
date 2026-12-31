# Diaspora Diaries

Browser games about Sephardi migration, made for Sephardi Spaces (University of Miami). The site is static (plain HTML, CSS and JavaScript modules, no build step) and is served with GitHub Pages from the root of the `main` branch.

## The quiz (the front page)

`index.html` is the **Diaspora Diaries** quiz (called "More Than You Know" until 21 December 2026), a trivia game about Sephardi culture and migration. It follows the December 2026 meeting with Dr. Shai Cohen: players often know only a little about Sephardi culture, so the game starts from something they already know (Spinoza, the poem on the Statue of Liberty, 1492) and then reveals the Sephardi story and the migration behind it.

- **Opening:** no intro slide. Every start draws one of four openings at random: an easy first question, a Seinfeld question, a question about Gadi Eisenkot, or the Sabbath stew question. Round 1 then holds the other fixed questions (the name Sepharad, Seinfeld, Eisenkot, the Sabbath stew) and one free question in random order; round 2 opens with the "pick a door" question (three doors that all hide a Sephardi story), followed by the question behind the door the player picked. Nothing is counted. To test an opening, use `?open=easy`, `seinfeld`, `eisenkot` or `stew`.
- **Rounds of 5** mix four formats: multiple choice, myth or fact, tap the map (the clue gives the reason people went there) and quick order. Difficulty adapts to the player without a level picker; a wrong answer is never punished, and the story is revealed either way. An optional Scholar mode adds a 20-second timer.
- **Structure:** two opening "Who Knew?" rounds (`highlights` in the code) with a short migration intro in between, then a map of ten chapters that together cover the whole Sephardi story: Sepharad before 1492, Convert or leave, The Dutch Jerusalem, Italy: ghettos and free ports, The Ottoman refuge, New World, North Africa & the Middle East, Emigration and the Shoah, 1948 and after, and Sephardim today. Every chapter has at least five questions; five are the core (`CORE` in `road-data.js`), the rest is offered under "Dig deeper".
- **Depth on demand:** "Tell me more" opens the full story inside the game, and every story is kept in a journal with its sources. Links to Sephardi Spaces appear only in the journal and on round-end screens, so players are not sent away mid-round.
- **Question types:** multiple choice, myth or fact, tap the map, put in order, pictures, pie charts, sound, Who am I? (clues one by one), Crack the script (Ladino in Hebrew letters), scenes to search (Spot the intruder, Under suspicion) and Pack your bag. Each question must be complete without the line above it, because Scholar mode hides that line. `calm: true` leaves out sounds, cheers and the automatic Next.
- **Classifications:** questions about a person or community carry the classification used by the Sephardi Spaces Archive (Western, Eastern, Mizrahi, North African or Iberian Sephardi, Crypto-Sephardi (Converso Legacy), Other Sephardi), shown on the question card; in Scholar mode only after answering. They are in `shared/quiz/data/classifications.js`, with the Archive profile id where the person is in the Archive.
- **Images:** archival images from Wikimedia Commons (public domain or openly licensed), each with caption, credit and license. Where a likeness is uncertain or imagined (Columbus, Maimonides, Rembrandt's 1636 "Menasseh"), a note under the image explains why.
- **Screens:** built for both desktop and phone. On wide screens (from about 1024 px) the answer appears beside the question, the round-end screen and the chapter page use two columns, maps and portraits are larger, and "Tell me more" shows the image beside the story; phones and tablets keep the single-column layout. `?embed=1` is for embedding the game full-screen in a Sephardi Spaces page. Progress stays in the player's browser.

### Content status
All questions and 17 "Did you know?" cards are drafts written from published sources and still need review by the Sephardi Spaces team. Every item lists its sources and has a status (`draft` or `approved`). The rule is to show only documented facts: no estimated or invented details.

### Adding content
- **Questions:** `shared/quiz/data/questions.js`. The comment at the top describes the fields of each format. `npm test` checks that every question is complete, sourced and uses known places.
- **Chapters:** `shared/quiz/data/chapters.js` (set `status: 'ready'` once a chapter has enough questions for a round).
- **"Did you know?" cards:** `shared/quiz/data/didyouknow.js`.
- **Images:** give the image an entry in `shared/quiz/data/images.js` (caption, credit, license, Commons page, and a `note` if the likeness is uncertain), link it to a question in `QUESTION_IMAGES`, and save the file as `assets/quiz/<key>.jpg` (JPEG, at most 900 px on its longest side). Until the file is there, list the key in `PENDING` so the game shows the line emblem instead.
- **Interface text:** all wording is in `shared/strings.js` (the `quiz` section), ready for translation.

## The road (the game since 30 December 2026)
Both "Who Knew?" rounds, then a road of chapters with up to five core questions each, side stops that open by a challenge, a short trip, a Challenge mode with gates, and an ending with a souvenir after any number of chapters. A chapter opens as soon as it has one question; the others say "Coming soon".

Developer mode, a switch in the game's menu, adds a panel with the choices that are still open (also in the address, e.g. `index.html?souvenir=map&time=ask`), jumps for testing, and a button for the old version of the game. Without it everyone gets the default. `shared/quiz/start.js` starts the right version. The game keeps its progress under `dd.road-demo.v1`; it started from a copy of the old version's `dd.quiz.v1`, which it never changes.

- `shared/quiz/road-demo.js`: the flow; `road-logic.js`: options, gates, challenges, missed questions, the place of "Did you know?"
- `shared/quiz/road-nudge.js`: the quiet nudge, with all its weights at the top
- `shared/quiz/road-bar.js`: the bar with the main button on phones
- `shared/quiz/road-data.js`: the provisional core questions, side stops and texts
- `shared/quiz/road-souvenirs.js`, `road-rings.js`, `road.css`: the souvenirs and styles

## Earlier prototypes (not linked)
These still work at their own addresses but are no longer linked from the front page:

- `setup.html` + `play.html`: **Play a life.** Choose one of 9 figures, a skill level and up to four game modes (route plotting, life-story ordering, document puzzle, choices and dilemmas), then play that life's migration. An optional box suggests figures from the player's first name and origin (see `docs/player-matching-design.md`).
- `atlas.html`: **Atlas Explorer.** A map of every place linked to the 9 figures; each place shows who was born, lived, passed through or died there.
- `guess.html`: **Whose Journey?** A migration route unfolds stop by stop and the player guesses whose life it is.

`quiz.html` (the earlier address of the quiz) forwards to the front page.

## Layout
- `index.html` + `shared/quiz/`: the quiz
  - `start.js`: starts the game; `road-demo.js`: its flow; `main.js`: the flow of the old version
  - `screens.js`: the screens both versions share (question and reveal, slides, journal, menu)
  - `formats/`: the question formats; `scene-art.js`: the drawings for the scenes and the suitcase
  - `adaptive.js`: adaptive difficulty and round assembly; `progress.js`: progress saved in the browser
  - `data/`: chapters, questions, "Did you know?" cards and images
  - `quiz.css`, `emblems.js`: the visual style and the line emblems
- `assets/quiz/`: the archival images
- `setup.html`, `play.html`, `atlas.html`, `guess.html` + `shared/*.js`: the earlier prototypes
- `shared/`: shared styles, interface strings (`strings.js`), the map (`map.js`) and helpers
- `shared/data/`: figures for the prototypes, places (also used by the quiz maps), country lists and coastlines
- `tools/`: the coastline build script
- `tests/`: automated tests (`node --test`)
- `docs/`: brainstorm log and design notes

## Working on it
Make each change on its own short branch from `main`, one change per pull request. Before merging, run the tests and play a round in the browser.

### Running locally
The site uses JavaScript modules, so open it through a local web server rather than as a file:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

### Tests
```bash
npm test
```

### Map data
Coastlines come from Natural Earth (1:50m land, public domain) via the `world-atlas` package. They are pre-built into `shared/data/land.js`, so the site needs no build step. To rebuild them:

```bash
npm install
```

```bash
npm run build:land
```
