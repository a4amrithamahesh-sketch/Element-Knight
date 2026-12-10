export const level6 = {
  id: 6,
  name: 'Elemental Dungeon',
  theme: 'dungeon',
  shortDesc: 'All four elemental foes amidst spike traps, corridors, and tight safe zones.',
  introBanner: 'Elemental Dungeon: All 4 elements! Watch spike traps & switch weapons quickly!',
  startingWeapon: 'fire',
  spawn: { x: 140, y: 340 },
  obstacles: [
    { x: 300, y: 90, w: 38, h: 175 },
    { x: 300, y: 410, w: 38, h: 175 },
    { x: 590, y: 210, w: 42, h: 250 },
    { x: 870, y: 90, w: 38, h: 175 },
    { x: 870, y: 410, w: 38, h: 175 },
  ],
  zones: [
    { type: 'safe', x: 95, y: 275, w: 120, h: 130, label: 'SAFE ALCOVE' },
    { type: 'safe', x: 1005, y: 275, w: 115, h: 130, label: 'SAFE ALCOVE' },
  ],
  hazards: [
    { type: 'spike_trap', x: 455, y: 185, w: 110, h: 70, cycle: 3.2, activeDuration: 1.35, offset: 0, damage: 13 },
    { type: 'spike_trap', x: 455, y: 485, w: 110, h: 70, cycle: 3.2, activeDuration: 1.35, offset: 1.6, damage: 13 },
    { type: 'spike_trap', x: 745, y: 185, w: 110, h: 70, cycle: 3.2, activeDuration: 1.35, offset: 1.6, damage: 13 },
    { type: 'spike_trap', x: 745, y: 485, w: 110, h: 70, cycle: 3.2, activeDuration: 1.35, offset: 0, damage: 13 },
  ],
  enemies: [
    { type: 'frost_golem', x: 470, y: 335 },
    { type: 'flame_knight', x: 740, y: 335 },
    { type: 'air_sylph', x: 960, y: 170 },
    { type: 'water_serpent', x: 960, y: 500 },
  ],
  waves: [
    {
      banner: 'Wave 2: Dungeon Wardens emerge from the shadows!',
      enemies: [
        { type: 'frost_golem', x: 960, y: 200 },
        { type: 'flame_knight', x: 960, y: 460 },
        { type: 'air_sylph', x: 460, y: 130 },
        { type: 'water_serpent', x: 460, y: 540 },
      ],
    },
  ],
};
