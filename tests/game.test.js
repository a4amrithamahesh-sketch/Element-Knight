import test from 'node:test';
import assert from 'node:assert/strict';

import {
  intersectRayReflector,
  reflectVector,
  traceLightNetwork,
} from '../src/optics.js';
import { Reflector } from '../src/entities/reflector.js';
import { SunbeamSource } from '../src/entities/sunbeam.js';
import { Receiver } from '../src/entities/receiver.js';
import { Token } from '../src/entities/token.js';
import { GlassObstacle } from '../src/entities/glassObstacle.js';
import { stepTokenPhysics } from '../src/physics.js';
import { SaveSystem } from '../src/saveSystem.js';
import { Game } from '../src/game.js';
import { SCREEN } from '../src/gameState.js';
import { LEVELS } from '../src/levels/levelRegistry.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('Optics: parabolic reflector reflects front-side rays and absorbs back-side rays', () => {
  const src = new SunbeamSource({ x: 100, y: 300, angle: 0 });
  const ref = new Reflector({
    id: 'R1',
    kind: 'parabolic',
    x: 400,
    y: 300,
    angle: (-3 * Math.PI) / 4, // reflects (1,0) -> (0,-1)
    length: 80,
  });
  const rec = new Receiver({
    id: 'C1',
    x: 400,
    y: 120,
    radius: 25,
    apertureAngle: Math.PI / 2,
    angleTolerance: Math.PI / 6,
  });

  const res = traceLightNetwork({
    sources: [src],
    reflectors: [ref],
    receivers: [rec],
  });

  assert.equal(ref.illuminated, true);
  assert.equal(rec.receiving, true);
  assert.equal(res.segments.length, 2);

  // Flip mirror 180 deg so ray hits obsidian backplate
  ref.angle = Math.PI / 4;
  rec.resetFrameHit();
  const backRes = traceLightNetwork({
    sources: [src],
    reflectors: [ref],
    receivers: [rec],
  });
  assert.equal(rec.receiving, false);
  assert.equal(backRes.segments.length, 1);

  // Verify reflectVector directly
  const out = reflectVector({ x: 1, y: 0 }, { x: -Math.SQRT1_2, y: -Math.SQRT1_2 });
  assert.ok(Math.abs(out.x) < 1e-6);
  assert.ok(Math.abs(out.y + 1) < 1e-6);

  const hit = intersectRayReflector({ x: 100, y: 300 }, { x: 1, y: 0 }, new Reflector({
    x: 400,
    y: 300,
    angle: (-3 * Math.PI) / 4,
    length: 80,
  }));
  assert.ok(hit !== null);
});

test('Receiver rejects beams outside aperture angle tolerance', () => {
  const rec = new Receiver({
    id: 'C1',
    x: 500,
    y: 300,
    apertureAngle: Math.PI, // accepts rays moving +x (rightward)
    angleTolerance: Math.PI / 12, // 15 deg
  });

  const accepted = rec.registerBeamHit({ x: 1, y: 0 }, 1);
  assert.equal(accepted, true);
  assert.equal(rec.receiving, true);

  rec.resetFrameHit();
  const rejected = rec.registerBeamHit({ x: 0, y: 1 }, 1);
  assert.equal(rejected, false);
  assert.equal(rec.receiving, false);
  assert.equal(rec.rejectedAngle, true);
});

test('Token physics: wind pushes unshielded tokens off ledges, while guards protect them', () => {
  const platform = { x: 200, y: 400, w: 120, h: 20 };

  // Unshielded token falls off
  const exposed = new Token({ id: 'T1', x: 280, y: 385 });
  for (let i = 0; i < 240; i++) {
    stepTokenPhysics({
      tokens: [exposed],
      platforms: [platform],
      windForce: 150,
      dt: 1 / 60,
    });
  }
  assert.equal(exposed.alive, false);

  // Guarded token stays safe
  const protectedTok = new Token({ id: 'T2', x: 265, y: 385 });
  const guard = new Reflector({
    id: 'G1',
    kind: 'guard',
    x: 225,
    y: 372,
    length: 54,
    angle: 0,
  });
  for (let i = 0; i < 240; i++) {
    stepTokenPhysics({
      tokens: [protectedTok],
      platforms: [platform],
      reflectors: [guard],
      windForce: 150,
      dt: 1 / 60,
    });
  }
  assert.equal(protectedTok.alive, true);
  assert.equal(protectedTok.shielded, true);
});

test('Glass cleavage plane cracks and shatters under sustained sunbeam heat', () => {
  const obs = new GlassObstacle({
    id: 'CL1',
    kind: 'cleavage',
    x: 300,
    y: 200,
    w: 22,
    h: 90,
    breakOnBeam: true,
    heatRate: 0.7,
  });

  obs.hitByBeam = true;
  for (let i = 0; i < 60; i++) {
    obs.update(0.05);
    if (obs.shattered) break;
  }
  assert.equal(obs.shattered, true);
});

test('All 10 levels are registered, distinct, and 100% solvable', () => {
  assert.equal(LEVELS.length, 10);

  for (const lvl of LEVELS) {
    const game = new Game({ saveStore: new SaveSystem(createMockStorage()) });
    game.startLevel(lvl.id);
    assert.equal(game.state.screen, SCREEN.PLAYING);

    // Apply solution angles & guard positions
    for (const ref of game.reflectors) {
      const cfg = lvl.reflectors.find((c) => c.id === ref.id);
      if (cfg?.solutionAngle !== undefined) {
        ref.setAngle(cfg.solutionAngle);
      }
      if (cfg?.solutionPos) {
        ref.x = cfg.solutionPos.x;
        ref.y = cfg.solutionPos.y;
      }
    }

    // Simulate gameplay up to 15 seconds; for alternating storm (Level 7),
    // keep guards positioned on the upwind side of their tokens as wind flips.
    const dt = 1 / 30;
    for (let stepIdx = 0; stepIdx < 450; stepIdx++) {
      if (lvl.id === 7 && game.wind.enabled) {
        const dir = game.wind.currentDirection;
        const g1 = game.reflectors.find((r) => r.id === 'G1');
        const t1 = game.tokens.find((t) => t.id === 'T1');
        const g2 = game.reflectors.find((r) => r.id === 'G2');
        const t2 = game.tokens.find((t) => t.id === 'T2');
        if (g1 && t1) g1.slideToPoint(t1.x - dir * 32, g1.y);
        if (g2 && t2) g2.slideToPoint(t2.x - dir * 32, g2.y);
      }

      game.step(dt);
      if (
        game.state.screen === SCREEN.VICTORY ||
        game.state.screen === SCREEN.FINAL_VICTORY ||
        game.state.screen === SCREEN.GAME_OVER
      ) {
        break;
      }
    }

    const expectedScreen = lvl.id === 10 ? SCREEN.FINAL_VICTORY : SCREEN.VICTORY;
    assert.equal(
      game.state.screen,
      expectedScreen,
      `Level ${lvl.id} (${lvl.title}) expected ${expectedScreen} but got ${game.state.screen} (${game.state.gameOverReason})`
    );
    assert.ok(game.state.tokensAlive >= game.state.minTokensRequired);
    assert.ok(game.state.lastBreakdown.total > 1000);
  }
});

test('Pause, restart, lose condition, unlocking, and SaveSystem persistence', () => {
  const storage = createMockStorage();
  const save1 = new SaveSystem(storage);
  const game = new Game({ saveStore: save1 });

  game.startLevel(1);
  const r1 = game.reflectors[0];
  const initialAngle = r1.angle;
  r1.rotateBy(0.4);
  assert.notEqual(r1.angle, initialAngle);

  // Pause stops simulation timer
  game.togglePause();
  assert.equal(game.state.screen, SCREEN.PAUSED);
  const pausedTime = game.state.timeRemaining;
  game.step(1.0);
  assert.equal(game.state.timeRemaining, pausedTime);

  // Resume & restart resets angle and timer
  game.togglePause();
  assert.equal(game.state.screen, SCREEN.PLAYING);
  game.restartLevel();
  assert.equal(game.reflectors[0].angle, initialAngle);
  assert.equal(game.state.timeRemaining, 180);

  // Solve Level 1 -> unlocks Level 2 and persists to storage
  game.reflectors[0].setAngle(LEVELS[0].reflectors[0].solutionAngle);
  for (let i = 0; i < 90; i++) {
    game.step(1 / 30);
    if (game.state.screen === SCREEN.VICTORY) break;
  }
  assert.equal(game.state.screen, SCREEN.VICTORY);

  // Reload from fresh SaveSystem reading same storage
  const save2 = new SaveSystem(storage);
  const loaded = save2.load();
  assert.deepEqual(loaded.unlockedLevels, [1, 2]);
  assert.deepEqual(loaded.completedLevels, [1]);
  assert.ok(loaded.totalScore > 1000);

  // Time expiration triggers GAME_OVER
  game.startLevel(2);
  game.state.timeRemaining = 0.02;
  game.step(0.05);
  assert.equal(game.state.screen, SCREEN.GAME_OVER);

  // Reset progress wipes scores and locks back to level 1
  game.resetProgress();
  const afterReset = save2.load();
  assert.deepEqual(afterReset.unlockedLevels, [1]);
  assert.deepEqual(afterReset.completedLevels, []);
  assert.equal(afterReset.totalScore, 0);
});
