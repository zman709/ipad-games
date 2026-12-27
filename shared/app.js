// Saving and offline support used by every game.

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked. The game still plays, it just won't be remembered.
  }
}

export function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

// Registers the game's own sw.js. Browsers only allow this over https (or on
// localhost), so over plain Wi-Fi testing the game runs but isn't saved for offline.
export async function enableOffline(onReady) {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    await navigator.serviceWorker.ready;
    navigator.storage?.persist?.();
    onReady?.();
  } catch (error) {
    console.warn('Offline support is unavailable:', error);
  }
}
