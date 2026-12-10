/**
 * Sunlight source emitter entity for Obsidian Catoptric.
 */
export class SunbeamSource {
  constructor(config) {
    this.id = config.id || 'S1';
    this.x = config.x;
    this.y = config.y;
    this.angle = config.angle ?? 0;
    this.active = config.active ?? true;
    this.intensity = config.intensity ?? 1;
    this.radius = config.radius ?? 20;
  }

  getOrigin() {
    return { x: this.x, y: this.y };
  }

  getDirection() {
    return {
      x: Math.cos(this.angle),
      y: Math.sin(this.angle),
    };
  }

  drawSource(ctx, time = 0) {
    if (!this.active) return;

    ctx.save();
    const pulse = 1 + 0.08 * Math.sin(time * 4.5);

    // Outer solar halo
    const halo = ctx.createRadialGradient(
      this.x,
      this.y,
      4,
      this.x,
      this.y,
      this.radius * 2.6 * pulse
    );
    halo.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
    halo.addColorStop(0.35, 'rgba(251, 191, 36, 0.55)');
    halo.addColorStop(0.75, 'rgba(245, 158, 11, 0.14)');
    halo.addColorStop(1, 'rgba(245, 158, 11, 0)');

    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 2.6 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Obsidian aperture ring
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Solar core
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 0.48 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Directional nozzle tick
    const dir = this.getDirection();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.x + dir.x * (this.radius * 0.6), this.y + dir.y * (this.radius * 0.6));
    ctx.lineTo(this.x + dir.x * (this.radius + 9), this.y + dir.y * (this.radius + 9));
    ctx.stroke();

    ctx.restore();
  }
}
