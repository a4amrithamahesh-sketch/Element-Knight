export const level1 = {
  id: 1,
  name: 'Elemental Training Grounds',
  theme: 'courtyard',
  shortDesc: 'Learn movement, dashing, and elemental weapon switching.',
  introBanner: 'Training: WASD/Arrows Move | 1-4 Switch Weapons | Space Attack | Shift Dash',
  startingWeapon: 'fire',
  spawn: { x: 220, y: 340 },
  obstacles: [
    { x: 420, y: 180, w: 46, h: 90 },
    { x: 420, y: 410, w: 46, h: 90 },
  ],
  zones: [
    { type: 'safe', x: 140, y: 270, w: 140, h: 140, label: 'TRAINING PAD' },
  ],
  hazards: [],
  enemies: [
    { type: 'ice_sprite', x: 760, y: 240 },
    { type: 'fire_imp', x: 860, y: 420 },
  ],
  waves: [
    {
      banner: 'Wave 2: Switch to 3 (Earth Hammer) for Air & 4 (Lightning Spear) for Water!',
      enemies: [
        { type: 'air_sylph', x: 880, y: 210 },
        { type: 'water_serpent', x: 880, y: 460 },
      ],
    },
  ],
};
