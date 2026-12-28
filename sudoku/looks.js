// Puts a sudoku look on screen: the page around the board, the board itself, and single digits for buttons.

import { STYLES } from './art/themes.js';
import { DIGITS } from './art/digits.js';
import { tile } from '../shared/art/textures.js';
import { seeEachOther } from './rules.js';

export { STYLES };
export const THEMES = STYLES.flatMap(style => style.themes);
// An unknown or missing id, such as a look that has since been removed, gives the first one.
export const findTheme = id => THEMES.find(theme => theme.id === id) ?? THEMES[0];

const pictures = new Map();
function picture(material, size) {
  const key = `${material.texture} ${material.colour} ${size} ${!!material.turned}`;
  if (!pictures.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    canvas.getContext('2d').putImageData(new ImageData(tile(material, size, material.turned), size, size), 0, 0);
    pictures.set(key, canvas.toDataURL('image/jpeg', 0.92));
  }
  return pictures.get(key);
}

// ---------- The page ----------

// Gives an element the background and colours of a look. Swatches use small, quick tiles.
export function dressPage(el, theme, swatch = false) {
  const { page, text, key } = theme;
  const size = swatch ? 384 : page.tile ?? 768;
  el.style.background = `${page.over ? `${page.over}, ` : ''}url(${picture(page, size)}) 0 0 / ${size / 2}px`;
  const set = (name, value) => el.style.setProperty(name, value);
  set('--page', `rgb(${page.colour})`);
  set('--text', text);
  set('--key', key.fill);
  set('--key-edge', key.edge);
  set('--bands', page.bands ?? 'transparent');
  set('--board-radius', (theme.radius ?? 0) / 1000);
  set('--board-shadow', theme.flat || theme.shape ? 'none' : '0 1px 2px #0006, 0 10px 28px #0005');
  set('--shape-shadow', theme.shape ? 'drop-shadow(0 1px 1px #0006) drop-shadow(0 8px 14px #0005)' : 'none');
}

// ---------- Digits ----------

const mark = (face, digit, x, y, height, fill, more = '') => {
  const [left, width, d] = DIGITS[face][digit];
  const s = height / 100;
  return `<path transform="translate(${(x - (left + width / 2) * s).toFixed(1)} ${(y + height / 2).toFixed(1)}) scale(${s})" fill="${fill}"${more} d="${d}"/>`;
};

// One digit on its own, filling its height. `whose` is 0 for the puzzle's numbers, 1 for the player's.
export const digitSvg = (theme, digit, whose = 0, fill = 'currentColor') =>
  `<svg viewBox="-55 -55 110 110" aria-hidden="true">${mark(theme.digits[whose], digit, 0, 0, 100, fill)}</svg>`;

// ---------- The board ----------

const place = cell => [50 + (cell % 9) * 100, 50 + Math.floor(cell / 9) * 100];
const valueAt = ({ givens, entries }, cell) => (givens[cell] !== '0' ? givens[cell] : entries[cell]);

let copies = 0;
// Names inside a picture must be unique on the page, as several boards can be showing at once.
const picture1000 = (theme, inner) => {
  const id = `${theme.id}-${++copies}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${inner}</svg>`.replaceAll('ID-', `${id}-`);
};

// The board's surface, cut to shape. `size` is how finely its texture is drawn.
function groundArt(theme, size) {
  const sheet = (name, x, y, w, h) => {
    // Every piece is cut from a different part of the sheet, so no two look alike.
    const [dx, dy] = [(x * 0.7) % 400, (y * 0.9) % 400];
    return `<clipPath id="ID-${x}-${y}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>` +
      `<g clip-path="url(#ID-${x}-${y})"><image href="${picture(theme.sheets[name], size)}" x="${x - dx}" y="${y - dy}" width="1000" height="1000" preserveAspectRatio="none"/></g>`;
  };
  const art = (theme.surface ? `<image href="${picture(theme.surface, size)}" width="1000" height="1000"/>` : '') + (theme.boxes?.({ sheet }) ?? '');
  return theme.shape ? `<clipPath id="ID-shape"><path d="${theme.shape}"/></clipPath><g clip-path="url(#ID-shape)">${art}</g>` : art;
}

// Tints for the chosen cell, the cells it sees, and the same number elsewhere.
function glowArt(theme, game) {
  const { chosen = null } = game;
  if (chosen === null) return '';
  const digit = valueAt(game, chosen);
  let art = '';
  for (let cell = 0; cell < 81; cell++) {
    const tint = cell === chosen ? theme.glow.chosen
      : digit !== '0' && valueAt(game, cell) === digit ? theme.glow.same
        : seeEachOther(cell, chosen) ? theme.glow.line : null;
    const [x, y] = place(cell);
    if (tint) art += `<rect x="${x}" y="${y}" width="100" height="100" fill="${tint}"/>`;
  }
  return art + (theme.chosen?.(...place(chosen)) ?? '');
}

// Every number and note. `fresh` is a cell whose number has just gone in.
function digitArt(theme, game, fresh = null) {
  const { givens, notes = {}, wrong = [] } = game;
  let art = '';
  for (let cell = 0; cell < 81; cell++) {
    const [x, y] = place(cell);
    const digit = valueAt(game, cell);
    if (digit !== '0') {
      const own = givens[cell] === '0';
      const bad = wrong.includes(cell);
      art += `<g data-cell="${cell}"${cell === fresh ? ' class="fresh"' : ''}>` +
        mark(theme.digits[own ? 1 : 0], digit, x + 50, y + 50, 58, bad ? theme.ink.wrong : own ? theme.ink.entry : theme.ink.given) +
        // Not only a colour, so a mistake shows to anyone who can't tell the colours apart.
        (bad ? `<path d="M${x + 30},${y + 89}h40" stroke="${theme.ink.wrong}" stroke-width="4.5"/>` : '') + '</g>';
    } else {
      for (const note of notes[cell] ?? '') {
        art += mark(theme.digits[1], note, x + 50 + (((note - 1) % 3) - 1) * 27, y + 50 + (Math.floor((note - 1) / 3) - 1) * 29, 21, theme.ink.note);
      }
    }
  }
  return art;
}

const defs = theme => `<defs>${theme.defs?.() ?? ''}</defs>`;

// A whole board as one picture. `givens` and `entries` are 81 digits, with 0 for an empty cell. `notes` maps a cell to
// its digits, `wrong` lists the cells to mark as mistakes, and `chosen` is a cell or null.
export const boardSvg = (theme, game, swatch = false) =>
  picture1000(theme, defs(theme) + groundArt(theme, swatch ? 512 : 1024) + glowArt(theme, game) + theme.lines() + digitArt(theme, game));

// The same board in layers, so that a tap redraws only the tints and numbers and never the textures.
export function dressBoard(el, theme) {
  el.innerHTML = picture1000(theme, defs(theme) + groundArt(theme, 1024)) + picture1000(theme, '') + picture1000(theme, defs(theme) + theme.lines()) + picture1000(theme, '');
  ['ground', 'glow', 'lines', 'digits'].forEach((name, i) => el.children[i].classList.add(name));
}
export function drawBoard(el, theme, game, fresh = null) {
  el.children[1].innerHTML = glowArt(theme, game);
  el.children[3].innerHTML = digitArt(theme, game, fresh);
}
