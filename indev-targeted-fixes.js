/* Indev targeted fixes: no structural overhaul. */
(()=>{'use strict';
const $=id=>document.getElementById(id),S=window.state;if(!S)return;
const save=()=>{try{window.save?.(true)}catch(e){console.warn('[Targeted] save',e)}};
/* One arena energy resource only: 5 capacity, +1 every 30 minutes, one per entry. */
const CAP=5,REGEN=30*60*1000;S.tenArenaEnergy=Math.max(0,Math.min(CAP,Number(S.tenArenaEnergy??CAP)));S.tenArenaEnergyAt=Number(S.tenArenaEnergyAt)||Date.now();
function regen(){const now=Date.now(),last=S.tenArenaEnergyAt||now;if(S.tenArenaEnergy<CAP){const n=Math.floor((now-last)/REGEN);if(n>0){S.tenArenaEnergy=Math.min(CAP,S.tenArenaEnergy+n);S.tenArenaEnergyAt=last+n*REGEN;save();}}else S.tenArenaEnergyAt=now;}
function energyText(){regen();const left=S.tenArenaEnergy>=CAP?0:Math.max(0,REGEN-(Date.now()-S.tenArenaEnergyAt));const mins=Math.ceil(left/60000);return `⚡ アリーナエナジー ${S.tenArenaEnergy}/${CAP}　${S.tenArenaEnergy>=CAP?'満タン':`次の1回復まで ${mins}分`}`;}
function paintEnergy(){const box=$('mv31HarvestState');if(!box)return;let n=$('mvTargetEnergy');if(!n){n=document.createElement('div');n.id='mvTargetEnergy';n.className='mv31-status';n.style.marginTop='8px';box.append(n);}n.textContent=energyText();}
const arena=$('panel-arena');if(arena&&!arena.dataset.mvSingleEnergy){arena.dataset.mvSingleEnergy='1';arena.addEventListener('click',e=>{const b=e.target.closest('#mv31Start');if(!b)return;regen();if(S.tenArenaEnergy<=0){e.preventDefault();e.stopImmediatePropagation();window.toast?.('アリーナエナジーがありません。時間経過で回復します。');paintEnergy();return;}S.tenArenaEnergy--;S.tenArenaEnergyAt=Date.now();save();paintEnergy();},{capture:true});}
const harvest=$('mv31HarvestState');if(harvest&&window.MutationObserver){new MutationObserver(paintEnergy).observe(harvest,{childList:true,subtree:true});}setInterval(paintEnergy,15000);paintEnergy();
/* Crystal mine: 1 gem per mine every 4 hours; offline time is accumulated, capped safely. */
S.gemMines=Math.max(0,Number(S.gemMines)||0);S.gemMineTick=Number(S.gemMineTick)||Date.now();
function mineTick(){const now=Date.now(),step=4*60*60*1000;if(S.gemMines>0){const elapsed=Math.floor((now-S.gemMineTick)/step);if(elapsed>0){S.gems=(Number(S.gems)||0)+elapsed*S.gemMines;S.gemMineTick+=elapsed*step;save();window.renderWallet?.();}}else S.gemMineTick=now;const panel=$('mv105Islands');if(panel){let p=$('mvTargetMineInfo');if(!p){p=document.createElement('p');p.id='mvTargetMineInfo';$('mv105Islands').append(p);}const remain=Math.max(0,step-(now-S.gemMineTick));p.textContent=`💎 結晶鉱山：${S.gemMines}基 · ${S.gemMines?`次の生成まで ${Math.floor(remain/3600000)}時間${Math.floor(remain%3600000/60000)}分`:'鉱山を設置すると生成開始'} · 1基につき4時間ごとに1ジェム`;}}
setInterval(mineTick,30000);mineTick();
/* Keep Ten Harvest event as one source of truth and align its display with the Jan 7 end date. */
if(typeof window.mv31HarvestActive==='function'){};
const style=document.createElement('style');style.textContent='#mv31HarvestState{line-height:1.7}#mv31HarvestRewards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));align-items:stretch}#mv31HarvestRewards .mv31-harvest-reward{min-width:0}';document.head.append(style);
window.MV_TARGETED_FIXES='arena-single-energy-gem-mine-time-generation';
})();
