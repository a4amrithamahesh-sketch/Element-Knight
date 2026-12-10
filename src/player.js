import { ARENA_BOUNDS, clamp, normalize } from './gameState.js';

export function resolveCircleRectCollision(entity, rect) {
  const closestX = clamp(entity.x, rect.x, rect.x + rect.w);
  const closestY = clamp(entity.y, rect.y, rect.y + rect.h);
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= entity.radius * entity.radius) return false;

  const dist = Math.sqrt(distSq);
  if (dist > 1e-5) {
    const overlap = entity.radius - dist;
    entity.x += (dx / dist) * overlap;
    entity.y += (dy / dist) * overlap;
  } else {
    // Center is inside rect: push out along shortest axis
    const leftPen = entity.x - rect.x;
    const rightPen = rect.x + rect.w - entity.x;
    const topPen = entity.y - rect.y;
    const bottomPen = rect.y + rect.h - entity.y;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
    if (minPen === leftPen) entity.x = rect.x - entity.radius;
    else if (minPen === rightPen) entity.x = rect.x + rect.w + entity.radius;
    else if (minPen === topPen) entity.y = rect.y - entity.radius;
    else entity.y = rect.y + rect.h + entity.radius;
  }
  return true;
}

export class Player {
  constructor(spawn = { x: 600, y: 350 }) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 18;
    this.speed = 275;
    this.maxHp = 100;
    this.hp = 100;
    this.activeWeapon = 'fire';
    this.facingX = 1;
    this.facingY = 0;

    this.attackCooldown = 0;
    this.attackAnimTimer = 0;

    this.dashSpeed = 680;
    this.dashDuration = 0.18;
    this.dashCooldownMax = 1.05;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashDirX = 1;
    this.dashDirY = 0;

    this.invulnTimer = 0;
  }

  selectWeapon(weaponId) {
    if (!['fire', 'water', 'earth', 'lightning'].includes(weaponId)) return false;
    if (this.activeWeapon === weaponId) return false;
    this.activeWeapon = weaponId;
    return true;
  }

  aimToward(targetX, targetY) {
    const dir = normalize(targetX - this.x, targetY - this.y);
    if (dir.x !== 0 || dir.y !== 0) {
      this.facingX = dir.x;
      this.facingY = dir.y;
    }
  }

  dash(moveX, moveY) {
    if (this.dashCooldown > 0 || this.dashTimer > 0) return false;
    const dir = moveX !== 0 || moveY !== 0
      ? normalize(moveX, moveY)
      : { x: this.facingX, y: this.facingY };
    this.dashDirX = dir.x;
    this.dashDirY = dir.y;
    this.dashTimer = this.dashDuration;
    this.dashCooldown = this.dashCooldownMax;
    this.invulnTimer = Math.max(this.invulnTimer, this.dashDuration + 0.04);
    return true;
  }

  getDashReadyRatio() {
    if (this.dashCooldown <= 0) return 1;
    return clamp(1 - this.dashCooldown / this.dashCooldownMax, 0, 1);
  }

  takeDamage(amount) {
    if (this.invulnTimer > 0 || this.hp <= 0) return 0;
    const dealt = Math.max(1, Math.round(amount));
    this.hp = Math.max(0, this.hp - dealt);
    this.invulnTimer = 0.65;
    return dealt;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  update(dt, move = { x: 0, y: 0 }, obstacles = [], onIce = false) {
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (this.attackAnimTimer > 0) this.attackAnimTimer = Math.max(0, this.attackAnimTimer - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = this.dashDirX * this.dashSpeed;
      this.vy = this.dashDirY * this.dashSpeed;
    } else {
      const targetVx = move.x * this.speed;
      const targetVy = move.y * this.speed;
      if (move.x !== 0 || move.y !== 0) {
        const dir = normalize(move.x, move.y);
        this.facingX = dir.x;
        this.facingY = dir.y;
      }

      if (onIce) {
        // Low-traction ice glide physics
        const accel = Math.min(1, dt * 4.2);
        this.vx += (targetVx - this.vx) * accel;
        this.vy += (targetVy - this.vy) * accel;
      } else {
        this.vx = targetVx;
        this.vy = targetVy;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Arena wall clamping
    this.x = clamp(this.x, ARENA_BOUNDS.left + this.radius, ARENA_BOUNDS.right - this.radius);
    this.y = clamp(this.y, ARENA_BOUNDS.top + this.radius, ARENA_BOUNDS.bottom - this.radius);

    // Obstacle collision resolution
    for (const obs of obstacles) {
      resolveCircleRectCollision(this, obs);
    }
  }
}
