// The rules of sudoku: making puzzles, judging how hard they are, and playing them. No page or touch code.
//
// Cells are numbered 0-80, left to right and top to bottom. A whole board is written as 81 characters, with '0'
// for an empty cell. Sets of digits are kept as bits while working: bit 1 for a 1, up to bit 9 for a 9.

export const LEVELS = [
  { id: 'easy', name: 'Easy' },
  { id: 'medium', name: 'Medium' },
  { id: 'hard', name: 'Hard' },
];

const CELLS = Array.from({ length: 81 }, (_, cell) => cell);
const NINE = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const ALL = 0b1111111110;
const ROWS = NINE.map(r => NINE.map(c => r * 9 + c));
const COLUMNS = NINE.map(c => NINE.map(r => r * 9 + c));
const BOXES = NINE.map(b => NINE.map(i => (Math.floor(b / 3) * 3 + Math.floor(i / 3)) * 9 + (b % 3) * 3 + (i % 3)));
const LINES = [...ROWS, ...COLUMNS];
const UNITS = [...BOXES, ...LINES];
const UNITS_OF = CELLS.map(cell => UNITS.filter(unit => unit.includes(cell)));
const PEERS = CELLS.map(cell => [...new Set(UNITS_OF[cell].flat())].filter(other => other !== cell));

export const seeEachOther = (a, b) => PEERS[a].includes(b);

const bitCount = bits => { let n = 0; for (; bits; bits &= bits - 1) n++; return n; };
const COUNT = Array.from({ length: 1024 }, (_, bits) => bitCount(bits));
const digitOf = bit => 31 - Math.clz32(bit);

// ---------- Making a puzzle ----------

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const optionsAt = (grid, cell) => {
  let used = 0;
  for (const other of PEERS[cell]) used |= 1 << grid[other];
  return ALL & ~used;
};

// Counts the solutions of a grid, up to `limit`, trying the cell with the fewest options first. The grid is left as
// it was, unless `keep` is set: then it's left filled in with the last solution found.
function solve(grid, limit, { keep = false, random } = {}) {
  let best = -1;
  let options = 0;
  let fewest = 10;
  for (let cell = 0; cell < 81 && fewest > 1; cell++) {
    if (grid[cell]) continue;
    const open = optionsAt(grid, cell);
    if (COUNT[open] < fewest) [best, options, fewest] = [cell, open, COUNT[open]];
  }
  if (best < 0) return 1;
  let found = 0;
  const digits = DIGITS.filter(d => options & (1 << d));
  for (const digit of random ? shuffle(digits, random) : digits) {
    grid[best] = digit;
    found += solve(grid, limit - found, { keep, random });
    if (found >= limit) break;
  }
  if (!keep || found < limit) grid[best] = 0;
  return found;
}

// What each level asks for: how many numbers to stop at, and the hardest step the puzzle needs (see STEPS).
const RECIPES = {
  easy: { givens: [37, 41], needs: [1, 1] },
  medium: { givens: [29, 32], needs: [2, 2] },
  hard: { givens: [22, 28], needs: [3, 4] },
};

// Numbers are taken away in opposite pairs, so the pattern looks the same upside down, as in a newspaper.
function make(level, random) {
  const { givens: [fewest, most], needs: [easiest, hardest] } = RECIPES[level];
  for (;;) {
    const grid = Array(81).fill(0);
    solve(grid, 1, { keep: true, random });
    const solution = grid.join('');
    const target = fewest + Math.floor(random() * (most - fewest + 1));
    let left = 81;
    for (const cell of shuffle(CELLS.slice(0, 41), random)) {
      const pair = cell === 40 ? [40] : [cell, 80 - cell];
      if (left - pair.length < (level === 'hard' ? fewest : target)) continue;
      const kept = pair.map(c => grid[c]);
      for (const c of pair) grid[c] = 0;
      if (solve(grid, 2) === 1) left -= pair.length;
      else pair.forEach((c, i) => (grid[c] = kept[i]));
    }
    if (left > most) continue;
    const step = hardestStep(grid);
    if (step >= easiest && step <= hardest) return { givens: grid.join(''), solution };
  }
}

// ---------- Solving like a person ----------

// A working copy of a board: the numbers so far, and the digits still open in each empty cell.
const study = grid => ({ grid: [...grid], open: CELLS.map(cell => (grid[cell] ? 0 : optionsAt(grid, cell))) });

function put({ grid, open }, cell, digit) {
  grid[cell] = digit;
  open[cell] = 0;
  for (const other of PEERS[cell]) open[other] &= ~(1 << digit);
}

// Rules digits out of some cells. Returns whether anything changed.
function ruleOut({ open }, cells, bits) {
  let changed = false;
  for (const cell of cells) {
    if (!(open[cell] & bits)) continue;
    open[cell] &= ~bits;
    changed = true;
  }
  return changed;
}

function groups(list, size, from = 0) {
  if (size === 0) return [[]];
  const out = [];
  for (let i = from; i <= list.length - size; i++) for (const rest of groups(list, size - 1, i + 1)) out.push([list[i], ...rest]);
  return out;
}

// A digit with only one place left in a row, column or box.
function onlyPlace({ open }) {
  for (const unit of UNITS) {
    let once = 0;
    let twice = 0;
    for (const cell of unit) {
      twice |= once & open[cell];
      once |= open[cell];
    }
    const single = once & ~twice;
    if (!single) continue;
    const digit = digitOf(single & -single);
    return { cell: unit.find(cell => open[cell] & (1 << digit)), digit };
  }
  return null;
}

// A cell with only one digit left.
function onlyDigit({ open }) {
  const cell = open.findIndex(bits => COUNT[bits] === 1);
  return cell < 0 ? null : { cell, digit: digitOf(open[cell]) };
}

// All of a digit's places in one box lie on one line, or all of its places on a line lie in one box.
function locked(board) {
  for (const box of BOXES) {
    for (const line of LINES) {
      const shared = box.filter(cell => line.includes(cell));
      if (shared.length === 0) continue;
      const [boxRest, lineRest] = [box, line].map(unit => unit.filter(cell => !shared.includes(cell)));
      const seen = cells => cells.reduce((bits, cell) => bits | board.open[cell], 0);
      const [here, inBox, onLine] = [seen(shared), seen(boxRest), seen(lineRest)];
      if (ruleOut(board, lineRest, here & ~inBox) || ruleOut(board, boxRest, here & ~onLine)) return true;
    }
  }
  return false;
}

// Two or three cells that hold the same two or three digits between them. Looking at the cells left over instead
// finds the same thing the other way round, so larger groups cover "hidden" pairs and triples.
function shared(board, sizes) {
  for (const unit of UNITS) {
    const empty = unit.filter(cell => board.open[cell]);
    for (const size of sizes) {
      for (const [count, hidden] of [[size, false], [empty.length - size, true]]) {
        if (count < 2 || count >= empty.length) continue;
        if (!hidden && empty.filter(cell => COUNT[board.open[cell]] <= count).length < count) continue;
        for (const group of groups(empty, count)) {
          const bits = group.reduce((all, cell) => all | board.open[cell], 0);
          if (COUNT[bits] === count && ruleOut(board, empty.filter(cell => !group.includes(cell)), bits)) return true;
        }
      }
    }
  }
  return false;
}

// A digit with the same two places in two rows, so it can't be elsewhere in those two columns, or the reverse.
function xWing(board) {
  for (const [lines, across] of [[ROWS, COLUMNS], [COLUMNS, ROWS]]) {
    for (const digit of DIGITS) {
      const pairs = [];
      lines.forEach((line, i) => {
        const places = NINE.filter(j => board.open[line[j]] & (1 << digit));
        if (places.length === 2) pairs.push([i, ...places]);
      });
      for (const [[i, a, b], [j, c, d]] of groups(pairs, 2)) {
        if (a !== c || b !== d) continue;
        const keep = [lines[i][a], lines[i][b], lines[j][a], lines[j][b]];
        if (ruleOut(board, [...across[a], ...across[b]].filter(cell => !keep.includes(cell)), 1 << digit)) return true;
      }
    }
  }
  return false;
}

// From the easiest to spot to the hardest. The first two find a number; the others only rule some out.
const FINDERS = [[1, onlyPlace], [2, onlyDigit]];
const STEPS = [[3, locked], [3, board => shared(board, [2])], [4, board => shared(board, [3])], [4, xWing]];

// The next number that can be worked out, and the hardest step it took to get there. Null if it can't be.
function nextNumber(board) {
  let level = 0;
  for (;;) {
    for (const [step, find] of FINDERS) {
      const found = find(board);
      if (found) return { ...found, level: Math.max(level, step) };
    }
    const step = STEPS.find(([, narrow]) => narrow(board));
    if (!step) return null;
    level = Math.max(level, step[0]);
  }
}

// The hardest step a puzzle needs, or Infinity if these steps can't solve it.
export function hardestStep(givens) {
  const board = study([...givens].map(Number));
  let level = 0;
  while (board.grid.includes(0)) {
    const next = nextNumber(board);
    if (!next) return Infinity;
    level = Math.max(level, next.level);
    put(board, next.cell, next.digit);
  }
  return level;
}

export const countSolutions = (givens, limit = 2) => solve([...givens].map(Number), limit);

// ---------- Playing ----------

// `entries` are the player's numbers. `notes` maps a cell to its pencil marks, such as { 12: '358' }.
export const newGame = (level, random = Math.random) => ({
  level, ...make(level, random), entries: '0'.repeat(81), notes: {}, mistakes: 0, hints: 0, solved: false, counted: false,
});

// The same puzzle again. Earlier mistakes and hints still count, as the player has seen the answers.
export const restart = game => ({ ...game, entries: '0'.repeat(81), notes: {}, solved: false });

export const isGiven = (game, cell) => game.givens[cell] !== '0';
export const valueAt = (game, cell) => (isGiven(game, cell) ? game.givens[cell] : game.entries[cell]);
export const isFull = game => CELLS.every(cell => valueAt(game, cell) !== '0');
export const isStarted = game => /[1-9]/.test(game.entries) || Object.keys(game.notes).length > 0;
// How many of a digit are still to be placed.
export const remaining = (game, digit) => Math.max(0, 9 - CELLS.filter(cell => valueAt(game, cell) === digit).length);

const write = (game, cell, digit) => (game.entries = game.entries.slice(0, cell) + digit + game.entries.slice(cell + 1));

function setNotes(game, cell, digits) {
  if (digits) game.notes[cell] = digits;
  else delete game.notes[cell];
}

// Each of these changes the game and returns whether anything changed.

// `tidy` also clears that digit from the notes of every cell it rules out.
export function enter(game, cell, digit, tidy = true) {
  if (game.solved || isGiven(game, cell) || game.entries[cell] === digit) return false;
  write(game, cell, digit);
  setNotes(game, cell, '');
  if (digit !== game.solution[cell]) game.mistakes++;
  if (tidy) for (const other of PEERS[cell]) if (game.notes[other]) setNotes(game, other, game.notes[other].replace(digit, ''));
  game.solved = CELLS.every(c => valueAt(game, c) === game.solution[c]);
  return true;
}

export function toggleNote(game, cell, digit) {
  if (game.solved || valueAt(game, cell) !== '0') return false;
  const now = game.notes[cell] ?? '';
  setNotes(game, cell, now.includes(digit) ? now.replace(digit, '') : [...now, digit].sort().join(''));
  return true;
}

export function erase(game, cell) {
  if (game.solved || isGiven(game, cell) || (game.entries[cell] === '0' && !game.notes[cell])) return false;
  write(game, cell, '0');
  setNotes(game, cell, '');
  return true;
}

// Fills in one right number and returns its cell: the chosen cell if it needs one, or else the easiest to work out.
export function hint(game, chosen = null, tidy = true) {
  if (game.solved) return null;
  const right = cell => valueAt(game, cell) === game.solution[cell];
  let cell = chosen;
  if (cell === null || right(cell)) {
    const board = study(CELLS.map(c => (right(c) ? Number(valueAt(game, c)) : 0)));
    cell = nextNumber(board)?.cell ?? CELLS.find(c => !right(c));
  }
  game.hints++;
  enter(game, cell, game.solution[cell], tidy);
  return cell;
}

// The player's numbers to mark as wrong. `show` is 'all' for any wrong number, 'repeats' for only those that
// repeat in a row, column or box, or 'none'.
export function wrongCells(game, show) {
  if (show === 'none') return [];
  return CELLS.filter(cell => {
    if (isGiven(game, cell) || game.entries[cell] === '0') return false;
    if (show === 'all') return game.entries[cell] !== game.solution[cell];
    return PEERS[cell].some(other => valueAt(game, other) === game.entries[cell]);
  });
}

// Whether a saved game can be carried on with.
export function isValid(game) {
  const board = text => typeof text === 'string' && /^[0-9]{81}$/.test(text);
  return Boolean(game) && LEVELS.some(({ id }) => id === game.level) && board(game.givens) && board(game.entries) && board(game.solution) &&
    !game.solution.includes('0') && CELLS.every(cell => !isGiven(game, cell) || (game.givens[cell] === game.solution[cell] && game.entries[cell] === '0')) &&
    typeof game.notes === 'object' && game.notes !== null &&
    Object.entries(game.notes).every(([cell, digits]) => CELLS.includes(Number(cell)) && /^[1-9]+$/.test(digits));
}
