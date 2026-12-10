/**
 * Vitric-edge catoptric reflector, beam splitter, or wind-guard barrier entity.
 */
export class Reflector {
  constructor(config) {
    this.id = config.id || 'R1';
    this.label = config.label || this.id;
    this.kind = config.kind || 'parabolic'; // 'parabolic' | 'splitter' | 'guard'
    this.x = config.x;
    this.y = config.y;
    this.angle = config.angle ?? 0; // Normal angle in radians
    this.length = config.length ?? (this.kind === 'guard' ? 56 : 82);
    this.curvature = config.curvature ?? (this.kind === 'parabolic' ? 0.0026 : 0);
    this.rotatable = config.rotatable ?? (this.kind === 'parabolic');
    this.track = config.track || null; // { xMin, xMax, yMin, yMax }
    this.minAngle = config.minAngle ?? null;
    this.maxAngle = config.maxAngle ?? null;
    this.selected = Boolean(config.selected);
    this.hovered = false;
    this.illuminated = false;
    this.rotationSpeed = config.rotationSpeed ?? 1.45; // rad/s
    this.slideSpeed = config.slideSpeed ?? 180; // px/s
    this.angularVelocity = 0;
  }

  getNormal() {
    return {
      x: Math.cos(this.angle),
      y: Math.sin(this.angle),
    };
  }

  getTangent() {
    return {
      x: -Math.sin(this.angle),
      y: Math.cos(this.angle),
    };
  }

  /**
   * Returns sample points along the parabolic curve in world space.
   */
  getSurfacePoints(segments = 14) {
    const n = this.getNormal();
    const t = this.getTangent();
    const half = this.length / 2;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const u = -half + (this.length * i) / segments;
      const v = this.curvature * u * u;
      pts.push({
        x: this.x + u * t.x + v * n.x,
        y: this.y + u * t.y + v * n.y,
      });
    }
    return pts;
  }

  containsPoint(px, py, radius = 44) {
    return Math.hypot(px - this.x, py - this.y) <= radius;
  }

  isControllable() {
    return this.rotatable || Boolean(this.track);
  }

  getAngleDegrees() {
    let deg = ((this.angle * 180) / Math.PI) % 360;
    if (deg > 180) deg -= 360;
    if (deg <= -180) deg += 360;
    return deg;
  }

  setAngle(newAngle) {
    if (!this.rotatable) return false;
    let clamped = newAngle;
    if (this.minAngle !== null && clamped < this.minAngle) clamped = this.minAngle;
    if (this.maxAngle !== null && clamped > this.maxAngle) clamped = this.maxAngle;
    const changed = Math.abs(clamped - this.angle) > 1e-6;
    this.angle = clamped;
    return changed;
  }

  rotateBy(deltaRad) {
    return this.setAngle(this.angle + deltaRad);
  }

  /**
   * Adjust reflector via keyboard axis (-1, 0, 1).
   * Parabolic/splitter units rotate; guard units slide along their track.
   */
  adjust(axis, dt, fine = false) {
    if (axis === 0) {
      this.angularVelocity = 0;
      return false;
    }
    const factor = fine ? 0.25 : 1;
    if (this.rotatable) {
      const delta = axis * this.rotationSpeed * factor * dt;
      this.angularVelocity = delta / Math.max(dt, 1e-4);
      return this.rotateBy(delta);
    }
    if (this.track) {
      return this.slideBy(axis * this.slideSpeed * factor * dt);
    }
    return false;
  }

  aimAtPoint(px, py) {
    if (!this.rotatable) return false;
    const dx = px - this.x;
    const dy = py - this.y;
    if (Math.hypot(dx, dy) < 12) return false;
    return this.setAngle(Math.atan2(dy, dx));
  }

  slideBy(deltaPx) {
    if (!this.track) return false;
    const { xMin = this.x, xMax = this.x, yMin = this.y, yMax = this.y } = this.track;
    const spanX = xMax - xMin;
    const spanY = yMax - yMin;
    const prevX = this.x;
    const prevY = this.y;

    if (Math.abs(spanX) >= Math.abs(spanY)) {
      this.x = Math.max(xMin, Math.min(xMax, this.x + deltaPx));
      if (Math.abs(spanX) > 1e-5) {
        const t = (this.x - xMin) / spanX;
        this.y = yMin + t * spanY;
      }
    } else {
      this.y = Math.max(yMin, Math.min(yMax, this.y + deltaPx));
      if (Math.abs(spanY) > 1e-5) {
        const t = (this.y - yMin) / spanY;
        this.x = xMin + t * spanX;
      }
    }
    return Math.hypot(this.x - prevX, this.y - prevY) > 1e-4;
  }

  slideToPoint(px, py) {
    if (!this.track) return false;
    const { xMin = this.x, xMax = this.x, yMin = this.y, yMax = this.y } = this.track;
    const vx = xMax - xMin;
    const vy = yMax - yMin;
    const lenSq = vx * vx + vy * vy;
    if (lenSq < 1e-5) return false;
    const t = Math.max(0, Math.min(1, ((px - xMin) * vx + (py - yMin) * vy) / lenSq));
    const nx = xMin + t * vx;
    const ny = yMin + t * vy;
    const moved = Math.hypot(nx - this.x, ny - this.y) > 1e-4;
    this.x = nx;
    this.y = ny;
    return moved;
  }

  /**
   * Returns vertical and horizontal span used for wind-shadow calculations.
   */
  getWindShieldBounds() {
    const t = this.getTangent();
    const half = this.length / 2;
    const x1 = this.x - t.x * half;
    const y1 = this.y - t.y * half;
    const x2 = this.x + t.x * half;
    const y2 = this.y + t.y * half;
    return {
      x: this.x,
      minY: Math.min(y1, y2) - 6,
      maxY: Math.max(y1, y2) + 6,
      minX: Math.min(x1, x2) - 6,
      maxX: Math.max(x1, x2) + 6,
    };
  }

  draw(ctx, time = 0) {
    ctx.save();

    // Optional rail/track for movable wind guards or sliding mounts
    if (this.track) {
      const { xMin = this.x, xMax = this.x, yMin = this.y, yMax = this.y } = this.track;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(xMin, yMin);
      ctx.lineTo(xMax, yMax);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xMin, yMin);
      ctx.lineTo(xMax, yMax);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Selection / hover halo
    if (this.selected || this.hovered) {
      const pulse = 0.8 + 0.2 * Math.sin(time * 5);
      ctx.strokeStyle = this.selected
        ? `rgba(251, 191, 36, ${0.75 * pulse})`
        : 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = this.selected ? 2 : 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.length * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (this.kind === 'guard') {
      this.#drawGuard(ctx);
    } else if (this.kind === 'splitter') {
      this.#drawSplitter(ctx);
    } else {
      this.#drawParabolicMirror(ctx, time);
    }

    // Pedestal hub
    ctx.fillStyle = this.selected ? '#fbbf24' : '#334155';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
    ctx.fill();

    // Label badge + live angle/mode readout
    ctx.fillStyle = this.selected ? '#fde68a' : '#94a3b8';
    ctx.font = '700 11px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    const text = this.selected && this.rotatable
      ? `${this.id} (${this.getAngleDegrees().toFixed(1)}°)`
      : this.id;
    const labelY = this.kind === 'guard'
      ? this.y - this.length * 0.56 - 8
      : this.y + this.length * 0.56 + 14;
    ctx.fillText(text, this.x, labelY);

    ctx.restore();
  }

  #drawParabolicMirror(ctx, time) {
    const pts = this.getSurfacePoints(14);
    const n = this.getNormal();

    // Obsidian backing body (shifted slightly behind normal)
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const bx = pts[i].x - n.x * 4;
      const by = pts[i].y - n.y * 4;
      if (i === 0) ctx.moveTo(bx, by);
      else ctx.lineTo(bx, by);
    }
    ctx.stroke();

    // Vitric reflective face
    ctx.strokeStyle = this.illuminated ? '#fef08a' : '#38bdf8';
    ctx.lineWidth = this.illuminated ? 4.5 : 3.5;
    ctx.shadowColor = this.illuminated ? '#fbbf24' : 'rgba(56, 189, 248, 0.5)';
    ctx.shadowBlur = this.illuminated ? 14 : 6;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Normal direction guide tick
    const tipDist = 24 + (this.selected ? 4 * Math.sin(time * 4) : 0);
    ctx.strokeStyle = this.selected ? 'rgba(251, 191, 36, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.x + n.x * 6, this.y + n.y * 6);
    ctx.lineTo(this.x + n.x * tipDist, this.y + n.y * tipDist);
    ctx.stroke();

    ctx.fillStyle = this.selected ? '#fbbf24' : 'rgba(148, 163, 184, 0.6)';
    ctx.beginPath();
    ctx.arc(this.x + n.x * tipDist, this.y + n.y * tipDist, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  #drawSplitter(ctx) {
    const t = this.getTangent();
    const half = this.length / 2;
    const x1 = this.x - t.x * half;
    const y1 = this.y - t.y * half;
    const x2 = this.x + t.x * half;
    const y2 = this.y + t.y * half;

    ctx.strokeStyle = this.illuminated ? 'rgba(253, 224, 71, 0.9)' : 'rgba(125, 211, 252, 0.78)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  #drawGuard(ctx) {
    const t = this.getTangent();
    const n = this.getNormal();
    const half = this.length / 2;
    const x1 = this.x - t.x * half;
    const y1 = this.y - t.y * half;
    const x2 = this.x + t.x * half;
    const y2 = this.y + t.y * half;

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = this.selected ? '#fbbf24' : '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1 + n.x * 3, y1 + n.y * 3);
    ctx.lineTo(x2 + n.x * 3, y2 + n.y * 3);
    ctx.stroke();
  }
}
