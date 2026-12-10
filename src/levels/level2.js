export const level2 = {
  id: 2,
  name: 'Burning Forest',
  theme: 'forest',
  shortDesc: 'Battle Fire foes with Water Blade while dodging blazing ember pools.',
  introBanner: 'Burning Forest: Press 2 for Water Blade to extinguish Fire enemies! Avoid magma pools!',
  startingWeapon: 'water',
  spawn: { x: 180, y: 340 },
  obstacles: [
    { x: 360, y: 150, w: 60, h: 110 },
    { x: 360, y: 420, w: 60, h: 110 },
    { x: 740, y: 270, w: 70, h: 140 },
  ],
  zones: [],
  hazards: [
    { type: 'fire_pool', x: 520, y: 220, radius: 52, damage: 10 },
    { type: 'fire_pool', x: 520, y: 450, radius: 52, damage: 10 },
    { type: 'fire_pool', x: 920, y: 340, radius: 56, damage: 12 },
  ],
  enemies: [
    { type: 'fire_imp', x: 650, y: 170 },
    { type: 'fire_imp', x: 650, y: 500 },
    { type: 'flame_knight', x: 940, y: 210 },
  ],
  waves: [
    {
      banner: 'Wave 2: Flame Knights surge from the ashes!',
      enemies: [
        { type: 'flame_knight', x: 980, y: 190 },
        { type: 'flame_knight', x: 980, y: 480 },
        { type: 'fire_imp', x: 860, y: 340 },
      ],
    },
  ],
};
