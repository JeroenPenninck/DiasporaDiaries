# Diaspora Diaries

A browser game about the migrations and life stories of Sephardi figures, made for Sephardi Spaces (University of Miami).

The game is a static site served with GitHub Pages from the `main` branch.

## How the demo works
For the first demo every option stays open, so the setup page (`index.html`) lets the player combine four choices freely:

1. **Character:** one of 9 real figures. An optional box suggests characters from the player's first name, country and US state (see `docs/player-matching-design.md`).
2. **Skill level:** Easy (hints), Medium, or Scholar (timer, extra distractors, a bonus question).
3. **Story mode:** *The Traveling Heirloom* (an imagined object, different for each character, travels with them) or *The Archive Detective* (the player repairs a damaged record of the life).
4. **Game mode:** route plotting, life-story ordering, document puzzle, or choices and dilemmas.

Every character has all four game modes. A playthrough is one life in one game mode, followed by a Miami epilogue and an ending map with the score.

The **Atlas Explorer** tab (`atlas.html`) works on its own: it maps every place linked to a character, in four regional views. Opening a place lists the people linked to it, each with their four game modes, played in any order; a place turns green when all its games are done. Progress stays in the browser.

Characters: Gracia Mendes Nasi, Aaron Lopez, Emma Lazarus, Gershom Mendes Seixas, Benjamin N. Cardozo, Haym Salomon, Menasseh ben Israel, Samuel Pallache, Moses Elias Levy.

All story texts are drafts and still need review by the Sephardi Spaces team.

## Layout
- `index.html` + `shared/setup.js`: the setup page
- `play.html` + `shared/play.js`: one playthrough
- `atlas.html` + `shared/atlas.js`: the Atlas Explorer tab
- `shared/`: styles, interface strings (`strings.js`), map, mini-games, the shared play flow (`runner.js`) and matching
- `shared/data/`: characters (with data for all four game modes and both story modes), places, country lists and coastlines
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
