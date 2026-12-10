export const SCREEN = Object.freeze({
  MENU: 'menu',
  INSTRUCTIONS: 'instructions',
  LEVEL_SELECT: 'levels',
  PLAYING: 'playing',
  PAUSED: 'paused',
  VICTORY: 'victory',
  GAME_OVER: 'gameover',
  FINAL_VICTORY: 'final',
});

/**
 * Central mutable state container for Obsidian Catoptric screens and active run metrics.
 */
export class GameState {
  constructor() {
    this.screen = SCREEN.MENU;
    this.previousScreen = SCREEN.MENU;
    this.currentLevelId = 1;
    this.soundEnabled = true;

    this.timeLimit = 120;
    this.timeRemaining = 120;
    this.elapsedTime = 0;

    this.selectedIndex = 0;
    this.tokensTotal = 0;
    this.tokensAlive = 0;
    this.minTokensRequired = 0;

    this.receiversTotal = 0;
    this.receiversActivated = 0;
    this.receiverProgressAvg = 0;
    this.alignmentQuality = 1;

    this.currentScore = 0;
    this.lastBreakdown = null;
    this.gameOverReason = '';
  }

  setScreen(nextScreen) {
    if (this.screen !== nextScreen) {
      this.previousScreen = this.screen;
      this.screen = nextScreen;
    }
  }

  startLevelRun(levelConfig) {
    this.currentLevelId = levelConfig.id;
    this.timeLimit = levelConfig.timeLimit ?? 150;
    this.timeRemaining = this.timeLimit;
    this.elapsedTime = 0;
    this.selectedIndex = 0;

    const tokens = levelConfig.tokens || [];
    this.tokensTotal = tokens.length;
    this.tokensAlive = tokens.length;
    this.minTokensRequired = levelConfig.minTokensRequired ?? tokens.length;

    const receivers = levelConfig.receivers || [];
    this.receiversTotal = receivers.length;
    this.receiversActivated = 0;
    this.receiverProgressAvg = 0;
    this.alignmentQuality = 1;

    this.currentScore = 0;
    this.lastBreakdown = null;
    this.gameOverReason = '';
    this.setScreen(SCREEN.PLAYING);
  }

  computeLevelScore() {
    const base = 1000 + this.currentLevelId * 200;
    const timeBonus = Math.max(0, Math.round(this.timeRemaining * 12));
    const accuracyBonus = Math.max(0, Math.round(this.alignmentQuality * 500));
    const tokenBonus = this.tokensAlive * 300;
    const total = base + timeBonus + accuracyBonus + tokenBonus;

    return {
      base,
      timeBonus,
      accuracyBonus,
      tokenBonus,
      total,
      timeUsed: Math.max(0, Math.round(this.elapsedTime)),
    };
  }
}
