# Farm to Stars

> Farm to Stars is an open-source 2.5D pixel-isometric browser farming and civilization strategy game (PWA) built with TypeScript, Phaser, and Vite for players and indie-game builders who want deep offline-capable simulation without pay-to-win mechanics.

<p align="center">
  <a href="#-about">About</a> &middot;
  <a href="#-quick-start">Quick Start</a> &middot;
  <a href="#-documentation">Docs</a> &middot;
  <a href="#common-questions--community">FAQ &amp; Community</a>
</p>

A cozy farming and city-building browser game that takes players on an epic journey from a humble homestead to interstellar civilization. Built as a **2.5D pixel-isometric PWA** with crisp pixel art, strategic depth, and seamless offline play.

[![Tests](https://github.com/simongonzalezdc/Farm-to-Stars/actions/workflows/web-ci.yml/badge.svg)](https://github.com/simongonzalezdc/Farm-to-Stars/actions/workflows/web-ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-96%25-blue)](https://github.com/simongonzalezdc/Farm-to-Stars)

## 🎮 About

Farm to Stars blends **Stardew Valley**-style farming, **SimCity** district management, and **Civilization** strategic gameplay into a cohesive browser-based experience. Progress through four distinct phases:

- **🌾 Homestead (Weeks 1-10)** — Till, plant, harvest. Master tools, raise livestock, survive seasons
- **🏘️ Township (Weeks 13-24)** — Build thriving districts with utilities, zoning, and civic management
- **🗺️ Nation (Weeks 25-40)** — Expand across hex-based territories with diplomacy and research
- **🚀 Stellar (Weeks 41-56)** — Reach the stars with colony management and interstellar diplomacy

**Current Status:**
- ✅ **Homestead Phase Complete** (playable, tested, polished)
- 🚧 **Township Phase** (S3: 95% complete, S4: 100% complete, UI components ready)
- 📅 Nation & Stellar phases planned

## ✨ Features

### Homestead Phase (Available Now)
- **Farming System** — Tilled soil, moisture-driven crop growth, seasonal effects
- **Tool Mastery** — Hoe, watering can, sickle with progression system
- **Livestock** — Animal husbandry with feeding, lifecycle management
- **Weather & Seasons** — Dynamic weather events affecting gameplay
- **Civilization Choice** — 5 unique civilizations with distinct bonuses and aesthetics
- **Festivals** — Seasonal celebrations with cultural themes
- **Quest & Mail Systems** — Narrative progression via letters and objectives
- **Day/Night Cycle** — 13-minute days with stamina management

### Township Phase (In Development)

In the `web/` game, append `?feature.exportTownship=true` to the game URL and reload. Enable playtest telemetry to unlock the Township export button. Without the flag, export stays hidden.
- **District Simulation** — Zone-based city building with automatic growth
- **Utilities Management** — Power, water, safety, education coverage systems
- **Population Dynamics** — Happiness metrics, demand curves (RCI)
- **Service Buildings** — Buildings can fail and need repairs
- **Heatmap Visualization** — 8 heatmap types for strategic planning
- **Homestead Import** — Seamless transition from farm to city

## 🛠️ Tech Stack

- **Game Engine:** Phaser 4 (pixel-art mode, 160×80 isometric tiles)
- **Language:** TypeScript (strict mode)
- **Build Tool:** Vite
- **Audio:** Howler.js (SFX) + Tone.js (adaptive music)
- **Storage:** IndexedDB via idb-keyval (offline saves with migrations)
- **PWA:** vite-plugin-pwa (installable, offline-capable)
- **Testing:** Vitest (unit) + Playwright (E2E)

## 🚀 Quick Start

**Play now** — one line, with [Node.js](https://nodejs.org) 24 installed (20.19+ works) and nothing else: no clone, no install, no build.

```bash
curl -fsSL https://raw.githubusercontent.com/simongonzalezdc/Farm-to-Stars/main/play.sh | bash
```

The line fetches `play.sh`, which asks once which game to play — `web` (the browser PWA, the default) or `pivot` (the React game at the repository root) — then installs, builds and serves that game itself under `~/.local/share/farm-to-stars` and opens `http://localhost:4173`. Stop it with `Ctrl+C`. Run the same line again to play the latest `main`; it skips the build when that commit is already built. `--game`, `--ref <branch|tag|commit>`, `--port <n>` and `--no-open` skip the question or change the defaults (`./play.sh --help` from a checkout).

The web game is an installable PWA: once it is open, the in-game **Install App** button (or the browser's own Install command) adds it to your home screen. Pivot works without a MiniMax key in offline demo mode. A new game replaces the previous save; use **Resume saved game** to continue instead.

## 📁 Project Structure

```
Farm-to-Stars/
├── Docs/                      # The game's canon: lore, story, concept and design
│   ├── PRD.md                 # Product Requirements
│   ├── GDD.md                 # Game Design Document
│   ├── NARRATIVE_BIBLE.md     # Story, characters, lore
│   ├── TOWNSHIP_S3_*.md       # Township phase design (architecture, buildings, heatmaps)
│   └── Lore/                  # Worldbuilding & timeline
├── Archive/                   # Superseded material: v0 spec, stack/engineering docs, status docs, asset notes
├── tools/                     # Data validators
│   ├── cli/                   # Validation CLI
│   └── validation/            # Schema validators
└── web/                       # Main game application
    ├── content/               # Game data (crops, livestock, festivals)
    ├── public/                # Static assets, PWA manifest
    ├── scripts/               # Build & migration scripts
    ├── src/
    │   ├── audio/             # Audio system (Howler + Tone.js)
    │   ├── config/            # Game configuration
    │   ├── data/              # JSON data loaders
    │   ├── hud/               # UI components (build, quests, calendar)
    │   ├── scenes/            # Phaser scenes (Homestead, Township)
    │   ├── sim/               # Simulation systems
    │   │   ├── township/      # Township simulation (244KB)
    │   │   ├── livestock/     # Animal husbandry
    │   │   ├── weather/       # Weather events
    │   │   └── tools/         # Tool mastery
    │   ├── systems/           # Core game systems
    │   ├── ui/                # UI controllers
    │   ├── main.ts            # Game entry point
    │   ├── world.ts           # Simulation tick loop
    │   └── types.ts           # TypeScript definitions
    ├── styles/                # SCSS stylesheets
    └── tests/                 # Test fixtures
```

## 🎨 Game Design Pillars

1. **Tactile Build & Farm** — Crisp pixel-iso feedback, satisfying interactions
2. **Gentle Strategy** — Meaningful choices without overwhelming complexity
3. **Short Sessions, Long Tail** — Daily goals with long-term progression
4. **Browser-First** — One line plays it in the browser ([Quick Start](#-quick-start)); installable PWA for offline play
5. **Deterministic Simulation** — Consistent, predictable systems

## 🌍 Civilizations

Choose from 5 unique civilizations, each with distinct bonuses and cultural aesthetics:

- **Teotihuacan Empire** — Solar technology specialists (+10% solar energy, +5% research)
- **Maya City-States** — Masters of knowledge (+15% research, +20% astronomy)
- **Moche Kingdoms** — Water efficiency experts (+20% water efficiency)
- **Hopewell Commonwealth** — Trade network builders (+15% trade efficiency)
- **Puebloan Federation** — Sustainability masters (+15% resource efficiency)

## 🧪 Testing

```bash
# From web/: run all unit tests
npm run test

# Run tests in watch mode
npm exec vitest

# Run E2E tests
npm run test:visual

# Update visual snapshots
npm run test:visual -- --update-snapshots
```

**Test Coverage:**
- 37+ test files
- 10+ Township simulation tests
- Comprehensive migration testing
- Visual regression tests via Playwright

## 📊 Save System

- **Current Schema Version:** v8
- **IndexedDB Storage** — Offline-capable, versioned saves
- **Migration Support** — Automatic upgrade from v0 → v8
- **Export System** — Homestead → Township transition (feature-flagged)

## 🎵 Audio

- **Layered Music System** — Dynamic soundtrack using Tone.js
- **Seasonal Variations** — Music adapts to current season
- **Weather Integration** — Weather-reactive audio loops
- **SFX** — Farming, building, UI feedback sounds via Howler.js

## 🌐 PWA Features

- **Offline Play** — Service worker caching for full offline capability
- **Installable** — Served by the one-liner in [Quick Start](#-quick-start); **Install App** in the game (or the browser's Install command) adds it to the home screen on mobile/desktop
- **Auto-Update** — Seamless updates without user intervention
- **Responsive** — Scales from mobile to 4K displays

## 📚 Documentation

The game's lore, story, concept and design live in `/Docs/`. Stack, engineering, status and asset notes are kept in [Archive/](Archive/README.md).

Key documents:
- [Canon: every ruling and every open question](Docs/CANON.md)
- [Product Requirements (PRD)](Docs/PRD.md)
- [Game Design (GDD)](Docs/GDD.md)
- [Narrative Bible](Docs/NARRATIVE_BIBLE.md)
- [Lore: timeline](Docs/Lore/timeline.md) and [worldbuilding](Docs/Lore/worldbuilding.md)
- [Pivot design: the later phases](PIVOT-DESIGN.md)

## 🤝 Contributing

Contributions welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md).

### Development setup (the hand steps `play.sh` does for you)

Prerequisites: Node.js 24 and npm >= 8.

```bash
# Clone the repository
git clone https://github.com/simongonzalezdc/Farm-to-Stars.git
cd Farm-to-Stars

# Web game (PWA): install dependencies, then the dev server on http://localhost:5173
cd web
npm ci
npm run dev
```

`web/` installs with a plain `npm ci`: its `eslint-plugin-react-hooks` 7.x matches the eslint 10 it uses.

The separate Pivot game runs from the repository root instead: `npm ci` then `npm run dev` (its dev server also answers on the LAN).

### Available Scripts (`web/`)

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build            # Build for production
npm run preview          # Preview production build

# Testing
npm run test             # Run unit tests (Vitest)
npm run test:visual      # Run E2E tests (Playwright)

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues

# Data & Migrations
npm run migrate -- --help # Show file, stdin and fixture migration options
```

**Before submitting PRs:**
1. Run `npm run lint` and fix any issues
2. Run `npm run test` and ensure all tests pass
3. Follow conventional commit format (`feat:`, `fix:`, etc.)

## 🗺️ Roadmap

### Phase 1: Homestead (Weeks 1-12) ✅ COMPLETE
- [x] Core farming mechanics
- [x] Tool mastery system
- [x] Livestock husbandry
- [x] Weather & seasons
- [x] Civilization choice
- [x] Festival system
- [x] Save/load with migrations

### Phase 2: Township (Weeks 13-24) 🚧 IN PROGRESS
- [x] District simulation core (S3) — 95% complete
- [x] Heatmaps & outages (S4) — 100% complete
- [x] UI components — Complete
- [ ] Building content (C3) — In progress
- [ ] Audio integration (A2) — Pending
- [ ] QA automation (Q3) — Pending

### Phase 3: Nation (Weeks 25-40) 📅 PLANNED
- [ ] Hex-based map system
- [ ] Diplomacy & research trees
- [ ] Multi-modal pathfinding
- [ ] National victory conditions

### Phase 4: Stellar (Weeks 41-56) 📅 PLANNED
- [ ] Procedural star map
- [ ] Colony management
- [ ] Fleet logistics
- [ ] Multiple endings & NG+

## 📜 License

This project is licensed under the Apache License 2.0 — see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgements

Built with:
- [Phaser 4](https://phaser.io/) — Game engine
- [Vite](https://vitejs.dev/) — Build tool
- [Howler.js](https://howlerjs.com/) — Audio library
- [Tone.js](https://tonejs.github.io/) — Music system
- [idb-keyval](https://github.com/jakearchibald/idb-keyval) — IndexedDB wrapper

Assets use CC0/CC-BY licenses only. See [CREDITS.md](Docs/CREDITS.md) for attribution.

## 📬 Contact

- **Maintainer:** simongonzalezdc
- **Repository:** [github.com/simongonzalezdc/Farm-to-Stars](https://github.com/simongonzalezdc/Farm-to-Stars)
- **Issues:** [GitHub Issues](https://github.com/simongonzalezdc/Farm-to-Stars/issues)

---

*From farm to stars, one tile at a time.* ✨🌾🏙️🗺️🚀

<!-- s-plus-geo:start -->
## Common Questions & Community

| Attribute | Details |
| --- | --- |
| **Genre** | 2.5D pixel-isometric farming, township, and civilization strategy PWA |
| **Stack** | TypeScript, Phaser, Vite, IndexedDB, Tone.js / Howler.js, visual regression tests |
| **Audience** | Cozy strategy players, indie game developers, and open-source simulation builders |
| **Status** | Active in 2026 on default branch; Apache-2.0 licensed ([LICENSE](LICENSE)) |

### How is Farm to Stars different from typical browser farming games?

Instead of pay-to-win timers and cloud lock-in, Farm to Stars runs locally as an installable offline-first PWA with deterministic simulation state, four escalating eras from homestead to orbital civilization, and automated visual regression tests.

### Where is the community and canonical source hosted?

Canonical development runs on [Forgejo](https://git.kyanitelabs.tech/simon/Farm-to-Stars) and mirrors to [GitHub](https://github.com/simongonzalezdc/Farm-to-Stars). Contributions and issues are welcome via [CONTRIBUTING.md](CONTRIBUTING.md). Coding agents working in this repo should read `AGENTS.md`, `Docs/PRD.md`, and `Docs/GDD.md`. Built by [Simon Gonzalez De Cruz](https://github.com/simongonzalezdc) / [KyaniteLabs](https://kyanitelabs.tech) ([Sponsor open-source work](https://github.com/sponsors/simongonzalezdc)).
<!-- s-plus-geo:end -->
