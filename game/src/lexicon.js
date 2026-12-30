// Looks words up in the packed lexicon and answers the one question the whole
// game turns on: does the old word hide inside the new word, in order?
import { WORD_BLOB, COMMON_BLOB, SEED_WORDS } from './words-data.js';

const allWords = new Set(WORD_BLOB.split(' '));
const commonWords = new Set(COMMON_BLOB.split(' '));

export function isWord(w) {
  return allWords.has(w);
}

export function isCommon(w) {
  return commonWords.has(w);
}

// True when every letter of `small` appears in `big`, in the same order.
export function hidesInside(small, big) {
  let i = 0;
  for (const ch of big) {
    if (ch === small[i]) i += 1;
    if (i === small.length) return true;
  }
  return i === small.length;
}

// The one rule of the game: new word = old word hiding inside it + 1 letter.
export function isOneLetterMore(oldWord, newWord) {
  return newWord.length === oldWord.length + 1 && hidesInside(oldWord, newWord);
}

// Finds a real word the player could grow into, preferring everyday words so
// the hint teaches a move a person might actually have found on their own.
export function findGrowth(word, rng) {
  const candidates = [];
  for (const w of allWords) {
    if (w.length === word.length + 1 && hidesInside(word, w)) {
      candidates.push(w);
      if (candidates.length > 400) break;
    }
  }
  if (candidates.length === 0) return null;
  const friendly = candidates.filter(isCommon);
  const pool = friendly.length > 0 ? friendly : candidates;
  return pool[Math.floor(rng() * pool.length)];
}

// Which letter a growth adds, and where, so the hint can point at the gap.
export function addedLetter(oldWord, newWord) {
  let i = 0;
  for (let j = 0; j < newWord.length; j += 1) {
    if (i < oldWord.length && newWord[j] === oldWord[i]) i += 1;
    else return { letter: newWord[j], at: j };
  }
  return { letter: newWord[newWord.length - 1], at: newWord.length - 1 };
}

export function pickSeed(rng) {
  return SEED_WORDS[Math.floor(rng() * SEED_WORDS.length)];
}
