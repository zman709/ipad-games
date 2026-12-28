// Card tables: a cloth and the rail around it. There are no image files. Each texture is worked out
// once, as a tile that repeats without a visible join, so switching tables is instant and works offline.

export const TABLES = [
  {
    id: 'club-green', name: 'Club Green',
    note: 'Wool baize, as in a card room. Mahogany rail.',
    cloth: { texture: 'baize', colour: [34, 112, 70], depth: 0.17 },
    rail: { texture: 'wood', colour: [104, 44, 28], depth: 0.42 }, trim: '#c9a45c',
  },
  {
    id: 'midnight', name: 'Midnight',
    note: 'Casino speed cloth in a fine diagonal twill. Black leather rail.',
    cloth: { texture: 'twill', colour: [44, 80, 128], depth: 0.15 },
    rail: { texture: 'leather', colour: [44, 43, 48], depth: 0.5 }, trim: '#aeb8c4',
  },
  {
    id: 'claret', name: 'Claret',
    note: 'Deep red velvet with a soft, uneven nap. Walnut rail.',
    cloth: { texture: 'velvet', colour: [130, 34, 54], depth: 0.2 },
    rail: { texture: 'wood', colour: [92, 62, 40], depth: 0.45 }, trim: '#d0a95f',
  },
  {
    id: 'saddle', name: 'Saddle',
    note: 'Worn tan suede for a saloon or workshop. Stitched leather rail.',
    cloth: { texture: 'suede', colour: [134, 89, 53], depth: 0.2 },
    rail: { texture: 'leather', colour: [84, 47, 26], depth: 0.45 }, trim: '#e2c391', stitched: true,
  },
  {
    id: 'pewter', name: 'Pewter',
    note: 'Grey herringbone flannel, where black cards stand out best. Ebony rail.',
    cloth: { texture: 'herringbone', colour: [118, 125, 132], depth: 0.15 },
    rail: { texture: 'wood', colour: [48, 44, 44], depth: 0.4 }, trim: '#d5dade',
  },
];

// The same numbers every time, so a table always looks the same.
export function randomFrom(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Soft blotches from -1 to 1, `across` by `down` of them, matching at opposite edges.
export function clouds(size, across, down, seed) {
  const random = randomFrom(seed);
  const grid = Float32Array.from({ length: across * down }, () => random() * 2 - 1);
  const out = new Float32Array(size * size);
  const ease = t => t * t * (3 - 2 * t);
  const columns = Array.from({ length: size }, (_, x) => {
    const gx = (x / size) * across;
    const x0 = Math.floor(gx);
    return [x0, (x0 + 1) % across, ease(gx - x0)];
  });
  for (let y = 0; y < size; y++) {
    const gy = (y / size) * down;
    const y0 = Math.floor(gy);
    const top = y0 * across;
    const low = ((y0 + 1) % down) * across;
    const ty = ease(gy - y0);
    for (let x = 0; x < size; x++) {
      const [x0, x1, tx] = columns[x];
      const a = grid[top + x0] + (grid[top + x1] - grid[top + x0]) * tx;
      const b = grid[low + x0] + (grid[low + x1] - grid[low + x0]) * tx;
      out[y * size + x] = a + (b - a) * ty;
    }
  }
  return out;
}

// Adds several layers together: [layer, strength] pairs.
export const mix = (size, ...layers) => {
  const out = new Float32Array(size * size);
  for (const [layer, strength] of layers) for (let i = 0; i < out.length; i++) out[i] += layer[i] * strength;
  return out;
};
export const grain = (size, seed) => {
  const random = randomFrom(seed);
  return Float32Array.from({ length: size * size }, () => random() * 2 - 1);
};
// Short stray hairs. `angle(random)` gives the direction of each one.
export function hairs(size, count, [shortest, longest], angle, seed, curl = 0.12) {
  const random = randomFrom(seed);
  const out = new Float32Array(size * size);
  const wrap = v => ((Math.round(v) % size) + size) % size;
  for (let n = 0; n < count; n++) {
    let x = random() * size;
    let y = random() * size;
    let turn = angle(random);
    const bend = (random() - 0.5) * curl;
    const tone = (random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.65);
    const length = shortest + random() * (longest - shortest);
    for (let i = 0; i < length; i++) {
      out[wrap(y) * size + wrap(x)] += tone * 0.6;
      x += Math.cos(turn);
      y += Math.sin(turn);
      turn += bend;
    }
  }
  return out;
}
export const each = (size, fn) => {
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) out[y * size + x] = fn(x, y);
  return out;
};

// Every texture is a sheet of numbers around 0: above is lighter, below is darker.
const TEXTURES = {
  baize: size => mix(size,
    [hairs(size, (size * size) / 24, [8, 26], r => r() * Math.PI * 2, 11), 0.62], [grain(size, 12), 0.35], [clouds(size, 40, 40, 13), 0.3], [clouds(size, 7, 7, 14), 0.2]),

  twill: size => {
    const count = size / 8;
    const random = randomFrom(21);
    const tone = Array.from({ length: count }, () => random() * 2 - 1);
    const weave = each(size, (x, y) => 0.6 * Math.sin(((x + y) * Math.PI) / 4) + 0.24 * Math.sin(((x - y) * Math.PI) / 8) + 0.22 * tone[((x + y) >> 3) % count]);
    return mix(size, [weave, 0.8], [grain(size, 22), 0.34], [clouds(size, 9, 9, 23), 0.14]);
  },

  velvet: size => mix(size,
    [clouds(size, 9, 5, 31), 0.3], [clouds(size, 26, 11, 32), 0.3], [hairs(size, (size * size) / 30, [4, 13], r => Math.PI / 2 + (r() - 0.5) * 0.7, 33), 0.5], [grain(size, 34), 0.32]),

  suede: size => mix(size,
    [clouds(size, 8, 8, 41), 0.26], [clouds(size, 21, 21, 42), 0.32], [clouds(size, 56, 56, 43), 0.36], [clouds(size, 150, 150, 44), 0.36], [grain(size, 45), 0.26]),

  herringbone: size => {
    const wide = 24;
    const random = randomFrom(51);
    const tone = Array.from({ length: (size / wide) * (size / 8) }, () => random() * 2 - 1);
    const weave = each(size, (x, y) => {
      const column = Math.floor(x / wide);
      const inside = x % wide;
      const t = (y + (column % 2 ? inside : wide - 1 - inside)) % size;
      const seam = inside === 0 || inside === wide - 1 ? -0.5 : 0;
      return 0.62 * Math.sin((t * Math.PI) / 4) + 0.34 * tone[column * (size / 8) + (t >> 3)] + seam;
    });
    return mix(size, [weave, 0.8], [grain(size, 52), 0.42], [clouds(size, 9, 9, 53), 0.12]);
  },

  wood: size => mix(size,
    [clouds(size, 2, 34, 61), 0.5], [clouds(size, 3, 90, 62), 0.42], [clouds(size, 5, 9, 63), 0.3], [hairs(size, size * 1.6, [14, 60], r => (r() - 0.5) * 0.05, 64, 0.002), 0.4], [grain(size, 65), 0.1]),

  // Pebbled hide: dark creases halfway between scattered points.
  leather: size => {
    const cells = Math.round(size / 11);
    const step = size / cells;
    const random = randomFrom(71);
    const points = Array.from({ length: cells * cells }, () => [random(), random(), random()]);
    const pebbles = each(size, (x, y) => {
      const cx = Math.floor(x / step);
      const cy = Math.floor(y / step);
      let near = 9;
      let next = 9;
      let tone = 0;
      for (let j = -1; j <= 1; j++) {
        for (let i = -1; i <= 1; i++) {
          const p = points[((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells)];
          const d = Math.hypot(cx + i + p[0] - x / step, cy + j + p[1] - y / step);
          if (d < near) [next, near, tone] = [near, d, p[2]];
          else if (d < next) next = d;
        }
      }
      return Math.min(1, (next - near) * 3.2) * 0.9 - 0.62 + (tone - 0.5) * 0.3 - near * 0.2;
    });
    return mix(size, [pebbles, 0.8], [clouds(size, 6, 6, 72), 0.25], [grain(size, 73), 0.12]);
  },
};

// Pixels for one square tile, as red, green, blue, alpha. `turned` swaps across and down, for upright rails.
export function tile({ texture, colour, depth }, size, turned = false) {
  const sheet = TEXTURES[texture](size);
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const light = 1 + depth * sheet[turned ? x * size + y : y * size + x];
      const at = (y * size + x) * 4;
      pixels[at] = colour[0] * light;
      pixels[at + 1] = colour[1] * light;
      pixels[at + 2] = colour[2] * light;
      pixels[at + 3] = 255;
    }
  }
  return pixels;
}
