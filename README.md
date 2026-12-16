# PROJECT ZERO

Offline HTML5 + Three.js FPS prototype for Android and PC. The project is designed to run locally in the browser after the ZIP has been downloaded; it does not require a game server or a CDN.

## Install and run

1. Download the ZIP from this repository and extract it completely.
2. Open the root `index.html` in a browser.
3. Tap **CHOOSE FILES** and select the extracted PROJECT ZERO folder (the folder containing `index.html`, `scripts`, `styles` and `vendor`).
4. Wait for the local files to load.
5. Tap **PLAY**.

The loader reads selected files into browser memory using object URLs. It does not upload files anywhere. The core loader paths are still `vendor/three.min.js`, `scripts/scene.js`, `scripts/camera.js`, `scripts/controls.js` and `scripts/main.js`.

## Current prototype

- Low-poly concrete baseplate with lighting and a boundary outline.
- Desktop mouse look with pointer lock.
- Mobile touch look, movement joystick and jump button.
- WASD / arrow-key movement and Space to jump on desktop.
- Reset Position and Fullscreen controls.
- No weapon firing, recoil, enemies, round system or multiplayer implemented yet.

## Project structure

- `index.html` — local folder picker and game loader.
- `scripts/` — JavaScript runtime code. `scripts/weapons/README.md` documents the planned weapon modules; they are not implemented yet.
- `styles/main.css` — game interface styles.
- `vendor/` — local third-party libraries and license notices.
- `models/` — GLB model locations. Weapon models use `v_models/`, `p_models/` and `w_models/`.
- `materials/` — model and map textures/materials.
- `sound/` — OGG/audio asset locations, including per-weapon sound naming guidance.
- `animations/` — optional external animation assets; GLB can also contain animation clips.
- `maps/de_mirage/` — map-specific files. Reusable map props belong in `models/map/`.
- `data/game.json` — global simulation settings, currently set to 100 Hz with subtick disabled.
- `data/weapons/` — one JSON configuration template per weapon. All templates set spread to 0; recoil patterns and balance values are intentionally unfinished.
- `assets/` — legacy source assets retained for reference. The existing knife OBJ/MTL files have not yet been converted to the new GLB naming/layout.

## Weapon configuration status

The registry currently contains 35 weapon configuration templates, including AK-47, M4A4, M4A1-S, AWP, pistols, SMGs, shotguns, machine guns and the default knife. These are data placeholders only: they do not mean the weapons are available in-game yet. Weapon models, textures, sounds, animations and runtime recoil/shooting code still need to be created or integrated.

The planned accuracy model is recoil-only: no random spread, with deterministic per-weapon recoil patterns. The actual shooting system has not been implemented yet.
