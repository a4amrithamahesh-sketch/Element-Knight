import { GAME_STATES } from './gameState.js';

export class GameEngine {
  constructor(deps = {}) {
    this.canvas = deps.canvas || null;
    this.renderer = deps.renderer || null;
    this.input = deps.input || null;
    this.saveSystem = deps.saveSystem || null;
    this.audio = deps.audio || null;
    this.hud = deps.hud || null;
    this.menuUI = deps.menuUI || null;
    this.levelSelectUI = deps.levelSelectUI || null;
    this.screensUI = deps.screensUI || null;
    this.levelManager = deps.levelManager || null;
    this.combat = deps.combat || null;
    this.particles = deps.particles || null;
    this.playerFactory = deps.playerFactory || null;

    this.state = GAME_STATES.MENU;
    this.currentLevelId = 1;
    this.player = null;
    this.score = 0;
    this.kills = 0;
    this.elapsedTime = 0;
    this.screenShake = 0;
    this.transitionAlpha = 0;
    this.bannerTimer = 0;
    this.bannerText = '';
    this.lastTimestamp = 0;
    this.rafId = null;
  }

  init() {
    this.setState(GAME_STATES.MENU);
    this.refreshMenus();
  }

  startLoop() {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setState(nextState) {
    this.state = nextState;
    this.screensUI?.syncVisibility(nextState);
    this.menuUI?.syncVisibility(nextState);
    this.levelSelectUI?.syncVisibility(nextState);
    this.hud?.syncVisibility(nextState);
  }

  refreshMenus() {
    const progress = this.saveSystem?.getProgress();
    this.menuUI?.updateStats(progress);
    this.levelSelectUI?.render(progress);
  }

  startLevel(levelId) {
    if (!this.levelManager) return;
    this.currentLevelId = levelId;
    this.score = 0;
    this.kills = 0;
    this.elapsedTime = 0;
    this.screenShake = 0;
    this.transitionAlpha = 1;
    this.particles?.clear?.();
    this.combat?.clear?.();

    const levelDef = this.levelManager.loadLevel(levelId);
    this.player = this.playerFactory ? this.playerFactory(levelDef.spawn) : null;
    if (this.player && levelDef.startingWeapon) {
      this.player.selectWeapon(levelDef.startingWeapon);
    }

    if (levelDef.introBanner) {
      this.showBanner(levelDef.introBanner, 5.5);
    } else {
      this.showBanner(`Level ${levelDef.id}: ${levelDef.name}`, 3.5);
    }

    this.setState(GAME_STATES.PLAYING);
    this.hud?.update(this.getHudSnapshot());
  }

  restartLevel() {
    if (
      this.state === GAME_STATES.PLAYING ||
      this.state === GAME_STATES.PAUSED ||
      this.state === GAME_STATES.GAME_OVER ||
      this.state === GAME_STATES.LEVEL_COMPLETE
    ) {
      this.startLevel(this.currentLevelId);
    }
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.screensUI?.updatePauseInfo(this.levelManager?.currentLevel);
      this.setState(GAME_STATES.PAUSED);
    } else if (this.state === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    }
  }

  selectWeapon(weaponId) {
    if (this.state !== GAME_STATES.PLAYING || !this.player) return;
    if (this.player.selectWeapon(weaponId)) {
      this.audio?.playSwitch?.(weaponId);
      this.particles?.emitWeaponSwitch?.(this.player.x, this.player.y, weaponId);
      this.hud?.update(this.getHudSnapshot());
    }
  }

  triggerAttack(usePointerAim = false) {
    if (this.state !== GAME_STATES.PLAYING || !this.player || !this.combat) return;
    if (usePointerAim && this.input?.pointer?.active) {
      this.player.aimToward(this.input.pointer.x, this.input.pointer.y);
    }
    this.combat.performPlayerAttack(this.player, this.levelManager, this);
  }

  triggerDash() {
    if (this.state !== GAME_STATES.PLAYING || !this.player) return;
    const move = this.input?.getMoveVector() || { x: 0, y: 0 };
    if (this.player.dash(move.x, move.y)) {
      this.audio?.playDash?.();
      this.particles?.emitDash?.(this.player.x, this.player.y, this.player.activeWeapon);
    }
  }

  showBanner(text, duration = 4) {
    this.bannerText = text;
    this.bannerTimer = duration;
    this.hud?.setBanner?.(text, true);
  }

  addShake(amount) {
    this.screenShake = Math.min(18, Math.max(this.screenShake, amount));
  }

  update(dt) {
    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.2);
    }
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 36);
    }

    if (this.state !== GAME_STATES.PLAYING) {
      this.input?.clearFrame();
      return;
    }

    this.elapsedTime += dt;
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.hud?.setBanner?.('', false);
      }
    }

    const move = this.input?.getMoveVector() || { x: 0, y: 0 };
    const levelState = this.levelManager?.currentState;

    if (this.player && levelState) {
      const onIce = this.levelManager.isPointOnIce(this.player.x, this.player.y);
      this.player.update(dt, move, levelState.obstacles, onIce);
    }

    this.levelManager?.update(dt, this.player, this);
    this.combat?.update(dt, this.player, this.levelManager, this);
    this.particles?.update(dt);

    if (this.player && this.player.hp <= 0) {
      this.handleGameOver('Defeated by elemental forces.');
      return;
    }

    if (this.levelManager?.isLevelCleared()) {
      this.handleLevelComplete();
      return;
    }

    this.hud?.update(this.getHudSnapshot());
    this.input?.clearFrame();
  }

  handleLevelComplete() {
    const timeBonus = Math.max(0, Math.round(300 - this.elapsedTime * 2));
    const hpBonus = this.player ? Math.round((this.player.hp / this.player.maxHp) * 200) : 0;
    const totalRunScore = this.score + timeBonus + hpBonus;

    const result = this.saveSystem?.recordLevelComplete(this.currentLevelId, totalRunScore);
    this.audio?.playVictory?.(this.currentLevelId === 10);
    this.refreshMenus();

    if (this.currentLevelId >= 10) {
      this.screensUI?.updateVictory({
        levelScore: totalRunScore,
        totalScore: result?.totalScore ?? totalRunScore,
        elapsedTime: this.elapsedTime,
      });
      this.setState(GAME_STATES.VICTORY);
    } else {
      this.screensUI?.updateComplete({
        level: this.levelManager?.currentLevel,
        score: totalRunScore,
        bestScore: result?.bestScores?.[this.currentLevelId] ?? totalRunScore,
        elapsedTime: this.elapsedTime,
        hpPercent: this.player ? Math.round((this.player.hp / this.player.maxHp) * 100) : 100,
      });
      this.setState(GAME_STATES.LEVEL_COMPLETE);
    }
  }

  handleGameOver(reason) {
    this.audio?.playGameOver?.();
    this.screensUI?.updateGameOver({
      reason,
      score: this.score,
      kills: this.kills,
    });
    this.setState(GAME_STATES.GAME_OVER);
  }

  getHudSnapshot() {
    const levelDef = this.levelManager?.currentLevel;
    const enemies = this.levelManager?.currentState?.enemies || [];
    const pendingWaves = this.levelManager?.getRemainingWaveEnemyCount?.() || 0;
    const boss = enemies.find((e) => e.isBoss && e.hp > 0) || null;
    return {
      hp: this.player?.hp ?? 100,
      maxHp: this.player?.maxHp ?? 100,
      levelId: levelDef?.id ?? this.currentLevelId,
      levelName: levelDef?.name ?? '',
      activeWeapon: this.player?.activeWeapon ?? 'fire',
      dashReadyRatio: this.player ? this.player.getDashReadyRatio() : 1,
      enemyCount: enemies.filter((e) => e.hp > 0).length + pendingWaves,
      score: this.score,
      elapsedTime: this.elapsedTime,
      boss,
    };
  }

  render() {
    if (!this.renderer) return;
    this.renderer.render({
      state: this.state,
      level: this.levelManager?.currentLevel,
      levelState: this.levelManager?.currentState,
      player: this.player,
      combat: this.combat,
      particles: this.particles,
      screenShake: this.screenShake,
      transitionAlpha: this.transitionAlpha,
    });
  }
}
