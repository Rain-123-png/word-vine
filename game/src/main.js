// Wires the vine to the page: screens, typing, buttons, and the fixed
// ?shot= states the screenshots are taken from.
import { newGame, tryGrow, takeHint, currentWord, isDeadEnd, BLOOMS } from './vine.js';
import { makeRng } from './vine.js';
import { drawVine, drawTiles, drawHud, showFeedback } from './render.js';

const els = {
  svg: document.getElementById('vine'),
  tiles: document.getElementById('tiles'),
  form: document.getElementById('grow-form'),
  input: document.getElementById('word-input'),
  feedback: document.getElementById('feedback'),
  score: document.getElementById('hud-score'),
  suns: document.getElementById('hud-suns'),
  blooms: document.getElementById('hud-blooms'),
  hints: document.getElementById('hud-hints'),
  howto: document.getElementById('screen-howto'),
  end: document.getElementById('screen-end'),
  endChain: document.getElementById('end-chain'),
  endScore: document.getElementById('end-score'),
  endNote: document.getElementById('end-note'),
  endTitle: document.getElementById('end-title'),
};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const rng = makeRng(Number(params.get('seed') || '20261206'));
let state = newGame(rng);
let endReason = 'suns';

function refresh() {
  drawVine(els.svg, state);
  drawTiles(els.tiles, currentWord(state));
  drawHud(els, state);
  showFeedback(els, state);
}

function showEnd() {
  const longest = state.chain[state.chain.length - 1];
  els.endChain.textContent = state.chain.map((w) => w.toUpperCase()).join('  →  ');
  els.endScore.textContent = 'Final score: ' + state.score + ' points';
  els.endTitle.textContent = state.bloomsWon.length >= 2 ? '🌸🌸 A vine in full bloom!' : '🌿 Your vine in full';
  els.endNote.textContent = endReason === 'deadend'
    ? 'No word in the dictionary grows from ' + longest.toUpperCase() + ' — the vine rests at '
      + longest.length + ' letters, with ' + state.sunsLeft + ' suns unspent. Blooms: '
      + (state.bloomsWon.join(', ') || 'none') + '.'
    : 'All 10 suns are spent. Longest word: ' + longest.toUpperCase() + ' (' + longest.length
      + ' letters). Blooms: ' + (state.bloomsWon.join(', ') || 'none') + '.';
  els.end.classList.remove('hidden');
}

function afterGrow() {
  refresh();
  if (!state.over && isDeadEnd(state)) {
    state.over = true;
    endReason = 'deadend';
    state.lastMessage = '🌾 No word grows from ' + currentWord(state).toUpperCase() + ' — this vine is complete.';
    state.lastKind = 'info';
    refresh();
    setTimeout(showEnd, 900);
  } else if (state.over) {
    endReason = 'suns';
    setTimeout(showEnd, 900);
  }
}

function startNewGame() {
  state = newGame(rng);
  endReason = 'suns';
  els.end.classList.add('hidden');
  els.howto.classList.add('hidden');
  els.input.value = '';
  refresh();
  els.input.focus();
}

els.form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (state.over) return;
  const res = tryGrow(state, els.input.value);
  if (res.ok) els.input.value = '';
  afterGrow();
  els.input.focus();
});

document.getElementById('hint-btn').addEventListener('click', () => {
  takeHint(state);
  if (state.over && endReason !== 'deadend') { /* hint found a dead end */ }
  refresh();
  els.input.focus();
});
document.getElementById('new-btn').addEventListener('click', startNewGame);
document.getElementById('start-btn').addEventListener('click', () => {
  els.howto.classList.add('hidden');
  els.input.focus();
});
document.getElementById('again-btn').addEventListener('click', startNewGame);
document.addEventListener('keydown', (ev) => {
  if ((ev.key === 'n' || ev.key === 'N') && !els.end.classList.contains('hidden')) startNewGame();
});

// Fixed states for the maker's screenshots: the same page a player gets,
// parked at the three moments that explain the game.
function applyShot(name) {
  if (name === 'play') {
    state.chain = ['tea', 'team', 'steam', 'stream', 'streams'];
    state.score = 4 + 5 + 6 + 7;
    state.sunsLeft = 6;
    state.lastMessage = '🌿 STREAMS grows the vine — +7 points. One more letter than STREAM, and it hides inside ✓';
    state.lastKind = 'good';
    els.howto.classList.add('hidden');
    els.input.value = 'streamer';
  } else if (name === 'end') {
    state.chain = ['car', 'care', 'carle', 'carole', 'cariole', 'cabriole', 'cabrioles', 'cabriolets'];
    state.score = 4 + 5 + 6 + 7 + 8 + 9 + 10 + 15 + 25;
    state.sunsLeft = 3;
    state.bloomsWon = ['First Bloom', 'Big Bloom'];
    state.over = true;
    endReason = 'deadend';
    state.lastMessage = '🌾 No word grows from CABRIOLETS — this vine is complete.';
    state.lastKind = 'info';
    els.howto.classList.add('hidden');
    refresh();
    showEnd();
    return;
  }
  refresh();
}

if (shot) applyShot(shot); else refresh();
