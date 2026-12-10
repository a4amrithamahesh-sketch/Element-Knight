import { LEVELS } from '../levels/levelRegistry.js';

/**
 * Renders and manages the 10-card Level Selection screen.
 */
export class LevelSelectUI {
  constructor(gridEl, onSelectLevel) {
    this.gridEl = gridEl;
    this.onSelectLevel = onSelectLevel;
  }

  render(progress) {
    if (!this.gridEl) return;
    this.gridEl.innerHTML = '';

    const unlockedSet = new Set(progress.unlockedLevels || [1]);
    const completedSet = new Set(progress.completedLevels || []);
    const bestScores = progress.bestScores || {};

    for (const lvl of LEVELS) {
      const unlocked = unlockedSet.has(lvl.id);
      const completed = completedSet.has(lvl.id);
      const best = bestScores[lvl.id] || 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${completed ? ' completed' : ''}${!unlocked ? ' locked' : ''}`;
      card.disabled = !unlocked;
      card.dataset.levelId = String(lvl.id);

      const badgeClass = completed ? 'done' : unlocked ? 'open' : 'lock';
      const badgeLabel = completed ? 'Cleared' : unlocked ? 'Open' : 'Locked';

      card.innerHTML = `
        <div class="level-card-top">
          <span>QUARRY ${String(lvl.id).padStart(2, '0')}</span>
          <span class="level-status-badge ${badgeClass}">${badgeLabel}</span>
        </div>
        <div class="level-card-title">${lvl.title}</div>
        <div class="level-card-meta">
          <div>${lvl.difficulty}</div>
          <div class="mono">Best: ${best > 0 ? best.toLocaleString() : '—'}</div>
        </div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => this.onSelectLevel?.(lvl.id));
      }

      this.gridEl.appendChild(card);
    }
  }
}
