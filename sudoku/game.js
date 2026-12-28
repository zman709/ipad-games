import { save, load, enableOffline } from '../shared/app.js';
import { STYLES, findTheme, dressPage, dressBoard, drawBoard, boardSvg, digitSvg } from './looks.js';
import {
  LEVELS, newGame, restart, enter, toggleNote, erase, hint, wrongCells, remaining,
  isFull, isGiven, isStarted, isValid, valueAt,
} from './rules.js';
import { readStats, record, total } from './stats.js';

const SAVE_KEY = 'sudoku';
const SETTINGS_KEY = 'sudoku-settings';
const STATS_KEY = 'sudoku-stats';
const MAX_UNDO = 300;
const DIGITS = [...'123456789'];

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const levelName = id => LEVELS.find(level => level.id === id).name;
const count = (n, word) => `${n || 'no'} ${word}${n === 1 ? '' : 's'}`;

const stored = load(SETTINGS_KEY);
const settings = {
  look: findTheme(stored?.look).id,
  show: ['all', 'repeats', 'none'].includes(stored?.show) ? stored.show : 'all',
  tidy: stored?.tidy !== false,
};
let theme = findTheme(settings.look);
let stats = readStats(load(STATS_KEY));

let game;
let chosen = null; // the cell that numbers go into
let history = []; // the player's numbers and notes before each move
let noting = false;
let offline = false;
let party = null; // the timer that brings up the panel after a win

// ---------- Drawing ----------

function render(fresh = null) {
  drawBoard($('board'), theme, { ...game, chosen: game.solved ? null : chosen, wrong: wrongCells(game, settings.show) }, fresh);
  for (const key of $('keys').children) {
    const left = remaining(game, key.value);
    key.querySelector('small').textContent = left || '';
    key.classList.toggle('used', left === 0);
  }
  $('undo').disabled = game.solved || history.length === 0;
  $('erase').disabled = game.solved || chosen === null || isGiven(game, chosen) || (valueAt(game, chosen) === '0' && !game.notes[chosen]);
  $('notes').disabled = $('hint').disabled = game.solved;
  $('notes').setAttribute('aria-pressed', noting);
  document.body.classList.toggle('noting', noting);

  const tally = [settings.show === 'all' && game.mistakes && count(game.mistakes, 'mistake'), game.hints && count(game.hints, 'hint')];
  $('level').textContent = [levelName(game.level), ...tally.filter(Boolean)].join(' · ');
  $('status').textContent = isFull(game) && !game.solved ? 'Every cell is full, but something isn’t right' : offline ? 'Ready to play offline' : '';
}

function useLook(look) {
  theme = look;
  settings.look = look.id;
  dressPage(document.body, theme);
  document.documentElement.style.background = `rgb(${theme.page.colour})`;
  document.querySelector('meta[name="theme-color"]').content = `rgb(${theme.page.colour})`;
  dressBoard($('board'), theme);
  $('keys').innerHTML = DIGITS.map(d => `<button value="${d}" aria-label="${d}">${digitSvg(theme, d)}<small></small></button>`).join('');
}

// ---------- Playing ----------

const saveGame = () => save(SAVE_KEY, { game, history, chosen });
const saveSettings = () => save(SETTINGS_KEY, settings);

// Runs a move, remembering how things were for Undo. The move returns whether it changed anything.
function change(move, isNumber = false) {
  const before = { entries: game.entries, notes: { ...game.notes }, chosen };
  if (!move()) return;
  history.push(before);
  if (history.length > MAX_UNDO) history.shift();
  if (game.solved) win();
  saveGame();
  render(isNumber ? chosen : null);
}

function press(digit) {
  if (chosen === null || game.solved) return;
  if (noting) change(() => toggleNote(game, chosen, digit));
  // The same number again takes it away.
  else if (game.entries[chosen] === digit) change(() => erase(game, chosen));
  else change(() => enter(game, chosen, digit, settings.tidy), true);
}

function undo() {
  if (game.solved || history.length === 0) return;
  ({ entries: game.entries, notes: game.notes, chosen } = history.pop());
  saveGame();
  render();
}

function giveHint() {
  if (game.solved) return;
  change(() => {
    chosen = hint(game, chosen, settings.tidy);
    return true;
  }, true);
}

function choose(cell) {
  if (cell === chosen || game.solved) return;
  chosen = cell;
  saveGame();
  render();
}

function start(next, past = []) {
  clearTimeout(party);
  $('board').classList.remove('won');
  game = next;
  history = past;
  noting = false;
  chosen = [...game.givens].indexOf('0');
  saveGame();
  render();
}

function win() {
  record(stats, game);
  save(STATS_KEY, stats);
  noting = false;
  party = setTimeout(() => {
    // Set after the board is redrawn, so the ripple starts from the last number.
    for (const el of $('board').querySelectorAll('[data-cell]')) {
      const [a, b] = [Number(el.dataset.cell), chosen];
      el.style.setProperty('--far', Math.hypot(Math.floor(a / 9) - Math.floor(b / 9), (a % 9) - (b % 9)).toFixed(2));
    }
    $('board').classList.add('won');
    party = setTimeout(openNew, calm.matches ? 300 : 1500);
  }, 150);
}

// ---------- New game, and the panel after a win ----------

function openNew() {
  const { solved } = total(stats);
  const unfinished = isStarted(game) && !game.solved;
  $('new-title').textContent = game.solved ? 'Solved!' : 'New game';
  $('new-text').textContent = game.solved
    ? `${levelName(game.level)}, with ${count(game.mistakes, 'mistake')} and ${count(game.hints, 'hint')}. ` +
      `That’s ${solved} solved${stats.row > 1 ? `, the last ${stats.row} in a row` : ''}.`
    : unfinished && !game.counted ? 'Your puzzle isn’t finished. Starting another gives it up.' : '';
  $('restart').disabled = !isStarted(game);
  $('close-new').textContent = game.solved ? 'See the board' : 'Keep playing';
  if (!$('new').open) $('new').showModal();
}

$('open-new').addEventListener('click', openNew);
$('levels').addEventListener('click', event => {
  const level = event.target.closest('button')?.value;
  if (!level) return;
  if (isStarted(game) && !game.solved) {
    record(stats, game);
    save(STATS_KEY, stats);
  }
  start(newGame(level));
  $('new').close();
});
$('restart').addEventListener('click', () => {
  // An unfinished puzzle can be brought back with Undo.
  const past = game.solved ? [] : [...history, { entries: game.entries, notes: game.notes, chosen }];
  start(restart(game), past);
  $('new').close();
});

// ---------- Stats ----------

const ROWS = [['played', 'Played'], ['solved', 'Solved'], ['noMistakes', 'No mistakes'], ['noHints', 'No hints']];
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
  $('table').innerHTML = `<thead><tr><td></td>${[...LEVELS.map(level => level.name), 'All'].map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead>` +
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

const markPicked = (group, value) => {
  for (const button of group.querySelectorAll('button')) button.setAttribute('aria-pressed', button.value === value);
};

const SAMPLE = { givens: '530070000600195000098000060800060003400803001700020006060000280000419005000080079', entries: '0'.repeat(81) };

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

function showSettings() {
  markPicked($('show'), settings.show);
  markPicked($('tidy'), settings.tidy ? 'on' : 'off');
  markPicked($('looks'), settings.look);
}

$('open-settings').addEventListener('click', () => {
  if (!$('looks').firstChild) fillLooks();
  showSettings();
  $('settings').showModal();
});
const setting = (group, use) => $(group).addEventListener('click', event => {
  if (!event.target.value) return;
  use(event.target.value);
  saveSettings();
  showSettings();
  render();
});
setting('show', value => (settings.show = value));
setting('tidy', value => (settings.tidy = value === 'on'));

for (const dialog of document.querySelectorAll('dialog')) {
  // Tapping outside a panel closes it.
  dialog.addEventListener('click', event => {
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const outside = event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
    if (event.target.classList.contains('close') || (event.target === dialog && outside)) dialog.close();
  });
}

// ---------- Touch and keys ----------

const board = $('board');
function cellUnder(event) {
  const box = board.getBoundingClientRect();
  const [column, row] = [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height].map(t => Math.floor((t * 1000 - 50) / 100));
  return column >= 0 && column < 9 && row >= 0 && row < 9 ? row * 9 + column : null;
}
let finger = null;
const follow = event => {
  if (event.pointerId !== finger) return;
  const cell = cellUnder(event);
  if (cell !== null) choose(cell);
};
board.addEventListener('pointerdown', event => {
  if (finger !== null || event.button !== 0) return;
  finger = event.pointerId;
  board.setPointerCapture(finger);
  follow(event);
});
board.addEventListener('pointermove', follow);
for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, event => event.pointerId === finger && (finger = null));

$('keys').addEventListener('click', event => {
  const key = event.target.closest('button');
  if (key) press(key.value);
});
$('undo').addEventListener('click', undo);
$('erase').addEventListener('click', () => change(() => erase(game, chosen)));
$('hint').addEventListener('click', giveHint);
const switchNotes = () => {
  noting = !noting;
  render();
};
$('notes').addEventListener('click', switchNotes);

const ARROWS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]')) return;
  const { key } = event;
  if (event.metaKey || event.ctrlKey) {
    if (key === 'z') undo();
  } else if (DIGITS.includes(key)) press(key);
  else if (key === 'Backspace' || key === 'Delete') change(() => chosen !== null && erase(game, chosen));
  else if (key === 'n' && !game.solved) switchNotes();
  else if (ARROWS[key]) {
    const [down, across] = ARROWS[key];
    const cell = chosen ?? 40;
    choose(((Math.floor(cell / 9) + down + 9) % 9) * 9 + ((cell + across + 9) % 9));
    event.preventDefault();
  }
});

// ---------- Start ----------

useLook(theme);
const saved = load(SAVE_KEY);
if (isValid(saved?.game)) {
  game = saved.game;
  history = Array.isArray(saved.history) ? saved.history : [];
  chosen = Number.isInteger(saved.chosen) && saved.chosen >= 0 && saved.chosen < 81 ? saved.chosen : null;
  render();
  if (game.solved) openNew();
} else {
  start(newGame('easy'));
}
enableOffline(() => {
  offline = true;
  render();
});
