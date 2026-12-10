import { GAME_STATES } from '../gameState.js';

export class LevelSelectUI {
  constructor(levels, callbacks = {}) {
    this.levels = levels || [];
    this.callbacks = callbacks;
    this.screen = document.getElementById('screen-levels');
    this.gridEl = document.getElementById('level-grid');
    this.totalScoreEl = document.getElementById('levels-total-score');
    this.resetBtn = document.getElementById('btn-reset-progress');
    this.confirmReset = false;

    document.getElementById('btn-levels-back')?.addEventListener('click', () => {
      this.resetConfirmState();
      this.callbacks.onBack?.();
    });

    this.resetBtn?.addEventListener('click', () => {
      if (!this.confirmReset) {
        this.confirmReset = true;
        this.resetBtn.textContent = 'Confirm Reset?';
        return;
      }
      this.resetConfirmState();
      this.callbacks.onResetProgress?.();
    });
  }

  setLevels(levels) {
    this.levels = levels || [];
  }

  resetConfirmState() {
    this.confirmReset = false;
    if (this.resetBtn) {
      this.resetBtn.textContent = 'Reset Progress';
    }
  }

  syncVisibility(state) {
    const visible = state === GAME_STATES.LEVEL_SELECT;
    this.screen?.classList.toggle('hidden', !visible);
    this.screen?.classList.toggle('active', visible);
    if (!visible) this.resetConfirmState();
  }

  render(progress) {
    if (!this.gridEl) return;
    const unlocked = progress?.unlockedLevel || 1;
    const completed = progress?.completedLevels || [];
    const bestScores = progress?.bestScores || {};

    if (this.totalScoreEl) {
      this.totalScoreEl.textContent = String(progress?.totalScore || 0);
    }

    this.gridEl.innerHTML = '';
    for (const lvl of this.levels) {
      const isUnlocked = lvl.id <= unlocked;
      const isCompleted = completed.includes(lvl.id);
      const best = bestScores[lvl.id] || 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${isCompleted ? ' completed' : ''}`;
      card.disabled = !isUnlocked;
      card.dataset.levelId = String(lvl.id);

      const statusText = isCompleted ? 'CLEARED' : isUnlocked ? 'UNLOCKED' : 'LOCKED';
      card.innerHTML = `
        <div class="level-card-top">
          <span>LEVEL ${lvl.id}</span>
          <span class="level-card-status">${statusText}</span>
        </div>
        <div class="level-card-name">${lvl.name}</div>
        <div class="level-card-desc">${lvl.shortDesc}</div>
        <div class="level-card-score">Best: ${best}</div>
      `;

      if (isUnlocked) {
        card.addEventListener('click', () => this.callbacks.onSelectLevel?.(lvl.id));
      }

      this.gridEl.appendChild(card);
    }
  }
}
