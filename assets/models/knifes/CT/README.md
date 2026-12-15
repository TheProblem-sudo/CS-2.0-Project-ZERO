# CT knife and hand assets

This is the independent CT asset set. CT and TT models are stored separately so their knife, glove appearance, poses, and transforms can be customized independently.

## Model views
- `FPV/` — first-person knife.
- `TPV/` — third-person knife.
- `OGV/` — dropped/on-ground knife.
- `FGMV/` — first-person glove/hand model and grip pose.
- `TGMV/` — third-person glove/hand model and pose.

The knife mesh is `N_Knife.obj`; the hand blockout is stored separately in FGMV and TGMV. Hand geometry uses named groups so fingers, palm, and thumb can be adjusted independently later. All view JSON files contain independent transforms.

OBJ/MTL assets are prepared, but the current game build still needs an OBJ/MTL importer and runtime model/hand posing integration.
