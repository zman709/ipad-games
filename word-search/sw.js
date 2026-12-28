// Every file the game needs to run offline. Add new files here.
self.GAME = {
  name: 'word-search',
  files: [
    './',
    'manifest.json',
    'icon.png',
    'game.css',
    'game.js',
    'looks.js',
    'rules.js',
    'stats.js',
    'words.js',
    'art/letters.js',
    'art/themes.js',
    '../shared/base.css',
    '../shared/app.js',
    '../shared/art/kit.js',
    '../shared/art/letters.js',
    '../shared/art/tables.js',
    '../shared/art/textures.js',
  ],
};
importScripts('../shared/sw-core.js');
