# Moonfall Keep

## Where to work

Focus new development on `3d/`. The root files are the separate, playable 2D prototype. Keep both games working directly from disk without a server, package install, or network connection.

Open `3d/index.html` in Chrome or Edge for the 3D game. Open `index.html` for 2D. The 3D version needs WebGL. It uses a local Three.js build and license in `3d/vendor/`.

## 3D code map

- `3d/index.html` sets up the HUD and script load order. The classic scripts share global bindings. Keep startup calls after their dependencies are initialized.
- `3d/game.js` owns the scene, wizard movement, input, simulation, and frame loop.
- `3d/interface.js` defines the spellbook, controls, and preferences. `icons.js`, `game.css`, and `audio.js` provide art, layout, and synthesized sound.
- `3d/scenery.js`, `lighting.js`, `wizard.js`, and `effects.js` handle the landscape, animated character, spells, and lighting.
- `3d/physics.js`, `powers.js`, and `forces.js` handle collisions, moving structures, telekinesis, time stop, and elemental storms. `targeting.js` shares collision calculations between aiming and casting.
- `3d/materials.js` handles spreading fires, water flow, and elemental interactions. `wards.js` handles reflection and rebuilding from the arena blueprint.
- `3d/creatures.js`, `survival.js`, and `relics.js` handle enemy models, navigation, attacks, and run progression.
- `3d/arenas.js` builds the crossing and manages the map and slot picker. `architect.js` handles sandbox edits and undo.
- `3d/world.js` snapshots three browser-local slots. Slot one still uses `moonfall3d.world.v1`. The others append `.1` and `.2`. Preserve earlier saves by defaulting optional state on load.
- `3d/smoke.cjs` runs gameplay checks in headless Chromium. The root `smoke.cjs` covers 2D.

## Gameplay conventions

- Left-click casts the selected spell. Left-drag draws a rune. Right-drag orbits. Keep number keys unbound and **F** for fusion in solo play. Keep the in-game guide concise.
- Move with WASD. **G** toggles flight, Space rises or jumps, Shift descends, and **V** blinks.
- **E** grabs or throws. Scroll adjusts reach while holding an object. **Q** rotates it and **X** drops it.
- **T** freezes the world while the wizard can still move and arrange objects. **B** forms a rubble volley. Resume with **T**.
- In sandbox, **C** toggles Build, **Q** rotates a piece or cycles monsters, and **Z** undoes an edit. Building pauses the simulation while the wizard can move. Mend uses the edited blueprint.
- In Survival, a cleared wave offers relics. **T** costs mana while time is stopped. **H** opens the guide and graphics options, and **M** toggles sound.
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

For a second arena check, choose Starfall Crossing under Maps. Fly over the river and break the timber span at both ends. Save an edit to a different slot, load it, then try Mend. A square casts Ward and a W casts Mend.
Local duels currently exist only in 2D.
