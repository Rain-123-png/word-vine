// Draws the vine, the letter tiles and the scoreboard from the game state.
// The vine is one SVG stem: every grown word is a leaf on it, blooms are
// flowers, and the newest word glows so a player sees where they stand.
import { SUNS_PER_GAME } from './vine.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(name, attrs) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

// Stem geometry: node i sits this high and this far along the S-curve.
function nodePoint(i, total) {
  const y = 520 - i * 46;
  const x = 210 + Math.sin(i * 0.9) * 52;
  return { x, y };
}

function drawLeaf(svg, x, y, side, isNewest) {
  const leaf = el('path', {
    d: 'M0,0 Q' + (26 * side) + ',-16 ' + (52 * side) + ',-6 Q' + (28 * side) + ',8 0,0 Z',
    fill: isNewest ? '#a5e075' : '#57b368',
    stroke: '#2c6e3f',
    'stroke-width': '1.5',
    transform: 'translate(' + x + ',' + y + ')',
  });
  svg.appendChild(leaf);
}

function drawFlower(svg, x, y) {
  const g = el('g', { transform: 'translate(' + x + ',' + y + ')' });
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2;
    g.appendChild(el('circle', {
      cx: Math.cos(a) * 9, cy: Math.sin(a) * 9, r: 7.5,
      fill: '#ff8fb2', stroke: '#d95f8a', 'stroke-width': '1',
    }));
  }
  g.appendChild(el('circle', { cx: 0, cy: 0, r: 5, fill: '#ffd34d' }));
  svg.appendChild(g);
}

export function drawVine(svg, state) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const chain = state.chain;
  // The stem: a smooth path through every node point, plus room to grow.
  let d = '';
  chain.forEach((word, i) => {
    const p = nodePoint(i, chain.length);
    d += (i === 0 ? 'M' : 'L') + p.x + ',' + p.y + ' ';
  });
  const top = nodePoint(chain.length - 1, chain.length);
  d += 'L' + top.x + ',' + (top.y - 30);
  svg.appendChild(el('path', {
    d, fill: 'none', stroke: '#3f9e58', 'stroke-width': '6', 'stroke-linecap': 'round',
  }));
  // The seed sits in its pot at the bottom.
  const base = nodePoint(0, chain.length);
  svg.appendChild(el('path', {
    d: 'M' + (base.x - 34) + ',548 L' + (base.x + 34) + ',548 L' + (base.x + 24) + ',522 L' + (base.x - 24) + ',522 Z',
    fill: '#b5651d', stroke: '#8a4b12', 'stroke-width': '2',
  }));
  chain.forEach((word, i) => {
    const p = nodePoint(i, chain.length);
    const side = i % 2 === 0 ? 1 : -1;
    const isNewest = i === chain.length - 1;
    drawLeaf(svg, p.x, p.y, side, isNewest);
    if (state.bloomsWon.length > 0 && word.length >= 8 && i > 0) drawFlower(svg, p.x, p.y - 14);
    const label = el('text', {
      x: p.x + (side > 0 ? 58 : -58),
      y: p.y + 5,
      'text-anchor': side > 0 ? 'start' : 'end',
      class: (isNewest ? 'vine-word newest' : 'vine-word') + (word.length > 8 ? ' long' : ''),
    });
    label.textContent = word.toUpperCase();
    svg.appendChild(label);
  });
}

export function drawTiles(box, word) {
  box.innerHTML = '';
  for (const ch of word) {
    const tile = document.createElement('span');
    tile.className = 'tile';
    tile.textContent = ch.toUpperCase();
    box.appendChild(tile);
  }
}

export function drawHud(els, state) {
  els.score.textContent = state.score;
  els.suns.textContent = '●'.repeat(state.sunsLeft) + '○'.repeat(Math.max(0, SUNS_PER_GAME - state.sunsLeft));
  els.blooms.textContent = state.bloomsWon.length > 0 ? state.bloomsWon.join(' · ') : 'none yet — reach 8 letters';
  els.hints.textContent = state.hintsLeft;
}

export function showFeedback(els, state) {
  els.feedback.textContent = state.lastMessage;
  els.feedback.className = 'feedback ' + state.lastKind;
}
