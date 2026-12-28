// Every file the game needs to run offline. Add new files here.
self.GAME = {
  name: 'solitaire',
  files: [
    './',
    'manifest.json',
    'icon.png',
    'game.css',
    'game.js',
    'rules.js',
    '../shared/base.css',
    '../shared/cards.css',
    '../shared/looks.css',
    '../shared/app.js',
    '../shared/cards.js',
    '../shared/looks.js',
    '../shared/art/cars.js',
    '../shared/art/deco.js',
    '../shared/art/figures.js',
    '../shared/art/kit.js',
    '../shared/art/letters.js',
    '../shared/art/luxury.js',
    '../shared/art/outlaw.js',
    '../shared/art/tables.js',
    '../shared/art/west.js',
  ],
};
importScripts('../shared/sw-core.js');
