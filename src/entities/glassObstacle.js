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

  draw(ctx, time = 0) {
    if (this.shattered) {
      // Subtle fractured base outline where glass shattered
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x, this.y, this.w, this.h);
      ctx.restore();
      return;
    }

    ctx.save();
    if (this.kind === 'cleavage') {
      const grad = ctx.createLinearGradient(this.x, this.y, this.x + this.w, this.y + this.h);
      grad.addColorStop(0, 'rgba(30, 58, 95, 0.72)');
      grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.85)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(this.x, this.y, this.w, this.h);

      ctx.strokeStyle = this.warning ? '#fb7185' : '#38bdf8';
      ctx.lineWidth = this.warning ? 2.2 : 1.5;
      ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
    } else {
      const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.h);
      grad.addColorStop(0, '#1e2536');
      grad.addColorStop(1, '#090c14');
      ctx.fillStyle = grad;
      ctx.fillRect(this.x, this.y, this.w, this.h);

      ctx.strokeStyle = this.kind === 'moving' ? '#f59e0b' : 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = this.kind === 'moving' ? 2 : 1.2;
      ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
    }
    ctx.restore();
  }
}
