export const level1 = {
  id: 1,
  title: 'Sunlit Quarry',
  subtitle: 'Guided Tutorial · Basic Parabolic Reflection',
  difficulty: 'Tutorial',
  timeLimit: 180,
  tutorialHint: {
    x: 600,
    y: 625,
    width: 580,
    text: 'Select R1 and tilt with ← / → or mouse drag until the sunbeam hits C1 (-135°).',
  },
  sources: [
    { id: 'S1', x: 140, y: 440, angle: 0, intensity: 1 },
  ],
  reflectors: [
    {
      id: 'R1',
      kind: 'parabolic',
      x: 640,
      y: 440,
      angle: -Math.PI * 0.85,
      length: 90,
      solutionAngle: (-3 * Math.PI) / 4,
    },
  ],
  receivers: [
    {
      id: 'C1',
      x: 640,
      y: 165,
      radius: 26,
      apertureAngle: Math.PI / 2,
      angleTolerance: Math.PI / 4,
    },
  ],
  obstacles: [
    { id: 'O1', kind: 'obsidian', x: 350, y: 120, w: 38, h: 175 },
    { id: 'O2', kind: 'obsidian', x: 860, y: 240, w: 42, h: 220 },
  ],
  platforms: [
    { x: 540, y: 488, w: 200, h: 28, label: 'MOUNT-A' },
  ],
  tokens: [],
  minTokensRequired: 0,
  wind: { enabled: false },
};
