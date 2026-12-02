# Build32 — Ten species / Ten Harvest reward repair

- Registers `ten` as a real species in the shared species registry; previously the festival reward created `species: 'ten'` but no matching species definition existed, so `spec('ten')` silently fell back to the first species (Ignis).
- Ten is now a three-element dragon: 金剛 / 雷電 / 植物, with its own stats, colors, Toughest body shape, Japanese/English name and description.
- Uses the existing five Ten texture assets in `assets/dragons/ten_{head,body,wing,tail,ornament}.png` and existing Build27/29 Ten anatomy definitions.
- Repairs already-owned `species: 'ten'` records, adds Ten to the discovered codex list, and refreshes the UI. Existing claimed reward status and other save data are preserved.
