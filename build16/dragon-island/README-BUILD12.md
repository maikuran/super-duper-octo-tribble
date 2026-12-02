# Medievalville · Build 12

Build 12 continues the Build 11 save-compatible browser project.

## Build 12 changes

- Added unique three-dragon enemy formations for stages 21–35. All 35 stages now have a distinct trio; stages 21–35 no longer fall back to the stage-20 roster.
- Added a persistent expedition record board with per-stage clear counts, best remaining team HP, first-clear marks, and additional first-clear coin/gem rewards.
- Stage unlock progress is saved and reflected in the stage selector and expedition portal. Existing saves keep their previously selected stage and win-based progress.
- Fixed elemental battle effects so player and enemy attacks display their own element GIF after the battle units refresh.
- Fixed a battle soft-lock where burn/poison damage could defeat the final enemy during its turn without resolving the victory.
- Added a first-clear-safe victory finalizer and disabled the attack control after defeat.
- Textured the seven attribute house/temple cards, including the Adamant/金剛 facilities; added a separate dragon-residence texture and connected the mine/residence building variants to facility art on the island.

## Preserved systems

- Species-fixed body types (Winged, Toughest, Crawling), 27 species-specific five-part texture sets and ornaments, and individual idle animations.
- Strict one-ally-action / one-enemy-action alternation, independent enemy targeting, per-element battle effects, draggable PNG element sigils, and visible buff/debuff turn counters.
- Build 11 localStorage + IndexedDB save reconciliation, optional Supabase cloud save, two island spaces, utility shop, breeding timers, and battle energy.

## Verification

- `node --check` passed for `game.js`, `build11.js`, `build12.js`, and `decimal.js`.
- The archive was checked with `unzip -t`.
- Every referenced dragon part, elemental sigil, elemental effect GIF, house/temple texture, and facility texture was checked for existence; image files were decoded and GIF frame counts recorded.
- Chromium navigation to localhost, 127.0.0.1, and file URLs was blocked by the execution environment's organization browser policy, so visual rendering and real drag/touch interaction were not browser-tested. Live Supabase services and cross-device cloud saves also require the configured project/device and are not claimed as verified. See `VERIFICATION-BUILD12.txt`.

## Run

Serve this folder through localhost or HTTPS. The online arena and cloud save require the existing Supabase URL/publishable key, the SQL schema in `supabase/schema.sql`, and Anonymous Sign-Ins enabled. Never put a service-role key in browser code.
