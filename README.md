# PROJECT ZERO

A low-poly 3D FPS project for Android and PC. The current milestone is map-only: a clean concrete-style baseplate with no weapons, enemies, HUD, or gameplay systems yet.

## Installation

1. Open the private GitHub repository.
2. Select **Code → Download ZIP**.
3. Extract the ZIP into a folder.
4. Open `index.html` in a modern browser.
5. Press **Choose Files Directory** and select the extracted PROJECT ZERO folder.
6. Press **Load Game**. The launcher does not run a file checklist or require a file count.

## Offline and local

The project includes its Three.js renderer in `vendor/three.min.js`; it does not fetch the renderer from a CDN. The prototype uses local project files and does not require a game server, hosting, accounts, or an internet connection after the project has been downloaded.

Folder selection depends on browser support for directory uploads (`webkitdirectory`). Some Android browsers/file-opening flows may not support this consistently. If the folder picker is unavailable, that is a browser limitation rather than a server requirement.

## CUSTOM folder

Use `CUSTOM/` for your own additions:

- `CUSTOM/scripts/` — JavaScript (`.js`) files for future custom logic, experiments, and optional developer commands.
- `CUSTOM/textures/` — your custom PNG, JPG, or WebP textures.

These folders are currently storage/organization only. The map build does not automatically execute custom scripts or load custom textures yet; we are building the map first.

## Controls

- **Mouse / touch drag:** rotate the camera.
- **Mouse wheel / touch pinch:** zoom.
- **Reset View:** return to the default camera angle.

## Project layout

- `index.html` — launcher page.
- `styles/` — interface styling.
- `engine/` — game startup and controls.
- `maps/` — baseplate scene.
- `vendor/` — locally bundled third-party renderer and its license.
- `CUSTOM/` — user-added scripts and textures.
- `config/` — project settings.

Current milestone: map-only baseplate. Planned next: first-person movement and collision, then gameplay systems and assets.
