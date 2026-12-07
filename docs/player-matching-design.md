# Player matching: design

The player gives a first name, a country of origin and, for the United States, a state. The game then suggests Sephardi figures whose lives touch theirs, to give a personal way into the stories. The idea comes from the personal-story cards of the In Flanders Fields Museum in Ypres.

Implemented in `shared/matching.js` (logic), `shared/onboarding.js` (the box on the setup page) and `shared/state.js` (storage). Tests: `tests/matching.test.js`.

## Principles
- **Show the reason.** Every suggestion carries a "Why this person?" line on its character card.
- **Offer a choice.** Up to two suggestions: one by name and one by place. Only when one of them finds nothing does a surprise pick take its place. The player picks.
- **Never "no match".** When nothing fits, the fallback is still a story, and the reason says which level matched.
- **Meet, don't become.** The copy says "follow" or "meet", never "you are". Nothing implies that the player is Sephardi or Jewish.
- **Privacy.** Name, country and state stay in the browser (localStorage). "Forget me" erases them. Children may play.

## Data
Each figure lists its places by link type: `born`, `lived`, `passed`, `died`, `descendants`, `linked`. Places carry today's country (ISO 3166-1) and, in the US, the state (ISO 3166-2, e.g. `US-NY`). Links that still need checking are marked `verified: false`, and the reason then says so.

## Matching order
1. **Name.** First names are normalised (accents removed, first word only) and compared within groups of forms of the same name: Yosef / José / Joseph / Youssef, Rachel / Raquel, Hannah / Gracia / Ana, Haym / Chaim / Jaime / Vida, and so on. Figures list the names they actually used, including birth names (Duarte for Aaron Lopez, Manoel for Menasseh ben Israel).
2. **Place.** The best level any figure reaches:
   - US players: state → Census region (Northeast, South, Midwest, West) → any US link.
   - Others: country → world region (e.g. North Africa, the Balkans and Turkey) → the figure who crossed the most borders.
3. **Surprise.** A random figure not already shown, added only when name and place did not both give a match.

When several figures tie at the best level, a rotation counter in the browser picks a different one on each visit, so popular places do not always get the same figure.

## How the setup page uses the match
Matching is an optional box above the character cards in step 1. The suggestions put a badge ("Shares your name", "Linked to your place", "Surprise pick") and the "Why this person?" line on up to two cards; the player still chooses the character. When the name match is also the best place match, its card says so, and the place card then speaks of "no one else in our pool".

## Still to do
- Verify the US state links before treating them as fact (candidates: NY, RI, PA, GA, SC, VA, LA, WA, OR, AL, IN, CA, FL).
- Grow the pool so that more states and countries match directly, especially the West Coast, Turkey, Greece, Iraq and Latin America.
- Rotate among more than one figure per place once the pool is larger.
