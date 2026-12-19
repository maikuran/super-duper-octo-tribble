/* Indev1.0.3 final interaction pass. Keeps version and project/archive names unchanged. */
(()=>{'use strict';
const VERSION='Indev1.0.3';
const $=id=>document.getElementById(id);
const iconFile={'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','ボイド':'void','金剛':'adamant'};
const iconButton=(el)=>{const img=document.createElement('img');img.src=`assets/elements/${iconFile[el]||'fire'}-sigil.png`;img.alt='';img.draggable=false;img.width=30;img.height=30;return img;};

// Star King is a three-element dragon: Void, Lightning and Adamant.
try{
 const s=species?.find(x=>x.id==='star_king_void');
 if(s){s.element='ボイド';s.elements=['ボイド','雷電','金剛'];s.hp=Math.max(1,Number(s.hp)||158);s.atk=Math.max(1,Number(s.atk)||28);s.shape='Winged';s.shapeType='Winged';s.bodyType='Winged';s.flight=true;}
 for(const d of state?.dragons||[])if(d.species==='star_king_void'){d.elements=['ボイド','雷電','金剛'];d.flight=true;d.shape='Winged';}
 if(typeof save==='function')save(true);
}catch(e){console.warn('[Indev1.0.3] Star King element migration',e);}

// Academy: keep the real cost/level/temple checks, but make the control tappable.
// The previous disabled attribute swallowed touch/click events before the helpful validation ran.
const academy=$('skillTrees');
if(academy){
 const unlockTap=()=>{const b=$('p102LearnSkill');if(!b)return;b.disabled=false;b.removeAttribute('disabled');b.setAttribute('aria-disabled','false');b.style.pointerEvents='auto';b.style.touchAction='manipulation';};
 const mo=new MutationObserver(unlockTap);mo.observe(academy,{childList:true,subtree:true});unlockTap();
 academy.addEventListener('click',e=>{const b=e.target.closest('#p102LearnSkill');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const handler=b.onclick;if(typeof handler==='function')handler.call(b,e);},true);
}
const arena=$('mv31Arena');
if(arena){
 const sync=()=>{
  const teams=arena.querySelector('.mv31-teams');if(teams){teams.classList.add('battle-arena');teams.querySelectorAll('.mv31-team').forEach(t=>t.classList.add('fighter'));}
  arena.querySelectorAll('.mv31-unit').forEach(u=>{u.classList.add('battle-unit');u.querySelector('.mv31-unit-art')?.classList.add('fighter-art');});
  arena.querySelector('.mv31-actions')?.classList.add('battle-controls');
  arena.querySelectorAll('[data-mv31-skill]').forEach(b=>{const el=b.dataset.mv31Skill;if(!b.querySelector("img"))b.replaceChildren(iconButton(el));b.title=`${el}スキル`;b.setAttribute('aria-label',`${el}スキル`);});
 };
 new MutationObserver(sync).observe(arena,{childList:true,subtree:true});sync();
}

// Expedition attack controls: attribute sigils only, no redundant text labels.
const baseRender=window.renderBattleSkills;
if(typeof baseRender==='function'){
 const wrapped=function(){const out=baseRender.apply(this,arguments);const dock=$('battleSkillDock');if(!dock)return out;
  dock.querySelectorAll('.element-drag,[data-element]').forEach(b=>{const el=b.dataset.element;if(!iconFile[el])return;b.replaceChildren(iconButton(el));b.title=`${el}属性攻撃`;b.setAttribute('aria-label',`${el}属性攻撃`);b.style.minWidth='48px';b.style.minHeight='48px';b.style.display='inline-grid';b.style.placeItems='center';b.style.touchAction='none';});
  dock.querySelectorAll(".element-drag,[data-element]").forEach(b=>{const el=b.dataset.element;if(!el)return;b.onclick=()=>{const uid=Number(b.dataset.uid)||Number(b.closest("[data-uid]")?.dataset.uid);const d=typeof dragon==="function"?dragon(uid):null;if(!d||typeof battleTurn!=="function")return;const rank=Number(d.skillNodes?.[el]||0);const target=Array.isArray(battle?.enemies)?Math.max(0,battle.enemies.findIndex(x=>x.hp>0)):0;battleTurn(rank>0,el,uid,target);};});
  return out;
 };
 window.renderBattleSkills=wrapped;try{renderBattleSkills=wrapped}catch(_){}
}

// A dragon with no learned skill still has a normal damaging attack.
// The academy wrapper only blocks useSkill=true; useSkill=false remains the base attack path.
if(typeof window.battleTurn==='function'){
 const baseTurn=window.battleTurn;
 const wrapped=function(useSkill=true,element=null,uid=null,targetIndex=0,...rest){
  if(useSkill===false)return baseTurn.call(this,false,element,uid,targetIndex,...rest);
  return baseTurn.call(this,useSkill,element,uid,targetIndex,...rest);
 };
 window.battleTurn=wrapped;try{battleTurn=wrapped}catch(_){}
}

const style=document.createElement('style');style.id='indev103-final-polish-css';style.textContent=`
 #p102LearnSkill{display:inline-flex!important;align-items:center;justify-content:center;min-height:52px!important;min-width:180px!important;position:relative!important;z-index:40!important;pointer-events:auto!important;touch-action:manipulation!important;cursor:pointer!important}
 #p102LearnSkill:disabled{opacity:1!important;filter:none!important}
 #skillTrees,.p102-skill-detail,.p102-skill-detail footer{position:relative;z-index:5;pointer-events:auto}
 #battleSkillDock .element-drag,#battleSkillDock [data-element],#mv31Actions [data-mv31-skill],#mv31Actions [data-mv31-basic]{width:50px!important;height:50px!important;min-width:50px!important;min-height:50px!important;padding:7px!important;display:inline-grid!important;place-items:center!important;border-radius:13px!important;touch-action:none!important}
 #battleSkillDock .element-drag img,#battleSkillDock [data-element] img,#mv31Actions [data-mv31-skill] img{width:34px!important;height:34px!important;object-fit:contain!important;pointer-events:none!important}
 #mv31Actions .mv31-action-icons{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}
 #mv31Actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}
 #mv31Arena .mv31-teams{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:12px!important;align-items:stretch!important}
 #mv31Arena .mv31-team-list{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}
 #mv31Arena .mv31-unit{min-width:0!important;box-sizing:border-box!important;overflow:visible!important}
 #mv31Arena .mv31-unit-art{height:clamp(82px,14vh,132px)!important;overflow:visible!important}
 #mv31Arena .mv31-actions button{touch-action:manipulation!important;min-height:46px!important}
 @media(max-width:680px){#mv31Arena .mv31-teams{grid-template-columns:1fr!important}#mv31Arena .mv31-team-list{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
 `;document.head.appendChild(style);
window.MV_INDEV_103_FINAL={version:VERSION,starKingElements:['ボイド','雷電','金剛'],instantHatchCost:'8 gems base + 8 per remaining hour',academyTapFix:true,arenaUsesExpeditionLayout:true,attributeButtonsIconOnly:true};
console.info('[Indev1.0.3] final interaction and UI pass loaded; version unchanged.');
})();
