/* Build15: active-dragon skill controls, reliable mouse/touch drag targeting, directional elemental wave beams. */
(function(){
 'use strict';
 const glyph={業火:'✹',清流:'❖',植物:'❧',旋風:'➶',雷電:'ϟ',大地:'⬟',金剛:'⬡'};
 const color={業火:'#ff6b25',清流:'#48d9f5',植物:'#83d64d',旋風:'#c7fff5',雷電:'#d7b7ff',大地:'#c58a4d',金剛:'#d8e7f7'};
 const required={業火:1,清流:1,植物:1,旋風:1,雷電:1,大地:1,金剛:9};
 let pointerDrag=null;
 const $=id=>document.getElementById(id);
 function activeSlot(){return battle?.team?.find(x=>Number(x.uid)===Number(battle.activeUid)&&x.hp>0)||null;}
 function beamPath(el,x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
  const pt=(t,o=0)=>`${(x1+dx*t+nx*o).toFixed(1)},${(y1+dy*t+ny*o).toFixed(1)}`;
  if(el==='業火')return `M${pt(0)} C${pt(.16,25)} ${pt(.22,-22)} ${pt(.38,4)} C${pt(.52,34)} ${pt(.64,-28)} ${pt(.78,5)} S${pt(.94,-8)} ${pt(1)}`;
  if(el==='清流')return `M${pt(0)} C${pt(.18,-20)} ${pt(.28,20)} ${pt(.46,0)} S${pt(.73,-20)} ${pt(1)} M${pt(0,13)} Q${pt(.5,38)} ${pt(1,8)} M${pt(0,-13)} Q${pt(.5,-38)} ${pt(1,-8)}`;
  if(el==='植物')return `M${pt(0)} C${pt(.18,-32)} ${pt(.24,32)} ${pt(.43,0)} S${pt(.72,-28)} ${pt(1)} M${pt(.12,8)} Q${pt(.25,55)} ${pt(.4,4)} Q${pt(.58,-42)} ${pt(.72,0)}`;
  if(el==='旋風')return `M${pt(0,-22)} C${pt(.2,-48)} ${pt(.3,42)} ${pt(.52,0)} S${pt(.78,-44)} ${pt(1,0)} M${pt(0,22)} C${pt(.22,48)} ${pt(.38,-35)} ${pt(.6,0)} S${pt(.82,36)} ${pt(1,0)}`;
  if(el==='雷電')return `M${pt(0)} L${pt(.18,-22)} L${pt(.31,16)} L${pt(.48,-29)} L${pt(.61,17)} L${pt(.78,-18)} L${pt(1)}`;
  if(el==='大地')return `M${pt(0)} L${pt(.16,-17)} L${pt(.26,0)} L${pt(.38,-30)} L${pt(.5,0)} L${pt(.64,-22)} L${pt(.76,0)} L${pt(.88,-15)} L${pt(1)}`;
  return `M${pt(0)} L${pt(.12,-15)} L${pt(.88,-15)} L${pt(1)} L${pt(.88,15)} L${pt(.12,15)} Z M${pt(.1)} L${pt(.88)}`;
 }
 function playWave(el,uid,targetIndex){
  const source=document.querySelector(`#myFighter .battle-ally[data-uid="${uid}"] .battle-unit-art`)||$('#myFighter');
  const target=document.querySelector(`#enemyFighter .enemy-slot[data-enemy="${targetIndex}"] .battle-unit-art`)||document.querySelector(`#enemyFighter .enemy-slot[data-enemy="${targetIndex}"]`);
  if(!source||!target)return;
  const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
  const x1=a.left+a.width*.55,y1=a.top+a.height*.5,x2=b.left+b.width*.48,y2=b.top+b.height*.5;
  const dx=x2-x1,dy=y2-y1,angle=Math.atan2(dy,dx)*180/Math.PI;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);svg.setAttribute('width','100%');svg.setAttribute('height','100%');svg.classList.add('mv15-beam-overlay');
  const defs=document.createElementNS(svg.namespaceURI,'defs'),filter=document.createElementNS(svg.namespaceURI,'filter');filter.setAttribute('id','mv15-glow');filter.innerHTML='<feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>';defs.appendChild(filter);svg.appendChild(defs);
  const path=beamPath(el,x1,y1,x2,y2);
  const back=document.createElementNS(svg.namespaceURI,'path');back.setAttribute('d',path);back.setAttribute('fill','none');back.setAttribute('stroke',color[el]||'#fff');back.setAttribute('stroke-width',el==='金剛'?24:19);back.setAttribute('stroke-linecap','round');back.setAttribute('stroke-linejoin','round');back.setAttribute('opacity','.5');back.setAttribute('filter','url(#mv15-glow)');
  const core=document.createElementNS(svg.namespaceURI,'path');core.setAttribute('d',path);core.setAttribute('fill','none');core.setAttribute('stroke',el==='業火'?'#fff0a1':el==='清流'?'#e9ffff':el==='植物'?'#eaffbd':'#ffffff');core.setAttribute('stroke-width',el==='金剛'?7:5);core.setAttribute('stroke-linecap','round');core.setAttribute('stroke-linejoin','round');core.setAttribute('stroke-dasharray','22 13');core.classList.add('mv15-beam-core');
  svg.append(back,core);document.body.appendChild(svg);
  const impact=document.createElement('div');impact.className='mv15-impact';impact.style.left=x2+'px';impact.style.top=y2+'px';impact.style.setProperty('--beam-color',color[el]||'#fff');impact.textContent=glyph[el]||'✦';document.body.appendChild(impact);
  setTimeout(()=>{svg.remove();impact.remove()},950);
 }
 function attack(el,uid,index){
  if(!battle||battle.done)return;
  const slot=activeSlot();if(!slot||Number(uid)!==Number(slot.uid)){toast('現在ターン中のドラゴンのアイコンを使ってください');return;}
  const target=battle.enemies?.[index];if(!target||target.hp<=0){toast('生きている敵を選んでください');return;}
  if(!glyph[el])return;
  // Apply damage/status through the game's canonical combat function, then draw the beam using the pre-rendered positions.
  playWave(el,uid,index);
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
 .mv15-beam-overlay{position:fixed;inset:0;z-index:100000;pointer-events:none;overflow:visible}.mv15-beam-core{stroke-dasharray:30 16;animation:mv15-beam-dash .58s linear forwards;filter:drop-shadow(0 0 7px white)}@keyframes mv15-beam-dash{from{stroke-dashoffset:280;opacity:.25}to{stroke-dashoffset:0;opacity:1}}
 .mv15-impact{position:fixed;z-index:100001;pointer-events:none;transform:translate(-50%,-50%) scale(.2);font-size:32px;font-weight:1000;color:white;text-shadow:0 0 8px var(--beam-color),0 0 20px var(--beam-color);animation:mv15-impact .55s ease-out forwards}@keyframes mv15-impact{35%{transform:translate(-50%,-50%) scale(1.7);opacity:1}100%{transform:translate(-50%,-50%) scale(2.2);opacity:0}}
 `;document.head.appendChild(style);
})();
