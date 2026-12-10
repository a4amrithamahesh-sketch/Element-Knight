/**
 * Solar receiver entity with directional aperture and angle-tolerance detection.
 */
export class Receiver {
  constructor(config) {
    this.id = config.id || 'C1';
    this.x = config.x;
    this.y = config.y;
    this.radius = config.radius ?? 24;
    this.apertureAngle = config.apertureAngle ?? Math.PI; // Outward facing normal
    this.angleTolerance = config.angleTolerance ?? (Math.PI / 4.5); // ~40 deg default
    this.chargeRate = config.chargeRate ?? 0.95;
    this.decayRate = config.decayRate ?? 0.6;

    this.charge = 0;
    this.activated = false;
    this.receiving = false;
    this.rejectedAngle = false;
    this.alignmentAccuracy = 0;
    this.justActivated = false;
  }

  resetFrameHit() {
    this.receiving = false;
    this.rejectedAngle = false;
    this.justActivated = false;
  }

  /**
   * Checks whether an incoming ray direction falls within the receiver's aperture cone.
   */
  registerBeamHit(beamDir, intensity = 1) {
    const ax = Math.cos(this.apertureAngle);
    const ay = Math.sin(this.apertureAngle);
    // Incoming beam travels opposite to outward aperture normal when aligned
    const cosMatch = -(beamDir.x * ax + beamDir.y * ay);
    const minCos = Math.cos(this.angleTolerance);

    if (cosMatch >= minCos && intensity >= 0.25) {
      this.receiving = true;
      const denom = Math.max(1e-4, 1 - minCos);
      this.alignmentAccuracy = Math.max(
        this.alignmentAccuracy,
        Math.min(1, (cosMatch - minCos) / denom)
      );
      return true;
    }

    this.rejectedAngle = true;
    return false;
  }

  update(dt) {
    const wasActivated = this.activated;
    if (this.receiving) {
      this.charge = Math.min(1, this.charge + this.chargeRate * dt);
    } else {
      this.charge = Math.max(0, this.charge - this.decayRate * dt);
      if (this.charge === 0) {
        this.alignmentAccuracy = 0;
      }
    }

    this.activated = this.charge >= 0.999;
    this.justActivated = !wasActivated && this.activated;
  }

  draw(ctx, time = 0) {
    ctx.save();
    const pulse = 1 + 0.08 * Math.sin(time * 6);

    // Outer resonance glow when charging or activated
    if (this.charge > 0.02 || this.activated) {
      const glowRadius = this.radius * (this.activated ? 2.4 * pulse : 1.9);
      const glow = ctx.createRadialGradient(
        this.x,
        this.y,
        this.radius * 0.3,
        this.x,
        this.y,
        glowRadius
      );
      if (this.activated) {
        glow.addColorStop(0, 'rgba(167, 243, 208, 0.85)');
        glow.addColorStop(0.5, 'rgba(52, 211, 153, 0.35)');
        glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
      } else {
        glow.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
        glow.addColorStop(0.6, 'rgba(245, 158, 11, 0.28)');
        glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.x, this.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aperture acceptance cone
    ctx.fillStyle = this.activated
      ? 'rgba(52, 211, 153, 0.16)'
      : this.receiving
      ? 'rgba(251, 191, 36, 0.24)'
      : 'rgba(148, 163, 184, 0.11)';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.arc(
      this.x,
      this.y,
      this.radius + 16,
      this.apertureAngle - this.angleTolerance,
      this.apertureAngle + this.angleTolerance
    );
    ctx.closePath();
    ctx.fill();

    // Base obsidian housing
    ctx.fillStyle = '#0b1120';
    ctx.strokeStyle = this.activated
      ? '#34d399'
      : this.receiving
      ? '#fbbf24'
      : this.rejectedAngle
      ? '#f87171'
      : '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Charge arc ring
    if (this.charge > 0) {
      ctx.strokeStyle = this.activated ? '#6ee7b7' : '#fde047';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(
        this.x,
        this.y,
        this.radius + 5,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * this.charge
      );
      ctx.stroke();
    }

    // Rotating crystalline core
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(time * (this.activated ? 2.4 : this.receiving ? 1.4 : 0.35));
    const coreR = this.radius * 0.48;
    ctx.fillStyle = this.activated ? '#a7f3d0' : this.receiving ? '#fef08a' : '#334155';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const px = Math.cos(a) * coreR;
      const py = Math.sin(a) * coreR;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Status caption
    ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    if (this.rejectedAngle && !this.receiving) {
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('ANGLE!', this.x, this.y + this.radius + 17);
    } else {
      ctx.fillStyle = this.activated ? '#6ee7b7' : '#cbd5e1';
      const pct = Math.round(this.charge * 100);
      ctx.fillText(this.activated ? `${this.id} READY` : `${this.id} ${pct}%`, this.x, this.y + this.radius + 17);
    }

    ctx.restore();
  }
}
