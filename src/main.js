import { GameEngine } from './engine.js';
import { InputHandler } from './input.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  let engine = null;
  const input = new InputHandler(canvas, {
    onSelectWeapon: (weaponId) => engine?.selectWeapon(weaponId),
    onTogglePause: () => engine?.togglePause(),
    onRestart: () => engine?.restartLevel(),
    onAttack: (fromPointer) => engine?.triggerAttack(fromPointer),
    onDash: () => engine?.triggerDash(),
  });

  engine = new GameEngine({
    canvas,
    input,
  });

  input.attach();
  engine.init();
  engine.startLoop();

  window.__ELEMENT_KNIGHT__ = engine;
}

if (typeof document !== 'undefined') {
  window.addEventListener('DOMContentLoaded', bootstrap);
}
