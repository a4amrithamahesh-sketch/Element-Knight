import { ARENA_BOUNDS, distance, normalize } from '../gameState.js';
import { createEnemy, updateEnemies } from '../enemies.js';
import { getLevelById } from './levelRegistry.js';

export class LevelManager {
  constructor() {
    this.currentLevel = null;
    this.currentState = null;
  }

  loadLevel(levelId) {
    const def = getLevelById(levelId);
    this.currentLevel = def;

    const enemies = (def.enemies || []).map((e) => createEnemy(e.type, e.x, e.y, e));
    const hazards = (def.hazards || []).map((h) => ({
      ...h,
      damageCooldown: 0,
      cycleTimer: h.offset || 0,
      active: h.active ?? false,
      phase: h.phase || 'warning',
    }));

    this.currentState = {
      obstacles: (def.obstacles || []).map((o) => ({ ...o })),
      zones: (def.zones || []).map((z) => ({ ...z })),
      hazards,
      enemies,
      projectiles: [],
      pendingWaves: (def.waves || []).map((w) => ({
        banner: w.banner,
        enemies: w.enemies.map((e) => ({ ...e })),
      })),
      waveIndex: 1,
      totalWaves: 1 + (def.waves?.length || 0),
      lightningSpawnTimer: def.lightningInterval || 0,
      hazardDamageTimer: 0,
    };

    return def;
  }

  isPointOnIce(x, y) {
    if (!this.currentState) return false;
    return this.currentState.zones.some(
      (z) => z.type === 'ice' && x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h
    );
  }

  getRemainingWaveEnemyCount() {
    if (!this.currentState) return 0;
    return this.currentState.pendingWaves.reduce((sum, w) => sum + w.enemies.length, 0);
  }

  isLevelCleared() {
    if (!this.currentState) return false;
    const alive = this.currentState.enemies.some((e) => e.hp > 0);
    return !alive && this.currentState.pendingWaves.length === 0;
  }

  update(dt, player, engine) {
    if (!this.currentState) return;
    const state = this.currentState;

    // Periodic arena lightning strikes (e.g., Level 7 Thunder Fortress)
    if (this.currentLevel?.lightningInterval > 0 && player) {
      state.lightningSpawnTimer -= dt;
      if (state.lightningSpawnTimer <= 0) {
        state.lightningSpawnTimer = this.currentLevel.lightningInterval;
        const tx = Math.min(ARENA_BOUNDS.right - 70, Math.max(ARENA_BOUNDS.left + 70, player.x + (Math.random() - 0.5) * 140));
        const ty = Math.min(ARENA_BOUNDS.bottom - 70, Math.max(ARENA_BOUNDS.top + 70, player.y + (Math.random() - 0.5) * 140));
        state.hazards.push({
          type: 'lightning_zone',
          x: tx,
          y: ty,
          radius: 58,
          phase: 'warning',
          timer: 1.05,
          damage: 16,
          once: true,
        });
      }
    }

    this.updateHazards(dt, player, engine);
    updateEnemies(dt, state, player, engine);

    // Check if current wave is cleared and spawn next wave
    const aliveCount = state.enemies.filter((e) => e.hp > 0).length;
    if (aliveCount === 0 && state.pendingWaves.length > 0) {
      const nextWave = state.pendingWaves.shift();
      state.waveIndex += 1;
      for (const spec of nextWave.enemies) {
        state.enemies.push(createEnemy(spec.type, spec.x, spec.y, spec));
      }
      if (nextWave.banner) {
        engine?.showBanner?.(nextWave.banner, 4.5);
      } else {
        engine?.showBanner?.(`Wave ${state.waveIndex} / ${state.totalWaves}`, 3.0);
      }
      engine?.audio?.playWave?.();
    }
  }

  updateHazards(dt, player, engine) {
    const hazards = this.currentState.hazards;
    if (this.currentState.hazardDamageTimer > 0) {
      this.currentState.hazardDamageTimer = Math.max(0, this.currentState.hazardDamageTimer - dt);
    }

    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];

      if (h.type === 'cyclone') {
        h.x += (h.vx || 0) * dt;
        h.y += (h.vy || 0) * dt;
        if (h.x - h.radius < ARENA_BOUNDS.left || h.x + h.radius > ARENA_BOUNDS.right) h.vx *= -1;
        if (h.y - h.radius < ARENA_BOUNDS.top || h.y + h.radius > ARENA_BOUNDS.bottom) h.vy *= -1;

        if (player && distance(player.x, player.y, h.x, h.y) < h.radius + player.radius) {
          const push = normalize(player.x - h.x, player.y - h.y);
          player.x += push.x * 160 * dt;
          player.y += push.y * 160 * dt;
          this._damagePlayerFromHazard(player, h.damage || 10, engine, '#38bdf8');
        }
      } else if (h.type === 'fire_pool' || h.type === 'chaos_rift') {
        if (player && distance(player.x, player.y, h.x, h.y) < h.radius + player.radius * 0.6) {
          this._damagePlayerFromHazard(player, h.damage || 10, engine, '#fb923c');
        }
      } else if (h.type === 'spike_trap') {
        h.cycleTimer += dt;
        const period = h.cycle || 3.0;
        const activeWindow = h.activeDuration || 1.3;
        h.active = (h.cycleTimer % period) < activeWindow;
        if (
          h.active &&
          player &&
          Math.abs(player.x - h.x) < h.w / 2 + player.radius * 0.6 &&
          Math.abs(player.y - h.y) < h.h / 2 + player.radius * 0.6
        ) {
          this._damagePlayerFromHazard(player, h.damage || 12, engine, '#f87171');
        }
      } else if (h.type === 'lightning_zone') {
        h.timer -= dt;
        if (h.phase === 'warning' && h.timer <= 0) {
          h.phase = 'strike';
          h.timer = 0.25;
          engine?.audio?.playLightning?.();
          engine?.particles?.emitBurst?.(h.x, h.y, 'lightning', 14, 170);
          if (player && distance(player.x, player.y, h.x, h.y) < h.radius + player.radius * 0.7) {
            this._damagePlayerFromHazard(player, h.damage || 15, engine, '#facc15');
          }
        } else if (h.phase === 'strike' && h.timer <= 0 && h.once) {
          hazards.splice(i, 1);
        }
      }
    }
  }

  _damagePlayerFromHazard(player, damage, engine, color) {
    if (this.currentState.hazardDamageTimer > 0) return;
    const dealt = player.takeDamage(damage);
    if (dealt > 0) {
      this.currentState.hazardDamageTimer = 0.45;
      engine?.audio?.playPlayerHit?.();
      engine?.addShake?.(5);
      engine?.combat?.spawnFloatingText(player.x, player.y - 24, `-${dealt}`, color, true);
    }
  }
}
