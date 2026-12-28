// A standard deck. Cards are numbers 0-51: suit = 0-3, rank = 0 (ace) to 12 (king).

export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const suitOf = card => Math.floor(card / 13);
export const rankOf = card => card % 13;
export const isRed = card => suitOf(card) % 2 === 1;

export function shuffledDeck(random = Math.random) {
  const deck = Array.from({ length: 52 }, (_, i) => i);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const RANK_NAMES = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };
const SUIT_NAMES = ['spades', 'hearts', 'clubs', 'diamonds'];
export const cardName = card => `${RANK_NAMES[RANKS[rankOf(card)]] ?? RANKS[rankOf(card)]} of ${SUIT_NAMES[suitOf(card)]}`;

// An empty card. dressCards in looks.js adds the pictures.
export function createCardElement(card) {
  const el = document.createElement('div');
  el.className = 'card';
  el.dataset.card = card;
  for (const [side, alt] of [['back', ''], ['face', cardName(card)]]) {
    el.append(Object.assign(new Image(), { className: side, alt, draggable: false }));
  }
  return el;
}
