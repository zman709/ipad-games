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
    '../shared/cards.js',
    '../shared/app.js',
  ],
};
importScripts('../shared/sw-core.js');
