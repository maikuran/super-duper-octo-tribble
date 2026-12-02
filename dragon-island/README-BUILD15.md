# Medievalville Build 15

## Battle controls
- Drag an elemental sigil from any living allied dragon onto the enemy you want to hit.
- On touch devices, tap an elemental sigil and then tap the target enemy.
- Living allies can be selected freely; attacks are no longer restricted to the currently highlighted ally.
- Elemental attack visuals travel from the attacking dragon toward the selected enemy.

## Elemental attack visuals
- 業火: layered blazing flame
- 清流: flowing multi-layer water wave
- 植物: twisting vines and leaves
- 旋風: spiraling wind stream
- 雷電: branching electric bolt
- 大地: rising earth spikes
- 金剛: flying steel sword

`game.js` retains the existing battle data and progression. `build15.js` loads after the prior build scripts so the new targeting and animation behavior takes precedence.
