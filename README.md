# Flat update

Interactive 3D model and plans for re-planning a flat: how it is now, the new layout, and a New Year party for 30 guests.

Open `index.html` (works offline) or the GitHub Pages site. EN / RU switch in the top right.

- `index.html`: viewer (Now / New / Party, 3D / Plan, size checks)
- `plan_*.svg`: scaled plans, 1 m = 100 px (`.ru.svg` in Russian)
- `layout_*.json`: rooms, walls and furniture in cm
- `measurements.md`, `inventory.json`: source measurements and furniture list
- `viewer/`: source. Rebuild with `NM=/path/to/node_modules ./viewer/build.sh` (needs `three` and `esbuild`)
