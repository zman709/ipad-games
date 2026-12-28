// The rules of word search: making puzzles and playing them. No page or touch code.
//
// Cells are numbered from 0, left to right and top to bottom. A word in the grid is written as [first cell, last cell].

import { TOPICS } from './words.js';

const [RIGHT, DOWN, DOWN_RIGHT, UP_RIGHT] = [[1, 0], [0, 1], [1, 1], [1, -1]];
const EVERY_WAY = [RIGHT, DOWN, DOWN_RIGHT, UP_RIGHT, [-1, 0], [0, -1], [-1, -1], [-1, 1]];

// `ways` is taken in turn, so a puzzle never has all its words running one way.
export const LEVELS = [
  { id: 'easy', name: 'Easy', size: 10, words: 8, lengths: [4, 7], ways: [RIGHT, DOWN] },
  { id: 'medium', name: 'Medium', size: 12, words: 12, lengths: [4, 9], ways: [RIGHT, DOWN_RIGHT, DOWN, UP_RIGHT] },
  { id: 'hard', name: 'Hard', size: 15, words: 16, lengths: [5, 13], ways: EVERY_WAY },
];
export const findLevel = id => LEVELS.find(level => level.id === id);
export const findTopic = id => TOPICS.find(topic => topic.id === id);

// The cells from one end of a word to the other.
export function cellsBetween([from, to], size) {
  const [dx, dy] = [(to % size) - (from % size), Math.floor(to / size) - Math.floor(from / size)];
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  return Array.from({ length: steps + 1 }, (_, i) => from + i * (Math.sign(dx) + Math.sign(dy) * size));
}
// Whether two cells lie on one line: across, down or diagonal.
export function inLine(from, to, size) {
  const [dx, dy] = [(to % size) - (from % size), Math.floor(to / size) - Math.floor(from / size)];
  return dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy);
}

// ---------- Making a puzzle ----------

// Letter runs that must never turn up by accident, one place along in the alphabet so they aren't spelled out here.
const UNWANTED = 'BSTF BTT CVN DPDL DPPO DVN DVOU EBNO EJDL EZLF GBH GBSU GVD GVL HPPL IFMM IPF KBQ KJ[ LLL LJLF OB[J OJH QBLJ QFF QJTT QPP QPSO QSJDL QVT SBQF TFY TIJU TMBH TMVU TQJD UJU UVSE UXBU XBOL XIPS XPH'
  .split(' ').map(run => [...run].map(c => String.fromCharCode(c.charCodeAt(0) - 1)).join(''));
const FILLER = 'AAABBCCDDEEEEFFGGHHIIIJKLLLMMNNNOOOPPQRRRSSSTTTUUVWWXYYZ';

const pick = (list, random) => list[Math.floor(random() * list.length)];
function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const backwards = word => [...word].reverse().join('');

// Words for one puzzle. None is part of another, forwards or backwards, as it would then be in the grid twice.
function chooseWords(topic, level, avoid, random) {
  const [shortest, longest] = level.lengths;
  const fits = shuffle(topic.words.filter(word => word.length >= shortest && word.length <= longest), random);
  // Words seen lately come last, so they're only used once the fresh ones run out.
  fits.sort((a, b) => avoid.includes(a) - avoid.includes(b));
  const words = [];
  for (const word of fits) {
    const clash = words.some(other => other.includes(word) || word.includes(other) || other.includes(backwards(word)) || word.includes(backwards(other)));
    if (!clash) words.push(word);
    if (words.length === level.words) break;
  }
  return words;
}

// Every place where some letters can be read in the grid, as lists of cells.
function readings(grid, size, text) {
  const found = [];
  for (let cell = 0; cell < grid.length; cell++) {
    if (grid[cell] !== text[0]) continue;
    for (const [dx, dy] of EVERY_WAY) {
      const [endX, endY] = [(cell % size) + dx * (text.length - 1), Math.floor(cell / size) + dy * (text.length - 1)];
      if (endX < 0 || endY < 0 || endX >= size || endY >= size) continue;
      const cells = Array.from(text, (_, i) => cell + i * (dx + dy * size));
      if (cells.every((c, i) => grid[c] === text[i])) found.push(cells);
    }
  }
  return found;
}

// Puts the words into an empty grid, longest first, liking places where they cross. Returns null if they don't all fit.
function place(words, level, random) {
  const { size, ways } = level;
  const grid = Array(size * size).fill('');
  const ends = {};
  const turns = shuffle([...ways], random);
  for (const [turn, word] of [...words].sort((a, b) => b.length - a.length).entries()) {
    let best = null;
    // The word's own turn first, then any other way it can go.
    for (const way of [turns[turn % turns.length], ...shuffle([...ways], random)]) {
      const [dx, dy] = way;
      const reach = word.length - 1;
      for (let cell = 0; cell < grid.length; cell++) {
        const [endX, endY] = [(cell % size) + dx * reach, Math.floor(cell / size) + dy * reach];
        if (endX < 0 || endY < 0 || endX >= size || endY >= size) continue;
        let shared = 0;
        let clear = true;
        for (let i = 0; clear && i <= reach; i++) {
          const letter = grid[cell + i * (dx + dy * size)];
          if (letter === word[i]) shared++;
          else if (letter) clear = false;
        }
        if (!clear || shared > word.length / 2) continue;
        const score = Math.min(shared, 2) * 0.35 + random();
        if (!best || score > best.score) best = { score, cell, step: dx + dy * size };
      }
      if (best) break;
    }
    if (!best) return null;
    [...word].forEach((letter, i) => { grid[best.cell + i * best.step] = letter; });
    ends[word] = [best.cell, best.cell + (word.length - 1) * best.step];
  }
  return { grid, ends };
}

// Fills the gaps so that each word can be read once only and nothing unwanted appears. Returns null if it can't.
function fill({ grid, ends }, words, level, random) {
  const { size } = level;
  const gaps = grid.flatMap((letter, cell) => (letter ? [] : [cell]));
  // Harder puzzles use more of the words' own letters, so there are more false starts.
  const lures = words.join('');
  const share = { easy: 0, medium: 0.35, hard: 0.65 }[level.id];
  const letter = () => pick(random() < share ? lures : FILLER, random);
  const own = words.map(word => new Set(cellsBetween(ends[word], size)));
  for (const cell of gaps) grid[cell] = letter();
  for (let tries = 0; tries < 60; tries++) {
    const wrong = [
      ...words.flatMap((word, i) => readings(grid, size, word).filter(cells => !cells.every(cell => own[i].has(cell)))),
      ...UNWANTED.flatMap(run => readings(grid, size, run)).filter(cells => !own.some(set => cells.every(cell => set.has(cell)))),
    ];
    if (wrong.length === 0) return grid.join('');
    for (const cells of wrong) {
      const loose = cells.filter(cell => gaps.includes(cell));
      if (loose.length === 0) return null;
      grid[pick(loose, random)] = letter();
    }
  }
  return null;
}

// `topicId` is a topic, or 'any'. `recent` holds the topics and words used lately, newest last.
export function newGame(levelId, topicId = 'any', recent = {}, random = Math.random) {
  const level = findLevel(levelId);
  const { topics = [], words: seen = [] } = recent;
  const fresh = TOPICS.filter(topic => !topics.includes(topic.id));
  const topic = findTopic(topicId) ?? pick(fresh.length ? fresh : TOPICS, random);
  for (;;) {
    const words = chooseWords(topic, level, seen, random);
    const placed = place(words, level, random);
    const letters = placed && fill(placed, words, level, random);
    if (!letters) continue;
    words.sort();
    return { level: level.id, topic: topic.id, size: level.size, letters, words: words.map(word => ({ word, ends: placed.ends[word] })), found: [], hint: null, hints: 0, shown: 0, solved: false, counted: false };
  }
}

// What to steer clear of next time, once a game has been dealt.
export const remember = ({ topics = [], words = [] } = {}, game) => ({
  topics: [...topics.filter(id => id !== game.topic), game.topic].slice(-12),
  words: [...words.filter(word => !game.words.some(entry => entry.word === word)), ...game.words.map(entry => entry.word)].slice(-300),
});

// ---------- Playing ----------

export const isStarted = game => game.found.length > 0 || game.hints > 0;
export const endsOf = (game, index) => game.words[index].ends;

function find(game, index) {
  game.found.push(index);
  if (game.hint === index) game.hint = null;
  game.solved = game.found.length === game.words.length;
}

// Marks a word if one runs between these two cells, in either direction. Returns its place in the list, or null.
export function mark(game, from, to) {
  const index = game.words.findIndex(({ ends: [a, b] }) => (a === from && b === to) || (a === to && b === from));
  if (index < 0 || game.found.includes(index)) return null;
  find(game, index);
  return index;
}

// The first hint for a word shows where it starts. Asking again while that's showing marks the whole word.
// Returns the word's place in the list if it was marked, or null.
export function hint(game, random = Math.random) {
  if (game.solved) return null;
  game.hints++;
  if (game.hint !== null) {
    const index = game.hint;
    find(game, index);
    game.shown++;
    return index;
  }
  game.hint = pick(game.words.flatMap((_, i) => (game.found.includes(i) ? [] : [i])), random);
  return null;
}

export const restart = game => ({ ...game, found: [], hint: null, hints: 0, shown: 0, solved: false });

// Whether something loaded from storage is a game that can be carried on.
export function isValid(game) {
  const level = findLevel(game?.level);
  if (!level || !findTopic(game.topic) || game.size !== level.size || typeof game.letters !== 'string' || game.letters.length !== level.size ** 2) return false;
  if (!Array.isArray(game.words) || game.words.length === 0 || !Array.isArray(game.found) || !Number.isInteger(game.hints) || !Number.isInteger(game.shown)) return false;
  const inRange = (value, end) => Number.isInteger(value) && value >= 0 && value < end;
  return /^[A-Z]+$/.test(game.letters) &&
    game.words.every(entry => typeof entry?.word === 'string' && Array.isArray(entry.ends) && entry.ends.length === 2 && entry.ends.every(cell => inRange(cell, game.letters.length)) &&
      inLine(...entry.ends, game.size) && cellsBetween(entry.ends, game.size).map(cell => game.letters[cell]).join('') === entry.word) &&
    game.found.every(index => inRange(index, game.words.length)) && new Set(game.found).size === game.found.length &&
    (game.hint === null || inRange(game.hint, game.words.length)) && game.solved === (game.found.length === game.words.length);
}
