# Medievalville Build 18

## Changes
- Replaced battle skill drag with pointer-based targeting for mouse, pen and touch. Dragging an elemental skill onto a living enemy triggers the existing battle resolver; tapping the skill uses the selected enemy.
- Added enemy-side hit flashes and a dedicated spatial-rift beam / impact for Void.
- Added the Void element with icon and sigil, skill definitions, level-10 unlock, combat debuff, attack sound, burst effect, trinket support, house and temple definitions, and matching building textures.
- Added ten dragon species: Voidmaw, Nightveil, Riftclaw, Eclipsor, Starshard, Gravemantle, Tidecrest, Bloomspire, Stormlance and Solflare. Each has five separate transparent PNG layers (body, head, wing, tail, ornament). Existing saves receive the ten additions once.
- Added a Settings tab with Japanese / English selection, master sound volume and mute. Settings persist in localStorage.
- Preserved the previous game scripts and save data format.

## CLI checks
- `node --check game.js`
- `node --check build17-elemental-mastery.js`
- `node --check build18-expansion.js`
- Checked all 50 new dragon PNG layer files and Void icon, effect, house and temple assets exist.
- ZIP integrity check performed after packaging.

## Not yet verified
Actual playtesting of mouse/touch dragging, the complete battle flow, browser audio output, English coverage across every dynamically generated screen, and save migration still needs confirmation in the game browser.
