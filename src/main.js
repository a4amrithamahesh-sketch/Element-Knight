import { GAME_STATES } from './gameState.js';
import { GameEngine } from './engine.js';
import { InputHandler } from './input.js';
import { Renderer } from './renderer.js';
import { Player } from './player.js';
import { CombatSystem } from './combat.js';
import { ParticleSystem } from './particles.js';
import { LevelManager } from './levels/levelManager.js';
import { LEVELS } from './levels/levelRegistry.js';
import { HUD } from './ui/hud.js';
import { MenuUI } from './ui/menu.js';
import { LevelSelectUI } from './ui/levelSelect.js';
import { ScreenOverlays } from './ui/screens.js';
import { SaveSystem } from './saveSystem.js';
import { AudioManager } from './audio.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const saveSystem = new SaveSystem();
  const initialProgress = saveSystem.getProgress();
  const audio = new AudioManager(initialProgress.muted);
  const renderer = new Renderer(canvas);
  const combat = new CombatSystem();
  const particles = new ParticleSystem();
  const levelManager = new LevelManager();

  let engine = null;

  const hud = new HUD({
    onSelectWeapon: (weaponId) => engine?.selectWeapon(weaponId),
    onTogglePause: () => engine?.togglePause(),
    onRestart: () => engine?.restartLevel(),
    onToggleMute: () => {
      const nextMuted = !audio.muted;
      audio.setMuted(nextMuted);
      saveSystem.setMuted(nextMuted);
      hud.setMuted(nextMuted);
    },
  });
  hud.setMuted(initialProgress.muted);

  const menuUI = new MenuUI({
    onPlayNew: () => engine?.startLevel(1),
    onContinue: () => {
      const latest = saveSystem.getProgress();
      engine?.startLevel(latest.unlockedLevel || 1);
    },
    onOpenLevels: () => {
      engine?.refreshMenus();
      engine?.setState(GAME_STATES.LEVEL_SELECT);
    },
    onOpenInstructions: () => engine?.setState(GAME_STATES.INSTRUCTIONS),
    onBackToMenu: () => engine?.setState(GAME_STATES.MENU),
  });

  const levelSelectUI = new LevelSelectUI(LEVELS, {
    onSelectLevel: (levelId) => engine?.startLevel(levelId),
    onBack: () => engine?.setState(GAME_STATES.MENU),
    onResetProgress: () => {
      saveSystem.reset();
      engine?.refreshMenus();
    },
  });

  const screensUI = new ScreenOverlays({
    onResume: () => engine?.togglePause(),
    onRestart: () => engine?.restartLevel(),
    onNextLevel: () => {
      const nextId = Math.min(10, (engine?.currentLevelId || 1) + 1);
      engine?.startLevel(nextId);
    },
    onOpenLevels: () => {
      engine?.refreshMenus();
      engine?.setState(GAME_STATES.LEVEL_SELECT);
    },
    onMainMenu: () => {
      engine?.refreshMenus();
      engine?.setState(GAME_STATES.MENU);
    },
  });

  const input = new InputHandler(canvas, {
    onSelectWeapon: (weaponId) => engine?.selectWeapon(weaponId),
    onTogglePause: () => engine?.togglePause(),
    onRestart: () => engine?.restartLevel(),
    onAttack: (fromPointer) => engine?.triggerAttack(fromPointer),
    onDash: () => engine?.triggerDash(),
  });

  engine = new GameEngine({
    canvas,
    renderer,
    input,
    saveSystem,
    audio,
    hud,
    menuUI,
    levelSelectUI,
    screensUI,
    levelManager,
    combat,
    particles,
    playerFactory: (spawn) => new Player(spawn),
  });

  input.attach();
  engine.init();
  engine.startLoop();

  window.__ELEMENT_KNIGHT__ = engine;
}

if (typeof document !== 'undefined') {
  window.addEventListener('DOMContentLoaded', bootstrap);
}
