import { getTotalLevelCount } from '../levels/levelRegistry.js';

/**
 * Updates Main Menu progress badges, play button label, and sound toggle state.
 */
export class MenuUI {
  constructor(doc = typeof document !== 'undefined' ? document : null) {
    this.doc = doc;
    if (!doc) return;

    this.clearedEl = doc.getElementById('menu-cleared-count');
    this.totalScoreEl = doc.getElementById('menu-total-score');
    this.unlockedEl = doc.getElementById('menu-unlocked-count');
    this.playBtn = doc.getElementById('btn-play');
    this.soundBtn = doc.getElementById('btn-menu-sound');
  }

  update(progress) {
    if (!this.doc) return;
    const total = getTotalLevelCount();
    const cleared = (progress.completedLevels || []).length;
    const unlocked = (progress.unlockedLevels || [1]).length;
    const totalScore = progress.totalScore || 0;
    const nextLevel = Math.min(total, Math.max(...(progress.unlockedLevels || [1])));

    if (this.clearedEl) this.clearedEl.textContent = `${cleared} / ${total}`;
    if (this.totalScoreEl) this.totalScoreEl.textContent = totalScore.toLocaleString();
    if (this.unlockedEl) this.unlockedEl.textContent = `${unlocked} / ${total}`;
    if (this.playBtn) {
      this.playBtn.textContent =
        cleared > 0 ? `Play Quarry ${nextLevel}` : 'Start Quarry 1';
    }
    if (this.soundBtn) {
      this.soundBtn.textContent = `Sound: ${progress.soundEnabled ? 'ON' : 'OFF'}`;
    }
  }
}
