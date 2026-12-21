/* Indev1.0.4 final Gem + Prism correction.
 * Keeps the current layered battle-wave renderer and Void effects intact.
 * Prism icons are inline SVG so no path/fallback can substitute the Void glyph.
 */
(()=>{'use strict';
let serial=0;
const prismSvg=(size='small')=>{
  const id='mv104PrismFinal'+(++serial),px=size==='large'?42:size==='tiny'?20:30;
  return `<svg class="mv104-prism-final-svg" width="${px}" height="${px}" viewBox="0 0 48 48" role="img" aria-label="Prism / プリズム属性" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#f04483"/><stop offset=".18" stop-color="#ffad45"/><stop offset=".36" stop-color="#f2e65c"/><stop offset=".54" stop-color="#5ed58b"/><stop offset=".72" stop-color="#51c7e9"/><stop offset=".88" stop-color="#777be9"/><stop offset="1" stop-color="#d47be8"/></linearGradient></defs><path d="M12 4h24l10 13-22 27L2 17Z" fill="url(#${id})" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 4 24 44 2 17M36 4 24 44 46 17M12 4h24L24 17Z" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 4 24 17 36 4M2 17h44" fill="none" stroke="#fff" stroke-width="1.6" opacity=".95"/></svg>`;
};
const style=document.createElement('style');
style.textContent=`.mv104-prism-final-svg{display:inline-block!important;flex:0 0 auto!important;width:30px;height:30px;vertical-align:middle;overflow:visible;filter:drop-shadow(0 1px 4px #8b4fbf88)}.element-drag .mv104-prism-final-svg{width:36px;height:36px}.mv31-element-button[data-mv31-skill="Prism"] .mv104-prism-final-svg{width:100%;height:100%}.mv104-prism-drag .mv104-prism-drag-svg{display:block!important;visibility:visible!important;opacity:1!important}`;
document.head.append(style);
const priorIcon=window.mvElementIcon;
const fixedIcon=function(element,size='tiny'){
  if(element==='Prism')return `<span class="mv104-prism-icon-wrap" title="Prism" aria-label="Prism">${prismSvg(size==='large'?'large':size==='tiny'?'tiny':'small')}</span>`;
  return typeof priorIcon==='function'?priorIcon.apply(this,arguments):'';
};
window.mvElementIcon=fixedIcon;
try{mvElementIcon=fixedIcon}catch(_){}
try{if(typeof mvElements!=='undefined'&&mvElements.Prism)mvElements.Prism.icon=fixedIcon('Prism','small')}catch(_){}
function repairPrismIcons(root=document){
  if(!root)return;
  const nodes=[];
  if(root.nodeType===1&&root.matches?.('.element-drag[data-element="Prism"],.mv31-element-button[data-mv31-skill="Prism"],.mv104-prism-drag'))nodes.push(root);
  if(root.querySelectorAll)nodes.push(...root.querySelectorAll('.element-drag[data-element="Prism"],.mv31-element-button[data-mv31-skill="Prism"],.mv104-prism-drag'));
  for(const button of nodes){
    if(button.matches('.mv31-element-button')){
      if(button.dataset.mv104PrismFinal==='1')continue;
      button.innerHTML=prismSvg('large');button.dataset.mv104PrismFinal='1';continue;
    }
    if(button.matches('.element-drag[data-element="Prism"]')){
      const old=button.querySelector('img,.mv29-element-icon,.mv13-icon-slot');
      if(old)old.outerHTML=prismSvg('small');
      else if(!button.querySelector('.mv104-prism-final-svg'))button.insertAdjacentHTML('afterbegin',prismSvg('small'));
      button.dataset.mv104PrismFinal='1';continue;
    }
    if(button.matches('.mv104-prism-drag')&&!button.querySelector('.mv104-prism-final-svg')){
      const old=button.querySelector('.mv104-prism-drag-svg');if(old)old.outerHTML=prismSvg('small');
    }
  }
}
const previousSkills=window.renderBattleSkills;
if(typeof previousSkills==='function'&&!previousSkills.__mv104PrismFinal){
  const wrappedSkills=function(){const result=previousSkills.apply(this,arguments);repairPrismIcons(document.getElementById('battleSkillDock'));return result;};
  wrappedSkills.__mv104PrismFinal=true;window.renderBattleSkills=wrappedSkills;try{renderBattleSkills=wrappedSkills}catch(_){}
}
const observer=new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)repairPrismIcons(node)});
observer.observe(document.documentElement,{childList:true,subtree:true});repairPrismIcons(document);
// Main expedition victory: 20% chance to find one gem. Losses never roll.
const previousVictory=window.mv3FinishVictory;
if(typeof previousVictory==='function'&&!previousVictory.__mv104GemDrop){
  const wrappedVictory=function(){
    const result=previousVictory.apply(this,arguments);
    let activeBattle=null;try{activeBattle=typeof battle!=='undefined'?battle:null}catch(_){}
    if(activeBattle&&activeBattle.result==='victory'&&!activeBattle.gemDropProcessed){
      activeBattle.gemDropProcessed=true;
      if(Math.random()<0.20){
        state.gems=(Number(state.gems)||0)+1;
        const message='💎 戦利品からジェムを1個発見！';
        const log=document.getElementById('battleLog');if(log)log.textContent+='\n'+message;
        if(typeof renderWallet==='function')renderWallet();if(typeof save==='function')save(true);if(typeof toast==='function')toast(message);
      }
    }
    return result;
  };
  wrappedVictory.__mv104GemDrop=true;window.mv3FinishVictory=wrappedVictory;try{mv3FinishVictory=wrappedVictory}catch(_){}
}
window.MV104_GEM_PRISM_FIX='20-percent-gem-drop;inline-prism-svg;prism-wave-in-quality-renderer;arena-root-node-repair';
console.info('[Indev1.0.4] final gem drop and Prism icon correction loaded');
})();
