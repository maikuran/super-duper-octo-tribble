# Medievalville Build 11

## Main changes
- Added a final save path that writes to localStorage and IndexedDB, awaits completion, and optionally mirrors to the configured Supabase cloud save RPC.
- Preserved the Build 9/10 save schema and performs a timestamp-based localStorage/IndexedDB reconciliation on startup.
- Added a second island space (Sky Sanctuary). Switching from the main island costs 1,800 coins; each space keeps independent buildings and dragon positions.
- Added a utility shop: egg speed-ups (1 hour / 3 hours / instant), one battle-energy recovery, and a dragon growth snack.
- Breeding now uses real-world hours. Any egg with the Adamant/金剛 element, or a three-element egg, takes 6–8 hours. Other eggs use their highest inherited element's base duration.
- Battle energy is checked before starting a valid three-versus-three encounter and is charged once at the start. It regenerates by one every 20 minutes; a valid battle consumes one point whether the result is victory or defeat.
- Restored an explicit Arena tab/panel installation path and reconnected its actions.
- Replaced all five PNG body-part textures for all 27 dragon species, and refreshed all house/temple/facility image textures using local SVG/ImageMagick command-line generation.

## Save migration
Build 11 reads both `dragonIslandSave` in localStorage and the `medievalville-db` IndexedDB save, selects the newest `lastTick`, normalizes it, then writes a backup to both stores. Do not clear browser site data during migration.

## Supabase
The Arena still requires the Build 10 SQL schema to be applied, Anonymous Sign-Ins enabled, and the existing project URL/Publishable Key in `supabase-config.js`. No service-role key is used. The Arena and cloud save cannot be live-verified without access to the actual Supabase project.

## Verification
See the delivery response for the exact checks completed. Browser runtime, live Supabase, and cross-device multiplayer cannot be guaranteed by static checks alone.
