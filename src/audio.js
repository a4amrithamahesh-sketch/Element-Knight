export class AudioManager {
  constructor(initialMuted = false) {
    this.muted = Boolean(initialMuted);
    this.ctx = null;
  }

  _ensureContext() {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  _tone({ freq = 440, endFreq = null, duration = 0.12, type = 'triangle', gain = 0.12, delay = 0 } = {}) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playSwitch(weaponId) {
    const map = { fire: 520, water: 620, earth: 280, lightning: 780 };
    const f = map[weaponId] || 500;
    this._tone({ freq: f, endFreq: f * 1.25, duration: 0.09, type: 'sine', gain: 0.09 });
  }

  playSwing(weaponId) {
    const map = { fire: 360, water: 440, earth: 170, lightning: 640 };
    const f = map[weaponId] || 340;
    this._tone({ freq: f, endFreq: f * 0.45, duration: 0.11, type: 'sawtooth', gain: 0.07 });
  }

  playHit(effectiveness) {
    if (effectiveness === 'super') {
      this._tone({ freq: 580, endFreq: 880, duration: 0.12, type: 'triangle', gain: 0.13 });
    } else if (effectiveness === 'resisted') {
      this._tone({ freq: 180, endFreq: 110, duration: 0.09, type: 'square', gain: 0.05 });
    } else {
      this._tone({ freq: 330, endFreq: 210, duration: 0.08, type: 'triangle', gain: 0.08 });
    }
  }

  playDash() {
    this._tone({ freq: 420, endFreq: 190, duration: 0.14, type: 'sine', gain: 0.09 });
  }

  playPlayerHit() {
    this._tone({ freq: 190, endFreq: 85, duration: 0.18, type: 'sawtooth', gain: 0.14 });
  }

  playEnemyDeath(isBoss = false) {
    if (isBoss) {
      this._tone({ freq: 220, endFreq: 65, duration: 0.45, type: 'sawtooth', gain: 0.18 });
      this._tone({ freq: 330, endFreq: 95, duration: 0.45, type: 'triangle', gain: 0.14, delay: 0.08 });
    } else {
      this._tone({ freq: 300, endFreq: 110, duration: 0.16, type: 'triangle', gain: 0.1 });
    }
  }

  playBossPhase() {
    this._tone({ freq: 240, endFreq: 480, duration: 0.3, type: 'sawtooth', gain: 0.14 });
  }

  playWave() {
    this._tone({ freq: 440, endFreq: 660, duration: 0.16, type: 'triangle', gain: 0.1 });
  }

  playLightning() {
    this._tone({ freq: 920, endFreq: 140, duration: 0.2, type: 'sawtooth', gain: 0.12 });
  }

  playVictory(isFinal = false) {
    const notes = isFinal ? [523, 659, 784, 1046] : [440, 554, 659];
    notes.forEach((n, idx) => {
      this._tone({ freq: n, duration: 0.18, type: 'triangle', gain: 0.12, delay: idx * 0.1 });
    });
  }

  playGameOver() {
    [330, 262, 196].forEach((n, idx) => {
      this._tone({ freq: n, duration: 0.22, type: 'sawtooth', gain: 0.1, delay: idx * 0.14 });
    });
  }
}
