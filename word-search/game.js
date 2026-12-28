import { save, load, enableOffline } from '../shared/app.js';
import { STYLES, findTheme, dressPage, dressBoard, drawMarks, drawLetters, boardSvg, wordSvg, pointAt } from './looks.js';
import { LEVELS, newGame, remember, restart, mark, hint, endsOf, inLine, isStarted, isValid, findLevel, findTopic } from './rules.js';
import { TOPICS } from './words.js';
import { readStats, record, total } from './stats.js';

const SAVE_KEY = 'word-search';
const SETTINGS_KEY = 'word-search-settings';
const STATS_KEY = 'word-search-stats';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const count = (n, word) => `${n || 'no'} ${word}${n === 1 ? '' : 's'}`;
const markPicked = (group, value) => {
  for (const button of group.querySelectorAll('button')) button.setAttribute('aria-pressed', button.value === value);
};

const stored = load(SETTINGS_KEY);
const settings = { look: findTheme(stored?.look).id, topic: findTopic(stored?.topic)?.id ?? 'any' };
let theme = findTheme(settings.look);
let stats = readStats(load(STATS_KEY));

let game;
let recent = {}; // topics and words seen lately, so they don't come round again too soon
let picking = null; // the first and last cell of the word being chosen
let offline = false;
let party = null; // the timer that brings up the panel after a win

// ---------- Drawing ----------

const showMarks = (more = {}) =>
  drawMarks($('board'), theme, { size: game.size, found: game.found.map(i => endsOf(game, i)), picking, hint: game.hint === null ? null : endsOf(game, game.hint)[0], ...more });

// `fresh` is the place in the list of a word that has just been found.
function render(fresh = null) {
  showMarks({ fresh: fresh === null ? null : game.found.indexOf(fresh) });
  drawLetters($('board'), theme, { size: game.size, letters: game.letters, found: game.found.map(i => endsOf(game, i)) });
  $('words').innerHTML = game.words.map(({ word }, i) => {
    const found = game.found.includes(i);
    return `<li aria-label="${word}${found ? ', found' : ''}"${i === game.hint ? ' class="hinted"' : ''}>${wordSvg(theme, word, found)}</li>`;
  }).join('');
  $('hint').disabled = game.solved;
  $('hint').textContent = game.hint === null ? 'Hint' : 'Show the whole word';
  $('topic').textContent = `${findTopic(game.topic).name} · ${findLevel(game.level).name}`;
  $('status').textContent = [`${game.found.length} of ${game.words.length} found`, game.hints && count(game.hints, 'hint'), offline && 'Ready to play offline'].filter(Boolean).join(' · ');
}

function useLook(look) {
  theme = look;
  settings.look = look.id;
  dressPage(document.body, theme);
  document.documentElement.style.background = `rgb(${theme.page.colour})`;
  document.querySelector('meta[name="theme-color"]').content = `rgb(${theme.page.colour})`;
}
const layBoard = () => dressBoard($('board'), theme, game.size);

// ---------- Playing ----------

const saveGame = () => save(SAVE_KEY, { game, recent });
const saveSettings = () => save(SETTINGS_KEY, settings);

// After a word is marked, by the player or by a hint.
function wordFound(index) {
  if (game.solved) win();
  saveGame();
  render(index);
}

function giveHint() {
  const index = hint(game);
  if (index !== null) return wordFound(index);
  saveGame();
  render();
}

function start(next) {
  clearTimeout(party);
  $('board').classList.remove('won');
  game = next;
  picking = tapped = null;
  saveGame();
  layBoard();
  render();
}

function deal(level, topic) {
  const next = newGame(level, topic, recent);
  recent = remember(recent, next);
  start(next);
}

function win() {
  record(stats, game);
  save(STATS_KEY, stats);
  // The spare letters fade away and leave only the words.
  party = setTimeout(() => {
    $('board').classList.add('won');
    party = setTimeout(openNew, calm.matches ? 300 : 2200);
  }, 350);
}

// ---------- New game, and the panel after a win ----------

$('topics').innerHTML = [{ id: 'any', name: 'Surprise me' }, ...TOPICS].map(({ id, name }) => `<button value="${id}">${name}</button>`).join('');

function openNew() {
  const { solved } = total(stats);
  const unfinished = isStarted(game) && !game.solved;
  $('new-title').textContent = game.solved ? 'All found!' : 'New game';
  $('new-text').textContent = game.solved
    ? `${findTopic(game.topic).name}, ${findLevel(game.level).name.toLowerCase()}, with ${count(game.hints, 'hint')}. ` +
      `That’s ${count(solved, 'puzzle')} solved${stats.row > 1 ? `, the last ${stats.row} in a row` : ''}.`
    : unfinished && !game.counted ? 'Your puzzle isn’t finished. Starting another gives it up.' : '';
  $('restart').disabled = !isStarted(game);
  $('close-new').textContent = game.solved ? 'See the board' : 'Keep playing';
  markPicked($('topics'), settings.topic);
  if (!$('new').open) $('new').showModal();
}

$('open-new').addEventListener('click', openNew);
$('topics').addEventListener('click', event => {
  if (!event.target.value) return;
  settings.topic = event.target.value;
  saveSettings();
  markPicked($('topics'), settings.topic);
});
$('levels').addEventListener('click', event => {
  const level = event.target.closest('button')?.value;
  if (!level) return;
  if (isStarted(game) && !game.solved) {
    record(stats, game);
    save(STATS_KEY, stats);
  }
  deal(level, settings.topic);
  $('new').close();
});
$('restart').addEventListener('click', () => {
  start(restart(game));
  $('new').close();
});

// ---------- Stats ----------

const ROWS = [['played', 'Played'], ['solved', 'Solved'], ['noHints', 'No hints'], ['words', 'Words found']];
let sure = false; // whether Reset has been tapped once already

function showStats() {
  const all = total(stats);
  const figures = [
    ['Solved', all.solved],
    ['Success', all.played ? `${Math.round((all.solved / all.played) * 100)}%` : '–'],
    ['In a row', stats.row],
    ['Best run', stats.bestRow],
  ];
  $('figures').innerHTML = figures.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('');
  const columns = [...LEVELS.map(({ id }) => stats[id]), all];
  $('numbers').innerHTML = `<thead><tr><td></td>${[...LEVELS.map(level => level.name), 'All'].map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead>` +
    `<tbody>${ROWS.map(([key, name]) => `<tr><th scope="row">${name}</th>${columns.map(column => `<td>${column[key]}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('reset').textContent = sure ? 'Tap again to erase' : 'Reset stats';
  $('reset').disabled = all.played === 0;
}

$('open-stats').addEventListener('click', () => {
  sure = false;
  showStats();
  $('stats').showModal();
});
$('reset').addEventListener('click', () => {
  if (sure) {
    stats = readStats(null);
    save(STATS_KEY, stats);
  }
  sure = !sure;
  showStats();
});

// ---------- Settings ----------

const SAMPLE = { size: 6, letters: 'LANWITPINOEUSEARCHKITDAGOBMNEYYPELIF', found: [[12, 17], [3, 21]] };

// The little boards take a moment to draw, so they wait until settings are first opened, then appear one by one.
async function fillLooks() {
  const waiting = [];
  for (const style of STYLES) {
    const heading = Object.assign(document.createElement('h3'), { textContent: style.name });
    const picks = Object.assign(document.createElement('div'), { className: 'picks' });
    for (const look of style.themes) {
      const button = Object.assign(document.createElement('button'), { className: 'pick', value: look.id });
      button.innerHTML = `<span class="swatch" style="background: rgb(${look.page.colour})"></span>${look.name}`;
      button.addEventListener('click', () => {
        useLook(look);
        saveSettings();
        markPicked($('looks'), look.id);
        layBoard();
        render();
      });
      picks.append(button);
      waiting.push([look, button.firstChild]);
    }
    $('looks').append(heading, picks);
  }
  for (const [look, swatch] of waiting) {
    await new Promise(done => setTimeout(done));
    dressPage(swatch, look, true);
    swatch.innerHTML = `<span class="board">${boardSvg(look, SAMPLE, true)}</span>`;
  }
}

$('open-settings').addEventListener('click', () => {
  if (!$('looks').firstChild) fillLooks();
  markPicked($('looks'), settings.look);
  $('settings').showModal();
});

for (const dialog of document.querySelectorAll('dialog')) {
  // Tapping outside a panel closes it.
  dialog.addEventListener('click', event => {
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const outside = event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    if (event.target.classList.contains('close') || (event.target === dialog && outside)) dialog.close();
  });
}

// ---------- Touch ----------

// A word is chosen by dragging along it, or by tapping its first letter and then its last.
const board = $('board');
let finger = null;
let tapped = null; // a letter tapped on its own, waiting for the other end

// Where a finger is, counted in cells from the top left of the letters.
const spot = event => {
  const box = board.getBoundingClientRect();
  return pointAt((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, game.size);
};
const cellAt = point => {
  const [column, row] = point.map(t => Math.min(game.size - 1, Math.max(0, Math.floor(t))));
  return row * game.size + column;
};

// The end of the straight line, across, down or diagonal, that runs from a cell closest to where the finger is.
function reach(from, point) {
  const { size } = game;
  const [column, row] = [from % size, Math.floor(from / size)];
  const [x, y] = [point[0] - column - 0.5, point[1] - row - 0.5];
  if (Math.hypot(x, y) < 0.6) return from;
  const turn = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * (Math.PI / 4);
  const [dx, dy] = [Math.round(Math.cos(turn)), Math.round(Math.sin(turn))];
  let steps = Math.round((x * dx + y * dy) / (dx * dx + dy * dy));
  const inside = n => n >= 0 && n < size;
  while (steps > 0 && !(inside(column + dx * steps) && inside(row + dy * steps))) steps--;
  return from + Math.max(0, steps) * (dx + dy * size);
}

function tryWord(from, to) {
  const index = mark(game, from, to);
  picking = null;
  if (index !== null) wordFound(index);
  else showMarks({ missed: [from, to] });
}

board.addEventListener('pointerdown', event => {
  if (finger !== null || event.button !== 0 || game.solved) return;
  finger = event.pointerId;
  board.setPointerCapture(finger);
  const cell = cellAt(spot(event));
  picking = [cell, cell];
  showMarks();
});
board.addEventListener('pointermove', event => {
  if (event.pointerId !== finger) return;
  const end = reach(picking[0], spot(event));
  if (end === picking[1]) return;
  picking[1] = end;
  tapped = null;
  showMarks();
});
board.addEventListener('pointerup', event => {
  if (event.pointerId !== finger) return;
  finger = null;
  const [from, to] = picking;
  if (from !== to) tryWord(from, to);
  else if (tapped === from) {
    // The same letter again lets go of it.
    tapped = picking = null;
    showMarks();
  } else if (tapped !== null && inLine(tapped, from, game.size)) {
    const first = tapped;
    tapped = null;
    tryWord(first, from);
  } else tapped = from;
});
board.addEventListener('pointercancel', event => {
  if (event.pointerId !== finger) return;
  finger = tapped = picking = null;
  showMarks();
});

$('hint').addEventListener('click', giveHint);
addEventListener('keydown', event => {
  if (event.key === 'h' && !event.metaKey && !event.ctrlKey && !game.solved && !document.querySelector('dialog[open]')) giveHint();
});

// ---------- Start ----------

useLook(theme);
const saved = load(SAVE_KEY);
const texts = list => (Array.isArray(list) ? list.filter(item => typeof item === 'string') : []);
recent = { topics: texts(saved?.recent?.topics), words: texts(saved?.recent?.words) };
if (isValid(saved?.game)) {
  start(saved.game);
  if (game.solved) {
    $('board').classList.add('won');
    openNew();
  }
} else {
  deal('easy', settings.topic);
}
enableOffline(() => {
  offline = true;
  render();
});
