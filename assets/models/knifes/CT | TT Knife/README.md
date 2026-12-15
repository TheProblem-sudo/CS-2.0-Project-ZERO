# N Knife — CT | TT Knife

- Display name: N Knife
- Model ID: `0002`
- Type: Tactical Tanto
- Blade: silver steel
- Handle: black
- Style: low-poly

The shared mesh is stored in `shared/N_Knife.obj` with materials in `shared/N_Knife.mtl`.

## View variants

- `FPV/`: first-person knife view.
- `TPV/`: third-person character view.
- `OGV/`: knife on the ground.
- `FGMV/` and `TGMV/`: reserved for first-/third-person glove models; these are separate hand assets, not knife meshes.

Each view config references the shared mesh and stores view-specific transform defaults. The current game build does not yet load OBJ assets; runtime integration is a separate step.
