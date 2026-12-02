# Medievalville Build 13

Build 13 is based on the supplied Build12-mirror project.

## Included
- Element attribute modifiers are calculated from species base stats without mutating saved species records.
- Four triple-element dragons: Arcanis, Thalassyr, Briarion and Tempestral.
- Updated element glyphs in the bestiary, dragon cards, battle skill buttons and buff/debuff status display.
- Per-dragon skill selection screen; existing `skillNodes`, `skills`, and individual dragon records are retained.
- Element battle updates: Fire and Lightning area damage, Water ally-target healing, Plant poison, Wind attack weakening, Earth stronger weakening; Adamant behavior is not replaced.
- Arena status uses the authoritative `arena_get_status` RPC instead of a fragile `.single()` profile query; listing relations are null/array safe and errors are shown in the UI.

## Install
Extract the ZIP and open `index.html` through the same hosting setup used by Build12. Keep the existing `supabase-config.js` values and apply the supplied `supabase/schema.sql` to the connected Supabase project if its schema is not current.

## Save compatibility
The game keeps the existing local save key and retains dragon UIDs, levels, learned skill fields, inventory, currencies, stage progress and island objects. Build13 does not reset the save.

## Validation
All local JavaScript files pass `node --check`. Supabase online features still require valid project credentials, anonymous sign-in enabled, and the SQL schema applied.
