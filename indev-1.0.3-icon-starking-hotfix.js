/* Indev1.0.3 hotfix: visible inline SVG attack emblems, full-card academy taps,
   and strict three-element Star King data. Loaded after every prior patch. */
(()=>{'use strict';
const VERSION='Indev1.0.3', $=id=>document.getElementById(id);
const ATTR=['業火','清流','植物','旋風','雷電','大地','ボイド','金剛','Prism'];
const colors={業火:'#ef633d',清流:'#38a9d0',植物:'#63a85a',旋風:'#62aaa0',雷電:'#e5bd42',大地:'#a17b53',ボイド:'#9874d2',金剛:'#7c9fa9',Prism:'#c17de8'};
const paths={
業火:'<path d="M25 3C27 13 16 15 20 26c-5-3-7-8-6-13C5 22 7 39 19 44c13 5 25-5 22-18-1-6-5-10-10-15 1 8-2 10-5 12 1-8-1-14-1-20Z"/>',
清流:'<path d="M24 3C18 13 8 23 8 31a16 16 0 0 0 32 0C40 23 30 13 24 3Z"/><path d="M15 31q2 9 10 10"/>',
植物:'<path d="M40 7C20 7 8 15 8 29c0 8 6 13 13 11C35 36 40 21 40 7Z"/><path d="M12 39c8-10 14-15 24-25"/>',
旋風:'<path d="M7 17h25c8 0 8-9 2-9-3 0-5 2-5 4M5 25h34c7 0 7 10 0 10-3 0-5-2-5-4M10 33h12"/>',
雷電:'<path d="M28 3 10 27h12l-3 18 19-26H26l2-16Z"/>',
大地:'<path d="m24 4 17 12-5 23H12L7 16 24 4Z"/><path d="m16 18 8 7 9-7M24 25v14"/>',
ボイド:'<path d="m24 3 5 13 14 2-10 9 3 14-12-7-12 7 3-14-10-9 14-2 5-13Z"/><circle cx="24" cy="24" r="5"/>',
金剛:'<path d="M24 3 42 17 35 42H13L6 17 24 3Z"/><path d="M24 3v39M6 17h36"/>'};
paths.Prism='<path d="M24 2 33 17 46 22 34 31 30 46 24 37 18 46 14 31 2 22 15 17Z"/><path d="M24 2v35M15 17l19 14M33 17 14 31M2 22h44"/>';
function icon(el){const c=colors[el]||colors.ボイド,p=paths[el]||paths.ボイド;return `<svg class="mv103-attribute-svg" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="21" fill="${c}" fill-opacity=".17" stroke="${c}" stroke-width="2.2"/><g fill="none" stroke="${c}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">${p}</g></svg>`}
function activeBattle(){return typeof battle!=='undefined'&&battle&&!battle.done?battle:null}
function renderAttackDock(){const b=activeBattle(),dock=$('battleSkillDock');if(!dock)return;if(!b){return}const team=b.team||[],ally=team.find(x=>x.uid===b.activeUid&&x.hp>0)||team.find(x=>x.hp>0);if(!ally)return;const d=typeof dragon==='function'?dragon(ally.uid):null;if(!d)return;let s={};try{s=spec(d.species)||{}}catch(_){}const elements=[...new Set([...(s.elements||[]),s.element,...(d.elements||[])])].filter(e=>ATTR.includes(e));const enemies=b.enemies||[],first=enemies.findIndex(e=>e.hp>0);dock.innerHTML=`<div class="mv103-attack-heading">${String(s.name||'ドラゴン')} の属性攻撃</div><div class="mv103-attack-icons">${elements.map(el=>{const rank=Number(d.skillNodes?.[el]||0);return `<button type="button" class="element-drag polished-element-drag mv103-icon-only" data-uid="${ally.uid}" data-element="${el}" data-rank="${rank}" draggable="true" aria-label="${el}属性攻撃" title="${el}属性攻撃 · ${rank?'スキルRank '+rank:'通常攻撃'}">${icon(el)}</button>`}).join('')}</div><div class="mv103-attack-hint">属性紋章を敵へドラッグ、またはタップして攻撃</div>`;
 dock.querySelectorAll('.mv103-icon-only').forEach(btn=>{const action=i=>{const rank=Number(btn.dataset.rank||0);if(typeof battleTurn==='function')battleTurn(rank>0,btn.dataset.element,Number(btn.dataset.uid),i)};btn.addEventListener('click',()=>action(first));btn.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',JSON.stringify({uid:Number(btn.dataset.uid),element:btn.dataset.element,rank:Number(btn.dataset.rank)}));e.dataTransfer.effectAllowed='copy'});});
 const slots=$('enemyFighter')?.querySelectorAll('.enemy-slot')||[];slots.forEach((slot,i)=>{slot.ondragover=e=>{if(activeBattle())e.preventDefault()};slot.ondrop=e=>{e.preventDefault();try{const data=JSON.parse(e.dataTransfer.getData('text/plain'));const rank=Number(data.rank||0);battleTurn(rank>0,data.element,Number(data.uid),i)}catch(_){}}});
}
window.renderBattleSkills=renderAttackDock;try{renderBattleSkills=renderAttackDock}catch(_){}
// The arena uses the same inline SVG marks and icon-only attack controls.
function polishArena(){const host=$('mv31Arena')||$('panel-arena');if(!host)return;host.querySelectorAll('.mv31-element-button').forEach(btn=>{const el=btn.dataset.mv31Skill;if(!ATTR.includes(el))return;btn.innerHTML=icon(el);btn.setAttribute('aria-label',`${el}属性攻撃`);btn.title=`${el}属性攻撃`;});}
const arenaObserver=new MutationObserver(()=>polishArena());const arenaHost=$('panel-arena');if(arenaHost)arenaObserver.observe(arenaHost,{subtree:true,childList:true});polishArena();
// Academy: capture the entire description card in the capture phase, so tapping
// its heading, explanatory paragraph, or empty area invokes the same purchase.
function academyPurchase(row){if(typeof state==='undefined')return;const host=$('skillTrees');if(!host)return;const uid=Number(host.dataset.selectedDragon),d=(state.dragons||[]).find(x=>Number(x.uid)===uid);if(!d)return;const el=row.dataset.p102RowElement||host.dataset.selectedElement||'業火',wanted=Number(row.dataset.p102Rank||0),rank=Number(d.skillNodes?.[el]||0);if(wanted<=rank){toast('このRankは習得済みです');return}if(wanted!==rank+1){toast('先に前のRankを習得してください');return}
 const costs=[1,1,1,2,2,3,3,4,4,25],cost=costs[wanted-1],playerReq=wanted===10?30:wanted===9?24:wanted===8?20:wanted===7?17:wanted===6?14:wanted===5?11:wanted===4?8:wanted===3?6:wanted===2?3:1,templeReq=wanted>=10?3:wanted>=9?2:wanted>=7?1:0;
 const ownLevel=Math.max(1,Math.floor(Number(d.level)||1)),temple=Number(state.temples?.[el]||0),building=(state.objects||[]).find(o=>o.type==='temple'&&o.houseElement===el),templeNow=building&&Number(building.readyAt||0)>Date.now()?Math.max(0,temple-1):temple;
 if(ownLevel<wanted){toast(`このRankにはドラゴンLv.${wanted}が必要です`);return}if(Number(state.level||1)<playerReq){toast(`プレイヤーLv.${playerReq}が必要です`);return}if(templeNow<templeReq){toast(`${el}神殿Lv.${templeReq}が必要です`);return}if(Number(state.skillPoints||0)<cost){toast(`スキルポイントが${cost}必要です`);return}
 state.skillPoints-=cost;d.skillNodes=d.skillNodes||{};d.skillNodes[el]=wanted;try{renderWallet()}catch(_){}try{window.renderSkills?.()}catch(_){}try{save(true)}catch(_){}toast(`${(typeof spec==='function'?spec(d.species)?.name:'ドラゴン')||'ドラゴン'}が${el} Rank ${wanted}を習得しました`);
}
const academy=$('skillTrees');if(academy&&!academy.dataset.mv103TapBound){academy.dataset.mv103TapBound='1';academy.addEventListener('click',e=>{const row=e.target.closest('.p102-rank-row');if(!row||!academy.contains(row))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();academyPurchase(row)},true);academy.addEventListener('keydown',e=>{const row=e.target.closest('.p102-rank-row');if(!row||!academy.contains(row)||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();academyPurchase(row)},true);}
// Normalize existing and future Star King records to exactly three attributes.
const STAR=['ボイド','旋風','雷電'];try{const s=spec('star_king_void');if(s){s.element='ボイド';s.elements=STAR.slice();s.name='スターキング';s.nameJa='スターキング';s.nameEn='Star King';s.desc='ボイド・旋風・雷電の三属性を操る、星冠と星環を備えた飛竜。';s.descEn='A three-element dragon of Void, Wind and Lightning, crowned with a radiant star-ring.';}for(const d of (state.dragons||[]).filter(x=>x.species==='star_king_void')){d.element='ボイド';d.elements=STAR.slice();d.shape='Winged';d.shapeType='Winged';}save(true)}catch(_){}
const css=document.createElement('style');css.id='mv103-svg-visible-hotfix';css.textContent=`
#battleSkillDock .mv103-attack-icons{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:10px!important}
#battleSkillDock .mv103-icon-only{width:58px!important;height:58px!important;min-width:58px!important;min-height:58px!important;display:grid!important;place-items:center!important;padding:6px!important;overflow:visible!important;color:#243b34!important;font-size:0!important;line-height:0!important;border:1px solid #b7c9b8!important;border-radius:13px!important;background:linear-gradient(145deg,#fff,#e9f0e6)!important;box-shadow:0 3px 8px #203d2b22!important}
#battleSkillDock .mv103-icon-only svg,.mv31-element-button .mv103-attribute-svg{display:block!important;width:42px!important;height:42px!important;min-width:42px!important;min-height:42px!important;max-width:none!important;max-height:none!important;overflow:visible!important;opacity:1!important;visibility:visible!important}
#battleSkillDock .mv103-icon-only:disabled{opacity:1!important;filter:none!important;cursor:grab!important}
.mv103-attack-heading{font-weight:900;color:#30473a}.mv103-attack-hint{font-size:11px;color:#6a786b;margin-top:5px}
#panel-arena .mv31-actions{display:flex!important;align-items:center!important;justify-content:center!important;gap:9px!important;flex-wrap:wrap!important;padding:12px!important;border:1px solid #b8c8b3!important;border-radius:14px!important;background:linear-gradient(145deg,#f4f7ee,#e5eee3)!important;color:#30473a!important}
#panel-arena .mv31-element-button{width:54px!important;height:54px!important;min-width:54px!important;display:grid!important;place-items:center!important;padding:5px!important;font-size:0!important;line-height:0!important;border:1px solid #b8cbb6!important;border-radius:12px!important;background:linear-gradient(145deg,#fff,#e9f0e6)!important;color:#344a3b!important}
#panel-arena .mv31-element-button svg{width:40px!important;height:40px!important;display:block!important}
#panel-arena .mv31-actions .mv31-status{font-size:11px!important}
.p102-rank-row{cursor:pointer!important;touch-action:manipulation!important;-webkit-tap-highlight-color:transparent!important;pointer-events:auto!important;position:relative!important;z-index:1!important}
.p102-rank-row>*{pointer-events:none!important}.p102-rank-row p,.p102-rank-row b,.p102-rank-row small,.p102-rank-row .rank-state{pointer-events:none!important}
`;document.head.appendChild(css);
window.MV103IconStarHotfix={version:VERSION,inlineSvg:true,arenaSvg:true,academyWholeCardTap:true,starKingElements:STAR.slice()};
console.info('[Indev1.0.3] inline SVG battle icons and three-element Star King hotfix loaded');
})();
