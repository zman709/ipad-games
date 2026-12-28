// Drawing tools shared by every card design. Each function returns a piece of SVG text.
// A card is 250 x 350 units. Suits are 0 spades, 1 hearts, 2 clubs, 3 diamonds, as in shared/cards.js.

import { LETTERS } from './letters.js';

export const W = 250;
export const H = 350;
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];
export const isRed = suit => suit % 2 === 1;

const round = n => Math.round(n * 10) / 10;
export const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
export const range = (n, fn = i => i) => Array.from({ length: n }, (_, i) => fn(i));

// ---------- Basic shapes ----------

const attributes = a => Object.entries(a).filter(([, v]) => v !== undefined).map(([k, v]) => ` ${k}="${v}"`).join('');
export const path = (d, a = {}) => `<path d="${d}"${attributes({ fill: 'none', ...a })}/>`;
export const line = (d, stroke, width = 1, a = {}) =>
  path(d, { stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a });
export const circle = (x, y, r, a = {}) => `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}"${attributes(a)}/>`;
export const ellipse = (x, y, rx, ry, a = {}) => `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(rx)}" ry="${round(ry)}"${attributes(a)}/>`;
export const rect = (x, y, w, h, a = {}) => `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}"${attributes(a)}/>`;
export const group = (inner, a = {}) => `<g${attributes(a)}>${inner}</g>`;
export const at = (x, y, inner, scale = 1, turn = 0) =>
  `<g transform="translate(${round(x)} ${round(y)})${turn ? ` rotate(${round(turn)})` : ''}${scale === 1 ? '' : Array.isArray(scale) ? ` scale(${scale.join(' ')})` : ` scale(${scale})`}">${inner}</g>`;

export const svg = (inner, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`;

// The card itself. Everything drawn inside is clipped to its rounded corners.
export const card = ({ fill, edge = '#0003', radius = 16, defs = '' }, inner) =>
  svg(
    `<g clip-path="url(#card)">${rect(0, 0, W, H, { fill })}${inner}</g>` +
      rect(0.75, 0.75, W - 1.5, H - 1.5, { rx: radius, fill: 'none', stroke: edge, 'stroke-width': 1.5 }),
    `<clipPath id="card">${rect(0, 0, W, H, { rx: radius })}</clipPath>${defs}`,
  );

// A piece and the same piece upside down, as on a double-ended court card.
export const twice = (id, inner) => `<g id="${id}">${inner}</g><use href="#${id}" transform="rotate(180 125 175)"/>`;
// A piece and its left-right mirror image, about the line x = 0.
export const mirror = inner => `${inner}<g transform="scale(-1 1)">${inner}</g>`;
// A corner piece drawn at top left, repeated in all four corners.
export const fourCorners = (id, inner) =>
  `<g id="${id}">${inner}</g><use href="#${id}" transform="matrix(-1 0 0 1 ${W} 0)"/>` +
  `<use href="#${id}" transform="matrix(1 0 0 -1 0 ${H})"/><use href="#${id}" transform="rotate(180 125 175)"/>`;
export const spin = (n, fn) => list(n, i => `<g transform="rotate(${round((i * 360) / n)})">${fn(i)}</g>`);

// Gradients run across the whole card, so they also work on thin straight lines.
export const shade = (id, stops, [x1, y1, x2, y2] = [0, 0, W, H]) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
  stops.map((s, i) => (Array.isArray(s) ? s : [i / (stops.length - 1), s])).map(([o, c]) => `<stop offset="${round(o * 100)}%" stop-color="${c}"/>`).join('') +
  '</linearGradient>';
export const glow = (id, stops, x = 125, y = 175, r = 215) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">` +
  stops.map((s, i) => `<stop offset="${round((i * 100) / (stops.length - 1))}%" stop-color="${s}"/>`).join('') +
  '</radialGradient>';
export const gold = (id = 'gold') =>
  shade(id, ['#a87a26', '#efcf74', '#c4923a', '#fdeeb0', '#d0a044', '#a87a26', '#f1d784', '#bd8a2e', '#fae7a4', '#a5772a']);
export const pattern = (id, w, h, inner, transform) =>
  `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${transform ? ` patternTransform="${transform}"` : ''}>${inner}</pattern>`;

// ---------- Suits ----------

// Every suit shape is about 100 units tall, centred on 0,0.
// A club as one outline: three lobes of radius r, then the stem. `foot` is half the width of its base.
const club = (r, up, side, low, foot, bottom = 50) => {
  const n = round;
  const joinX = n(side / 2);
  const joinY = n((low - up) / 2);
  const stemX = n(side - r * 0.86);
  const stemY = n(low + r * 0.5);
  const arc = (x, y) => `A${r},${r} 0 1 1 ${x},${y}`;
  return `M${-joinX},${joinY}${arc(joinX, joinY)}${arc(stemX, stemY)}C${stemX},${stemY + 14} ${n(foot * 0.45)},${bottom - 5} ${foot},${bottom}` +
    `H${-foot}C${n(-foot * 0.45)},${bottom - 5} ${-stemX},${stemY + 14} ${-stemX},${stemY}${arc(-joinX, joinY)}Z`;
};
const PIPS = {
  // Full, familiar shapes.
  classic: [
    'M0,-50C7,-33 46,-12 46,15C46,35 20,40 7,24C8,37 13,46 21,50L-21,50C-13,46 -8,37 -7,24C-20,40 -46,35 -46,15C-46,-12 -7,-33 0,-50Z',
    'M0,50C-9,31 -47,8 -47,-19C-47,-46 -13,-54 0,-27C13,-54 47,-46 47,-19C47,8 9,31 0,50Z',
    club(22.5, 27, 24.5, 9, 21),
    'M0,-50C9,-31 23,-13 38,0C23,13 9,31 0,50C-9,31 -23,13 -38,0C-23,-13 -9,-31 0,-50Z',
  ],
  // Taller and slimmer, with fine points.
  slim: [
    'M0,-54C5,-34 38,-10 38,16C38,34 17,39 5,25C6,40 11,49 20,54L-20,54C-11,49 -6,40 -5,25C-17,39 -38,34 -38,16C-38,-10 -5,-34 0,-54Z',
    'M0,54C-6,32 -40,10 -40,-20C-40,-46 -10,-52 0,-26C10,-52 40,-46 40,-20C40,10 6,32 0,54Z',
    club(20.5, 32, 22, 6, 20, 54),
    'M0,-54C5,-34 17,-14 32,0C17,14 5,34 0,54C-5,34 -17,14 -32,0C-17,-14 -5,-34 0,-54Z',
  ],
  // Ruler-and-compass shapes.
  deco: [
    'M0,-50L42,8A22,22 0 0 1 5,28L16,50H-16L-5,28A22,22 0 0 1 -42,8Z',
    'M0,50L-44,-12A23.500,23.500 0 0 1 0,-32A23.500,23.500 0 0 1 44,-12Z',
    club(22, 28, 24, 8, 17),
    'M0,-50L32,0L0,50L-32,0Z',
  ],
  // Thorned, like tattoo lettering.
  thorn: [
    'M0,-54C4,-34 20,-24 34,-10C42,-2 45,8 52,12C46,14 45,20 41,27C32,38 14,36 6,22C7,34 12,42 26,54C12,50 6,48 0,56C-6,48 -12,50 -26,54C-12,42 -7,34 -6,22C-14,36 -32,38 -41,27C-45,20 -46,14 -52,12C-45,8 -42,-2 -34,-10C-20,-24 -4,-34 0,-54Z',
    'M0,56C-6,36 -24,24 -36,8C-42,0 -44,-8 -52,-12C-46,-16 -47,-24 -42,-34C-34,-50 -10,-50 0,-26C10,-50 34,-50 42,-34C47,-24 46,-16 52,-12C44,-8 42,0 36,8C24,24 6,36 0,56Z',
    'M0,-56C4,-50 10,-50 16,-44C26,-34 22,-18 10,-10C20,-16 34,-14 41,-3C44,3 48,6 54,9C48,12 45,18 41,24C32,36 14,32 6,18C7,34 12,42 26,54C12,50 6,48 0,56C-6,48 -12,50 -26,54C-12,42 -7,34 -6,18C-14,32 -32,36 -41,24C-45,18 -48,12 -54,9C-48,6 -44,3 -41,-3C-34,-14 -20,-16 -10,-10C-22,-18 -26,-34 -16,-44C-10,-50 -4,-50 0,-56Z',
    'M0,-55C7,-38 18,-24 30,-13C36,-8 41,-4 50,0C41,4 36,8 30,13C18,24 7,38 0,55C-7,38 -18,24 -30,13C-36,8 -41,4 -50,0C-41,-4 -36,-8 -30,-13C-18,-24 -7,-38 0,-55Z',
  ],
  // Broad and blunt, like nineteenth-century printing blocks.
  block: [
    'M0,-48C10,-32 47,-14 47,14C47,36 22,42 8,26C9,38 14,44 24,45V50H-24V45C-14,44 -9,38 -8,26C-22,42 -47,36 -47,14C-47,-14 -10,-32 0,-48Z',
    'M0,49C-12,30 -48,10 -48,-17C-48,-44 -16,-52 0,-30C16,-52 48,-44 48,-17C48,10 12,30 0,49Z',
    club(24, 25, 26, 11, 25),
    'M0,-49L37,0L0,49L-37,0Z',
  ],
};
// `size` is the height in card units.
export const pip = (style, suit, x, y, size, a = {}, turn = 0) => at(x, y, path(PIPS[style][suit], a), size / 100, turn);

// Where the suit marks go on number cards: columns -1 to 1, rows -1 to 1.
const T = 1 / 3;
const pairs = rows => rows.flatMap(r => [[-1, r], [1, r]]);
const SPOTS = [
  [[0, 0]],
  [[0, -1], [0, 1]],
  [[0, -1], [0, 0], [0, 1]],
  pairs([-1, 1]),
  [...pairs([-1, 1]), [0, 0]],
  pairs([-1, 0, 1]),
  [...pairs([-1, 0, 1]), [0, -0.5]],
  [...pairs([-1, 0, 1]), [0, -0.5], [0, 0.5]],
  [...pairs([-1, -T, T, 1]), [0, 0]],
  [...pairs([-1, -T, T, 1]), [0, -2 * T], [0, 2 * T]],
];
// Calls draw(x, y, turn) for each suit mark on a number card. Marks in the lower half are upside down.
export const spots = (rank, draw, { dx = 45, dy = 108, x = W / 2, y = H / 2, flip = true } = {}) =>
  SPOTS[rank].map(([c, r]) => draw(x + c * dx, y + r * dy, flip && r > 0 ? 180 : 0)).join('');

// ---------- Letters ----------

// Text from the traced letters. `h` is the height of a capital, `y` the baseline, `sx` squeezes the width.
export function text(font, words, { x = 0, y = 0, h = 40, anchor = 'middle', sx = 1, track = 0, slant = 0, ...a }) {
  const set = LETTERS[font];
  const glyphs = [...words].map(c => (c === ' ' ? null : set[c]));
  let pen = 0;
  let start = 0;
  let end = 0;
  const parts = [];
  glyphs.forEach((g, i) => {
    if (!g) return void (pen += 36);
    if (i === 0) start = g[0];
    parts.push([pen, g[3]]);
    end = pen + g[0] + g[1];
    pen += g[2] + track;
  });
  const shift = anchor === 'middle' ? -(start + end) / 2 : anchor === 'end' ? -end : -start;
  const s = h / 100;
  return `<g transform="translate(${round(x)} ${round(y)})${slant ? ` skewX(${-slant})` : ''} scale(${(s * sx).toFixed(3)} ${s.toFixed(3)})"${attributes(a)}>` +
    parts.map(([p, d]) => `<path transform="translate(${round(p + shift)} 0)" d="${d}"/>`).join('') + '</g>';
}

// Text along a circle around cx, cy. `middle` is the angle of the centre of the words: -90 is the top.
export function arcText(font, words, { cx, cy, r, h, middle = -90, track = 0, inside = false, ...a }) {
  const set = LETTERS[font];
  const s = h / 100;
  const widths = [...words].map(c => (c === ' ' ? 36 : set[c][2]) * s + track);
  const total = widths.reduce((sum, w) => sum + w, 0);
  const way = inside ? -1 : 1;
  let along = -total / 2;
  return group([...words].map((c, i) => {
    const angle = middle + way * ((along + widths[i] / 2) / r) * (180 / Math.PI);
    along += widths[i];
    if (c === ' ') return '';
    const [, , advance, d] = set[c];
    return `<path transform="translate(${round(cx)} ${round(cy)}) rotate(${round(angle + 90 * way)}) translate(${round((-advance * s) / 2)} ${round(way * -r)}) scale(${s.toFixed(3)})" d="${d}"/>`;
  }).join(''), a);
}

// The rank and suit in the top left corner. Everything stays above y = 92, the part still visible when cards overlap.
// Letters with a tail below the line, such as J and Q in some faces, shrink a little to stay clear of the suit.
const tail = (font, letter) => Math.max(0, ...LETTERS[font][letter][3].match(/-?[\d.]+/g).filter((_, i) => i % 2).map(Number)) / 100;
export const corner = (font, rank, suit, { style = 'classic', fill, h = 38, x = 29, sx = 0.92, size = 29, top = 15, gap = 8, ...a }) => {
  const tall = rank === 9 ? h : Math.min(h, (h + 3) / (1 + tail(font, RANKS[rank])));
  return text(font, RANKS[rank], { x, y: top + tall, h: tall, sx: rank === 9 ? sx * 0.74 : sx, track: rank === 9 ? -5 : 0, fill, ...a }) +
    pip(style, suit, x, top + h + gap + size / 2, size, { fill });
};

// Letters made of one line of even thickness, for striped, tubular and stencilled lettering. 60 wide, 100 tall.
const LINES = {
  0: 'M30,-100C8,-100 4,-80 4,-50C4,-20 8,0 30,0C52,0 56,-20 56,-50C56,-80 52,-100 30,-100Z',
  1: 'M14,-80L34,-100V0',
  2: 'M6,-74C6,-92 16,-100 30,-100C46,-100 55,-90 55,-74C55,-50 6,-30 5,0H56',
  3: 'M7,-100H52L27,-60C46,-62 56,-48 56,-31C56,-12 44,0 28,0C14,0 5,-8 4,-22',
  4: 'M44,0V-100L4,-28H58',
  5: 'M52,-100H12L8,-56C14,-62 22,-65 30,-65C46,-65 56,-52 56,-33C56,-12 44,0 28,0C14,0 6,-8 4,-20',
  6: 'M50,-88C46,-96 39,-100 31,-100C12,-100 4,-78 4,-44C4,-14 12,0 30,0C46,0 56,-12 56,-31C56,-50 46,-61 31,-61C16,-61 5,-50 4,-34',
  7: 'M4,-100H56L24,0',
  8: 'M30,-100C16,-100 8,-91 8,-78C8,-64 17,-56 30,-55C43,-56 52,-64 52,-78C52,-91 44,-100 30,-100ZM30,-55C14,-54 4,-44 4,-28C4,-10 14,0 30,0C46,0 56,-10 56,-28C56,-44 46,-54 30,-55Z',
  9: 'M10,-12C14,-4 21,0 29,0C48,0 56,-22 56,-56C56,-86 48,-100 30,-100C14,-100 4,-88 4,-69C4,-50 14,-39 29,-39C44,-39 55,-50 56,-66',
  A: 'M2,0L30,-100L58,0M12,-32H48',
  J: 'M48,-100V-28C48,-10 40,0 26,0C12,0 5,-9 4,-24',
  Q: 'M30,-100C8,-100 4,-80 4,-50C4,-20 8,0 30,0C52,0 56,-20 56,-50C56,-80 52,-100 30,-100ZM34,-28L60,4',
  K: 'M8,-100V0M54,-100L8,-42M23,-60L56,0',
};
// `strokes` is a list of [colour, width], drawn one on top of the next.
export function lineText(words, { x, y, h, strokes, sx = 1, track = 22, slant = 0, cap = 'butt', join = 'miter' }) {
  const s = h / 100;
  const chars = [...words];
  const widths = chars.map(c => (c === '1' ? 34 : 60));
  const total = widths.reduce((sum, w) => sum + w + track, -track);
  let pen = -total / 2;
  let d = '';
  const places = chars.map((c, i) => {
    const p = pen;
    pen += widths[i] + track;
    return `<path transform="translate(${round(p)} 0)" d="${LINES[c]}"/>`;
  }).join('');
  d = strokes.map(([colour, width]) => group(places, { stroke: colour, 'stroke-width': width })).join('');
  return `<g transform="translate(${round(x)} ${round(y)})${slant ? ` skewX(${-slant})` : ''} scale(${(s * sx).toFixed(3)} ${s.toFixed(3)})" fill="none" stroke-linecap="${cap}" stroke-linejoin="${join}" stroke-miterlimit="2.5">${d}</g>`;
}

// ---------- Ornament ----------

// Points around a centre joined into a smooth closed line. radius(angle) gives the distance.
export function ring(radius, steps = 180) {
  const p = range(steps, i => {
    const t = (i / steps) * 2 * Math.PI;
    const r = radius(t);
    return [r * Math.cos(t), r * Math.sin(t)];
  });
  const mid = (a, b) => `${round((a[0] + b[0]) / 2)},${round((a[1] + b[1]) / 2)}`;
  return `M${mid(p[steps - 1], p[0])}` + p.map((q, i) => `Q${round(q[0])},${round(q[1])} ${mid(q, p[(i + 1) % steps])}`).join('') + 'Z';
}

// Banknote-style interlaced ring: one wavy loop, turned a little and drawn again.
export const lacework = (r, depth, waves, copies, stroke, width = 0.6) => {
  const id = `lace${r}-${waves}`;
  const turn = 360 / waves / copies;
  return `<g fill="none" stroke="${stroke}" stroke-width="${width}"><path id="${id}" d="${ring(t => r + depth * Math.sin(waves * t), waves * 6)}"/>` +
    range(copies - 1, i => `<use href="#${id}" transform="rotate(${((i + 1) * turn).toFixed(2)})"/>`).join('') + '</g>';
};

export const polar = (r, degrees) => [round(r * Math.cos((degrees * Math.PI) / 180)), round(r * Math.sin((degrees * Math.PI) / 180))];

// Straight rays from a centre, as wedges.
export const rays = (n, r, share = 0.5, from = 0, to = 360) => {
  const step = (to - from) / n;
  return range(n, i => {
    const a = from + i * step;
    return `M0,0L${polar(r, a)}L${polar(r, a + step * share)}Z`;
  }).join('');
};

// Four-stroke shading lines, for engraved and woodcut looks.
export const hatch = (id, colour, gap = 4, width = 0.9, turn = 45) =>
  pattern(id, gap, gap, rect(0, 0, gap, width, { fill: colour }), `rotate(${turn})`);
