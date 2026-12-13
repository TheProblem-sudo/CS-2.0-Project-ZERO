# PROJECT ZERO

A fresh, single-file HTML5 + Three.js map prototype for Android and PC.

## Run

1. Download the ZIP from the repository.
2. Extract it completely with ZArchiver.
3. Open `index.html` in your browser.

The entire prototype, including the Three.js library, is embedded in `index.html`. It does not need a folder picker, external JavaScript files, a CDN, a server, or an internet connection after downloading the ZIP.

## Current build

- 3D concrete-style baseplate.
- Camera orbit by dragging with mouse or touch.
- Zoom by mouse wheel or two-finger pinch.
- Reset View button.
- No weapons, enemies, HUD, multiplayer, or gameplay systems yet.

## Project structure

- `index.html` — complete standalone game prototype.
- `vendor/THREE-LICENSE.txt` — MIT license notice for the bundled Three.js library.

Three.js is included in the HTML so browsers opening the file through Android's file picker do not need to resolve separate local script files.
