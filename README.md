# Diaspora Diaries

A browser game about the migrations and life stories of Sephardi figures, made for Sephardi Spaces (University of Miami).

The game is a static site served with GitHub Pages from the `main` branch.

## How the demo works
For the first demo every option stays open, so the setup page (`setup.html`) lets the player combine three choices freely:

1. **Character:** one of 9 real figures. An optional box suggests characters from the player's first name, country and US state (see `docs/player-matching-design.md`).
2. **Skill level:** Easy (hints), Medium, or Scholar (timer, extra distractors, a bonus question).
3. **Game modes:** tick one to four of route plotting, life-story ordering, document puzzle, and choices and dilemmas. They are always played in that order.

Every character has all four game modes. A playthrough is one life: the narrator's page, then each ticked game mode in turn (on Scholar, one bonus question at the end), followed by an ending map with the total score. Story framing (how the lives are introduced and connected) is still to be decided.

The **Atlas Explorer** tab (`atlas.html`) works on its own: it maps every place linked to a character, in four regional views. Opening a place lists the people linked to it and how: born, lived, passed through or died there, with the documented year and a short note. Clicking a person opens their page with the four game modes, played in any order; a place turns green when all its games are done. Progress stays in the browser.

Characters: Gracia Mendes Nasi, Aaron Lopez, Emma Lazarus, Gershom Mendes Seixas, Benjamin N. Cardozo, Haym Salomon, Menasseh ben Israel, Samuel Pallache, Moses Elias Levy.

All story texts are drafts and still need review by the Sephardi Spaces team.

The **Whose Journey?** tab (`guess.html`) is a separate quiz: a migration path unfolds on the map stop by stop, with the year of each move, and the player guesses whose life it is (5 journeys per game; 3 choices on Easy, 4 otherwise; on Scholar the map shows no place names and an early right answer earns up to 50 extra points).

**More Than You Know** is the site's front page (`index.html`). Since December 2026 it is the only game shown: the earlier prototypes above (`setup.html`, `play.html`, `atlas.html`, `guess.html`) still work at their own addresses but are no longer linked from it. It is the trivia direction from the December 2026 meeting with Dr. Cohen: it starts from something the player already knows (Spinoza, the Statue of Liberty poem, 1492) and reveals the Sephardi story and migration behind it. There is no intro slide: the first screen is a question (or three "doors" that all hide a story). Rounds of 5 mix multiple choice, myth or fact, tap the map (the clue gives the reason to go there) and quick order; difficulty adapts without a level picker. After the Highlights round a short migration intro opens a map of seven chapters, two of them playable for now (The Dutch Jerusalem, New World). Every story is saved to a journal with its sources; links to Sephardi Spaces appear only there and on round-end screens. Archival images (public domain or openly licensed, from Wikimedia Commons) sit in `assets/quiz/` with their credits in `shared/quiz/data/images.js`; images still marked pending there can be fetched with `python3 tools/fetch_quiz_images.py` (needs Pillow). Add `?embed=1` for a full-screen embed, and `?open=door` or `?open=easy` to choose the opening (also in the game's menu).

## Layout
- `index.html` + `shared/quiz/`: More Than You Know, the front page (flow in `main.js`, question formats in `formats/`, content in `data/`); `quiz.html` forwards to it
- `setup.html` + `shared/setup.js`: the setup page of the earlier prototype (not linked)
- `play.html` + `shared/play.js`: one playthrough
- `atlas.html` + `shared/atlas.js`: the Atlas Explorer tab
- `guess.html` + `shared/guess.js`: the Whose Journey? tab
- `shared/`: styles, interface strings (`strings.js`), map, mini-games, the shared play flow (`runner.js`) and matching
- `shared/data/`: characters (with data for all four game modes), places, country lists and coastlines
- `tools/`: the script that builds the coastline file, and the one that fetches the quiz images
- `assets/quiz/`: archival images for the More Than You Know tab
- `docs/`: brainstorm log and design notes

## Running locally
The site uses ES modules, so open it through a local web server rather than as a file:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Tests
```bash
npm test
```

## Map data
Coastlines come from Natural Earth (1:50m land, public domain) via the `world-atlas` package. They are pre-built into `shared/data/land.js`, so the site needs no build step. To rebuild them:

```bash
npm install
npm run build:land
```
