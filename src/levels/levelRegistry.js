import { level1 } from './level1.js';
import { level2 } from './level2.js';
import { level3 } from './level3.js';

export const LEVELS = [level1, level2, level3];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === id) || LEVELS[0];
}
