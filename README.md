[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Rain-123-png/word-vine/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Rain-123-png/word-vine/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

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
