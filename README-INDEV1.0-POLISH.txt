MEDIEVALVILLE — Indev1.0 polish update

This update follows the request to keep AI image generation disabled.

Changes
- User-facing version identity is written exactly as "Indev1.0".
- Added indev-1.2-polish.js after all existing scripts.
- Rebuilt the top command rail event handling so every rail button routes to its matching panel, including build, dragons, breeding, expedition, academy, arena, dictionary, account, and island.
- Feature panels remain sharp and receive pointer input. Removed the legacy blurred overlay from feature mode; panels scroll internally while the page itself remains fixed.
- Dragon SVG faces were refined with larger expressive eyes, highlights, cheeks, softer muzzle contours, nostrils, and a smile. Existing species-specific anatomy recipes remain in use for body, wings, head, and tail.
- Dragon artwork remains authored SVG/CSS. No AI-generated images or external image-generation services are used.

Validation
- All JavaScript files passed `node --check`.
- ZIP integrity checked after packaging.
- Full interactive browser testing was not completed in this environment.
