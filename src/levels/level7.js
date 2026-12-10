export const level7 = {
  id: 7,
  name: 'Thunder Fortress',
  theme: 'thunder',
  shortDesc: 'Outmaneuver swift Storm Assassins amidst periodic sky lightning strikes.',
  introBanner: 'Thunder Fortress: Watch yellow lightning rings! Use Earth Hammer (3) & Lightning Spear (4)!',
  startingWeapon: 'lightning',
  lightningInterval: 2.4,
  spawn: { x: 180, y: 340 },
  obstacles: [
    { x: 410, y: 210, w: 60, h: 60 },
    { x: 410, y: 410, w: 60, h: 60 },
    { x: 740, y: 210, w: 60, h: 60 },
    { x: 740, y: 410, w: 60, h: 60 },
  ],
  zones: [],
  hazards: [
    { type: 'cyclone', x: 590, y: 150, radius: 34, vx: 0, vy: 165, damage: 13 },
    { type: 'cyclone', x: 640, y: 520, radius: 34, vx: 155, vy: 0, damage: 13 },
  ],
  enemies: [
    { type: 'storm_assassin', x: 920, y: 190, maxHp: 120, attackCooldown: 1.45 },
    { type: 'storm_assassin', x: 920, y: 480, maxHp: 120, attackCooldown: 1.45 },
    { type: 'volt_sentinel', x: 1020, y: 340, maxHp: 145, attackCooldown: 1.5 },
  ],
  waves: [
    {
      banner: 'Wave 2: Citadel Guard charges at full velocity!',
      enemies: [
        { type: 'storm_assassin', x: 980, y: 150, maxHp: 125, speed: 192, attackCooldown: 1.35 },
        { type: 'volt_sentinel', x: 980, y: 340, maxHp: 155, attackCooldown: 1.45 },
        { type: 'volt_sentinel', x: 980, y: 520, maxHp: 155, attackCooldown: 1.45 },
        { type: 'flame_knight', x: 620, y: 120, maxHp: 145, attackCooldown: 1.9 },
      ],
    },
  ],
};
