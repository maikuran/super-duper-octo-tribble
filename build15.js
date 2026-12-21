/* Build15: active-dragon skill controls and reliable mouse/touch drag targeting. */
(function(){
 'use strict';
 const glyph={業火:'✹',清流:'❖',植物:'❧',旋風:'➶',雷電:'ϟ',大地:'⬟',金剛:'⬡'};
 const color={業火:'#ff6b25',清流:'#48d9f5',植物:'#83d64d',旋風:'#c7fff5',雷電:'#d7b7ff',大地:'#c58a4d',金剛:'#d8e7f7'};
 const required={業火:1,清流:1,植物:1,旋風:1,雷電:1,大地:1,金剛:9};
 let pointerDrag=null;
 const $=id=>document.getElementById(id);
 function activeSlot(){return battle?.team?.find(x=>Number(x.uid)===Number(battle.activeUid)&&x.hp>0)||null;}
 function attack(el,uid,index){
  if(!battle||battle.done)return;
  const slot=activeSlot();if(!slot||Number(uid)!==Number(slot.uid)){toast('現在ターン中のドラゴンのアイコンを使ってください');return;}
  const target=battle.enemies?.[index];if(!target||target.hp<=0){toast('生きている敵を選んでください');return;}
  if(!glyph[el])return;
  // Apply damage/status through the game's canonical combat function, then draw the beam using the pre-rendered positions.
  // Current SVG wave is played by the canonical combat wrapper.
  battleTurn(true,el,Number(uid),Number(index));
 }
 function render(){
  const dock=$('battleSkillDock');if(!dock)return;
  if(!battle){dock.innerHTML='<div class="mv15-empty-skill">⚔️ バトル開始後、行動中ドラゴンの属性アイコンが表示されます</div>';return;}
  if(battle.done){dock.innerHTML='<div class="battle-finished">戦闘終了</div>';return;}
  const active=activeSlot();if(!active){dock.innerHTML='<div class="mv15-empty-skill">行動できるドラゴンがいません</div>';return;}
  const d=dragon(active.uid);if(!d)return;
  const primary=spec(d.species).element;
  const elements=[...new Set([primary,...(d.elements||[])])].filter(el=>glyph[el]&&Number(state.level||1)>=(required[el]||99));
  if(!Number.isInteger(battle.selectedTarget)||!battle.enemies?.[battle.selectedTarget]||battle.enemies[battle.selectedTarget].hp<=0)battle.selectedTarget=battle.enemies?.findIndex(e=>e.hp>0)??-1;
  dock.innerHTML=`<div class="mv15-turn-head"><b>行動中：${esc(spec(d.species).name)}</b><small>このドラゴンの属性アイコンだけ表示 · 敵へドラッグして波動攻撃</small></div><div class="mv15-skill-row">${elements.map(el=>`<button type="button" class="mv15-skill-icon" draggable="true" data-uid="${active.uid}" data-element="${el}" aria-label="${el}波動で攻撃" title="${el}波動で攻撃"><span class="mv15-glyph" style="--skill-color:${color[el]}">${glyph[el]}</span><b>${el}</b></button>`).join('')}</div><div class="mv15-target-label">攻撃対象：${battle.selectedTarget>=0?esc(battle.enemies[battle.selectedTarget].name):'敵を選択してください'}　<span>アイコンのクリック攻撃にも対応</span></div>`;
  dock.querySelectorAll('.mv15-skill-icon').forEach(btn=>{
   btn.addEventListener('dragstart',ev=>{ev.dataTransfer.setData('text/plain',JSON.stringify({uid:Number(active.uid),element:btn.dataset.element}));ev.dataTransfer.effectAllowed='copy';btn.classList.add('is-dragging');});
   btn.addEventListener('dragend',()=>btn.classList.remove('is-dragging'));
   btn.addEventListener('click',()=>{const idx=battle.selectedTarget>=0?battle.selectedTarget:battle.enemies.findIndex(e=>e.hp>0);if(idx>=0)attack(btn.dataset.element,Number(active.uid),idx);});
   btn.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')return;if(ev.button!==0)return;pointerDrag={uid:Number(active.uid),element:btn.dataset.element,startX:ev.clientX,startY:ev.clientY,moved:false};btn.classList.add('is-pointer-dragging');});
  });
  document.querySelectorAll('#enemyFighter .enemy-slot').forEach((slot,i)=>{
   const valid=()=>battle&&!battle.done&&battle.enemies?.[i]?.hp>0;
   slot.classList.toggle('target-selected',i===battle.selectedTarget);
   slot.ondragover=ev=>{if(valid()){ev.preventDefault();ev.dataTransfer.dropEffect='copy';slot.classList.add('mv15-drop-ready');}};
   slot.ondragleave=()=>slot.classList.remove('mv15-drop-ready');
   slot.ondrop=ev=>{ev.preventDefault();ev.stopPropagation();slot.classList.remove('mv15-drop-ready');if(!valid())return;let p;try{p=JSON.parse(ev.dataTransfer.getData('text/plain')||'{}');}catch(_){return;}attack(p.element,Number(p.uid),i);};
   slot.onclick=ev=>{if(pointerDrag?.moved)return;if(!valid()||ev.target.closest('button'))return;battle.selectedTarget=i;render();};
  });
 }
 document.addEventListener('pointermove',ev=>{if(!pointerDrag)return;if(Math.hypot(ev.clientX-pointerDrag.startX,ev.clientY-pointerDrag.startY)>7){pointerDrag.moved=true;document.body.classList.add('mv15-dragging-skill');}});
 document.addEventListener('pointerup',ev=>{if(!pointerDrag)return;const p=pointerDrag;pointerDrag=null;document.body.classList.remove('mv15-dragging-skill');document.querySelectorAll('.is-pointer-dragging').forEach(x=>x.classList.remove('is-pointer-dragging'));if(!p.moved)return;const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('#enemyFighter .enemy-slot');if(hit){const idx=Number(hit.dataset.enemy);attack(p.element,p.uid,idx);} });
 document.addEventListener('pointercancel',()=>{pointerDrag=null;document.body.classList.remove('mv15-dragging-skill');document.querySelectorAll('.is-pointer-dragging').forEach(x=>x.classList.remove('is-pointer-dragging'));});
 window.renderBattleSkills=render;try{renderBattleSkills=render;}catch(_){}
 const oldStart=window.startBattle;if(typeof oldStart==='function'&&!oldStart.__mv15SkillWrapped){const wrapped=function(){const r=oldStart.apply(this,arguments);render();return r;};wrapped.__mv15SkillWrapped=true;window.startBattle=wrapped;try{startBattle=wrapped;}catch(_){}}
 document.addEventListener('DOMContentLoaded',render);window.addEventListener('load',()=>setTimeout(render,0));
 const style=document.createElement('style');style.textContent=`
 #battleSkillDock{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important;min-height:100px!important;padding:14px!important;background:linear-gradient(145deg,#f5f8f0,#e5eee3)!important;border:1px solid #b8cbb6!important;}
 .mv15-turn-head{display:flex;flex-direction:column;gap:4px;color:#263f32}.mv15-turn-head b{font-size:14px}.mv15-turn-head small,.mv15-target-label{font-size:11px;color:#65796a}
 .mv15-skill-row{display:flex;flex-wrap:wrap;gap:10px;min-height:76px;align-items:center}
 .mv15-skill-icon{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;min-width:76px!important;min-height:76px!important;padding:8px!important;border:1px solid #b9cbb5!important;border-radius:14px!important;background:linear-gradient(150deg,#fff,#edf4e9)!important;color:#294632!important;box-shadow:0 4px 12px #263c251c!important;cursor:grab!important;touch-action:none!important;user-select:none!important;-webkit-user-drag:element!important}
 .mv15-glyph{display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:radial-gradient(circle at 30% 20%,#fff,color-mix(in srgb,var(--skill-color),white 20%) 35%,var(--skill-color));border:1px solid #ffffffaa;color:white;font-size:29px;font-weight:1000;text-shadow:0 2px 4px #17251c88;box-shadow:0 3px 10px color-mix(in srgb,var(--skill-color),transparent 45%)}
 .mv15-skill-icon b{font-size:11px}.mv15-skill-icon.is-dragging,.mv15-skill-icon.is-pointer-dragging{opacity:.48;transform:scale(.94)}.mv15-dragging-skill{cursor:grabbing!important}
 .enemy-slot.mv15-drop-ready{outline:3px dashed #f4d06d!important;outline-offset:4px!important;filter:brightness(1.2)!important}.mv15-target-label span{margin-left:6px}.mv15-empty-skill{padding:10px;color:#536c5a;font-size:12px}
 `;document.head.appendChild(style);
})();
