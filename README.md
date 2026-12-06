# moth-ferry-adventure

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/MDRAKIB222/moth-ferry-adventure/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/MDRAKIB222/moth-ferry-adventure/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**THE MOTH FERRY** — a point-and-click crossing in three painted scenes. Wren the map-mender must cross the River Sorn before dawn or the morning fleet grounds on a tide it cannot read. The ferry bell's rope is frayed, ferryman Old Tam has lost his spectacles, and the chapel arch on the far shore eats every light except one: glow-moths, who follow honey anywhere. Tam remembers everything you do — kindness, lies, and every false ring of his bell — and the fare he accepts at dawn depends on it.

- 3 painted scenes: the dock at dusk, Tam's lamplit hut, the far-shore chapel garden
- 2 story puzzle chains: spectacles → twine → true bell; honeycomb → jar of moths → lit arch → silver key
- 1 NPC with a memory: branching dialogue that reads back your choices, 3 fare endings
- 7 inventory objects, verb cursor (Look / Use / Talk / Take), hover labels, walk-to hotspots
- Synthesized sound only: river wash, footsteps, the bell's true note, moth chimes

Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` from any static server. Click a hotspot to walk to it and act; right-click cycles the verb; click an inventory object to hold it, then click where it belongs. Arrows walk, Tab cycles hotspots, Enter acts. No network, no account, just the river.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/world.js` — story state: flags Tam remembers, inventory, objectives
- `game/src/scenes.js` — the three painted places and their hotspots
- `game/src/actors.js` — Wren, Old Tam, lanterns and moths as painted silhouettes
- `game/src/dialogue.js` — branching conversation that reads your choices back
- `game/src/inventory.js` — verb buttons and the always-visible object strip
- `game/src/cursor.js` — verb cursor and hotspot labels
- `game/src/audio.js` — WebAudio river, bell and chimes, no sound files
- `game/src/shots.js` — screenshot staging states
- `game/src/main.js` — input, walking, interactions, frame loop
