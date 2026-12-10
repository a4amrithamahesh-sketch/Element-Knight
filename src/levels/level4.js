export const level4 = {
  id: 4,
  name: 'Storm Valley',
  theme: 'storm',
  shortDesc: 'Switch between Earth Hammer (Air) and Lightning Spear (Water) amid cyclones.',
  introBanner: 'Storm Valley: Press 3 Earth Hammer vs Air & 4 Lightning Spear vs Water! Dodge Cyclones!',
  startingWeapon: 'earth',
  spawn: { x: 160, y: 340 },
  obstacles: [
    { x: 560, y: 290, w: 80, h: 100 },
  ],
  zones: [],
  hazards: [
    { type: 'cyclone', x: 420, y: 170, radius: 36, vx: 130, vy: 110, damage: 11 },
    { type: 'cyclone', x: 820, y: 470, radius: 36, vx: -140, vy: -105, damage: 11 },
  ],
  enemies: [
    { type: 'air_sylph', x: 740, y: 180 },
    { type: 'air_sylph', x: 960, y: 240 },
    { type: 'water_serpent', x: 760, y: 480 },
    { type: 'water_serpent', x: 980, y: 420 },
  ],
  waves: [
    {
      banner: 'Wave 2: Gale & Tide converge in the valley!',
      enemies: [
        { type: 'air_sylph', x: 920, y: 150 },
        { type: 'air_sylph', x: 940, y: 520 },
        { type: 'water_serpent', x: 1040, y: 340 },
        { type: 'volt_sentinel', x: 860, y: 340 },
      ],
    },
  ],
};
