// Art deco: two sets.

import {
  RANKS, isRed, card, twice, mirror, spin, range, shade, gold, pip, spots, lineText, path, line, circle,
  rect, group, at, polar, rays,
} from './kit.js';

const FOIL = 'url(#gold)';

// ---------- 1. Jazz Age: black, gold and cream, all fans and chevrons ----------

const jazz = (() => {
  const BLACK = '#15141a';
  const RED = '#b01f2e';
  const CREAM = '#fbf4e2';
  const ink = suit => (isRed(suit) ? RED : BLACK);
  const stepped = (x, y, w, h, s) => `M${x + 2 * s},${y}H${x + w - 2 * s}V${y + s}H${x + w - s}V${y + 2 * s}H${x + w}V${y + h - 2 * s}H${x + w - s}V${y + h - s}H${x + w - 2 * s}V${y + h}H${x + 2 * s}V${y + h - s}H${x + s}V${y + h - 2 * s}H${x}V${y + 2 * s}H${x + s}V${y + s}H${x + 2 * s}Z`;

  // Half a court, head at 0,0. Built only from straight lines and arcs.
  const figure = (letter, suit) => {
    const main = ink(suit);
    const other = isRed(suit) ? BLACK : '#2c5a52';
    const o = { stroke: BLACK, 'stroke-width': 1.2, 'stroke-linejoin': 'miter' };
    const shoulders = range(6, i => { const r = 78 - i * 11; return path(`M${-r},96V${74 + i * 1.5}A${r},${r * 0.62} 0 0 1 ${r},${74 + i * 1.5}V96Z`, { fill: [main, FOIL, other, FOIL, main, CREAM][i], ...o }); }).join('') +
      path('M-13,96L0,40L13,96Z', { fill: FOIL, ...o }) + path('M-7,96L0,58L7,96Z', { fill: main, ...o });
    const neck = path('M-9,14V40L0,48L9,40V14Z', { fill: '#f3d9b8', ...o }) + path('M0,14V48L9,40V14Z', { fill: '#d9ae80' });
    const face = path('M-17,-24H17V2L9,22H-9L-17,2Z', { fill: '#f7e2c4', ...o }) + path('M0,-24H17V2L9,22H0Z', { fill: '#dcb286' }) +
      mirror(path('M-13,-8L-3,-10.500V-7Q-8,-4 -13,-6Z', { fill: BLACK }) + line('M-14,-13L-3,-15', BLACK, 1.6)) + path('M0,-14V6L-4.500,6Z', { fill: '#dcb286' }) + line('M0,-15V6H-4.500', BLACK, 1);
    const lips = path('M-5,13L-2,11L0,12.500L2,11L5,13L0,17Z', { fill: RED });
    const fan = (n, r1, r2, spread, fill) => range(n, i => { const a = -90 - spread + (i * 2 * spread) / (n - 1); const half = (spread / (n - 1)) * 0.82; const long = r2 - Math.abs(i - (n - 1) / 2) * ((r2 - r1) * 0.13); return path(`M${polar(r1, a - half)}L${polar(long, a - half)}L${polar(long + 5, a)}L${polar(long, a + half)}L${polar(r1, a + half)}Z`, { fill: fill(i), ...o, 'stroke-width': 0.9 }); }).join('');
    if (letter === 'K') {
      return at(0, 4, fan(9, 30, 62, 62, i => (i % 2 ? main : FOIL))) + shoulders + neck + face +
        path('M-17,2H-9L-5,9H5L9,2H17V26L9,46H-9L-17,26Z', { fill: BLACK, ...o }) + line('M-12,6V38M-7.500,12V44M-2.500,12V45M2.500,12V45M7.500,12V44M12,6V38', FOIL, 1.5) + lips +
        mirror(path('M-17,-24H-23V20L-17,14Z', { fill: BLACK, ...o }) + line('M-20,-20V14', FOIL, 1.3)) +
        path('M-25,-20V-31H25V-20Z', { fill: FOIL, ...o }) + range(5, i => path(`M${-18 + i * 9},-29.500l4,4l-4,4l-4,-4Z`, { fill: main })).join('') + path('M-20,-31V-40H-12V-47H-5V-54H5V-47H12V-40H20V-31Z', { fill: FOIL, ...o }) + path('M-4,-31V-44H4V-31Z', { fill: main, ...o });
    }
    if (letter === 'Q') {
      return at(0, 2, fan(11, 28, 56, 74, i => (i % 2 ? CREAM : FOIL))) + shoulders + neck + range(3, i => line(`M${-10 - i * 3.5},${32 + i * 6}Q0,${44 + i * 7} ${10 + i * 3.5},${32 + i * 6}`, BLACK, 4.6) + line(`M${-10 - i * 3.5},${32 + i * 6}Q0,${44 + i * 7} ${10 + i * 3.5},${32 + i * 6}`, FOIL, 2.8)).join('') + face + lips +
        mirror(path('M-6,-26H-20C-27,-20 -28,2 -25,12L-14,15C-19,6 -18,-4 -16,-12Z', { fill: BLACK, ...o }) + line('M-22,-18C-25,-8 -25,2 -22,10M-18,-20C-21,-10 -21,0 -19,8', FOIL, 1.2) + circle(-20, 21, 3, { fill: FOIL, ...o }) + path('M-20,24l3,7l-3,6l-3,-6Z', { fill: main, ...o, 'stroke-width': 0.8 })) +
        path('M-21,-18V-29C-10,-35 10,-35 21,-29V-18C10,-24 -10,-24 -21,-18Z', { fill: FOIL, ...o }) + path('M0,-46L8,-33L0,-20L-8,-33Z', { fill: main, ...o }) + path('M0,-41L4.500,-33L0,-25L-4.500,-33Z', { fill: CREAM });
    }
    return shoulders + neck + face + lips +
      mirror(path('M-17,-24H-22L-24,8L-17,12Z', { fill: BLACK, ...o }) + line('M-20.500,-20L-21,6', FOIL, 1.2)) +
      path('M-26,-18V-26H26V-18Z', { fill: FOIL, ...o }) + path('M-22,-26L-16,-48H24L20,-26Z', { fill: main, ...o }) + path('M-12,-48L-17,-26M0,-48L-3,-26M12,-48L9,-26', { stroke: FOIL, 'stroke-width': 1.6 }) +
      range(4, i => path(`M20,-28C${28 + i * 6},${-34 - i * 5} ${36 + i * 4},${-48 - i * 3} ${34 + i * 2 - i * i},${-62 + i * 6}C${26 + i * 2},${-54 + i * 3} ${20},${-42 + i * 2} 20,-28Z`, { fill: i % 2 ? CREAM : FOIL, ...o, 'stroke-width': 0.9 })).reverse().join('');
  };

  const court = (rank, suit) => `<clipPath id="half"><path d="M55,24H195V175H55Z"/></clipPath>` +
    path(stepped(53, 22, 144, 306, 8), { fill: '#fffaf0' }) +
    twice('court', group(at(125, 96, path(rays(48, 200, 0.42, 180, 360), { fill: FOIL, opacity: 0.35 })) + at(125, 88, figure(RANKS[rank], suit)) + pip('deco', suit, 74, 107, 24, { fill: ink(suit) }), { 'clip-path': 'url(#half)' })) +
    path('M55,175L69,167H181L195,175L181,183H69Z', { fill: BLACK, stroke: FOIL, 'stroke-width': 1.6 }) + range(7, i => path(`M${83 + i * 14},170l5,5l-5,5l-5,-5Z`, { fill: FOIL })).join('') +
    path(stepped(53, 22, 144, 306, 8), { stroke: BLACK, 'stroke-width': 4 }) + path(stepped(53, 22, 144, 306, 8), { stroke: FOIL, 'stroke-width': 1.8 });

  const step = path('M8,60V8H60V13H28V18H18V28H13V60Z', { fill: FOIL });
  return {
    id: 'jazz-age',
    name: 'Jazz Age',
    note: 'Black, gold and cream. Fan-crowned geometric courts, stepped frames, and a gilded scallop back.',
    face: (rank, suit) => card({ fill: CREAM, defs: gold(), edge: '#a88a4a' },
      (rank === 0
        ? at(125, 175, path(rays(32, 118, 0.5), { fill: FOIL, opacity: 0.55 }) + circle(0, 0, 103, { fill: CREAM }) + path(rays(32, 99, 0.5, 5.6, 365.6), { fill: FOIL }) + path('M0,-84L59,-59L84,0L59,59L0,84L-59,59L-84,0L-59,-59Z', { fill: ink(suit), stroke: FOIL, 'stroke-width': 4 }) + path('M0,-74L52,-52L74,0L52,52L0,74L-52,52L-74,0L-52,-52Z', { stroke: FOIL, 'stroke-width': 1.2 }) + pip('deco', suit, 0, 0, 88, { fill: CREAM }) + pip('deco', suit, 0, suit === 1 ? -3 : 3, 56, { stroke: ink(suit), 'stroke-width': 2.4 }))
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('deco', suit, x, y, 44, { fill: ink(suit) }, turn) + at(x, y, line(suit === 1 ? 'M0,14V-6' : 'M0,-14V6', FOIL, 2), 1, turn), { dx: 42, dy: 110 })
          : court(rank, suit)) +
      twice('index', lineText(RANKS[rank], { x: 28, y: 52, h: 36, sx: rank === 9 ? 0.78 : 0.96, track: 20, strokes: [[ink(suit), 20], ['#e9c665', 4]] }) + pip('deco', suit, 28, 76, 29, { fill: ink(suit) }))),
    back: () => {
      const fan = at(0, 0, path('M-25,0A25,25 0 0 1 25,0Z', { fill: '#17161d', stroke: FOIL, 'stroke-width': 1.8 }) + path(range(9, i => `M${polar(9, 180 + i * 22.5)}L${polar(20.5, 180 + i * 22.5)}`).join(''), { stroke: FOIL, 'stroke-width': 1.5 }) + path('M-21.500,0A21.500,21.500 0 0 1 21.500,0M-8,0A8,8 0 0 1 8,0Z', { stroke: FOIL, 'stroke-width': 1, fill: 'none' }) + path('M-5,0A5,5 0 0 1 5,0Z', { fill: FOIL }));
      const rows = range(17, r => range(6, q => at(q * 50 + (r % 2 ? 25 : 0) - 0, 24 + r * 22, fan)).join('')).join('');
      return card({ fill: BLACK, defs: gold(), edge: '#6d5421' }, rows +
        path(stepped(7, 7, 236, 336, 6), { stroke: BLACK, 'stroke-width': 16 }) + path(stepped(6, 6, 238, 338, 6), { stroke: FOIL, 'stroke-width': 3 }) + path(stepped(13, 13, 224, 324, 6), { stroke: FOIL, 'stroke-width': 1.2 }) +
        at(125, 175, path('M0,-92L46,-62V62L0,92L-46,62V-62Z', { fill: BLACK, stroke: FOIL, 'stroke-width': 4 }) + `<clipPath id="gem"><path d="M0,-84L40,-58V58L0,84L-40,58V-58Z"/></clipPath>` + group(path(rays(32, 100, 0.5, 5.6), { fill: FOIL }), { 'clip-path': 'url(#gem)' }) + path('M0,-84L40,-58V58L0,84L-40,58V-58Z', { stroke: FOIL, 'stroke-width': 1.2 }) +
          path('M0,-46L32,0L0,46L-32,0Z', { fill: BLACK, stroke: FOIL, 'stroke-width': 2.6 }) + path('M0,-34L23.500,0L0,34L-23.500,0Z', { fill: RED, stroke: FOIL, 'stroke-width': 1.4 }) + path('M0,-22L15,0L0,22L-15,0Z', { fill: FOIL })));
    },
  };
})();

// ---------- 2. Skyline: towers, searchlights and polished metal ----------

const skyline = (() => {
  const NAVY = '#10263f';
  const COPPER = '#b8431f';
  const PALE = '#f4f3ee';
  const ink = suit => (isRed(suit) ? COPPER : NAVY);
  const STEEL = 'url(#steel)';
  const defs = shade('steel', ['#f3f6f8', '#9fb0bd', '#dbe3e8', '#7d909f', '#cbd6dd', '#f0f4f6', '#8fa2b0', '#dfe7eb'], [40, 0, 210, 0]) + shade('copper', ['#f7c9a0', '#c8693a', '#eda877', '#a84a22', '#e39a68', '#f9d3ad', '#b5562b', '#efb184'], [40, 0, 210, 0]);

  // Towers stand on y = 0 and are drawn as the left half, then mirrored. `lit` is the lighter face, `dim` the darker.
  const block = (w, top, bottom, lit, dim, dark) => path(`M0,${top}H${-w}V${bottom}H0Z`, { fill: lit }) + path(`M0,${top}H${w}V${bottom}H0Z`, { fill: dim }) + path(`M${-w},${top}H${w}V${bottom}H${-w}Z`, { stroke: dark, 'stroke-width': 1 });
  const strips = (w, top, bottom, n, dark) => line(range(n, i => { const x = -w + ((i + 0.5) * 2 * w) / n; return `M${x},${top + 4}V${bottom - 2}`; }).join(''), dark, 1.7, { 'stroke-linecap': 'butt', 'stroke-dasharray': '5 2' });
  const towers = {
    J: (lit, dim, dark) => block(44, -52, 0, lit, dim, dark) + strips(44, -52, 0, 13, dark) + block(31, -86, -52, lit, dim, dark) + strips(31, -86, -52, 9, dark) + block(19, -112, -86, lit, dim, dark) + strips(19, -112, -86, 6, dark) + path('M-19,-112L-12,-122H12L19,-112Z', { fill: lit, stroke: dark, 'stroke-width': 1 }) + line('M0,-122V-140', dark, 2.4) + mirror(line('M-31,-86V-92M-44,-52V-58', dark, 2)) + circle(0, -142, 2.6, { fill: dark }),
    Q: (lit, dim, dark) => block(40, -44, 0, lit, dim, dark) + strips(40, -44, 0, 11, dark) + block(26, -84, -44, lit, dim, dark) + strips(26, -84, -44, 8, dark) +
      range(5, i => { const w = 26 - i * 4.6; const y = -84 - i * 9.5; const top = w * 1.25; return path(`M${-w},${y}C${-w},${y - top * 0.75} ${-w * 0.5},${y - top} 0,${y - top}C${w * 0.5},${y - top} ${w},${y - top * 0.75} ${w},${y}Z`, { fill: i % 2 ? dim : lit, stroke: dark, 'stroke-width': 1.1 }) +
        range(7 - i, j => { const turn = (j - (6 - i) / 2) * (150 / (7 - i)); return `<path d="M-1.9,${-top * 0.66}L0,${-top * 0.9}L1.9,${-top * 0.66}Z" fill="${dark}" transform="translate(0 ${y}) rotate(${turn})"/>`; }).join(''); }).join('') + path('M-2.500,-130L0,-156L2.500,-130Z', { fill: lit, stroke: dark, 'stroke-width': 1 }) + mirror(path('M-26,-84L-34,-88L-26,-78Z', { fill: lit, stroke: dark, 'stroke-width': 0.9 })),
    K: (lit, dim, dark) => block(50, -34, 0, lit, dim, dark) + strips(50, -34, 0, 15, dark) + block(37, -62, -34, lit, dim, dark) + strips(37, -62, -34, 11, dark) + block(26, -104, -62, lit, dim, dark) + strips(26, -104, -62, 8, dark) + block(17, -120, -104, lit, dim, dark) + strips(17, -120, -104, 5, dark) + block(10, -130, -120, lit, dim, dark) + path('M-6,-130L-4,-140H4L6,-130Z', { fill: lit, stroke: dark, 'stroke-width': 1 }) + line('M0,-140V-156', dark, 2.2) + mirror(path('M-17,-120L-21,-108H-17ZM-26,-104L-31,-90H-26ZM-37,-62L-43,-46H-37Z', { fill: lit, stroke: dark, 'stroke-width': 0.9 })),
  };
  const cloud = (x, y, s, fill, stroke) => at(x, y, path('M-24,0H24A7,7 0 0 0 18,-9A10,10 0 0 0 2,-14A9,9 0 0 0 -13,-9A7,7 0 0 0 -24,0Z', { fill, stroke, 'stroke-width': 1.2 }), s);

  const court = (rank, suit) => {
    const letter = RANKS[rank];
    const red = isRed(suit);
    const dark = red ? '#5c1c0a' : NAVY;
    return `<clipPath id="half"><path d="M54,20H196V175H54Z"/></clipPath>` + rect(54, 20, 142, 310, { fill: red ? '#f6d9c0' : '#c8d6de' }) +
      twice('court', group(
        at(125, 175, path(rays(16, 230, 0.5, 180, 360), { fill: red ? '#fbeadb' : '#e3ebef' })) + circle(125, 88, 40, { fill: red ? '#e98f5c' : '#f3f0e2', opacity: 0.9 }) +
        at(125, 175, mirror(path('M-72,0V-46H-60V-64H-48V0Z', { fill: dark, opacity: 0.4 }) + path('M-58,0V-30H-40V0Z', { fill: dark, opacity: 0.55 }))) +
        at(125, 172, towers[letter](red ? 'url(#copper)' : STEEL, red ? '#c0633a' : '#7b91a1', dark), 0.93) + cloud(76, 118, 0.8, '#fff', dark) + cloud(178, 94, 0.68, '#fff', dark), { 'clip-path': 'url(#half)' }) +
        path('M70,30h24v24h-24Z', { fill: PALE, stroke: dark, 'stroke-width': 1.4, transform: 'rotate(45 82 42)' }) + pip('deco', suit, 82, 42, 21, { fill: ink(suit) })) +
      rect(54, 170, 142, 10, { fill: dark }) + line('M54,173H196M54,177H196', red ? '#eda877' : '#cbd6dd', 1) +
      rect(54, 20, 142, 310, { fill: 'none', stroke: dark, 'stroke-width': 3.4 }) + rect(58.5, 24.5, 133, 301, { fill: 'none', stroke: PALE, 'stroke-width': 1.4 });
  };

  return {
    id: 'skyline',
    name: 'Skyline',
    note: 'The jack, queen and king are three skyscrapers in steel and copper, mirrored under searchlights.',
    face: (rank, suit) => card({ fill: PALE, defs, edge: '#8496a3' },
      (rank === 0
        ? at(125, 175, path(rays(24, 112, 0.5), { fill: isRed(suit) ? '#f3cdb0' : '#c8d6de' }) + spin(12, i => path('M-4,-66V-92L0,-100L4,-92V-66Z', { fill: ink(suit) })) + circle(0, 0, 66, { fill: ink(suit) }) + circle(0, 0, 60, { fill: 'none', stroke: isRed(suit) ? 'url(#copper)' : STEEL, 'stroke-width': 3 }) + pip('deco', suit, 0, 0, 78, { fill: PALE }) + line(suit === 1 ? 'M-6,22V-10M0,30V-16M6,22V-10' : 'M-6,-14V16M0,-24V20M6,-14V16', ink(suit), 1.6))
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('deco', suit, x, y, 44, { fill: ink(suit) }, turn) + at(x, y, line(suit === 1 ? 'M-4.500,8V-5M0,12V-7M4.500,8V-5' : 'M-4.500,-6V7M0,-12V9M4.500,-6V7', PALE, 1.1), 1, turn), { dx: 42, dy: 110 })
          : court(rank, suit)) +
      twice('index', lineText(RANKS[rank], { x: 28, y: 53, h: 38, sx: rank === 9 ? 0.66 : 0.74, track: 24, strokes: [[ink(suit), 18]] }) + line('M14,59.500H42', ink(suit), 1.4) + pip('deco', suit, 28, 78, 27, { fill: ink(suit) }))),
    back: () => card({ fill: NAVY, defs: defs + shade('night', [[0, '#0b1c30'], [0.5, '#1d4a63'], [1, '#0b1c30']], [0, 0, 0, 350]), edge: '#0b1c30' },
      rect(0, 0, 250, 350, { fill: 'url(#night)' }) + `<clipPath id="half"><path d="M0,0H250V175H0Z"/></clipPath>` +
      twice('city', group(
        at(125, 175, path(rays(18, 260, 0.5, 180, 360), { fill: '#e39a68', opacity: 0.32 })) + circle(125, 92, 46, { fill: 'none', stroke: 'url(#copper)', 'stroke-width': 2 }) + circle(125, 92, 41, { fill: 'none', stroke: 'url(#copper)', 'stroke-width': 0.9 }) +
        at(125, 175, mirror(at(-88, 0, towers.J('#5f7d90', '#466377', '#0b1c30'), 0.66) + at(-52, 0, towers.K('#8fa7b6', '#64808f', '#0b1c30'), 0.62)) + towers.Q(STEEL, '#8ea3b1', '#0b1c30')) + cloud(64, 84, 0.72, '#1d4a63', '#cbd6dd') + cloud(190, 66, 0.72, '#1d4a63', '#cbd6dd') + cloud(182, 120, 0.5, '#1d4a63', '#cbd6dd'), { 'clip-path': 'url(#half)' })) +
      rect(0, 168, 250, 14, { fill: '#0b1c30' }) + line('M0,170H250M0,180H250', 'url(#copper)', 1.6) + range(12, i => path(`M${15 + i * 20},171.500l3.500,3.500l-3.500,3.500l-3.500,-3.500Z`, { fill: '#eda877' })).join('') +
      rect(5, 5, 240, 340, { rx: 12, fill: 'none', stroke: PALE, 'stroke-width': 9 }) + rect(12.500, 12.500, 225, 325, { rx: 4, fill: 'none', stroke: 'url(#copper)', 'stroke-width': 3 }) + rect(18, 18, 214, 314, { rx: 2, fill: 'none', stroke: '#cbd6dd', 'stroke-width': 0.9 })),
  };
})();

export default { id: 'deco', name: 'Art deco', sets: [jazz, skyline] };
