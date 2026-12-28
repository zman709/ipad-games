// Puts the art on screen: card sets, card tables, and the buttons for choosing them.

import luxury from './art/luxury.js';
import cars from './art/cars.js';
import outlaw from './art/outlaw.js';
import deco from './art/deco.js';
import west from './art/west.js';
import { TABLES, tile } from './art/tables.js';
import { rankOf, suitOf } from './cards.js';

export { TABLES };
export const THEMES = [luxury, cars, outlaw, deco, west];
export const SETS = THEMES.flatMap(theme => theme.sets);
// An unknown or missing id, such as a set that has since been removed, gives the first one.
export const findSet = id => SETS.find(set => set.id === id) ?? SETS[0];
export const findTable = id => TABLES.find(table => table.id === id) ?? TABLES[0];

// ---------- Cards ----------

export const BACK = -1;
const urls = new Map();

// The address of a card's picture, for an <img>. `card` is 0-51, or BACK.
export function cardUrl(set, card) {
  const key = `${set.id} ${card}`;
  if (!urls.has(key)) {
    const svg = card === BACK ? set.back() : set.face(rankOf(card), suitOf(card));
    urls.set(key, URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
  }
  return urls.get(key);
}

let latest = 0;
// Changes the pictures on a full deck of card elements. They all change together, once every picture is ready.
export async function dressCards(elements, set) {
  const turn = ++latest;
  const pictures = [BACK, ...elements.keys()].map(card => Object.assign(new Image(), { src: cardUrl(set, card) }));
  await Promise.all(pictures.map(picture => picture.decode().catch(() => {})));
  if (turn !== latest) return; // Another set was chosen in the meantime.
  elements.forEach((el, card) => {
    el.querySelector('.back').src = cardUrl(set, BACK);
    el.querySelector('.face').src = cardUrl(set, card);
  });
  document.documentElement.style.setProperty('--card-corner', (set.radius ?? 16) / 250);
}

// ---------- Tables ----------

const tiles = new Map();
function tileUrl(material, size, turned) {
  const key = `${material.texture} ${material.colour} ${size} ${turned}`;
  if (!tiles.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    canvas.getContext('2d').putImageData(new ImageData(tile(material, size, turned), size, size), 0, 0);
    tiles.set(key, `url(${canvas.toDataURL('image/jpeg', 0.9)})`);
  }
  return tiles.get(key);
}

// Gives an element, and any .table inside it, the cloth and rail of a table. Swatches use small, quick tiles.
export function dressTable(el, table, swatch = false) {
  const [cloth, rail] = swatch ? [192, 192] : [768, 384];
  const set = (name, value) => el.style.setProperty(name, value);
  set('--cloth', tileUrl(table.cloth, cloth, false));
  set('--cloth-size', `${cloth / 2}px`);
  set('--rail', tileUrl(table.rail, rail, false));
  set('--rail-side', tileUrl(table.rail, rail, true));
  set('--rail-size', `${rail / 2}px`);
  set('--trim', table.trim);
  set('--stitches', table.stitched ? 'dashed' : 'hidden');
}

// ---------- Choosing ----------

const box = (className, children) => {
  const el = document.createElement('div');
  el.className = className;
  el.append(...children);
  return el;
};
export function cardImage(set, card, alt = '') {
  return Object.assign(new Image(), { src: cardUrl(set, card), alt });
}

function pickButton({ id, name }, preview, onPick) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'pick';
  el.dataset.id = id;
  el.append(preview, Object.assign(document.createElement('span'), { textContent: name }));
  el.addEventListener('click', onPick);
  return el;
}

export function tablePicker(table, onPick, cards = []) {
  const swatch = box('table', [box('rail', []), box('felt', cards)]);
  dressTable(swatch, table, true);
  return pickButton(table, swatch, onPick);
}

const KING_OF_SPADES = 12;
export const setPicker = (set, onPick) =>
  pickButton(set, box('felt', [cardImage(set, BACK), cardImage(set, KING_OF_SPADES)]), onPick);

// Highlights the chosen button in a group.
export function markPicked(group, id) {
  for (const button of group.querySelectorAll('.pick')) button.setAttribute('aria-pressed', button.dataset.id === id);
}
