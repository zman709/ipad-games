import { createCardElement } from '../shared/cards.js';
import { save, load, enableOffline } from '../shared/app.js';
import {
  STOCK, WASTE, FOUNDATIONS, TABLEAU,
  deal, draw, move, canMove, canPickUp, findCard, bestMove, isWon, isValid,
} from './rules.js';

const SAVE_KEY = 'solitaire';
const MAX_UNDO = 200;
const DRAG_START = 8; // pixels a finger must travel before a tap becomes a drag

const board = document.getElementById('board');
const undoButton = document.getElementById('undo');
const winScreen = document.getElementById('win');

let state;
let history = []; // earlier states, as JSON text
let layout;
let drag = null;

// ---------- Drawing ----------

const slots = Array.from({ length: 13 }, (_, pile) => {
  const el = document.createElement('div');
  el.className = 'slot';
  el.dataset.pile = pile;
  if (pile === STOCK) el.textContent = '↻';
  if (FOUNDATIONS.includes(pile)) el.textContent = 'A';
  return el;
});
const cardElements = Array.from({ length: 52 }, (_, card) => createCardElement(card));
board.append(...slots, ...cardElements);

function measure() {
  const { width, height } = board.getBoundingClientRect();
  const cardW = Math.floor(Math.min(width / 7.9, height / 5.2, 130));
  const cardH = Math.floor(cardW * 1.4);
  const gap = Math.min((width - cardW * 7) / 8, cardW * 0.35);
  const left = (width - cardW * 7 - gap * 6) / 2;
  const column = i => left + i * (cardW + gap);
  const rowTwo = cardH + 28;

  layout = { width, height, cardW, cardH, spots: [] };
  layout.spots[STOCK] = { x: column(0), y: 4 };
  layout.spots[WASTE] = { x: column(1), y: 4 };
  FOUNDATIONS.forEach((pile, i) => (layout.spots[pile] = { x: column(3 + i), y: 4 }));
  TABLEAU.forEach((pile, i) => (layout.spots[pile] = { x: column(i), y: rowTwo }));

  board.style.setProperty('--card-w', `${cardW}px`);
  board.style.setProperty('--card-h', `${cardH}px`);
}

// Top-left corner of every card in a pile. Long columns squeeze together to fit the screen.
function cardPositions(pile) {
  const { x, y } = layout.spots[pile];
  const cards = state.piles[pile];
  if (!TABLEAU.includes(pile)) return cards.map(() => ({ x, y }));

  const downStep = layout.cardH * 0.13;
  const upStep = layout.cardH * 0.27;
  const steps = cards.slice(0, -1).map((_, i) => (i < state.down[pile] ? downStep : upStep));
  const needed = steps.reduce((sum, step) => sum + step, 0);
  const available = layout.height - y - layout.cardH - 8;
  const squeeze = needed > available ? available / needed : 1;

  let offset = 0;
  return cards.map((_, i) => {
    const position = { x, y: y + offset };
    offset += (steps[i] ?? 0) * squeeze;
    return position;
  });
}

const place = (el, x, y) => (el.style.transform = `translate(${x}px, ${y}px)`);

function render() {
  slots.forEach((el, pile) => place(el, layout.spots[pile].x, layout.spots[pile].y));
  state.piles.forEach((cards, pile) => {
    const positions = cardPositions(pile);
    cards.forEach((card, i) => {
      const el = cardElements[card];
      el.classList.toggle('down', i < state.down[pile]);
      el.classList.remove('dragging');
      el.style.zIndex = i + 1;
      place(el, positions[i].x, positions[i].y);
    });
  });
  undoButton.disabled = history.length === 0;
  winScreen.hidden = !isWon(state);
}

// ---------- Playing ----------

// Runs a change to the game, remembering the state before it for Undo.
function change(action) {
  history.push(JSON.stringify(state));
  if (history.length > MAX_UNDO) history.shift();
  action();
  saveGame();
  render();
}

const saveGame = () => save(SAVE_KEY, { state, history });

function newGame() {
  change(() => (state = deal()));
}

function undo() {
  if (history.length === 0) return;
  state = JSON.parse(history.pop());
  saveGame();
  render();
}

function tap(pile, index) {
  if (pile === STOCK) {
    if (state.piles[STOCK].length + state.piles[WASTE].length > 0) change(() => draw(state));
    return;
  }
  if (!canPickUp(state, pile, index)) return;
  const to = bestMove(state, pile, index);
  if (to !== null) change(() => move(state, pile, index, to));
}

// ---------- Touch ----------

// What is under the finger: a card, or an empty pile (index -1).
function hit(target) {
  const card = target.closest('.card');
  if (card) return findCard(state, Number(card.dataset.card));
  const slot = target.closest('.slot');
  return slot ? { pile: Number(slot.dataset.pile), index: -1 } : null;
}

board.addEventListener('pointerdown', event => {
  if (drag || event.button !== 0) return;
  const found = hit(event.target);
  if (!found) return;
  board.setPointerCapture(event.pointerId);
  const movable = canPickUp(state, found.pile, found.index);
  drag = {
    ...found,
    pointer: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
    cards: movable ? state.piles[found.pile].slice(found.index) : [],
    origins: movable ? cardPositions(found.pile).slice(found.index) : [],
  };
});

board.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!drag.moved && Math.hypot(dx, dy) < DRAG_START) return;
  drag.moved = true;
  drag.cards.forEach((card, i) => {
    const el = cardElements[card];
    el.classList.add('dragging');
    el.style.zIndex = 1000 + i;
    place(el, drag.origins[i].x + dx, drag.origins[i].y + dy);
  });
});

board.addEventListener('pointerup', event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  const { pile, index, moved, cards, origins, startX, startY } = drag;
  drag = null;
  if (!moved) return tap(pile, index);
  if (cards.length === 0) return;

  const to = dropTarget(pile, index, origins[0].x + event.clientX - startX, origins[0].y + event.clientY - startY);
  if (to === null) render();
  else change(() => move(state, pile, index, to));
});

board.addEventListener('pointercancel', event => {
  if (!drag || event.pointerId !== drag.pointer) return;
  drag = null;
  render();
});

// The legal pile that the dropped card overlaps the most.
function dropTarget(from, index, x, y) {
  const { cardW, cardH } = layout;
  let best = null;
  let bestArea = 0;
  for (const to of [...FOUNDATIONS, ...TABLEAU]) {
    if (!canMove(state, from, index, to)) continue;
    const spot = cardPositions(to).at(-1) ?? layout.spots[to];
    const area = Math.max(0, cardW - Math.abs(x - spot.x)) * Math.max(0, cardH - Math.abs(y - spot.y));
    if (area > bestArea) [best, bestArea] = [to, area];
  }
  return best;
}

// ---------- Start ----------

document.getElementById('new').addEventListener('click', newGame);
document.getElementById('again').addEventListener('click', newGame);
undoButton.addEventListener('click', undo);
new ResizeObserver(() => {
  drag = null;
  measure();
  render();
}).observe(board);

const saved = load(SAVE_KEY);
if (isValid(saved?.state)) {
  state = saved.state;
  history = Array.isArray(saved.history) ? saved.history : [];
} else {
  state = deal();
  saveGame();
}
measure();
render();
enableOffline(() => (document.getElementById('status').textContent = 'Ready to play offline'));
