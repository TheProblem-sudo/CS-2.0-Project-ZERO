# PROJECT ZERO

A low-poly 3D FPS project for Android and PC. The first prototype is intentionally map-only: a clean concrete-style baseplate with no weapons, enemies, HUD, or gameplay systems yet.

## Installation (ZIP)

1. Open the private repository on GitHub.
2. Select **Code → Download ZIP**.
3. Extract the downloaded ZIP into a folder.
4. Open the extracted `CS-2.0-Project-ZERO` folder.
5. Open `index.html` in a modern browser.
6. Follow the on-screen instructions and select **Explore Baseplate**.

**Important:** Keep the extracted folder structure intact. The prototype loads Three.js from a CDN, so an internet connection is required when opening it. It does not need Node.js, npm, or a build step.

If the page opens but the 3D scene does not load, check your internet connection and try a current version of Chrome, Edge, or Firefox. Some Android file managers may show a preview instead of opening the file in a browser; use the file manager's **Open with → Chrome** option.

## Controls

- **Mouse / touch drag:** rotate the camera around the baseplate.
- **Mouse wheel / touch pinch:** zoom in and out.
- **Reset view:** return to the default camera angle.

## Project layout

```text
CS-2.0-Project-ZERO/
├── index.html
├── README.md
├── styles/
│   └── main.css
├── engine/
│   └── core.js
├── maps/
│   └── baseplate.js
└── config/
    └── settings.json
```

## Development notes

- Renderer: Three.js (loaded as a classic browser script so the prototype can be opened directly from `index.html`).
- Current milestone: baseplate scene only.
- Planned next milestones: first-person camera and movement, collision/bounds, then gameplay systems and assets.

PROJECT ZERO is an original project. Arena-inspired geometry and material direction should be recreated with original assets rather than copied game files.