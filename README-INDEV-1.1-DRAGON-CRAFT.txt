MEDIEVALVILLE — Indev 1.1 Dragon Craft


Visual implementation
- No AI image generation is used. All new dragon forms are authored as inline SVG paths and CSS animation.
- 48 species IDs have individual anatomy recipes. Each recipe selects body silhouette, wing silhouette, head silhouette and tail silhouette.
- The SVG rendering adds separate wing membranes, rib lines, tail shapes, neck, head, legs/claws, belly plates, scale/armor details and eye details.
- Existing five-part PNG assets remain in the archive as source assets; the new SVG renderer is used for the dragon display layer.
- The species list and anatomy recipes are in indev-1.1-dragon-craft.js.

Interface
- A persistent command rail is displayed across the top of the screen.
- Each command opens its corresponding dedicated panel through the existing openTab flow.
- The island remains visible behind the panel and compresses to make room. The page itself remains non-scrollable; the active feature panel can scroll internally when its content exceeds the available height.

Version identity remains Indev 1.0 as requested. The craft implementation is an internal revision and does not change the displayed game version.

Validation
- JavaScript syntax checked with Node.js.
- SVG renderer smoke-tested against all 48 species IDs using a mock DOM/runtime.
- Browser visual interaction testing was not completed in this build environment.
