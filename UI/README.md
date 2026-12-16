# User Interface (UI)

All game interface systems live here, separate from Engine, Content, Maps, and CUSTOM.

## Directories

- HUD — in-game status and information
- MainMenu — title screen and main navigation
- PauseMenu — pause overlay
- Settings — general settings navigation
- Crosshair — reticle visuals and presets
- Inventory — player inventory interface
- Scoreboard — match scores and player list
- KillFeed — elimination notifications
- Notifications — general alerts and toasts
- LoadingScreen — loading and transition screens
- DeathScreen — player death and respawn screen
- Spectator — spectator controls and overlays
- BuyMenu — weapon and equipment purchase interface
- GameMenu — in-match menu
- MapSelection — map selection interface
- PlayerProfile — player identity and profile panels
- Controls — keybind and input configuration screens
- Audio — audio settings interface
- Graphics — graphics settings interface
- Accessibility — accessibility options
- Widgets — reusable UI widgets
- Components — reusable visual components
- Shared — shared styles, icons, and common assets

Each directory owns its UI code and related assets. Keep reusable pieces in Widgets, Components, or Shared rather than scattering them across unrelated screens.
