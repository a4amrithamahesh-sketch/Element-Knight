import { GAME_STATES } from '../gameState.js';

export class MenuUI {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.menuScreen = document.getElementById('screen-menu');
    this.instructionsScreen = document.getElementById('screen-instructions');
    this.unlockedEl = document.getElementById('menu-unlocked');
    this.totalScoreEl = document.getElementById('menu-total-score');
    this.continueBtn = document.getElementById('btn-continue');

    document.getElementById('btn-play')?.addEventListener('click', () => {
      this.callbacks.onPlayNew?.();
    });
    this.continueBtn?.addEventListener('click', () => {
      this.callbacks.onContinue?.();
    });
    document.getElementById('btn-levels')?.addEventListener('click', () => {
      this.callbacks.onOpenLevels?.();
    });
    document.getElementById('btn-instructions')?.addEventListener('click', () => {
      this.callbacks.onOpenInstructions?.();
    });
    document.getElementById('btn-instructions-back')?.addEventListener('click', () => {
      this.callbacks.onBackToMenu?.();
    });
  }

  syncVisibility(state) {
    this.menuScreen?.classList.toggle('hidden', state !== GAME_STATES.MENU);
    this.menuScreen?.classList.toggle('active', state === GAME_STATES.MENU);
    this.instructionsScreen?.classList.toggle('hidden', state !== GAME_STATES.INSTRUCTIONS);
    this.instructionsScreen?.classList.toggle('active', state === GAME_STATES.INSTRUCTIONS);
  }

  updateStats(progress) {
    if (!progress) return;
    const unlocked = progress.unlockedLevel || 1;
    const totalScore = progress.totalScore || 0;
    if (this.unlockedEl) {
      this.unlockedEl.textContent = `${unlocked} / 10`;
    }
    if (this.totalScoreEl) {
      this.totalScoreEl.textContent = String(totalScore);
    }
    if (this.continueBtn) {
      this.continueBtn.textContent = `Continue (Level ${unlocked})`;
    }
  }
}
