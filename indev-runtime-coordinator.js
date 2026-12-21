/* Medievalville runtime coordinator
 * Keeps the historical feature scripts in their original order while exposing
 * one guarded entry point for rendering and combat. No game data is migrated
 * or discarded here; all existing feature implementations remain active.
 */
(function (w, d) {
  'use strict';
  if (w.__MV_RUNTIME_COORDINATOR__) return;
  const runtime = w.__MV_RUNTIME_COORDINATOR__ = {
    version: 'Indev1.0.5',
    ready: false,
    rendering: false,
    renderQueued: false,
    combat: false,
    renderCount: 0,
    combatCount: 0,
    errors: [],
    originalRender: null,
    originalBattle: null
  };

  const report = (area, error) => {
    const entry = { area, message: String(error && error.message || error), at: Date.now() };
    runtime.errors.push(entry);
    if (runtime.errors.length > 30) runtime.errors.shift();
    console.error('[Medievalville runtime][' + area + ']', error);
  };

  // Capture the final composed implementations after every legacy feature patch
  // has registered. Their order and behavior are intentionally preserved.
  const renderCore = typeof w.renderAll === 'function' ? w.renderAll :
    (typeof renderAll === 'function' ? renderAll : null);
  if (renderCore) {
    runtime.originalRender = renderCore;
    const coordinatedRender = function () {
      if (runtime.rendering) {
        return;
      }
      runtime.rendering = true;
      runtime.renderCount++;
      try {
        return renderCore.apply(this, arguments);
      } catch (error) {
        report('renderAll', error);
      } finally {
        runtime.rendering = false;
        runtime.renderQueued = false;
      }
    };
    coordinatedRender.__mvRuntimeCoordinator = true;
    w.renderAll = coordinatedRender;
    try { renderAll = coordinatedRender; } catch (_) {}
  } else {
    report('startup', new Error('renderAll implementation was not registered'));
  }

  const battleCore = typeof w.battleTurn === 'function' ? w.battleTurn :
    (typeof battleTurn === 'function' ? battleTurn : null);
  if (battleCore) {
    runtime.originalBattle = battleCore;
    const coordinatedBattle = function (useSkill, element, forcedUid, targetIndex) {
      if (runtime.combat) return false;
      const b = w.battle;
      if (b && b.done) return false;
      // Validate explicit multi-enemy targets before invoking any combat patch.
      if (b && Array.isArray(b.enemies) && targetIndex !== undefined && targetIndex !== null) {
        const index = Number(targetIndex);
        if (!Number.isInteger(index) || index < 0 || index >= b.enemies.length || !b.enemies[index] || Number(b.enemies[index].hp) <= 0) return false;
      }
      runtime.combat = true;
      runtime.combatCount++;
      try {
        return battleCore.apply(this, arguments);
      } catch (error) {
        report('battleTurn', error);
        return false;
      } finally {
        runtime.combat = false;
      }
    };
    coordinatedBattle.__mvRuntimeCoordinator = true;
    w.battleTurn = coordinatedBattle;
    try { battleTurn = coordinatedBattle; } catch (_) {}
  } else {
    report('startup', new Error('battleTurn implementation was not registered'));
  }

  // Delegate repeated clicks to the game state instead of stacking duplicate
  // handlers. This is deliberately scoped to the existing battle controls.
  d.addEventListener('click', function (event) {
    const button = event.target && event.target.closest && event.target.closest('#battleStart, #attackBtn, #skillAttackBtn');
    if (!button || button.disabled) return;
    if (button.dataset.mvCoordinatorSeen) return;
    button.dataset.mvCoordinatorSeen = '1';
  }, true);

  // Surface a small diagnostic API for reproducible QA without exposing player data.
  runtime.ready = true;
  w.MedievalvilleRuntime = Object.freeze({
    version: runtime.version,
    status: function () {
      return { ready: runtime.ready, renderCount: runtime.renderCount, combatCount: runtime.combatCount, errors: runtime.errors.slice() };
    }
  });
  console.info('[Medievalville runtime] coordinator ready; legacy feature chain preserved');
})(window, document);
