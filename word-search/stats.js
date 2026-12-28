// What the player has done so far. There is no timer anywhere in the game, so no times are kept.
// A game is counted once: when every word is found, or when it's given up for another after being started.

import { LEVELS } from './rules.js';

const KEPT = ['played', 'solved', 'noHints', 'words'];
const count = value => (Number.isInteger(value) && value > 0 ? value : 0);

// Fills in anything missing, so older or damaged saves still load.
export function readStats(saved) {
  const stats = { row: count(saved?.row), bestRow: count(saved?.bestRow) };
  for (const { id } of LEVELS) stats[id] = Object.fromEntries(KEPT.map(name => [name, count(saved?.[id]?.[name])]));
  return stats;
}

export function record(stats, game) {
  if (game.counted) return;
  game.counted = true;
  const level = stats[game.level];
  level.played++;
  // Words marked by a hint don't count as found.
  level.words += game.found.length - game.shown;
  stats.row = game.solved ? stats.row + 1 : 0;
  stats.bestRow = Math.max(stats.bestRow, stats.row);
  if (!game.solved) return;
  level.solved++;
  if (game.hints === 0) level.noHints++;
}

// Every level added together.
export const total = stats => Object.fromEntries(KEPT.map(name => [name, LEVELS.reduce((sum, { id }) => sum + stats[id][name], 0)]));
