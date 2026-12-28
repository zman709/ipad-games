// The 12 word search looks. A board is 1000 x 1000 units: a border of 64, then the letters.
//
// page      the space around the board: a texture, and optional CSS layers (`over`) on top of it
// surface   the board itself, and the word list; without one, both are printed straight on the page
// sheets    other textures that `under` can place with use('name', ...)
// under     drawn on the board, beneath everything else
// lines     the border and any other ornament
// letters   an alphabet from letters.js, and `size`, the height of a letter as a share of its cell
//           `weight` thickens a thin alphabet, and `pen` is the width of the line for one drawn in lines
// ink       letters, letters in a found word, words in the list, and the line through a found one
// mark      draws the mark for a found word. It lies along x from 0 to `length`, where the first and last letters are;
//           `r` is half a sensible width for it and `seed` differs from word to word
// pick      the tint under a word while a finger is still on it
// text      writing on the page, and `key` for its buttons
// radius    how round the board's corners are; or `shape`, an outline to cut it to; or `flat`, for one printed on the page
// list      the word list's edge: [colour, width] of its outer line, and the same for a second line inside it

import { path, line, circle, rect, group, range, shade } from '../../shared/art/kit.js';
import { randomFrom } from '../../shared/art/tables.js';

const n1 = v => Math.round(v * 10) / 10;
const frame = (inset, colour, width, radius = 0, more = {}) =>
  rect(inset, inset, 1000 - inset * 2, 1000 - inset * 2, { rx: radius, fill: 'none', stroke: colour, 'stroke-width': width, ...more });
const corners = art => range(4, i => `<g transform="rotate(${i * 90} 500 500)">${art}</g>`).join('');

// ---------- Border shapes, `p` in from the edge ----------

// Corners that go in by two steps.
const stepped = (p, s) => {
  const [a, b, c] = [p, p + s, p + 2 * s];
  const [A, B, C] = [a, b, c].map(v => 1000 - v);
  return `M${c},${a}H${C}V${b}H${B}V${c}H${A}V${C}H${B}V${B}H${C}V${A}H${c}V${B}H${b}V${C}H${a}V${c}H${b}V${b}H${c}Z`;
};
// Corners scooped out by a quarter circle.
const scooped = (p, r) => {
  const [a, b, A, B] = [p, p + r, 1000 - p, 1000 - p - r];
  const arc = (x, y) => `A${r},${r} 0 0 0 ${x},${y}`;
  return `M${b},${a}H${B}${arc(A, b)}V${B}${arc(B, A)}H${b}${arc(a, B)}V${b}${arc(b, a)}Z`;
};
// Corners cut straight across, each line the same distance from the next all the way round.
const cut = p => {
  const s = 46 - p * 0.586;
  const [a, b, A, B] = [p, p + s, 1000 - p, 1000 - p - s].map(n1);
  return `M${b},${a}H${B}L${A},${b}V${B}L${B},${A}H${b}L${a},${B}V${b}Z`;
};

// ---------- Marks for a found word ----------

const pill = (length, r) => `M0,${-r}H${n1(length)}A${r},${r} 0 0 1 ${n1(length)},${r}H0A${r},${r} 0 0 1 0,${-r}Z`;
const facet = (length, r) => { const [a, b] = [r * 0.42, r * 1.02].map(n1); return `M${-a},${-r}H${n1(length + a)}L${n1(length + b)},${-a}V${a}L${n1(length + a)},${r}H${-a}L${-b},${a}V${-a}Z`; };
// A pill with an uneven edge, as [x, y] points going round from the top left. `wobble` is how far it strays.
function uneven(length, r, wobble, seed, every = 16) {
  const random = randomFrom(seed * 97 + 5);
  const phases = range(5, () => random() * Math.PI * 2);
  const around = 2 * length + 2 * Math.PI * r;
  const count = Math.round(around / every);
  return range(count, i => {
    const d = (i / count) * around;
    // Waves that fit a whole number of times, so the ends meet.
    const off = r + wobble * range(5, k => Math.sin((d / around) * Math.PI * 2 * [2, 3, 5, 9, 14][k] + phases[k]) / [1.6, 1.8, 2.4, 3.2, 4][k]).reduce((a, b) => a + b);
    const half = Math.PI * r;
    if (d < length) return [d, -off];
    if (d < length + half) { const a = (d - length) / r - Math.PI / 2; return [length + off * Math.cos(a), off * Math.sin(a)]; }
    if (d < 2 * length + half) return [2 * length + half - d, off];
    const a = (d - 2 * length - half) / r + Math.PI / 2;
    return [off * Math.cos(a), off * Math.sin(a)];
  });
}
// A smooth line through points, closed or open.
function smooth(points, closed = true) {
  const at = i => (closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))]);
  let d = `M${at(0).map(n1)}`;
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n1).join(' ')}`;
  }
  return closed ? d + 'Z' : d;
}
// The same line drawn by hand: it starts on the long side and runs a little past where it began.
function drawnLoop(length, r, wobble, seed) {
  const points = uneven(length, r, wobble, seed);
  const start = Math.round(length / 16 * (0.2 + (seed % 5) * 0.08));
  return smooth(range(points.length + 4, i => {
    const [x, y] = points[(start + i) % points.length];
    // The end lifts away from the start, so the two lines cross instead of doubling up.
    const lift = Math.max(0, i - points.length + 5) / 8;
    return [x, y - lift * 6.5 + (i < 3 ? 3 - i : 0)];
  }), false);
}

// ---------- Traditional ----------

const puzzleBook = {
  id: 'puzzle-book', name: 'Puzzle Book',
  note: 'A page from a good paperback puzzle book. Black type on soft white paper, with words ringed in red pencil.',
  page: { texture: 'newsprint', colour: [238, 236, 229], depth: 0.03 },
  lines: () => frame(3, '#23211f', 2.6, 24) + frame(12, '#23211f', 1, 16),
  letters: 'century', size: 0.52,
  ink: { letter: '#23211f', found: '#23211f', list: '#23211f', strike: '#b63a33' },
  mark: ({ length, r, seed }) => line(drawnLoop(length, r, 1.9, seed), '#b63a33', 3.6, { opacity: 0.82 }) + line(drawnLoop(length, r + 0.6, 2.1, seed), '#d4736a', 1.2, { opacity: 0.5 }),
  pick: '#b63a331f',
  text: '#23211f', key: { fill: '#fffefa66', edge: '#23211f70' }, flat: true, radius: 20,
  list: [['#23211f', 1.5], ['#23211f', 0.75]],
};

const letterpress = {
  id: 'letterpress', name: 'Letterpress',
  note: 'Two inks on thick cotton paper. Letters are pressed into the sheet in blue-black, and found words are printed over in ochre.',
  page: { texture: 'handmade', colour: [183, 190, 186], depth: 0.06 },
  surface: { texture: 'newsprint', colour: [244, 243, 238], depth: 0.022 },
  // The edge of the printing plate leaves a shallow step in the paper.
  lines: () => frame(15, '#ffffff', 2, 4) + frame(13.5, '#8b8f8c', 1.2, 4, { opacity: 0.55 }) + frame(30, '#26344a', 4) + frame(38, '#26344a', 1.1) +
    corners(path('M30,30h22v22h-22z', { fill: '#f4f3ee' }) + path('M30,30h20v20h-20z', { stroke: '#26344a', 'stroke-width': 1.1 }) + path('M40,33.5L46.500,40L40,46.500L33.500,40Z', { fill: '#c8942f' })),
  letters: 'palatinoBold', size: 0.5, pressed: '#ffffff',
  ink: { letter: '#26344a', found: '#26344a', list: '#26344a', strike: '#c8942f' },
  mark: ({ length, r }) => path(pill(length, r), { fill: '#e0a93f', opacity: 0.62, style: 'mix-blend-mode:multiply' }),
  pick: '#26344a1c',
  text: '#1f2b3d', key: { fill: '#f4f3eecc', edge: '#26344a66' }, radius: 3,
  list: [['#26344a', 2], ['#26344a', 0.75]],
};

const slate = {
  id: 'slate', name: 'Slate',
  note: 'An old writing slate in an oak frame, scored with faint squares. White chalk letters, and yellow chalk for the words you find.',
  page: { texture: 'plaster', colour: [213, 206, 193], depth: 0.035 },
  surface: { texture: 'suede', colour: [60, 66, 70], depth: 0.09 },
  sheets: { oak: { texture: 'wood', colour: [178, 136, 88], depth: 0.2 }, oakUp: { texture: 'wood', colour: [172, 130, 83], depth: 0.2, turned: true } },
  under: ({ use }) => use('oak', 'M0,0H1000L962,38H38Z') + use('oak', 'M0,1000H1000L962,962H38Z', 300) + use('oakUp', 'M0,0V1000L38,962V38Z') + use('oakUp', 'M1000,0V1000L962,962V38Z', 300),
  lines: ({ size }) => path(range(size - 1, i => { const p = n1(64 + ((i + 1) * 872) / size); return `M46,${p}H954M${p},46V954`; }).join(''), { stroke: '#dfe6e6', 'stroke-width': 1, opacity: 0.1 }) +
    path('M0,0L38,38M1000,0L962,38M0,1000L38,962M1000,1000L962,962', { stroke: '#5a3c1e', 'stroke-width': 1.4, opacity: 0.55 }) +
    frame(39, '#16191b', 4, 0, { opacity: 0.75 }) + frame(36.5, '#e9c795', 1.4, 0, { opacity: 0.7 }) + frame(1, '#6b4a28', 2, 12, { opacity: 0.6 }),
  letters: 'bookman', size: 0.5,
  ink: { letter: '#eeece3', found: '#fbf3d3', list: '#eeece3', strike: '#f0d983' },
  mark: ({ length, r, seed }) => path(smooth(uneven(length, r - 1, 1.6, seed)), { fill: '#f0d983', opacity: 0.1 }) + line(drawnLoop(length, r, 1.5, seed), '#f0d983', 4.4, { opacity: 0.6 }) + line(drawnLoop(length, r - 0.7, 1.7, seed), '#fdf1bd', 1.6, { opacity: 0.45 }),
  pick: '#ffffff26',
  text: '#3b342b', key: { fill: '#fbf7ee99', edge: '#6b4a2880' }, radius: 12,
  list: [['#b28858', 7], ['#16191b', 1.5]],
};

// ---------- Art deco ----------

const supperClub = {
  id: 'supper-club', name: 'Supper Club',
  note: 'The menu card of a 1930s supper club: ivory board, black stepped border and fine gold rules, on black lacquer.',
  page: { texture: 'polished', colour: [27, 25, 27], depth: 0.1, over: 'linear-gradient(118deg, #ffffff0d 0 18%, #ffffff04 18.2% 27%, #ffffff09 27.2% 44%, #fff0 44.2%)' },
  surface: { texture: 'plaster', colour: [247, 241, 226], depth: 0.018 },
  lines: () => line(stepped(17, 13), '#1f1c1d', 6, { 'stroke-linejoin': 'miter' }) + line(stepped(28, 13), '#b48a3c', 1.8, { 'stroke-linejoin': 'miter' }) + line(stepped(35, 13), '#b48a3c', 1, { 'stroke-linejoin': 'miter' }),
  letters: 'gothicBold', size: 0.47,
  ink: { letter: '#231f20', found: '#231f20', list: '#231f20', strike: '#b48a3c' },
  mark: ({ length, r }) => path(pill(length, r), { fill: '#d9b35c', opacity: 0.36 }) + path(pill(length, r), { stroke: '#a87d2e', 'stroke-width': 2 }),
  pick: '#231f201f',
  text: '#f3ead6', key: { fill: '#2b282ae6', edge: '#b48a3ca6' }, shape: stepped(5, 13),
  list: [['#1f1c1d', 3], ['#b48a3c', 1]],
};

const nightExpress = {
  id: 'night-express', name: 'Night Express',
  note: 'The side of a 1920s sleeping car. Midnight-blue enamel, brass lining with scooped corners, and cream lettering.',
  page: { texture: 'polished', colour: [21, 30, 54], depth: 0.1, over: 'radial-gradient(ellipse 90% 80% at 50% 36%, #7f9cff1c, #0000 65%, #0004)' },
  surface: { texture: 'polished', colour: [33, 50, 92], depth: 0.09 },
  under: () => rect(0, 0, 1000, 1000, { fill: 'url(#ID-sheen)' }),
  defs: () => shade('ID-brass', ['#b58a42', '#ecd193', '#c69a50', '#f3deaa', '#bd9148', '#e2c380', '#b58a42'], [0, 0, 1000, 1000]) +
    '<linearGradient id="ID-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9ccff" stop-opacity=".13"/><stop offset=".32" stop-color="#b9ccff" stop-opacity=".02"/><stop offset="1" stop-color="#000818" stop-opacity=".22"/></linearGradient>',
  lines: () => line(scooped(20, 30), 'url(#ID-brass)', 5) + line(scooped(31, 27), 'url(#ID-brass)', 1.5) + corners(circle(23, 23, 5, { fill: 'url(#ID-brass)' })),
  letters: 'gothic', size: 0.48, weight: 2,
  ink: { letter: '#f1e7cf', found: '#ffe9b0', list: '#f1e7cf', strike: '#dcb970' },
  mark: ({ length, r }) => path(pill(length, r), { fill: '#e8c981', opacity: 0.13 }) + path(pill(length, r), { stroke: '#dcb970', 'stroke-width': 2.8 }),
  pick: '#ffffff2b',
  text: '#f1e7cf', key: { fill: '#21325ce6', edge: '#dcb97099' }, radius: 22,
  list: [['#dcb970', 2], ['#dcb970', 0.75]],
};

// Sixteen rays from the foot of the board, each cut from a different part of the veneer with the grain running outwards.
const RAYS = 16;
const sunray = {
  id: 'sunray', name: 'Sunray',
  note: 'A cocktail cabinet door: pale sycamore veneers laid as a rising sun. Found words are walnut, inlaid flush.',
  page: { texture: 'wood', colour: [66, 44, 35], depth: 0.34, turned: true, over: 'radial-gradient(ellipse 95% 95% at 50% 42%, #ffe8c814, #0000 60%, #0000004d)' },
  surface: { texture: 'wood', colour: [228, 203, 164], depth: 0.09 },
  sheets: { pale: { texture: 'wood', colour: [231, 208, 171], depth: 0.055 }, warm: { texture: 'wood', colour: [225, 199, 160], depth: 0.055 } },
  under: ({ use }) => range(RAYS, i => {
    const [from, to] = [i, i + 1].map(k => Math.PI + (k * Math.PI) / RAYS);
    const spot = a => `${n1(500 + 1300 * Math.cos(a))},${n1(1000 + 1300 * Math.sin(a))}`;
    return use(i % 2 ? 'warm' : 'pale', `M500,1000L${spot(from)}L${spot(to)}Z`, i * 57, ((from + to) / 2) * (180 / Math.PI));
  }).join('') + rect(0, 0, 1000, 1000, { fill: 'url(#ID-polish)' }) + line(cut(0), '#3b241a', 40, { 'stroke-linejoin': 'miter' }),
  defs: () => '<radialGradient id="ID-polish" cx=".5" cy="1" r="1.1"><stop offset="0" stop-color="#fff2d2" stop-opacity=".3"/><stop offset=".6" stop-color="#fff2d2" stop-opacity="0"/><stop offset="1" stop-color="#6b3f1c" stop-opacity=".16"/></radialGradient>',
  lines: () => line(cut(1), '#3b241a', 4) + line(cut(24), '#f3e0b9', 2.6, { 'stroke-linejoin': 'miter' }) + line(cut(33), '#3b241a', 1.8, { 'stroke-linejoin': 'miter' }),
  letters: 'sign', size: 0.48, pen: 11.5,
  ink: { letter: '#39231a', found: '#f7e6c4', list: '#39231a', strike: '#6b412a' },
  mark: ({ length, r }) => path(facet(length, r), { fill: '#5b3826' }) + path(facet(length, r), { fill: 'url(#ID-grain)' }) + path(facet(length, r), { stroke: '#f3e0b9', 'stroke-width': 1.5, opacity: 0.85 }),
  markDefs: () => `<pattern id="ID-grain" width="400" height="26" patternUnits="userSpaceOnUse">${line('M0,4C120,2 260,7 400,4M0,11C90,13 300,9 400,11M0,19C150,16 240,21 400,19', '#2e1a10', 1.6, { opacity: 0.35 })}${line('M0,7.500C160,9 280,5 400,7.500M0,23C100,21 290,25 400,23', '#a06f4a', 1.2, { opacity: 0.35 })}</pattern>`,
  pick: '#39231a30',
  text: '#f3e0c0', key: { fill: '#5b3826d9', edge: '#f3e0b973' }, shape: cut(0),
  list: [['#3b241a', 5], ['#f3e0b9', 1.5]],
};

// ---------- Far East ----------

const hill = (points, opacity) => path(`${smooth(points, false)}V1000H0Z`, { fill: `url(#ID-mist)`, opacity });
// The painter's seal: the character for "writing", cut into a red square.
const SEAL = group(rect(-19, -19, 38, 38, { rx: 3.5, fill: '#b5382a' }) + path('M-11.7 -6.4L-11.5 -5.7L-6 -5.7C-5.2 -1.1 -3.7 2.3 -1.5 5.1C-4.1 7.7 -7.5 10 -12 11.6L-11.8 11.9C-6.9 10.8 -3.1 9 -0.1 6.7C2.3 9.1 5.3 10.8 8.7 12C9.3 10.5 10.4 9.6 11.9 9.4L12 9.1C8.3 8.2 4.8 6.9 1.9 4.9C4.8 2 6.7 -1.6 7.7 -5.7L11.1 -5.7C11.5 -5.7 11.8 -5.8 11.9 -6.1C10.7 -7.2 8.6 -8.8 8.6 -8.8L6.8 -6.4L1.6 -6.4L1.6 -11C2.3 -11.1 2.5 -11.3 2.5 -11.7L-1.5 -12L-1.5 -6.4ZM-5.6 -5.7L3.9 -5.7C3.3 -2.4 2 0.6 -0.1 3.3C-2.6 1.1 -4.5 -1.8 -5.6 -5.7Z', { fill: '#fbf3ea' }), { transform: 'translate(955 955)', opacity: 0.9 });
const inkWash = {
  id: 'ink-wash', name: 'Ink Wash',
  note: 'White painting paper with far hills in the palest grey ink. Each word you find gets one stroke of a wet brush. The only colour is the painter’s small red seal.',
  page: { texture: 'ribbed', colour: [203, 200, 190], depth: 0.06 },
  surface: { texture: 'handmade', colour: [250, 248, 242], depth: 0.035 },
  under: () => hill([[0, 720], [110, 655], [205, 690], [330, 560], [420, 610], [520, 690], [650, 640], [790, 700], [1000, 650]], 0.5) +
    hill([[0, 860], [140, 830], [300, 870], [470, 800], [620, 745], [715, 690], [800, 740], [900, 720], [1000, 770]], 0.75),
  defs: () => '<linearGradient id="ID-mist" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="960"><stop offset="0" stop-color="#5f6f78" stop-opacity=".2"/><stop offset=".55" stop-color="#5f6f78" stop-opacity=".05"/><stop offset="1" stop-color="#5f6f78" stop-opacity="0"/></linearGradient>',
  lines: () => frame(26, '#4a5157', 1.2, 0, { opacity: 0.35 }) + SEAL,
  letters: 'song', size: 0.52, weight: 1.6,
  ink: { letter: '#22262a', found: '#101214', list: '#22262a', strike: '#6c7980' },
  mark: ({ length, r, seed }) => brushStroke(length, r, seed),
  markDefs: () => '<linearGradient id="ID-stroke"><stop offset="0" stop-color="#5c6c75" stop-opacity=".42"/><stop offset=".6" stop-color="#6b7a82" stop-opacity=".34"/><stop offset="1" stop-color="#6b7a82" stop-opacity=".17"/></linearGradient>',
  pick: '#5f6f782b',
  text: '#2a2d2f', key: { fill: '#faf8f2cc', edge: '#4a515766' }, radius: 2,
  list: [['#4a515759', 1], null],
};
// One pass of a wide brush: it lands full, wavers a little, and runs out of ink at the end.
function brushStroke(length, r, seed) {
  const random = randomFrom(seed * 61 + 3);
  const [from, to] = [-r * 0.9, length + r * 1.05];
  const steps = Math.max(6, Math.round((to - from) / 40));
  const edge = side => {
    const [a, b] = [random() * 6, random() * 6];
    return range(steps + 1, i => {
      const t = i / steps;
      return [from + (to - from) * t, side * r * (i ? 1 : 0.66) * (0.95 + 0.04 * Math.sin(t * 5 + a) + 0.03 * Math.sin(t * 12 + b) - 0.12 * t ** 4)];
    });
  };
  const [top, low] = [edge(-1), edge(1)];
  const [[, high], [, deep]] = [top.at(-1), low.at(-1)];
  // The brush lifts off at a slight slant.
  const lift = r * (0.1 + random() * 0.2);
  const body = `${smooth(top, false)}C${[to + lift + 5, high + 3, to + 4, deep - 5].map(n1)} ${n1(to - lift)},${n1(deep)}L${smooth(low.slice(0, -1).reverse(), false).slice(1)}C${[from - r * 0.34, r * 0.5, from - r * 0.34, -r * 0.5].map(n1)} ${top[0].map(n1)}Z`;
  const dry = range(6, i => { const y = n1((-0.7 + i * 0.27 + random() * 0.12) * r); return `M${n1(to - r * (0.5 + random() * 1.7))},${y}H${n1(to + 3)}`; }).join('');
  return path(body, { fill: 'url(#ID-stroke)' }) + line(smooth(low.slice(0, -1).map(([x, y]) => [x + 3, y - r * 0.09]), false), '#4a5860', r * 0.15, { opacity: 0.15 }) + line(dry, '#faf8f2', 1.7, { opacity: 0.55 });
}

// A small scroll of cloud between the two rings, painted thin.
const cloud = range(22, i => { const x = 60 + i * 40; return `M${x},36c4,-9 14,-9 15,-1c1,6 -8,7 -8,1M${x + 15},35c5,7 15,7 21,1`; }).join('');
const porcelain = {
  id: 'porcelain', name: 'Porcelain',
  note: 'Blue and white: cobalt under a clear glaze. Found words are painted as the potters did it, an outline first and then a wash.',
  page: { texture: 'cotton', colour: [203, 208, 209], depth: 0.09 },
  surface: { texture: 'polished', colour: [247, 249, 250], depth: 0.02 },
  under: () => rect(0, 0, 1000, 1000, { fill: 'url(#ID-glaze)' }),
  defs: () => '<radialGradient id="ID-glaze" cx=".5" cy=".46" r=".74"><stop offset=".6" stop-color="#c9d9e8" stop-opacity="0"/><stop offset="1" stop-color="#a9c0d8" stop-opacity=".5"/></radialGradient>',
  lines: () => frame(17, '#27498f', 5, 30, { opacity: 0.9 }) + frame(50, '#27498f', 2, 6, { opacity: 0.85 }) + corners(line(cloud, '#3f64a8', 2, { opacity: 0.55 })),
  letters: 'songBold', size: 0.5,
  ink: { letter: '#1f3c7d', found: '#152c62', list: '#1f3c7d', strike: '#4a6fb3' },
  mark: ({ length, r, seed }) => path(smooth(uneven(length, r - 1.5, 1, seed)), { fill: '#5b83c4', opacity: 0.3 }) + line(smooth(uneven(length, r - 5, 1.4, seed + 3)), '#5b83c4', 5, { opacity: 0.12 }) + line(smooth(uneven(length, r, 1, seed)), '#27498f', 2.6, { opacity: 0.85 }),
  pick: '#5b83c43d',
  text: '#22366a', key: { fill: '#f7f9fae0', edge: '#27498f80' }, radius: 40,
  list: [['#27498f', 2.5], ['#27498f', 0.75]],
};

// The board's edge as a slightly unsteady line.
const RIM = smooth(range(120, i => {
  const a = (i / 120) * Math.PI * 2;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const k = (497 + 0.8 * Math.sin(a * 5) + 0.7 * Math.sin(a * 13 + 1) + 0.4 * Math.sin(a * 23 + 2)) / (Math.abs(c) ** 22 + Math.abs(s) ** 22) ** (1 / 22);
  return [500 + k * c, 500 + k * s];
}));
const negoro = {
  id: 'negoro', name: 'Negoro',
  note: 'Japanese temple lacquer: red laid over black, and worn by hand until the black shows. Finding a word rubs through to it.',
  page: { texture: 'wood', colour: [209, 184, 146], depth: 0.13 },
  surface: { texture: 'polished', colour: [156, 41, 30], depth: 0.13 },
  under: () => rect(0, 0, 1000, 1000, { fill: 'url(#ID-worn)' }) +
    // The rim, where hands would hold it, is worn back to black with no hard edge.
    line(RIM, '#1d1210', 38, { opacity: 0.2 }) + line(RIM, '#1d1210', 30, { opacity: 0.92 }),
  defs: () => '<radialGradient id="ID-worn" cx=".5" cy=".46" r=".78"><stop offset="0" stop-color="#ff9a6a" stop-opacity=".1"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1d0b08" stop-opacity=".55"/></radialGradient>',
  lines: () => frame(36, '#1d1210', 1.8, 12, { opacity: 0.55 }) + frame(37.5, '#e2806a', 1, 11, { opacity: 0.35 }),
  letters: 'palatino', size: 0.52, weight: 1.6,
  ink: { letter: '#f8e6c4', found: '#f3cf8c', list: '#f8e6c4', strike: '#1d1210' },
  mark: ({ length, r, seed }) => path(smooth(uneven(length, r + 0.5, 2.4, seed, 13)), { fill: '#1d1210', opacity: 0.35 }) + path(smooth(uneven(length, r - 2, 2.2, seed + 5, 11)), { fill: '#1d1210', opacity: 0.88 }),
  pick: '#1d121059',
  text: '#33201a', key: { fill: '#f1dcb8b3', edge: '#7a3a2880' }, radius: 26,
  list: [['#1d1210', 5], ['#d9694f8c', 1]],
};
// ---------- Luxury ----------

const bondStreet = {
  id: 'bond-street', name: 'Bond Street',
  note: 'Fine stationery: a pale blue card with bevelled gilt edges, engraved in navy. Words are ringed with a hairline of gold.',
  page: { texture: 'leather', colour: [196, 188, 175], depth: 0.07, over: 'radial-gradient(ellipse 100% 100% at 50% 42%, #fff3, #0000 55%, #4a3f3026)' },
  surface: { texture: 'newsprint', colour: [217, 228, 234], depth: 0.012 },
  defs: () => shade('ID-gilt', ['#a67c2e', '#e9cd86', '#bd9142', '#f6e3ae', '#b3883a', '#e3c57c', '#a67c2e'], [0, 0, 1000, 1000]),
  lines: () => frame(4, 'url(#ID-gilt)', 8, 14) + frame(9, '#ffffff', 1.5, 10, { opacity: 0.8 }) + frame(34, '#22355c', 1.5),
  letters: 'didot', size: 0.51, weight: 0.8,
  ink: { letter: '#1d2f55', found: '#1d2f55', list: '#1d2f55', strike: '#a67c2e' },
  mark: ({ length, r }) => path(pill(length, r), { fill: '#fffaf0', opacity: 0.62 }) + path(pill(length, r), { stroke: '#b08436', 'stroke-width': 2.4 }),
  pick: '#1d2f551c',
  text: '#2b2a2c', key: { fill: '#e4ecf0d9', edge: '#22355c66' }, radius: 14,
  list: [['#bd9142', 3], ['#22355c', 0.75]],
};

const motherOfPearl = {
  id: 'mother-of-pearl', name: 'Mother-of-Pearl',
  note: 'Smoke-coloured lacquer with a single pearl line. Every word you find is filled with mother-of-pearl, so the board slowly lights up.',
  page: { texture: 'ribbed', colour: [164, 153, 156], depth: 0.1, over: 'linear-gradient(105deg, #0000 25%, #ffffff12 45%, #0000 65%), radial-gradient(ellipse 100% 100% at 50% 45%, #0000 50%, #0003)' },
  surface: { texture: 'polished', colour: [59, 50, 59], depth: 0.1 },
  under: () => rect(0, 0, 1000, 1000, { fill: 'url(#ID-gloss)' }),
  defs: () => '<linearGradient id="ID-gloss" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity=".015"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>' +
    shade('ID-shell', ['#e9dfe3', '#d3e4df', '#f1e2e6', '#d9dcec', '#eee9dc', '#d2e5e2', '#efdfe6', '#e2e4ec'], [0, 0, 1000, 1000]),
  lines: () => frame(29, 'url(#ID-shell)', 4.5, 8) + frame(1, '#ffffff', 2, 16, { opacity: 0.14 }),
  letters: 'didotBold', size: 0.49, weight: 1.5,
  ink: { letter: '#e6dde0', found: '#3a2f3b', list: '#e6dde0', strike: '#c9b9c2' },
  // The colours shift along each piece, at a different slant every time.
  mark: ({ length, r, seed }) => path(pill(length, r), { fill: `url(#ID-nacre${seed % 3})` }) + path(pill(length, r - 1.2), { stroke: '#fff', 'stroke-width': 1.4, opacity: 0.55 }) + path(pill(length, r), { stroke: '#2a222a', 'stroke-width': 1.4, opacity: 0.7 }),
  markDefs: () => [[['#f1e6e6', '#d6e6df', '#f3dfe6', '#dcdff0', '#f2eedf'], 25], [['#dfe3f1', '#f2e9de', '#d5e7e3', '#f1dde6', '#e6ecea'], -30], [['#f3e2e8', '#e4e6f2', '#eef0e0', '#d6e8e6', '#f0e3e2'], 60]].map(([colours, lean], i) =>
    `<linearGradient id="ID-nacre${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="210" y2="${lean}" spreadMethod="reflect">${colours.map((c, k) => `<stop offset="${k * 25}%" stop-color="${c}"/>`).join('')}</linearGradient>`).join(''),
  pick: '#ffffff38',
  text: '#201a20', key: { fill: '#e9e1e3bf', edge: '#3b323b73' }, radius: 16,
  list: [['#d9d5dc', 2], null],
};

// Engine turning: rings of small waves around the centre, each ring turned half a wave from the last.
const waves = range(37, ring => {
  const r = 34 + ring * 19;
  const count = 288;
  return smooth(range(count, i => { const a = (i / count) * Math.PI * 2; const k = r + 5.5 * Math.sin(a * 36 + (ring % 2) * Math.PI); return [500 + k * Math.cos(a), 500 + k * Math.sin(a)]; }).filter((_, i) => i % (ring < 8 ? 4 : 2) === 0));
});
const enamel = {
  id: 'enamel', name: 'Enamel',
  note: 'Peacock-blue enamel over an engine-turned plate, as on a jeweller’s cigarette case. Found words are ringed in gold wire.',
  page: { texture: 'suede', colour: [222, 214, 201], depth: 0.055, over: 'radial-gradient(ellipse 100% 100% at 50% 42%, #fff3, #0000 60%, #6b5a4022)' },
  surface: { texture: 'polished', colour: [15, 88, 103], depth: 0.05 },
  under: () => line(waves.filter((_, i) => i % 2 === 0).join(''), '#8fe0e6', 1.7, { opacity: 0.15 }) + line(waves.filter((_, i) => i % 2).join(''), '#002b38', 1.9, { opacity: 0.17 }) + rect(0, 0, 1000, 1000, { fill: 'url(#ID-depth)' }),
  defs: () => shade('ID-gold', ['#a87b33', '#f0d596', '#c39745', '#faeabb', '#b78a3c', '#e8ca84', '#a87b33'], [0, 0, 1000, 1000]) +
    '<radialGradient id="ID-depth" cx=".42" cy=".34" r=".9"><stop offset="0" stop-color="#7fe3e6" stop-opacity=".2"/><stop offset=".5" stop-color="#0b4a58" stop-opacity="0"/><stop offset="1" stop-color="#00202c" stop-opacity=".5"/></radialGradient>',
  lines: () => frame(8, 'url(#ID-gold)', 16, 34) + frame(17, '#5c3f12', 1.4, 26, { opacity: 0.6 }) + frame(35, 'url(#ID-gold)', 1.8, 14, { opacity: 0.9 }),
  letters: 'roman', size: 0.52, weight: 2,
  ink: { letter: '#f7eed8', found: '#fff6df', list: '#f7eed8', strike: '#e3c37c' },
  mark: ({ length, r }) => path(pill(length, r), { fill: '#7fd6d6', opacity: 0.24 }) + path(pill(length, r), { stroke: '#4d3510', 'stroke-width': 4.4, opacity: 0.35 }) + path(pill(length, r), { stroke: '#e6c67f', 'stroke-width': 2.8 }),
  pick: '#ffffff33',
  text: '#1c3238', key: { fill: '#fbf6eacc', edge: '#a87b3399' }, radius: 40,
  list: [['#c39745', 4], ['#e3c37c', 0.75]],
};

export const STYLES = [
  { id: 'traditional', name: 'Traditional', themes: [puzzleBook, letterpress, slate] },
  { id: 'art-deco', name: 'Art deco', themes: [supperClub, nightExpress, sunray] },
  { id: 'far-east', name: 'Far East', themes: [inkWash, porcelain, negoro] },
  { id: 'luxury', name: 'Luxury', themes: [bondStreet, motherOfPearl, enamel] },
];
