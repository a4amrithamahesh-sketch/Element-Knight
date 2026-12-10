import { GameState, SCREEN } from './gameState.js';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, Renderer } from './renderer.js';
import { InputManager } from './input.js';
import { traceLightNetwork } from './optics.js';
import { stepTokenPhysics } from './physics.js';
import { Reflector } from './entities/reflector.js';
import { SunbeamSource } from './entities/sunbeam.js';
import { Receiver } from './entities/receiver.js';
import { Token } from './entities/token.js';
import { WindSystem } from './entities/wind.js';
import { GlassObstacle } from './entities/glassObstacle.js';
import { getLevelById, getTotalLevelCount } from './levels/levelRegistry.js';
import { HUD } from './ui/hud.js';
import { MenuUI } from './ui/menu.js';
import { LevelSelectUI } from './ui/levelSelect.js';
import { ScreensUI } from './ui/screens.js';

/**
 * Main game coordinator for Obsidian Catoptric.
 */
export class Game {
  constructor({ canvas = null, doc = null, saveStore = null, audio = null } = {}) {
    this.canvas = canvas;
    this.doc = doc;
    this.audio = audio;

    this.saveStore = saveStore || this.#createMemoryStore();
    this.progress = this.saveStore.load();

    this.state = new GameState();
    this.state.soundEnabled = this.progress.soundEnabled ?? true;

    this.renderer = canvas ? new Renderer(canvas) : null;
    this.hud = doc ? new HUD(doc) : null;
    this.menuUI = doc ? new MenuUI(doc) : null;
    this.screensUI = doc ? new ScreensUI(doc) : null;
    this.levelSelectUI = doc
      ? new LevelSelectUI(doc.getElementById('levels-grid'), (id) => this.startLevel(id))
      : null;

    this.levelConfig = null;
    this.sources = [];
    this.reflectors = [];
    this.controllableUnits = [];
    this.receivers = [];
    this.obstacles = [];
    this.platforms = [];
    this.tokens = [];
    this.wind = new WindSystem({ enabled: false });
    this.beamSegments = [];

    this.rafId = null;
    this.lastTimestamp = 0;
    this.beamActiveLastFrame = false;

    if (canvas) {
      this.input = new InputManager(canvas, this.renderer, {
        shouldCaptureKeys: () =>
          this.state.screen === SCREEN.PLAYING || this.state.screen === SCREEN.PAUSED,
        shouldCapturePointer: () => this.state.screen === SCREEN.PLAYING,
        onSelectDelta: (delta) => this.selectUnitDelta(delta),
        onTogglePause: () => this.togglePause(),
        onRestart: () => {
          if (
            this.state.screen === SCREEN.PLAYING ||
            this.state.screen === SCREEN.PAUSED ||
            this.state.screen === SCREEN.GAME_OVER
          ) {
            this.restartLevel();
          }
        },
        onEscape: () => {
          if (
            this.state.screen === SCREEN.PLAYING ||
            this.state.screen === SCREEN.PAUSED
          ) {
            this.openLevelSelect();
          }
        },
        onPointerSelect: (pos) => this.#handlePointerSelect(pos),
        onPointerDrag: (unit, pos) => this.#handlePointerDrag(unit, pos),
        onPointerHover: (pos) => this.#handlePointerHover(pos),
      });
    } else {
      this.input = null;
    }

    if (doc) {
      this.#bindUIEvents();
      this.refreshUI();
      this.screensUI?.showScreen(SCREEN.MENU);
      this.hud?.setVisible(false);
    }
  }

  #createMemoryStore() {
    let data = {
      unlockedLevels: [1],
      completedLevels: [],
      bestScores: {},
      totalScore: 0,
      soundEnabled: true,
    };
    return {
      load: () => ({ ...data, unlockedLevels: [...data.unlockedLevels], completedLevels: [...data.completedLevels], bestScores: { ...data.bestScores } }),
      save: (next) => {
        data = { ...next };
      },
      reset: () => {
        data = {
          unlockedLevels: [1],
          completedLevels: [],
          bestScores: {},
          totalScore: 0,
          soundEnabled: true,
        };
        return this.saveStore.load();
      },
    };
  }

  #bindUIEvents() {
    const byId = (id) => this.doc.getElementById(id);

    byId('btn-play')?.addEventListener('click', () => {
      const target = Math.min(
        getTotalLevelCount(),
        Math.max(...(this.progress.unlockedLevels || [1]))
      );
      this.startLevel(target);
    });
    byId('btn-level-select')?.addEventListener('click', () => this.openLevelSelect());
    byId('btn-instructions')?.addEventListener('click', () => {
      this.state.setScreen(SCREEN.INSTRUCTIONS);
      this.screensUI?.showScreen(SCREEN.INSTRUCTIONS);
    });
    byId('btn-instructions-back')?.addEventListener('click', () => this.openMenu());
    byId('btn-levels-back')?.addEventListener('click', () => this.openMenu());

    byId('btn-menu-sound')?.addEventListener('click', () => this.toggleSound());
    byId('btn-hud-sound')?.addEventListener('click', () => this.toggleSound());
    byId('btn-pause-sound')?.addEventListener('click', () => this.toggleSound());

    byId('btn-hud-pause')?.addEventListener('click', () => this.togglePause());
    byId('btn-hud-restart')?.addEventListener('click', () => this.restartLevel());
    byId('btn-resume')?.addEventListener('click', () => this.togglePause());
    byId('btn-pause-restart')?.addEventListener('click', () => this.restartLevel());
    byId('btn-pause-levels')?.addEventListener('click', () => this.openLevelSelect());
    byId('btn-pause-menu')?.addEventListener('click', () => this.openMenu());

    byId('btn-next-level')?.addEventListener('click', () => {
      const nextId = Math.min(getTotalLevelCount(), this.state.currentLevelId + 1);
      this.startLevel(nextId);
    });
    byId('btn-victory-retry')?.addEventListener('click', () => this.restartLevel());
    byId('btn-victory-menu')?.addEventListener('click', () => this.openMenu());

    byId('btn-gameover-retry')?.addEventListener('click', () => this.restartLevel());
    byId('btn-gameover-levels')?.addEventListener('click', () => this.openLevelSelect());
    byId('btn-gameover-menu')?.addEventListener('click', () => this.openMenu());

    byId('btn-final-levels')?.addEventListener('click', () => this.openLevelSelect());
    byId('btn-final-menu')?.addEventListener('click', () => this.openMenu());

    byId('btn-reset-progress')?.addEventListener('click', () => {
      this.screensUI?.setResetModalVisible(true);
    });
    byId('btn-cancel-reset')?.addEventListener('click', () => {
      this.screensUI?.setResetModalVisible(false);
    });
    byId('btn-confirm-reset')?.addEventListener('click', () => {
      this.resetProgress();
      this.screensUI?.setResetModalVisible(false);
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => this.renderer?.resize());
    }
  }

  startLoop() {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));

      this.step(dt);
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

  openMenu() {
    this.state.setScreen(SCREEN.MENU);
    this.hud?.setVisible(false);
    this.refreshUI();
    this.screensUI?.showScreen(SCREEN.MENU);
  }

  openLevelSelect() {
    this.state.setScreen(SCREEN.LEVEL_SELECT);
    this.hud?.setVisible(false);
    this.refreshUI();
    this.screensUI?.showScreen(SCREEN.LEVEL_SELECT);
  }

  startLevel(levelId) {
    const config = getLevelById(levelId);
    this.levelConfig = config;
    this.state.startLevelRun(config);

    this.sources = (config.sources || []).map((s) => new SunbeamSource(s));
    this.reflectors = (config.reflectors || []).map((r) => new Reflector(r));
    this.controllableUnits = this.reflectors.filter((r) => r.isControllable());
    this.receivers = (config.receivers || []).map((c) => new Receiver(c));
    this.obstacles = (config.obstacles || []).map((o) => new GlassObstacle(o));
    this.platforms = (config.platforms || []).map((p) => ({ ...p }));
    this.tokens = (config.tokens || []).map((t) => new Token(t));
    this.wind = new WindSystem(config.wind || { enabled: false });
    this.beamSegments = [];
    this.beamActiveLastFrame = false;

    this.state.selectedIndex = 0;
    this.#syncSelectedFlag();
    this.input?.clearKeys();

    // Run an initial optics pass so beams appear on frame 1
    this.#runOptics();

    this.screensUI?.showScreen(null);
    this.hud?.setVisible(true, config.tutorialHint?.text || '');
    this.#updateHUD();
  }

  restartLevel() {
    if (!this.levelConfig) return;
    this.startLevel(this.levelConfig.id);
  }

  togglePause() {
    if (this.state.screen === SCREEN.PLAYING) {
      this.state.setScreen(SCREEN.PAUSED);
      this.screensUI?.updatePause(this.levelConfig, this.state.soundEnabled);
      this.screensUI?.showScreen(SCREEN.PAUSED);
    } else if (this.state.screen === SCREEN.PAUSED) {
      this.state.setScreen(SCREEN.PLAYING);
      this.screensUI?.showScreen(null);
    }
  }

  toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    this.progress.soundEnabled = this.state.soundEnabled;
    this.audio?.setEnabled(this.state.soundEnabled);
    this.saveStore.save(this.progress);
    this.refreshUI();
    if (this.state.screen === SCREEN.PAUSED) {
      this.screensUI?.updatePause(this.levelConfig, this.state.soundEnabled);
    }
    this.#updateHUD();
  }

  resetProgress() {
    this.progress = this.saveStore.reset();
    this.state.soundEnabled = this.progress.soundEnabled ?? true;
    this.audio?.setEnabled(this.state.soundEnabled);
    this.refreshUI();
  }

  refreshUI() {
    this.menuUI?.update(this.progress);
    this.levelSelectUI?.render(this.progress);
  }

  getSelectedUnit() {
    if (this.controllableUnits.length === 0) return null;
    const idx = ((this.state.selectedIndex % this.controllableUnits.length) + this.controllableUnits.length) %
      this.controllableUnits.length;
    return this.controllableUnits[idx];
  }

  selectUnitDelta(delta) {
    if (this.state.screen !== SCREEN.PLAYING || this.controllableUnits.length === 0) return;
    const len = this.controllableUnits.length;
    this.state.selectedIndex = ((this.state.selectedIndex + delta) % len + len) % len;
    this.#syncSelectedFlag();
    this.#updateHUD();
  }

  #syncSelectedFlag() {
    const selected = this.getSelectedUnit();
    for (const r of this.reflectors) {
      r.selected = r === selected;
    }
  }

  #handlePointerSelect(pos) {
    for (const unit of this.controllableUnits) {
      if (unit.containsPoint(pos.x, pos.y, 48)) {
        this.state.selectedIndex = this.controllableUnits.indexOf(unit);
        this.#syncSelectedFlag();
        this.#updateHUD();
        return unit;
      }
    }
    return null;
  }

  #handlePointerDrag(unit, pos) {
    if (!unit) return;
    let changed = false;
    if (unit.rotatable) {
      changed = unit.aimAtPoint(pos.x, pos.y);
    } else if (unit.track) {
      changed = unit.slideToPoint(pos.x, pos.y);
    }
    if (changed) {
      this.audio?.playRotateTick?.();
    }
  }

  #handlePointerHover(pos) {
    for (const unit of this.controllableUnits) {
      unit.hovered = unit.containsPoint(pos.x, pos.y, 46);
    }
  }

  #runOptics() {
    const result = traceLightNetwork({
      sources: this.sources,
      reflectors: this.reflectors,
      obstacles: this.obstacles,
      receivers: this.receivers,
      width: LOGICAL_WIDTH,
      height: LOGICAL_HEIGHT,
    });
    this.beamSegments = result.segments;
    if (!this.beamActiveLastFrame && result.segments.length > 0) {
      this.audio?.playBeamHum?.();
    }
    this.beamActiveLastFrame = result.segments.length > 0;
  }

  /**
   * Advances gameplay simulation by dt seconds (when playing) and particles always.
   */
  step(dt) {
    this.renderer?.updateEffects(dt, this.state.screen === SCREEN.PLAYING ? this.wind.getCurrentForce() : 0);

    if (this.state.screen !== SCREEN.PLAYING || !this.levelConfig) return;

    this.state.elapsedTime += dt;
    this.state.timeRemaining = Math.max(0, this.state.timeRemaining - dt);

    // 1. Keyboard rotation / guard sliding
    if (this.input) {
      const axis = this.input.getAdjustmentAxis();
      const unit = this.getSelectedUnit();
      if (axis !== 0 && unit) {
        const changed = unit.adjust(axis, dt, this.input.isFinePrecision());
        if (changed) this.audio?.playRotateTick?.();
      }
    }

    // 2. Wind update
    this.wind.update(dt);
    if (this.wind.justStartedGust) {
      this.audio?.playWindGust?.();
    }

    // 3. Glass obstacles & cleavage planes
    for (const obs of this.obstacles) {
      obs.update(dt);
      if (obs.justShattered) {
        obs.emitShatterEffect(this.renderer);
        this.audio?.playGlassShatter?.();
      }
    }

    // 4. Ray reflection & optics pass
    this.#runOptics();

    // 5. Receivers update
    let activatedCount = 0;
    let accuracySum = 0;
    let chargeSum = 0;
    for (const rec of this.receivers) {
      rec.update(dt);
      if (rec.justActivated) {
        this.audio?.playReceiverActivate?.();
        this.renderer?.spawnParticles(rec.x, rec.y, {
          count: 20,
          color: '#34d399',
          speedMin: 50,
          speedMax: 190,
          life: 0.75,
          gravity: 40,
        });
      }
      if (rec.activated) activatedCount += 1;
      accuracySum += rec.alignmentAccuracy;
      chargeSum += rec.charge;
    }

    // 6. Token physics & protection
    const lostNow = stepTokenPhysics({
      tokens: this.tokens,
      platforms: this.platforms,
      obstacles: this.obstacles,
      reflectors: this.reflectors,
      windForce: this.wind.getCurrentForce(),
      dt,
      worldHeight: LOGICAL_HEIGHT,
    });
    for (const lost of lostNow) {
      this.renderer?.spawnParticles(lost.x, LOGICAL_HEIGHT - 12, {
        count: 16,
        color: '#f87171',
        speedMin: 40,
        speedMax: 170,
        life: 0.65,
        gravity: 220,
      });
    }

    const aliveCount = this.tokens.filter((t) => t.alive).length;

    // 7. Sync metrics
    this.state.receiversActivated = activatedCount;
    this.state.receiverProgressAvg =
      this.receivers.length > 0 ? chargeSum / this.receivers.length : 0;
    this.state.alignmentQuality =
      this.receivers.length > 0 ? accuracySum / this.receivers.length : 1;
    this.state.tokensAlive = aliveCount;
    this.state.currentScore = this.state.computeLevelScore().total;

    this.#updateHUD();

    // 8. Win / Lose checks
    if (aliveCount < this.state.minTokensRequired) {
      this.#triggerGameOver('Too many lightweight energy tokens fell from the ledges.');
      return;
    }

    if (this.state.timeRemaining <= 0) {
      this.#triggerGameOver('Time expired before all solar receivers converged.');
      return;
    }

    if (this.receivers.length > 0 && activatedCount === this.receivers.length) {
      this.#triggerVictory();
    }
  }

  #triggerVictory() {
    const breakdown = this.state.computeLevelScore();
    this.state.lastBreakdown = breakdown;
    this.audio?.playLevelComplete?.();

    const lvlId = this.levelConfig.id;
    if (!this.progress.completedLevels.includes(lvlId)) {
      this.progress.completedLevels.push(lvlId);
    }
    const prevBest = this.progress.bestScores[lvlId] || 0;
    if (breakdown.total > prevBest) {
      this.progress.bestScores[lvlId] = breakdown.total;
    }
    this.progress.totalScore = Object.values(this.progress.bestScores).reduce(
      (sum, val) => sum + val,
      0
    );

    const totalLevels = getTotalLevelCount();
    if (lvlId < totalLevels && !this.progress.unlockedLevels.includes(lvlId + 1)) {
      this.progress.unlockedLevels.push(lvlId + 1);
    }

    this.saveStore.save(this.progress);
    this.refreshUI();
    this.hud?.setVisible(false);

    if (lvlId >= totalLevels) {
      this.state.setScreen(SCREEN.FINAL_VICTORY);
      this.screensUI?.showFinalVictory(breakdown, this.progress);
    } else {
      this.state.setScreen(SCREEN.VICTORY);
      this.screensUI?.showVictory(
        this.levelConfig,
        breakdown,
        this.progress.bestScores[lvlId],
        lvlId < totalLevels
      );
    }
  }

  #triggerGameOver(reason) {
    this.state.gameOverReason = reason;
    this.state.setScreen(SCREEN.GAME_OVER);
    this.audio?.playGameOver?.();
    this.hud?.setVisible(false);
    this.screensUI?.showGameOver(this.levelConfig, reason, this.state);
  }

  #updateHUD() {
    this.hud?.update({
      levelConfig: this.levelConfig,
      state: this.state,
      receivers: this.receivers,
      wind: this.wind,
      selectedUnit: this.getSelectedUnit(),
      soundEnabled: this.state.soundEnabled,
    });
  }

  render() {
    if (!this.renderer) return;
    this.renderer.render({
      platforms: this.platforms,
      wind: this.wind,
      obstacles: this.obstacles,
      sources: this.sources,
      beamSegments: this.beamSegments,
      receivers: this.receivers,
      reflectors: this.reflectors,
      tokens: this.tokens,
      tutorialHint: this.levelConfig?.tutorialHint,
      showTutorial: false,
    });
  }
}
