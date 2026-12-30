// The vine itself: game state, the grow rule, scoring and blooms.
// One game is a seed word, ten suns, and a chain of ever longer words.
import { isWord, isOneLetterMore, findGrowth, addedLetter, pickSeed } from './lexicon.js';

export const SUNS_PER_GAME = 10;
export const HINTS_PER_GAME = 3;
export const HINT_COST = 5;

// Reaching these lengths makes the vine flower, once per tier per game.
export const BLOOMS = [
  { length: 8, bonus: 15, name: 'First Bloom' },
  { length: 10, bonus: 25, name: 'Big Bloom' },
  { length: 12, bonus: 40, name: 'Grand Bloom' },
  { length: 13, bonus: 60, name: 'Sky Bloom' },
];

// A tiny seeded random source, so screenshot states and replays agree.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newGame(rng) {
  const seed = pickSeed(rng);
  return {
    rng,
    seed,
    chain: [seed],          // every word grown so far, seed first
    sunsLeft: SUNS_PER_GAME,
    hintsLeft: HINTS_PER_GAME,
    score: 0,
    bloomsWon: [],          // bloom names already flowered
    over: false,
    lastMessage: 'Type a word that hides ' + seed.toUpperCase() + ' inside it, plus one letter.',
    lastKind: 'info',
  };
}

export function currentWord(state) {
  return state.chain[state.chain.length - 1];
}

// Why a typed word cannot grow the vine, in words a player understands.
export function whyNot(state, typed) {
  const cur = currentWord(state);
  if (typed.length < 2) return 'Type a whole word first.';
  if (typed === cur) return 'That is the word you already have — add a letter.';
  if (typed.length < cur.length) return 'The vine only grows: your word must be longer, not shorter.';
  if (typed.length === cur.length) return 'Same length — the vine needs exactly one letter more.';
  if (typed.length > cur.length + 1) return 'One letter at a time — that adds ' + (typed.length - cur.length) + '.';
  if (!isWord(typed)) return '“' + typed.toUpperCase() + '” is not a word in our garden dictionary.';
  return 'Your word must hide ' + cur.toUpperCase() + ' inside it, letters in order.';
}

// Tries to grow the vine with the typed word. Returns a result the renderer
// can celebrate or explain; the state changes only on a good grow.
export function tryGrow(state, raw) {
  const typed = String(raw).trim().toLowerCase();
  if (state.over) return { ok: false, message: 'This vine is done — start a new one.' };
  if (!/^[a-z]+$/.test(typed)) {
    state.lastMessage = 'Letters only, please — no spaces or accents.';
    state.lastKind = 'bad';
    return { ok: false, message: state.lastMessage };
  }
  if (!isOneLetterMore(currentWord(state), typed) || !isWord(typed)) {
    state.lastMessage = whyNot(state, typed);
    state.lastKind = 'bad';
    return { ok: false, message: state.lastMessage };
  }
  const gained = typed.length;
  state.chain.push(typed);
  state.sunsLeft -= 1;
  state.score += gained;
  let bloom = null;
  for (const b of BLOOMS) {
    if (typed.length >= b.length && !state.bloomsWon.includes(b.name)) {
      state.bloomsWon.push(b.name);
      state.score += b.bonus;
      bloom = b;
    }
  }
  if (state.sunsLeft <= 0) state.over = true;
  state.lastMessage = bloom
    ? '🌸 ' + bloom.name + '! ' + typed.toUpperCase() + ' blooms — +' + gained + ' and a +' + bloom.bonus + ' bonus.'
    : '🌿 ' + typed.toUpperCase() + ' grows the vine — +' + gained + ' points.';
  state.lastKind = 'good';
  return { ok: true, message: state.lastMessage, bloom };
}

// A hint costs points and shows one letter that could be added, and where.
export function takeHint(state) {
  if (state.over) return null;
  if (state.hintsLeft <= 0) {
    state.lastMessage = 'No hints left — trust your vocabulary.';
    state.lastKind = 'bad';
    return null;
  }
  const target = findGrowth(currentWord(state), state.rng);
  if (!target) {
    state.lastMessage = 'This branch is a dead end — no word grows from here.';
    state.lastKind = 'bad';
    state.over = true;
    return null;
  }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  const add = addedLetter(currentWord(state), target);
  state.lastMessage = '💡 Try adding the letter ' + add.letter.toUpperCase() + ' — a ' + target.length + '-letter word is hiding there.';
  state.lastKind = 'info';
  return add;
}

// A vine with no possible growth ends early, however many suns remain.
export function isDeadEnd(state) {
  return !state.over && !findGrowth(currentWord(state), state.rng);
}
