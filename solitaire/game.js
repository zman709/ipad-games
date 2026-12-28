import { createCardElement } from '../shared/cards.js';
import { save, load, enableOffline } from '../shared/app.js';
import {
  TABLES, THEMES, findSet, findTable, dressCards, dressTable, setPicker, tablePicker, markPicked,
} from '../shared/looks.js';
import {
  STOCK, WASTE, FOUNDATIONS, TABLEAU,
  deal, draw, move, canMove, canPickUp, findCard, bestMove, canFinish, finish, isWon, isValid,
} from './rules.js';

const SAVE_KEY = 'solitaire';
const SETTINGS_KEY = 'solitaire-settings';
const MAX_UNDO = 200;
const DRAG_START = 8; // pixels a finger must travel before a tap becomes a drag
const GLIDE = 0.3; // seconds for a card to settle, a little more than its transition in cards.css

const $ = id => document.getElementById(id);
const board = $('board');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let state;
let history = []; // earlier states, as JSON text
let layout;
let drag = null;
let party = null; // the animation frame of the winning celebration
let settling; // the timer for tidying up after cards have moved

const stored = load(SETTINGS_KEY);
const settings = {
  set: findSet(stored?.set).id,
  table: findTable(stored?.table).id,
  draw: stored?.draw === 3 ? 3 : 1,
};

// ---------- Drawing ----------

const slots = Array.from({ length: 13 }, (_, pile) => {
  const el = document.createElement('div');
  el.className = 'slot';
  el.dataset.pile = pile;
  if (FOUNDATIONS.includes(pile)) el.textContent = 'A';
  return el;
});
const cardElements = Array.from({ length: 52 }, (_, card) => createCardElement(card));
board.prepend(...slots, ...cardElements);

function measure() {
  const { clientWidth: width, clientHeight: height } = board;
  const cardW = Math.floor(Math.min(width / 7.9, height / 5.2));
  const cardH = Math.floor(cardW * 1.4);
  const gap = Math.min((width - cardW * 7) / 8, cardW * 0.35);
  const left = (width - cardW * 7 - gap * 6) / 2;
  const column = i => Math.round(left + i * (cardW + gap));
  const top = Math.round(cardH * 0.08);
  const rowTwo = Math.round(top + cardH * 1.13);

  layout = { width, height, cardW, cardH, spots: [] };
  layout.spots[STOCK] = { x: column(0), y: top };
  layout.spots[WASTE] = { x: column(1), y: top };
  FOUNDATIONS.forEach((pile, i) => (layout.spots[pile] = { x: column(3 + i), y: top }));
  TABLEAU.forEach((pile, i) => (layout.spots[pile] = { x: column(i), y: rowTwo }));

  board.style.setProperty('--card-w', `${cardW}px`);
  board.style.setProperty('--card-h', `${cardH}px`);
}

// Top-left corner of every card in a pile.
function cardPositions(pile) {
  const { x, y } = layout.spots[pile];
  const { cardW, cardH } = layout;
  const cards = state.piles[pile];

  // When drawing three, the last three waste cards are fanned out.
  if (pile === WASTE && settings.draw === 3) {
    const first = Math.max(0, cards.length - 3);
    return cards.map((_, i) => ({ x: x + Math.max(0, i - first) * cardW * 0.27, y }));
  }
  if (!TABLEAU.includes(pile)) return cards.map(() => ({ x, y }));

  // Long columns squeeze together to fit: the face-down cards first, so the numbers stay readable.
  const down = Math.min(state.down[pile], cards.length - 1);
  const up = cards.length - 1 - down;
  const room = layout.height - y - cardH * 1.05;
  const fit = (step, least, count, taken) => (count ? Math.max(least, Math.min(step, (room - taken) / count)) : 0);
  const downStep = fit(cardH * 0.13, cardH * 0.04, down, up * cardH * 0.27);
  const upStep = fit(cardH * 0.27, 0, up, down * downStep);
  return cards.map((_, i) => ({ x, y: y + Math.min(i, down) * downStep + Math.max(0, i - down) * upStep }));
}

// Puts an element somewhere on the board. Returns whether that is a new place.
function place(el, x, y, turn = 0) {
  const spot = `translate(${x}px, ${y}px)${turn ? ` rotate(${turn}deg)` : ''}`;
  if (el.spot === spot) return false;
  el.spot = spot;
  el.style.transform = spot;
  return true;
}

// Shows the current state. `waits` holds how many seconds each card should wait before it sets off.
// `still` moves everything at once, without gliding.
function render({ waits = new Map(), still = false } = {}) {
  board.classList.toggle('still', still);
  slots.forEach((el, pile) => place(el, layout.spots[pile].x, layout.spots[pile].y));
  state.piles.forEach((cards, pile) => {
    const positions = cardPositions(pile);
    cards.forEach((card, i) => {
      const el = cardElements[card];
      el.classList.remove('dragging');
      el.style.setProperty('--wait', `${waits.get(card) ?? 0}s`);
      el.classList.toggle('down', i < state.down[pile]);
      el.classList.toggle('buried', !TABLEAU.includes(pile) && i < cards.length - 3);
      const moving = place(el, positions[i].x, positions[i].y);
      el.style.zIndex = i + (moving ? 101 : 1); // Moving cards pass over the others.
    });
  });
  slots[STOCK].textContent = state.piles[WASTE].length > 0 ? '↻' : '';
  $('undo').disabled = history.length === 0;
  $('finish').hidden = !canFinish(state, settings.draw);
  $('win').hidden = true;
  clearTimeout(settling);
  settling = setTimeout(settle, (Math.max(0, ...waits.values()) + GLIDE) * 1000);
}

// Once cards have landed, puts them back in their normal order.
function settle() {
  clearTimeout(settling);
  for (const cards of state.piles) {
    cards.forEach((card, i) => {
      cardElements[card].style.zIndex = i + 1;
      cardElements[card].style.setProperty('--wait', '0s');
    });
  }
}

// ---------- Playing ----------

// Runs a change to the game, remembering the state before it for Undo.
// The change can return the order its cards should move in, with the seconds between each one.
function change(action) {
  endParty();
  history.push(JSON.stringify(state));
  if (history.length > MAX_UNDO) history.shift();
  const { order = [], pace = 0 } = action() ?? {};
  saveGame();
  const waits = new Map(calm.matches ? [] : order.map((card, i) => [card, i * pace]));
  render({ waits });
  if (isWon(state)) party = setTimeout(celebrate, (order.length * pace + GLIDE) * 1000);
}

const saveGame = () => save(SAVE_KEY, { state, history });
const saveSettings = () => save(SETTINGS_KEY, settings);

function newGame() {
  change(() => {
    // Gather the cards into the stock, then deal them out a row at a time.
    board.classList.add('still');
    for (const el of cardElements) {
      el.classList.add('down', 'buried');
      place(el, layout.spots[STOCK].x, layout.spots[STOCK].y);
    }
    void board.offsetWidth; // Makes the browser apply that before the cards set off.
    state = deal();
    const columns = TABLEAU.map(pile => state.piles[pile]);
    const order = columns.flatMap((_, row) => columns.filter(cards => row < cards.length).map(cards => cards[row]));
    return { order, pace: 0.035 };
  });
}

function undo() {
  if (history.length === 0) return;
  endParty();
  state = JSON.parse(history.pop());
  saveGame();
  render();
}

function drawCards() {
  const { piles } = state;
  if (piles[STOCK].length + piles[WASTE].length === 0) return;
  change(() => {
    const drawn = piles[STOCK].slice(-settings.draw).reverse();
    draw(state, settings.draw);
    return { order: drawn, pace: 0.07 };
  });
}

function tap(pile, index) {
  if (pile === STOCK) return drawCards();
  if (!canPickUp(state, pile, index)) return;
  const to = bestMove(state, pile, index);
  if (to !== null) change(() => move(state, pile, index, to));
}

// ---------- Winning ----------

// The cards leap off the foundations, kings first, and bounce away.
function celebrate() {
  if (calm.matches) return fitScreen();
  board.classList.add('still');
  const floor = layout.height - layout.cardH;
  const cards = Array.from({ length: 52 }, (_, n) => {
    const { x, y } = layout.spots[FOUNDATIONS[n % 4]];
    const way = Math.random() < 0.6 ? -1 : 1;
    return {
      el: cardElements[state.piles[FOUNDATIONS[n % 4]][12 - Math.floor(n / 4)]],
      start: n * 0.07, x, y, vx: way * (0.2 + Math.random() * 0.4) * layout.width, vy: -Math.random() * layout.height * 0.9,
      turn: 0, spin: way * Math.random() * 90,
    };
  });
  const began = performance.now();
  let before = began;
  const frame = now => {
    const step = Math.min(0.04, (now - before) / 1000);
    before = now;
    let out = 0;
    for (const card of cards) {
      if (now - began < card.start * 1000) continue;
      if (Math.abs(card.x - layout.width / 2) > layout.width / 2 + layout.cardH * 1.3) { out++; continue; }
      card.vy += layout.height * 2.6 * step;
      card.x += card.vx * step;
      card.y += card.vy * step;
      card.turn += card.spin * step;
      if (card.y > floor && card.vy > 0) [card.y, card.vy] = [floor, card.vy * -0.78];
      place(card.el, card.x, card.y, card.turn);
    }
    if (now - began > 4000) $('win').hidden = false;
    party = out < cards.length ? requestAnimationFrame(frame) : null;
  };
  party = requestAnimationFrame(frame);
}

function endParty() {
  clearTimeout(party);
  cancelAnimationFrame(party);
  party = null;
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
  if (party) return fitScreen(); // A tap skips the celebration.
  if (drag || event.button !== 0) return;
  const found = hit(event.target);
  if (!found) return;
  settle();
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

// ---------- Settings ----------

const dialog = $('settings');

function useTable(table) {
  settings.table = table.id;
  dressTable(document.documentElement, table);
  document.querySelector('meta[name="theme-color"]').content = `rgb(${table.rail.colour})`;
  markPicked($('tables'), table.id);
}

function useSet(set) {
  settings.set = set.id;
  markPicked($('sets'), set.id);
  return dressCards(cardElements, set);
}

function useDraw(count) {
  settings.draw = count;
  for (const button of $('draw').children) button.setAttribute('aria-pressed', Number(button.value) === count);
}

// The pictures on the buttons take a moment to draw, so they wait until settings are first opened.
function fillSettings() {
  const choose = (use, look) => () => {
    use(look);
    saveSettings();
  };
  $('tables').append(...TABLES.map(table => tablePicker(table, choose(useTable, table))));
  for (const theme of THEMES) {
    const heading = Object.assign(document.createElement('h3'), { textContent: `Cards: ${theme.name}` });
    const picks = Object.assign(document.createElement('div'), { className: 'picks' });
    picks.append(...theme.sets.map(set => setPicker(set, choose(useSet, set))));
    $('sets').append(heading, picks);
  }
  markPicked($('tables'), settings.table);
  markPicked($('sets'), settings.set);
}

$('open-settings').addEventListener('click', () => {
  if (!$('tables').firstChild) fillSettings();
  dialog.showModal();
});
$('done').addEventListener('click', () => dialog.close());
// Tapping the table beside the panel closes it.
dialog.addEventListener('click', event => event.target === dialog && dialog.close());
$('draw').addEventListener('click', event => {
  if (!event.target.value) return;
  useDraw(Number(event.target.value));
  saveSettings();
  render();
});

// ---------- Start ----------

$('new').addEventListener('click', newGame);
$('again').addEventListener('click', newGame);
$('undo').addEventListener('click', undo);
$('finish').addEventListener('click', () => change(() => ({ order: finish(state), pace: 0.09 })));

const saved = load(SAVE_KEY);
if (isValid(saved?.state)) {
  state = saved.state;
  history = Array.isArray(saved.history) ? saved.history : [];
} else {
  state = deal();
  saveGame();
}
useTable(findTable(settings.table));
useDraw(settings.draw);
function fitScreen() {
  drag = null;
  endParty();
  measure();
  render({ still: true });
  $('win').hidden = !isWon(state);
}
fitScreen(); // Straight away, so that a quick tap on a button finds the board ready.
new ResizeObserver(fitScreen).observe(board);
useSet(findSet(settings.set)).then(() => board.classList.add('ready'));
enableOffline(() => ($('status').textContent = 'Ready to play offline'));
