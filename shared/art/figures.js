// People, skulls and regalia used on the court cards. Everything is drawn around 0,0.
// Colours are passed in as `c`: line, skin, hair, metal, a (robe), b (panel), pale (fur and highlights), red (lips and jewels).

import { path, line, circle, ellipse, rect, group, at, mirror, range } from './kit.js';

const outlined = (c, w = 1.4) => ({ stroke: c.line, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });

// ---------- Crowns ----------

export function crown(rank, c, w = 1.3) {
  const o = outlined(c, w);
  if (rank === 'K') {
    return path('M-23,-19L-30,-46L-15,-34L0,-56L15,-34L30,-46L23,-19Z', { fill: c.metal, ...o }) +
      path('M-14,-24L-15,-34M14,-24L15,-34M0,-26V-44', { ...o, 'stroke-width': w * 0.7 }) +
      path('M-25,-16C-12,-22 12,-22 25,-16L24,-25C12,-31 -12,-31 -24,-25Z', { fill: c.a, ...o }) +
      [-30, 0, 30].map((x, i) => circle(x, i === 1 ? -58 : -48, 3.6, { fill: c.red, ...o })).join('') +
      [-14, 0, 14].map((x, i) => rect(x - 2.5, i === 1 ? -26.5 : -25, 5, 5, { fill: c.pale, ...o, 'stroke-width': w * 0.6, transform: `rotate(45 ${x} ${i === 1 ? -24 : -22.500})` })).join('');
  }
  if (rank === 'Q') {
    return path('M-21,-20C-25,-30 -26,-36 -27,-44C-22,-40 -17,-37 -13,-33C-11,-40 -6,-46 0,-52C6,-46 11,-40 13,-33C17,-37 22,-40 27,-44C26,-36 25,-30 21,-20Z', { fill: c.metal, ...o }) +
      path('M-22,-18C-10,-24 10,-24 22,-18L21,-25C10,-30 -10,-30 -21,-25Z', { fill: c.b, ...o }) +
      [[-27, -46], [-13, -35], [0, -54], [13, -35], [27, -46]].map(([x, y]) => circle(x, y, 2.8, { fill: c.pale, ...o, 'stroke-width': w * 0.8 })).join('') +
      circle(0, -36, 3.4, { fill: c.red, ...o, 'stroke-width': w * 0.7 });
  }
  return path('M20,-30C34,-34 46,-48 44,-60C36,-58 30,-62 24,-56C18,-50 14,-42 12,-32Z', { fill: c.b, ...o }) +
    line('M16,-32C26,-38 36,-48 42,-58M22,-37L20,-46M28,-42L27,-53M31,-45L39,-47M25,-39L35,-40', c.line, w * 0.6) +
    path('M-25,-17C-31,-34 -14,-46 6,-43C24,-41 31,-29 25,-17Z', { fill: c.a, ...o }) +
    path('M-27,-15C-12,-22 12,-22 27,-15L26,-23C12,-29 -12,-29 -26,-23Z', { fill: c.metal, ...o }) +
    circle(14, -31, 4, { fill: c.red, ...o, 'stroke-width': w * 0.8 });
}

// ---------- Front-facing head ----------

export function head(rank, c, w = 1.4) {
  const o = outlined(c, w);
  const thin = { ...o, 'stroke-width': w * 0.65 };
  const hair = {
    K: 'M-18,-20C-33,-18 -34,-2 -30,6C-37,11 -34,22 -26,23C-20,24 -16,18 -18,8Z',
    Q: 'M-17,-22C-34,-20 -38,0 -33,14C-39,22 -35,34 -26,35C-17,36 -14,26 -17,14Z',
    J: 'M-18,-20C-31,-16 -33,2 -31,12C-38,16 -34,28 -25,27C-17,26 -16,16 -18,6Z',
  }[rank];
  const waves = {
    K: 'M-23,-14C-28,-4 -25,4 -22,12M-27,-6C-29,2 -26,8 -24,18M-31,12C-28,10 -25,14 -27,18',
    Q: 'M-22,-16C-31,-2 -28,8 -24,16M-27,-10C-33,4 -30,12 -28,26M-33,22C-29,18 -23,22 -26,29',
    J: 'M-23,-14C-29,-2 -26,6 -23,14M-27,-6C-31,6 -28,12 -27,20M-32,20C-29,16 -24,18 -26,23',
  }[rank];
  const face = rank === 'K'
    ? 'M-19,-20C-21,4 -16,26 0,31C16,26 21,4 19,-20Z'
    : 'M-18,-20C-21,2 -15,20 0,29C15,20 21,2 18,-20Z';
  const eye = path('M-14,-4Q-8.500,-9 -3.500,-4Q-8.500,-0.500 -14,-4Z', { fill: c.pale, ...thin }) + circle(-8.500, -4.500, 1.9, { fill: c.line }) +
    line(rank === 'Q' ? 'M-14,-10Q-9,-14 -3,-10' : 'M-15,-9Q-9,-13 -3,-9', c.line, w * (rank === 'K' ? 1.5 : 0.9));
  const beard = rank !== 'K' ? '' :
    path('M-19.500,2C-22,26 -15,46 0,54C15,46 22,26 19.500,2C16,9 11,12 6,11C2,10 -2,10 -6,11C-11,12 -16,9 -19.500,2Z', { fill: c.hair, ...o }) +
    line('M-14,16C-13,28 -9,38 -3,46M14,16C13,28 9,38 3,46M-8,20C-7,30 -4,38 0,46M8,20C7,30 4,38 0,46M0,22V34', c.line, w * 0.6) +
    path('M0,10C-6,7 -13,9 -18,16C-12,17 -4,16 0,13C4,16 12,17 18,16C13,9 6,7 0,10Z', { fill: c.hair, ...o });
  const lips = path(rank === 'Q' ? 'M-5,15Q-2,12.500 0,14Q2,12.500 5,15Q0,20 -5,15Z' : 'M-5,16Q0,14 5,16Q0,19.500 -5,16Z', { fill: c.red, ...thin, 'stroke-width': w * 0.45 });
  const cheeks = rank === 'Q' ? circle(-11, 7, 3.4, { fill: c.red, opacity: 0.28 }) + circle(11, 7, 3.4, { fill: c.red, opacity: 0.28 }) : '';
  return mirror(path(hair, { fill: c.hair, ...o }) + line(waves, c.line, w * 0.6)) +
    path(face, { fill: c.skin, ...o }) + cheeks + mirror(eye) +
    line('M1.500,-6L-3,6Q0,9 3.500,6', c.line, w * 0.8) +
    beard + (rank === 'K' ? path('M-4,17Q0,15.500 4,17Q0,20 -4,17Z', { fill: c.red }) : lips) +
    crown(rank, c, w * 0.95);
}

// ---------- Things courts hold ----------

export function sword(c, w = 1.2) {
  const o = outlined(c, w);
  return path('M-4,20V-62L0,-72L4,-62V20Z', { fill: c.pale, ...o }) + line('M0,-60V18', c.line, w * 0.6) +
    path('M-17,18C-10,22 10,22 17,18L18,24C10,28 -10,28 -18,24Z', { fill: c.metal, ...o }) +
    rect(-3.5, 26, 7, 22, { fill: c.a, ...o }) + circle(0, 52, 5, { fill: c.metal, ...o });
}
export function halberd(c, w = 1.2) {
  const o = outlined(c, w);
  return rect(-2.500, -50, 5, 110, { fill: c.metal, ...o }) +
    path('M0,-74L6,-50L0,-44L-6,-50Z', { fill: c.pale, ...o }) +
    path('M2,-46C12,-54 22,-50 24,-40C25,-30 16,-20 2,-24Z', { fill: c.pale, ...o }) +
    path('M-2,-42L-15,-36L-2,-30Z', { fill: c.pale, ...o }) + line('M18,-46C21,-38 18,-30 12,-26', c.line, w * 0.6);
}
export function rose(c, w = 1.2) {
  const o = outlined(c, w);
  return line('M0,-30C3,-6 -3,24 0,52', c.line, w * 2.6) + line('M0,-30C3,-6 -3,24 0,52', c.leaf ?? c.metal, w * 1.3) +
    path('M1,-6C10,-16 20,-14 22,-8C16,-2 8,0 1,-6Z', { fill: c.leaf ?? c.metal, ...o }) +
    path('M0,10C-10,0 -20,2 -22,8C-16,14 -8,16 0,10Z', { fill: c.leaf ?? c.metal, ...o }) +
    range(5, i => i * 72 - 90).map(a => ellipse(0, -9, 8, 8.5, { fill: c.red, ...o, transform: `translate(0 -42) rotate(${a + 90})` })).join('') +
    circle(0, -42, 7.5, { fill: c.red, ...o }) + line('M-4,-43C-3,-48 4,-48 4,-42C4,-38 -1,-38 -1,-42', c.line, w * 0.8);
}
// A fist wrapped around something upright.
const fist = (c, w = 1.2) =>
  range(4, i => rect(-9, -10 + i * 5.2, 18, 5.6, { rx: 2.8, fill: c.skin, ...outlined(c, w * 0.85) })).join('') +
  path('M-9,-6C-15,-4 -15,8 -9,12Z', { fill: c.skin, ...outlined(c, w * 0.85) });

// ---------- Half of a double-ended court ----------

// Reaches from y = -58 to y = 83, where the upside-down half begins, and 84 to each side.
export function bust(rank, c, { w = 1.4, trim = 0, weave = '' } = {}) {
  const o = outlined(c, w);
  const thin = { ...o, 'stroke-width': w * 0.65 };
  const held = { K: sword, Q: rose, J: halberd }[rank];
  const robe = 'M-12,26C-34,36 -64,34 -86,54V90H86V54C64,34 34,36 12,26Z';
  const sleeve = [
    // Bands of colour, chevrons or lozenges down each sleeve.
    path('M-86,64C-66,46 -46,46 -30,48L-32,58C-48,56 -66,58 -86,76Z', { fill: c.b, ...o }) + path('M-86,84C-68,66 -48,64 -33,66L-34,72C-48,71 -66,74 -80,90H-86Z', { fill: c.metal, ...o }),
    range(5, i => path(`M${-80 + i * 11},${58 - i * 2.4}l6,9l-6,9l-6,-9Z`, { fill: i % 2 ? c.metal : c.b, ...thin })).join('') + line('M-86,82C-66,66 -48,66 -31,66', c.metal, 4) + line('M-86,79C-66,63 -48,63 -31,63M-86,85C-66,69 -48,69 -31,69', c.line, w * 0.7),
    range(4, i => path(`M${-84 + i * 14},${88}C${-80 + i * 14},${70} ${-74 + i * 14},${54 - i} ${-66 + i * 14},${46 - i * 2}l7,-2C${-66 + i * 14},${56} ${-72 + i * 14},${72} ${-76 + i * 14},${88}Z`, { fill: i % 2 ? c.metal : c.b, ...thin })).join(''),
  ][trim % 3];
  const collar = rank === 'Q'
    ? path('M-22,26C-14,50 14,50 22,26L36,38C18,68 -18,68 -36,38Z', { fill: c.pale, ...o }) +
      [[-26, 42], [-14, 51], [0, 54], [14, 51], [26, 42]].map(([x, y]) => circle(x, y, 2.6, { fill: c.metal, ...thin })).join('')
    : path('M-20,28C-14,42 14,42 20,28L38,38C20,62 -20,62 -38,38Z', { fill: c.pale, ...o }) +
      [[-28, 40], [-17, 48], [17, 48], [28, 40], [-6, 52], [6, 52]].map(([x, y]) => path(`M${x},${y - 3}l2,5h-4Z`, { fill: c.line })).join('');
  const neck = rank === 'K' ? '' : path('M-9,18V32C-6,40 6,40 9,32V18Z', { fill: c.skin, ...o });
  return path(robe, { fill: c.a, ...o }) + (weave ? path(robe, { fill: weave }) : '') + mirror(sleeve) +
    path('M-17,40H17L24,90H-24Z', { fill: c.b, ...o }) +
    line('M-12,42L-17,90M12,42L17,90', c.metal, 2.4) +
    [62, 76].map((y, i) => path(`M0,${y - 7}l${5 + i},7l${-5 - i},7l${-5 - i},-7Z`, { fill: c.metal, ...thin })).join('') +
    neck + collar + at(53, 6, held(c, w * 0.9)) + at(53, 46, fist(c, w)) + head(rank, c, w);
}

// ---------- Standing figure, for one-way courts ----------

// Head at 0,0; feet near y = 236.
export function standing(rank, c, { w = 1.6 } = {}) {
  const o = outlined(c, w);
  const thin = { ...o, 'stroke-width': w * 0.6 };
  const held = { K: sword, Q: rose, J: halberd }[rank];
  const cloak = rank === 'J'
    ? path('M-20,30C-44,44 -48,110 -44,150H44C48,110 44,44 20,30Z', { fill: c.b, ...o })
    : path('M-20,28C-54,44 -62,150 -70,232H70C62,150 54,44 20,28Z', { fill: c.b, ...o }) + line('M-50,90C-54,140 -58,190 -60,230M50,90C54,140 58,190 60,230', c.line, w * 0.7);
  const legs = rank === 'J'
    ? mirror(path('M-22,140H-3V214H-19Z', { fill: c.metal, ...o }) + line('M-13,146L-12,210', c.line, w * 0.6) +
        path('M-20,212H-3V226H-36C-36,220 -26,220 -20,212Z', { fill: c.line, ...o }) + path('M-23,168H-2V175H-22Z', { fill: c.red, ...thin }))
    : '';
  const gown = {
    J: 'M-16,30C-24,60 -22,84 -24,96C-32,120 -38,140 -40,156H40C38,140 32,120 24,96C22,84 24,60 16,30Z',
    Q: 'M-15,30C-22,56 -16,76 -14,88C-34,120 -48,190 -52,232H52C48,190 34,120 14,88C16,76 22,56 15,30Z',
    K: 'M-18,30C-28,60 -26,84 -28,96C-34,140 -40,190 -42,232H42C40,190 34,140 28,96C26,84 28,60 18,30Z',
  }[rank];
  const hem = rank === 'J' ? 156 : 232;
  const half = { J: 38, Q: 50, K: 40 }[rank];
  const front = path(`M-9,34H9L14,${hem}H-14Z`, { fill: c.pale, ...o }) +
    range(rank === 'J' ? 4 : 7, i => path(`M0,${50 + i * 26}l5,8l-5,8l-5,-8Z`, { fill: i % 2 ? c.metal : c.red, ...thin })).join('');
  const border = path(`M${-half + 2},${hem - 16}H${half - 2}L${half + 1},${hem}H${-half - 1}Z`, { fill: c.metal, ...o }) +
    range(rank === 'J' ? 7 : 9, i => { const n = rank === 'J' ? 7 : 9; const x = (i - (n - 1) / 2) * ((half * 1.8) / (n - 1)); return path(`M${x},${hem - 13}l4,5l-4,5l-4,-5Z`, { fill: c.a, ...thin }); }).join('');
  const arm = path('M-18,34C-34,42 -44,66 -46,88L-34,98C-28,84 -24,70 -20,62Z', { fill: c.a, ...o }) + path('M-47,80L-33,90L-36,100L-50,90Z', { fill: c.metal, ...o });
  const hand = path('M-50,90C-54,100 -50,108 -42,106C-38,104 -36,102 -37,98Z', { fill: c.skin, ...o });
  const belt = path(`M-${rank === 'Q' ? 16 : 26},84H${rank === 'Q' ? 16 : 26}V93H-${rank === 'Q' ? 16 : 26}Z`, { fill: c.metal, ...o }) + rect(-5, 82, 10, 13, { fill: c.pale, ...o });
  const neck = rank === 'K' ? '' : path('M-9,18V32C-6,40 6,40 9,32V18Z', { fill: c.skin, ...o });
  const collar = path('M-18,28C-12,40 12,40 18,28L28,36C14,54 -14,54 -28,36Z', { fill: c.pale, ...o });
  return cloak + legs + path(gown, { fill: c.a, ...o }) + front + border + belt + neck + collar +
    arm + hand + at(46, 58, held(c, w * 0.9)) + `<g transform="scale(-1 1)">${arm}</g>` + at(46, 100, fist(c, w * 0.9), 0.8) + head(rank, c, w * 0.9);
}

// ---------- Profile, facing left ----------

export const PROFILE = 'M4,-44C-14,-46 -27,-36 -28,-22C-28.500,-17 -27,-14 -29,-9C-31,-3 -38,4 -39,8C-39.500,11 -34,11.500 -32.500,13C-31.500,14.500 -34.500,17 -34,19.500C-33.700,21 -31,21.500 -31,22.500C-31,24 -33.500,25 -33,28C-32.500,31 -29,31 -29,34C-29,38 -31,41 -28,46C-24,51 -14,50 -6,46C-4,54 -6,62 -10,68C-18,76 -36,80 -46,92H46C40,78 26,70 22,60C19,50 20,40 22,30L30,-10C28,-34 18,-43 4,-44Z';

// ---------- Skull ----------

// About 110 tall. `c` needs bone, dark and shade.
export function skull(c, w = 2) {
  const o = { stroke: c.dark, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  return path('M0,-56C-36,-56 -50,-32 -47,-6C-46,6 -42,12 -36,17C-32,20 -31,24 -31,29C-31,35 -24,36 -19,35L-20,50C-14,57 14,57 20,50L19,35C24,36 31,35 31,29C31,24 32,20 36,17C42,12 46,6 47,-6C50,-32 36,-56 0,-56Z', { fill: c.bone, ...o }) +
    path('M20,-50C40,-38 46,-20 44,-4C43,6 38,12 33,16C30,18 29,24 29,29C28,33 24,34 19,33L20,50C14,57 6,56 2,56C8,40 10,24 14,16C30,8 34,-20 20,-50Z', { fill: c.shade, opacity: 0.55 }) +
    mirror(path('M-10,-8C-20,-16 -36,-12 -37,2C-38,14 -26,18 -17,14C-9,10 -6,0 -10,-8Z', { fill: c.dark }) + (c.eye ? circle(-22, 3, 4, { fill: c.eye }) : '')) +
    path('M0,8C-4,14 -9,22 -7,26C-4,29 -2,25 0,24C2,25 4,29 7,26C9,22 4,14 0,8Z', { fill: c.dark }) +
    line('M-18,37C-8,41 8,41 18,37M-13,35V53M-7,37V55M0,38V56M7,37V55M13,35V53', c.dark, w * 0.8) +
    line('M-34,-26C-30,-34 -24,-38 -18,-40M10,-54L5,-44L11,-38L6,-30M-40,18C-36,22 -34,22 -31,22M40,18C36,22 34,22 31,22', c.dark, w * 0.6);
}
export const crossbones = (c, w = 2) => [35, -35].map(a => group(
  path('M-62,-5C-70,-16 -84,-8 -78,0C-84,8 -70,16 -62,5H62C70,16 84,8 78,0C84,-8 70,-16 62,-5Z', { fill: c.bone, stroke: c.dark, 'stroke-width': w, 'stroke-linejoin': 'round' }), { transform: `rotate(${a})` })).join('');
