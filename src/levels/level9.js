export const level9 = {
  id: 9,
  name: "Elemental Dragon's Lair",
  theme: 'dragon',
  shortDesc: 'Confront the 3-phase Pyroclast Dragon and adapt to its shifting element.',
  introBanner: "Dragon's Lair: Pyroclast Dragon shifts Ice -> Fire -> Air! Read its Boss Bar!",
  startingWeapon: 'fire',
  spawn: { x: 180, y: 340 },
  obstacles: [
    { x: 380, y: 170, w: 62, h: 62 },
    { x: 380, y: 440, w: 62, h: 62 },
    { x: 780, y: 170, w: 62, h: 62 },
    { x: 780, y: 440, w: 62, h: 62 },
  ],
  zones: [],
  hazards: [
    { type: 'fire_pool', x: 600, y: 120, radius: 44, damage: 12 },
    { type: 'fire_pool', x: 600, y: 550, radius: 44, damage: 12 },
  ],
  enemies: [
    { type: 'elemental_dragon', x: 960, y: 340 },
    { type: 'frost_golem', x: 860, y: 160 },
    { type: 'flame_knight', x: 860, y: 510 },
  ],
  waves: [],
};
