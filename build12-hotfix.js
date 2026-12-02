/* Medievalville Build12 - final runtime repair.
 * Loaded after game.js, build11.js and build12.js.
 * The authoritative handlers below intentionally bypass legacy habitat gates
 * and legacy energy wrappers, while preserving the original 3v3 battle core.
 */
(function () {
  'use strict';
  const VERSION = 'Build12';
  const $ = (id) => document.getElementById(id);
  const notify = (message) => {
    try { if (typeof toast === 'function') toast(message); }
    catch (error) { console.error('[Build12]', error); }
  };

  function syncEnergy() {
    const max = Math.max(5, Math.min(8, Math.floor(Number(state.battleEnergyMax) || 5)));
    state.battleEnergyMax = max;
    state.battleEnergy = Math.max(0, Math.min(max, Math.floor(Number(state.battleEnergy ?? max))));
    const now = Date.now();
    let stamp = Number(state.battleEnergyAt) || now;
    if (state.battleEnergy >= max) {
      state.battleEnergyAt = now;
      return state.battleEnergy;
    }
    const gained = Math.floor(Math.max(0, now - stamp) / 1200000);
    if (gained > 0) {
      state.battleEnergy = Math.min(max, state.battleEnergy + gained);
      stamp += gained * 1200000;
    }
    state.battleEnergyAt = state.battleEnergy >= max ? now : stamp;
    return state.battleEnergy;
  }

  function renderEnergy() {
    const energy = syncEnergy();
    const host = $('mv5EnergyHost');
    if (!host) return;
    const max = state.battleEnergyMax;
    const remaining = energy >= max ? 0 : Math.max(0, 1200000 - (Date.now() - Number(state.battleEnergyAt || Date.now())));
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    host.innerHTML = `<div class="mv5-energy mv7-energy"><b>⚔ バトルエナジー</b><span>${energy}/${max}</span><div class="mv5-energy-pips">${Array.from({length:max}, (_, i) => `<i class="${i < energy ? 'filled' : ''}"></i>`).join('')}</div><small>${energy >= max ? '満タン' : `次の回復まで ${minutes}分 ${String(seconds).padStart(2, '0')}秒`} · 20分ごとに1回復</small></div>`;
  }

  function hatchWithoutCapacity(id) {
    const eggs = Array.isArray(state.eggs) ? state.eggs : [];
    const egg = eggs.find((item) => String(item.id) === String(id));
    if (!egg) { notify('卵が見つかりません。卵は消費されていません'); return false; }
    const now = Date.now();
    const readyAt = Number(egg.readyAt) || 0;
    if (readyAt > now) {
      notify(`孵化まで ${typeof formatTime === 'function' ? formatTime(readyAt - now) : Math.ceil((readyAt - now) / 60000) + '分'}`);
      return false;
    }
    const data = typeof spec === 'function' ? spec(egg.species) : null;
    if (!data || data.id !== egg.species) { notify('卵のドラゴン情報が見つかりません。卵は消費されていません'); return false; }

    if (!Array.isArray(state.dragons)) state.dragons = [];
    if (!Array.isArray(state.discovered)) state.discovered = [];
    const elements = [...new Set([
      ...(Array.isArray(egg.elements) ? egg.elements : []),
      ...(Array.isArray(data.elements) ? data.elements : []),
      data.element
    ].filter(Boolean))].slice(0, 3);

    // Housing is optional. Assign a suitable vacant house if one exists,
    // but never reject a hatch because the island or a house is full.
    let home = null;
    for (const element of elements) {
      const candidates = (state.objects || []).filter((object) =>
        object.type === 'house' && object.houseElement === element &&
        (!object.readyAt || Number(object.readyAt) <= now) && object.completed !== false
      );
      for (const candidate of candidates) {
        const capacity = 4 * Math.max(1, Number(candidate.level) || 1);
        const occupants = state.dragons.filter((dragon) => dragon.houseId === candidate.id).length;
        if (occupants < capacity) { home = candidate; break; }
      }
      if (home) break;
    }

    const nextUid = Math.max(
      Math.floor(Number(state.nextUid) || 1),
      ...state.dragons.map((dragon) => (Number(dragon.uid) || 0) + 1)
    );
    const body = (typeof MV3_BODY !== 'undefined' && MV3_BODY[data.id]) || data.shapeType || data.shape || 'Winged';
    const newborn = {
      uid: nextUid, species: data.id, level: 1, xp: 0,
      hp: Number(data.hp) || 100, shape: body, colors: null, elements,
      ...(home ? { houseId: home.id } : {})
    };

    // Commit both sides of the transaction together before UI rendering.
    state.dragons.push(newborn);
    state.nextUid = nextUid + 1;
    if (!state.discovered.includes(data.id)) state.discovered.push(data.id);
    state.eggs = eggs.filter((item) => String(item.id) !== String(egg.id));
    try { if (typeof mvXP === 'function') mvXP(40, '孵化'); } catch (error) { console.warn('[Build12] hatch XP skipped', error); }
    try { if (typeof save === 'function') save(true); } catch (error) { console.error('[Build12] hatch save failed', error); }
    try { if (typeof renderAll === 'function') renderAll(); } catch (error) { console.error('[Build12] hatch render failed', error); }
    notify(`${data.name}が誕生！${home ? ' 住まいに登録しました' : '（居住枠に関係なく孵化）'}`);
    return true;
  }

  function startBattleAndChargeOnce() {
    const stage = Math.max(1, Math.min(35, Number($('stageSelect')?.value || state.stage || 1)));
    const unlocked = Math.max(1, Math.min(35, Number(state.maxStageUnlocked) || 1));
    if (stage > unlocked) { notify(`第${stage - 1}戦をクリアすると解放されます`); return false; }
    const ids = ['party1', 'party2', 'party3'].map((id) => Number($(id)?.value));
    if (ids.some((id) => !id || !dragon(id)) || new Set(ids).size !== 3) {
      notify('出場ドラゴンを重複なしで3体選択してください'); return false;
    }
    if (battle && !battle.done) { notify('現在のバトルを終了してから次の遠征に挑戦してください'); return false; }
    if (syncEnergy() < 1) { renderEnergy(); notify('バトルエナジーがありません。回復後に再挑戦してください'); return false; }
    if (typeof mv5StartBattleCore !== 'function') { notify('バトル本体が読み込まれていません。ページを再読み込みしてください'); return false; }

    const beforeBattle = battle;
    const beforeEnergy = state.battleEnergy;
    try {
      // Call the original, unwrapped 3v3 constructor. This creates the exact
      // battle structure expected by all attack, turn, and victory handlers.
      mv5StartBattleCore();
    } catch (error) {
      console.error('[Build12] battle constructor failed', error);
      battle = beforeBattle;
      state.battleEnergy = beforeEnergy;
      renderEnergy();
      notify('バトル準備に失敗しました。エナジーは消費していません');
      return false;
    }

    const validBattle = battle && battle !== beforeBattle && !battle.done &&
      Array.isArray(battle.team) && battle.team.length === 3 &&
      Array.isArray(battle.enemies) && battle.enemies.length === 3;
    if (!validBattle) {
      state.battleEnergy = beforeEnergy;
      renderEnergy();
      notify('3対3のバトルを作成できませんでした。エナジーは消費していません');
      return false;
    }

    // Charge once only after the original battle constructor has succeeded.
    state.battleEnergy = Math.max(0, beforeEnergy - 1);
    if (!Number(state.battleEnergyAt)) state.battleEnergyAt = Date.now();
    try {
      if (typeof save === 'function') save(true);
      renderEnergy();
      if (typeof updateBattle === 'function') updateBattle();
    } catch (error) { console.error('[Build12] post-start update failed', error); }
    return true;
  }

  // Replace every public handler after all legacy builds have loaded.
  hatch = hatchWithoutCapacity;
  startBattle = startBattleAndChargeOnce;

  // The real 3-vs-3 victory path is mv3FinishVictory(), not battleTurn's
  // return value. Record the stage at that authoritative point so progress
  // cannot be lost when a battleTurn wrapper or UI callback is bypassed.
  if (typeof mv3FinishVictory === 'function' && typeof mv12RecordClear === 'function') {
    const previousFinishVictory = mv3FinishVictory;
    mv3FinishVictory = function (log, reason) {
      if (!battle || battle.done) return;
      const clearedStage = Math.max(1, Math.min(35,
        Number(battle.stage) || Number(state.stage) || 1));
      state.stage = clearedStage;
      const winsBefore = Number(state.wins) || 0;
      previousFinishVictory(log, reason);
      if ((Number(state.wins) || 0) > winsBefore && battle && battle.result === 'victory') {
        state.stageRecords = state.stageRecords && typeof state.stageRecords === 'object' ? state.stageRecords : {};
        const record = state.stageRecords[clearedStage] || (state.stageRecords[clearedStage] = {
          clears: 0, firstClearAt: 0, bestHpPercent: 0
        });
        record.clears = Math.max(0, Number(record.clears) || 0) + 1;
        if (!record.firstClearAt) record.firstClearAt = Date.now();
        const teamMax = (battle.team || []).reduce((sum, unit) => sum + Number(unit.max || 0), 0);
        const teamHp = (battle.team || []).reduce((sum, unit) => sum + Math.max(0, Number(unit.hp || 0)), 0);
        if (teamMax > 0) record.bestHpPercent = Math.max(Number(record.bestHpPercent) || 0, Math.min(100, teamHp / teamMax * 100));
        state.maxStageUnlocked = Math.max(1, Number(state.maxStageUnlocked) || 1, Math.min(35, clearedStage + 1));
        state.stage = Math.min(35, clearedStage + 1);
        try { renderAll(); } catch (error) { console.error('[Build12] unlock render failed', error); }
        try { save(true); } catch (error) { console.error('[Build12] unlock save failed', error); }
        notify(clearedStage < 35 ? `第${clearedStage}戦クリア！ 第${clearedStage + 1}戦が解放されました` : '全35戦を制覇しました！');
      }
    };
  }

  if (typeof mv5SyncEnergy !== 'undefined') mv5SyncEnergy = syncEnergy;
  if (typeof mv7SyncEnergy !== 'undefined') mv7SyncEnergy = syncEnergy;
  if (typeof mv10SyncEnergy !== 'undefined') mv10SyncEnergy = syncEnergy;
  if (typeof mv11SyncEnergy !== 'undefined') mv11SyncEnergy = syncEnergy;
  if (typeof mv5RenderEnergy !== 'undefined') mv5RenderEnergy = renderEnergy;
  if (typeof mv7RenderEnergy !== 'undefined') mv7RenderEnergy = renderEnergy;
  if (typeof mv11RenderEnergy !== 'undefined') mv11RenderEnergy = renderEnergy;

  // Capture phase prevents old inline handlers from firing before our handler.
  document.addEventListener('click', function (event) {
    const target = event.target && event.target.closest ? event.target.closest('[data-hatch], #battleStart') : null;
    if (!target) return;
    if (target.matches('[data-hatch]')) {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      hatchWithoutCapacity(target.getAttribute('data-hatch'));
    } else if (target.id === 'battleStart') {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      startBattleAndChargeOnce();
    }
  }, true);

  // Rebind hatch controls after every egg-list redraw, including legacy renderers.
  const previousRenderBreed = renderBreed;
  renderBreed = function () {
    previousRenderBreed();
    const host = $('eggArea');
    if (!host) return;
    host.querySelectorAll('[data-hatch]').forEach((button) => {
      button.disabled = false;
      button.onclick = (event) => {
        event.preventDefault(); event.stopPropagation();
        hatchWithoutCapacity(button.getAttribute('data-hatch'));
      };
    });
  };

  const brand = document.querySelector('.brand small');
  if (brand) brand.textContent = 'ドラゴンの島 · Build12';
  const title = document.querySelector('title');
  if (title) title.textContent = 'Medievalville · Build12';
  window.MEDIEVALVILLE_BUILD = VERSION;
  window.MEDIEVALVILLE_BUILD_FIX = 'victory-stage-unlock-and-habitat-hatch';
  try { renderEnergy(); } catch (error) { console.warn('[Build12] energy UI init skipped', error); }
  try { if (typeof renderBreed === 'function') renderBreed(); } catch (error) { console.warn('[Build12] egg UI init skipped', error); }
})();
