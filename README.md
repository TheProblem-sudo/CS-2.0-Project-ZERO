# PROJECT ZERO

A low-poly 3D FPS project for Android and PC. The current milestone is map-only: a clean concrete-style baseplate with no weapons, enemies, HUD, or gameplay systems yet.

## Run locally

1. Download the repository ZIP from GitHub.
2. Extract the ZIP completely.
3. Open `index.html` in a modern browser.
4. Press **Choose Game Folder** and select the extracted `CS-2.0-Project-ZERO` folder.
5. Wait for the file count and **Ready to load** message.
6. Press **Load Game**.

The launcher reads the selected folder locally. It loads the bundled Three.js renderer and baseplate script from the selected files using temporary in-memory Blob URLs. It does not upload files or contact a server. Internet is only needed to download the ZIP in the first place.

The folder picker requires a browser that supports directory selection (`webkitdirectory`). If the browser does not show folder selection, use a browser with directory-upload support. No online server or CDN is used.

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
