# PROJECT ZERO

A low-poly 3D FPS project for Android and PC. The first prototype is map-only: a clean concrete-style baseplate with no weapons, enemies, HUD, or gameplay systems yet.

## Installation (ZIP)

1. Open the private repository on GitHub.
2. Select **Code → Download ZIP**.
3. Extract the ZIP into a folder.
4. Open the extracted folder and launch \`index.html\` in a modern browser.
5. On the PROJECT ZERO screen, press **Choose Files Directory**.
6. Select the extracted PROJECT ZERO folder. The launcher checks the folder and displays how many files it found.
7. When the folder is valid, press **Load Game**.

Keep the folder structure intact. The launcher expects \`index.html\`, \`styles/main.css\`, \`engine/core.js\`, and \`maps/baseplate.js\` in their original locations. Three.js is loaded from a CDN, so an internet connection is required. No Node.js, npm, or build step is needed.

Folder selection depends on browser support for directory uploads. Use a current Chromium-based browser. If Android does not offer folder selection, try opening the file in Chrome and selecting the extracted project folder from the system picker.

## Controls

- **Mouse / touch drag:** rotate the camera.
- **Mouse wheel / touch pinch:** zoom.
- **Reset view:** return to the default camera angle.

## Project layout

- \`index.html\` — launcher page
- \`styles/\` — interface styling
- \`engine/\` — game startup and controls
- \`maps/\` — baseplate scene
- \`config/\` — project settings

Current milestone: map-only baseplate. Planned next: first-person movement, collision, then gameplay systems and assets.