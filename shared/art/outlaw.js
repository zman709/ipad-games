// Motorcycle and outlaw: three sets.

import {
  RANKS, isRed, card, twice, mirror, spin, range, shade, glow, pattern, pip, spots, corner, text, arcText,
  lineText, path, line, circle, ellipse, rect, group, at, polar, rays,
} from './kit.js';
import { skull, crossbones, crown } from './figures.js';

const CHROME = 'url(#chrome)';
const chrome = shade('chrome', ['#fafbfc', '#a6afb8', '#eceff2', '#767f89', '#d9dfe4', '#f7f9fa', '#929ba5', '#e3e8ec']);

// Points along a rounded rectangle, evenly spaced, each with its direction. Used for chain borders.
function around(x, y, w, h, r, n) {
  const straight = [[x + r, y, 1, 0, w - 2 * r], [x + w, y + r, 0, 1, h - 2 * r], [x + w - r, y + h, -1, 0, w - 2 * r], [x, y + h - r, 0, -1, h - 2 * r]];
  const centres = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
  const bend = (Math.PI * r) / 2;
  const total = 2 * (w + h - 4 * r) + 4 * bend;
  return range(n, i => {
    let d = (i * total) / n;
    for (let s = 0; s < 4; s++) {
      const [sx, sy, dx, dy, length] = straight[s];
      if (d < length) return [sx + dx * d, sy + dy * d, (Math.atan2(dy, dx) * 180) / Math.PI];
      d -= length;
      if (d < bend) {
        const [cx, cy, from] = centres[s];
        const a = from + (d / bend) * 90;
        const [px, py] = polar(r, a);
        return [cx + px, cy + py, a + 90];
      }
      d -= bend;
    }
    return [x, y, 0];
  });
}
const chain = (points, a, b, dark) => points.map(([x, y, turn], i) => at(x, y,
  path('M-8,-3.600C-5,-6 -2,-2.600 0,-2.600C2,-2.600 5,-6 8,-3.600C11,-1.500 11,1.500 8,3.600C5,6 2,2.600 0,2.600C-2,2.600 -5,6 -8,3.600C-11,1.500 -11,-1.500 -8,-3.600Z', { fill: i % 2 ? a : b, stroke: dark, 'stroke-width': 0.9 }) + circle(-6.5, 0, 1.7, { fill: dark }) + circle(6.5, 0, 1.7, { fill: dark }), 1, turn)).join('');

// One wing, spreading right from 0,0. About 100 wide.
const wing = (fill, dark, w = 1.4) => {
  const o = { fill, stroke: dark, 'stroke-width': w, 'stroke-linejoin': 'round' };
  const feather = (x, y, length, turn, size = 1) => at(x, y, path(`M0,-6C${length * 0.5},-9 ${length * 0.85},-6 ${length},2C${length * 0.8},7 ${length * 0.4},8 0,6Z`, o) + line(`M4,0L${length * 0.8},1`, dark, w * 0.5), size, turn);
  return range(6, i => feather(20 + i * 4, 12 - i * 5, 62 + i * 5, 34 - i * 11)).join('') + range(5, i => feather(12 + i * 4, 6 - i * 5.500, 42 + i * 4, 30 - i * 12, 0.9)).join('') + range(4, i => feather(6 + i * 4, 0 - i * 6, 28 + i * 3, 26 - i * 14, 0.85)).join('') +
    path('M-2,14C4,2 6,-14 20,-26C34,-36 50,-36 60,-32C48,-28 38,-20 32,-10C24,2 12,14 -2,14Z', o);
};

const rosehead = (red, dark, light, w = 1.6) => {
  const o = { fill: red, stroke: dark, 'stroke-width': w, 'stroke-linejoin': 'round' };
  return spin(5, () => path('M0,0C-14,-6 -16,-22 0,-25C16,-22 14,-6 0,0Z', o)) + spin(4, () => path('M0,0C-10,-3 -11,-15 0,-17C11,-15 10,-3 0,0Z', o)) + circle(0, 0, 8, o) +
    line('M-5,-1C-5,-7 5,-7 5,0C5,5 -2,5 -2,0C-2,-2 2,-2 2,0', dark, w * 0.8) + line('M-7,-20C-3,-23 3,-23 7,-20M17,-8C19,-5 19,0 17,4', light, w * 0.8);
};
const leaves = (green, dark, w = 1.6) => path('M0,0C10,-16 28,-18 38,-10C32,2 14,8 0,0Z', { fill: green, stroke: dark, 'stroke-width': w }) + line('M4,-1C14,-6 24,-9 34,-9M14,-5L17,-11M20,-7L24,1', dark, w * 0.6);

const banner = (x, y, words, fill, dark, ink, half = 54) => at(x, y,
  mirror(path(`M${half - 14},-2L${half + 18},2L${half + 8},13L${half + 18},24L${half - 12},20Z`, { fill, stroke: dark, 'stroke-width': 2, 'stroke-linejoin': 'round' }) + path(`M${half - 14},19L${half},14V20Z`, { fill: dark })) +
  path(`M${-half},-6C${-half / 2},-14 ${half / 2},-14 ${half},-6V16C${half / 2},8 ${-half / 2},8 ${-half},16Z`, { fill, stroke: dark, 'stroke-width': 2, 'stroke-linejoin': 'round' }) +
  text('century', words, { x: 0, y: 6, h: 14, track: 16, fill: ink }));

// A V-twin engine seen from the right. About 110 wide and 120 tall, centred on the crankcase.
export const engine = (metal, dark, deep, badge = '') => {
  const o = { fill: metal, stroke: dark, 'stroke-width': 1.4, 'stroke-linejoin': 'round' };
  const cylinder = rect(-14, -72, 28, 56, { fill: deep, stroke: dark, 'stroke-width': 1.2 }) + range(8, i => rect(-19 + i * 0.4, -70 + i * 6.4, 38 - i * 0.8, 4, { rx: 1.6, ...o, 'stroke-width': 0.8 })).join('') +
    path('M-21,-72C-22,-88 -14,-94 0,-94C14,-94 22,-88 21,-72Z', o) + line('M-15,-80H15', dark, 1) + [-12, 0, 12].map(x => circle(x, -76, 1.6, { fill: dark })).join('');
  return group(cylinder, { transform: 'rotate(-27)' }) + group(cylinder, { transform: 'rotate(27)' }) +
    line('M-10,-10L-24,-62M-2,-12L-14,-64M10,-10L24,-62M2,-12L14,-64', dark, 5) + line('M-10,-10L-24,-62M-2,-12L-14,-64M10,-10L24,-62M2,-12L14,-64', metal, 3) +
    path('M-44,-12C-30,-22 30,-22 44,-12C52,-2 50,18 38,26H-38C-50,18 -52,-2 -44,-12Z', o) + path('M-12,-14C6,-22 32,-16 38,2C36,18 12,24 -6,18Z', { ...o, 'stroke-width': 1 }) + [[-34, -4], [-34, 16], [34, 18], [0, 20], [30, -8]].map(([x, y]) => circle(x, y, 2.4, { fill: dark })).join('') + circle(14, 2, 8, { fill: deep, stroke: dark, 'stroke-width': 1 }) +
    circle(0, -42, 19, o) + circle(0, -42, 14.500, { fill: deep, stroke: dark, 'stroke-width': 1 }) + badge;
};

// ---------- 1. Ink & Bone: tattoo flash ----------

const ink = (() => {
  const BLACK = '#17151a';
  const RED = '#b3202a';
  const PAPER = '#f3ead6';
  const MUSTARD = '#dca23a';
  const GREEN = '#4c7a5d';
  const c = { bone: '#fffaf0', dark: BLACK, shade: '#c9b999' };
  const metal = { line: BLACK, metal: MUSTARD, a: RED, b: BLACK, pale: '#fffaf0', red: RED };
  const colour = suit => (isRed(suit) ? RED : BLACK);
  const dagger = path('M-6,0L-3,74L0,84L3,74L6,0Z', { fill: '#dfe4e2', stroke: BLACK, 'stroke-width': 1.8 }) + line('M0,4V72', BLACK, 1) + path('M-20,-2C-24,-8 -18,-12 -12,-7H12C18,-12 24,-8 20,-2C14,4 -14,4 -20,-2Z', { fill: MUSTARD, stroke: BLACK, 'stroke-width': 1.8 }) + rect(-4.500, -34, 9, 26, { fill: RED, stroke: BLACK, 'stroke-width': 1.8 }) + line('M-4,-28L4,-24M-4,-20L4,-16', BLACK, 1.2) + circle(0, -38, 6, { fill: MUSTARD, stroke: BLACK, 'stroke-width': 1.8 });
  const longDagger = at(0, -27, dagger, [1.05, 1.35]);
  const wrench = path('M-4.500,-50L-5,40C-12,44 -14,54 -8,62L-5,52H5L8,62C14,54 12,44 5,40L4.500,-50C12,-54 13,-64 7,-70L6,-60L0,-57L-6,-60L-7,-70C-13,-64 -12,-54 -4.500,-50Z', { fill: '#c9d0d3', stroke: BLACK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }) + line('M0,-44V34', BLACK, 0.9);
  const crossed = (shape, turn) => group(shape, { transform: `rotate(${turn})` }) + group(shape, { transform: `scale(-1 1) rotate(${turn})` });
  const spark = d => line(d, BLACK, 1.8);

  const people = {
    // Bandana and goggles.
    J: at(0, 6, crossed(wrench, 55), 1.3) + at(0, 0, skull(c, 2.2), 1.05) +
      path('M-52,-14C-54,-52 -30,-68 0,-68C30,-68 54,-52 52,-14C30,-26 -30,-26 -52,-14Z', { fill: RED, stroke: BLACK, 'stroke-width': 2.4 }) + path('M50,-22C62,-24 72,-18 76,-8C68,-10 64,-6 66,4C58,0 52,-8 50,-14Z', { fill: RED, stroke: BLACK, 'stroke-width': 2 }) +
      [[-34, -36], [-14, -48], [10, -50], [32, -40], [-2, -34], [-24, -26], [22, -29]].map(([x, y]) => circle(x, y, 3.2, { fill: '#fffaf0' }) + circle(x, y, 1.3, { fill: BLACK })).join('') + spark('M-52,-14C-30,-26 30,-26 52,-14'),
    // Roses and a crown.
    Q: crossed(longDagger, 126) + at(0, 0, skull({ ...c, eye: RED }, 2.2), 1.05) + mirror(at(-36, -34, group(leaves(GREEN, BLACK), { transform: 'rotate(200) translate(8 0)' }) + rosehead(RED, BLACK, '#f0a39a'), 0.92) + spark('M-24,-10C-22,-13 -18,-14 -14,-13')) + at(0, -36, crown('Q', metal, 1.4), 1.25) + path('M0,30C5,36 4,42 0,44C-4,42 -5,36 0,30Z', { fill: 'none' }),
    // Crown and beard.
    K: crossed(longDagger, 126) + path('M-34,24C-36,56 -20,84 0,98C20,84 36,56 34,24C20,34 -20,34 -34,24Z', { fill: '#8f8a86', stroke: BLACK, 'stroke-width': 2.2 }) + spark('M-24,40C-20,60 -10,76 0,88M24,40C20,60 10,76 0,88M-10,50C-8,64 -4,74 0,80M10,50C8,64 4,74 0,80') + at(0, 0, skull(c, 2.2), 1.05) + path('M0,28C-8,22 -26,24 -36,38C-24,40 -8,40 0,34C8,40 24,40 36,38C26,24 8,22 0,28Z', { fill: '#8f8a86', stroke: BLACK, 'stroke-width': 2 }) + at(0, -30, crown('K', metal, 1.2), 1.75),
  };
  const names = { J: 'JACK', Q: 'QUEEN', K: 'KING' };
  const court = (rank, suit) => {
    const letter = RANKS[rank];
    const lift = { J: 150, Q: 160, K: 155 }[letter];
    return at(125, lift, group(path(rays(20, 118, 0.42), { fill: isRed(suit) ? '#e9bfae' : '#d9cbb0' }), {}) + people[letter], 1.06) + suitMarks(suit) + banner(125, 284, names[letter], PAPER, BLACK, colour(suit));
  };
  const suitMarks = suit => pip('thorn', suit, 212, 32, 34, { fill: colour(suit) }) + pip('thorn', suit, 38, 320, 34, { fill: colour(suit) }, 180);

  const ace = suit => pip('thorn', suit, 125, 172, 196, { fill: colour(suit), stroke: BLACK, 'stroke-width': 1 }) + pip('thorn', suit, 125, 172, 180, { stroke: PAPER, 'stroke-width': 1.2 }) + at(125, [186, 158, 178, 172][suit], skull({ ...c, eye: isRed(suit) ? null : RED }, 2.4), suit === 3 ? 0.52 : 0.78);

  return {
    id: 'ink-and-bone',
    name: 'Ink & Bone',
    note: 'Tattoo flash on parlour paper: bandana jack, rose-crowned queen, bearded king, and a drive-chain back.',
    face: (rank, suit) => card({ fill: PAPER, edge: '#8d7c5e' },
      (rank === 0 ? ace(suit) : rank < 10 ? spots(rank, (x, y, turn) => pip('thorn', suit, x, y, 45, { fill: colour(suit) }, turn), { dx: 42, dy: 110 }) : court(rank, suit)) +
      twice('index', corner('century', rank, suit, { style: 'thorn', fill: colour(suit), sx: 0.84, size: 31 }))),
    back: () => card({ fill: BLACK, defs: glow('dusk', ['#6d1620', '#2c1116', '#141216'], 125, 165, 190), edge: '#000' },
      rect(0, 0, 250, 350, { fill: 'url(#dusk)' }) + at(125, 165, path(rays(32, 240, 0.4), { fill: '#b3202a', opacity: 0.22 })) +
      at(125, 176, mirror(at(22, -6, wing('#e9dfc8', BLACK, 1.8), 0.68, -8)) + at(0, 2, crossbones(c, 2), 0.96) +
        pip('thorn', 0, 0, -78, 82, { fill: RED, stroke: '#f3ead6', 'stroke-width': 3 }) + skull({ ...c, eye: RED }, 2.4)) +
      at(125, 262, mirror(at(30, 2, group(leaves(GREEN, BLACK), { transform: 'rotate(12) translate(12 4)' }) + rosehead(RED, BLACK, '#f0a39a'), 0.92)) + at(0, 8, rosehead(MUSTARD, BLACK, '#fff0c4'), 0.98)) +
      mirrorScroll(PAPER) +
      chain(around(15, 15, 220, 320, 14, 50), '#d9d2c0', '#a79d88', BLACK) + rect(28, 28, 194, 294, { rx: 6, fill: 'none', stroke: RED, 'stroke-width': 1.6 })),
  };
  function mirrorScroll(colourOf) {
    return at(125, 0, mirror(line('M14,48C34,36 60,40 66,54C70,66 54,70 52,60C52,54 58,54 58,58M30,44C40,54 38,62 30,64M66,54C78,48 84,56 82,66', colourOf, 2) + line('M22,308C40,318 64,312 68,298C70,288 56,286 56,294M68,298C78,304 84,298 82,288', colourOf, 2)));
  }
})();

// ---------- 2. Lone Rider: patches and motorcycles ----------

const rider = (() => {
  const BLACK = '#1a191c';
  const ORANGE = '#cf3f1c';
  const BONE = '#f4eee0';
  const colour = suit => (isRed(suit) ? ORANGE : BLACK);
  const PAINT = [['#26313c', '#5f7488'], ['#c4311b', '#f08a63'], ['#1f4a3f', '#5b9583'], ['#d9742a', '#f7b77e']];
  const steel = '#dfe4e8';

  const wheel = (x, r, wall) => at(x, -r, circle(0, 0, r - 2, { fill: 'none', stroke: '#17171a', 'stroke-width': 6 }) + (wall ? circle(0, 0, r - 4.500, { fill: 'none', stroke: '#fffaf0', 'stroke-width': 2.6 }) : '') + circle(0, 0, r - 7, { fill: 'none', stroke: '#8d979f', 'stroke-width': 1.6 }) + line(range(16, i => `M${polar(3, i * 22.5)}L${polar(r - 7, i * 22.5 + (i % 2 ? 14 : -14))}`).join(''), '#8d979f', 0.8) + circle(0, 0, 4, { fill: steel, stroke: BLACK, 'stroke-width': 1 }));

  // Side view facing right, standing on y = 0. The chopper is about 190 long, the others about 165.
  const bike = (kind, [paint, light]) => {
    const o = { stroke: BLACK, 'stroke-width': 1.3, 'stroke-linejoin': 'round' };
    const tube = (d, w = 4) => line(d, BLACK, w + 1.6) + line(d, paint, w);
    const shine = (d, w = 3.6) => line(d, BLACK, w + 1.6) + line(d, steel, w) + line(d, '#fff', w * 0.3);
    const front = { J: [136, 24], Q: [138, 25], K: [170, 25] }[kind];
    const rear = [28, kind === 'K' ? 25 : 24];
    const headX = kind === 'K' ? 106 : 108;
    const headY = kind === 'K' ? -78 : -70;
    const fork = shine(`M${headX},${headY}L${front[0]},${-front[1]}`, 4);
    const v = at(76, -24, engine(steel, BLACK, '#5b646c'), 0.47);
    const pipes = {
      J: shine('M90,-46C100,-34 92,-14 78,-13H18', 4) + shine('M66,-44C58,-30 62,-22 50,-19H14', 4),
      Q: shine('M90,-46C100,-34 92,-13 78,-12H8L2,-16', 4.6) + path('M22,-17L-4,-21V-7L22,-8Z', { fill: steel, ...o }),
      K: shine('M90,-46C102,-34 92,-14 76,-14L4,-20', 4) + shine('M66,-46C58,-34 60,-26 48,-23L0,-30', 4),
    }[kind];
    const seat = {
      J: path('M34,-55C42,-62 54,-58 64,-57C62,-50 48,-48 36,-50Z', { fill: '#4a2c1c', ...o }) + line('M42,-49L38,-42M48,-49L52,-42', BLACK, 2.4),
      Q: path('M12,-56C22,-64 36,-60 46,-64C56,-64 62,-60 66,-56C60,-48 30,-47 14,-49Z', { fill: '#3a2420', ...o }) + line('M16,-54H62', '#d9b98a', 1, { 'stroke-dasharray': '2 3' }) + path('M6,-46H40C44,-34 42,-24 36,-20H10C4,-26 4,-36 6,-46Z', { fill: '#4a2c1c', ...o }) + line('M8,-38H40M16,-38V-28M32,-38V-28', '#d9b98a', 1.4) + circle(16, -29, 2, { fill: steel }) + circle(32, -29, 2, { fill: steel }),
      K: path('M20,-54C26,-62 34,-56 44,-54C54,-52 60,-56 66,-58C64,-48 46,-46 26,-47Z', { fill: '#2b1f1e', ...o }) + shine('M18,-28L6,-104M6,-104C2,-110 -4,-104 0,-98', 2.4),
    }[kind];
    const bars = {
      J: shine(`M${headX - 2},-74C104,-84 96,-84 86,-80`, 2.8) + line('M88,-81L80,-78', BLACK, 5),
      Q: shine(`M${headX - 2},-74C104,-90 98,-92 84,-84`, 2.8) + line('M87,-86L78,-80', BLACK, 5) + path('M110,-76C108,-96 112,-108 120,-116C124,-104 124,-88 121,-74Z', { fill: '#d5e7ea', opacity: 0.85, ...o }),
      K: shine(`M${headX - 2},-80L98,-122C96,-128 88,-126 82,-120`, 2.8) + line('M85,-124L77,-116', BLACK, 5),
    }[kind];
    const guards = {
      J: path('M6,-34C10,-50 30,-56 46,-44L42,-39C30,-46 18,-42 12,-32Z', { fill: paint, ...o }),
      Q: path('M-2,-22C-4,-46 16,-58 34,-56C50,-52 58,-40 57,-26L50,-26C48,-40 38,-46 28,-46C16,-46 8,-38 8,-22Z', { fill: paint, ...o }) + path('M108,-24C108,-46 124,-56 140,-55C158,-54 168,-40 168,-20L160,-20C158,-36 150,-44 138,-44C126,-44 118,-38 116,-24Z', { fill: paint, ...o }) + line('M114,-32C118,-44 128,-50 140,-50', light, 1.6),
      K: path('M2,-34C8,-52 28,-58 46,-46L42,-41C30,-48 16,-46 8,-32Z', { fill: paint, ...o }),
    }[kind];
    const tank = kind === 'K'
      ? path('M58,-60C64,-74 84,-86 104,-80C104,-72 90,-60 70,-57Z', { fill: paint, ...o }) + path('M70,-64C80,-72 92,-76 100,-76', { stroke: light, 'stroke-width': 1.8 }) + path('M66,-60C76,-60 88,-66 96,-72C88,-60 78,-58 66,-60Z', { fill: '#f6c35a' })
      : path('M58,-60C62,-74 92,-80 108,-68C104,-58 78,-54 58,-60Z', { fill: paint, ...o }) + path('M68,-68C78,-73 90,-73 98,-69', { stroke: light, 'stroke-width': 1.8 }) + ellipse(84, -63.5, 8, 3.6, { fill: '#fffaf0', stroke: BLACK, 'stroke-width': 0.8 });
    return ellipse(88, 1, 96, 3.6, { fill: '#0003' }) + wheel(rear[0], rear[1], kind === 'Q') + wheel(front[0], front[1], kind === 'Q') +
      tube(`M28,-24L58,-52L${headX},${headY + 6}L94,-14L58,-10L28,-24`) + tube('M58,-52L56,-12', 3) + v + guards + pipes + fork + tank + seat + bars +
      at(headX + 10, headY + 2, path('M-7,-6C-2,-8 4,-7 6,-7V7C2,7 -4,6 -7,4Z', { fill: steel, ...o }) + ellipse(6, 0, 2.4, 7, { fill: '#ffe9a6', stroke: BLACK, 'stroke-width': 1 })) + path('M4,-38l-6,-2v6l6,1Z', { fill: '#ff3b2f', ...o, 'stroke-width': 0.8 });
  };

  // A curved name patch. `up` is true for the arch over the top.
  const rocker = (words, up, r1, r2, h, fill, edgeColour, letterColour, spread) => {
    const a = up ? [-90 - spread, -90 + spread] : [90 + spread, 90 - spread];
    const s = up ? 1 : 0;
    const d = `M${polar(r2, a[0])}A${r2},${r2} 0 0 ${s} ${polar(r2, a[1])}L${polar(r1, a[1])}A${r1},${r1} 0 0 ${1 - s} ${polar(r1, a[0])}Z`;
    const r = (r1 + r2) / 2;
    return path(d, { fill, stroke: edgeColour, 'stroke-width': 3.4, 'stroke-linejoin': 'round' }) + path(d, { stroke: fill, 'stroke-width': 1.2, 'stroke-dasharray': '3 2.4' }) +
      arcText('narrow', words, { cx: 0, cy: 0, r: up ? r - h / 2 : r + h / 2, h, middle: up ? -90 : 90, inside: !up, track: 1.6, fill: letterColour });
  };

  const names = { J: ['JACK', 'NO CURFEW'], Q: ['QUEEN', 'NO CHAINS'], K: ['KING', 'NO MASTERS'] };
  const court = (rank, suit) => {
    const letter = RANKS[rank];
    const c = colour(suit);
    return at(125, 175, circle(0, 0, 72, { fill: isRed(suit) ? '#f8cf9e' : '#cfd8d6', stroke: c, 'stroke-width': 4 }) + circle(0, 0, 67.500, { fill: 'none', stroke: c, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }) +
      `<clipPath id="patch">${circle(0, 0, 66)}</clipPath>` + group(circle(18, -8, 30, { fill: isRed(suit) ? '#ee7a3a' : '#f3e6c4' }) + path('M-80,26L-46,-4L-34,8L-10,-20L8,2L26,-14L46,8L80,-6V70H-80Z', { fill: isRed(suit) ? '#a8452a' : '#5d7078' }) + rect(-80, 40, 160, 50, { fill: '#3a3837' }) + line('M-70,54H70', '#f6c35a', 2.4, { 'stroke-dasharray': '16 10', 'stroke-linecap': 'butt' }), { 'clip-path': 'url(#patch)' }) +
      rocker(names[letter][0], true, 84, 112, 17, c, isRed(suit) ? '#7c220c' : '#000', BONE, 44) + rocker(names[letter][1], false, 84, 112, 15, c, isRed(suit) ? '#7c220c' : '#000', BONE, 50) +
      at({ J: -84, Q: -86, K: -90 }[letter], 48, bike(letter, PAINT[suit]), letter === 'K' ? 0.98 : 1.04));
  };

  return {
    id: 'lone-rider',
    name: 'Lone Rider',
    note: 'Embroidered club patches. A bobber, a dresser and a long-fork chopper on the courts; a leather-vest back.',
    face: (rank, suit) => card({ fill: BONE, edge: '#7e7768' },
      rect(8, 8, 234, 334, { rx: 10, fill: 'none', stroke: colour(suit), 'stroke-width': 1.6, 'stroke-dasharray': '7 4' }) +
      (rank === 0
        ? at(125, 175, circle(0, 0, 70, { fill: colour(suit), stroke: isRed(suit) ? '#7c220c' : '#000', 'stroke-width': 4 }) + circle(0, 0, 64, { fill: 'none', stroke: BONE, 'stroke-width': 1.4, 'stroke-dasharray': '5 3.4' }) + pip('classic', suit, 0, 0, 84, { fill: BONE }) + rocker('ACES', true, 82, 110, 17, colour(suit), isRed(suit) ? '#7c220c' : '#000', BONE, 40) + rocker('WILD', false, 82, 110, 17, colour(suit), isRed(suit) ? '#7c220c' : '#000', BONE, 40))
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('classic', suit, x, y, 45, { fill: colour(suit) }, turn) + pip('classic', suit, x, y, 34, { stroke: BONE, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, turn), { dx: 42, dy: 110 })
          : court(rank, suit)) +
      twice('index', rect(10, 10, 40, 84, { rx: 6, fill: BONE }) + corner('narrow', rank, suit, { fill: colour(suit), h: 40, sx: 1.02, x: 30, top: 16, gap: 7 }))),
    back: () => {
      const RUST = '#d5562a';
      const patch = '#f4eee0';
      return card({ fill: '#1b1a1d', defs: chrome + glow('hide', ['#3b393f', '#232227', '#121114'], 110, 120, 260) + pattern('grain', 11, 9, line('M0,3C3,1 5,5 8,3M4,8C6,6 9,8 11,7', '#000', 0.8, { opacity: 0.5 }) + line('M1,5C3,4 4,6 6,5', '#57545c', 0.5, { opacity: 0.6 })), edge: '#000' },
        rect(0, 0, 250, 350, { fill: 'url(#hide)' }) + rect(0, 0, 250, 350, { fill: 'url(#grain)' }) +
        line('M0,52C70,30 180,30 250,52M18,350C32,250 32,150 14,50M232,350C218,250 218,150 236,50', '#0a090b', 2.4) + line('M0,57C70,35 180,35 250,57M23,350C37,250 37,150 19,54M227,350C213,250 213,150 231,54', '#77727d', 1.1, { 'stroke-dasharray': '6 4' }) +
        at(125, 180,
          rocker('LONE RIDER', true, 80, 112, 19, patch, RUST, '#1b1a1d', 62) + rocker('SOLITAIRE', false, 80, 112, 18, patch, RUST, '#1b1a1d', 58) +
          mirror(at(16, -10, wing(patch, '#1b1a1d', 1.8), 0.72, -4)) +
          circle(0, 0, 47, { fill: RUST, stroke: patch, 'stroke-width': 4 }) + circle(0, 0, 42, { fill: 'none', stroke: '#1b1a1d', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }) +
          at(0, 21, engine('#eceff2', '#1b1a1d', '#5b646c', pip('classic', 0, 0, -42, 19, { fill: '#fff' })), 0.7)) +
        range(2, i => at(125 + (i ? 88 : -88), 326, circle(0, 0, 6, { fill: CHROME, stroke: '#000', 'stroke-width': 1 }) + circle(0, 0, 2.6, { fill: '#5b646c' }))).join('') + at(125, 30, circle(0, 0, 6, { fill: CHROME, stroke: '#000', 'stroke-width': 1 }) + circle(0, 0, 2.600, { fill: '#5b646c' })));
    },
  };
})();

// ---------- 3. Hellfire: black gloss, chrome and flames ----------

const flames = (() => {
  const FIRE = 'url(#fire)';
  const BLACK = 'url(#gloss)';
  const PIN = '#ff7a2b';
  const defs = chrome + glow('gloss', ['#2a2b31', '#141418', '#08080a'], 60, 40, 360);
  const heat = (id, box) => shade(id, [[0, '#ffe27a'], [0.35, '#ffa52e'], [0.7, '#f4501e'], [1, '#c11616']], box);
  const FACE_FIRE = shade('fire', [[0, '#ff8a3c'], [0.25, '#ff4a28'], [0.5, '#ff7a34'], [0.75, '#ff4a28'], [1, '#ff8a3c']], [0, 0, 0, 350]);
  const fill = suit => (isRed(suit) ? FIRE : CHROME);
  const o = { fill: CHROME, stroke: '#0c0c0f', 'stroke-width': 1.3, 'stroke-linejoin': 'round' };

  // Hot-rod flame licks rising from the bottom edge. Each lick is [valley x, valley y, tip x, tip y].
  const licks = [[0, 300, 20, 170], [40, 306, 56, 232], [74, 312, 92, 196], [112, 318, 126, 262], [144, 312, 160, 202], [180, 306, 194, 236], [210, 300, 232, 164]];
  const flame = grow => {
    let d = `M-10,360V${300 - grow}L0,${300 - grow}`;
    licks.forEach(([vx, vy, tx, ty], i) => {
      const next = licks[i + 1] ?? [262, 300];
      const lean = i % 2 ? -10 : 12;
      d += `C${vx + 2},${vy - 44 - grow} ${tx + lean + 10},${ty + 52 - grow} ${tx},${ty - grow * 1.5}C${tx + lean + 26},${ty + 40 - grow} ${next[0] - 26},${next[1] - 34 - grow * 0.4} ${next[0] - 12},${next[1] - 4 - grow * 0.3}C${next[0] - 8},${next[1] + 6 - grow * 0.2} ${next[0] - 2},${next[1] + 4 - grow * 0.2} ${next[0]},${next[1] - 8 - grow * 0.4}`;
    });
    return `${d}V360Z`;
  };

  const pinstripe = mirror(line('M0,-30C10,-12 30,-10 40,-24C46,-34 34,-42 30,-32C28,-26 34,-24 36,-28M0,-8C16,6 44,4 58,-14M0,8C10,20 24,20 30,10C34,2 24,-2 22,6M6,-22C14,-34 12,-46 0,-58M0,24C8,34 8,44 0,58M58,-14C62,-20 68,-20 72,-16', PIN, 1.6));

  const plug = (suit) => line('M0,-66V-54', '#0c0c0f', 7) + line('M0,-66V-54', '#e8ecef', 5) + path('M-7,-54H7L9,-20H-9Z', { fill: '#f6f3ea', stroke: '#0c0c0f', 'stroke-width': 1.3 }) + line('M-8,-46H8M-8.500,-39H8.500M-9,-32H9', '#8d979f', 1.4) + rect(-9, -30, 18, 4, { fill: fill(suit) }) +
    path('M-17,-20H17V-4H-17Z', o) + line('M-7,-20V-4M7,-20V-4', '#0c0c0f', 1) + path('M-13,-4H13V4H-13Z', o) + path('M-10,4H10V34H-10Z', o) + line('M-10,9L10,12M-10,15L10,18M-10,21L10,24M-10,27L10,30', '#0c0c0f', 1.2) + line('M0,34V41', '#e8ecef', 3.4) + path('M10,32V46H-2V42H6V32Z', o);
  const piston = path('M-26,-40C-26,-46 26,-46 26,-40V6H-26Z', o) + line('M-26,-32H26M-26,-25H26M-26,-18H26', '#0c0c0f', 2.2) + path('M-26,6C-14,-4 14,-4 26,6V14H16C12,4 -12,4 -16,14H-26Z', o) + path('M-7,6L-5,46H5L7,6Z', o) + circle(0, 1, 9, o) + circle(0, 1, 4.500, { fill: '#26272c' }) + circle(0, 56, 14, o) + circle(0, 56, 7.500, { fill: '#26272c' });
  const crossed = (shape, turn) => group(shape, { transform: `rotate(${turn})` }) + group(shape, { transform: `scale(-1 1) rotate(${turn})` });
  const metal = suit => ({ line: '#0c0c0f', metal: CHROME, a: isRed(suit) ? '#c11616' : '#2d3036', b: isRed(suit) ? '#c11616' : '#2d3036', pale: '#fff', red: isRed(suit) ? '#ff6a2e' : '#e8ecef' });
  const heart = suit => at(0, 0, circle(0, 0, 25, { ...o }) + circle(0, 0, 20, { fill: '#101014', stroke: PIN, 'stroke-width': 1.2 }) + pip('thorn', suit, 0, 0, 28, { fill: fill(suit) }));
  const parts = {
    J: suit => crossed(at(0, -10, plug(suit), 1.5), 38) + at(0, 14, heart(suit), 1.1),
    Q: suit => mirror(at(10, -6, wing(CHROME, '#0c0c0f', 1.4), 0.72, -6)) + crossed(at(0, -14, piston, 0.92), 30) + at(0, 4, heart(suit), 0.9) + at(0, -70, crown('Q', metal(suit), 1.2), 1.15),
    K: suit => at(0, 34, engine(CHROME, '#0c0c0f', '#2d3036', pip('thorn', suit, 0, -42, 23, { fill: fill(suit) })), 1.12) + at(0, -58, crown('K', metal(suit), 1.2), 1.1),
  };
  const smallFlame = 'M0,0C-14,-8 -18,-24 -8,-36C-8,-28 -4,-26 -2,-30C-4,-44 2,-54 12,-62C10,-48 20,-42 22,-28C26,-32 26,-38 24,-42C34,-30 34,-10 18,0Z';

  return {
    id: 'hellfire',
    name: 'Hellfire',
    note: 'Gloss-black cards in chrome and flame. Spark plugs, winged pistons and a crowned V-twin; hot-rod flames on the back.',
    face: (rank, suit) => card({ fill: BLACK, defs: defs + FACE_FIRE, edge: '#4a4c54' },
      rect(7.500, 7.500, 235, 335, { rx: 10, fill: 'none', stroke: isRed(suit) ? PIN : '#8d979f', 'stroke-width': 1.3 }) +
      (rank === 0
        ? at(125, 175, group(pinstripe, { transform: 'translate(0 -106) scale(.82)' }) + group(pinstripe, { transform: 'translate(0 106) scale(.82 -.82)' }) + pip('thorn', suit, 0, 0, 128, { fill: fill(suit) }) + pip('thorn', suit, 0, 0, 104, { stroke: '#101014', 'stroke-width': 1.6 }))
        : rank < 10
          ? spots(rank, (x, y, turn) => pip('thorn', suit, x, y, 45, { fill: fill(suit) }, turn), { dx: 42, dy: 110 })
          : at(125, 175, circle(0, 0, 90, { fill: isRed(suit) ? '#3a0f0c' : '#23252b', stroke: isRed(suit) ? PIN : '#8d979f', 'stroke-width': 1.6 }) + spin(12, i => at(0, -82, path(smallFlame, { fill: isRed(suit) ? FIRE : '#8d979f', opacity: 0.9 }), i % 2 ? 0.42 : 0.55)) + circle(0, 0, 80, { fill: '#121216', stroke: isRed(suit) ? PIN : '#8d979f', 'stroke-width': 1.2 }) + parts[RANKS[rank]](suit))) +
      twice('index', lineText(RANKS[rank], { x: 30, y: 53, h: 37, sx: rank === 9 ? 0.86 : 1.02, track: 18, cap: 'square', join: 'round', strokes: isRed(suit) ? [['#ff5a2c', 17]] : [['#e8ecef', 17]] }) + pip('thorn', suit, 30, 78, 30, { fill: fill(suit) }))),
    back: () => card({ fill: BLACK, defs: defs + heat('fire', [0, 350, 0, 170]) + shade('core', [[0, '#fff6c4'], [0.5, '#ffd354'], [1, '#ff9a2a']], [0, 350, 0, 240]), edge: '#000' },
      `<clipPath id="licks"><path d="${flame(0)}"/></clipPath>` + twice('flames', path(flame(0), { fill: FIRE, stroke: '#ffd98a', 'stroke-width': 2 }) + group(at(6, 118, path(flame(0), { fill: 'url(#core)', opacity: 0.9 }), [1, 0.76]), { 'clip-path': 'url(#licks)' })) +
      at(125, 175, circle(0, 0, 58, { fill: '#0b0b0e', stroke: CHROME, 'stroke-width': 5 }) + circle(0, 0, 52, { fill: 'none', stroke: PIN, 'stroke-width': 1.2 }) + at(0, 23, engine(CHROME, '#0c0c0f', '#2d3036', pip('thorn', 0, 0, -42, 22, { fill: '#ff6a2e' })), 0.8)) +
      rect(5, 5, 240, 340, { rx: 12, fill: 'none', stroke: '#0b0b0e', 'stroke-width': 10 }) + rect(10.500, 10.500, 229, 329, { rx: 8, fill: 'none', stroke: CHROME, 'stroke-width': 2.6 })),
  };
})();

export default { id: 'outlaw', name: 'Motorcycle & outlaw', sets: [ink, rider, flames] };
