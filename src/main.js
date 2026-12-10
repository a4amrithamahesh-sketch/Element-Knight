import { Game } from './game.js';

function boot() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const game = new Game({
    canvas,
    doc: document,
  });

  game.startLoop();
  window.__obsidianGame = game;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
