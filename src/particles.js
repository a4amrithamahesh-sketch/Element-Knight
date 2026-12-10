import { ELEMENT_COLORS } from './weapons.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  clear() {
    this.particles = [];
  }

  emitBurst(x, y, elementOrColor, count = 14, speed = 150) {
    const color = ELEMENT_COLORS[elementOrColor] || elementOrColor || '#f8fafc';
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.7) * speed;
      const maxLife = 0.25 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        size: 2.5 + Math.random() * 3.5,
        color,
        life: maxLife,
        maxLife,
      });
    }
  }

  emitWeaponSwitch(x, y, weaponId) {
    this.emitBurst(x, y, weaponId, 12, 110);
  }

  emitDash(x, y, weaponId) {
    this.emitBurst(x, y, weaponId, 10, 95);
  }

  emitDeath(x, y, element) {
    this.emitBurst(x, y, element, 26, 210);
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vy *= Math.pow(0.08, dt);
    }
  }
}
