// Klondike rules (draw one or three, unlimited passes through the deck). No drawing or touch code here.
//
// state.piles: 13 lists of cards, last card on top
//   0 = stock, 1 = waste, 2-5 = foundations, 6-12 = tableau columns
// state.down: for each pile, how many cards from the bottom are face down

import { shuffledDeck, rankOf, suitOf, isRed } from '../shared/cards.js';

export const STOCK = 0;
export const WASTE = 1;
export const FOUNDATIONS = [2, 3, 4, 5];
export const TABLEAU = [6, 7, 8, 9, 10, 11, 12];

const KING = 12;
const top = pile => pile[pile.length - 1];

export function deal(deck = shuffledDeck()) {
  const cards = [...deck];
  const state = { piles: Array.from({ length: 13 }, () => []), down: Array(13).fill(0) };
  TABLEAU.forEach((pile, column) => {
    state.piles[pile] = cards.splice(0, column + 1);
    state.down[pile] = column;
  });
  state.piles[STOCK] = cards;
  state.down[STOCK] = cards.length;
  return state;
}

export function findCard(state, card) {
  for (let pile = 0; pile < state.piles.length; pile++) {
    const index = state.piles[pile].indexOf(card);
    if (index !== -1) return { pile, index };
  }
  return null;
}

// Can the cards from `index` to the top of `pile` be picked up together?
export function canPickUp(state, pile, index) {
  const cards = state.piles[pile];
  if (pile === STOCK || index < 0 || index >= cards.length) return false;
  if (TABLEAU.includes(pile)) return index >= state.down[pile];
  return index === cards.length - 1;
}

export function canMove(state, from, index, to) {
  if (from === to || !canPickUp(state, from, index)) return false;
  const card = state.piles[from][index];
  const target = top(state.piles[to]);

  if (FOUNDATIONS.includes(to)) {
    if (index !== state.piles[from].length - 1) return false;
    if (target === undefined) return rankOf(card) === 0;
    return suitOf(card) === suitOf(target) && rankOf(card) === rankOf(target) + 1;
  }
  if (TABLEAU.includes(to)) {
    if (target === undefined) return rankOf(card) === KING;
    return isRed(card) !== isRed(target) && rankOf(card) === rankOf(target) - 1;
  }
  return false;
}

export function move(state, from, index, to) {
  state.piles[to].push(...state.piles[from].splice(index));
  // Turn over the card that was uncovered.
  const left = state.piles[from].length;
  if (TABLEAU.includes(from) && left > 0 && state.down[from] === left) state.down[from]--;
}

// Turns over `count` stock cards (fewer if it runs out), or flips the waste back when the stock is empty.
export function draw(state, count) {
  const stock = state.piles[STOCK];
  const waste = state.piles[WASTE];
  if (stock.length > 0) {
    waste.push(...stock.splice(-count).reverse());
  } else if (waste.length > 0) {
    stock.push(...waste.splice(0).reverse());
  } else {
    return false;
  }
  state.down[STOCK] = stock.length;
  return true;
}

// Where a tapped card should go, or null if it has no useful move.
export function bestMove(state, from, index) {
  if (FOUNDATIONS.includes(from)) return null;
  const allowed = to => canMove(state, from, index, to);
  const foundation = FOUNDATIONS.find(allowed);
  if (foundation !== undefined) return foundation;

  const occupied = TABLEAU.find(to => state.piles[to].length > 0 && allowed(to));
  if (occupied !== undefined) return occupied;

  // Moving a whole column to another empty column achieves nothing.
  if (TABLEAU.includes(from) && index === 0) return null;
  return TABLEAU.find(allowed) ?? null;
}

export const isWon = state => FOUNDATIONS.every(pile => state.piles[pile].length === 13);

// Is the rest of the game certain to work out? It is once every column is face up, because the lowest card
// left can always be reached. When drawing three, that also needs the stock and waste to be used up.
export function canFinish(state, count) {
  if (isWon(state) || TABLEAU.some(pile => state.down[pile] > 0)) return false;
  return count === 1 || state.piles[STOCK].length + state.piles[WASTE].length === 0;
}

// Plays every remaining card to the foundations. Returns the cards in the order they went.
export function finish(state) {
  const order = [];
  while (!isWon(state)) {
    const next = [WASTE, ...TABLEAU].flatMap(from => {
      const index = state.piles[from].length - 1;
      return FOUNDATIONS.filter(to => canMove(state, from, index, to)).map(to => [from, index, to]);
    })[0];
    if (next) {
      order.push(state.piles[next[0]][next[1]]);
      move(state, ...next);
    } else {
      draw(state, 1);
    }
  }
  return order;
}

// Guards against loading a damaged save.
export function isValid(state) {
  if (!Array.isArray(state?.piles) || state.piles.length !== 13) return false;
  if (!Array.isArray(state.down) || state.down.length !== 13) return false;
  const cards = state.piles.flat();
  return cards.length === 52 && new Set(cards).size === 52 && cards.every(c => c >= 0 && c < 52);
}
