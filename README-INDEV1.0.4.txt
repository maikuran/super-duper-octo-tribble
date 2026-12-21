MEDIEVALVILLE — Indev1.0.5

Bingo Season 1
- Event period: 2026-12-21 through 2027-01-07 (local browser date).
- Nine independent quests. Each claimed quest grants 350 coins.
- The centre vertical line (quests 2, 5, 8) unlocks Meteor.
- The centre horizontal line (quests 4, 5, 6) unlocks Amethyst Dragon.
- Completing and claiming all nine quests unlocks Verena Dragon.
- Line and full-board dragon rewards are claimed separately from quest coin rewards.
- Existing Bingo claim data is retained; new line-reward flags are additive.

Indev 1.0.5 — Sigils and event
- Basic / Extra / Premium chests grant 3 / 5 / 8 Sigils for 3 / 8 / 20 keys.
- Chest drops are capped at Hyper. Super and Ultimate remain reachable through fusion/progression only.
- Sigil Keys are a separate limited-time event reward: 5 keys per day from 2026-12-20 through 2026-12-26.
- A one-time 2026-12-20 make-up claim grants another 5 event keys to saved accounts that have exactly one Sigil and have not already used the make-up claim.
- Sigil UI now shows SVG arrowhead frames for attack Sigils and shield frames for defense Sigils. Equipped Sigils appear on dragon cards, dragon details, allied battle units and enemy battle units.
- Enemy Sigils appear from stage 35. Higher enemy stages use Rare, Hyper, Super and Ultimate ranks; this does not raise the player's chest-drop cap.
- Fusion costs remain 5 / 6 / 7 / 8 same-type Sigils from the previous rank and one Sigil Trinket.

Combat visuals, audio and balance
- Non-Void attack waves were rebuilt as layered SVG effects with multiple related hues, translucent volume, fine trails and impact debris. The old GIF wave and old impact overlays are hidden. Void keeps its previous effect.
- Elemental audio uses layered filtered noise, low-frequency impact, tonal partials and short echo/reverb: water splash, vine/wood growth, fire/explosion, wind rush, lightning crackle, earth thump, crystal resonance and Prism chime. Audio starts after an in-game interaction because browsers require user activation.
- Lightning paralysis chance begins at about 20% at skill Rank 1 and increases with Rank.
- Standard shields last 2 turns. A final ultimate shield protects only its activator for 4 turns.
- Cloudray (彩雲), Jade and Bubble now use separate SVG body, wing, tail, face, scale and fin components with independent idle animations in the dragon UI.
- Animation uses transform/opacity-based motion and respects reduced-motion settings; battle elements are isolated to reduce unnecessary layout work.
- Stage enemy formations are generated for stages 21–80 from the registered species pool instead of repeating the same stage-20 trio.

Ruby / Furigana
- The reading option now preserves the original kanji and inserts real HTML ruby/rt furigana instead of replacing the text with plain hiragana or displaying markup literally.
- Dynamically added text is processed incrementally. Disabling the setting restores original text nodes for the current page session.
- Kuroshiro + Kuromoji dictionary scripts still require a network connection on first load.

Other Indev 1.0.5 content
- Housing allocation, island switching, Desert Island, Gem Mines, stage selector and dragon progression systems are retained from the 1.0.5 expansion layer.
- Dragon level cap: 35. Trinket tiers 5 and 6 unlock at player levels 18 and 27.

Compatibility and verification
- Existing save keys and save data are retained; new fields are additive.
- ZIP archive filename remains Medievalville-Indev1.0.4.zip. The in-game version remains Indev1.0.5.
- All JavaScript files pass Node.js syntax checks and the ZIP is checked for integrity.
- A Chromium headless launch was attempted but did not produce a DOM in this environment. Full browser gameplay, audio playback, CDN dictionary loading, persistent save migration and mobile touch behavior still require in-browser testing; they are not claimed as verified.

Combat / Prism / Arena overhaul
- Non-Void player attacks now use the current Indev1.0.5 layered SVG wave renderer before turn resolution. The legacy elemental GIF wave and burst assets were removed; the established Void wave and burst remain unchanged.
- Prism has its own SVG attribute mark in the shared icon registry, the expedition skill dock and the arena skill dock. Prism attacks use a dedicated faceted rainbow SVG wave and no longer fall back to the fire or Void artwork.
- The arena action strip now shares the expedition battle skill-dock layout. Attribute buttons support desktop drag-and-drop and touch pointer-drag targeting.
- Verena, Meteor and Amethyst now receive individual anatomy overlays and visible facial features. All dragon overlays use a clearer, friendly eye and expression treatment; Tidecrest retains its wave-shaped signature, and Meteor uses asteroid-like rock details.
- The dragon's Japanese name is メテオ.
