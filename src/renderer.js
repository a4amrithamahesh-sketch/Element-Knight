import { STAGE_WIDTH, STAGE_HEIGHT, ARENA_BOUNDS } from './gameState.js';
import { WEAPONS, ELEMENT_COLORS } from './weapons.js';

const THEME_PALETTES = {
  courtyard: { floorA: '#1d1c2b', floorB: '#232134', border: '#57534e', rune: '#a855f7', torch: '#f59e0b' },
  forest: { floorA: '#1c1514', floorB: '#251a17', border: '#5c2b1e', rune: '#fb923c', torch: '#ff6b35' },
  frozen: { floorA: '#0f1c2e', floorB: '#162840', border: '#38bdf8', rune: '#7dd3fc', torch: '#38bdf8' },
  storm: { floorA: '#161b26', floorB: '#1d2534', border: '#64748b', rune: '#38bdf8', torch: '#a3e635' },
  earth: { floorA: '#1c1914', floorB: '#262119', border: '#78716c', rune: '#a3e635', torch: '#eab308' },
  dungeon: { floorA: '#13111c', floorB: '#1a1726', border: '#475569', rune: '#c084fc', torch: '#f97316' },
  thunder: { floorA: '#141326', floorB: '#1c1b36', border: '#4f46e5', rune: '#facc15', torch: '#facc15' },
  chaos: { floorA: '#1b101e', floorB: '#26152a', border: '#be185d', rune: '#f43f5e', torch: '#ec4899' },
  dragon: { floorA: '#1d0f13', floorB: '#291318', border: '#991b1b', rune: '#fb7185', torch: '#ef4444' },
  sovereign: { floorA: '#11101d', floorB: '#19162b', border: '#eab308', rune: '#facc15', torch: '#38bdf8' },
};

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
  }

  render(snapshot) {
    const { ctx } = this;
    this.time += 1 / 60;

    ctx.save();
    ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    const shake = snapshot.screenShake || 0;
    if (shake > 0.1) {
      const ox = (Math.random() - 0.5) * shake;
      const oy = (Math.random() - 0.5) * shake;
      ctx.translate(ox, oy);
    }

    const themeKey = snapshot.level?.theme || 'courtyard';
    const palette = THEME_PALETTES[themeKey] || THEME_PALETTES.courtyard;

    this.drawArenaFloor(palette);
    this.drawAmbientMotes(palette);

    const levelState = snapshot.levelState;
    if (levelState) {
      this.drawZones(levelState.zones || []);
      this.drawHazards(levelState.hazards || []);
      this.drawObstacles(levelState.obstacles || [], palette);
      this.drawProjectiles(levelState.projectiles || []);
      this.drawEnemies(levelState.enemies || []);
    }

    if (snapshot.player) {
      this.drawPlayer(snapshot.player);
    }

    if (snapshot.combat) {
      this.drawSlashEffects(snapshot.combat.slashes || []);
      this.drawFloatingTexts(snapshot.combat.floatingTexts || []);
    }

    if (snapshot.particles) {
      this.drawParticles(snapshot.particles.particles || []);
    }

    if (snapshot.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(8, 7, 15, ${snapshot.transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    }

    ctx.restore();
  }

  drawArenaFloor(palette) {
    const { ctx } = this;
    ctx.fillStyle = '#090810';
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    // Stone floor tiles inside arena bounds
    const tile = 48;
    const { left, top, right, bottom } = ARENA_BOUNDS;
    for (let y = top; y < bottom; y += tile) {
      for (let x = left; x < right; x += tile) {
        const checker = ((Math.floor(x / tile) + Math.floor(y / tile)) & 1) === 0;
        ctx.fillStyle = checker ? palette.floorA : palette.floorB;
        const w = Math.min(tile, right - x);
        const h = Math.min(tile, bottom - y);
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.strokeRect(x, y, w, h);
      }
    }

    // Center arcane circle
    ctx.save();
    ctx.translate(STAGE_WIDTH / 2, (top + bottom) / 2);
    ctx.strokeStyle = palette.rune;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Medieval stone parapet border
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 10;
    ctx.strokeRect(left - 5, top - 5, right - left + 10, bottom - top + 10);

    // Corner braziers
    const corners = [
      [left + 12, top + 12],
      [right - 12, top + 12],
      [left + 12, bottom - 12],
      [right - 12, bottom - 12],
    ];
    for (const [cx, cy] of corners) {
      const flicker = 26 + Math.sin(this.time * 8 + cx) * 4;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, flicker);
      grad.addColorStop(0, palette.torch);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, flicker, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawAmbientMotes(palette) {
    const { ctx } = this;
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const x = ((i * 197 + this.time * (14 + (i % 4) * 6)) % (STAGE_WIDTH - 120)) + 60;
      const y = ((i * 113 + Math.sin(this.time + i) * 35) % (STAGE_HEIGHT - 160)) + 70;
      ctx.globalAlpha = 0.16 + 0.12 * Math.sin(this.time * 2 + i);
      ctx.fillStyle = i % 2 === 0 ? palette.rune : palette.torch;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawZones(zones) {
    const { ctx } = this;
    for (const z of zones) {
      ctx.save();
      if (z.type === 'ice') {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      } else if (z.type === 'safe') {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.45)';
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.15)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      }
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(z.x, z.y, z.w, z.h, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(z.label || (z.type === 'ice' ? 'ICE FLOOR' : 'SAFE ZONE'), z.x + z.w / 2, z.y + 18);
      ctx.restore();
    }
  }

  drawHazards(hazards) {
    const { ctx } = this;
    for (const h of hazards) {
      ctx.save();
      if (h.type === 'fire_pool') {
        const pulse = 0.7 + Math.sin(this.time * 6 + h.x) * 0.2;
        const grad = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.radius);
        grad.addColorStop(0, `rgba(254, 215, 170, ${pulse})`);
        grad.addColorStop(0.5, 'rgba(255, 107, 53, 0.75)');
        grad.addColorStop(1, 'rgba(154, 52, 18, 0.15)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'cyclone') {
        ctx.translate(h.x, h.y);
        ctx.rotate(this.time * 4);
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.7)';
        ctx.lineWidth = 3;
        for (let r = 12; r <= h.radius; r += 12) {
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 1.4);
          ctx.stroke();
        }
      } else if (h.type === 'spike_trap') {
        const active = h.active;
        ctx.fillStyle = active ? 'rgba(239, 68, 68, 0.35)' : 'rgba(100, 116, 139, 0.25)';
        ctx.strokeStyle = active ? '#ef4444' : '#64748b';
        ctx.lineWidth = 2;
        ctx.fillRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h);
        ctx.strokeRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h);
        if (active) {
          ctx.fillStyle = '#fca5a5';
          for (let sx = -h.w / 2 + 10; sx < h.w / 2; sx += 18) {
            ctx.beginPath();
            ctx.moveTo(h.x + sx, h.y - 8);
            ctx.lineTo(h.x + sx - 5, h.y + 8);
            ctx.lineTo(h.x + sx + 5, h.y + 8);
            ctx.closePath();
            ctx.fill();
          }
        }
      } else if (h.type === 'lightning_zone') {
        const warn = h.phase === 'warning';
        ctx.fillStyle = warn ? 'rgba(250, 204, 21, 0.14)' : 'rgba(250, 204, 21, 0.55)';
        ctx.strokeStyle = warn ? '#facc15' : '#fef9c3';
        ctx.lineWidth = warn ? 2 : 4;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (h.type === 'chaos_rift') {
        ctx.fillStyle = 'rgba(236, 72, 153, 0.28)';
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawObstacles(obstacles, palette) {
    const { ctx } = this;
    for (const obs of obstacles) {
      ctx.save();
      ctx.fillStyle = '#29253a';
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 8);
      ctx.fill();
      ctx.stroke();

      // Inner bevel highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(obs.x + 5, obs.y + 5, obs.w - 10, obs.h - 10);
      ctx.restore();
    }
  }

  drawPlayer(player) {
    const { ctx } = this;
    if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 18) % 2 === 0) {
      // Flicker during i-frames
      ctx.save();
      ctx.globalAlpha = 0.45;
      this._renderKnightBody(player);
      ctx.restore();
      return;
    }
    this._renderKnightBody(player);
  }

  _renderKnightBody(player) {
    const { ctx } = this;
    const weapon = WEAPONS[player.activeWeapon] || WEAPONS.fire;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Elemental aura
    ctx.strokeStyle = weapon.color;
    ctx.lineWidth = player.dashTimer > 0 ? 4 : 2;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(0, 0, player.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Knight Cape
    const capeAngle = Math.atan2(player.facingY, player.facingX) + Math.PI;
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(Math.cos(capeAngle) * 6, Math.sin(capeAngle) * 6, 15, capeAngle - 0.8, capeAngle + 0.8);
    ctx.fill();

    // Armor Torso & Helmet
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Helmet visor pointing toward facing direction
    const angle = Math.atan2(player.facingY, player.facingX);
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4, -7, 10, 14);
    ctx.fillStyle = weapon.color;
    ctx.fillRect(8, -5, 4, 10);

    // Held Elemental Weapon
    ctx.translate(player.radius - 2, 11);
    if (player.attackAnimTimer > 0) {
      ctx.rotate(-0.6 + (1 - player.attackAnimTimer / 0.18) * 1.4);
    }
    ctx.fillStyle = weapon.color;
    if (weapon.id === 'earth') {
      ctx.fillRect(0, -2, 18, 4);
      ctx.fillRect(15, -9, 10, 18);
    } else if (weapon.id === 'lightning') {
      ctx.fillRect(0, -1.5, 28, 3);
      ctx.beginPath();
      ctx.moveTo(28, -5);
      ctx.lineTo(36, 0);
      ctx.lineTo(28, 5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(0, -2.5, 24, 5);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-3, -6, 4, 12);
    }
    ctx.restore();

    ctx.restore();
  }

  drawEnemies(enemies) {
    const { ctx } = this;
    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      const color = ELEMENT_COLORS[enemy.element] || '#e2e8f0';

      ctx.save();
      ctx.translate(enemy.x, enemy.y);

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(0, enemy.radius + 2, enemy.radius * 0.9, enemy.radius * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Elemental aura ring
      ctx.strokeStyle = color;
      ctx.lineWidth = enemy.isBoss ? 3.5 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + 4, 0, Math.PI * 2);
      ctx.stroke();

      // Boss telegraph warning halo
      if (enemy.telegraphTimer > 0) {
        ctx.strokeStyle = enemy.telegraphKind === 'nova' ? '#f43f5e' : '#facc15';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius + 16 + Math.sin(this.time * 24) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Body shape per archetype
      ctx.fillStyle = enemy.hitFlashTimer > 0 ? '#ffffff' : enemy.bodyColor || color;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;

      if (enemy.isBoss) {
        // Crowned multi-point boss silhouette
        ctx.beginPath();
        const spikes = 8;
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? enemy.radius : enemy.radius * 0.78;
          const a = (i * Math.PI) / spikes + this.time * 0.5;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (enemy.element === 'air') {
        // Diamond wisp
        ctx.beginPath();
        ctx.moveTo(0, -enemy.radius);
        ctx.lineTo(enemy.radius, 0);
        ctx.lineTo(0, enemy.radius);
        ctx.lineTo(-enemy.radius, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (enemy.element === 'earth') {
        // Heavy octagon golem
        ctx.beginPath();
        ctx.roundRect(-enemy.radius, -enemy.radius, enemy.radius * 2, enemy.radius * 2, 7);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Glowing eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-enemy.radius * 0.3, -3, 3.2, 0, Math.PI * 2);
      ctx.arc(enemy.radius * 0.3, -3, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Health bar + Weakness tag
      const barW = enemy.isBoss ? 86 : 44;
      const barY = -enemy.radius - 16;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(-barW / 2, barY, barW, 6);
      ctx.fillStyle = color;
      ctx.fillRect(-barW / 2, barY, barW * Math.max(0, enemy.hp / enemy.maxHp), 6);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      const weakLabel = enemy.weakness ? `Weak:${enemy.weakness.toUpperCase()}` : '';
      ctx.fillText(`${enemy.element.toUpperCase()} ${weakLabel}`, 0, barY - 4);

      ctx.restore();
    }
  }

  drawProjectiles(projectiles) {
    const { ctx } = this;
    for (const p of projectiles) {
      ctx.save();
      const color = ELEMENT_COLORS[p.element] || '#f43f5e';
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawSlashEffects(slashes) {
    const { ctx } = this;
    for (const s of slashes) {
      const alpha = Math.max(0, s.timer / s.duration);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color;

      if (s.shape === 'slam') {
        ctx.lineWidth = 6 * alpha + 2;
        ctx.beginPath();
        ctx.arc(0, 0, s.range * (1 - alpha * 0.35), 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.shape === 'thrust') {
        ctx.rotate(s.angle);
        ctx.lineWidth = 8 * alpha;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(s.range, 0);
        ctx.stroke();
      } else {
        ctx.rotate(s.angle);
        ctx.lineWidth = 10 * alpha;
        ctx.beginPath();
        ctx.arc(0, 0, s.range * 0.85, -s.arc / 2, s.arc / 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawParticles(particles) {
    const { ctx } = this;
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawFloatingTexts(texts) {
    const { ctx } = this;
    for (const t of texts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.font = t.bold ? 'bold 16px sans-serif' : 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090810';
      ctx.lineWidth = 3;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }
}
