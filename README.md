# G1379 – Obsidian Catoptric

A 2D volcanic-glass optics puzzle game built with **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript (ES Modules)**.

Navigate ten progressively challenging obsidian quarries by tilting parabolic vitric reflectors to concentrate golden sunlight beams onto solar receivers—while protecting lightweight energy tokens from periodic wind gusts and dodging shattering volcanic cleavage planes.

---

## Gameplay Objective

- **Tilt Parabolic Reflectors** to redirect sunlight beams using real surface-normal reflection geometry.
- **Energize Solar Receivers** simultaneously within their directional aperture and angle tolerance cones.
- **Protect Energy Tokens** from periodic wind gusts using movable **Wind Guards** and intact obsidian shelters so tokens do not fall off quarry ledges.
- **Manage Cleavage Planes & Moving Slabs** by routing beams safely around fragile wind shields or intentionally overheating blocking glass barriers.

---

## Features

- **10 Distinct Playable Levels** introducing new mechanics, splitters, moving slabs, periodic glass breakage, and dual-sun convergence networks.
- **Real 2D Catoptric Optics Engine**: Parabolic ray-surface intersection, surface-normal reflection, back-face absorption, and half-silvered vitric beam splitters.
- **Dynamic Wind & Token Physics**: Calm, warning, and active gust phases with leeward wind-shadow occlusion behind guards and barriers.
- **Fragile Volcanic Cleavage Planes**: Heat-fracturing and periodic seismic shattering with crack warnings and particle shard bursts.
- **8 Complete Game Screens**: Main Menu, Field Manual / Instructions, 10-Card Level Selection, Gameplay + HUD, Pause Menu, Level Completed, Game Over, and Final Victory.
- **LocalStorage Persistence**: Automatically saves unlocked levels, completion badges, best scores per level, total score, and sound preferences—with a confirmation-guarded progress reset.
- **Procedural Web Audio SFX**: Synthesized mirror clicks, beam shimmer, receiver chimes, wind sweeps, glass shatters, and victory fanfare (with full mute toggle).

---

## Controls

| Input | Action |
| --- | --- |
| `←` / `→` | Rotate selected reflector or slide selected wind guard |
| `↑` / `↓` | Select next / previous reflector or wind guard |
| `Shift` + `←` / `→` | Precision fine-tuning adjustment |
| **Mouse Click** | Select any reflector or wind guard |
| **Mouse Drag** | Aim reflector normal toward cursor or slide guard along track |
| `Space` | Pause or resume gameplay |
| `R` | Restart current level |
| `Esc` | Return to Level Selection |

---

## Levels Overview

1. **Sunlit Quarry** – Guided tutorial teaching parabolic reflector rotation with 1 sun source and 1 receiver.
2. **Twin Reflection** – Introduces vitric beam splitters, dual receivers, and mild wind gusts with a movable guard.
3. **Shattered Passage** – Three reflectors and fragile cleavage planes: break through `CL1` while avoiding shattering `CL2`.
4. **Windward Ledge** – Narrow platforms, two lightweight tokens, stronger gusts, and dual movable wind guards.
5. **Prism Quarry** – Four reflectors and three precision receivers with tighter `±20°` apertures.
6. **Obsidian Maze** – Moving quarry slabs, walled chambers, and cross-corridor beam routing.
7. **Shattering Storm** – Alternating wind gales and periodic seismic cleavage breakage guarding three tokens.
8. **Solar Convergence** – Dual sunlight emitters and five reflectors forming an interlocking optical network.
9. **Volcanic Tempest** – High gales, cleavage breaching, moving hazards, and three simultaneous receivers.
10. **Grand Obsidian Masterpiece** – Timed final challenge combining dual emitters, splitters, five reflectors, four receivers, moving slabs, shattering cleavage, and three tokens.

---

## Technology Stack

- **HTML5** & **HTML5 Canvas API** (`1200×700` logical coordinate stage with HiDPI scaling)
- **CSS3** (responsive volcanic-glass HUD and modal overlays)
- **Vanilla JavaScript (ES Modules)**
- **Web Audio API** (procedural SFX)
- **Browser LocalStorage** (save persistence)
- **Node.js `v22+`** (zero-dependency test runner, production build validator, and local dev server)

---

## Installation & Running Locally

No external `npm` dependencies are required.

```bash
# Clone the repository (after pushing to GitHub)
git clone <repository-url>
cd obsidian-catoptric

# Start the local development server
npm start
# Open http://127.0.0.1:4173 in your browser
```

---

## Build & Testing

```bash
# Run automated unit, physics, optics, save-system, and 10-level solvability tests
npm test

# Validate all JS modules and generate production bundle in dist/
npm run build
```

---

## Screenshots

- Main Menu: `assets/screenshots/01-main-menu.png`
- Level Selection: `assets/screenshots/02-level-select.png`
- Gameplay (Level 1 / Level 7 / Level 10): `assets/screenshots/03-gameplay-level-1.png`, `assets/screenshots/03-gameplay-level-7.png`, `assets/screenshots/03-gameplay-level-10.png`
- Final Victory: `assets/screenshots/04-final-victory.png`

---

## GitHub Repository

- **Game ID:** `G1379`
- **Repository:** *(To be linked upon GitHub push)*
