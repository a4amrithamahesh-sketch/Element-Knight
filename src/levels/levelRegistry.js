import { level1 } from './level1.js';

export const LEVELS = [level1];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === id) || LEVELS[0];
}
