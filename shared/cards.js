// A standard deck. Cards are numbers 0-51: suit = 0-3, rank = 0 (ace) to 12 (king).

export const SUITS = ['♠', '♥', '♣', '♦'];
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

export function createCardElement(card) {
  // \uFE0E stops the iPad from drawing suits as emoji.
  const suit = SUITS[suitOf(card)] + '\uFE0E';
  const el = document.createElement('div');
  el.className = `card ${isRed(card) ? 'red' : 'black'}`;
  el.dataset.card = card;
  el.innerHTML = `<span class="corner">${RANKS[rankOf(card)]}${suit}</span><span class="pip">${suit}</span>`;
  return el;
}
