# PROJECT ZERO

A low-poly 3D FPS project for Android and PC. The current milestone is map-only: a clean concrete-style baseplate with no weapons, enemies, HUD, or gameplay systems yet.

## Run locally

1. Download the repository ZIP from GitHub.
2. Extract the ZIP completely.
3. Open the extracted `CS-2.0-Project-ZERO` folder.
4. Open `index.html` in a modern browser.
5. Press **Start Game**.

There is no folder picker, file-count check, game server, hosting, account, or CDN. The renderer and baseplate are loaded using local relative paths from the extracted folder. Internet is only needed to download the ZIP in the first place.

If a browser refuses to load local scripts from `file://`, that is a browser security restriction. Try a different browser that supports local HTML projects; we will not add an online server as a workaround because this project is intended to stay offline.

## CUSTOM folder

- `CUSTOM/scripts/` — your custom JavaScript files (`.js`) for future extensions and developer commands.
- `CUSTOM/textures/` — custom PNG, JPG, or WebP textures.

These folders are currently for storage/organization. The map-only build does not automatically execute custom scripts or load custom textures yet.

## Controls

- **Mouse / touch drag:** rotate the camera.
- **Mouse wheel / touch pinch:** zoom.
- **Reset View:** return to the default camera angle.

## Project layout

- `index.html` — local launcher page.
- `styles/` — interface styling.
- `engine/` — game startup and controls.
- `maps/` — baseplate scene.
- `vendor/` — locally bundled Three.js renderer and license.
- `CUSTOM/` — user-added scripts and textures.
- `config/` — project settings.

Current milestone: map-only baseplate. Planned next: first-person movement and collision, then gameplay systems and assets.
