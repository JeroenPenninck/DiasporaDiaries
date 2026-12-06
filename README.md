# Diaspora Diaries

A browser game about the migrations and life stories of Sephardi figures, made for Sephardi Spaces (University of Miami).

The game is a static site served with GitHub Pages from the `main` branch.

## Demos
The home page offers four demos, one per story frame still in the running, so they can be compared side by side. Each is a short slice: intro slides, two lives with a mini-game each, a Miami epilogue and an ending map with a score.

| Demo | Frame | Mini-games |
| --- | --- | --- |
| The Traveling Heirloom | An imagined object passes through real lives | Route plotting, choices and dilemmas |
| The Archive Detective | The player rebuilds lives from documents | Document puzzle, life-story ordering |
| The Anthology | A gallery; the player opens any two lives | Each figure's own mini-game |
| The Atlas Explorer | Map first; travelling unlocks lives | Route plotting, document puzzle |

Before choosing a demo, players can enter a first name, country and US state to be matched with a figure, who then appears in every demo. See `docs/player-matching-design.md`. Difficulty (Easy, Medium, Scholar) is set on the home page.

All story texts are drafts and still need review by the Sephardi Spaces team.

## Layout
- `index.html`: home page with matching, difficulty and the four demo buttons
- `demos/<name>/`: one folder per demo
- `shared/`: styles, interface strings (`strings.js`), map, mini-games, the shared demo flow (`runner.js`) and matching
- `shared/data/`: figures, places and country lists
- `tools/`: the script that builds the coastline file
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
