# PROJECT ZERO

Offline HTML5 + Three.js FPS prototype for Android and PC. It runs locally after extracting the ZIP and does not require a game server or CDN.

## Install
1. Download and extract the repository ZIP.
2. Open the root `index.html`.
3. Choose the extracted PROJECT ZERO folder.
4. Wait for loading, then press PLAY.

## Structure
- `Engine/` — runtime, player systems, styles, game settings and local Three.js.
- `Maps/BasePlate/` — BasePlate map definition and map-specific assets.
- `Content/Weapons/` — weapons grouped by category, with each weapon's config and V/P/W model placeholders together.
- `CUSTOM/Weapons/TT_Default_Knife/` — custom knife models and preview.
- `index.html` — offline folder picker and launcher.

## Current prototype
BasePlate is 48 × 48 with concrete floor, grid, boundary, fog and lighting. Its settings are read from `Maps/BasePlate/map.json`. Desktop and mobile movement/look controls, jump, reset and fullscreen are implemented. Shooting, recoil, enemies, rounds and multiplayer are not implemented yet.

The weapon registry contains 35 TODO entries. Placeholders are not actual weapon models. Game simulation settings target 100 Hz with subtick disabled.

## Asset organization rule
Each map, weapon, player or other object owns its own folder. Keep its configuration and all related assets together instead of scattering them into global model, sound, texture or animation folders.
