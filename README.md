# 🌿 Word Vine — the growing-word game

A small, complete word game for one player, played in the browser from this
repository's `game/` folder. No install, no network: open `game/index.html`
(or serve `game/` statically) and play.

**The twist:** every new word must hide the word before it inside itself —
letters in order — with exactly one extra letter. TEA → TEAM → STEAM →
STREAM → STREAMS. Ten suns, a 335,000-word dictionary, bloom bonuses at
8 / 10 / 12 / 13 letters, and a vine that grows a leaf for every word you find.

**Controls:** type a word and press Enter (or the Grow button); 💡 Hint names
a letter that fits (−5 points, 3 a game); N starts a new vine.

Run the hand-in program with `node main.ts` (Node 22); it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`. MIT licensed.
