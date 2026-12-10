# Element-Knight (G0450 – Element Knight)

Element Knight game — a complete 2D fantasy action arena game built with **HTML5**, **CSS3**, **Vanilla JavaScript (ES Modules)**, and the **HTML5 Canvas API**.

Master four enchanted elemental weapons across ten progressively challenging medieval arenas. Read each enemy's elemental aura, switch weapons on the fly for **2.0× super-effective bonus damage**, dash through boss shockwaves, and defeat **Aetherion, the Elemental Sovereign**.

---

## Game Features

- **Elemental Weapon Switching**:
  - **1 – Fire Sword**: Deals **2.0×** damage to **Ice** enemies.
  - **2 – Water Blade**: Deals **2.0×** damage to **Fire** & **Earth** enemies.
  - **3 – Earth Hammer**: Deals **2.0×** damage to **Air** enemies (`360°` radial shockwave slam).
  - **4 – Lightning Spear**: Deals **2.0×** damage to **Water** enemies (long-reach piercing thrust).
  - Using a mismatched weapon deals reduced **0.45×** resisted damage.
- **10 Distinct Playable Levels**: Unique layouts, environmental hazards (magma pools, slippery ice sheets, moving cyclones, timed spike traps, telegraphed sky lightning, chaos rifts), multi-wave encounters, mini-bosses, and multi-phase bosses.
- **Responsive Knight Mechanics**: Smooth 8-directional movement, obstacle collision, invincibility frames after taking damage, and `Shift` dash/dodge with cooldown meter.
- **Complete HUD & 8 Game States**: Main Menu, Instructions, 10-Card Level Select, Playing + Live HUD + Boss Health Bar, Pause Menu, Level Completed, Game Over, and Final Victory.
- **Persistent Progress**: LocalStorage saves sequentially unlocked levels, cleared badges, best score per level, total campaign score, and mute preference.
- **Procedural Web Audio SFX**: Synthesized weapon swings, super-effective chimes, dash whoosh, boss phase shifts, and victory fanfare with mute toggle.

---

## Technologies Used

- **HTML5 & HTML5 Canvas API** (`1200×700` single-screen arena)
- **CSS3** (responsive dark-medieval fantasy UI, HUD, and overlays)
- **Vanilla JavaScript (ES Modules)**
- **Web Audio API** (zero-asset procedural audio)
- **Browser LocalStorage API** (persistent progression)
- **Node.js `v22+`** (static dev server, production build validator, and `node --test` suite)

---

## Installation & Running Locally

No external `npm` packages are required.

```bash
# Clone the repository
git clone https://github.com/a4amrithamahesh-sketch/Element-Knight.git
cd Element-Knight

# Start the local development server
npm start
# Open http://127.0.0.1:4173 in your desktop browser
```

### Build & Automated Tests

```bash
# Run automated unit and integration tests
npm test

# Validate all JS modules and build dist/
npm run build
```

---

## Controls

| Input | Action |
| --- | --- |
| `W` / `A` / `S` / `D` or `Arrow Keys` | Move the Knight |
| `1` / `2` / `3` / `4` (or on-screen buttons) | Select Fire Sword / Water Blade / Earth Hammer / Lightning Spear |
| `Space` (or Left Click on arena) | Attack |
| `Shift` | Dash / Dodge (grants brief invincibility) |
| `P` (or `Esc`) | Pause / Resume |
| `R` | Restart current level |

---

## Description of All 10 Levels

1. **Elemental Training Grounds** – Guided training courtyard introducing movement, dashing, and all four elemental weaknesses across two starter waves.
2. **Burning Forest** – Charred pillars, Fire Imps, Flame Knights, and scorching magma floor pools emphasizing the **Water Blade (`2`)**.
3. **Frozen Kingdom** – Ice Sprites, Frost Golems, and wide slippery ice floor zones requiring momentum control and the **Fire Sword (`1`)**.
4. **Storm Valley** – Agile Air Sylphs and Water Serpents amidst patrolling cyclone hazards, demanding rapid switching between **Earth Hammer (`3`)** and **Lightning Spear (`4`)**.
5. **Earth Guardian Arena** – Heavy boulder-throwing Earth Golems and the **Earth Guardian** mini-boss in a pillar-ringed coliseum.
6. **Elemental Dungeon** – Corridor walls, limited safe alcoves, cycling spike traps, and all four elemental enemy types.
7. **Thunder Fortress** – Fast Storm Assassins and Volt Sentinels paired with telegraphed sky lightning strikes and moving storms.
8. **Chaos Battlefield** – Three escalating survival waves, Chaos Rifts, and the elemental-shifting **Chaos Warlord** mini-boss.
9. **Elemental Dragon's Lair** – Confront **Pyroclast Dragon**, a 3-phase boss shifting between Ice, Fire, and Air weaknesses with breath fans and radial novas.
10. **Ultimate Element Knight** – Final multi-wave trial culminating in **Aetherion, the Elemental Sovereign**, a 4-phase final boss commanding all four elements, triggering the Final Victory celebration.

---

## Screenshots

- **Main Menu**: `assets/screenshots/01-main-menu.png`
- **Level Selection**: `assets/screenshots/02-level-select.png`
- **Gameplay (Level 1 / Level 5 / Level 9 / Level 10)**:
  - `assets/screenshots/03-gameplay-level-1.png`
  - `assets/screenshots/03-gameplay-level-5.png`
  - `assets/screenshots/03-gameplay-level-9.png`
  - `assets/screenshots/03-gameplay-level-10.png`
- **Final Victory**: `assets/screenshots/04-final-victory.png`

---

## GitHub Repository

- **Game ID:** `G0450`
- **Repository:** https://github.com/a4amrithamahesh-sketch/Element-Knight
