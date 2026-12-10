/**
 * Procedural Web Audio synthesizer for Obsidian Catoptric sound effects.
 * Safely degrades to no-op when audio is disabled or Web Audio is unavailable.
 */
export class AudioSystem {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.ctx = null;
    this.lastTickAt = 0;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  #ensureContext() {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  #tone({ freq = 440, endFreq = null, duration = 0.14, type = 'sine', gain = 0.08, delay = 0 }) {
    const ctx = this.#ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  #noise({ duration = 0.3, filterType = 'bandpass', freq = 900, gain = 0.08 }) {
    const ctx = this.#ensureContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;

    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  playRotateTick() {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastTickAt < 75) return;
    this.lastTickAt = now;
    this.#tone({ freq: 520, endFreq: 610, duration: 0.045, type: 'triangle', gain: 0.03 });
  }

  playBeamHum() {
    this.#tone({ freq: 293.66, endFreq: 440, duration: 0.24, type: 'sine', gain: 0.04 });
  }

  playReceiverActivate() {
    this.#tone({ freq: 587.33, duration: 0.14, type: 'triangle', gain: 0.08, delay: 0 });
    this.#tone({ freq: 880, duration: 0.24, type: 'sine', gain: 0.09, delay: 0.08 });
  }

  playWindGust() {
    this.#noise({ duration: 0.45, filterType: 'lowpass', freq: 480, gain: 0.065 });
  }

  playGlassShatter() {
    this.#noise({ duration: 0.28, filterType: 'highpass', freq: 2100, gain: 0.1 });
    this.#tone({ freq: 1480, endFreq: 680, duration: 0.16, type: 'sawtooth', gain: 0.045 });
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.#tone({ freq: f, duration: 0.24, type: 'triangle', gain: 0.08, delay: idx * 0.09 });
    });
  }

  playGameOver() {
    const notes = [392.0, 349.23, 293.66, 220.0];
    notes.forEach((f, idx) => {
      this.#tone({ freq: f, duration: 0.25, type: 'sawtooth', gain: 0.055, delay: idx * 0.11 });
    });
  }
}
