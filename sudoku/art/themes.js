// The 12 sudoku looks. A board is 1000 x 1000 units: a border of 50, then nine cells of 100 each way.
//
// page      the space around the board: a texture, and optional CSS layers (`over`) on top of it
// surface   the board itself; without one, the lines are drawn straight on the page
// boxes     tints or panels drawn under the 3 x 3 boxes
// lines     everything drawn on top: cell lines, box lines and the border
// digits    [the puzzle's own numbers, the player's numbers], as sets in digits.js
// ink       colours for both, plus pencil notes and mistakes
// glow      tints for the chosen cell, its row, column and box, and the same number elsewhere
// text      writing on the page, such as buttons, and `key` for the buttons themselves
// radius    how round the board's corners are; or `shape`, an outline to cut it to; or `flat`, for one printed on the page

import { path, line, circle, rect, group, range, at, shade } from '../../shared/art/kit.js';

const EDGE = 50;
const END = 950;
const THIRDS = [350, 650];
const between = [150, 250, 450, 550, 750, 850];
// A set of lines across and down, at the given places.
const cross = (places, from = EDGE, to = END) => places.map(p => `M${from},${p}H${to}M${p},${from}V${to}`).join('');
const rules = (places, colour, width, more = {}) => line(cross(places), colour, width, { 'stroke-linecap': 'butt', ...more });
const frame = (inset, colour, width, radius = 0, more = {}) =>
  rect(inset, inset, 1000 - inset * 2, 1000 - inset * 2, { rx: radius, fill: 'none', stroke: colour, 'stroke-width': width, ...more });
// A border whose corners go in by two steps.
const stepped = (p, s) => {
  const [a, b, c] = [p, p + s, p + 2 * s];
  const [A, B, C] = [a, b, c].map(v => 1000 - v);
  return `M${c},${a}H${C}V${b}H${B}V${c}H${A}V${C}H${B}V${B}H${C}V${A}H${c}V${B}H${b}V${C}H${a}V${c}H${b}V${b}H${c}Z`;
};
const eachBox = fn => range(9, i => fn(EDGE + (i % 3) * 300, EDGE + Math.floor(i / 3) * 300, i)).join('');
const crossings = THIRDS.flatMap(y => THIRDS.map(x => [x, y]));

// ---------- Traditional ----------

const broadsheet = {
  id: 'broadsheet', name: 'Broadsheet',
  note: 'The puzzle page of a morning paper: newsprint, black ink and a thick-and-thin printer’s rule. You fill it in with a blue pen.',
  page: { texture: 'newsprint', colour: [226, 222, 211], depth: 0.045 },
  lines: () => rules(between, '#2b2926', 1.3, { opacity: 0.55 }) + rules(THIRDS, '#1c1b19', 4.5) + frame(50, '#1c1b19', 3) + frame(38, '#1c1b19', 9),
  digits: ['century', 'centuryItalic'],
  ink: { given: '#1c1b19', entry: '#1f4391', note: '#28447f', wrong: '#a81a17' },
  glow: { chosen: '#1f439138', line: '#1c1b1912', same: '#1f43911f' },
  text: '#1c1b19', key: { fill: '#fbf9f155', edge: '#1c1b1980' }, flat: true,
};

const parlour = {
  id: 'parlour', name: 'Parlour',
  note: 'A wooden games board. Maple and cherry veneers alternate by box, with the grain turned each time, in a walnut frame.',
  page: { texture: 'wood', colour: [62, 42, 31], depth: 0.4, over: 'radial-gradient(ellipse 90% 90% at 50% 40%, #fff1d812, #0000 60%, #00000059)' },
  surface: { texture: 'wood', colour: [112, 70, 44], depth: 0.36 },
  boxes: ({ sheet }) => eachBox((x, y, i) => sheet(i % 2 ? 'cherry' : 'maple', x, y, 300, 300)),
  sheets: { maple: { texture: 'wood', colour: [231, 203, 160], depth: 0.13 }, cherry: { texture: 'wood', colour: [214, 173, 127], depth: 0.15, turned: true } },
  lines: () => rules(between, '#5a3820', 1.5, { opacity: 0.6 }) + rules(THIRDS, '#4a2c19', 4) + frame(48, '#3a2214', 5) + frame(26, '#e2c391', 3.5) + frame(26, '#3a2214', 1, 0, { opacity: 0.5 }) + frame(1.5, '#2a1810', 3, 8),
  digits: ['bookman', 'bookmanItalic'],
  ink: { given: '#2e1a10', entry: '#0d4a36', note: '#23493a', wrong: '#98101c' },
  glow: { chosen: '#fff6dcb0', line: '#fff6dc3d', same: '#fff6dc80' },
  text: '#f3e3c8', key: { fill: '#8a5a3a99', edge: '#e2c39166' }, radius: 8,
};

const readingRoom = {
  id: 'reading-room', name: 'Reading Room',
  note: 'The top of an old library desk: bottle-green leather with gilt-tooled lines, set into mahogany.',
  page: { texture: 'wood', colour: [78, 36, 26], depth: 0.42, over: 'radial-gradient(ellipse 90% 90% at 50% 40%, #ffe9c816, #0000 60%, #00000066)' },
  surface: { texture: 'leather', colour: [28, 66, 52], depth: 0.17 },
  boxes: () => rect(0, 0, 1000, 1000, { fill: 'url(#ID-lamp)' }),
  defs: () => '<radialGradient id="ID-lamp" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#d9ffe6" stop-opacity=".09"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>',
  // The cell lines are pressed into the leather: a dark groove with light catching its lower edge.
  lines: () => rules(between.map(p => p + 1.4), '#8fc4a8', 1.2, { opacity: 0.28 }) + rules(between, '#0a2219', 2.2, { opacity: 0.85 }) +
    rules(THIRDS, '#c6a35c', 3) + frame(50, '#c6a35c', 3) + frame(17, '#c6a35c', 2) +
    // A small repeated stamp between the two gilt lines.
    group(range(4, side => `<g transform="rotate(${side * 90} 500 500)">${range(30, i => path(`M${50 + i * 30 + 3},40Q${50 + i * 30 + 15},18 ${50 + i * 30 + 27},40`)).join('')}${circle(33.5, 33.5, 5)}</g>`).join(''), { fill: 'none', stroke: '#c6a35c', 'stroke-width': 1.5, opacity: 0.75 }),
  digits: ['palatino', 'palatinoItalic'],
  ink: { given: '#f4ecd8', entry: '#ecc777', note: '#ecd6a4', wrong: '#ffb3a3' },
  glow: { chosen: '#ecc77738', line: '#ffffff0f', same: '#ecc77722' },
  text: '#f4e6cf', key: { fill: '#1c4234d9', edge: '#c6a35c99' }, radius: 10,
};

// ---------- East Asian ----------

const copybook = {
  id: 'copybook', name: 'Copybook',
  note: 'Chinese calligraphy practice paper: a vermilion grid on rice paper, mounted on tea-coloured silk. The chosen cell shows the learner’s guide lines.',
  page: { texture: 'ribbed', colour: [186, 172, 146], depth: 0.1, over: 'radial-gradient(ellipse 100% 100% at 50% 45%, #0000 55%, #4a3a2033)' },
  surface: { texture: 'handmade', colour: [248, 243, 230], depth: 0.05 },
  lines: () => rules(between, '#c5442c', 1.7, { opacity: 0.7 }) + rules(THIRDS, '#c03a24', 4) + frame(50, '#c03a24', 2.5) + frame(37, '#c03a24', 8),
  chosen: (x, y) => line(`M${x},${y}l100,100m0,-100l-100,100m50,-100v100m-50,-50h100`, '#c5442c', 1.3, { 'stroke-dasharray': '5 5', 'stroke-linecap': 'butt', opacity: 0.6 }),
  digits: ['brush', 'brush'],
  ink: { given: '#1f1b18', entry: '#2a6186', note: '#2f5f80', wrong: '#c4301b' },
  glow: { chosen: '#f0c08e8c', line: '#b98a5a1c', same: '#2a618624' },
  text: '#2c241a', key: { fill: '#f8f3e6d9', edge: '#c03a2480' }, radius: 0,
};

const celadon = {
  id: 'celadon', name: 'Celadon',
  note: 'Korean celadon: grey-green glaze with fine crackle and lines inlaid in white clay. Numbers are in black slip and iron brown, on mulberry paper.',
  page: { texture: 'handmade', colour: [226, 219, 203], depth: 0.075 },
  surface: { texture: 'glaze', colour: [163, 188, 170], depth: 0.13 },
  // Glaze gathers, and darkens, in the grooves and towards the rim.
  boxes: () => rect(0, 0, 1000, 1000, { fill: 'url(#ID-rim)' }) + eachBox((x, y) => rect(x, y, 300, 300, { fill: 'url(#ID-pool)' })),
  defs: () => '<radialGradient id="ID-pool" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#4f7a68" stop-opacity=".2"/></radialGradient>' +
    '<radialGradient id="ID-rim" cx=".5" cy=".5" r=".72"><stop offset=".8" stop-color="#3f6b5a" stop-opacity="0"/><stop offset="1" stop-color="#3f6b5a" stop-opacity=".45"/></radialGradient>',
  lines: () => rules(between, '#f6f6ea', 2, { opacity: 0.75 }) + rules(THIRDS, '#f8f7ec', 6) + frame(50, '#f8f7ec', 6, 10) + frame(27, '#2c3b35', 2.2, 30, { opacity: 0.75 }) + frame(20, '#f8f7ec', 2.2, 36, { opacity: 0.85 }),
  digits: ['song', 'song'],
  ink: { given: '#1b2622', entry: '#7c3010', note: '#5d3520', wrong: '#a30c26' },
  glow: { chosen: '#fdfcf0a6', line: '#fdfcf033', same: '#fdfcf066' },
  text: '#2b342f', key: { fill: '#a3bcaad9', edge: '#f8f7ec' }, radius: 44,
};

// Running stitch. Stitches of 13 with gaps of 7 leave a gap, never a stitch, wherever two lines cross.
const stitches = (d, colour, width, more = {}) => line(d, colour, width, { 'stroke-dasharray': '13 7', 'stroke-dashoffset': -3.5, 'stroke-linecap': 'round', ...more });
const indigo = {
  id: 'indigo', name: 'Indigo',
  note: 'Japanese sashiko: white running stitch on indigo-dyed cotton. Your numbers are in the palest shade from the same dye.',
  page: { texture: 'cotton', colour: [35, 49, 82], depth: 0.27, over: 'radial-gradient(ellipse 100% 100% at 50% 42%, #0000 45%, #060a1866)' },
  surface: { texture: 'cotton', colour: [46, 66, 108], depth: 0.25 },
  lines: () => stitches(cross(between), '#cdd8ea', 1.7, { opacity: 0.5 }) + stitches(cross(THIRDS), '#f2efe4', 4.6) +
    [50, 28].map((p, i) => stitches(range(4, side => { const e = 1000 - p; return [`M${p},${p}H${e}`, `M${e},${p}V${e}`, `M${p},${e}H${e}`, `M${p},${p}V${e}`][side]; }).join(''), '#f2efe4', i ? 2.6 : 4.6, i ? { opacity: 0.6, 'stroke-dashoffset': -1.5 } : {})).join(''),
  digits: ['thread', 'thread'],
  ink: { given: '#f6f2e6', entry: '#8fd3e4', note: '#c3dff0', wrong: '#ffb3a4' },
  glow: { chosen: '#8fd3e433', line: '#ffffff0f', same: '#8fd3e420' },
  text: '#e6ebf4', key: { fill: '#3a5288d9', edge: '#cdd8ea66' }, radius: 6,
};

// ---------- Art deco ----------

const jadeGlass = {
  id: 'jade-glass', name: 'Jade Glass',
  note: 'The coloured glass panels of 1930s shopfronts: nine sheets of jade in nickel strips, on black glass.',
  page: { texture: 'polished', colour: [24, 30, 29], depth: 0.1, over: 'linear-gradient(118deg, #ffffff0f 0 16%, #ffffff05 16.2% 24%, #ffffff0b 24.2% 42%, #fff0 42.2%), repeating-linear-gradient(90deg, #0009 0 2px, #ffffff0f 2px 3px, #0000 3px 180px), repeating-linear-gradient(0deg, #0009 0 2px, #ffffff0f 2px 3px, #0000 3px 180px)' },
  surface: { texture: 'polished', colour: [20, 25, 24], depth: 0.1 },
  boxes: () => eachBox((x, y) => rect(x, y, 300, 300, { fill: 'url(#ID-jade)' }) + path(`M${x},${y}H${x + 190}L${x + 60},${y + 300}H${x}Z`, { fill: '#ffffff', opacity: 0.045 })),
  defs: () => '<linearGradient id="ID-jade" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#2f755e"/><stop offset=".5" stop-color="#276853"/><stop offset="1" stop-color="#205a48"/></linearGradient>' +
    shade('ID-nickel', ['#f4f6f3', '#a9b3b0', '#e6ebe8', '#8d9896', '#dfe5e2', '#f7f9f7', '#9ca7a4', '#e3e9e6'], [0, 0, 1000, 1000]),
  lines: () => rules(between, '#d6efe3', 1.6, { opacity: 0.42 }) + rules(THIRDS, '#0d1614', 11) + rules(THIRDS, 'url(#ID-nickel)', 6) +
    frame(48, '#0d1614', 9) + frame(48, 'url(#ID-nickel)', 5) +
    line(stepped(12, 16), 'url(#ID-nickel)', 3.5, { 'stroke-linejoin': 'miter' }),
  digits: ['shopfront', 'shopfront'],
  ink: { given: '#fbf8ec', entry: '#ffc9a6', note: '#ffe6d6', wrong: '#ffb3ca' },
  glow: { chosen: '#04140eb0', line: '#04140e33', same: '#04140e70' },
  text: '#eef2ee', key: { fill: '#2b705ae6', edge: '#cfd8d4' }, shape: stepped(10, 16),
};

const promenade = {
  id: 'promenade', name: 'Promenade',
  note: 'Seaside streamline: painted plaster, rounded corners and the three speed lines found on 1930s hotels and ocean liners.',
  page: { texture: 'plaster', colour: [244, 214, 194], depth: 0.028, over: 'linear-gradient(#fff3, #fff0 45%)', bands: '#fffaf0' },
  surface: { texture: 'plaster', colour: [255, 250, 240], depth: 0.022 },
  boxes: () => eachBox((x, y, i) => (i % 2 ? '' : rect(x, y, 300, 300, { fill: '#2a9d9a', opacity: 0.09 }))),
  lines: () => rules(between, '#6d4a40', 1.5, { opacity: 0.38 }) + rules(THIRDS, '#4a3530', 4.5) +
    frame(48, '#2a9d9a', 5, 14) + frame(35, '#2a9d9a', 5, 27) + frame(22, '#2a9d9a', 5, 40),
  digits: ['liner', 'liner'],
  ink: { given: '#4a332d', entry: '#08696b', note: '#0f6667', wrong: '#cc2b1d' },
  glow: { chosen: '#ffc59a99', line: '#ffc59a30', same: '#2a9d9a38' },
  text: '#4a332d', key: { fill: '#fffaf0', edge: '#2a9d9a' }, radius: 60,
};

const matinee = {
  id: 'matinee', name: 'Matinée',
  note: 'The lobby of a picture palace: fluted oxblood walls, a stepped brass frame, and pale “eau de nil” green for your numbers.',
  page: { texture: 'plaster', colour: [92, 28, 36], depth: 0.05, over: 'radial-gradient(ellipse 80% 75% at 50% 40%, #ffd9a01f, #0000 60%, #0000004d), repeating-linear-gradient(90deg, #00000052 0, #0000001a 5px, #ffffff14 15px, #ffffff0a 21px, #0000002e 33px, #00000052 36px)' },
  surface: { texture: 'polished', colour: [44, 18, 27], depth: 0.12 },
  boxes: () => eachBox((x, y) => rect(x + 7, y + 7, 286, 286, { fill: '#ff9d8a', opacity: 0.05 })),
  defs: () => shade('ID-brass', ['#a37a35', '#e6c987', '#b98f48', '#f0d9a0', '#b0843c', '#dcbd78', '#a37a35'], [0, 0, 1000, 1000]),
  lines: () => rules(between, '#d9b571', 1.4, { opacity: 0.36 }) + rules(THIRDS, 'url(#ID-brass)', 4) + frame(50, 'url(#ID-brass)', 4) +
    line(stepped(8, 12), 'url(#ID-brass)', 5, { 'stroke-linejoin': 'miter' }) + line(stepped(20, 12), 'url(#ID-brass)', 1.6, { 'stroke-linejoin': 'miter' }) + line(stepped(30, 12), 'url(#ID-brass)', 1.6, { 'stroke-linejoin': 'miter' }),
  digits: ['marquee', 'marquee'],
  ink: { given: '#f8ecd2', entry: '#a5dcc4', note: '#b3d6c6', wrong: '#ff9c8d' },
  glow: { chosen: '#e6c98747', line: '#ffffff0f', same: '#e6c98729' },
  text: '#f8e6cc', key: { fill: '#2c121be0', edge: '#d9b571a6' }, shape: stepped(5, 12),
};

// ---------- Luxury ----------

const salmonDial = {
  id: 'salmon-dial', name: 'Salmon Dial',
  note: 'A collector’s watch: salmon dial, engine-turned centre, minute track around the edge, blued-steel numbers for yours, brushed steel case.',
  page: { texture: 'brushed', colour: [158, 161, 165], depth: 0.06, over: 'linear-gradient(115deg, #ffffff38, #fff0 28%, #ffffff2e 50%, #00000014 72%, #ffffff24)' },
  surface: { texture: 'polished', colour: [226, 172, 145], depth: 0.04 },
  // Light fans out from the centre, as it does on a satin dial.
  boxes: () => group(range(48, i => { const a = (i * Math.PI) / 24; const w = Math.PI / 24; return path(`M500,500L${(500 + 760 * Math.cos(a)).toFixed(1)},${(500 + 760 * Math.sin(a)).toFixed(1)}L${(500 + 760 * Math.cos(a + w)).toFixed(1)},${(500 + 760 * Math.sin(a + w)).toFixed(1)}Z`, { fill: '#fff', opacity: (0.09 + 0.09 * Math.cos(a * 4 - 0.9)).toFixed(3) }); }).join('')) +
    rect(EDGE, EDGE, 900, 900, { fill: 'url(#ID-turned)' }),
  defs: () => '<pattern id="ID-turned" width="12.5" height="12.5" patternUnits="userSpaceOnUse"><path d="M0,0H12.5L0,12.5Z" fill="#fff" opacity=".065"/><path d="M12.5,0V12.5H0Z" fill="#7a3a22" opacity=".045"/></pattern>',
  lines: () => rules(between, '#5a3226', 1.4, { opacity: 0.5 }) + rules(THIRDS, '#fff1e4', 7, { opacity: 0.75 }) + rules(THIRDS, '#3d2620', 3.4) +
    frame(48, '#3d2620', 2.4) + frame(30, '#3d2620', 1.3, 0, { opacity: 0.7 }) +
    group(range(4, side => `<g transform="rotate(${side * 90} 500 500)">${path(range(46, i => `M${50 + i * 20},30V48`).join(''), { stroke: '#3d2620', 'stroke-width': 1.3, opacity: 0.7 })}</g>`).join('')) +
    frame(4, '#fff1e4', 4, 10, { opacity: 0.7 }),
  digits: ['breguet', 'breguet'],
  ink: { given: '#2a1b17', entry: '#173f9c', note: '#1f4394', wrong: '#a00a1d' },
  glow: { chosen: '#fff3e6a8', line: '#fff3e638', same: '#fff3e670' },
  text: '#22262b', key: { fill: '#e2ac91e6', edge: '#3d262099' }, radius: 12,
};

const carrara = {
  id: 'carrara', name: 'Carrara',
  note: 'White marble with soft grey veins and thin brass strips set flush into the stone. Bronze for your numbers.',
  page: { texture: 'marble', colour: [240, 239, 237], depth: 0.2, tile: 1536 },
  surface: { texture: 'marble', colour: [250, 249, 247], depth: 0.075 },
  defs: () => shade('ID-brass', ['#a88443', '#d9bd80', '#b48f4c', '#e3cb94', '#a88443', '#cfb071', '#b08a47'], [0, 0, 1000, 1000]),
  lines: () => rules(between, '#8d8a86', 1.4, { opacity: 0.55 }) + rules(THIRDS, 'url(#ID-brass)', 5.5) + frame(50, 'url(#ID-brass)', 5.5) + frame(22, 'url(#ID-brass)', 2.2),
  digits: ['chisel', 'chisel'],
  ink: { given: '#2d2c2e', entry: '#87530f', note: '#6d5120', wrong: '#b01f2c' },
  glow: { chosen: '#d9bd8073', line: '#b9a27a1f', same: '#d9bd803d' },
  text: '#2d2c2e', key: { fill: '#fdfcfae0', edge: '#b48f4c' }, radius: 4,
};

const blackTie = {
  id: 'black-tie', name: 'Black Tie',
  note: 'Evening dress: a satin board on ribbed black silk, hairline platinum, and four small pearls where the boxes meet.',
  page: { texture: 'ribbed', colour: [31, 31, 35], depth: 0.3, over: 'linear-gradient(105deg, #0000 25%, #ffffff0d 45%, #0000 65%), radial-gradient(ellipse 100% 100% at 50% 45%, #0000 50%, #0006)' },
  surface: { texture: 'polished', colour: [21, 21, 25], depth: 0.1 },
  boxes: () => rect(0, 0, 1000, 1000, { fill: 'url(#ID-satin)' }),
  defs: () => '<linearGradient id="ID-satin" x1="0" y1=".1" x2="1" y2=".9"><stop offset="0" stop-color="#fff" stop-opacity=".02"/><stop offset=".38" stop-color="#e8ecff" stop-opacity=".085"/><stop offset=".55" stop-color="#fff" stop-opacity=".02"/><stop offset=".8" stop-color="#e8ecff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="ID-pearl" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ece7e1"/><stop offset="1" stop-color="#8f8a8c"/></radialGradient>',
  lines: () => rules(between, '#d5d9e0', 1.2, { opacity: 0.27 }) + rules(THIRDS, '#d5d9e0', 2.6, { opacity: 0.9 }) + frame(50, '#d5d9e0', 2.6, 0, { opacity: 0.9 }) + frame(1.5, '#d5d9e0', 2, 6, { opacity: 0.35 }) +
    crossings.map(([x, y]) => circle(x, y, 11, { fill: '#15151a' }) + circle(x, y, 7.5, { fill: 'url(#ID-pearl)' })).join(''),
  digits: ['didot', 'didot'],
  ink: { given: '#f5f2ec', entry: '#e2c48c', note: '#cbb892', wrong: '#ff8f8a' },
  glow: { chosen: '#ffffff33', line: '#ffffff0e', same: '#ffffff1f' },
  text: '#e9e8ea', key: { fill: '#19191ee6', edge: '#d5d9e066' }, radius: 6,
};

export const STYLES = [
  { id: 'traditional', name: 'Traditional', themes: [broadsheet, parlour, readingRoom] },
  { id: 'east-asian', name: 'East Asian', themes: [copybook, celadon, indigo] },
  { id: 'art-deco', name: 'Art deco', themes: [jadeGlass, promenade, matinee] },
  { id: 'luxury', name: 'Luxury', themes: [salmonDial, carrara, blackTie] },
];
