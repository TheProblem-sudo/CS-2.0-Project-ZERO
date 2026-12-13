# PROJECT ZERO

Offline HTML5 + Three.js map prototype for Android and PC. The HTML file is a small loader; game code and the Three.js library stay in separate files.

## Install and run

1. Download the ZIP from this repository and extract it completely.
2. Open the root `index.html` in a browser.
3. Tap **CHOOSE FILES** and select the extracted PROJECT ZERO folder. Allow file access if asked.
4. Wait for the asset loading animation to finish.
5. Tap **PLAY**.

The loader reads the selected local files in browser memory using object URLs. It does not upload files anywhere and does not use a server, CDN, or internet connection after the ZIP is downloaded.

## Current build

- Low-poly concrete baseplate.
- Drag to rotate the camera.
- Mouse wheel or two-finger pinch to zoom.
- Reset View button.
- Loader has only CHOOSE FILES and PLAY as its main buttons.
- No weapons, enemies, HUD, multiplayer, or gameplay systems yet.

## Project structure

- `index.html` — minimal local asset loader.
- `styles/main.css` — game interface styles.
- `scripts/main.js` — game startup.
- `scripts/scene.js` — Three.js map and lighting.
- `scripts/camera.js` — camera setup and zoom.
- `scripts/controls.js` — mouse and touch controls.
- `vendor/three.min.js` — local Three.js library.
- `vendor/THREE-LICENSE.txt` — Three.js MIT license notice.

**Important:** choose the extracted project root folder, the one containing `index.html`, `scripts`, `styles`, and `vendor`.