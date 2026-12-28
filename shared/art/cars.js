// Classic and vintage cars: three sets.

import {
  RANKS, isRed, card, twice, mirror, spin, range, shade, glow, pattern, pip, spots, corner, text, path, line,
  circle, ellipse, rect, group, at, polar, rays,
} from './kit.js';

const chrome = (id = 'chrome', box = [0, 0, 250, 350]) => shade(id, ['#fbfcfd', '#aab3bd', '#eef1f4', '#7f8a96', '#dfe5ea', '#f9fbfc', '#98a2ad', '#e6ebef'], box);
const CHROME = 'url(#chrome)';

// ---------- 1. Concours: coachbuilt cars of the 1930s ----------

const concours = (() => {
  const INK = '#1c1719';
  const RED = '#96161f';
  const BRASS = '#b48a3c';
  const ink = suit => (isRed(suit) ? RED : INK);
  const PAINT = [
    { body: '#23262e', dark: '#0f1116', light: '#5b6373', trim: '#d9c9a3' },
    { body: '#a31c26', dark: '#5f0c14', light: '#d9626a', trim: '#f1dfb9' },
    { body: '#1f3a4d', dark: '#0d1f2c', light: '#5d8199', trim: '#d9c9a3' },
    { body: '#7d1220', dark: '#430810', light: '#bd5560', trim: '#ead8b0' },
  ];
  const wheel = (x, y, r = 17) => at(x, y, circle(0, 0, r, { fill: '#191719' }) + circle(0, 0, r * 0.78, { fill: '#f7f2e6' }) + circle(0, 0, r * 0.6, { fill: '#2b2a2d' }) +
    line(range(12, i => `M0,0L${polar(r * 0.58, i * 30 + 8)}`).join(''), '#dfe3e6', 0.9) + circle(0, 0, r * 0.6, { fill: 'none', stroke: '#dfe3e6', 'stroke-width': 1.4 }) + circle(0, 0, r * 0.2, { fill: '#f4f6f7', stroke: INK, 'stroke-width': 0.6 }));

  // Side view facing left, 192 long, standing on y = 0.
  const car = (kind, p) => {
    const o = { stroke: p.dark, 'stroke-width': 1.1, 'stroke-linejoin': 'round' };
    const glass = { fill: '#cfdde0', ...o };
    const cabin = {
      J: line('M92,-46L103,-65', p.dark, 2.6) + line('M92,-46L103,-65', '#e9eef0', 1.2) + path('M118,-42C122,-52 130,-54 136,-50L140,-40Z', { fill: '#b98a55', ...o }) +
        path('M138,-42C146,-51 162,-50 168,-38Z', { fill: p.trim, ...o }) + line('M104,-46L112,-56', p.dark, 2) + line('M108,-60L116,-52', INK, 2.2),
      Q: path('M86,-45C94,-62 106,-70 124,-69C150,-67 172,-46 187,-16L120,-30Z', { fill: p.body, ...o }) + path('M95,-46C101,-58 107,-63 114,-63.500L114,-45Z', glass) + path('M119,-63.500C134,-63 144,-56 151,-45L119,-44Z', glass) +
        line('M124,-69C150,-67 172,-46 187,-16', p.light, 1.4),
      K: path('M84,-45L91,-70C94,-75 100,-76 108,-76H152C164,-76 170,-68 172,-54L174,-24H84Z', { fill: p.dark, ...o }) + path('M91,-47L96.500,-67H108V-47Z', glass) + path('M112,-67H132V-47H112Z', glass) + path('M136,-67H152C158,-66 161,-60 162,-47H136Z', glass) +
        line('M84,-44H174', p.trim, 1.4) + line('M110,-46V-14M134,-46V-14', p.dark, 1),
    }[kind];
    const tail = kind === 'K' ? path('M172,-40H186V-16H172Z', { fill: '#8a5a30', ...o }) + line('M176,-40V-16M182,-40V-16', '#e2c78c', 1.1) : '';
    const deck = kind === 'K' ? 'M24,-14V-43C46,-47 70,-48 90,-46L172,-46C176,-36 178,-24 178,-12H24Z' : 'M24,-14V-43C46,-47 70,-47 92,-46C102,-42 112,-41 124,-42C152,-45 180,-34 189,-12H24Z';
    const frontWing = 'M3,-15C3,-36 19,-46 37,-45C58,-43 66,-20 86,-11H118V-5H80C66,-8 58,-19 53,-26C46,-36 25,-36 17,-21L12,-12C8,-9 4,-11 3,-15Z';
    const rearWing = kind === 'Q'
      ? 'M112,-5C118,-32 136,-45 154,-43C174,-41 188,-24 194,-5C184,-2 124,-2 112,-5Z'
      : 'M112,-5C116,-30 134,-45 152,-44C173,-43 187,-27 193,-8C187,-5 180,-8 174,-15C168,-33 139,-36 131,-15C129,-8 124,-5 112,-5Z';
    return ellipse(98, 1, 98, 3.4, { fill: '#0004' }) + tail + cabin + path(deck, { fill: p.body, ...o }) +
      line('M27,-40C48,-44 70,-44 90,-43', p.light, 1.3) + range(6, i => line(`M${58 + i * 4.500},-36L${56 + i * 4.500},-22`, p.dark, 1.2)).join('') +
      (kind === 'K' ? '' : range(3, i => line(`M${40 + i * 7},-30C${46 + i * 7},-30 ${48 + i * 7},-24 ${50 + i * 7},-12`, '#e8ecef', 2.6)).join('')) +
      line(kind === 'J' ? 'M92,-28C112,-32 150,-32 172,-26' : 'M92,-30H168', p.trim, 1.2) + line('M124,-34H130', '#eef1f3', 1.8) +
      wheel(35, -17) + wheel(153, -17) + (kind === 'K' ? at(84, -27, circle(0, 0, 14, { fill: '#191719' }) + circle(0, 0, 10, { fill: p.body, stroke: p.trim, 'stroke-width': 1.4 })) : '') +
      path(frontWing, { fill: p.body, ...o }) + path(rearWing, { fill: p.body, ...o }) +
      line('M8,-24C13,-36 24,-41 37,-40', p.light, 1.5) + line(kind === 'Q' ? 'M122,-14C128,-32 140,-39 154,-38' : 'M121,-14C126,-30 138,-39 152,-39', p.light, 1.5) + line('M84,-8H116', '#e8ecef', 1.6) +
      path('M20,-13V-45C21,-49 26,-49 27,-45V-13Z', { fill: '#eef1f3', stroke: INK, 'stroke-width': 0.9 }) + line('M23.500,-15V-44', '#6e7780', 0.8) +
      path('M22,-48C26,-54 32,-55 36,-54C32,-51 28,-49 25,-47Z', { fill: '#eef1f3', stroke: INK, 'stroke-width': 0.7 }) +
      path('M6,-36C6,-43 15,-44 24,-38L23,-34C15,-29 6,-30 6,-36Z', { fill: '#eef1f3', stroke: INK, 'stroke-width': 0.9 }) + ellipse(7.500, -36, 2.4, 5, { fill: '#fff4cf', stroke: INK, 'stroke-width': 0.8 }) +
      line('M1,-12H14M1,-8H14', '#d3d9de', 2);
  };

  const court = (rank, suit) => {
    const letter = RANKS[rank];
    const p = PAINT[suit];
    const sky = isRed(suit) ? '#f0d3b0' : '#d9dccf';
    const scene = {
      // A seafront villa, a formal garden, a grand hotel.
      J: path('M0,-26C30,-44 54,-40 80,-52C100,-60 122,-46 140,-50V0H0Z', { fill: '#a9b29a' }) + path('M0,-14C40,-26 90,-20 140,-30V0H0Z', { fill: '#8b9880' }) + [[22, 0], [34, 4], [112, -2]].map(([x, y]) => path(`M${x},${-20 + y}C${x - 7},${-40 + y} ${x - 4},${-66 + y} ${x},${-74 + y}C${x + 4},${-66 + y} ${x + 7},${-40 + y} ${x},${-20 + y}Z`, { fill: '#5b6d55' })).join(''),
      Q: rect(0, -22, 140, 22, { fill: '#8b9880' }) + path('M44,-22V-62C44,-78 96,-78 96,-62V-22H88V-58C88,-68 52,-68 52,-58V-22Z', { fill: '#fbf4e4', stroke: BRASS, 'stroke-width': 0.8 }) + [14, 30, 110, 126].map(x => circle(x, -34, 11, { fill: '#5b6d55' }) + rect(x - 1.500, -24, 3, 10, { fill: '#5e4a33' })).join(''),
      K: path('M12,0V-62H36V-80H104V-62H128V0Z', { fill: '#fbf4e4', stroke: BRASS, 'stroke-width': 0.9 }) + path('M34,-80L70,-100L106,-80Z', { fill: '#c7a968', stroke: BRASS, 'stroke-width': 0.8 }) + range(8, i => rect(18 + i * 13.8, -56, 7, 14, { fill: '#8a7a5c' })).join('') + range(5, i => rect(42 + i * 12.500, -75, 6, 10, { fill: '#8a7a5c' })).join(''),
    }[letter];
    return `<clipPath id="half"><path d="M0,0H250V175H0Z"/></clipPath><clipPath id="arch"><path d="M55,175V78C55,-2 195,-2 195,78V175Z"/></clipPath>` +
      twice('court', group(
        path('M55,175V78C55,-2 195,-2 195,78V175Z', { fill: sky }) +
        group(at(125, 92, path(rays(28, 170, 0.5), { fill: '#fff8e6', opacity: 0.55 })) + circle(125, 66, 27, { fill: isRed(suit) ? '#d9775a' : '#e2b45f' }) + at(55, 150, scene) + rect(50, 148, 150, 30, { fill: '#c9b98f' }), { 'clip-path': 'url(#arch)' }) +
        path('M55,175V78C55,-2 195,-2 195,78V175Z', { stroke: BRASS, 'stroke-width': 2.4 }) + path('M50,175V78C50,-9 200,-9 200,78V175', { stroke: INK, 'stroke-width': 0.8 }) +
        at(27, 168, car(letter, p), 1.02), { 'clip-path': 'url(#half)' })) +
      rect(0, 169, 250, 12, { fill: '#3a3634' }) + line('M6,175H246', '#f3e9d2', 1.8, { 'stroke-dasharray': '14 10', 'stroke-linecap': 'butt' });
  };

  const badge = (x, y, s, suit) => at(x, y, path('M-14,-4C-34,-16 -62,-18 -88,-12C-74,-4 -76,-2 -66,0C-70,4 -60,8 -52,8C-50,13 -32,14 -14,10ZM14,-4C34,-16 62,-18 88,-12C74,-4 76,-2 66,0C70,4 60,8 52,8C50,13 32,14 14,10Z', { fill: CHROME, stroke: INK, 'stroke-width': 1 }) +
    line('M-24,-4C-42,-10 -58,-12 -76,-10M-24,2C-40,0 -52,-1 -62,1M24,-4C42,-10 58,-12 76,-10M24,2C40,0 52,-1 62,1', '#6e7780', 0.9) + circle(0, 0, 24, { fill: CHROME, stroke: INK, 'stroke-width': 1 }) + circle(0, 0, 19.500, { fill: isRed(suit) ? RED : '#22262f' }) + pip('classic', suit, 0, 0, 25, { fill: '#fdf6e4' }), s);

  return {
    id: 'concours',
    name: 'Concours',
    note: '1930s coachwork: a roadster for the jack, a teardrop coupé for the queen, a limousine for the king.',
    face: (rank, suit) => card({ fill: '#fbf5e7', defs: chrome(), edge: '#a08a5e' },
      (rank === 0
        ? circle(125, 175, 98, { fill: 'none', stroke: BRASS, 'stroke-width': 1.6 }) + at(125, 175, spin(48, i => line(`M0,-98V${i % 4 ? -92 : -86}`, BRASS, i % 4 ? 0.9 : 1.8)) + path(rays(24, 82, 0.5), { fill: BRASS, opacity: 0.18 })) + badge(125, 175, 1.32, suit) + text('century', 'CONCOURS', { x: 125, y: 125, h: 10, track: 26, fill: INK }) + text('century', 'GRAND TOURING', { x: 125, y: 236, h: 8, track: 22, fill: INK })
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('classic', suit, x, y, 42, { fill: ink(suit) }, turn), { dx: 42, dy: 112 })
          : court(rank, suit)) +
      twice('index', corner('bookman', rank, suit, { fill: ink(suit), sx: 0.76 }))),

    // The front of the car, head on.
    back: () => card({ fill: '#5a0d17', defs: chrome() + shade('paint', ['#c2434f', '#8f1a27', '#5a0d17', '#3c070e'], [125, 90, 125, 330]) + glow('sky', ['#7d1a26', '#4a0a13', '#2d050b'], 125, 130, 230) + chrome('lamp', [60, 150, 120, 230]) + glow('lens', ['#fffdf0', '#fbe9b0', '#d8b765'], 0, -4, 34), edge: '#3c070e' },
      rect(0, 0, 250, 350, { fill: 'url(#sky)' }) + at(125, 128, path(rays(40, 260, 0.5), { fill: '#a32a37', opacity: 0.28 })) +
      at(125, 0,
        mirror(path('M30,196C46,150 84,140 104,168C122,194 122,240 118,292H66C66,250 52,232 30,232Z', { fill: 'url(#paint)', stroke: '#2a0409', 'stroke-width': 1.6 }) + line('M52,176C68,156 92,156 104,186', '#e79aa2', 2.2) + path('M74,292V262C78,250 104,250 108,262V292Z', { fill: '#120d0e' }) + line('M80,292V262M88,292V258M96,292V258M103,292V262', '#2e2a2b', 2)) +
        path('M-52,150C-44,104 -26,92 0,90C26,92 44,104 52,150V290H-52Z', { fill: 'url(#paint)', stroke: '#2a0409', 'stroke-width': 1.6 }) +
        path('M-37,288L-41,138C-38,112 -18,106 0,96C18,106 38,112 41,138L37,288Z', { fill: CHROME, stroke: '#23262b', 'stroke-width': 1.4 }) +
        path('M-29,280L-33,142C-30,124 -14,119 0,111C14,119 30,124 33,142L29,280Z', { fill: '#16181c' }) +
        range(11, i => { const x = (i - 5) * 5.4; const top = 118 + Math.abs(i - 5) * 4; return line(`M${x},${top}L${x * 0.88},279`, '#c9d0d6', 2); }).join('') + line('M0,112V281', '#f4f6f8', 3.4) +
        path('M0,72C-6,78 -5,88 -3,97H3C5,88 6,78 0,72Z', { fill: CHROME, stroke: '#23262b', 'stroke-width': 0.9 }) + mirror(path('M3,82C14,70 32,66 46,68C38,74 36,77 28,79C28,83 14,88 4,89Z', { fill: CHROME, stroke: '#23262b', 'stroke-width': 0.9 })) +
        circle(0, 125, 9, { fill: '#8f1a27', stroke: '#e8ecef', 'stroke-width': 2 }) + pip('classic', 0, 0, 125, 10, { fill: '#fdf6e4' }) +
        mirror(line('M44,196H66', '#dfe5ea', 5) + at(70, 188, circle(0, 0, 27, { fill: CHROME, stroke: '#23262b', 'stroke-width': 1.4 }) + circle(0, 0, 21.500, { fill: 'url(#lens)', stroke: '#6e7780', 'stroke-width': 1 }) + line('M-13,-14V14M-6.500,-19V19M0,-21V21M6.500,-19V19M13,-14V14', '#b08d3f', 0.8) + path('M-13,-9C-9,-15 -3,-17 3,-16C-3,-13 -8,-9 -10,-4Z', { fill: '#fff' })) + at(58, 238, circle(0, 0, 11, { fill: CHROME, stroke: '#23262b', 'stroke-width': 1 }) + circle(0, 0, 7.500, { fill: '#f6e3a4' }))) +
        path('M-112,286C-60,272 60,272 112,286C116,290 116,296 112,298C60,284 -60,284 -112,298C-116,296 -116,290 -112,286Z', { fill: CHROME, stroke: '#23262b', 'stroke-width': 1.2 }) + path('M-104,304C-56,291 56,291 104,304C106,308 106,311 104,313C56,300 -56,300 -104,313C-106,311 -106,308 -104,304Z', { fill: CHROME, stroke: '#23262b', 'stroke-width': 1 })) +
      rect(6, 6, 238, 338, { rx: 11, fill: 'none', stroke: '#fbf5e7', 'stroke-width': 9 }) + rect(14, 14, 222, 322, { rx: 6, fill: 'none', stroke: '#d8b765', 'stroke-width': 1.4 })),
  };
})();

// ---------- 2. Fins & Chrome: the 1950s ----------

const fins = (() => {
  const TEAL = '#0e3b44';
  const CORAL = '#e0393e';
  const AQUA = '#59c3bd';
  const CREAM = '#fff8ea';
  const ink = suit => (isRed(suit) ? CORAL : TEAL);
  const PAINT = [['#177c86', CREAM, '#0b4149'], ['#e8545a', CREAM, '#7c1c22'], ['#26454e', '#8fdad3', '#0d2228'], ['#f08a7d', CREAM, '#8c332b']];
  const star = (r, n = 8) => spin(n, i => path(`M0,0L${r * 0.07},${-r * 0.2}L0,${i % 2 ? -r * 0.62 : -r}L${-r * 0.07},${-r * 0.2}Z`, {}).replace(' fill="none"', ''));
  const boomerang = 'M-26,-14C-10,-20 6,-12 24,14C28,20 20,24 14,19C2,8 -8,4 -24,4C-34,4 -36,-10 -26,-14Z';
  const wheel = (x, r = 13.500) => at(x, -r, circle(0, 0, r, { fill: '#1b1c20' }) + circle(0, 0, r * 0.8, { fill: '#fffdf6' }) + circle(0, 0, r * 0.52, { fill: '#c5ced6', stroke: '#5f6a74', 'stroke-width': 0.8 }) + spin(6, () => line('M0,0V-5.500', '#5f6a74', 0.8)) + circle(0, 0, 2.4, { fill: CORAL }));

  // Side view facing left, 206 long.
  const car = (kind, [body, second, dark]) => {
    const o = { stroke: dark, 'stroke-width': 1.1, 'stroke-linejoin': 'round' };
    const glass = { fill: '#d6eef0', ...o };
    const fin = { J: [-50, 192], Q: [-56, 196], K: [-68, 203] }[kind];
    const top = {
      J: path('M82,-39L98,-58L101,-57L92,-39Z', glass) + path('M112,-39C112,-48 118,-50 124,-48V-39ZM132,-39C132,-48 138,-50 144,-48V-39Z', { fill: CORAL, ...o }) + path('M146,-40C152,-46 166,-46 172,-41Z', { fill: second, ...o }) + line('M100,-40L108,-50', '#1b1c20', 1.6) + line('M105,-54L112,-46', '#1b1c20', 1.8),
      Q: path('M80,-39L98,-60C106,-65 136,-65 146,-60L164,-40Z', { fill: second, ...o }) + path('M88,-40L102,-57C108,-59.500 116,-60 120,-60V-40Z', glass) + path('M124,-60C132,-60 138,-59 142,-57L155,-40H124Z', glass),
      K: path('M78,-39L96,-62C106,-67 140,-67 152,-62L168,-40Z', { fill: second, ...o }) + path('M86,-40L100,-58C106,-61 112,-62 116,-62V-40Z', glass) + path('M120,-62H138V-40H120Z', glass) + path('M142,-61.500C146,-61 148,-60 150,-58L159,-40H142Z', glass),
    }[kind];
    return ellipse(104, 1, 104, 3, { fill: '#0003' }) + top +
      path(`M5,-15C2,-24 4,-33 12,-36C34,-40 60,-41 82,-41H138C160,-41 178,${fin[0] + 6} ${fin[1]},${fin[0]}C${fin[1] + 3},${fin[0]} ${fin[1] + 2},${fin[0] + 10} ${fin[1] - 2},-34C204,-30 206,-20 204,-13C190,-8 20,-8 5,-15Z`, { fill: body, ...o }) +
      path(`M10,-26C50,-30 92,-30 116,-26L128,-14C150,-14 176,-15 203,-16C203,-22 202,-27 198,-31C170,-32 140,-34 120,-34C90,-35 40,-34 10,-31Z`, { fill: second, ...o, 'stroke-width': 0.8 }) +
      line('M8,-28C50,-32 94,-32 118,-28L130,-15', '#fff', 2.6) + line('M8,-28C50,-32 94,-32 118,-28L130,-15', '#7e8993', 0.9) + line(`M140,-37C164,-38 180,${fin[0] + 10} ${fin[1] - 3},${fin[0] + 5}`, '#fff', 1.3) +
      path(`M${fin[1] - 5},-36C${fin[1] + 1},-40 ${fin[1] + 8},-40 ${fin[1] + 12},-37C${fin[1] + 8},-34 ${fin[1] + 1},-33 ${fin[1] - 5},-36Z`, { fill: '#ff3b2f', ...o, 'stroke-width': 0.8 }) + (kind === 'K' ? path(`M${fin[1] - 5},-44C${fin[1] + 1},-48 ${fin[1] + 6},-48 ${fin[1] + 10},-45C${fin[1] + 6},-42 ${fin[1] + 1},-41 ${fin[1] - 5},-44Z`, { fill: '#ff3b2f', ...o, 'stroke-width': 0.8 }) : '') +
      path('M29,-11C29,-30 59,-30 59,-11Z', { fill: '#14161a' }) + wheel(44) + wheel(158) + path('M138,-14C140,-29 176,-29 180,-15L180,-11H138Z', { fill: body, ...o }) + line('M141,-15C144,-26 173,-26 177,-16', '#fff', 1) +
      circle(10, -31, 4.6, { fill: '#fff9dc', stroke: '#5f6a74', 'stroke-width': 1.4 }) + path('M1,-17C1,-22 14,-22 24,-18L23,-12C14,-9 1,-10 1,-17Z', { fill: '#e4e9ed', stroke: '#5f6a74', 'stroke-width': 1 }) + path('M186,-18C196,-21 207,-20 207,-16C207,-11 196,-10 186,-12Z', { fill: '#e4e9ed', stroke: '#5f6a74', 'stroke-width': 1 }) +
      line('M106,-38V-14M106,-36', dark, 0.8) + line('M112,-36H118', '#fff', 1.6);
  };

  const sign = (letter, suit) => {
    const light = { fill: CREAM, stroke: TEAL, 'stroke-width': 1.2 };
    // Roadside signs: a diner arrow, a drive-in star, a motel crown.
    return {
      J: line('M34,80V-20M20,80V-20', TEAL, 3) + path('M52,-34H-26V-50L-60,-16L-26,18V2H52Z', { fill: isRed(suit) ? '#f6b84b' : CORAL, stroke: TEAL, 'stroke-width': 1.6 }) + range(8, i => circle(-24 + i * 10, -29, 1.8, { fill: CREAM })).join('') + range(8, i => circle(-24 + i * 10, -3, 1.8, { fill: CREAM })).join('') + pip('classic', suit, 8, -16, 22, light),
      Q: line('M0,80V0', TEAL, 3.4) + group(star(66, 16), { fill: isRed(suit) ? AQUA : '#f6b84b', transform: 'translate(0 -14)' }) + circle(0, -14, 24, { fill: isRed(suit) ? CORAL : TEAL, stroke: CREAM, 'stroke-width': 3 }) + pip('classic', suit, 0, -14, 28, { fill: CREAM }),
      K: line('M-24,80V-10M24,80V-10', TEAL, 3) + path('M-54,12L-60,-36L-34,-16L-20,-52L0,-20L20,-52L34,-16L60,-36L54,12Z', { fill: '#f6b84b', stroke: TEAL, 'stroke-width': 1.6 }) + [[-60, -39], [-20, -55], [20, -55], [60, -39]].map(([x, y]) => circle(x, y, 4.4, { fill: CORAL, stroke: TEAL, 'stroke-width': 1.2 })).join('') + rect(-58, 6, 116, 14, { rx: 7, fill: CREAM, stroke: TEAL, 'stroke-width': 1.4 }) + range(9, i => circle(-46 + i * 11.500, 13, 2, { fill: CORAL })).join('') + pip('classic', suit, 0, -6, 23, light),
    }[letter];
  };
  const court = (rank, suit) => `<clipPath id="half"><path d="M0,0H250V175H0Z"/></clipPath>` +
    twice('court', group(
      rect(58, 14, 134, 170, { rx: 24, fill: isRed(suit) ? '#bfe9e4' : '#ffd9cc' }) +
      at(125, 73, sign(RANKS[rank], suit), 0.9) + group(star(9), { fill: CORAL, transform: 'translate(72 34)' }) + group(star(6), { fill: TEAL, transform: 'translate(180 112)' }) +
      at(20, 168, car(RANKS[rank], PAINT[suit]), 1.015), { 'clip-path': 'url(#half)' })) +
    range(2, r => range(25, i => rect(i * 10, 169 + r * 6, 10, 6, { fill: (i + r) % 2 ? CREAM : TEAL })).join('')).join('');

  // The back of the car: two tail fins and bullet lights.
  const rear = mirror(
    path('M0,-34C30,-34 52,-32 66,-28L78,-74C82,-80 88,-78 89,-72L95,-22C98,0 97,18 92,26H0Z', { fill: CORAL, stroke: '#6d161b', 'stroke-width': 1.6 }) + path('M78,-74C80,-50 78,-20 72,-4C84,-8 92,-14 95,-22L89,-72C88,-78 82,-80 78,-74Z', { fill: '#a8242a' }) + line('M80,-70L70,-30', '#ffc3bd', 1.8) +
    at(83, -34, ellipse(0, 0, 9, 10, { fill: CHROME, stroke: '#3b444c', 'stroke-width': 1 }) + circle(0, 0, 6.500, { fill: '#ff2d20' }) + circle(-2, -2.500, 2, { fill: '#ffd2c4' })) + at(84, -13, ellipse(0, 0, 9, 10, { fill: CHROME, stroke: '#3b444c', 'stroke-width': 1 }) + circle(0, 0, 6.500, { fill: '#ff2d20' }) + circle(-2, -2.500, 2, { fill: '#ffd2c4' })) +
    path('M0,8C40,8 74,6 98,0C104,4 104,20 99,28C74,32 40,34 0,34Z', { fill: CHROME, stroke: '#3b444c', 'stroke-width': 1.2 }) + at(64, 20, circle(0, 0, 9, { fill: '#3b444c' }) + circle(0, 0, 6, { fill: '#ff6a4d' }))) +
    path('M-46,-34L-34,-62C-20,-68 20,-68 34,-62L46,-34Z', { fill: '#fff8ea', stroke: '#6d161b', 'stroke-width': 1.4 }) + path('M-37,-36L-28,-57C-16,-61 16,-61 28,-57L37,-36Z', { fill: '#bfe3e6', stroke: '#6d161b', 'stroke-width': 1 }) + line('M-20,-40L-14,-55M-12,-40L-6,-55', '#fff', 2) +
    rect(-22, 12, 44, 17, { rx: 2, fill: TEAL, stroke: CREAM, 'stroke-width': 1.4 }) + text('narrow', 'ACE 57', { x: 0, y: 25, h: 9, track: 8, fill: '#ffd978' }) + path('M-20,-22L0,-10L20,-22L16,-24L0,-15L-16,-24Z', { fill: CHROME, stroke: '#3b444c', 'stroke-width': 0.8 });

  return {
    id: 'fins',
    name: 'Fins & Chrome',
    note: '1950s boulevard cruisers under diner, drive-in and motel signs, in aqua, coral and cream.',
    face: (rank, suit) => card({ fill: '#fffaf0', defs: chrome(), edge: '#7fb9b5' },
      (rank === 0
        ? at(125, 175, group(star(108, 16), { fill: isRed(suit) ? AQUA : '#f6b84b' }) + circle(0, 0, 52, { fill: ink(suit) }) + circle(0, 0, 46, { fill: 'none', stroke: CREAM, 'stroke-width': 2 }) + pip('classic', suit, 0, 0, 60, { fill: CREAM }))
        : rank < 10
          ? spots(rank, (x, y, turn) => at(x, y, group(star(31), { fill: isRed(suit) ? '#8fdad3' : '#fbc27a' })) + pip('classic', suit, x, y, 37, { fill: ink(suit) }, turn), { dx: 42, dy: 112 })
          : court(rank, suit)) +
      twice('index', corner('bookmanItalic', rank, suit, { fill: ink(suit), sx: 0.74 }))),
    back: () => card({ fill: AQUA, defs: chrome() + pattern('atomic', 78, 78,
      group(star(15), { fill: '#fff8ea', transform: 'translate(20 20)' }) + at(58, 56, path(boomerang, { fill: '#2b9d99' }), 0.62, 20) + circle(58, 16, 3, { fill: CORAL }) + circle(18, 60, 3, { fill: '#f6b84b' }) + at(39, 38, path(boomerang, { fill: '#8fdad3' }), 0.4, 200)), edge: '#2b9d99' },
      rect(0, 0, 250, 350, { fill: 'url(#atomic)' }) +
      `<clipPath id="half"><path d="M0,0H250V175H0Z"/></clipPath>` + twice('rear', group(at(125, 131, group(star(118, 24), { fill: '#fff8ea', opacity: 0.9, transform: 'translate(0 -6)' }) + rear), { 'clip-path': 'url(#half)' })) +
      rect(0, 167, 250, 16, { fill: TEAL }) + line('M0,167H250M0,183H250', CHROME, 2) + range(9, i => circle(21 + i * 26, 175, 3.4, { fill: i % 2 ? CORAL : '#f6b84b' })).join('') +
      rect(5, 5, 240, 340, { rx: 12, fill: 'none', stroke: '#fff8ea', 'stroke-width': 9 }) + rect(12, 12, 226, 326, { rx: 7, fill: 'none', stroke: CORAL, 'stroke-width': 2.4 })),
  };
})();

// ---------- 3. Grand Prix: 1960s racing ----------

const racing = (() => {
  const GREEN = '#0d3b2a';
  const INK = '#17201c';
  const RED = '#c61d27';
  const CREAM = '#fbf7ea';
  const ink = suit => (isRed(suit) ? RED : INK);
  const PAINT = [
    { body: '#14553c', dark: '#07271b', light: '#3f8d6d', stripe: '#f4e9c9' },
    { body: '#cc1f2a', dark: '#6b0a11', light: '#f0757c', stripe: '#fdf6e3' },
    { body: '#1d3f7a', dark: '#0b1d3e', light: '#5f86c6', stripe: '#fdf6e3' },
    { body: '#e2552a', dark: '#7d2510', light: '#f79b77', stripe: '#1c2f5c' },
  ];
  const roundel = (x, y, r, letter) => circle(x, y, r, { fill: '#fffdf6', stroke: INK, 'stroke-width': 1.4 }) + text('narrow', letter, { x, y: y + r * 0.56, h: r * 1.12, fill: INK });
  const tyre = (x, y, w, h) => rect(x - w / 2, y - h / 2, w, h, { rx: 4.500, fill: '#1a1b1d' }) + line(range(5, i => `M${x - w / 2 + 2},${y - h / 2 + 7 + i * ((h - 14) / 4)}h${w - 4}`).join(''), '#3a3c40', 1.2);
  const driver = (x, y) => circle(x, y, 10.500, { fill: '#fdf6e3', stroke: INK, 'stroke-width': 1.2 }) + path(`M${x - 9},${y - 4}C${x - 5},${y - 10} ${x + 5},${y - 10} ${x + 9},${y - 4}L${x + 7},${y - 1}C${x + 3},${y - 5} ${x - 3},${y - 5} ${x - 7},${y - 1}Z`, { fill: '#2a4b57' });

  // From above, nose at the top, 284 long.
  const car = (letter, p) => {
    const o = { stroke: p.dark, 'stroke-width': 1.4, 'stroke-linejoin': 'round' };
    if (letter === 'J') {
      return mirror(line('M14,-98L52,-86M16,-70L52,-84M22,64L52,84M20,96L52,88', '#8d969c', 2.6) + tyre(58, -85, 20, 44) + tyre(58, 86, 26, 54)) +
        path('M0,-142C13,-142 19,-122 21,-92C26,-42 29,0 29,38C29,82 21,122 10,140H-10C-21,122 -29,82 -29,38C-29,0 -26,-42 -21,-92C-19,-122 -13,-142 0,-142Z', { fill: p.body, ...o }) +
        ellipse(0, -136, 7.500, 4, { fill: INK }) + path('M-5,-128H5L7,-22H-7Z', { fill: p.stripe }) + line('M-15,-108C-19,-62 -22,-30 -22,4', p.light, 2) +
        path('M-19,-14C-14,-26 14,-26 19,-14L20,22C12,34 -12,34 -20,22Z', { fill: '#101314', ...o }) + path('M-20,-14C-13,-30 13,-30 20,-14C12,-20 -12,-20 -20,-14Z', { fill: '#cfe3e6', ...o }) + circle(0, -8, 7, { fill: 'none', stroke: '#8a5a30', 'stroke-width': 2.4 }) + driver(0, 11) +
        rect(-15, 38, 30, 50, { rx: 3, fill: '#33383b', ...o }) + mirror(range(4, i => circle(7.500, 45 + i * 11.500, 4.4, { fill: '#e4e9ed', stroke: INK, 'stroke-width': 1 }) + circle(7.500, 45 + i * 11.500, 2.2, { fill: INK })).join('') + line('M17,46C24,60 22,100 17,136', '#d7dde1', 4.4) + line('M17,46C24,60 22,100 17,136', '#7c868d', 1.2)) + roundel(0, -62, 15, letter);
    }
    if (letter === 'Q') {
      return mirror(tyre(49, -86, 16, 42) + tyre(51, 80, 18, 46)) +
        path('M0,-142C28,-142 46,-130 52,-106C56,-88 53,-66 48,-46C46,-20 46,8 48,28C57,44 59,72 56,98C53,124 40,140 0,141C-40,140 -53,124 -56,98C-59,72 -57,44 -48,28C-46,8 -46,-20 -48,-46C-53,-66 -56,-88 -52,-106C-46,-130 -28,-142 0,-142Z', { fill: p.body, ...o }) +
        mirror(rect(4, -141, 9, 282, { fill: p.stripe }) + ellipse(35, -116, 9, 12, { fill: '#fff8dc', stroke: p.dark, 'stroke-width': 1.2, transform: 'rotate(-18 35 -116)' }) + line('M46,-104C49,-88 47,-68 43,-50M50,48C52,66 51,86 48,102', p.light, 2) + path('M24,-60l12,-3v3l-12,5ZM24,-52l12,-3v3l-12,5Z', { fill: p.dark })) +
        ellipse(0, -138, 17, 4.500, { fill: INK }) + path('M-39,-28C-26,-46 26,-46 39,-28L31,-4H-31Z', { fill: '#bcd6da', ...o }) + path('M-31,-4H31L33,40H-33Z', { fill: p.body, ...o }) + mirror(rect(4, -4, 9, 44, { fill: p.stripe }) + path('M42,-24L35,-4L37,34L44,24Z', { fill: '#bcd6da', ...o })) + path('M-33,40H33L25,92C14,97 -14,97 -25,92Z', { fill: '#2b3a40', ...o }) + range(6, i => line(`M${-29 + i * 1.300},${48 + i * 7.500}H${29 - i * 1.300}`, '#93aab2', 1.6)).join('') + mirror(circle(44, 124, 5, { fill: '#ff5140', stroke: p.dark, 'stroke-width': 1 })) + line('M-24,-10L4,-22M2,-9L26,-22', INK, 1.4) + roundel(0, -86, 21, letter) + line('M-10,142V137M10,142V137', '#d7dde1', 4.4);
    }
    return mirror(tyre(56, -88, 16, 44) + tyre(58, 86, 20, 50)) +
      path('M0,-143C34,-143 58,-136 63,-112C66,-92 63,-60 56,-42C51,-24 51,-2 55,16C64,32 67,64 65,102C63,128 58,141 50,143H-50C-58,141 -63,128 -65,102C-67,64 -64,32 -55,16C-51,-2 -51,-24 -56,-42C-63,-60 -66,-92 -63,-112C-58,-136 -34,-143 0,-143Z', { fill: p.body, ...o }) +
      path('M-14,-143H14L11,-40H-11ZM-12,58H12L15,143H-15Z', { fill: p.stripe }) + mirror(path('M34,-130C46,-128 54,-118 55,-104L42,-106C38,-114 34,-122 34,-130Z', { fill: '#fff8dc', stroke: p.dark, 'stroke-width': 1.2 }) + path('M18,-122H30L33,-104H20Z', { fill: INK }) + path('M46,12C54,22 58,36 58,52L46,46Z', { fill: INK }) + line('M57,-96C59,-78 57,-60 52,-46M60,68C61,84 60,104 57,122', p.light, 2.2)) +
      path('M0,-44C28,-44 40,-24 40,2C40,30 26,52 0,54C-26,52 -40,30 -40,2C-40,-24 -28,-44 0,-44Z', { fill: p.dark, ...o }) + path('M0,-39C24,-39 34,-24 34,-8C20,-16 -20,-16 -34,-8C-34,-24 -24,-39 0,-39Z', { fill: '#bcd6da', ...o }) + path('M-22,-1C-10,-5 10,-5 22,-1L20,30C10,35 -10,35 -20,30Z', { fill: p.body, ...o }) + mirror(path('M36,-2C38,14 32,30 24,38L25,2Z', { fill: '#bcd6da', ...o })) +
      line('M-26,-16L-4,-28M4,-14L26,-26', INK, 1.4) + mirror(range(5, i => line(`M22,${66 + i * 9}H46`, p.dark, 3)).join('')) + path('M-58,122H58V134H-58Z', { fill: p.dark, stroke: p.light, 'stroke-width': 1 }) + mirror(circle(50, 139, 3.500, { fill: '#ff5140' }) + line('M10,143V136', '#d7dde1', 5)) + roundel(0, -88, 22, letter) + roundel(0, 92, 16, letter);
  };

  // A rev counter: one suit mark for every point of the card, with the needle on the last.
  const dial = (rank, suit) => {
    const n = rank + 1;
    const angle = i => 135 + (i * 270) / 10;
    return at(125, 175,
      circle(0, 0, 96, { fill: CHROME, stroke: INK, 'stroke-width': 1.2 }) + circle(0, 0, 90, { fill: '#15191a' }) + circle(0, 0, 90, { fill: 'none', stroke: '#000', 'stroke-width': 2 }) +
      line(range(51, i => { const a = 135 + i * 5.4; return `M${polar(87, a)}L${polar(i % 5 ? 83 : 78, a)}`; }).join(''), '#e9e4d2', 1.3) + path(`M${polar(85, 378)}A85,85 0 0 1 ${polar(85, 405)}`, { stroke: RED, 'stroke-width': 5 }) +
      range(10, i => { const [x, y] = polar(62, angle(i + 1)); return i < n ? circle(x, y, 13.500, { fill: CREAM }) + pip('classic', suit, x, y, 19, { fill: ink(suit) }) : circle(x, y, 3, { fill: '#6b7370' }); }).join('') +
      group(path('M-3.500,14L-1.300,-44L0,-49L1.300,-44L3.500,14Z', { fill: '#ff6a3c' }), { transform: `rotate(${angle(n) + 90})` }) + circle(0, 0, 9, { fill: CHROME, stroke: INK, 'stroke-width': 1 }) +
      text('narrow', RANKS[rank], { x: 0, y: 64, h: 28, fill: CREAM }));
  };

  return {
    id: 'grand-prix',
    name: 'Grand Prix',
    note: '1960s racing from above. Number cards are rev counters with one suit mark per point; the back is a wood-rimmed wheel.',
    face: (rank, suit) => card({ fill: CREAM, defs: chrome(), edge: '#8c927f' },
      (rank === 0
        ? rect(107, 0, 14, 350, { fill: ink(suit), opacity: 0.9 }) + rect(129, 0, 14, 350, { fill: ink(suit), opacity: 0.9 }) + circle(125, 175, 82, { fill: '#fffdf6', stroke: INK, 'stroke-width': 7 }) + pip('classic', suit, 125, 175, 104, { fill: ink(suit) })
        : rank < 10
          ? dial(rank, suit)
          : rect(58, 0, 134, 350, { fill: '#d9d8cc' }) + line('M58,0V350M192,0V350', '#fffdf6', 3) + range(2, c => range(4, i => rect(58 + i * 33.5 + (c ? 16.75 : 0), c * 9, 16.75, 9, { fill: INK })).join('')).join('') + at(125, 179, ellipse(4, 4, 62, 140, { fill: '#0002' }) + car(RANKS[rank], PAINT[suit]), 1.08)) +
      twice('index', corner('narrow', rank, suit, { fill: ink(suit), h: 40, sx: 1.02 }))),
    back: () => card({ fill: GREEN, defs: chrome() + shade('wood', ['#7a4316', '#c98a45', '#8d5320', '#d89c55', '#7a4316', '#b87635', '#6b3a12'], [30, 80, 220, 270]) + glow('leather', ['#1a5c43', '#0f4431', '#082a1d']) + pattern('quilt', 26, 26, line('M0,0L26,26M26,0L0,26', '#062118', 1.4) + line('M1.500,0L27.500,26M27.500,0L1.500,26', '#2c7a5c', 0.6), ''), edge: '#07271b' },
      rect(0, 0, 250, 350, { fill: 'url(#leather)' }) + rect(0, 0, 250, 350, { fill: 'url(#quilt)' }) +
      rect(94, 0, 26, 350, { fill: '#f4e9c9' }) + rect(130, 0, 26, 350, { fill: '#f4e9c9' }) +
      at(125, 175, circle(4, 6, 92, { fill: 'none', stroke: '#0005', 'stroke-width': 15 }) +
        spin(3, () => path('M-15,-20L-9,-88H9L15,-20Z', { fill: CHROME, stroke: '#2c3338', 'stroke-width': 1.2 }) + circle(0, -73, 4.4, { fill: GREEN, stroke: '#2c3338', 'stroke-width': 1 }) + circle(0, -57, 5.6, { fill: GREEN, stroke: '#2c3338', 'stroke-width': 1 }) + circle(0, -38.500, 6.800, { fill: GREEN, stroke: '#2c3338', 'stroke-width': 1 })).replace(/^/, '<g transform="rotate(60)">') + '</g>' +
        circle(0, 0, 92, { fill: 'none', stroke: '#3b1d07', 'stroke-width': 17 }) + circle(0, 0, 92, { fill: 'none', stroke: 'url(#wood)', 'stroke-width': 14.500 }) + circle(0, 0, 95, { fill: 'none', stroke: '#f1c98d', 'stroke-width': 1.4, opacity: 0.7 }) + spin(24, () => circle(0, -92, 1.7, { fill: '#e8ecef', stroke: '#3b1d07', 'stroke-width': 0.6 })) +
        circle(0, 0, 30, { fill: CHROME, stroke: '#2c3338', 'stroke-width': 1.2 }) + spin(6, () => circle(0, -25, 2, { fill: '#2c3338' })) + circle(0, 0, 20.500, { fill: '#c61d27', stroke: '#2c3338', 'stroke-width': 1 }) +
        `<clipPath id="horn">${circle(0, 0, 16.5)}</clipPath>` + group(range(6, r => range(6, c => rect(-18 + c * 6, -18 + r * 6, 6, 6, { fill: (r + c) % 2 ? '#17201c' : '#fbf7ea' })).join('')).join(''), { 'clip-path': 'url(#horn)' })) +
      rect(5, 5, 240, 340, { rx: 12, fill: 'none', stroke: '#fbf7ea', 'stroke-width': 9 }) + rect(12.500, 12.500, 225, 325, { rx: 7, fill: 'none', stroke: '#c61d27', 'stroke-width': 1.8 })),
  };
})();

export default { id: 'cars', name: 'Classic cars', sets: [concours, fins, racing] };
