# Diaspora Diaries: brainstorm log

Working notes for a browser game about Sephardi migration and life stories, made for Sephardi Spaces (University of Miami). A follow-up to Mellah Memories.

## Context
Dr. Shai Cohen (Sephardic research center, University of Miami) asked for a Mellah Memories-style browser game.
Sources: sepharad.miami.edu /archive, /american-sephardi-home, /atlas, maybe /american-sephardi-vr
(read on 2026-12-05; see "Findings from the sites" below).
Theme: the migration of important Sephardic figures, told through their life stories, many with a US connection; covers both known and lesser-known centers (Amsterdam, London, ...).
Constraints: about 10 min for an engaged player, several difficulty levels, general public, published on Sephardi Spaces, intro slides like Mellah Memories, new game modes.
Process: settle the storyline first, then the name, then build.

## Story frame candidates (undecided; all four are still in the running)
1. Traveling heirloom: one object passes through real lives, e.g. Iberia → Amsterdam → London → Caribbean → New York → Miami.
2. Archive detective: the player is a researcher who rebuilds lost life stories from letters, photos and passenger lists, using the Atlas as the investigation map.
3. Anthology of figures: a gallery of figures, each with a separately playable migration story.
4. Atlas explorer: a map-first game where travel unlocks cities and figures.
(These could be combined, e.g. a heirloom thread on an Atlas map with detective-style mini-games.)

## Findings from the sites (2026-12-05)
- **Site:** Sephardi Spaces, "The Impact of Migration on Sephardi Identity". It is in three languages (EN, ES, Ladino) and licensed CC BY-NC-SA 4.0. Visitors can add characters themselves ("Add a character", "Contribute family histories").
- **Archive:** searchable profiles (`/character/N/`) with birth, death, "most known for", a classification and a migration route (origin, intermediate places, destination). The seven classifications are Western, Eastern, Mizrahi, North African, Iberian, Crypto-Sephardi (converso legacy) and Other Sephardi. The profiles are short and factual; the game builds them out into life stories. Families the site highlights: Seixas, Cohen, Levy, Noah, Benhamou, Nassy, Costa, Benarroch, Malka. Featured profiles: Samuel Pallache ("the Rabbi Pirate"), Moses Elias Levy, David Levy Yulee, Haym Salomon, Gershom Mendes Seixas, Emma Lazarus, Gracia Mendes Nasi, Benjamin of Tudela, Myriam Moscona, Moise S. Gadol, Sabbatai Sevi, Gadi Eisenkot, Maimonides.
- **Sephardi Atlas:** an embedded Leaflet app (sephardi-spaces.github.io/atlas) with a timeline from 1000 to 2026. Its data file holds:
  - **344 people** whose life stories are split into dated, located stops: 3,753 stops in total, about 11 per person, each with a title, about 600 characters of text, an image and an image credit;
  - 531 places and 57 heritage "spaces" (synagogues, memorials and objects, from Bevis Marks and Touro to Temple Moses in North Miami Beach);
  - 3 curated route stories: "From Lisbon to Amsterdam", "Salonica and Smyrna to New York" and "Leaving Baghdad".
  The United States is by far the most frequent country (987 stops), followed by Israel, the Netherlands, France, Spain, the UK and Morocco. Ten people have a Miami connection (e.g. the Pardo family, Jack Selanikio, Mercedes Hayon Cohen).
  Some years are marked as estimated, so dates are checked before they go into the game.
- **American Sephardi:** the 2026 exhibition "Sephardic Jews and the Making of American Independence", covering 250 years. It has films by Dr. Cohen (the 23 arrivals of 1654, Newport 1790 and Washington's letter), panel audio and PDFs. It features 20 figures: Aaron Lopez, Jacob Rodriguez Rivera, Francis Salvador, Mordecai Sheftall, Haym Salomon, Moses (Elias) Levy Yulee, David Levy Yulee, Judah P. Benjamin, Uriah P. Levy, Isaac N. Cardozo, Benjamin N. Cardozo, Gershom M. Seixas, Moses Seixas, Isaac Harby, Emma Lazarus, Rebecca Machado Phillips, Penina Moïse, Annie Nathan Meyer, Maud Nathan, Sara Ann Hays Mordecai.
- **VR:** a social XR room (MUD Foundation "verse") with the exhibition panels and AI characters of Emma Lazarus and George Washington. It follows an earlier Al-Andalus/Maimonides experience that was a 2025 Auggie Award finalist.
- **Correction:** the center files Haym Salomon, Rebecca Gratz and the Sheftalls as "Other Sephardi"; they stay in (see Decided).

## Decided
- Figures: a mix of 4–5 well-known figures (candidates: Menasseh ben Israel, Aaron Lopez, Gershom Mendes Seixas, Emma Lazarus, Benjamin Cardozo) and 2–3 ordinary people from the UMiami archive (e.g. a Rhodes or Salonica family in the US, 1910–1924). Verify each person's Sephardic background and biography before using them.

- Scope: all branches of the Sephardi world are eligible (Western, Eastern, Mizrahi, North African, Iberian, Crypto-Sephardi, Other). The US thread runs through the Miami epilogue, so not every stop has to touch the US.

- Structure: intro slides → 5 stops of about 2 min → ending. The player either chooses a curated journey (to start, the three Atlas route stories: Lisbon → Amsterdam, Salonica and Smyrna → New York, Leaving Baghdad; each supplies its 5 stops) or picks "surprise me", which draws 5 figures at random from the pool. New Atlas routes can become new journeys later.

- Mini-game types: route plotting on a map, life-story ordering, document puzzle, choices and dilemmas (all four).

- Each figure has one fixed mini-game type that suits their story; the rotating pool mixes the types.

- Difficulty: 3 levels with the same content. Easy = hints and generous tolerance; Medium = standard; Scholar = timer, distractors and bonus questions.

- Language: English only for now, with all text in a single strings file (ready for i18n); Ladino and Hebrew terms appear with translations. Spanish and Ladino, as on the site, will be discussed later.

- Haym Salomon, Rebecca Gratz and the Sheftalls stay in the pool, following the center's "Other Sephardi" classification.
  Reasons: Salomon was of Sephardic heritage, and Gratz attended a Sephardic synagogue (Mikveh Israel, Philadelphia, Spanish and Portuguese rite).
  Salomon is definitely in: with possible Sephardic descent and membership of Mikveh Israel, his case is even stronger than Gratz's.
  Note for the stories: Salomon's Sephardic descent is debated (born in Leszno, Poland, and often described as Ashkenazi; some accounts give his family Portuguese roots). He was also a member of Mikveh Israel. The game's text should state this carefully, e.g. "of Sephardic descent, according to family tradition". The Sheftalls likewise belonged to a Sephardic-rite congregation (Mickve Israel, Savannah).

- Miami epilogue: after the 5 stops, every playthrough ends with a short Miami scene showing one local life from the Atlas (10 candidates, e.g. the Pardo family, Jack Selanikio, Mercedes Hayon Cohen) and the UMiami center as "where these stories are kept today".

- Ending: a personal migration map of the 5 lives played, a score, a shareable image, and "explore further" links to the Archive, Atlas and American Sephardi Home pages.

- VR: left out of v1; revisit later.

- Voice: no invented words for real figures. They speak only through documented words (letters, poems, quotes), labeled as such, plus a narrator. This keeps the game factual and distinct from the VR's AI characters.

- Visual style: archival travel journal (paper, ink map, stamps, scrapbook-style archive photos).

- Working name: **Diaspora Diaries**. It alliterates like Mellah Memories and fits the travel-journal style; the downside is that it is less explicitly Sephardic.
  Name shortlist (2026-12-05):
  - *Diaspora Diaries*: the working name; see the resolved name dilemma under Open.
  - *Sephardi Crossings*: crossings of seas, borders and generations; neutral across all four frames and close to the Sephardi Spaces brand.
  - *Sephardi Sojourns*: alliterative like Mellah Memories, so the two games read as a pair; "sojourn" means a temporary stay, like each stop.
  - *Sephardi Passages*: sea passages, text passages (real documents, which fits the voice rule) and rites of passage. No existing project found with this name.
  - *Traces of Sepharad*: following traces through the archive; fits the archive-detective frame best. Note: "Sepharad" means Iberia, which fits Mizrahi journeys such as Leaving Baghdad less well.
  - *Sephardiaspora*: Jeroen's own blend of Sephardi + diaspora, joined by the shared "di". Says the theme in one word and is easy to say; no existing use found. Long and easy to misspell, so it needs a subtitle, e.g. "Sephardiaspora: Lives on the Move".
  - *Sephardiaries*: Sephardi + diaries, the working name in one word. Clever, but can look like a typo at first glance.
  - *Next Year In…*: a play on "Next year in Jerusalem", the closing line of the Passover meal. The title stays open and each journey completes it on the final screen with the city where the lives ended up ("…in Amsterdam", "…in New York", "…in Miami"), so the name becomes part of the game. It fits every branch, Leaving Baghdad included. To consider: whether borrowing the ritual phrase feels right for the center. Proven pattern: the novel "Next Year in Havana".
  Considered but not shortlisted:
  - *Homeward Unbound* (home never fixed; "unbound" = freedom), *The Long Way to Miami* (every journey ends in Miami), *1492 and Counting* (Iberia-centred), *Unpacked* (too general).
  - *Sephardyssey* (Sephardi + odyssey), *Diasporama* (diaspora + panorama; doesn't say "Sephardi"), *Sephardi Lifelines* (too close to the book "Sephardi Lives" by Cohen and Stein).
  - *Keys of Sepharad*: the keys exiles kept to their Iberian homes. Risk: scholars treat the keys story as partly a myth, partly promoted by Spain.
  - *Kaminos*: Ladino for "roads", from the blessing "kaminos de leche i miel".
  - *Port to Port*, *Return Address*, *Migration Memories*, *Roads of Milk & Honey*, *Passport to Sepharad*.
  - Avoid "Journeys" as the main word: the American Sephardi Federation already has an exhibition called "Sephardic Journeys".

- Content: mainly the Atlas data (stops, text, images), shortened and corrected for the game. Jeroen may add other Sephardi figures who deserve a story; those are written from published sources with citations. Dr. Cohen or his team approves every story and supplies the archive families, images and rights.

## Assumptions
- Sephardi Spaces can embed or link a static web game.
- UMiami will grant use of archive images and stories.
- There are enough figures with US connections for a pool of 7–8: the Atlas confirms this (dozens of candidates, each with 8–20 stops).

## Open / risks
- Story frame: heirloom, detective, anthology, atlas, or a hybrid. A central theme is proposed under "Storyline proposal" below.
- Final name (working name: Diaspora Diaries).
  - Name dilemma resolved (2026-12-05): "Diaries" is not a problem. "Diary" isn't meant literally: the player follows someone's life story as if reading their diary. "Diaspora" fits because Jews lived in diaspora for most of history, and the Sephardi diaspora is also the exile from Spain and Portugal. Design consequence: diary-style pages are filled with documented quotes and a narrator, never invented first-person entries. A subtitle can make the Sephardic focus explicit, e.g. "Diaspora Diaries: Sephardi Lives on the Move".
- Codebase: a new GitHub repo JeroenPenninck/DiasporaDiaries, a static site published with GitHub Pages from the root of the main branch. A placeholder page is in place. Still open: the stack, and reusing the intro slides from Mellah Memories (JeroenPenninck/MellahMemories).
- VR stays out of v1.

## Storyline proposal: "What they carried, what they built" (2026-12-08)
A proposal for the central theme, based on the full Sephardi Atlas data (344 lives, 3,753 stops, `atlas-data.json` as published on 2026-12-08), not only on the demo's nine figures.

**What recurs.** Most lives are on the move: the median life spans 3 countries, and 71% span 3 or more. The curators' stop titles follow the same arc in most lives:

| Stage named in the stop titles | Share of the 344 lives | Example title |
| --- | --- | --- |
| Origins, roots, birthplace | 57% | "Ancestral Roots – Rhodes" |
| Community: congregation, synagogue, communal life | 50% | "Return & Philanthropic Citymaking – Seattle" |
| Leadership and public service | 44% | "Religious Civic Leadership" |
| Legacy, memory | 46% | "Sephardic Memory and Cultural Renewal" |

The last stop is usually about what the person left behind: of the last-stop titles, 85 contain "final", 82 "legacy", 55 "death" and 31 "memory", and 19 a "return".

**What recurs less than expected.** Refuge, flight or escape appears in 26% of the lives, expulsion or exile in 15%, the Inquisition or secret Judaism in 11%, and the Holocaust or war in 11%. Trade networks appear in 37%. Persecution is part of many stories, but it is not the thread that runs through all of them.

**The proposal.** Every life starts somewhere and carries something along (a language, a name, a rite, a family network, a memory of Sepharad), and leaves something behind in the next place (a congregation, a book, an institution, a family). The diaspora then reads as a chain of rebuilt homes rather than one exile.
- It fits all seven branches and five centuries, which an expulsion frame does not.
- It matches the site's own title, "The Impact of Migration on Sephardi Identity".
- It fits the name: a diary is how a life carries itself forward, and Sephardi Spaces in Miami is where these stories are kept today.
- Possible mechanics: at each stop the player sees what the person brought and what they built there; the ending is a map of everything left behind across the lives played. All of this can rest on what the profiles document, so nothing has to be invented.

**Examples from the Atlas.** Vivianne Silver: a childhood in Cairo, "The Last Night in Egypt", arrival in Montreal, "Sephardic Memory and Cultural Renewal". Becky Benaroya: ancestral roots in Rhodes, born in Seattle, "Return & Philanthropic Citymaking", "Collection Legacy" at the Tacoma Art Museum.

**Caveats.** The shares come from searching the stop titles for keywords: they show trends, not a reading of all 3,753 stops. The titles reflect how the curators frame each life, which itself shows what Sephardi Spaces chooses to emphasise. To check with Dr. Cohen: whether this theme matches the center's intent.

## New direction: "More Than You Know" trivia tab (2026-12-09)

**Names (2026-12-21, user's decision):** the game is called Diaspora Diaries, like the project; "More Than You Know" is dropped. The Highlights rounds are called "Who Knew?".
After a meeting with Dr. Shai Cohen: players have a short attention span and know only a little about Sephardi culture, often food and music. The game must start from something they already know (a small win for the ego), then reveal that there is more (curiosity), so they stay and learn. Migration stays the main theme, including migration as a way to keep one's identity, and the content goes beyond the people in Sephardi Spaces to show the intellectual depth of Sephardi culture. Following one person is no longer the core; the existing tabs stay, and the idea is tried in a new tab.

| Topic | Decision |
|---|---|
| Core loop | Familiar → reveal, in a mix of formats |
| Hooks | Famous names with hidden roots, big moments, everyday things, Sephardi basics, pitched at what an average player really knows |
| First tap | No intro slide. Four openings, drawn at random (see "Opening test" below): "easy first question", "Seinfeld first", "Eisenkot first" and "Stew first"; "pick a door" now opens round 2 |
| Rounds | 5 questions (~2 min) per migration chapter; round 1 is a Highlights round, then a 3-card migration intro, then a chapter map in free order (chronological path suggested) |
| Chapters | Sepharad before 1492 · Convert or leave · The Dutch Jerusalem · The Ottoman refuge · New World · North Africa & the Middle East · The 20th-century moves |
| Reveal | One line + route always; "Tell me more" stays in the game (overlay) and goes to a Discoveries journal. External links only in the journal and on round-end screens |
| Formats | Multiple choice (backbone), myth or fact, tap the map (the clue is the reason to go: a golden-age trading empire, a country that had just let Jews back in, safety from persecution), quick order (no birth or death cards) |
| Scoring | Soft misses ("Most people guess that!"); score = discoveries, plus stars; invisible adaptive difficulty; optional Scholar timer |
| Fun facts | One "Did you know?" card per round, after question 3 |
| Content | Food and music at most 10%, only as hooks that turn deeper; philosophy, science, law, economics, literature, printing, trade, art and religion |
| Sources | Every item has sources and a draft/approved status; contested claims (Columbus a converso, fish and chips) only as nuanced myth-or-fact questions |
| Look | "Sephardi ornament": indigo, gold and terracotta, zellige pattern, Andalusian arches, illuminated initials. Mobile first; standalone page that can be embedded full-screen |
| Images | Public domain or openly licensed (Wikimedia Commons), shown in a horseshoe-arch window with caption, credit and license; line emblems where there is no image. Uncertain or imagined likenesses are allowed (user's decision, 2026-12-09) with a note explaining why: Columbus (Sebastiano del Piombo, 1519), Maimonides (Ugolino, 1744), Rembrandt's 1636 etching long called Menasseh ben Israel. 23 images in `assets/quiz/` |
| Tone | Warm and witty; serious on expulsion, the Inquisition and the Holocaust |
| v1 scope | Full flow + Highlights + 2 chapters (Dutch Jerusalem, New World), 34 sourced draft questions; other chapters "coming soon" |

**Front page (2026-12-09, user's decision):** More Than You Know is now the site's front page (`index.html`) with no tab bar; the earlier prototypes are kept unchanged but unlinked (`setup.html`, `play.html`, `atlas.html`, `guess.html`).

**Desktop priority (2026-12-10):** Dr. Cohen reports 57% desktop/laptop, 41% mobile, 1.9% tablet among Sephardi Spaces users and asks to prioritise desktop while keeping mobile fully functional. Done as a desktop layout on top of the mobile one (from 64rem): question and answer side by side, two-column round end and chapter page, larger maps, doors and portraits, image beside the story in Tell me more, hover and focus polish. Keyboard shortcuts were left out at the user's request.

**Sephardi and Mizrahi (2026-12-11):** Dr. Cohen's boundary (email of 10 Dec 2026): Sepharad = the Iberian Peninsula and the communities founded after the expulsions; Mizrahi communities can be included ("Sephardi-Mizrahi") but kept clearly distinct; Yemenite or Bukharian Jews are not included just because some follow the Sephardi rite. Migration within one country counts as much as across borders. He is researching the most-searched people of Sephardic origin to add contemporary figures. The game now explains the word's uses (historical, the rite, Israel's Chief Rabbinate with an Ashkenazi and a Sephardi chief rabbi, Mizrahi as a sociological term; after Mellah Memories) and labels questions with the Archive's classifications. Labels chosen by the game (person not in the Archive) are marked in classifications.js for his review: Spinoza, Pissarro, Maimonides, Luis de Torres, Vives and the community questions.

**Chapter plan (2026-12-11/12):** the game covers the whole Sephardi story, one chapter per major centre or period, written one at a time in the order Dr. Cohen chooses (scope, era lines and the reasons are in `shared/quiz/data/chapters.js`):
1. Sepharad before 1492 (800s–1492; "Sepharad" became the usual Hebrew name for Iberia from the end of the 700s; the Roman and Visigothic centuries as a prologue "before Sepharad").
2. Convert or leave (1391 to today, open-ended: the Inquisition in Spain, Portugal and Spanish America, e.g. Lima 1639 and Mexico City 1649, and descendants of conversos who form distinct groups today).
3. The Dutch Jerusalem (Antwerp, Amsterdam, London; Hamburg, Bordeaux and Bayonne included, but not as the main part, and always through their link to Amsterdam: the same "Portuguese nation" network of New Christian merchants, families and mutual aid).
4. Italy: ghettos and free ports (Venice ghetto 1516; Ferrara Bible 1553, a word-for-word Spanish translation whose status as "Ladino" depends on the definition; at Ancona about two dozen conversos burned in spring 1556, then Doña Gracia's boycott; Livorno).
5. The Ottoman refuge (with Safed, Tiberias and Jerusalem).
6. New World (the whole hemisphere: Dutch Brazil, the Caribbean, North America; moves within one country count).
7. North Africa & the Middle East (one chapter, not split: too much crossover; labels keep Sephardi and Mizrahi distinct; Yemenite and Bukharian Jews not included for now).
8. Emigration and the Shoah (1900–1945: Sarajevo from September 1941, Salonica from March 1943, Rhodes July 1944, occupied Tunisia, the Farhud June 1941).
9. 1948 and after (to about 1990: founding of Israel, waves of aliyah, violence and departures from the Arab world, new homes in France, Montreal, Miami).
10. Sephardim today (since 1992: King Juan Carlos at Madrid's Beth Yaacov synagogue on 31 March 1992; contemporary figures).
Dates fact-checked on 2026-12-12. Rule for uncertain numbers: give the lowest documented figure with "at least", or a range with who says what (e.g. the Farhud: at least 180 killed according to an Iraqi government commission, other estimates 600 or more; Tripoli 1945: more than 130; Aleppo 1947: about 75; Sarajevo: 6,800–10,200 murdered according to the Jewish Museum in Sarajevo).

**Candidates for future chapters (2026-12-10, user's request):** to be checked against sources when those chapters are written.
- *Joseph Karo*, author of the Shulchan Aruch: born in Iberia, expelled as a child, later in the Ottoman Empire and Safed. For "The Ottoman refuge".
- *Jerry Seinfeld*: his mother's family were Syrian Jews from Aleppo, his father's side Ashkenazi. Word with care (Syrian Jews are counted as Sephardi or Mizrahi). For "North Africa & the Middle East" or "The 20th-century moves".
Added on 2026-12-10: Luis de Torres (Highlights) and Juan Luis Vives (The Dutch Jerusalem).

**Opening test (2026-12-13):** every time a first round starts (also after Start over) the opening is drawn at random from four (user, 2026-12-13; it replaces keeping the first draw); nothing is counted or sent (user's choice: playtests, watching people play, instead of analytics). The four: *pick a door* (Spinoza, Lazarus, Pissarro; all correct; since 2026-12-13 a question in its own right, format `doors`, whose reveal says why all three have a Sephardi story, instead of a screen that led to the picked person's question), *easy first question* (the name Sepharad), *Seinfeld first* (where his mother's family came from: Aleppo; labelled Mizrahi Sephardi, sourced to The New York Times, April 2009) and *Eisenkot first* (where Israel's prime minister since 10 December 2026 has his roots: his parents came from Morocco; labelled North African Sephardi after his Archive profile, 320). Eisenkot replaced a fourth opening, *pick a game* (three tiles, one per format), at the user's request on 2026-12-13; its easy order question (1492, 1497, 2015) stays in the Highlights pool. The first round is fixed (user, 2026-12-13): the opening question, the other fixed questions (Sepharad, Seinfeld, Eisenkot) in random order, then the doors and, right after them, the question about the person behind the door the player picked (Spinoza, Lazarus or Pissarro). When the doors are the opening, their follow-up comes second and Sepharad, Seinfeld and Eisenkot third to fifth, in random order. The doors appear only in the first round; later Highlights rounds are picked freely. The first round is therefore all multiple choice. To test one: `?open=door|easy|seinfeld|eisenkot`, or the menu's "Developer mode" toggle, which shows an opening picker (Random or a fixed opening, used from the next Start over).

**Two opening rounds (2026-12-15, user's decision):** the game starts with two Highlights rounds: the fixed opening round (questions 1–5), the three journey slides, then a second round picked freely from the remaining Highlights questions (6–10, adaptive level carried over). There is no score screen after the first round; the round-end screen comes after the second and covers all ten. Progress is saved after round 1, so a player who leaves returns to the slides or to round 2. Replaying Highlights from the chapter map is still a single free round. Cardozo, Disraeli and fish and chips (the three Highlights questions that fit no chapter's era) always come in one of the two opening rounds (user, 2026-12-15): round 1's free slot goes at random to one of them or stays free (1 in 4 each), and those not asked in round 1 are fixed in round 2, at random spots after the doors and the question behind the picked door.

**Opening rounds reworked (2026-12-15, user's decision):** round 1 = the opener (Sepharad, Seinfeld, Eisenkot or the Sabbath stew; the stew became an opener the same day), then the other three of the fixed four (Sepharad, Seinfeld, Eisenkot, the Sabbath stew) and one free question, in random order on Q2–Q5; the free question is never multiple choice, since the fixed four are. Round 2 = the doors (Q6), the question behind the picked door (Q7), then three free questions (Q8–Q10). "Pick a door" is no longer an opening. The order question 1492–1497–2015 (`h-timeline`) was removed.

**Open, for Dr. Cohen:** review of the 34 draft questions and 6 "Did you know?" cards; which opening works better after testing; which chapters to write next; image rights (Atlas images, archival portraits); how Sephardi Spaces will embed the game (iframe or link).

## Research: the In Flanders Fields Museum's personal stories (2026-12-05)
Background for the player matching (`docs/player-matching-design.md`). The museum in Ypres links each visitor to real people from the First World War. The research rested on search-engine summaries, because the museum's own pages could not be opened; details marked *unconfirmed* need checking before they are cited.

**How the museum does it**
- Since 2012 every visitor gets a poppy bracelet with a chip. It sets the visit language and links the visitor to four real people, whose stories are read at four kiosks along the chronological route. Where possible, one of the four comes from the visitor's own province. At the exit, the stories can be sent to the visitor's e-mail or phone.
- Sources disagree on what visitors enter: age and origin, nationality and age group, or age, gender, birthplace and language.
- The newer kiosks let visitors choose a companion on a world map of where people were born or lived, with stories adapted for children. A second person who lived the same war differently is shown alongside. *Unconfirmed:* the launch date, the reason for the change, the "No, rather not" opt-out and the children's toggle.
- The stories follow a fixed arc: life before the war, how the war reached them, the war itself, and life after it for survivors. They sit next to the museum's Names List (Namenlijst) of over 500,000 people from more than 100 countries who died in Belgium.
- A larger renewal of the museum is planned, with a new main exhibition expected in 2029.

**What it suggests for this game**
- The move from automatic matching to choice hints that matching on origin alone breaks down for visitors from places with few stories. Hence: offer a choice, explain the match, and have a fallback that is still a story.
- Precedents with the same mechanic: the US Holocaust Memorial Museum's identification cards (matched by age and gender, about half of them survivors), Titanic exhibition boarding passes, and passenger cards at the emigration museums in Bremerhaven and Hamburg.
- Guardrails from the critiques:
  - Say "meet" or "follow", never "you are". Over-identification is the main criticism of persona cards.
  - Matching by nationality can turn history into "your side".
  - A death revealed at the end can turn into a suspense payoff.
  - Take care with children.
  - Real people speak only through documented words; no AI chatbot of a real person (the Anne Frank chatbot drew strong criticism).
- No study found measures whether persona cards build empathy. Research on historical empathy says emotion works only together with historical context, so a match should lead into the documented story, not replace it.

## Next step
Choose the story frame (possibly a hybrid), then draft the three curated journeys (5 stops each, from the Atlas routes) and the "surprise me" pool, each figure with a route, a mini-game type and a 2-minute life-story outline, for Dr. Cohen's review.

**Highlights as a side trip (2026-12-18, user's decision):** Highlights are general knowledge and surprising facts, not part of the main journey. They keep the two opening rounds, and after each finished chapter the player gets a short Highlights break (two questions they have not met yet) before moving on. Highlights screens have their own colours (deep teal instead of indigo) and a line under the title saying they are a side trip. Seven questions moved from Highlights to their chapters. A chapter opens as soon as it has one question; its rounds are shorter than five until it has five, and the chapter map says "Short round for now".
