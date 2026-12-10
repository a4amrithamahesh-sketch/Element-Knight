export const ELEMENT_COLORS = {
  fire: '#ff6b35',
  water: '#38bdf8',
  earth: '#a3e635',
  lightning: '#facc15',
  ice: '#7dd3fc',
  air: '#c4b5fd',
  chaos: '#f43f5e',
};

export const WEAPONS = {
  fire: {
    id: 'fire',
    key: '1',
    name: 'Fire Sword',
    strongAgainst: ['ice'],
    baseDamage: 26,
    cooldown: 0.26,
    range: 88,
    arc: Math.PI * 0.78,
    shape: 'slash',
    knockback: 190,
    color: '#ff6b35',
    shortHint: 'Strong vs Ice',
  },
  water: {
    id: 'water',
    key: '2',
    name: 'Water Blade',
    strongAgainst: ['fire', 'earth'],
    baseDamage: 25,
    cooldown: 0.28,
    range: 94,
    arc: Math.PI * 0.9,
    shape: 'slash',
    knockback: 210,
    color: '#38bdf8',
    shortHint: 'Strong vs Fire / Earth',
  },
  earth: {
    id: 'earth',
    key: '3',
    name: 'Earth Hammer',
    strongAgainst: ['air'],
    baseDamage: 34,
    cooldown: 0.42,
    range: 92,
    arc: Math.PI * 2,
    shape: 'slam',
    knockback: 310,
    color: '#a3e635',
    shortHint: 'Strong vs Air (360° Slam)',
  },
  lightning: {
    id: 'lightning',
    key: '4',
    name: 'Lightning Spear',
    strongAgainst: ['water'],
    baseDamage: 24,
    cooldown: 0.22,
    range: 134,
    arc: Math.PI * 0.36,
    shape: 'thrust',
    knockback: 165,
    color: '#facc15',
    shortHint: 'Strong vs Water (Long Reach)',
  },
};

export function getWeapon(weaponId) {
  return WEAPONS[weaponId] || WEAPONS.fire;
}

export function calculateElementalDamage(weaponId, enemy) {
  const weapon = getWeapon(weaponId);
  const weakness = enemy.weakness;

  let multiplier = 0.45;
  let effectiveness = 'resisted';

  if (weakness === weapon.id || weapon.strongAgainst.includes(enemy.element)) {
    multiplier = 2.0;
    effectiveness = 'super';
  } else if (enemy.neutralTo?.includes(weapon.id)) {
    multiplier = 1.0;
    effectiveness = 'neutral';
  }

  const damage = Math.max(4, Math.round(weapon.baseDamage * multiplier));
  return { damage, multiplier, effectiveness };
}
