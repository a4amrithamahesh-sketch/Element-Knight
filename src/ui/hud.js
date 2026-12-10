/**
 * Updates the floating gameplay HUD elements from active game state and entities.
 */
export class HUD {
  constructor(doc = typeof document !== 'undefined' ? document : null) {
    this.doc = doc;
    if (!doc) return;

    this.root = doc.getElementById('hud');
    this.hintBar = doc.getElementById('hud-hint-bar');
    this.hintText = doc.getElementById('hud-hint-text');

    this.levelNameEl = doc.getElementById('hud-level-name');
    this.timerEl = doc.getElementById('hud-timer');
    this.scoreEl = doc.getElementById('hud-score');
    this.receiverBarEl = doc.getElementById('hud-receiver-bar');
    this.receiverTextEl = doc.getElementById('hud-receiver-text');
    this.tokensEl = doc.getElementById('hud-tokens');
    this.windEl = doc.getElementById('hud-wind');
    this.selectedEl = doc.getElementById('hud-selected-info');
    this.soundBtn = doc.getElementById('btn-hud-sound');
  }

  setVisible(visible, hint = '') {
    if (!this.root) return;
    this.root.classList.toggle('hidden', !visible);
    if (this.hintBar && this.hintText) {
      const showHint = visible && Boolean(hint);
      this.hintBar.classList.toggle('hidden', !showHint);
      if (showHint) this.hintText.textContent = hint;
    }
  }

  formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  update({ levelConfig, state, receivers, wind, selectedUnit, soundEnabled }) {
    if (!this.root) return;

    if (this.levelNameEl && levelConfig) {
      this.levelNameEl.textContent = `${levelConfig.id} · ${levelConfig.title}`;
    }

    if (this.timerEl) {
      this.timerEl.textContent = this.formatTime(state.timeRemaining);
      this.timerEl.style.color = state.timeRemaining <= 20 ? '#fca5a5' : '';
    }

    if (this.scoreEl) {
      this.scoreEl.textContent = state.currentScore.toLocaleString();
    }

    if (this.receiverBarEl && this.receiverTextEl) {
      const total = receivers.length || 1;
      const sumCharge = receivers.reduce((acc, r) => acc + r.charge, 0);
      const pct = Math.round((sumCharge / total) * 100);
      this.receiverBarEl.style.width = `${pct}%`;
      this.receiverTextEl.textContent = `${state.receiversActivated} / ${receivers.length}`;
    }

    if (this.tokensEl) {
      this.tokensEl.textContent =
        state.tokensTotal > 0 ? `${state.tokensAlive} / ${state.tokensTotal}` : 'None';
      this.tokensEl.style.color =
        state.tokensTotal > 0 && state.tokensAlive < state.minTokensRequired
          ? '#fca5a5'
          : '';
    }

    if (this.windEl && wind) {
      this.windEl.textContent = wind.getHudLabel();
      this.windEl.style.color = wind.phase === 'gust' ? '#7dd3fc' : '';
    }

    if (this.selectedEl) {
      if (!selectedUnit) {
        this.selectedEl.textContent = '—';
      } else if (selectedUnit.kind === 'guard') {
        this.selectedEl.textContent = `${selectedUnit.id} · x=${Math.round(selectedUnit.x)}`;
      } else {
        this.selectedEl.textContent = `${selectedUnit.id} · ${selectedUnit.getAngleDegrees().toFixed(1)}°`;
      }
    }

    if (this.soundBtn) {
      this.soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
    }
  }
}
