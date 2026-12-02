# Medievalville · Build 12

A browser dragon-island game with 27 distinct dragon species, island construction, breeding, a 35-stage 3-vs-3 expedition, individual skill trees, trinkets, a utility shop, and an optional Supabase online arena.

## Build 12 highlights

- All 35 expedition stages use distinct three-dragon enemy formations.
- A saved expedition board tracks each stage's clears and best remaining HP, grants extra first-clear rewards, and unlocks the next stage.
- Player and enemy elemental attacks now both show their matching animated effect. Burn/poison victories resolve correctly instead of leaving a battle stuck.
- Seven attribute houses and seven temples use their own textured artwork; the island also uses separate art for the dragon residence, tower, mine, and garden.
- The 27 dragon species retain their fixed body types, unique body/head/wing/tail/ornament images, and species-specific idle animations.

## Run

Serve the `dragon-island` folder through localhost or HTTPS and open `index.html`. The game uses localStorage and IndexedDB for local saves. The Online Arena and cloud save need the existing Supabase browser URL/publishable key, `supabase/schema.sql` applied to the project, and Anonymous Sign-Ins enabled.

Do not put a Supabase service-role or secret key in browser code.

See `README-BUILD11.md` and `README-BUILD12.md` for save migration and detailed verification notes.
