// Puts a word search look on screen: the page, the board, the marks for found words, and words for the list.

import { STYLES } from './art/themes.js';
import { LETTERS, PENS } from './art/letters.js';
import { tile } from '../shared/art/textures.js';
import { cellsBetween } from './rules.js';

export { STYLES };
export const THEMES = STYLES.flatMap(style => style.themes);
// An unknown or missing id, such as a look that has since been removed, gives the first one.
export const findTheme = id => THEMES.find(theme => theme.id === id) ?? THEMES[0];

const EDGE = 64;
const SPAN = 1000 - EDGE * 2;

const pictures = new Map();
function picture(material, size) {
  const key = `${material.texture} ${material.colour} ${material.depth} ${size} ${!!material.turned}`;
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
  const { page, surface, text, key, ink, list, radius = 0 } = theme;
  const size = swatch ? 384 : 768;
  el.style.background = `${page.over ? `${page.over}, ` : ''}url(${picture(page, size)}) 0 0 / ${size / 2}px`;
  const set = (name, value) => el.style.setProperty(name, value);
  set('--page', `rgb(${page.colour})`);
  set('--text', text);
  set('--key', key.fill);
  set('--key-edge', key.edge);
  set('--pick', theme.pick);
  // Writing on a button filled with the text colour.
  set('--on', parseInt(text.slice(1, 3), 16) > 128 ? '#1d1a1a' : '#fff');
  set('--board-radius', radius / 1000);
  set('--board-shadow', theme.flat || theme.shape ? 'none' : '0 1px 2px #0005, 0 10px 28px #0004');
  set('--shape-shadow', theme.shape ? 'drop-shadow(0 1px 1px #0005) drop-shadow(0 8px 14px #0004)' : 'none');
  // The word list is a smaller piece of the same material.
  const [outer, inner] = list;
  set('--list', surface ? `url(${picture(surface, size)}) 0 0 / ${size / 2}px` : 'none');
  set('--list-ink', ink.list);
  set('--list-edge', `${outer[1]}px solid ${outer[0]}`);
  set('--list-line', inner ? `${inner[1]}px solid ${inner[0]}` : '0 solid');
  set('--list-radius', `${Math.min(18, radius * 0.7)}px`);
  set('--list-shadow', theme.flat ? 'none' : '0 1px 2px #0005, 0 6px 18px #0003');
}

// ---------- Letters ----------

const paint = (theme, fill, scale) => {
  const pen = theme.pen ?? PENS[theme.letters];
  if (pen) return `fill="none" stroke="${fill}" stroke-width="${pen}" stroke-miterlimit="6"`;
  // Some thin alphabets are thickened a little, so they read well on a tablet.
  return `fill="${fill}"${theme.weight ? ` stroke="${fill}" stroke-width="${(theme.weight / scale).toFixed(1)}" stroke-linejoin="round"` : ''}`;
};

// A whole word, for the list. Its height is that of its capitals.
export function wordSvg(theme, word, struck = false) {
  const gap = 13;
  let x = 0;
  let art = '';
  for (const letter of word) {
    const [, , advance, d] = LETTERS[theme.letters][letter];
    art += `<path transform="translate(${x.toFixed(1)} 0)" d="${d}"/>`;
    x += advance + gap;
  }
  const width = (x - gap).toFixed(1);
  return `<svg viewBox="-4 -104 ${Number(width) + 8} 128" style="--wide:${(Number(width) + 8) / 128}" aria-hidden="true"><g ${paint(theme, theme.ink.list, 0.4)}${struck ? ' opacity=".5"' : ''}>${art}</g>` +
    (struck ? `<path d="M-4,-48H${Number(width) + 4}" stroke="${theme.ink.strike}" stroke-width="9" stroke-linecap="round"/>` : '') + '</svg>';
}

// ---------- The board ----------

let copies = 0;
// Names inside a picture must be unique on the page, as several boards can be showing at once.
const picture1000 = (theme, inner) => {
  const id = `${theme.id}-${++copies}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${inner}</svg>`.replaceAll('ID-', `${id}-`);
};

// The board's surface, cut to shape, with its border. `pixels` is how finely its textures are drawn.
function groundArt(theme, size, pixels) {
  let pieces = 0;
  // A piece of another texture cut to `outline`. `shift` takes it from a different part of the sheet. With `turn`, the grain runs
  // at that angle from the foot of the board.
  const use = (name, outline, shift = 0, turn = null) => {
    const id = `ID-piece${pieces++}`;
    const place = turn === null ? `translate(${-shift} 0)` : `rotate(${turn.toFixed(1)} 500 1000) translate(400 ${850 - shift})`;
    return `<clipPath id="${id}"><path d="${outline}"/></clipPath><g clip-path="url(#${id})"><use href="#ID-${name}" transform="${place}"/></g>`;
  };
  const sheets = Object.entries(theme.sheets ?? {}).map(([name, material]) =>
    `<image id="ID-${name}" href="${picture(material, pixels)}" width="1500" height="1500" preserveAspectRatio="none"/>`).join('');
  const art = (theme.surface ? `<image href="${picture(theme.surface, pixels)}" width="1000" height="1000"/>` : '') + (theme.under?.({ use, size }) ?? '');
  return `<defs>${theme.defs?.() ?? ''}${sheets}</defs>` +
    (theme.shape ? `<clipPath id="ID-shape"><path d="${theme.shape}"/></clipPath><g clip-path="url(#ID-shape)">${art}</g>` : art) + theme.lines({ size });
}

const centre = (cell, size) => [cell % size, Math.floor(cell / size)].map(i => EDGE + ((i + 0.5) * SPAN) / size);
// Something laid along the line from one cell to another: `draw` gets its length and half a sensible width.
function along([from, to], size, draw) {
  const [[ax, ay], [bx, by]] = [centre(from, size), centre(to, size)];
  const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  return `<g transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${angle.toFixed(2)})">${draw(Math.hypot(bx - ax, by - ay), Number(((SPAN / size) * 0.385).toFixed(1)))}</g>`;
}

// `found` lists the first and last cell of each found word. The rest may be missing or null: `picking` is the same for a word
// being chosen, `missed` for one that turned out wrong, `hint` is a cell to ring, and `fresh` is the place in `found` of a new word.
function marksArt(theme, { size, found, picking, missed, hint, fresh }) {
  const tint = (ends, name) => along(ends, size, (length, r) => `<rect class="${name}" x="${-r}" y="${-r}" width="${length + r * 2}" height="${r * 2}" rx="${r}" fill="${theme.pick}"/>`);
  return `<defs>${theme.markDefs?.() ?? ''}</defs>` +
    found.map((ends, i) => `<g${i === fresh ? ' class="fresh"' : ''}>${along(ends, size, (length, r) => theme.mark({ length, r, seed: ends[0] * 7 + ends[1] }))}</g>`).join('') +
    (Number.isInteger(hint) ? along([hint, hint], size, (_, r) => `<circle class="hint" r="${r * 1.12}" fill="${theme.pick}" stroke="${theme.ink.letter}" stroke-width="5"/>`) : '') +
    (missed ? tint(missed, 'missed') : '') + (picking ? tint(picking, 'picking') : '');
}

function lettersArt(theme, { size, letters, found }) {
  const inFound = new Set(found.flatMap(ends => cellsBetween(ends, size)));
  const scale = ((SPAN / size) * theme.size) / 100;
  const place = (cell, dy = 0) => {
    const [x, y] = centre(cell, size);
    const [left, width, , d] = LETTERS[theme.letters][letters[cell]];
    return `<path transform="translate(${(x - (left + width / 2) * scale).toFixed(1)} ${(y + 50 * scale + dy).toFixed(1)}) scale(${scale.toFixed(4)})" d="${d}"/>`;
  };
  const set = (name, cells, fill, dy) => `<g class="${name}" ${paint(theme, fill, scale)}>${cells.map(cell => place(cell, dy)).join('')}</g>`;
  const all = Array.from(letters, (_, cell) => cell);
  // Letters pressed into paper catch the light along their lower edge.
  const loose = all.filter(cell => !inFound.has(cell));
  return (theme.pressed ? set('loose', loose, theme.pressed, 1.7) + set('used', [...inFound], theme.pressed, 1.7) : '') + set('loose', loose, theme.ink.letter) + set('used', [...inFound], theme.ink.found);
}

// A whole board as one picture. `letters` is every letter in the grid, row by row.
export const boardSvg = (theme, puzzle, swatch = false) =>
  picture1000(theme, groundArt(theme, puzzle.size, swatch ? 512 : 1024) + marksArt(theme, puzzle) + lettersArt(theme, puzzle));

// The same board in layers, so that finding a word never redraws the textures.
export function dressBoard(el, theme, size) {
  el.innerHTML = picture1000(theme, groundArt(theme, size, 1024)) + picture1000(theme, '') + picture1000(theme, '');
  ['ground', 'marks', 'letters'].forEach((name, i) => el.children[i].classList.add(name));
}
export function drawMarks(el, theme, puzzle) {
  el.children[1].innerHTML = marksArt(theme, puzzle).replaceAll('ID-', `${theme.id}-marks-`);
}
export function drawLetters(el, theme, puzzle) {
  el.children[2].innerHTML = lettersArt(theme, puzzle);
}

// A point given as shares of the board's width and height, counted in cells: 0.5, 0.5 is the middle of the first one.
export const pointAt = (x, y, size) => [x, y].map(t => ((t * 1000 - EDGE) * size) / SPAN);
