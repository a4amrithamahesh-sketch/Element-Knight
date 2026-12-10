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
    // Base obsidian housing
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = this.activated ? '#34d399' : this.receiving ? '#fbbf24' : '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Aperture acceptance cone
    ctx.fillStyle = this.receiving
      ? 'rgba(251, 191, 36, 0.22)'
      : 'rgba(148, 163, 184, 0.1)';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.arc(
      this.x,
      this.y,
      this.radius + 14,
      this.apertureAngle - this.angleTolerance,
      this.apertureAngle + this.angleTolerance
    );
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
