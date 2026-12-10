export const level10 = {
  id: 10,
  name: 'Ultimate Element Knight',
  theme: 'sovereign',
  shortDesc: 'Final showdown against all four elements and Aetherion, the Elemental Sovereign.',
  introBanner: 'FINAL TRIAL: Defeat all 4 Elemental Elites, then vanquish Aetherion!',
  startingWeapon: 'fire',
  lightningInterval: 3.1,
  spawn: { x: 170, y: 340 },
  obstacles: [
    { x: 370, y: 170, w: 60, h: 60 },
    { x: 370, y: 450, w: 60, h: 60 },
    { x: 770, y: 170, w: 60, h: 60 },
    { x: 770, y: 450, w: 60, h: 60 },
  ],
  zones: [
    { type: 'ice', x: 500, y: 240, w: 200, h: 200, label: 'AETHER RINK' },
  ],
  hazards: [
    { type: 'cyclone', x: 520, y: 140, radius: 32, vx: 135, vy: 0, damage: 13 },
    { type: 'cyclone', x: 680, y: 540, radius: 32, vx: -135, vy: 0, damage: 13 },
  ],
  enemies: [
    { type: 'frost_golem', x: 920, y: 150 },
    { type: 'flame_knight', x: 920, y: 520 },
    { type: 'storm_assassin', x: 1020, y: 250 },
    { type: 'volt_sentinel', x: 1020, y: 430 },
  ],
  waves: [
    {
      banner: 'FINAL BOSS: Aetherion, the Elemental Sovereign awakens! 4 Phases!',
      enemies: [
        { type: 'elemental_sovereign', x: 960, y: 340 },
      ],
    },
  ],
};
