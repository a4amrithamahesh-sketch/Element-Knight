import { Game } from './game.js';
import { SaveSystem } from './saveSystem.js';

function boot() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const saveStore = new SaveSystem();
  const game = new Game({
    canvas,
    doc: document,
    saveStore,
  });

  game.startLoop();
  window.__obsidianGame = game;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
