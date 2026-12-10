/**
 * Periodic volcanic wind gust system with calm, warning, and active gust phases.
 */
export class WindSystem {
  constructor(config = {}) {
    this.enabled = config.enabled ?? false;
    this.mode = config.direction ?? 1; // 1 (right), -1 (left), or 'alternating'
    this.currentDirection = this.mode === -1 ? -1 : 1;
    this.maxStrength = config.maxStrength ?? 110;
    this.calmDuration = config.calmDuration ?? 3.5;
    this.warningDuration = config.warningDuration ?? 1.4;
    this.gustDuration = config.gustDuration ?? 2.8;

    this.phase = this.enabled ? 'calm' : 'off';
    this.phaseTimer = config.initialDelay ?? 0;
    this.currentStrength = 0;
    this.justStartedGust = false;
    this.gustCount = 0;

    this.streaks = this.#initStreaks(28);
  }

  #initStreaks(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1200,
        y: 60 + Math.random() * 560,
        len: 35 + Math.random() * 75,
        speedMul: 0.75 + Math.random() * 0.55,
        alpha: 0.12 + Math.random() * 0.28,
      });
    }
    return arr;
  }

  update(dt) {
    this.justStartedGust = false;
    if (!this.enabled) {
      this.phase = 'off';
      this.currentStrength = 0;
      return;
    }

    this.phaseTimer += dt;

    if (this.phase === 'calm') {
      this.currentStrength = 0;
      if (this.phaseTimer >= this.calmDuration) {
        this.phase = 'warning';
        this.phaseTimer = 0;
        if (this.mode === 'alternating') {
          this.currentDirection = this.gustCount % 2 === 0 ? 1 : -1;
        }
      }
    } else if (this.phase === 'warning') {
      const ratio = Math.min(1, this.phaseTimer / this.warningDuration);
      this.currentStrength = this.maxStrength * 0.18 * ratio;
      if (this.phaseTimer >= this.warningDuration) {
        this.phase = 'gust';
        this.phaseTimer = 0;
        this.justStartedGust = true;
        this.gustCount += 1;
      }
    } else if (this.phase === 'gust') {
      const p = this.phaseTimer / this.gustDuration;
      // Smooth bell-shaped gust envelope
      const envelope = Math.sin(Math.min(1, p) * Math.PI);
      this.currentStrength = this.maxStrength * (0.35 + 0.65 * envelope);
      if (this.phaseTimer >= this.gustDuration) {
        this.phase = 'calm';
        this.phaseTimer = 0;
        this.currentStrength = 0;
      }
    }

    const streakSpeed = (this.phase === 'gust' ? 520 : this.phase === 'warning' ? 210 : 40) * this.currentDirection;
    for (const s of this.streaks) {
      s.x += streakSpeed * s.speedMul * dt;
      if (s.x > 1280) s.x = -120;
      if (s.x < -120) s.x = 1280;
    }
  }

  getCurrentForce() {
    if (!this.enabled) return 0;
    return this.currentDirection * this.currentStrength;
  }

  getHudLabel() {
    if (!this.enabled) return 'Calm';
    const arrow = this.currentDirection > 0 ? '→' : '←';
    if (this.phase === 'calm') return `Calm (${arrow})`;
    if (this.phase === 'warning') return `Rising ${arrow}`;
    return `Gust ${arrow} ${Math.round(this.currentStrength)}`;
  }

  drawBackground(ctx) {
    if (!this.enabled || this.phase === 'calm') return;
    const isGust = this.phase === 'gust';
    ctx.save();
    ctx.lineCap = 'round';
    for (const s of this.streaks) {
      const alpha = isGust ? s.alpha * 1.35 : s.alpha * 0.45;
      ctx.strokeStyle = isGust
        ? `rgba(186, 230, 253, ${alpha})`
        : `rgba(251, 191, 36, ${alpha * 0.7})`;
      ctx.lineWidth = isGust ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.len * this.currentDirection, s.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawForeground(ctx, time = 0) {
    if (!this.enabled) return;
    if (this.phase === 'calm') return;

    // Subtle directional banner cue near top-center below HUD
    ctx.save();
    const isGust = this.phase === 'gust';
    const arrow = this.currentDirection > 0 ? '>>>' : '<<<';
    const label = isGust
      ? `WIND GUST ${arrow} (${Math.round(this.currentStrength)})`
      : `WIND BUILDING ${arrow}`;
    const pulse = 0.75 + 0.25 * Math.sin(time * 9);

    ctx.fillStyle = isGust ? `rgba(56, 189, 248, ${0.16 * pulse})` : `rgba(251, 191, 36, ${0.14 * pulse})`;
    ctx.strokeStyle = isGust ? 'rgba(125, 211, 252, 0.55)' : 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(490, 56, 220, 24, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isGust ? '#e0f2fe' : '#fef3c7';
    ctx.font = '700 11px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 600, 68);
    ctx.restore();
  }
}
