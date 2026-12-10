export const level3 = {
  id: 3,
  name: 'Frozen Kingdom',
  theme: 'frozen',
  shortDesc: 'Melt Ice foes with Fire Sword across slippery frozen ice sheets.',
  introBanner: 'Frozen Kingdom: Press 1 for Fire Sword! Watch your footing on slippery Ice Floors!',
  startingWeapon: 'fire',
  spawn: { x: 160, y: 340 },
  obstacles: [
    { x: 460, y: 120, w: 70, h: 90 },
    { x: 460, y: 470, w: 70, h: 90 },
    { x: 820, y: 280, w: 56, h: 120 },
  ],
  zones: [
    { type: 'ice', x: 260, y: 150, w: 480, h: 380, label: 'SLIPPERY ICE' },
  ],
  hazards: [],
  enemies: [
    { type: 'ice_sprite', x: 560, y: 200 },
    { type: 'ice_sprite', x: 560, y: 460 },
    { type: 'frost_golem', x: 960, y: 250 },
    { type: 'frost_golem', x: 960, y: 430 },
  ],
  waves: [
    {
      banner: 'Wave 2: Frost Golems advance across the glacier!',
      enemies: [
        { type: 'frost_golem', x: 940, y: 170 },
        { type: 'frost_golem', x: 940, y: 500 },
        { type: 'ice_sprite', x: 700, y: 160 },
        { type: 'ice_sprite', x: 700, y: 520 },
      ],
    },
  ],
};
