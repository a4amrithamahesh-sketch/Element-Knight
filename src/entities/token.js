/**
 * Lightweight vitric energy token subject to wind gusts, gravity, and ledge physics.
 */
export class Token {
  constructor(config) {
    this.id = config.id || 'T1';
    this.x = config.x;
    this.y = config.y;
    this.vx = config.vx ?? 0;
    this.vy = config.vy ?? 0;
    this.radius = config.radius ?? 14;
    this.mass = config.mass ?? 1;
    this.alive = true;
    this.grounded = false;
    this.shielded = false;
    this.nearEdge = false;
    this.justLost = false;
  }

  draw(ctx, time = 0) {
    if (!this.alive) return;

    ctx.save();
    const pulse = 1 + 0.08 * Math.sin(time * 5 + this.x * 0.05);

    // Aura
    const aura = ctx.createRadialGradient(
      this.x,
      this.y,
      2,
      this.x,
      this.y,
      this.radius * 2.1 * pulse
    );
    if (this.nearEdge) {
      aura.addColorStop(0, 'rgba(254, 202, 202, 0.9)');
      aura.addColorStop(0.5, 'rgba(248, 113, 113, 0.45)');
      aura.addColorStop(1, 'rgba(248, 113, 113, 0)');
    } else if (this.shielded) {
      aura.addColorStop(0, 'rgba(186, 230, 253, 0.9)');
      aura.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)');
      aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else {
      aura.addColorStop(0, 'rgba(254, 243, 199, 0.9)');
      aura.addColorStop(0.55, 'rgba(251, 191, 36, 0.32)');
      aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 2.1 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Sphere body
    const bodyGrad = ctx.createRadialGradient(
      this.x - this.radius * 0.3,
      this.y - this.radius * 0.3,
      2,
      this.x,
      this.y,
      this.radius
    );
    bodyGrad.addColorStop(0, '#fffbeb');
    bodyGrad.addColorStop(0.45, this.nearEdge ? '#f87171' : '#fbbf24');
    bodyGrad.addColorStop(1, '#78350f');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = this.shielded ? '#38bdf8' : this.nearEdge ? '#fca5a5' : '#fde68a';
    ctx.lineWidth = this.shielded ? 2.5 : 1.8;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shield badge ring if protected from wind
    if (this.shielded) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }
}
