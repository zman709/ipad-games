// Traditional, with luxury: three sets.

import {
  RANKS, isRed, card, twice, fourCorners, mirror, spin, range, glow, gold, pip, spots, corner, path, line,
  circle, ellipse, rect, group, at, lacework, ring, rays,
} from './kit.js';
import { bust, PROFILE } from './figures.js';

const FOIL = 'url(#gold)';

// ---------- 1. Sovereign: ivory stock, gold foil, engraved lace on royal navy ----------

const sovereign = (() => {
  const NAVY = '#13213f';
  const CRIMSON = '#a11a2c';
  const IVORY = '#fdf9ee';
  const ink = suit => (isRed(suit) ? CRIMSON : NAVY);

  const index = (rank, suit) => corner('didone', rank, suit, { style: 'slim', fill: ink(suit), stroke: ink(suit), 'stroke-width': 3 });

  const court = (rank, suit) => {
    const letter = RANKS[rank];
    const red = isRed(suit);
    const c = {
      line: '#1b1a2b', skin: '#fbe3c8', metal: FOIL, pale: '#fffdf6', leaf: '#3d6b45',
      hair: ['#5b3a1e', '#e0b45c', '#2c2320', '#a4602a'][suit],
      a: red ? CRIMSON : NAVY, b: red ? NAVY : CRIMSON, red: '#c02a3a',
    };
    return rect(53, 24, 144, 302, { fill: '#fffcf3' }) +
      `<clipPath id="half">${rect(53, 24, 144, 151)}</clipPath>` +
      twice('court', group(
        at(125, 60, path(rays(36, 170, 0.5), { fill: FOIL, opacity: 0.2 })) +
        at(125, 90, bust(letter, c, { trim: suit, w: 1.3 })) + pip('slim', suit, 72, 48, 32, { fill: ink(suit) }), { 'clip-path': 'url(#half)' })) +
      rect(53, 169, 144, 12, { fill: FOIL }) + line('M53,169H197M53,181H197', c.line, 1) +
      range(12, i => path(`M${59 + i * 12},171l4,4l-4,4l-4,-4Z`, { fill: i % 2 ? CRIMSON : NAVY })).join('') +
      rect(53, 24, 144, 302, { fill: 'none', stroke: FOIL, 'stroke-width': 3 }) + rect(56.500, 27.500, 137, 295, { fill: 'none', stroke: c.line, 'stroke-width': 0.7 });
  };

  const ace = suit => at(125, 175,
    spin(24, () => path('M0,-104L3.500,-74L0,-66L-3.500,-74Z', { fill: FOIL })) + lacework(60, 6, 24, 4, FOIL, 0.8) +
    circle(0, 0, 50, { fill: '#fffdf6', stroke: FOIL, 'stroke-width': 2 }) +
    pip('slim', suit, 0, 0, 78, { fill: ink(suit) }) + pip('slim', suit, 0, 0, 66, { stroke: FOIL, 'stroke-width': 2 }) +
    (suit === 0 ? mirror(path('M0,16C-6,4 -14,4 -14,-4C-14,-11 -5,-12 0,-4', { stroke: FOIL, 'stroke-width': 1.6 })) + circle(0, -14, 3, { fill: FOIL }) : ''));

  return {
    id: 'sovereign',
    name: 'Sovereign',
    note: 'Ivory stock with gold foil, classic double-ended courts, and banknote lacework on royal navy.',
    face: (rank, suit) => card({ fill: IVORY, defs: gold(), edge: '#b99a55' },
      rect(7, 7, 236, 336, { rx: 11, fill: 'none', stroke: FOIL, 'stroke-width': 1.4 }) +
      twice('index', index(rank, suit)) +
      (rank === 0 ? ace(suit) : rank < 10
        ? spots(rank, (x, y, turn) => pip('slim', suit, x, y, 46, { fill: ink(suit), stroke: FOIL, 'stroke-width': 2.2 }, turn), { dx: 42, dy: 112 })
        : court(rank, suit))),
    back: () => card({ fill: '#101c38', defs: gold() + glow('deep', ['#24407c', '#152650', '#0c1630'], 125, 175, 220), edge: '#b99a55' },
      rect(0, 0, 250, 350, { fill: 'url(#deep)' }) +
      at(125, 175, lacework(104, 26, 18, 6, '#6d87c4', 0.45) + lacework(150, 22, 26, 5, '#4d69a8', 0.45) + lacework(196, 26, 32, 5, '#4d69a8', 0.4)) +
      at(125, 175, circle(0, 0, 80, { fill: '#101c38', stroke: FOIL, 'stroke-width': 1.6 }) + lacework(65, 13, 16, 6, FOIL, 0.6) + lacework(40, 12, 12, 6, FOIL, 0.6) +
        circle(0, 0, 25, { fill: '#101c38', stroke: FOIL, 'stroke-width': 1.4 }) + spin(4, i => pip('slim', i, 0, -12.500, 15, { fill: FOIL }))) +
      fourCorners('corner', at(20, 20, lacework(34, 9, 12, 5, FOIL, 0.55) + circle(0, 0, 21, { fill: '#101c38', stroke: FOIL, 'stroke-width': 1.2 }) + at(5, 5, spin(8, () => path('M0,0C3,-5 3,-10 0,-14C-3,-10 -3,-5 0,0Z', { fill: FOIL }))))) +
      rect(4, 4, 242, 342, { rx: 13, fill: 'none', stroke: '#fdf9ee', 'stroke-width': 8 }) +
      rect(10, 10, 230, 330, { rx: 9, fill: 'none', stroke: FOIL, 'stroke-width': 2.4 }) + rect(15, 15, 220, 320, { rx: 6, fill: 'none', stroke: FOIL, 'stroke-width': 0.8 })),
  };
})();

// ---------- 2. Onyx: black lacquer, gold leaf and cameo portraits ----------

const onyx = (() => {
  const RUBY = '#ff5468';
  const PEARL = '#f5ecd6';
  const ink = suit => (isRed(suit) ? RUBY : PEARL);
  const BLACK = 'url(#lacquer)';
  const defs = gold() + glow('lacquer', ['#2b2a30', '#17161b', '#0c0b0f'], 80, 60, 330);

  const index = (rank, suit) => corner('didoneItalic', rank, suit, { style: 'slim', fill: ink(suit), stroke: ink(suit), 'stroke-width': 5, x: 31 });

  // Gold relief portraits in the manner of a coin or a carved cameo.
  const portrait = (letter, suit) => {
    const dark = '#1b1410';
    const cut = (d, w = 1.2) => line(d, dark, w);
    const base = path(PROFILE, { fill: FOIL });
    const eye = path('M-26,-8C-23,-11 -18,-11 -15,-8C-18,-6 -23,-6 -26,-8Z', { fill: dark }) + cut('M-28,-14C-23,-18 -17,-17 -13,-14', 1.6) + cut('M-31,22C-28,23 -25,22 -23,21M-33,10C-31,8 -29,9 -28,11', 1);
    const jewel = (x, y, r = 2.4) => circle(x, y, r, { fill: ink(suit), stroke: dark, 'stroke-width': 0.7 });
    if (letter === 'K') {
      return base + eye +
        path('M-31,24C-36,30 -38,44 -32,58C-28,68 -18,74 -8,70C6,64 14,46 16,28C8,30 4,18 4,8C-2,20 -14,22 -24,20Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 }) +
        cut('M-30,34C-30,46 -26,58 -18,68M-22,28C-22,44 -16,58 -8,66M-12,26C-12,40 -6,52 0,60M-2,24C-2,36 2,44 7,50M-33,17C-28,16 -20,20 -14,26') +
        path('M4,-40C30,-42 42,-18 36,8C34,24 38,34 32,46C24,50 16,44 16,34C10,26 12,8 6,-2C-2,-14 -6,-26 4,-40Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 }) +
        cut('M12,-30C28,-24 32,-6 26,12C24,24 28,32 26,42M6,-22C20,-14 22,2 18,16C18,26 20,34 20,42M20,-34C36,-22 38,-4 32,14') +
        path('M-32,-26C-14,-34 14,-38 36,-28L46,-64L26,-50L14,-76L0,-52L-18,-72L-22,-46L-40,-54Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.4 }) +
        path('M-32,-26C-14,-34 14,-38 36,-28L35,-37C14,-46 -14,-42 -34,-35Z', { fill: dark, stroke: FOIL, 'stroke-width': 1 }) +
        [[-20, -34], [-2, -38], [16, -38]].map(([x, y]) => jewel(x, y)).join('') + [[-40, -56], [-18, -74], [14, -78], [46, -66]].map(([x, y]) => jewel(x, y, 3.4)).join('') +
        path('M-46,92C-40,78 -20,72 -6,70C8,70 28,66 46,92Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 }) + range(9, i => path(`M${-32 + i * 8},${84 - (i % 2) * 5}l2,6h-4Z`, { fill: dark })).join('');
    }
    if (letter === 'Q') {
      return base + eye + cut('M-28,-10L-32,-12M-27,-12L-30,-15', 1) +
        path('M-18,-38C2,-54 36,-44 40,-14C52,-14 58,4 48,14C38,24 24,18 24,6C16,12 8,4 10,-6C4,-20 -6,-28 -26,-28Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 }) +
        cut('M-12,-34C10,-38 28,-26 30,-4M-4,-40C20,-42 36,-26 38,-10M4,-26C16,-20 22,-10 22,2M30,2C34,-8 46,-8 48,0C48,10 38,14 34,8C32,2 40,0 42,4') +
        path('M16,18C22,26 30,40 26,56C22,62 14,56 18,46C20,36 12,28 16,18Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.1 }) + cut('M19,26C24,36 24,46 20,54', 0.9) +
        path('M-30,-30C-12,-44 14,-48 32,-38L38,-60L24,-52L18,-68L6,-55L-6,-68L-10,-51L-26,-58Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.3 }) +
        [[-26, -60], [-6, -70], [18, -70], [38, -62]].map(([x, y]) => jewel(x, y, 3)).join('') + [[-14, -42], [2, -46], [18, -46]].map(([x, y]) => jewel(x, y, 2)).join('') +
        jewel(12, 18, 3) + range(6, i => jewel(-10 + i * 6, 62 + Math.sin(i / 1.6) * 5, 2.6)).join('') +
        path('M-46,92C-34,78 -16,82 0,90C12,80 32,74 46,92Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 });
    }
    return base + eye +
      path('M0,-38C28,-38 40,-14 34,10C32,22 44,26 38,36C28,42 12,40 12,26C6,18 8,4 4,-6C-2,-16 -10,-24 0,-38Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 }) +
      cut('M8,-26C24,-18 26,2 22,14C20,26 30,30 30,36M2,-20C14,-10 18,4 16,16C16,26 20,32 22,36M18,-30C34,-16 34,2 29,14') +
      path('M-32,-26C-34,-46 -8,-62 16,-56C38,-50 46,-36 36,-24C18,-34 -10,-36 -32,-26Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.4 }) +
      path('M-34,-24C-12,-36 18,-34 38,-22L36,-31C18,-43 -12,-45 -33,-33Z', { fill: dark, stroke: FOIL, 'stroke-width': 1 }) +
      path('M22,-44C40,-54 60,-50 66,-30C56,-34 54,-26 46,-28C38,-26 30,-34 22,-44Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 }) + cut('M26,-43C40,-46 52,-42 60,-34M38,-46L40,-34M48,-45L50,-33') +
      jewel(20, -42, 4) + jewel(-14, -36, 2) + jewel(4, -38, 2) +
      path('M-46,92C-38,76 -20,74 -8,66C6,74 16,72 24,62C34,70 42,78 46,92Z', { fill: FOIL, stroke: dark, 'stroke-width': 1.2 }) + cut('M-30,84C-14,80 8,86 30,80');
  };

  const court = (rank, suit) => {
    const letter = RANKS[rank];
    return at(125, 175,
      ellipse(0, 0, 76, 106, { fill: isRed(suit) ? '#4a0f1c' : '#20242e', stroke: FOIL, 'stroke-width': 3 }) +
      ellipse(0, 0, 69, 99, { fill: 'none', stroke: FOIL, 'stroke-width': 0.9 }) +
      range(64, i => { const t = (i / 64) * 2 * Math.PI; return circle(84 * Math.cos(t), 114 * Math.sin(t), 2.1, { fill: FOIL }); }).join('') +
      `<clipPath id="oval">${ellipse(0, 0, 69, 99)}</clipPath>` +
      group(at(2, 8, portrait(letter, suit), 1.02), { 'clip-path': 'url(#oval)' })) +
      twice('spray', at(125, 47, mirror(line('M4,0C-14,-8 -34,-6 -52,6', FOIL, 1.3) + range(5, i => at(-10 - i * 9, -4 + i * i * 0.45, path('M0,0C-2,-6 -7,-9 -12,-9C-12,-4 -7,0 0,0Z', { fill: FOIL }) + path('M0,0C-4,4 -9,5 -13,3C-10,-1 -5,-2 0,0Z', { fill: FOIL }))).join('')) + pip('slim', suit, 0, 0, 20, { fill: ink(suit) })));
  };

  return {
    id: 'onyx',
    name: 'Onyx & Gold',
    note: 'Black lacquer cards. Ruby and pearl suits, gold cameo portraits, and a gilded damask back.',
    face: (rank, suit) => card({ fill: BLACK, defs, edge: '#8f6118' },
      rect(8, 8, 234, 334, { rx: 10, fill: 'none', stroke: FOIL, 'stroke-width': 1.6 }) +
      twice('index', index(rank, suit)) +
      (rank === 0
        ? at(125, 175, spin(36, i => line(`M0,-62V${i % 3 ? -76 : -92}`, FOIL, i % 3 ? 1 : 2)) + circle(0, 0, 57, { fill: 'none', stroke: FOIL, 'stroke-width': 1.4 }) + spin(12, () => circle(0, -98, 2.4, { fill: FOIL })) + pip('slim', suit, 0, 0, 86, { fill: ink(suit) }) + pip('slim', suit, 0, 0, 70, { stroke: '#17161b', 'stroke-width': 1.8 }))
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('slim', suit, x, y, 45, { fill: ink(suit) }, turn), { dx: 42, dy: 110 })
          : court(rank, suit))),
    back: () => {
      const motif = path('M0,-46C-16,-30 -34,-20 -34,0C-34,20 -16,30 0,46C16,30 34,20 34,0C34,-20 16,-30 0,-46Z', { stroke: FOIL, 'stroke-width': 1.5 }) +
        mirror(path('M0,24C-6,14 -20,12 -22,0C-23,-8 -14,-12 -10,-6C-8,-2 -12,2 -14,0', { stroke: FOIL, 'stroke-width': 1.5, 'stroke-linecap': 'round' }) + path('M-3,-4C-12,-10 -12,-18 -7,-24C-3,-18 -2,-12 -3,-4Z', { fill: FOIL })) +
        path('M0,-34C6,-24 6,-14 0,-4C-6,-14 -6,-24 0,-34Z', { fill: FOIL }) + path('M0,2L4,12L0,30L-4,12Z', { fill: FOIL }) + circle(0, -1, 2.6, { fill: RUBY });
      const tiles = range(5, r => range(5, q => at(q * 68 - 11, r * 92 - 9, motif) + at(q * 68 + 23, r * 92 + 37, motif)).join('')).join('');
      return card({ fill: BLACK, defs, edge: '#8f6118' },
        `<clipPath id="field">${rect(15, 15, 220, 320, { rx: 7 })}</clipPath>` + group(tiles, { 'clip-path': 'url(#field)' }) +
        rect(8, 8, 234, 334, { rx: 11, fill: 'none', stroke: FOIL, 'stroke-width': 4 }) + rect(15, 15, 220, 320, { rx: 7, fill: 'none', stroke: FOIL, 'stroke-width': 1 }) +
        at(125, 175, path('M0,-62C-22,-42 -46,-28 -46,0C-46,28 -22,42 0,62C22,42 46,28 46,0C46,-28 22,-42 0,-62Z', { fill: '#101014', stroke: FOIL, 'stroke-width': 3 }) +
          path('M0,-53C-18,-36 -38,-24 -38,0C-38,24 -18,36 0,53C18,36 38,24 38,0C38,-24 18,-36 0,-53Z', { stroke: FOIL, 'stroke-width': 0.9 }) +
          [[0, 0, -26], [1, 20, 0], [2, 0, 26], [3, -20, 0]].map(([s, x, y]) => pip('slim', s, x, y, 24, { fill: isRed(s) ? RUBY : FOIL })).join('') + circle(0, 0, 3.4, { fill: FOIL })));
    },
  };
})();

// ---------- 3. Malachite: carved green stone, pearl and heraldry ----------

const malachite = (() => {
  const GREEN = '#0c3b2e';
  const GARNET = '#a8123a';
  const ink = suit => (isRed(suit) ? GARNET : '#0e2620');
  const STONE = ['#0a4a37', '#0f6b4d', '#168a63', '#0d5a42', '#2aa57a', '#0b4d39', '#128058', '#0a4434'];

  // Nested wobbly rings, like the banding in polished malachite.
  const eye = (x, y, r, seed) => at(x, y, range(14, i => {
    const q = r * (1 - i / 14);
    return path(ring(t => q * (1 + 0.09 * Math.sin(3 * t + seed) + 0.05 * Math.sin(5 * t + seed * 2 + i * 0.12)), 26), { fill: STONE[(i + Math.round(seed * 3)) % STONE.length], stroke: '#07352740', 'stroke-width': 0.8 });
  }).join(''));
  const stone = rect(0, 0, 250, 350, { fill: STONE[3] }) +
    [[20, 20, 130, 1], [235, 70, 120, 2.2], [120, 150, 110, 0.4], [10, 230, 120, 3.1], [240, 250, 115, 1.7], [110, 330, 110, 2.6], [150, 20, 70, 4]].map(a => eye(...a)).join('');

  const index = (rank, suit) => corner('century', rank, suit, { fill: ink(suit), sx: 0.84 });

  const shield = suit => path('M-32,-34C-20,-30 -10,-34 0,-40C10,-34 20,-30 32,-34C36,-6 28,26 0,42C-28,26 -36,-6 -32,-34Z', { fill: FOIL, stroke: '#3c2a08', 'stroke-width': 1.2 }) +
    path('M-26,-27C-16,-25 -8,-28 0,-33C8,-28 16,-25 26,-27C29,-4 22,20 0,34C-22,20 -29,-4 -26,-27Z', { fill: isRed(suit) ? GARNET : GREEN, stroke: '#3c2a08', 'stroke-width': 0.8 }) +
    pip('classic', suit, 0, -1, 40, { fill: '#fdf8ea' });
  const o = { stroke: '#3c2a08', 'stroke-width': 1.2, 'stroke-linejoin': 'round' };
  const pearl = (x, y, r = 3.2) => circle(x, y, r, { fill: '#fffdf4', ...o, 'stroke-width': 0.8 });
  const velvet = suit => (isRed(suit) ? GARNET : GREEN);
  const regalia = {
    K: suit => path('M-34,14C-52,-10 -36,-36 0,-34C36,-36 52,-10 34,14Z', { fill: velvet(suit), ...o }) +
      path('M-34,14C-58,-14 -34,-42 0,-34C34,-42 58,-14 34,14L27,14C44,-10 28,-32 4,-28V14H-4V-28C-28,-32 -44,-10 -27,14Z', { fill: FOIL, ...o }) +
      range(5, i => pearl(-37 + i * 1.2 + (i > 2 ? 0 : 0), 4 - i * 8, 2.4)).join('') + range(5, i => pearl(37 - i * 1.2, 4 - i * 8, 2.4)).join('') + range(5, i => pearl(0, 8 - i * 8, 2.2)).join('') +
      path('M-38,12C-14,20 14,20 38,12L37,28C14,36 -14,36 -37,28Z', { fill: FOIL, ...o }) + [-26, -13, 0, 13, 26].map((x, i) => i % 2 ? pearl(x, 24.500) : path(`M${x},${19}l5,5l-5,5l-5,-5Z`, { fill: GARNET, ...o, 'stroke-width': 0.8 })).join('') +
      circle(0, -40, 7, { fill: FOIL, ...o }) + path('M-2,-46V-52H-7V-56H-2V-61H2V-56H7V-52H2V-46Z', { fill: FOIL, ...o }),
    Q: suit => path('M-34,14L-44,-22L-28,-6L-20,-32L-8,-8L0,-42L8,-8L20,-32L28,-6L44,-22L34,14Z', { fill: FOIL, ...o }) +
      path('M-26,12L-28,2L-18,-14L-8,4L0,-22L8,4L18,-14L28,2L26,12Z', { fill: velvet(suit), ...o, 'stroke-width': 0.8 }) +
      [[-44, -25], [-20, -36], [0, -46], [20, -36], [44, -25]].map(([x, y]) => pearl(x, y, 4)).join('') +
      path('M-36,12C-14,19 14,19 36,12L35,26C14,33 -14,33 -35,26Z', { fill: FOIL, ...o }) + range(7, i => pearl(-27 + i * 9, 22.500 - Math.abs(i - 3) * 0.7, 2.8)).join(''),
    J: suit => path('M-6,-30C-20,-58 14,-68 34,-52C54,-38 50,-8 40,4C38,-14 26,-24 10,-26Z', { fill: velvet(suit), ...o }) + line('M0,-34C6,-50 28,-50 38,-32M6,-32C20,-42 36,-30 42,-10', FOIL, 1.4) +
      path('M-26,26C-32,-2 -26,-28 0,-32C24,-30 32,-6 26,26C16,34 -10,36 -26,26Z', { fill: FOIL, ...o }) + path('M-28,-6C-10,-14 6,-12 14,-4L10,4C-4,-2 -16,-2 -28,4Z', { fill: '#1c1608' }) +
      line('M-22,12L-4,10M-22,18L-4,16M-20,24L-4,22M0,-31C2,-22 2,-16 0,-10M10,4C14,14 14,22 12,30', '#3c2a08', 1.3) + path('M-30,26C-14,36 14,36 30,24L32,32C14,44 -16,44 -32,34Z', { fill: FOIL, ...o }),
  };
  const crossed = (shape, turn) => group(shape, { transform: `rotate(${turn})` }) + group(shape, { transform: `scale(-1 1) rotate(${turn})` });
  const arms = {
    K: line('M0,64V-56', '#3c2a08', 6) + line('M0,64V-56', FOIL, 4) + circle(0, -62, 7, { fill: FOIL, ...o }) + path('M0,-78L4,-70L0,-66L-4,-70Z', { fill: FOIL, ...o }) + circle(0, 64, 4, { fill: FOIL, ...o }),
    Q: line('M0,64V-46', GREEN, 3.4) + path('M0,-20C10,-30 20,-28 22,-22C16,-14 8,-14 0,-20ZM0,40C-10,30 -20,32 -22,38C-16,46 -8,46 0,40Z', { fill: '#1b7a58', ...o, 'stroke-width': 0.8 }) + spin(5, () => circle(0, -8, 7, { fill: GARNET, ...o, 'stroke-width': 0.9 })).replace(/^/, '<g transform="translate(0 -58)">') + '</g>' + at(0, -58, circle(0, 0, 5, { fill: FOIL, ...o })),
    J: path('M-3.500,34V-66L0,-78L3.500,-66V34Z', { fill: '#eef1ee', ...o }) + path('M-15,32H15V38H-15Z', { fill: FOIL, ...o }) + rect(-3, 38, 6, 18, { fill: GREEN, ...o }) + circle(0, 60, 5, { fill: FOIL, ...o }),
  };
  const court = (rank, suit) => {
    const letter = RANKS[rank];
    return rect(53, 24, 144, 302, { rx: 4, fill: '#fffdf6', stroke: FOIL, 'stroke-width': 3 }) + rect(58, 29, 134, 292, { rx: 2, fill: 'none', stroke: FOIL, 'stroke-width': 0.9 }) +
      `<clipPath id="half">${rect(58, 29, 134, 146)}</clipPath>` +
      twice('court', group(path(range(9, i => `M54,${29 + i * 32}L196,${171 + i * 32}M196,${29 + i * 32}L54,${171 + i * 32}M54,${-3 - i * 32}L196,${139 - i * 32}M196,${-3 - i * 32}L54,${139 - i * 32}`).join(''), { stroke: FOIL, 'stroke-width': 0.5, opacity: 0.55 }), { 'clip-path': 'url(#half)' }) +
        at(125, 124, crossed(arms[letter], letter === 'Q' ? 46 : 44), 0.9) + at(125, 130, shield(suit), 1.02) + at(125, 70, regalia[letter](suit), 0.86)) +
      line('M58,175H192', FOIL, 1.2);
  };

  return {
    id: 'malachite',
    name: 'Malachite',
    note: 'Heraldic crowns, helms and shields on warm white, with a carved green stone back inlaid in gold.',
    face: (rank, suit) => card({ fill: '#fffbf0', defs: gold(), edge: '#a98a45' },
      twice('index', index(rank, suit)) +
      (rank === 0
        ? at(125, 175, crossed(at(0, 0, arms.K, 1.25), 40) + at(0, 4, shield(suit), 1.75) + at(0, -92, regalia.K(suit), 0.8))
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('classic', suit, x, y, 42, { fill: ink(suit) }, turn), { dx: 42, dy: 112 })
          : court(rank, suit))),
    back: () => card({ fill: STONE[3], defs: gold(), edge: '#a98a45' },
      stone + rect(6, 6, 238, 338, { rx: 12, fill: 'none', stroke: '#fffbf0', 'stroke-width': 12 }) + rect(13, 13, 224, 324, { rx: 7, fill: 'none', stroke: FOIL, 'stroke-width': 3 }) +
      rect(24, 24, 202, 302, { rx: 3, fill: 'none', stroke: FOIL, 'stroke-width': 1.4 }) +
      fourCorners('corner', path('M24,64C44,64 64,44 64,24', { stroke: FOIL, 'stroke-width': 1.6 }) + path('M24,72C48,72 72,48 72,24', { stroke: FOIL, 'stroke-width': 0.8 }) + at(38, 38, spin(8, () => path('M0,0C4,-5 4,-9 0,-14C-4,-9 -4,-5 0,0Z', { fill: FOIL })) + circle(0, 0, 3.6, { fill: '#fffdf4' }))) +
      at(125, 175, path('M0,-104L68,0L0,104L-68,0Z', { fill: '#073527', stroke: FOIL, 'stroke-width': 3 }) + path('M0,-92L60,0L0,92L-60,0Z', { stroke: FOIL, 'stroke-width': 0.9 }) +
        range(28, i => { const e = Math.floor(i / 7), u = (i % 7) / 7; const p = [[0, -98], [64, 0], [0, 98], [-64, 0], [0, -98]]; return circle(p[e][0] + (p[e + 1][0] - p[e][0]) * u, p[e][1] + (p[e + 1][1] - p[e][1]) * u, 1.9, { fill: '#fffdf4' }); }).join('') +
        at(0, -24, regalia.K(3), 0.72) + at(0, 24, regalia.K(3), 0.72, 180))),
  };
})();

export default { id: 'luxury', name: 'Traditional luxury', sets: [sovereign, onyx, malachite] };
