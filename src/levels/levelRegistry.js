import { level1 } from './level1.js';
import { level2 } from './level2.js';

export const LEVELS = [level1, level2];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === Number(id)) || LEVELS[0];
}

export function getTotalLevelCount() {
  return 10;
}
