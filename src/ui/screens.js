import { SCREEN } from '../gameState.js';

/**
 * Manages overlay screens (Menu, Instructions, Levels, Pause, Victory, Game Over, Final, Reset Modal).
 */
export class ScreensUI {
  constructor(doc = typeof document !== 'undefined' ? document : null) {
    this.doc = doc;
    if (!doc) return;

    this.screens = {
      [SCREEN.MENU]: doc.getElementById('screen-menu'),
      [SCREEN.INSTRUCTIONS]: doc.getElementById('screen-instructions'),
      [SCREEN.LEVEL_SELECT]: doc.getElementById('screen-levels'),
      [SCREEN.PAUSED]: doc.getElementById('screen-pause'),
      [SCREEN.VICTORY]: doc.getElementById('screen-victory'),
      [SCREEN.GAME_OVER]: doc.getElementById('screen-gameover'),
      [SCREEN.FINAL_VICTORY]: doc.getElementById('screen-final'),
    };
    this.resetModal = doc.getElementById('modal-reset');

    this.pauseLabelEl = doc.getElementById('pause-level-label');
    this.pauseSoundBtn = doc.getElementById('btn-pause-sound');

    this.victoryTitleEl = doc.getElementById('victory-title');
    this.victorySubtitleEl = doc.getElementById('victory-subtitle');
    this.victoryBreakdownEl = doc.getElementById('victory-breakdown');
    this.nextLevelBtn = doc.getElementById('btn-next-level');

    this.gameOverReasonEl = doc.getElementById('gameover-reason');
    this.gameOverSummaryEl = doc.getElementById('gameover-summary');
    this.finalBreakdownEl = doc.getElementById('final-breakdown');
  }

  showScreen(screenName) {
    if (!this.doc) return;
    for (const [key, el] of Object.entries(this.screens)) {
      if (!el) continue;
      el.classList.toggle('active', key === screenName);
    }
  }

  setResetModalVisible(visible) {
    if (this.resetModal) {
      this.resetModal.classList.toggle('active', visible);
    }
  }

  updatePause(levelConfig, soundEnabled) {
    if (this.pauseLabelEl && levelConfig) {
      this.pauseLabelEl.textContent = `Quarry ${levelConfig.id} · ${levelConfig.title}`;
    }
    if (this.pauseSoundBtn) {
      this.pauseSoundBtn.textContent = `Sound: ${soundEnabled ? 'ON' : 'OFF'}`;
    }
  }

  showVictory(levelConfig, breakdown, bestScore, hasNext) {
    if (this.victoryTitleEl) {
      this.victoryTitleEl.textContent = `Quarry ${levelConfig.id} Cleared!`;
    }
    if (this.victorySubtitleEl) {
      this.victorySubtitleEl.textContent = `${levelConfig.title} — All solar receivers energized.`;
    }
    if (this.victoryBreakdownEl) {
      this.victoryBreakdownEl.innerHTML = this.#renderBreakdownHTML(breakdown, bestScore);
    }
    if (this.nextLevelBtn) {
      this.nextLevelBtn.classList.toggle('hidden', !hasNext);
    }
    this.showScreen(SCREEN.VICTORY);
  }

  showGameOver(levelConfig, reason, state) {
    if (this.gameOverReasonEl) {
      this.gameOverReasonEl.textContent = reason || 'Solar alignment failed.';
    }
    if (this.gameOverSummaryEl) {
      this.gameOverSummaryEl.innerHTML = `
        <div class="score-row"><span>Quarry</span><strong>${levelConfig.id} · ${levelConfig.title}</strong></div>
        <div class="score-row"><span>Receivers Activated</span><strong class="mono">${state.receiversActivated} / ${state.receiversTotal}</strong></div>
        <div class="score-row"><span>Tokens Preserved</span><strong class="mono">${state.tokensAlive} / ${state.tokensTotal}</strong></div>
      `;
    }
    this.showScreen(SCREEN.GAME_OVER);
  }

  showFinalVictory(breakdown, progress) {
    if (this.finalBreakdownEl) {
      this.finalBreakdownEl.innerHTML = `
        ${this.#renderBreakdownHTML(breakdown, progress.bestScores?.[10] || breakdown.total)}
        <div class="score-row total"><span>Cumulative Quarry Score</span><strong class="mono">${(progress.totalScore || 0).toLocaleString()}</strong></div>
      `;
    }
    this.showScreen(SCREEN.FINAL_VICTORY);
  }

  #renderBreakdownHTML(b, bestScore) {
    return `
      <div class="score-row"><span>Completion Score</span><strong class="mono">${b.base.toLocaleString()}</strong></div>
      <div class="score-row"><span>Time Bonus</span><strong class="mono">+${b.timeBonus.toLocaleString()}</strong></div>
      <div class="score-row"><span>Accuracy Bonus</span><strong class="mono">+${b.accuracyBonus.toLocaleString()}</strong></div>
      <div class="score-row"><span>Token Preservation Bonus</span><strong class="mono">+${b.tokenBonus.toLocaleString()}</strong></div>
      <div class="score-row total"><span>Level Total (Best: ${bestScore.toLocaleString()})</span><strong class="mono">${b.total.toLocaleString()}</strong></div>
    `;
  }
}
