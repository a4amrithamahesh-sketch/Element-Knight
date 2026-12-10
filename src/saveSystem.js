export const SAVE_STORAGE_KEY = 'obsidian_catoptric_g1379_save_v1';

export function createDefaultProgress() {
  return {
    unlockedLevels: [1],
    completedLevels: [],
    bestScores: {},
    totalScore: 0,
    soundEnabled: true,
  };
}

/**
 * Persists unlocked levels, completions, best scores, total score, and audio preference.
 */
export class SaveSystem {
  constructor(storage = typeof window !== 'undefined' ? window.localStorage : null, key = SAVE_STORAGE_KEY) {
    this.storage = storage;
    this.key = key;
    this.memoryFallback = createDefaultProgress();
  }

  load() {
    if (!this.storage) {
      return this.#sanitize(this.memoryFallback);
    }

    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return createDefaultProgress();
      const parsed = JSON.parse(raw);
      return this.#sanitize(parsed);
    } catch {
      return createDefaultProgress();
    }
  }

  save(progress) {
    const clean = this.#sanitize(progress);
    this.memoryFallback = clean;
    if (!this.storage) return clean;

    try {
      this.storage.setItem(this.key, JSON.stringify(clean));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
    return clean;
  }

  reset() {
    const fresh = createDefaultProgress();
    this.memoryFallback = fresh;
    if (this.storage) {
      try {
        this.storage.removeItem(this.key);
      } catch {
        // Ignore
      }
    }
    return fresh;
  }

  #sanitize(raw) {
    const base = createDefaultProgress();
    if (!raw || typeof raw !== 'object') return base;

    const unlocked = Array.isArray(raw.unlockedLevels)
      ? raw.unlockedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 10)
      : [1];
    if (!unlocked.includes(1)) unlocked.unshift(1);

    const completed = Array.isArray(raw.completedLevels)
      ? raw.completedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 10)
      : [];

    const bestScores = {};
    if (raw.bestScores && typeof raw.bestScores === 'object') {
      for (const [k, v] of Object.entries(raw.bestScores)) {
        const id = Number(k);
        if (Number.isInteger(id) && id >= 1 && id <= 10 && Number.isFinite(v) && v >= 0) {
          bestScores[id] = Math.round(v);
        }
      }
    }

    const totalScore = Object.values(bestScores).reduce((sum, val) => sum + val, 0);

    return {
      unlockedLevels: [...new Set(unlocked)].sort((a, b) => a - b),
      completedLevels: [...new Set(completed)].sort((a, b) => a - b),
      bestScores,
      totalScore,
      soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    };
  }
}
