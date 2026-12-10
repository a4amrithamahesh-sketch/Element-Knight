/**
 * Volcanic obsidian walls, moving quarry slabs, and fragile cleavage planes.
 */
export class GlassObstacle {
  constructor(config) {
    this.id = config.id || 'O1';
    this.kind = config.kind || 'obsidian'; // 'obsidian' | 'cleavage' | 'moving'
    this.baseX = config.x;
    this.baseY = config.y;
    this.x = config.x;
    this.y = config.y;
    this.w = config.w;
    this.h = config.h;

    // Moving slab config
    this.moveAxis = config.moveAxis || 'y';
    this.moveAmplitude = config.moveAmplitude ?? 0;
    this.moveSpeed = config.moveSpeed ?? 1.4;
    this.movePhase = config.movePhase ?? 0;
    this.elapsed = 0;

    // Cleavage plane state
    this.integrity = 1;
    this.breakOnBeam = config.breakOnBeam ?? (this.kind === 'cleavage');
    this.heatRate = config.heatRate ?? 0.55;
    this.coolRate = config.coolRate ?? 0.18;
    this.periodicCycle = config.periodicCycle || null; // { interval, warningTime, respawnTime }
    this.cycleTimer = config.initialCycleOffset ?? 0;
    this.respawnTimer = 0;

    this.hitByBeam = false;
    this.warning = false;
    this.shattered = false;
    this.justShattered = false;
  }

  update(dt) {
    this.justShattered = false;
    this.elapsed += dt;

    if (this.kind === 'moving' && this.moveAmplitude > 0) {
      const offset = Math.sin(this.elapsed * this.moveSpeed + this.movePhase) * this.moveAmplitude;
      if (this.moveAxis === 'x') {
        this.x = this.baseX + offset;
      } else {
        this.y = this.baseY + offset;
      }
      return;
    }

    if (this.kind !== 'cleavage') return;

    if (this.shattered) {
      if (this.periodicCycle?.respawnTime) {
        this.respawnTimer += dt;
        if (this.respawnTimer >= this.periodicCycle.respawnTime) {
          this.shattered = false;
          this.integrity = 1;
          this.warning = false;
          this.cycleTimer = 0;
          this.respawnTimer = 0;
        }
      }
      return;
    }

    if (this.breakOnBeam) {
      if (this.hitByBeam) {
        this.integrity = Math.max(0, this.integrity - this.heatRate * dt);
      } else {
        this.integrity = Math.min(1, this.integrity + this.coolRate * dt);
      }
    }

    if (this.periodicCycle) {
      this.cycleTimer += dt;
      const { interval = 9, warningTime = 2.4 } = this.periodicCycle;
      if (this.cycleTimer >= interval - warningTime) {
        this.warning = true;
      }
      if (this.cycleTimer >= interval) {
        this.integrity = 0;
      }
    }

    if (this.integrity < 0.7) {
      this.warning = true;
    } else if (!this.periodicCycle) {
      this.warning = false;
    }

    if (this.integrity <= 0) {
      this.shattered = true;
      this.justShattered = true;
      this.warning = false;
      this.respawnTimer = 0;
    }
  }

  emitShatterEffect(renderer) {
    if (!renderer) return;
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    renderer.spawnParticles(cx, cy, {
      count: 26,
      color: '#7dd3fc',
      speedMin: 60,
      speedMax: 240,
      sizeMin: 3,
      sizeMax: 8,
      life: 0.9,
      gravity: 340,
      shape: 'shard',
    });
    renderer.spawnParticles(cx, cy, {
      count: 10,
      color: '#fde68a',
      speedMin: 40,
      speedMax: 160,
      sizeMin: 2,
      sizeMax: 4,
      life: 0.5,
      gravity: 120,
      shape: 'circle',
    });
  }

  draw(ctx, time = 0) {
    if (this.kind === 'moving' && this.moveAmplitude > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      if (this.moveAxis === 'x') {
        ctx.moveTo(this.baseX - this.moveAmplitude + this.w / 2, this.y + this.h / 2);
        ctx.lineTo(this.baseX + this.moveAmplitude + this.w / 2, this.y + this.h / 2);
      } else {
        ctx.moveTo(this.x + this.w / 2, this.baseY - this.moveAmplitude + this.h / 2);
        ctx.lineTo(this.x + this.w / 2, this.baseY + this.moveAmplitude + this.h / 2);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (this.shattered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x, this.y, this.w, this.h);
      if (this.periodicCycle?.respawnTime) {
        const pct = Math.min(1, this.respawnTimer / this.periodicCycle.respawnTime);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(this.x, this.y + this.h * (1 - pct), this.w, this.h * pct);
      }
      ctx.restore();
      return;
    }

    ctx.save();
    let jx = 0;
    let jy = 0;
    if (this.warning) {
      jx = Math.sin(time * 48) * 1.8;
      jy = Math.cos(time * 41) * 1.4;
    }

    const dx = this.x + jx;
    const dy = this.y + jy;

    if (this.kind === 'cleavage') {
      const grad = ctx.createLinearGradient(dx, dy, dx + this.w, dy + this.h);
      grad.addColorStop(0, this.warning ? 'rgba(127, 29, 29, 0.72)' : 'rgba(30, 58, 95, 0.74)');
      grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.88)');
      grad.addColorStop(1, this.warning ? 'rgba(248, 113, 113, 0.45)' : 'rgba(56, 189, 248, 0.36)');
      ctx.fillStyle = grad;
      ctx.fillRect(dx, dy, this.w, this.h);

      // Fracture lines
      const stress = this.warning ? Math.max(0.45, 1 - this.integrity) : 0.2;
      ctx.strokeStyle = this.warning
        ? `rgba(251, 113, 133, ${0.5 + 0.45 * Math.sin(time * 14)})`
        : 'rgba(125, 211, 252, 0.35)';
      ctx.lineWidth = this.warning ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(dx + 2, dy + this.h * 0.2);
      ctx.lineTo(dx + this.w * 0.55, dy + this.h * 0.44);
      ctx.lineTo(dx + this.w - 2, dy + this.h * 0.32);
      if (stress > 0.35) {
        ctx.moveTo(dx + this.w * 0.55, dy + this.h * 0.44);
        ctx.lineTo(dx + this.w * 0.35, dy + this.h * 0.78);
        ctx.moveTo(dx + this.w * 0.35, dy + this.h * 0.78);
        ctx.lineTo(dx + this.w - 3, dy + this.h * 0.9);
      }
      ctx.stroke();

      ctx.strokeStyle = this.warning ? '#fb7185' : '#38bdf8';
      ctx.lineWidth = this.warning ? 2.2 : 1.5;
      ctx.strokeRect(dx + 0.5, dy + 0.5, this.w - 1, this.h - 1);
    } else {
      const grad = ctx.createLinearGradient(dx, dy, dx, dy + this.h);
      grad.addColorStop(0, '#1e2536');
      grad.addColorStop(1, '#090c14');
      ctx.fillStyle = grad;
      ctx.fillRect(dx, dy, this.w, this.h);

      // Crystalline obsidian diagonal bevel highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx + 4, dy + this.h - 4);
      ctx.lineTo(dx + this.w - 4, dy + 4);
      ctx.stroke();

      ctx.strokeStyle = this.kind === 'moving' ? '#f59e0b' : 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = this.kind === 'moving' ? 2 : 1.2;
      ctx.strokeRect(dx + 0.5, dy + 0.5, this.w - 1, this.h - 1);
    }
    ctx.restore();
  }
}
