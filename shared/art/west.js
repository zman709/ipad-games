// The Wild West: three sets modelled on how American cards looked in about 1865, 1876 and 1885.

import {
  RANKS, W, H, isRed, card, twice, mirror, spin, range, glow, hatch, pattern, pip, spots, corner, text,
  arcText, lineText, lacework, fourCorners, path, line, circle, ellipse, rect, group, at, polar,
} from './kit.js';
import { bust, standing } from './figures.js';

const starPath = r => `M${range(10, i => polar(i % 2 ? r * 0.4 : r, i * 36 - 90)).join('L')}Z`;

// Yellowed stock: darker edges, a few stains and specks. The same marks every time, so a deck looks consistent.
const aged = (centre, edge) => ({
  defs: glow('stock', [centre, centre, edge], 118, 165, 240) + '<radialGradient id="stain"><stop offset="0%" stop-color="#8a5a24" stop-opacity=".12"/><stop offset="100%" stop-color="#8a5a24" stop-opacity="0"/></radialGradient>',
  marks: seed => {
    let n = seed * 7919 + 17;
    const random = () => (n = (n * 16807) % 2147483647) / 2147483647;
    return range(3, () => ellipse(random() * W, random() * H, 24 + random() * 40, 20 + random() * 34, { fill: 'url(#stain)' })).join('') +
      path(range(26, () => `M${Math.round(random() * W)},${Math.round(random() * H)}h${(0.6 + random()).toFixed(1)}`).join(''), { stroke: '#6b4a24', 'stroke-width': 1.1, opacity: 0.4 }) +
      (seed % 3 === 0 ? line(`M${W},${40 + (seed * 37) % 200}l-14,9l-9,-3`, '#8a6a3c', 0.8, { opacity: 0.5 }) : '');
  },
});

// ---------- 1. Faro Bank, about 1865: square corners, standing courts, no printed numbers ----------

const faro = (() => {
  const BLACK = '#262122';
  const RED = '#b2361f';
  const BLUE = '#33567a';
  const OCHRE = '#d39c38';
  const paper = aged('#f3e6c8', '#dcc498');
  const ink = suit => (isRed(suit) ? RED : BLACK);
  const colours = suit => ({
    line: BLACK, skin: '#f0d6b0', metal: OCHRE, pale: '#f8eed6', red: RED, leaf: '#5c7146',
    hair: ['#3a2a22', '#c98f3c', '#6a4426', '#9a5a2c'][suit], a: [BLUE, RED, RED, BLUE][suit], b: [RED, BLUE, OCHRE, RED][suit],
  });
  // Numbers pencilled in by an owner, as on some surviving decks of the time.
  const pencil = (rank, suit) => lineText(RANKS[rank], { x: 27, y: 50, h: 35, sx: rank === 9 ? 0.66 : 0.8, slant: 8, track: 20, cap: 'round', join: 'round', strokes: [['#4a4542', 12], ['#6f6864', 5]] }) +
    pip('block', suit, 25, 73, 25, { fill: isRed(suit) ? '#a5452f' : '#4a4542' });

  const ace = suit => (suit === 0
    ? pip('block', 0, 125, 172, 176, { fill: BLACK }) + at(125, 184, path(starPath(30), { fill: '#f3e6c8' }) + path(starPath(17), { fill: BLACK }) + spin(12, () => circle(0, -40, 1.8, { fill: '#f3e6c8' }))) + arcText('century', 'EXTRA FINE', { cx: 125, cy: 178, r: 108, h: 13, track: 4, fill: BLACK }) + arcText('century', 'LINEN STOCK', { cx: 125, cy: 178, r: 120, h: 13, middle: 90, inside: true, track: 4, fill: BLACK })
    : pip('block', suit, 125, 175, 84, { fill: ink(suit) }));

  return {
    id: 'faro-bank',
    name: 'Faro Bank, about 1865',
    radius: 3,
    note: 'Square corners, standing one-way courts and printer’s-block suits. The corner numbers are “pencilled in”, since cards then had none.',
    face: (rank, suit) => card({ fill: 'url(#stock)', defs: paper.defs, edge: '#74592f', radius: 3 },
      paper.marks(rank * 4 + suit + 1) +
      (rank === 0 ? ace(suit) : rank < 10
        ? spots(rank, (x, y, turn) => pip('block', suit, x, y, 47, { fill: ink(suit) }, turn), { dx: 47, dy: 118 })
        : ellipse(125, 322, 88, 9, { fill: '#c9ae7a' }) + line('M46,320H204M58,326H190M76,331H170', '#8a6f42', 1) + at(125, 82, standing(RANKS[rank], colours(suit)), 1.02) + pip('block', suit, 203, 48, 46, { fill: ink(suit) })) +
      pencil(rank, suit)),
    back: () => card({ fill: '#f0e2c2', defs: paper.defs + pattern('stars', 25, 25, path(starPath(5.6), { fill: '#2b4a6f', transform: 'translate(6.25 6.25)' }) + path(starPath(5.6), { fill: '#2b4a6f', transform: 'translate(18.75 18.75)' }) + circle(18.75, 6.25, 1.7, { fill: '#2b4a6f' }) + circle(6.25, 18.75, 1.7, { fill: '#2b4a6f' })), edge: '#74592f', radius: 3 },
      rect(0, 0, W, H, { fill: 'url(#stock)' }) + rect(0, 0, W, H, { fill: 'url(#stars)' }) + paper.marks(6)),
  };
})();

// ---------- 2. Triplicate, about 1876: a miniature card printed in each corner ----------

const triplicate = (() => {
  const BLACK = '#201c1f';
  const RED = '#b3271e';
  const BLUE = '#2b4c7e';
  const YELLOW = '#e2b23f';
  const paper = aged('#f8efd9', '#e6d3aa');
  const ink = suit => (isRed(suit) ? RED : BLACK);
  const colours = suit => ({
    line: BLACK, skin: '#f7dfbf', metal: YELLOW, pale: '#fdf6e6', red: RED, leaf: '#4b6b4a',
    hair: ['#4a3324', '#d9a441', '#2b2424', '#a9602c'][suit], a: [BLACK, RED, BLUE, RED][suit], b: [RED, BLUE, RED, YELLOW][suit],
  });
  const mini = (rank, suit) => rect(12.5, 13.5, 37, 76, { rx: 3.5, fill: '#fffaf0', stroke: BLACK, 'stroke-width': 1.6 }) + rect(10.500, 11.500, 41, 80, { rx: 5, fill: 'none', stroke: BLACK, 'stroke-width': 0.6 }) +
    corner('century', rank, suit, { style: 'block', fill: ink(suit), x: 31, h: 33, top: 19, gap: 6, size: 27, sx: 0.78 });

  const court = (rank, suit) => rect(57, 20, 136, 310, { fill: '#fdf6e6' }) + `<clipPath id="half">${rect(57, 20, 136, 155)}</clipPath>` +
    twice('court', group(at(125, 89, bust(RANKS[rank], colours(suit), { trim: suit + 1, w: 1.8 })) + pip('block', suit, 76, 43, 33, { fill: ink(suit) }), { 'clip-path': 'url(#half)' })) +
    path('M57,170L193,166V180L57,184Z', { fill: YELLOW, stroke: BLACK, 'stroke-width': 1.6 }) + range(9, i => path(`M${64 + i * 15.200},${182 - i * 0.44}l5,-13l5,12.500Z`, { fill: i % 2 ? RED : BLUE, stroke: BLACK, 'stroke-width': 0.8 })).join('') +
    rect(57, 20, 136, 310, { fill: 'none', stroke: BLUE, 'stroke-width': 2.4 }) + rect(53.500, 16.500, 143, 317, { fill: 'none', stroke: BLUE, 'stroke-width': 0.8 });

  const scroll = line('M0,96C22,96 30,78 20,68C10,60 0,72 8,78M0,96C36,104 66,84 60,56C56,42 38,44 40,58C42,66 52,64 50,58M60,56C74,50 78,30 66,22C58,18 52,28 60,32', BLACK, 2);
  return {
    id: 'triplicate',
    name: 'Triplicate, about 1876',
    radius: 9,
    note: 'After the patent decks with a tiny card in each corner. Woodblock colours, double-ended courts and a star-plaid back.',
    face: (rank, suit) => card({ fill: 'url(#stock)', defs: paper.defs, edge: '#a58a5c', radius: 9 },
      paper.marks(rank * 4 + suit + 2) +
      (rank === 0
        ? suit === 0
          ? at(125, 166, mirror(scroll) + pip('block', 0, 0, -8, 150, { fill: BLACK }) + pip('block', 0, 0, -8, 128, { stroke: '#f8efd9', 'stroke-width': 1.4 }) + mirror(path('M0,30C-4,8 -28,6 -30,-10C-30,-24 -12,-24 -12,-12M0,30C-6,-10 -16,-20 0,-46', { stroke: '#f8efd9', 'stroke-width': 2, 'stroke-linecap': 'round' })) + circle(0, -8, 4, { fill: '#f8efd9' })) + text('century', 'TRIPLICATE', { x: 125, y: 284, h: 10, track: 14, fill: BLACK })
          : pip('block', suit, 125, 175, 78, { fill: ink(suit) }) + at(125, 175, circle(0, 0, 62, { fill: 'none', stroke: ink(suit), 'stroke-width': 1.4 }) + spin(16, () => path('M0,-62C5,-68 5,-74 0,-80C-5,-74 -5,-68 0,-62Z', { fill: ink(suit) })))
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('block', suit, x, y, 44, { fill: ink(suit) }, turn), { dx: 41, dy: 116, x: 125 })
          : court(rank, suit)) +
      twice('index', mini(rank, suit))),
    back: () => card({ fill: '#f8efd9', defs: paper.defs + pattern('plaid', 54, 54,
      range(2, i => { const b = (x, w, c, o) => (i ? rect(0, x, 54, w, { fill: c, opacity: o }) : rect(x, 0, w, 54, { fill: c, opacity: o })); return b(4, 18, RED, 0.62) + b(8.500, 2, '#f8efd9', 0.8) + b(15.500, 2, '#f8efd9', 0.8) + b(31, 14, BLUE, 0.62) + b(37, 2, '#f8efd9', 0.8) + b(26, 1.6, BLUE, 0.8) + b(48.500, 1.600, BLUE, 0.8); }).join('') +
      path(starPath(6.4), { fill: '#f8efd9', transform: 'translate(13 13)' }) + path(starPath(5), { fill: '#f8efd9', transform: 'translate(38 38)' }), 'translate(125 175) rotate(45) translate(-13 -13)'), edge: '#a58a5c', radius: 9 },
      rect(0, 0, W, H, { fill: 'url(#stock)' }) + rect(13, 13, 224, 324, { rx: 4, fill: 'url(#plaid)' }) + rect(13, 13, 224, 324, { rx: 4, fill: 'none', stroke: BLUE, 'stroke-width': 2.4 }) + rect(8.500, 8.500, 233, 333, { rx: 6, fill: 'none', stroke: RED, 'stroke-width': 1 }) + paper.marks(9)),
  };
})();

// ---------- 3. Steamboat, about 1885: "squeezer" corner numbers and an engraved river steamer ----------

const steamboat = (() => {
  const BLACK = '#1d1a1c';
  const RED = '#a5211f';
  const BRICK = '#8e2b1d';
  const paper = aged('#faf3e0', '#ead9b4');
  const ink = suit => (isRed(suit) ? RED : BLACK);

  // Side view, about 190 wide, floating on y = 0.
  const steamer = (c, bg) => {
    const o = { fill: bg, stroke: c, 'stroke-width': 1.3, 'stroke-linejoin': 'round' };
    const smoke = (x, y) => path(`M${x},${y}C${x + 4},${y - 12} ${x + 18},${y - 10} ${x + 20},${y - 18}C${x + 34},${y - 28} ${x + 50},${y - 16} ${x + 62},${y - 24}C${x + 78},${y - 26} ${x + 82},${y - 14} ${x + 70},${y - 12}C${x + 56},${y - 4} ${x + 44},${y - 10} ${x + 34},${y - 6}C${x + 22},${y} ${x + 12},${y - 6} ${x},${y}Z`, o) + line(`M${x + 10},${y - 9}C${x + 22},${y - 20} ${x + 34},${y - 18} ${x + 48},${y - 15}M${x + 30},${y - 12}C${x + 44},${y - 14} ${x + 56},${y - 20} ${x + 68},${y - 18}`, c, 0.8);
    const deck = (x1, x2, y, h) => rect(x1, y - h, x2 - x1, h, o) + line(range(Math.floor((x2 - x1) / 7), i => `M${x1 + 4 + i * 7},${y}v${-h + 2}`).join(''), c, 0.9) + path(`M${x1 - 4},${y - h}H${x2 + 4}V${y - h - 3}H${x1 - 4}Z`, { fill: c });
    const stack = x => rect(x - 3.5, -92, 7, 44, { fill: c }) + path(`M${x - 7},-92L${x - 5},-99L${x - 2.500},-94L${x},-100L${x + 2.500},-94L${x + 5},-99L${x + 7},-92Z`, { fill: c }) + line(`M${x - 5},-86H${x + 5}`, bg, 1.2);
    return smoke(-46, -100) + smoke(-22, -101) + stack(-46) + stack(-22) + deck(-74, 62, -14, 17) + deck(-64, 52, -34, 15) + rect(-36, -64, 24, 12, { ...o }) + path('M-39,-64H-9L-13,-68H-35Z', { fill: c }) + line('M-31,-61V-54M-24,-61V-54M-17,-61V-54', c, 1.2) +
      path('M-92,-14H88C86,-4 80,2 74,4H-72C-84,2 -92,-6 -92,-14Z', { fill: c }) + line('M-86,-9H82', bg, 1) + line('M-92,-14L-104,-22M84,-14V-40', c, 1.6) + path('M84,-40L100,-37L84,-32Z', { fill: c }) +
      circle(34, -12, 23, o) + line(range(16, i => `M${34 + polar(6, i * 22.5)[0]},${-12 + polar(6, i * 22.5)[1]}L${34 + polar(21, i * 22.5)[0]},${-12 + polar(21, i * 22.5)[1]}`).join(''), c, 1.3) + circle(34, -12, 6, { fill: c }) + circle(34, -12, 14, { fill: 'none', stroke: c, 'stroke-width': 1 });
  };
  const river = (c, half, rows) => line(range(rows, r => { const w = half - r * r * 0.9; return range(Math.floor(w / 9), i => `M${-w + i * 18 + (r % 2) * 7},${7 + r * 6}q4.500,-4 9,0`).join(''); }).join(''), c, 1.2);

  const colours = suit => ({
    line: BLACK, skin: '#fbe9cf', metal: '#d9a93c', pale: '#fffaf0', red: RED, leaf: '#46614c',
    hair: ['#c9b48c', '#8a4a24', '#3a2b24', '#d3a24a'][suit], a: isRed(suit) ? RED : '#2a2b33', b: isRed(suit) ? '#2a2b33' : RED,
  });
  const court = (rank, suit) => `<clipPath id="half">${rect(54, 18, 142, 157)}</clipPath>` + rect(54, 18, 142, 314, { fill: '#fffaf0' }) +
    twice('court', group(rect(54, 18, 142, 157, { fill: 'url(#engrave)' }) + at(125, 88, bust(RANKS[rank], colours(suit), { trim: suit + 2, w: 1.2, weave: 'url(#cross)' })) + circle(76, 40, 18, { fill: '#fffaf0' }) + pip('block', suit, 76, 40, 31, { fill: ink(suit) }), { 'clip-path': 'url(#half)' })) +
    path('M54,184L196,166', { stroke: BLACK, 'stroke-width': 9 }) + path('M54,184L196,166', { stroke: '#d9a93c', 'stroke-width': 6 }) + path('M54,184L196,166', { stroke: BLACK, 'stroke-width': 1.6, 'stroke-dasharray': '2 5' }) +
    rect(54, 18, 142, 314, { fill: 'none', stroke: BLACK, 'stroke-width': 1.6 });

  const filigree = c => line('M22,96C22,60 30,34 60,26C84,20 96,34 86,46C78,54 66,46 72,38M22,96C34,84 50,82 54,94C56,104 44,108 42,100M60,26C44,40 40,58 50,66C58,72 66,64 60,58M96,22C110,30 116,26 125,20M22,126C32,136 28,148 20,160', c, 1.8);
  return {
    id: 'steamboat',
    name: 'Steamboat, about 1885',
    radius: 15,
    note: 'The first corner numbers, rounded corners, fine engraved courts, and a one-colour river steamer on the back.',
    face: (rank, suit) => card({ fill: 'url(#stock)', defs: paper.defs + hatch('engrave', '#b9a987', 4, 0.7, 0) + hatch('cross', '#ffffff55', 3.4, 0.9, 45), edge: '#a58a5c', radius: 15 },
      paper.marks(rank * 4 + suit + 3) +
      (rank === 0
        ? suit === 0
          ? pip('block', 0, 125, 176, 224, { fill: BLACK }) + at(125, 206, group(steamer('#faf3e0', BLACK) + river('#faf3e0', 60, 3), { transform: 'scale(.74)' })) + at(125, 112, path(starPath(10), { fill: '#faf3e0' })) + pip('block', 0, 125, 176, 210, { stroke: '#faf3e0', 'stroke-width': 0.7 })
          : at(125, 175, lacework(74, 10, 24, 5, ink(suit), 0.6)) + circle(125, 175, 58, { fill: '#fffaf0', stroke: ink(suit), 'stroke-width': 1.4 }) + pip('block', suit, 125, 175, 78, { fill: ink(suit) })
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('block', suit, x, y, 44, { fill: ink(suit) }, turn), { dx: 42, dy: 114 })
          : court(rank, suit)) +
      twice('index', corner('century', rank, suit, { style: 'block', fill: ink(suit), sx: 0.76, h: 36, size: 27, x: 28 }))),
    back: () => card({ fill: 'url(#stock)', defs: paper.defs + hatch('rows', BRICK, 3.4, 1, 0) + pattern('ripple', 14, 8, line('M0,4q3.500,-4 7,0t7,0', BRICK, 1.1) + line('M-7,8q3.500,-4 7,0t7,0t7,0', BRICK, 0.6)), edge: '#a58a5c', radius: 15 },
      rect(14, 14, 222, 322, { rx: 7, fill: BRICK }) + rect(18, 18, 214, 314, { rx: 5, fill: '#f8efda' }) + rect(18, 18, 214, 314, { rx: 5, fill: 'url(#ripple)' }) +
      fourCorners('corner', path('M18,18H112C112,60 74,112 18,118Z', { fill: BRICK }) + filigree('#f8efda') + at(38, 38, path(starPath(11), { fill: '#f8efda' }))) +
      at(125, 175, ellipse(0, 0, 105, 92, { fill: BRICK }) + ellipse(0, 0, 100, 87, { fill: 'none', stroke: '#f8efda', 'stroke-width': 1.4 }) + range(44, i => { const t = (i / 44) * 2 * Math.PI; return circle(94.500 * Math.cos(t), 81.500 * Math.sin(t), 2, { fill: '#f8efda' }); }).join('') +
        ellipse(0, 0, 88, 75, { fill: '#f8efda' }) + `<clipPath id="oval">${ellipse(0, 0, 87, 74)}</clipPath>` + group(rect(-90, -76, 180, 96, { fill: 'url(#rows)', opacity: 0.32 }) + path('M-90,14C-70,2 -56,8 -40,2C-20,-4 10,4 34,-2C54,-6 74,4 90,0V24H-90Z', { fill: BRICK, opacity: 0.5 }) + rect(-90, 21, 180, 60, { fill: '#f8efda' }) + at(-2, 26, steamer(BRICK, '#f8efda'), 0.82) + at(0, 24, river(BRICK, 88, 8)), { 'clip-path': 'url(#oval)' })) +
      at(125, 52, path('M-66,-13H66L74,0L66,13H-66L-74,0Z', { fill: '#f8efda', stroke: BRICK, 'stroke-width': 2 }) + text('century', 'STEAMBOAT', { x: 0, y: 5.500, h: 11, track: 12, fill: BRICK })) + at(125, 298, path('M-66,-13H66L74,0L66,13H-66L-74,0Z', { fill: '#f8efda', stroke: BRICK, 'stroke-width': 2 }) + text('century', 'STEAMBOAT', { x: 0, y: 5.500, h: 11, track: 12, fill: BRICK }), 1, 180) + paper.marks(12)),
  };
})();

export default { id: 'west', name: 'Wild West', sets: [faro, triplicate, steamboat] };
