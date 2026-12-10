import { GAME_STATES } from '../gameState.js';
import { formatTime } from './hud.js';

export class ScreenOverlays {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.pauseEl = document.getElementById('screen-pause');
    this.completeEl = document.getElementById('screen-complete');
    this.gameoverEl = document.getElementById('screen-gameover');
    this.victoryEl = document.getElementById('screen-victory');

    // Pause buttons
    document.getElementById('btn-resume')?.addEventListener('click', () => this.callbacks.onResume?.());
    document.getElementById('btn-pause-restart')?.addEventListener('click', () => this.callbacks.onRestart?.());
    document.getElementById('btn-pause-levels')?.addEventListener('click', () => this.callbacks.onOpenLevels?.());
    document.getElementById('btn-pause-menu')?.addEventListener('click', () => this.callbacks.onMainMenu?.());

    // Complete buttons
    document.getElementById('btn-next-level')?.addEventListener('click', () => this.callbacks.onNextLevel?.());
    document.getElementById('btn-complete-replay')?.addEventListener('click', () => this.callbacks.onRestart?.());
    document.getElementById('btn-complete-levels')?.addEventListener('click', () => this.callbacks.onOpenLevels?.());

    // Game Over buttons
    document.getElementById('btn-gameover-retry')?.addEventListener('click', () => this.callbacks.onRestart?.());
    document.getElementById('btn-gameover-levels')?.addEventListener('click', () => this.callbacks.onOpenLevels?.());
    document.getElementById('btn-gameover-menu')?.addEventListener('click', () => this.callbacks.onMainMenu?.());

    // Victory buttons
    document.getElementById('btn-victory-levels')?.addEventListener('click', () => this.callbacks.onOpenLevels?.());
    document.getElementById('btn-victory-menu')?.addEventListener('click', () => this.callbacks.onMainMenu?.());
  }

  syncVisibility(state) {
    this.pauseEl?.classList.toggle('hidden', state !== GAME_STATES.PAUSED);
    this.completeEl?.classList.toggle('hidden', state !== GAME_STATES.LEVEL_COMPLETE);
    this.gameoverEl?.classList.toggle('hidden', state !== GAME_STATES.GAME_OVER);
    this.victoryEl?.classList.toggle('hidden', state !== GAME_STATES.VICTORY);
  }

  updatePauseInfo(levelDef) {
    const info = document.getElementById('pause-level-info');
    if (info && levelDef) {
      info.textContent = `Level ${levelDef.id} – ${levelDef.name}`;
    }
  }

  updateComplete({ level, score, bestScore, elapsedTime, hpPercent }) {
    const title = document.getElementById('complete-title');
    if (title && level) title.textContent = `Level ${level.id}: ${level.name} Cleared!`;
    const scoreEl = document.getElementById('complete-score');
    const bestEl = document.getElementById('complete-best');
    const timeEl = document.getElementById('complete-time');
    const hpEl = document.getElementById('complete-hp');
    if (scoreEl) scoreEl.textContent = String(score);
    if (bestEl) bestEl.textContent = String(bestScore);
    if (timeEl) timeEl.textContent = formatTime(elapsedTime);
    if (hpEl) hpEl.textContent = `${hpPercent}%`;
  }

  updateGameOver({ reason, score, kills }) {
    const reasonEl = document.getElementById('gameover-reason');
    const scoreEl = document.getElementById('gameover-score');
    const killsEl = document.getElementById('gameover-kills');
    if (reasonEl) reasonEl.textContent = reason || 'You were overwhelmed in battle.';
    if (scoreEl) scoreEl.textContent = String(score);
    if (killsEl) killsEl.textContent = String(kills);
  }

  updateVictory({ levelScore, totalScore, elapsedTime }) {
    const lsEl = document.getElementById('victory-level-score');
    const tsEl = document.getElementById('victory-total-score');
    const timeEl = document.getElementById('victory-time');
    if (lsEl) lsEl.textContent = String(levelScore);
    if (tsEl) tsEl.textContent = String(totalScore);
    if (timeEl) timeEl.textContent = formatTime(elapsedTime);
  }
}
