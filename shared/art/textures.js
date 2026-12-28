// Surfaces for the sudoku and word search boards and the space around them. There are no image files: each is worked out
// once, as a tile that repeats without a visible join. Wood and leather come from the card tables.

import { randomFrom, clouds, mix, grain, hairs, each, tile as tableTile } from './tables.js';

const TAU = Math.PI * 2;

// Every texture is a sheet of numbers around 0: above is lighter, below is darker.
const TEXTURES = {
  // Short pulp fibres and a slightly cloudy sheet.
  newsprint: size => mix(size,
    [hairs(size, (size * size) / 160, [5, 16], r => r() * TAU, 101, 0.3), 0.42], [grain(size, 102), 0.3], [clouds(size, 60, 60, 103), 0.3], [clouds(size, 6, 6, 104), 0.3]),

  // Long, silky fibres in thin handmade paper.
  handmade: size => mix(size,
    [hairs(size, (size * size) / 1500, [40, 130], r => r() * TAU, 111, 0.05), 0.55], [grain(size, 112), 0.16], [clouds(size, 34, 34, 113), 0.16], [clouds(size, 5, 5, 114), 0.34]),

  // Plain-woven cotton: threads over and under, each a slightly different shade.
  cotton: size => {
    const random = randomFrom(121);
    const count = size / 4;
    const [across, down] = [0, 1].map(() => Array.from({ length: count }, () => random() * 2 - 1));
    const weave = each(size, (x, y) => {
      const [i, j] = [x >> 2, y >> 2];
      const over = (i + j) % 2;
      const round = over ? Math.sin(((y % 4) + 0.5) * Math.PI / 4) : Math.sin(((x % 4) + 0.5) * Math.PI / 4);
      return round * 0.7 - 0.5 + (over ? across[j] : down[i]) * 0.42 + (over ? 0.1 : -0.1);
    });
    return mix(size, [weave, 0.8], [grain(size, 122), 0.22], [clouds(size, 5, 7, 123), 0.3]);
  },

  // Silk with a fine crosswise rib.
  ribbed: size => {
    const random = randomFrom(131);
    const tone = Array.from({ length: size / 6 }, () => random() * 2 - 1);
    return mix(size, [each(size, (x, y) => Math.sin(((y % 6) + 0.5) * Math.PI / 6) - 0.62 + tone[Math.floor(y / 6) % tone.length] * 0.16), 0.9],
      [grain(size, 132), 0.14], [clouds(size, 40, 4, 133), 0.16]);
  },

  // Glaze: smooth, with a faint net of fine cracks.
  glaze: size => mix(size, [cracks(size, 13, 141), 0.62], [clouds(size, 4, 4, 142), 0.42], [clouds(size, 15, 15, 143), 0.14], [grain(size, 144), 0.05]),

  // Veins that drift one way across a cloudy ground, a few of them sharp and most of them soft.
  marble: size => {
    const [bend, sway, curl] = [clouds(size, 3, 3, 151), clouds(size, 6, 6, 152), clouds(size, 17, 17, 153)];
    const [fade, faint, haze] = [clouds(size, 4, 4, 155), clouds(size, 6, 6, 156), clouds(size, 9, 5, 157)];
    const veins = each(size, (x, y) => {
      const i = y * size + x;
      // Slanting bands, bent out of line. Whole numbers of bands keep the tile's edges matching.
      const vein = (across, down, lean, wobble) => Math.abs(Math.sin(Math.PI * ((x * across + y * down) / size + bend[i] * lean + sway[i] * wobble + curl[i] * 0.035)));
      const main = vein(1, 2, 0.62, 0.2);
      const side = vein(3, -1, 0.8, 0.3);
      const strong = Math.max(0, fade[i] + 0.3);
      const weak = Math.max(0, faint[i] + 0.1);
      return -(0.85 * Math.max(0, 1 - main * 26) * strong + 0.6 * Math.max(0, 1 - main * 3.4) ** 2 * strong + 0.55 * Math.max(0, 1 - side * 34) * weak + 0.28 * Math.max(0, 1 - side * 4) ** 2 * weak);
    });
    return mix(size, [veins, 1], [haze, 0.1], [clouds(size, 5, 5, 158), 0.12], [grain(size, 159), 0.03]);
  },

  // Metal brushed from side to side.
  brushed: size => mix(size, [clouds(size, 3, size / 2, 161), 0.5], [clouds(size, 9, size / 3, 162), 0.42], [grain(size, 163), 0.1]),

  // Painted plaster.
  plaster: size => mix(size, [clouds(size, 70, 70, 171), 0.4], [clouds(size, 140, 140, 172), 0.4], [clouds(size, 9, 9, 173), 0.24], [grain(size, 174), 0.14]),

  // Polished, with nothing to see but a trace of unevenness.
  polished: size => mix(size, [clouds(size, 5, 5, 181), 0.3], [grain(size, 182), 0.08]),
};

// Thin dark lines halfway between scattered points.
function cracks(size, cells, seed) {
  const step = size / cells;
  const random = randomFrom(seed);
  const points = Array.from({ length: cells * cells }, () => [random(), random()]);
  const [bendX, bendY, fade] = [clouds(size, 30, 30, seed + 1000), clouds(size, 30, 30, seed + 2000), clouds(size, 8, 8, seed + 3000)];
  return each(size, (x, y) => {
    const i = y * size + x;
    const [px, py] = [x / step + bendX[i] * 0.09, y / step + bendY[i] * 0.09];
    const [cx, cy] = [Math.floor(px), Math.floor(py)];
    let [near, next] = [9, 9];
    for (let j = -1; j <= 1; j++) {
      for (let k = -1; k <= 1; k++) {
        const p = points[((cy + j + cells) % cells) * cells + ((cx + k + cells) % cells)];
        const d = Math.hypot(cx + k + p[0] - px, cy + j + p[1] - py);
        if (d < near) [next, near] = [near, d];
        else if (d < next) next = d;
      }
    }
    return -Math.max(0, 1 - (next - near) * step * 0.7) * (0.5 + 0.5 * fade[i]);
  });
}

const sheets = new Map();
// Pixels for one square tile, as red, green, blue, alpha. `turned` swaps across and down.
export function tile(material, size, turned = false) {
  const { texture, colour, depth } = material;
  if (!TEXTURES[texture]) return tableTile(material, size, turned);
  // Several themes can share a texture in different colours, so each sheet is kept.
  const key = `${texture} ${size}`;
  if (!sheets.has(key)) sheets.set(key, TEXTURES[texture](size));
  const sheet = sheets.get(key);
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const light = 1 + depth * sheet[turned ? x * size + y : y * size + x];
      const at = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) pixels[at + c] = colour[c] * light;
      pixels[at + 3] = 255;
    }
  }
  return pixels;
}
