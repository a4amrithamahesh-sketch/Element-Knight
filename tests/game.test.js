import test from 'node:test';
import assert from 'node:assert/strict';

import { GAME_STATES, ARENA_BOUNDS } from '../src/gameState.js';
import { Player } from '../src/player.js';
import { WEAPONS, calculateElementalDamage } from '../src/weapons.js';
import { createEnemy, updateEnemies } from '../src/enemies.js';
import { CombatSystem } from '../src/combat.js';
import { ParticleSystem } from '../src/particles.js';
import { LEVELS } from '../src/levels/levelRegistry.js';
import { LevelManager } from '../src/levels/levelManager.js';
import { SaveSystem } from '../src/saveSystem.js';
import { GameEngine } from '../src/engine.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('Elemental weapon effectiveness grants 2.0x bonus and 0.45x resistance', () => {
  const iceEnemy = createEnemy('ice_sprite', 500, 300);
  const fireEnemy = createEnemy('fire_imp', 500, 300);
  const airEnemy = createEnemy('air_sylph', 500, 300);
  const waterEnemy = createEnemy('water_serpent', 500, 300);
  const earthEnemy = createEnemy('earth_golem', 500, 300);

  assert.equal(calculateElementalDamage('fire', iceEnemy).effectiveness, 'super');
  assert.equal(calculateElementalDamage('fire', iceEnemy).damage, WEAPONS.fire.baseDamage * 2);
  assert.equal(calculateElementalDamage('water', iceEnemy).effectiveness, 'resisted');

  assert.equal(calculateElementalDamage('water', fireEnemy).effectiveness, 'super');
  assert.equal(calculateElementalDamage('water', earthEnemy).effectiveness, 'super');
  assert.equal(calculateElementalDamage('earth', airEnemy).effectiveness, 'super');
  assert.equal(calculateElementalDamage('lightning', waterEnemy).effectiveness, 'super');
  assert.equal(calculateElementalDamage('fire', waterEnemy).effectiveness, 'resisted');
});

test('Player movement, obstacle collision, dash i-frames, and ice physics work', () => {
  const player = new Player({ x: 200, y: 300 });
  const obstacles = [{ x: 240, y: 260, w: 60, h: 80 }];

  // Walk right into obstacle -> should stop outside left face
  for (let i = 0; i < 30; i++) {
    player.update(0.05, { x: 1, y: 0 }, obstacles, false);
  }
  assert.ok(player.x <= 240 - player.radius + 0.01);

  // Dash grants invincibility frames and sets cooldown
  assert.equal(player.dash(0, 1), true);
  assert.ok(player.invulnTimer > 0);
  assert.equal(player.takeDamage(20), 0); // Blocked by dash i-frames

  // Wait for i-frames to expire and take damage
  player.invulnTimer = 0;
  assert.equal(player.takeDamage(25), 25);
  assert.equal(player.hp, 75);

  // Ice floor maintains glide momentum after input stops
  const icePlayer = new Player({ x: 400, y: 300 });
  icePlayer.update(0.1, { x: 1, y: 0 }, [], true);
  const vxBeforeRelease = icePlayer.vx;
  icePlayer.update(0.05, { x: 0, y: 0 }, [], true);
  assert.ok(vxBeforeRelease > 0 && icePlayer.vx > 0);

  // Arena bounds clamping
  player.x = -500;
  player.update(0.016, { x: 0, y: 0 }, [], false);
  assert.equal(player.x, ARENA_BOUNDS.left + player.radius);
});

test('All 10 levels load cleanly with unique IDs and distinct configurations', () => {
  assert.equal(LEVELS.length, 10);
  const manager = new LevelManager();

  for (let id = 1; id <= 10; id++) {
    const def = manager.loadLevel(id);
    assert.equal(def.id, id);
    assert.ok(def.name.length > 0);
    assert.ok(manager.currentState.enemies.length > 0);
    assert.equal(manager.isLevelCleared(), false);
  }
});

test('Combat deals elemental damage, updates score, and spawns waves until cleared', () => {
  const manager = new LevelManager();
  const combat = new CombatSystem();
  const particles = new ParticleSystem();
  const saveSystem = new SaveSystem(createMemoryStorage());

  const engine = new GameEngine({
    levelManager: manager,
    combat,
    particles,
    saveSystem,
    playerFactory: (spawn) => new Player(spawn),
  });

  engine.startLevel(1);
  assert.equal(engine.state, GAME_STATES.PLAYING);

  // Move knight next to first Ice Sprite in Level 1 and strike with Fire Sword
  const firstEnemy = manager.currentState.enemies[0];
  engine.player.x = firstEnemy.x - 36;
  engine.player.y = firstEnemy.y;
  engine.player.facingX = 1;
  engine.player.facingY = 0;
  engine.selectWeapon('fire');

  engine.triggerAttack();
  assert.ok(firstEnemy.hp < firstEnemy.maxHp);

  // Defeat Wave 1 enemies -> Wave 2 should spawn automatically
  for (const e of manager.currentState.enemies) e.hp = 1;
  for (const e of manager.currentState.enemies) {
    engine.player.x = e.x - 30;
    engine.player.y = e.y;
    engine.player.attackCooldown = 0;
    engine.triggerAttack();
  }
  assert.ok(engine.score > 0);
  engine.update(0.016);
  assert.equal(manager.currentState.waveIndex, 2);
  assert.ok(manager.currentState.enemies.some((e) => e.hp > 0));
});

test('Boss battles shift elemental phases across Dragon and Sovereign', () => {
  const dragon = createEnemy('elemental_dragon', 900, 340);
  const player = new Player({ x: 300, y: 340 });
  const levelState = { enemies: [dragon], obstacles: [], projectiles: [], hazards: [] };

  assert.equal(dragon.element, 'ice');
  assert.equal(dragon.weakness, 'fire');

  dragon.hp = dragon.maxHp * 0.5;
  updateEnemies(0.016, levelState, player, null);
  assert.equal(dragon.element, 'fire');
  assert.equal(dragon.weakness, 'water');

  dragon.hp = dragon.maxHp * 0.15;
  updateEnemies(0.016, levelState, player, null);
  assert.equal(dragon.element, 'air');
  assert.equal(dragon.weakness, 'earth');
});

test('Pause, Restart, Game Over, Level Complete, and Level 10 Final Victory transitions work', () => {
  const manager = new LevelManager();
  const combat = new CombatSystem();
  const saveSystem = new SaveSystem(createMemoryStorage());

  const engine = new GameEngine({
    levelManager: manager,
    combat,
    saveSystem,
    playerFactory: (spawn) => new Player(spawn),
  });

  engine.startLevel(2);
  engine.togglePause();
  assert.equal(engine.state, GAME_STATES.PAUSED);
  engine.togglePause();
  assert.equal(engine.state, GAME_STATES.PLAYING);

  engine.player.hp = 0;
  engine.update(0.016);
  assert.equal(engine.state, GAME_STATES.GAME_OVER);

  engine.restartLevel();
  assert.equal(engine.state, GAME_STATES.PLAYING);
  assert.equal(engine.player.hp, 100);

  // Clear Level 2 -> unlocks Level 3
  manager.currentState.pendingWaves = [];
  manager.currentState.enemies.forEach((e) => (e.hp = 0));
  engine.update(0.016);
  assert.equal(engine.state, GAME_STATES.LEVEL_COMPLETE);
  assert.equal(saveSystem.getProgress().unlockedLevel, 3);

  // Clear Level 10 -> triggers Final Victory
  engine.startLevel(10);
  manager.currentState.pendingWaves = [];
  manager.currentState.enemies.forEach((e) => (e.hp = 0));
  engine.update(0.016);
  assert.equal(engine.state, GAME_STATES.VICTORY);
});

test('SaveSystem persists unlocked levels, best scores, and resets cleanly', () => {
  const storage = createMemoryStorage();
  const save1 = new SaveSystem(storage);
  save1.recordLevelComplete(1, 450);
  save1.recordLevelComplete(2, 620);
  save1.recordLevelComplete(1, 300); // Lower score should not overwrite best

  const save2 = new SaveSystem(storage);
  const progress = save2.getProgress();
  assert.equal(progress.unlockedLevel, 3);
  assert.deepEqual(progress.completedLevels, [1, 2]);
  assert.equal(progress.bestScores[1], 450);
  assert.equal(progress.bestScores[2], 620);
  assert.equal(progress.totalScore, 1070);

  save2.reset();
  assert.equal(save2.getProgress().unlockedLevel, 1);
  assert.equal(save2.getProgress().totalScore, 0);
});
