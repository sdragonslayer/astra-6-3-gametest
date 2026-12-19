# Moonfall Keep

## Handoff · 2026-12-19

The 3D controls, rune recognition, fusion pricing and spell balance pass are complete. Both games track the pointer that began a stroke. The 2D prototype also checks stored spellbook entries and applies duel knockback to both players. Keep the temporary `.playcheck/` harness and `debug.log` out of commits.

### Damage reference

In The Courtyard, measure three seconds at power 1 with no relics. Aim at (0, 1, 0) with enemy AI idle. Use a golem with 100 HP, then four such golems at x offsets 0, 2.2, −2.2 and 4.8. The 3D smoke suite checks the damage at each offset.

| Spell | Mana | Single target damage | Total group damage |
| --- | ---: | ---: | ---: |
| Fireball | 10 | 2 | 4 |
| Bolt | 18 | 1 | 4 |
| Vortex | 25 | 3 | 11 |
| Meteor | 35 | 5 | 10 |
| Tornado | 40 | 3 | 9 |

Direct projectile hits and hits within half the blast radius get full damage scaled by power. Fireball splashes for 1. Meteor splashes for 2 inside its radius and 1 in the outer block. A standard Meteor leaves a 6 HP golem alive with 1 HP. One Sun Hammer rank makes it lethal. Fused Fireball and Meteor share an arrival time at the aim point, though enemies and cover can intercept either shot earlier.

Vortex and Tornado share a 0.76-second wind cooldown per enemy. Electrified water uses a separate timer. Fire and thunder storms pulse every 1.2 seconds. Keep projectile kind, speed and wind cooldown when saving. Older saves identify Meteor by speed 26.

## Where to work

Focus new development on `3d/`. The root files are the separate, playable 2D prototype. Keep both games working directly from disk without a server, package install, or network connection.

Open `3d/index.html` in Chrome or Edge for the 3D game. Open `index.html` for 2D. The 3D version needs WebGL. It uses a local Three.js build and license in `3d/vendor/`.

## 3D code map

- `3d/index.html` sets up the HUD and script load order. The classic scripts share global bindings. Keep startup calls after their dependencies are initialized.
- `3d/game.js` owns the scene, input, casting, combat, simulation, and frame loop. `3d/movement.js` handles movement and camera tracking.
- `3d/runes.js` samples strokes at even distances and uses edge directions to distinguish tilted boxes from circles. `3d/runes.test.cjs` runs without a browser.
- `3d/interface.js` defines the spellbook, controls, and preferences. `icons.js`, `game.css`, and `audio.js` provide art, layout, and synthesized sound.
- `3d/scenery.js`, `lighting.js`, `wizard.js`, and `effects.js` handle the landscape, animated character, spells, and lighting.
- `3d/physics.js`, `powers.js`, and `forces.js` handle collisions, moving structures, telekinesis, time stop, and elemental storms. `targeting.js` shares collision calculations between aiming and casting.
- `3d/materials.js` handles spreading fires, water flow, and elemental interactions. `wards.js` handles reflection and rebuilding from the arena blueprint.
- `3d/creatures.js`, `survival.js`, and `relics.js` handle enemy models, navigation, attacks, and run progression.
- `3d/arenas.js` builds the crossing and manages the map and slot picker. `architect.js` handles sandbox edits and undo.
- `3d/world.js` snapshots three browser-local slots. Slot one still uses `moonfall3d.world.v1`. The others append `.1` and `.2`. Validate saved data before resetting the active world. Preserve earlier saves by defaulting optional state on load, including the random seed.
- `3d/smoke.cjs` runs gameplay checks in headless Chromium. The root `smoke.cjs` covers 2D.

## Gameplay conventions

- Left-click casts the selected spell. Left-drag draws one rune. Moving the cursor turns the camera, with continuous turning at the edges. Drawing stops the turn. Right-drag still orbits. **H** lets players disable Cursor look.
- Select a spell, press **F** or click **Fuse**, then select or draw the second spell. Repeat the same spell to empower it. **F** or **Esc** cancels. Keep number keys unbound and the guide concise.
- Move with WASD. Tap Space for a short hop, hold for height, or press again to double jump. Preserve the brief grace period after leaving a ledge and the input buffer before landing. **G** toggles flight, Space rises, Shift descends, and **V** blinks.
- **E** grabs or throws. Scroll adjusts reach while holding an object. **Q** rotates it and **X** drops it.
- **T** freezes the world while the wizard can still move and arrange objects. **B** forms a rubble volley. Resume with **T**.
- In sandbox, **C** toggles Build, **Q** rotates a piece or cycles monsters, and **Z** undoes an edit. Building pauses the simulation while the wizard can move. Mend uses the edited blueprint.
- In Survival, a cleared wave offers relics. **T** costs mana while time is stopped. **H** opens the guide and graphics options, and **M** toggles sound.
- When adding spells, check the button order, names, colors, mana costs, aiming previews, gesture recognition, fusion, and help together. Reset and save/load should account for new persistent state.

## Verification

Run the relevant suite from the repository root with Node.js and a Chrome or Chromium executable. For example, in PowerShell:

```powershell
$browser = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node 3d/runes.test.cjs
node 3d/smoke.cjs $browser
node smoke.cjs $browser
```

The rune tests run in Node. Each smoke suite creates a temporary browser profile. The 3D suite uses SwiftShader. Add a regression check for changed mechanics. For visual changes, inspect the running game as well.

A useful manual stress test is to draw two loops over a tower, freeze the tornado with **T**, arrange rubble with **B**, save, reset, load, then resume. Check that the tower damage persists and the volley launches. **P** shows frame rate and draw calls. Preserve instanced rendering for large numbers of blocks and fragments.

For a second arena check, choose Starfall Crossing under Maps. Fly over the river and break the timber span at both ends. Save an edit to a different slot, load it, then try Mend. A square casts Ward and a W casts Mend.
Local duels currently exist only in 2D.
