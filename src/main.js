import { Game } from './game.js';
import { SaveSystem } from './saveSystem.js';
import { AudioSystem } from './audio.js';

function boot() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const saveStore = new SaveSystem();
  const initialProgress = saveStore.load();
  const audio = new AudioSystem(initialProgress.soundEnabled);
  const game = new Game({
    canvas,
    doc: document,
    saveStore,
    audio,
  });

  game.startLoop();
  window.__obsidianGame = game;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
