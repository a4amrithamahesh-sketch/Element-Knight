export const LOGICAL_WIDTH = 1200;
export const LOGICAL_HEIGHT = 700;

/**
 * Canvas rendering engine for Obsidian Catoptric.
 * Uses a fixed 1200x700 logical space with crisp HiDPI scaling.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.dpr = 1;
    this.ambientEmbers = this.#createAmbientEmbers(38);
    this.particles = [];
    this.time = 0;

    if (this.canvas) {
      this.resize();
    }
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    this.dpr = dpr;
    this.canvas.width = LOGICAL_WIDTH * dpr;
    this.canvas.height = LOGICAL_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Convert pointer client coordinates to logical 1200x700 coordinates.
   */
  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = LOGICAL_WIDTH / (rect.width || LOGICAL_WIDTH);
    const scaleY = LOGICAL_HEIGHT / (rect.height || LOGICAL_HEIGHT);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  #createAmbientEmbers(count) {
    const embers = [];
    for (let i = 0; i < count; i++) {
      embers.push({
        x: Math.random() * LOGICAL_WIDTH,
        y: Math.random() * LOGICAL_HEIGHT,
        r: 0.8 + Math.random() * 1.9,
        vx: -8 + Math.random() * 16,
        vy: -12 - Math.random() * 18,
        alpha: 0.15 + Math.random() * 0.45,
        hue: Math.random() > 0.25 ? 36 : 196,
      });
    }
    return embers;
  }

  spawnParticles(x, y, options = {}) {
    const {
      count = 14,
      color = '#fbbf24',
      speedMin = 40,
      speedMax = 180,
      sizeMin = 2,
      sizeMax = 5,
      life = 0.7,
      gravity = 160,
      shape = 'circle',
      angleCenter = 0,
      angleSpread = Math.PI * 2,
    } = options;

    for (let i = 0; i < count; i++) {
      const a = angleCenter + (Math.random() - 0.5) * angleSpread;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        life,
        maxLife: life,
        color,
        gravity,
        shape,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
      });
    }
  }

  updateEffects(dt, windForce = 0) {
    this.time += dt;

    for (const e of this.ambientEmbers) {
      e.x += (e.vx + windForce * 0.25) * dt;
      e.y += e.vy * dt;
      if (e.y < -10) {
        e.y = LOGICAL_HEIGHT + 10;
        e.x = Math.random() * LOGICAL_WIDTH;
      }
      if (e.x < -15) e.x = LOGICAL_WIDTH + 15;
      if (e.x > LOGICAL_WIDTH + 15) e.x = -15;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }
  }

  render(scene) {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.save();
    this.#drawBackdrop(ctx);

    if (scene) {
      this.#drawPlatforms(ctx, scene.platforms || []);
      if (scene.wind) {
        scene.wind.drawBackground?.(ctx, this.time);
        this.#drawWindShadows(ctx, scene.wind, scene.reflectors || [], scene.obstacles || []);
      }

      for (const obs of scene.obstacles || []) {
        obs.draw?.(ctx, this.time);
      }
      for (const src of scene.sources || []) {
        src.drawSource?.(ctx, this.time);
      }
      for (const seg of scene.beamSegments || []) {
        this.#drawBeamSegment(ctx, seg);
      }
      for (const rec of scene.receivers || []) {
        rec.draw?.(ctx, this.time);
      }
      for (const ref of scene.reflectors || []) {
        ref.draw?.(ctx, this.time);
      }
      for (const tok of scene.tokens || []) {
        tok.draw?.(ctx, this.time);
      }
      if (scene.wind) scene.wind.drawForeground?.(ctx, this.time);
      if (scene.tutorialHint && scene.showTutorial) {
        this.#drawTutorialOverlay(ctx, scene.tutorialHint);
      }
    }

    this.#drawParticles(ctx);
    ctx.restore();
  }

  #drawBackdrop(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, '#07090f');
    grad.addColorStop(0.55, '#0d111a');
    grad.addColorStop(1, '#150d0c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle magma horizon glow at bottom chasm
    const chasmGlow = ctx.createRadialGradient(600, 740, 40, 600, 700, 560);
    chasmGlow.addColorStop(0, 'rgba(234, 88, 12, 0.22)');
    chasmGlow.addColorStop(0.6, 'rgba(180, 83, 9, 0.08)');
    chasmGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = chasmGlow;
    ctx.fillRect(0, 380, LOGICAL_WIDTH, 320);

    // Distant volcanic glass cliff silhouettes
    ctx.fillStyle = 'rgba(18, 23, 36, 0.65)';
    ctx.beginPath();
    ctx.moveTo(0, LOGICAL_HEIGHT);
    ctx.lineTo(0, 520);
    ctx.lineTo(140, 440);
    ctx.lineTo(290, 505);
    ctx.lineTo(470, 420);
    ctx.lineTo(660, 495);
    ctx.lineTo(840, 410);
    ctx.lineTo(1040, 475);
    ctx.lineTo(LOGICAL_WIDTH, 430);
    ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Precision optical grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 60; x < LOGICAL_WIDTH; x += 60) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, LOGICAL_HEIGHT);
    }
    for (let y = 60; y < LOGICAL_HEIGHT; y += 60) {
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_WIDTH, y);
    }
    ctx.stroke();

    // Ambient embers
    for (const e of this.ambientEmbers) {
      ctx.fillStyle = `hsla(${e.hue}, 92%, 65%, ${e.alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  #drawWindShadows(ctx, wind, reflectors, obstacles) {
    if (!wind.enabled || wind.phase === 'calm') return;
    const dir = wind.currentDirection || 1;
    const shadowLen = 190;
    const alpha = wind.phase === 'gust' ? 0.09 : 0.045;

    ctx.save();
    for (const ref of reflectors) {
      if (ref.kind !== 'guard') continue;
      const b = ref.getWindShieldBounds();
      const xStart = dir > 0 ? b.x : b.x - shadowLen;
      const g = ctx.createLinearGradient(
        dir > 0 ? b.x : b.x,
        0,
        dir > 0 ? b.x + shadowLen : b.x - shadowLen,
        0
      );
      g.addColorStop(0, `rgba(56, 189, 248, ${alpha})`);
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(xStart, b.minY, shadowLen, b.maxY - b.minY);
    }

    for (const obs of obstacles) {
      if (obs.shattered || obs.h > 140) continue;
      const xEdge = dir > 0 ? obs.x + obs.w : obs.x;
      const xStart = dir > 0 ? xEdge : xEdge - shadowLen;
      const g = ctx.createLinearGradient(
        xEdge,
        0,
        dir > 0 ? xEdge + shadowLen : xEdge - shadowLen,
        0
      );
      g.addColorStop(0, `rgba(56, 189, 248, ${alpha * 0.75})`);
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(xStart, obs.y, shadowLen, obs.h);
    }
    ctx.restore();
  }

  #drawPlatforms(ctx, platforms) {
    for (const plat of platforms) {
      const { x, y, w, h, label } = plat;
      const pGrad = ctx.createLinearGradient(x, y, x, y + h);
      pGrad.addColorStop(0, '#1e2636');
      pGrad.addColorStop(0.25, '#131824');
      pGrad.addColorStop(1, '#090c14');

      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 6);
      ctx.fill();

      // Vitric top edge highlight
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 1);
      ctx.lineTo(x + w - 4, y + 1);
      ctx.stroke();

      // Obsidian facet border
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

      if (label) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
        ctx.font = '600 10px Inter, system-ui, sans-serif';
        ctx.fillText(label, x + 8, y + h - 6);
      }
    }
  }

  #drawBeamSegment(ctx, seg) {
    const { x1, y1, x2, y2, intensity = 1 } = seg;
    const pulse = 0.88 + 0.12 * Math.sin(this.time * 7);

    // Outer amber aura
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.22 * intensity * pulse})`;
    ctx.lineWidth = 14 * intensity;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Mid golden beam
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.65 * intensity})`;
    ctx.lineWidth = 5.5 * intensity;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Hot white-gold core
    ctx.strokeStyle = `rgba(254, 243, 199, ${0.95 * intensity})`;
    ctx.lineWidth = 2 * intensity;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Animated light motes along beam
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len > 24) {
      const step = 48;
      const offset = (this.time * 130) % step;
      ctx.fillStyle = `rgba(255, 251, 235, ${0.85 * intensity})`;
      for (let d = offset; d < len; d += step) {
        const px = x1 + (dx / len) * d;
        const py = y1 + (dy / len) * d;
        ctx.beginPath();
        ctx.arc(px, py, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  #drawTutorialOverlay(ctx, hint) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 23, 0.85)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.48)';
    ctx.lineWidth = 1.5;
    const boxW = Math.min(540, hint.width || 460);
    const boxH = 54;
    const bx = (hint.x ?? 600) - boxW / 2;
    const by = hint.y ?? 595;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint.text, bx + boxW / 2, by + boxH / 2);
    ctx.restore();
  }

  #drawParticles(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'shard') {
        ctx.beginPath();
        ctx.moveTo(-p.size, -p.size * 0.5);
        ctx.lineTo(p.size, -p.size * 0.2);
        ctx.lineTo(0, p.size);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
