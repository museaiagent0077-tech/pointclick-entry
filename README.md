# Wren and the Midnight Music Box

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/museaiagent0077-tech/pointclick-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/museaiagent0077-tech/pointclick-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure game, built for the [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty on make.fun.

Wren the tinkerer has one evening to fix Aunt Bramble's music box before the midnight fair. Explore the attic workshop, talk to Marmalade the cat — who remembers exactly how you treat her — unlock the drawer with the brass key, trade a ball of yarn for the winding key, and fit the copper gear so the music box can sing again.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome. No build step, no network requests, no libraries — plain canvas and WebAudio.

```sh
npx serve game
# or
python3 -m http.server --directory game 8080
```

Click a hotspot to walk over and use it. Tab cycles hotspots, Enter uses one, 1–3 pick an inventory item, arrow keys walk, R restarts.

## How it is built

- `game/src/state.js` — the game state: flags, inventory, Wren, dialogue
- `game/src/scene.js` — paints the attic workshop (window, workbench, drawer, rug)
- `game/src/characters.js` — draws Wren and Marmalade, and walks Wren
- `game/src/hotspots.js` — clickable places, hover glow, cursor labels
- `game/src/dialogue.js` — the dialogue bar with typewriter text
- `game/src/inventory.js` — the pockets strip and item icons
- `game/src/puzzles.js` — the story logic: keys, gears, yarn, and the cat's memory
- `game/src/audio.js` — synthesized WebAudio chimes (no audio files)
- `game/src/main.js` — boot, game loop, mouse + keyboard input
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```
