export const SAVE_STORAGE_KEY = 'element_knight_g0450_save_v1';

function createDefaultProgress() {
  return {
    unlockedLevel: 1,
    completedLevels: [],
    bestScores: {},
    totalScore: 0,
    muted: false,
  };
}

export class SaveSystem {
  constructor(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
    this.storage = storage;
    this.memoryFallback = null;
    this.progress = this.load();
  }

  load() {
    try {
      const raw = this.storage ? this.storage.getItem(SAVE_STORAGE_KEY) : this.memoryFallback;
      if (!raw) return createDefaultProgress();
      const parsed = JSON.parse(raw);
      const defaults = createDefaultProgress();
      const bestScores = parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {};
      const completedLevels = Array.isArray(parsed.completedLevels)
        ? [...new Set(parsed.completedLevels.map(Number).filter((n) => n >= 1 && n <= 10))]
        : [];
      const unlockedLevel = Math.min(10, Math.max(1, Number(parsed.unlockedLevel) || 1));
      const totalScore = Object.values(bestScores).reduce((sum, v) => sum + (Number(v) || 0), 0);

      return {
        ...defaults,
        unlockedLevel,
        completedLevels,
        bestScores,
        totalScore,
        muted: Boolean(parsed.muted),
      };
    } catch {
      return createDefaultProgress();
    }
  }

  save() {
    this.progress.totalScore = Object.values(this.progress.bestScores).reduce(
      (sum, v) => sum + (Number(v) || 0),
      0
    );
    const serialized = JSON.stringify(this.progress);
    try {
      if (this.storage) {
        this.storage.setItem(SAVE_STORAGE_KEY, serialized);
      } else {
        this.memoryFallback = serialized;
      }
    } catch {
      this.memoryFallback = serialized;
    }
  }

  getProgress() {
    return {
      unlockedLevel: this.progress.unlockedLevel,
      completedLevels: [...this.progress.completedLevels],
      bestScores: { ...this.progress.bestScores },
      totalScore: this.progress.totalScore,
      muted: this.progress.muted,
    };
  }

  recordLevelComplete(levelId, score) {
    const cleanScore = Math.max(0, Math.round(Number(score) || 0));
    if (!this.progress.completedLevels.includes(levelId)) {
      this.progress.completedLevels.push(levelId);
      this.progress.completedLevels.sort((a, b) => a - b);
    }
    const prevBest = Number(this.progress.bestScores[levelId]) || 0;
    if (cleanScore > prevBest) {
      this.progress.bestScores[levelId] = cleanScore;
    }
    if (levelId >= this.progress.unlockedLevel && levelId < 10) {
      this.progress.unlockedLevel = levelId + 1;
    }
    this.save();
    return this.getProgress();
  }

  setMuted(muted) {
    this.progress.muted = Boolean(muted);
    this.save();
  }

  reset() {
    this.progress = createDefaultProgress();
    this.save();
    return this.getProgress();
  }
}
