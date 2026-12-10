import { ARENA_BOUNDS, clamp, distance, normalize } from './gameState.js';
import { resolveCircleRectCollision } from './player.js';

const ELEMENT_WEAKNESS_MAP = {
  ice: 'fire',
  fire: 'water',
  air: 'earth',
  water: 'lightning',
  earth: 'water',
};

const ARCHETYPES = {
  ice_sprite: {
    name: 'Ice Sprite',
    element: 'ice',
    maxHp: 60,
    speed: 96,
    radius: 17,
    damage: 10,
    scoreValue: 100,
    ai: 'chaser',
    bodyColor: '#38bdf8',
  },
  frost_golem: {
    name: 'Frost Golem',
    element: 'ice',
    maxHp: 115,
    speed: 78,
    radius: 22,
    damage: 15,
    scoreValue: 160,
    ai: 'shooter',
    attackCooldown: 2.3,
    projSpeed: 230,
    bodyColor: '#0284c7',
  },
  fire_imp: {
    name: 'Fire Imp',
    element: 'fire',
    maxHp: 75,
    speed: 122,
    radius: 17,
    damage: 12,
    scoreValue: 120,
    ai: 'shooter',
    attackCooldown: 2.0,
    projSpeed: 255,
    bodyColor: '#ea580c',
  },
  flame_knight: {
    name: 'Flame Knight',
    element: 'fire',
    maxHp: 125,
    speed: 108,
    radius: 21,
    damage: 16,
    scoreValue: 175,
    ai: 'charger',
    attackCooldown: 2.5,
    bodyColor: '#dc2626',
  },
  air_sylph: {
    name: 'Air Sylph',
    element: 'air',
    maxHp: 85,
    speed: 148,
    radius: 16,
    damage: 12,
    scoreValue: 140,
    ai: 'strafer',
    attackCooldown: 1.9,
    projSpeed: 270,
    bodyColor: '#a78bfa',
  },
  water_serpent: {
    name: 'Water Serpent',
    element: 'water',
    maxHp: 95,
    speed: 114,
    radius: 19,
    damage: 14,
    scoreValue: 150,
    ai: 'shooter',
    attackCooldown: 1.85,
    projSpeed: 265,
    bodyColor: '#0ea5e9',
  },
  earth_golem: {
    name: 'Earth Golem',
    element: 'earth',
    maxHp: 150,
    speed: 74,
    radius: 24,
    damage: 18,
    scoreValue: 200,
    ai: 'burst_shooter',
    attackCooldown: 2.4,
    projSpeed: 220,
    bodyColor: '#65a30d',
  },
  storm_assassin: {
    name: 'Storm Assassin',
    element: 'air',
    maxHp: 105,
    speed: 182,
    radius: 17,
    damage: 16,
    scoreValue: 210,
    ai: 'charger',
    attackCooldown: 1.6,
    bodyColor: '#8b5cf6',
  },
  volt_sentinel: {
    name: 'Volt Sentinel',
    element: 'water',
    maxHp: 130,
    speed: 128,
    radius: 20,
    damage: 17,
    scoreValue: 220,
    ai: 'burst_shooter',
    attackCooldown: 1.75,
    projSpeed: 295,
    bodyColor: '#0284c7',
  },
  earth_guardian: {
    name: 'Earth Guardian',
    element: 'earth',
    maxHp: 420,
    speed: 82,
    radius: 34,
    damage: 22,
    scoreValue: 650,
    isBoss: true,
    ai: 'boss_guardian',
    attackCooldown: 1.9,
    projSpeed: 245,
    bodyColor: '#4d7c0f',
  },
  chaos_warlord: {
    name: 'Chaos Warlord',
    element: 'fire',
    maxHp: 500,
    speed: 112,
    radius: 33,
    damage: 22,
    scoreValue: 800,
    isBoss: true,
    ai: 'boss_warlord',
    phases: ['fire', 'ice', 'air', 'water'],
    attackCooldown: 1.65,
    projSpeed: 275,
    bodyColor: '#be123c',
  },
  elemental_dragon: {
    name: 'Pyroclast Dragon',
    element: 'ice',
    maxHp: 720,
    speed: 118,
    radius: 40,
    damage: 25,
    scoreValue: 1200,
    isBoss: true,
    ai: 'boss_dragon',
    phases: ['ice', 'fire', 'air'],
    attackCooldown: 1.5,
    projSpeed: 290,
    bodyColor: '#9f1239',
  },
  elemental_sovereign: {
    name: 'Aetherion, Elemental Sovereign',
    element: 'ice',
    maxHp: 960,
    speed: 124,
    radius: 42,
    damage: 26,
    scoreValue: 2000,
    isBoss: true,
    ai: 'boss_sovereign',
    phases: ['ice', 'fire', 'air', 'water'],
    attackCooldown: 1.35,
    projSpeed: 305,
    bodyColor: '#4338ca',
  },
};

export function createEnemy(type, x, y, overrides = {}) {
  const base = ARCHETYPES[type] || ARCHETYPES.ice_sprite;
  const element = overrides.element || base.element;
  const maxHp = overrides.maxHp || base.maxHp;

  return {
    id: `${type}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    name: overrides.name || base.name,
    element,
    weakness: ELEMENT_WEAKNESS_MAP[element] || 'fire',
    x,
    y,
    vx: 0,
    vy: 0,
    radius: base.radius,
    maxHp,
    hp: maxHp,
    speed: overrides.speed || base.speed,
    damage: overrides.damage || base.damage,
    scoreValue: base.scoreValue,
    isBoss: Boolean(base.isBoss),
    ai: base.ai,
    phases: base.phases ? [...base.phases] : null,
    phaseIndex: 0,
    phaseTimer: 0,
    attackCooldownMax: overrides.attackCooldown || base.attackCooldown || 2.2,
    attackTimer: 0.7 + Math.random() * 0.8,
    projSpeed: base.projSpeed || 240,
    bodyColor: base.bodyColor,
    hitFlashTimer: 0,
    knockbackX: 0,
    knockbackY: 0,
    strafeSign: Math.random() < 0.5 ? 1 : -1,
    chargeTimer: 0,
    chargeDirX: 0,
    chargeDirY: 0,
    telegraphTimer: 0,
    telegraphKind: null,
  };
}

export function setEnemyElement(enemy, newElement) {
  enemy.element = newElement;
  enemy.weakness = ELEMENT_WEAKNESS_MAP[newElement] || 'fire';
}

export function updateEnemies(dt, levelState, player, engine) {
  if (!player) return;
  const { enemies, obstacles, projectiles } = levelState;

  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;

    if (enemy.hitFlashTimer > 0) enemy.hitFlashTimer = Math.max(0, enemy.hitFlashTimer - dt);
    enemy.attackTimer -= dt;

    // Decay knockback
    enemy.knockbackX *= Math.pow(0.02, dt);
    enemy.knockbackY *= Math.pow(0.02, dt);

    const toPlayer = normalize(player.x - enemy.x, player.y - enemy.y);
    const distToPlayer = distance(enemy.x, enemy.y, player.x, player.y);

    if (enemy.isBoss) {
      updateBossBehavior(dt, enemy, player, toPlayer, distToPlayer, levelState, engine);
    } else {
      updateStandardEnemyAI(dt, enemy, toPlayer, distToPlayer, projectiles);
    }

    enemy.x += (enemy.vx + enemy.knockbackX) * dt;
    enemy.y += (enemy.vy + enemy.knockbackY) * dt;

    enemy.x = clamp(enemy.x, ARENA_BOUNDS.left + enemy.radius, ARENA_BOUNDS.right - enemy.radius);
    enemy.y = clamp(enemy.y, ARENA_BOUNDS.top + enemy.radius, ARENA_BOUNDS.bottom - enemy.radius);

    for (const obs of obstacles) {
      resolveCircleRectCollision(enemy, obs);
    }

    // Contact melee damage check
    if (distToPlayer < enemy.radius + player.radius) {
      const dealt = player.takeDamage(enemy.damage);
      if (dealt > 0) {
        engine?.audio?.playPlayerHit?.();
        engine?.addShake?.(7);
        engine?.combat?.spawnFloatingText(player.x, player.y - 24, `-${dealt}`, '#ef4444', true);
      }
    }
  }
}

function updateStandardEnemyAI(dt, enemy, toPlayer, distToPlayer, projectiles) {
  if (enemy.ai === 'chaser') {
    enemy.vx = toPlayer.x * enemy.speed;
    enemy.vy = toPlayer.y * enemy.speed;
    return;
  }

  if (enemy.ai === 'charger') {
    if (enemy.chargeTimer > 0) {
      enemy.chargeTimer -= dt;
      enemy.vx = enemy.chargeDirX * enemy.speed * 2.15;
      enemy.vy = enemy.chargeDirY * enemy.speed * 2.15;
      return;
    }
    enemy.vx = toPlayer.x * enemy.speed * 0.85;
    enemy.vy = toPlayer.y * enemy.speed * 0.85;
    if (enemy.attackTimer <= 0 && distToPlayer < 330) {
      enemy.chargeTimer = 0.42;
      enemy.chargeDirX = toPlayer.x;
      enemy.chargeDirY = toPlayer.y;
      enemy.attackTimer = enemy.attackCooldownMax;
    }
    return;
  }

  if (enemy.ai === 'strafer') {
    const desiredDist = 210;
    const radialWeight = distToPlayer > desiredDist ? 0.6 : distToPlayer < 130 ? -0.6 : 0;
    const perpX = -toPlayer.y * enemy.strafeSign;
    const perpY = toPlayer.x * enemy.strafeSign;
    const move = normalize(toPlayer.x * radialWeight + perpX, toPlayer.y * radialWeight + perpY);
    enemy.vx = move.x * enemy.speed;
    enemy.vy = move.y * enemy.speed;
    if (enemy.attackTimer <= 0) {
      spawnProjectile(projectiles, enemy.x, enemy.y, toPlayer.x, toPlayer.y, enemy.projSpeed, enemy.damage - 2, enemy.element);
      enemy.attackTimer = enemy.attackCooldownMax;
      if (Math.random() < 0.35) enemy.strafeSign *= -1;
    }
    return;
  }

  if (enemy.ai === 'burst_shooter') {
    const moveScale = distToPlayer > 170 ? 1 : 0.25;
    enemy.vx = toPlayer.x * enemy.speed * moveScale;
    enemy.vy = toPlayer.y * enemy.speed * moveScale;
    if (enemy.attackTimer <= 0) {
      const baseAngle = Math.atan2(toPlayer.y, toPlayer.x);
      for (const offset of [-0.26, 0, 0.26]) {
        spawnProjectile(
          projectiles,
          enemy.x,
          enemy.y,
          Math.cos(baseAngle + offset),
          Math.sin(baseAngle + offset),
          enemy.projSpeed,
          enemy.damage - 3,
          enemy.element
        );
      }
      enemy.attackTimer = enemy.attackCooldownMax;
    }
    return;
  }

  // Default 'shooter'
  const moveScale = distToPlayer > 185 ? 1 : 0.2;
  enemy.vx = toPlayer.x * enemy.speed * moveScale;
  enemy.vy = toPlayer.y * enemy.speed * moveScale;
  if (enemy.attackTimer <= 0) {
    spawnProjectile(projectiles, enemy.x, enemy.y, toPlayer.x, toPlayer.y, enemy.projSpeed, enemy.damage - 2, enemy.element);
    enemy.attackTimer = enemy.attackCooldownMax;
  }
}

function updateBossBehavior(dt, boss, player, toPlayer, distToPlayer, levelState, engine) {
  const { projectiles, hazards, enemies } = levelState;
  const hpRatio = boss.hp / boss.maxHp;

  // Phase shifting for multi-element bosses
  if (boss.phases && boss.phases.length > 1) {
    let targetPhase = 0;
    if (boss.ai === 'boss_warlord') {
      boss.phaseTimer += dt;
      if (boss.phaseTimer >= 6.5) {
        boss.phaseTimer = 0;
        targetPhase = (boss.phaseIndex + 1) % boss.phases.length;
      } else {
        targetPhase = boss.phaseIndex;
      }
    } else {
      const step = 1 / boss.phases.length;
      targetPhase = Math.min(boss.phases.length - 1, Math.floor((1 - hpRatio) / step));
    }

    if (targetPhase !== boss.phaseIndex) {
      boss.phaseIndex = targetPhase;
      const nextElem = boss.phases[targetPhase];
      setEnemyElement(boss, nextElem);
      engine?.audio?.playBossPhase?.();
      engine?.addShake?.(9);
      engine?.showBanner?.(`${boss.name} shifts to ${nextElem.toUpperCase()}! Use ${boss.weakness.toUpperCase()} weapon!`, 3.5);
      engine?.particles?.emitBurst?.(boss.x, boss.y, nextElem, 22);
    }
  }

  // Movement: steady pursuit or telegraphed swoop charge
  if (boss.telegraphTimer > 0) {
    boss.telegraphTimer -= dt;
    boss.vx = 0;
    boss.vy = 0;
    if (boss.telegraphTimer <= 0) {
      if (boss.telegraphKind === 'charge') {
        boss.chargeTimer = 0.46;
        boss.chargeDirX = toPlayer.x;
        boss.chargeDirY = toPlayer.y;
      } else if (boss.telegraphKind === 'nova') {
        const ringCount = boss.ai === 'boss_sovereign' ? 12 : 10;
        for (let i = 0; i < ringCount; i++) {
          const a = (i * Math.PI * 2) / ringCount + boss.phaseIndex * 0.2;
          spawnProjectile(projectiles, boss.x, boss.y, Math.cos(a), Math.sin(a), boss.projSpeed, 16, boss.element);
        }
        engine?.addShake?.(7);
      }
      boss.telegraphKind = null;
    }
    return;
  }

  if (boss.chargeTimer > 0) {
    boss.chargeTimer -= dt;
    boss.vx = boss.chargeDirX * boss.speed * 2.2;
    boss.vy = boss.chargeDirY * boss.speed * 2.2;
  } else {
    const keepRange = distToPlayer > 140 ? 1 : 0.35;
    boss.vx = toPlayer.x * boss.speed * keepRange;
    boss.vy = toPlayer.y * boss.speed * keepRange;
  }

  if (boss.attackTimer > 0) return;

  const baseAngle = Math.atan2(toPlayer.y, toPlayer.x);
  const patternRoll = Math.floor(Math.random() * 3);

  if (boss.ai === 'boss_guardian') {
    if (patternRoll === 0) {
      // 8-way boulder shockwave
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        spawnProjectile(projectiles, boss.x, boss.y, Math.cos(a), Math.sin(a), boss.projSpeed, 14, 'earth');
      }
    } else if (patternRoll === 1) {
      // Aimed 3-boulder fan
      for (const off of [-0.25, 0, 0.25]) {
        spawnProjectile(projectiles, boss.x, boss.y, Math.cos(baseAngle + off), Math.sin(baseAngle + off), boss.projSpeed + 35, 16, 'earth');
      }
    } else {
      boss.telegraphTimer = 0.4;
      boss.telegraphKind = 'charge';
    }
    boss.attackTimer = boss.attackCooldownMax;
    return;
  }

  if (boss.ai === 'boss_warlord') {
    if (patternRoll === 0) {
      for (let i = 0; i < 6; i++) {
        const a = baseAngle + (i - 2.5) * 0.22;
        spawnProjectile(projectiles, boss.x, boss.y, Math.cos(a), Math.sin(a), boss.projSpeed, 15, boss.element);
      }
    } else {
      boss.telegraphTimer = 0.38;
      boss.telegraphKind = 'charge';
    }
    boss.attackTimer = boss.attackCooldownMax;
    return;
  }

  if (boss.ai === 'boss_dragon') {
    if (patternRoll === 0) {
      // Elemental breath fan
      for (let i = -2; i <= 2; i++) {
        const a = baseAngle + i * 0.18;
        spawnProjectile(projectiles, boss.x, boss.y, Math.cos(a), Math.sin(a), boss.projSpeed + 20, 16, boss.element);
      }
    } else if (patternRoll === 1) {
      boss.telegraphTimer = 0.45;
      boss.telegraphKind = 'nova';
    } else {
      // Swoop charge + telegraphed floor strike at player pos
      boss.telegraphTimer = 0.38;
      boss.telegraphKind = 'charge';
      hazards.push({
        type: 'lightning_zone',
        x: player.x,
        y: player.y,
        radius: 56,
        phase: 'warning',
        timer: 0.9,
        damage: 16,
        once: true,
      });
    }
    boss.attackTimer = boss.attackCooldownMax;
    return;
  }

  // boss_sovereign (Level 10 final boss)
  if (patternRoll === 0) {
    boss.telegraphTimer = 0.42;
    boss.telegraphKind = 'nova';
  } else if (patternRoll === 1) {
    for (let i = -2; i <= 2; i++) {
      const a = baseAngle + i * 0.16;
      spawnProjectile(projectiles, boss.x, boss.y, Math.cos(a), Math.sin(a), boss.projSpeed + 45, 17, boss.element);
    }
    hazards.push({
      type: 'lightning_zone',
      x: player.x,
      y: player.y,
      radius: 60,
      phase: 'warning',
      timer: 0.85,
      damage: 18,
      once: true,
    });
  } else {
    // Summon 1 elemental minion matching current phase if fewer than 3 active
    const aliveCount = enemies.filter((e) => e.hp > 0 && !e.isBoss).length;
    if (aliveCount < 3) {
      const addMap = { ice: 'ice_sprite', fire: 'fire_imp', air: 'air_sylph', water: 'water_serpent' };
      const addType = addMap[boss.element] || 'fire_imp';
      enemies.push(createEnemy(addType, clamp(boss.x + (Math.random() - 0.5) * 140, 120, 1080), clamp(boss.y + 80, 120, 560)));
    }
    boss.telegraphTimer = 0.38;
    boss.telegraphKind = 'charge';
  }
  boss.attackTimer = boss.attackCooldownMax;
}

function spawnProjectile(projectiles, x, y, dirX, dirY, speed, damage, element) {
  projectiles.push({
    x,
    y,
    vx: dirX * speed,
    vy: dirY * speed,
    radius: 7,
    damage: Math.max(8, damage),
    element,
    life: 4.0,
  });
}
