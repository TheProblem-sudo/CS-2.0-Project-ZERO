# Weapon configurations

Each weapon has its own JSON file. Weapon balance, ammo, fire timing, recoil recovery and deterministic spray pattern belong in that file.

- `accuracy.spread` is fixed at **0** for every weapon.
- `recoil.pattern` is an ordered per-shot list and is intentionally empty until designed and tested.
- `null` values are intentionally unset, not balanced gameplay values.
- Global 100 Hz tickrate and disabled subtick are in `data/game.json`.

Model naming: `v_<id>.glb`, `p_<id>.glb`, `w_<id>.glb` in the matching model folders.
