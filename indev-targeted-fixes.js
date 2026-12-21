/* Indev targeted fixes: canonical arena energy and compatibility-only UI. */
(()=>{'use strict';
const $=id=>document.getElementById(id),S=window.state;if(!S)return;
const save=()=>{try{window.save?.(true)}catch(e){console.warn('[Targeted] save',e)}};
/* Arena energy has one canonical field: state.battleEnergy. The former
   tenArenaEnergy pool charged a second time on the same arena entry and is
   intentionally retired. Existing battleEnergy saves remain untouched. */
function syncArenaEnergy(){
  const max=Math.max(5,Math.min(8,Number(S.battleEnergyMax)||5));
  S.battleEnergyMax=max;
  S.battleEnergy=Math.max(0,Math.min(max,Number(S.battleEnergy??max)));
  const now=Date.now();let stamp=Number(S.battleEnergyAt)||now;
  if(S.battleEnergy>=max){S.battleEnergyAt=now;return S.battleEnergy;}
  const gained=Math.floor(Math.max(0,now-stamp)/1200000);
  if(gained){S.battleEnergy=Math.min(max,S.battleEnergy+gained);stamp+=gained*1200000;}
  S.battleEnergyAt=S.battleEnergy>=max?now:stamp;
  return S.battleEnergy;
}
function paintEnergy(){
  const host=$('mv31Arena');if(!host)return;
  let box=$('mvTargetEnergy');if(!box){box=document.createElement('div');box.id='mvTargetEnergy';box.className='mv31-status';box.style.margin='8px 0';const anchor=host.querySelector('.mv31-arena-top');(anchor||host).insertAdjacentElement(anchor?'afterend':'afterbegin',box);}
  const max=S.battleEnergyMax,n=syncArenaEnergy(),left=n>=max?0:Math.max(0,1200000-(Date.now()-Number(S.battleEnergyAt||Date.now())));
  box.textContent=`⚡ アリーナエナジー ${n}/${max}　${n>=max?'満タン':`次の1回復まで ${Math.floor(left/60000)}分 ${Math.floor(left%60000/1000)}秒`} · 20分ごとに1回復 · 10ジェムで1回復`;
}
// No second arena-start listener: indev-1.0.4.js is the sole consumer and
// indev-1.0.4-stability.js is the sole gem-refill handler.
if(!window.__MV_ARENA_ENERGY_CANONICAL__){window.__MV_ARENA_ENERGY_CANONICAL__=true;syncArenaEnergy();paintEnergy();window.addEventListener('load',paintEnergy);setInterval(paintEnergy,15000);}
/* Gem mine accrual and installation are owned by indev-1.0.5-final-fixes.js.
   Do not run a second timer or second accrual path here. */
const style=document.createElement('style');style.textContent='#mv31Arena #mvTargetEnergy{line-height:1.65;padding:9px 12px;border:1px solid #b9cbb9;border-radius:10px;background:#edf4ed;color:#263a30;font-weight:700}#mv31HarvestState{line-height:1.7}#mv31HarvestRewards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));align-items:stretch}#mv31HarvestRewards .mv31-harvest-reward{min-width:0}';document.head.append(style);
window.MV_TARGETED_FIXES='canonical-arena-energy-single-consumer-single-refill-single-mine-accrual';
})();
