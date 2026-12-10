import { ARENA_BOUNDS, distance, normalize } from './gameState.js';
import { getWeapon, calculateElementalDamage } from './weapons.js';

function angleDiff(a, b) {
  let diff = a - b;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff);
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export class CombatSystem {
  constructor() {
    this.slashes = [];
    this.floatingTexts = [];
  }

  clear() {
    this.slashes = [];
    this.floatingTexts = [];
  }

  spawnFloatingText(x, y, text, color = '#f8fafc', bold = false) {
    const jitterX = (Math.random() - 0.5) * 24;
    const jitterY = (Math.random() - 0.5) * 10;
    this.floatingTexts.push({
      x: x + jitterX,
      y: y + jitterY,
      text,
      color,
      bold,
      life: 0.75,
      maxLife: 0.75,
    });
  }

  performPlayerAttack(player, levelManager, engine) {
    if (!player || player.attackCooldown > 0) return false;
    const weapon = getWeapon(player.activeWeapon);

    player.attackCooldown = weapon.cooldown;
    player.attackAnimTimer = 0.18;

    const aimAngle = Math.atan2(player.facingY, player.facingX);
    this.slashes.push({
      x: player.x,
      y: player.y,
      angle: aimAngle,
      range: weapon.range,
      arc: weapon.arc,
      shape: weapon.shape,
      color: weapon.color,
      duration: 0.18,
      timer: 0.18,
    });

    engine?.audio?.playSwing?.(weapon.id);

    const enemies = levelManager?.currentState?.enemies || [];
    let hitAny = false;

    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      const dist = distance(player.x, player.y, enemy.x, enemy.y);
      if (dist > weapon.range + enemy.radius) continue;

      if (weapon.shape !== 'slam') {
        const angleToEnemy = Math.atan2(enemy.y - player.y, enemy.x - player.x);
        if (dist > player.radius + enemy.radius && angleDiff(angleToEnemy, aimAngle) > weapon.arc / 2) {
          continue;
        }
      }

      const { damage, effectiveness } = calculateElementalDamage(weapon.id, enemy);
      enemy.hp = Math.max(0, enemy.hp - damage);
      enemy.hitFlashTimer = 0.12;
      hitAny = true;

      const push = normalize(enemy.x - player.x, enemy.y - player.y);
      const kbScale = enemy.isBoss ? 0.35 : 1.0;
      enemy.knockbackX += push.x * weapon.knockback * kbScale;
      enemy.knockbackY += push.y * weapon.knockback * kbScale;

      if (effectiveness === 'super') {
        this.spawnFloatingText(enemy.x, enemy.y - enemy.radius - 10, `SUPER! -${damage}`, '#fde047', true);
        engine?.particles?.emitBurst?.(enemy.x, enemy.y, weapon.id, 16, 175);
        engine?.audio?.playHit?.('super');
        engine?.addShake?.(5);
      } else if (effectiveness === 'resisted') {
        this.spawnFloatingText(enemy.x, enemy.y - enemy.radius - 10, `RESIST -${damage}`, '#94a3b8', false);
        engine?.particles?.emitBurst?.(enemy.x, enemy.y, '#94a3b8', 6, 90);
        engine?.audio?.playHit?.('resisted');
      } else {
        this.spawnFloatingText(enemy.x, enemy.y - enemy.radius - 10, `-${damage}`, '#f8fafc', false);
        engine?.particles?.emitBurst?.(enemy.x, enemy.y, weapon.id, 9, 120);
        engine?.audio?.playHit?.('normal');
      }

      if (enemy.hp <= 0) {
        engine.score += enemy.scoreValue || 100;
        engine.kills += 1;
        engine?.particles?.emitDeath?.(enemy.x, enemy.y, enemy.element);
        engine?.audio?.playEnemyDeath?.(enemy.isBoss);
        engine?.addShake?.(enemy.isBoss ? 14 : 6);
      }
    }

    return hitAny;
  }

  update(dt, player, levelManager, engine) {
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].timer -= dt;
      if (this.slashes[i].timer <= 0) this.slashes.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.life -= dt;
      t.y -= 34 * dt;
      if (t.life <= 0) this.floatingTexts.splice(i, 1);
    }

    const levelState = levelManager?.currentState;
    if (!levelState || !player) return;
    const { projectiles, obstacles } = levelState;

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (
        p.life <= 0 ||
        p.x < ARENA_BOUNDS.left ||
        p.x > ARENA_BOUNDS.right ||
        p.y < ARENA_BOUNDS.top ||
        p.y > ARENA_BOUNDS.bottom ||
        obstacles.some((obs) => pointInRect(p.x, p.y, obs))
      ) {
        projectiles.splice(i, 1);
        continue;
      }

      if (distance(p.x, p.y, player.x, player.y) < p.radius + player.radius) {
        const dealt = player.takeDamage(p.damage);
        if (dealt > 0) {
          engine?.audio?.playPlayerHit?.();
          engine?.addShake?.(6);
          this.spawnFloatingText(player.x, player.y - 24, `-${dealt}`, '#ef4444', true);
          engine?.particles?.emitBurst?.(player.x, player.y, p.element, 10, 130);
        }
        projectiles.splice(i, 1);
      }
    }
  }
}
