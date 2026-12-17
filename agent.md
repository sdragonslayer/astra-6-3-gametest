# Moonfall Keep

## Where to work

Focus new development on `3d/`. The root files are the separate, playable 2D prototype. Keep both games working directly from disk without a server, package install, or network connection.

Open `3d/index.html` in Chrome or Edge for the 3D game. Open `index.html` for 2D. The 3D version needs WebGL. It uses a local Three.js build and license in `3d/vendor/`.

## 3D code map

- `3d/index.html` contains the HUD, spell buttons, help, and script load order. The classic scripts share global bindings. Keep startup calls after their dependencies are initialized.
- `3d/game.js` owns scene setup, tiles, the wizard, input, spell targeting, survival, the simulation loop, and rendering.
- `3d/powers.js` handles connected structures, telekinesis, tornadoes, time stop, volleys, and blink.
- `3d/world.js` captures and restores one browser-local save under `moonfall3d.world.v1`. Keep snapshot and restore in sync. Provide a migration or a new key if the format changes.
- `3d/smoke.cjs` runs gameplay checks in headless Chromium. The root `smoke.cjs` covers 2D.

## Gameplay conventions

- Left-click casts the selected spell. Left-drag draws a rune. Right-drag orbits. Keep number keys unbound and **F** for fusion in solo play. Keep the in-game guide concise.
- Move with WASD. **G** toggles flight, Space rises or jumps, Shift descends, and **V** blinks.
- **E** grabs or throws. Scroll adjusts reach while holding an object. **Q** rotates it and **X** drops it.
- **T** freezes the world while the wizard can still move and arrange objects. **B** forms a rubble volley. Resume with **T**.
- When adding spells, check the button order, names, colors, mana costs, aiming previews, gesture recognition, fusion, and help together. Reset and save/load should account for new persistent state.

## Verification

Run the relevant suite from the repository root with Node.js and a Chrome or Chromium executable. For example, in PowerShell:

```powershell
$browser = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node 3d/smoke.cjs $browser
node smoke.cjs $browser
```

Each suite creates a temporary browser profile. The 3D suite uses SwiftShader. Add a regression check for changed mechanics. For visual changes, inspect the running game as well.

A useful manual stress test is to draw two loops over a tower, freeze the tornado with **T**, arrange rubble with **B**, save, reset, load, then resume. Check that the tower damage persists and the volley launches. **P** shows frame rate and draw calls. Preserve instanced rendering for large numbers of blocks and fragments.

## Possible next work

- Improve collision handling for rotating building sections and make settled rubble climbable.
- Extend material interactions to 3D, starting with burning wood and ice extinguishing fires.
- Add more survival enemies and improve how they navigate damaged terrain.
- Explore creator tools, additional save slots, and multiplayer. Local duels currently exist only in 2D.
