export const level5 = {
  id: 5,
  name: 'Earth Guardian Arena',
  theme: 'earth',
  shortDesc: 'Endure heavy boulder barrages and defeat the Earth Guardian mini-boss.',
  introBanner: 'Earth Guardian Arena: Use Water Blade (2) to erode Earth Golems & Mini-Boss!',
  startingWeapon: 'water',
  spawn: { x: 170, y: 340 },
  obstacles: [
    { x: 340, y: 150, w: 68, h: 68 },
    { x: 340, y: 450, w: 68, h: 68 },
    { x: 780, y: 150, w: 68, h: 68 },
    { x: 780, y: 450, w: 68, h: 68 },
  ],
  zones: [],
  hazards: [],
  enemies: [
    { type: 'earth_golem', x: 640, y: 210 },
    { type: 'earth_golem', x: 640, y: 470 },
    { type: 'air_sylph', x: 960, y: 340 },
  ],
  waves: [
    {
      banner: 'MINI-BOSS: The Earth Guardian enters the Coliseum!',
      enemies: [
        { type: 'earth_guardian', x: 950, y: 340 },
        { type: 'earth_golem', x: 920, y: 160 },
      ],
    },
  ],
};
