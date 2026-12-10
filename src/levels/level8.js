export const level8 = {
  id: 8,
  name: 'Chaos Battlefield',
  theme: 'chaos',
  shortDesc: 'Survive three chaotic waves and defeat the elemental-shifting Chaos Warlord.',
  introBanner: 'Chaos Battlefield: 3 Waves incoming! Watch Chaos Rifts and adapt to the Warlord!',
  startingWeapon: 'fire',
  spawn: { x: 600, y: 340 },
  obstacles: [
    { x: 260, y: 270, w: 54, h: 140 },
    { x: 886, y: 270, w: 54, h: 140 },
  ],
  zones: [],
  hazards: [
    { type: 'chaos_rift', x: 410, y: 155, radius: 42, damage: 13 },
    { type: 'chaos_rift', x: 790, y: 525, radius: 42, damage: 13 },
  ],
  enemies: [
    { type: 'flame_knight', x: 140, y: 160 },
    { type: 'frost_golem', x: 1050, y: 160 },
    { type: 'air_sylph', x: 140, y: 520 },
    { type: 'water_serpent', x: 1050, y: 520 },
  ],
  waves: [
    {
      banner: 'Wave 2: Chaos Vanguard strikes from every flank!',
      enemies: [
        { type: 'storm_assassin', x: 150, y: 340 },
        { type: 'volt_sentinel', x: 1050, y: 340 },
        { type: 'earth_golem', x: 600, y: 120 },
        { type: 'frost_golem', x: 600, y: 550 },
      ],
    },
    {
      banner: 'MINI-BOSS: Chaos Warlord enters! Watch its shifting element!',
      enemies: [
        { type: 'chaos_warlord', x: 980, y: 340 },
        { type: 'fire_imp', x: 160, y: 160 },
        { type: 'ice_sprite', x: 160, y: 520 },
      ],
    },
  ],
};
