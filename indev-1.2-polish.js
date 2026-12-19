/* Indev1.0 UI interaction and clarity hotfix. Hand-authored SVG only; no AI imagery. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const railButtons=[['island','🏝️','島'],['build','🏗️','建築'],['dragons','🐉','ドラゴン'],['breed','🥚','繁殖'],['battle','⚔️','遠征'],['skills','✦','アカデミー'],['arena','🏟️','アリーナ'],['book','📖','図鑑'],['account','🔐','アカウント']];
function setPanel(name){
 if(typeof window.openTab==='function')window.openTab(name);
 const panel=$('panel-'+name);if(!panel){console.warn('[Indev1.0] missing panel:',name);return false;}
 document.querySelectorAll('main .panel').forEach(p=>p.classList.toggle('active',p===panel));
 document.querySelectorAll('.tabs [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));
 document.body.classList.toggle('indev-panel-open',name!=='island');
 document.body.classList.remove('mv7-window-open');
 document.documentElement.dataset.indevPanel=name;
 document.body.dataset.indevPanel=name;
 if(name==='skills')window.renderSkills?.();
 if(name==='dragons')window.renderDragons?.();
 return true;
}
function install(){
 let rail=$('indevTopRail');
 if(!rail){rail=document.createElement('nav');rail.id='indevTopRail';rail.setAttribute('aria-label','島のメインメニュー');rail.innerHTML=railButtons.map(([tab,icon,label])=>`<button type="button" data-rail-tab="${tab}" aria-controls="panel-${tab}" aria-label="${label}" class="${tab==='island'?'active':''}"><span class="rail-icon">${icon}</span><span>${label}</span></button>`).join('');document.body.appendChild(rail);}
 rail.addEventListener('click',e=>{const b=e.target.closest('[data-rail-tab]');if(!b)return;e.preventDefault();e.stopPropagation();const name=b.dataset.railTab;setPanel(name);rail.querySelectorAll('button').forEach(x=>{const active=x===b;x.classList.toggle('active',active);x.setAttribute('aria-current',active?'page':'false');});});
 // Make the legacy tab bar, keyboard activation and dynamically added panels use the same route.
 document.querySelectorAll('.tabs [data-tab]').forEach(b=>{b.addEventListener('click',e=>{e.preventDefault();setPanel(b.dataset.tab);});});
 const main=document.querySelector('main');if(main)new MutationObserver(()=>{const active=main.querySelector('.panel.active');const name=active?.id?.replace(/^panel-/,'')||'island';rail.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.railTab===name));}).observe(main,{attributes:true,subtree:true,attributeFilter:['class']});
 // All panels must be crisp, scroll internally, and receive pointer input.
 document.querySelectorAll('main .panel').forEach(p=>{p.style.pointerEvents='auto';});
 const title='Medievalville · Indev1.0';document.title=title;const brand=document.querySelector('.brand small');if(brand)brand.textContent='DRAGON ISLAND · Indev1.0';
}
const css=document.createElement('style');css.textContent=`
/* Correctly legible, clickable feature sheets */
html,body{overflow:hidden!important;filter:none!important}body.mv7-window-open:before{display:none!important;backdrop-filter:none!important}
#indevTopRail{z-index:900!important;top:58px!important;filter:none!important;backdrop-filter:none!important;background:#173b36!important;box-shadow:0 5px 14px #071c1b66!important}
#indevTopRail button{filter:none!important;backdrop-filter:none!important;transform:none!important;touch-action:manipulation!important;pointer-events:auto!important}
main{isolation:isolate!important}main .panel.active:not(#panel-island){display:block!important;position:absolute!important;z-index:700!important;top:calc(44% + 0px)!important;right:0!important;bottom:0!important;left:0!important;inset:auto 0 0!important;height:56%!important;max-height:56%!important;overflow:auto!important;overscroll-behavior:contain!important;opacity:1!important;visibility:visible!important;filter:none!important;backdrop-filter:none!important;transform:none!important;pointer-events:auto!important;user-select:text!important;background:#f1efe4!important;color:#26372f!important;border:1px solid #c9b88b!important;border-radius:20px 20px 0 0!important;box-shadow:0 -12px 32px #071b1b66!important;padding:18px clamp(12px,2.2vw,30px) 28px!important}
main .panel.active:not(#panel-island) *{filter:none;backdrop-filter:none}main .panel.active:not(#panel-island) button,main .panel.active:not(#panel-island) input,main .panel.active:not(#panel-island) select,main .panel.active:not(#panel-island) textarea{pointer-events:auto!important;touch-action:manipulation!important}
body.indev-panel-open #panel-island{pointer-events:none!important}body.indev-panel-open #panel-island .island-wrap{pointer-events:none!important;height:44%!important;inset:0 0 auto!important}body.indev-panel-open #panel-island .island{height:88%!important;bottom:-44%!important;width:100%!important}body.indev-panel-open #panel-island .island-objects,body.indev-panel-open #panel-island .island-title{pointer-events:none!important}
#panel-island{z-index:1!important}#panel-build{z-index:700!important}#panel-account,#panel-arena{z-index:710!important}
.dragon-rig .mv11-art-host{inset:-9%!important;z-index:70!important;pointer-events:none!important}.mv11-dragon-art{overflow:visible!important;filter:drop-shadow(0 3px 3px #24362b44)!important}
@media(max-width:720px){#indevTopRail{top:54px!important;justify-content:flex-start!important;width:100vw!important}main .panel.active:not(#panel-island){top:37%!important;height:63%!important;max-height:63%!important;padding:12px 10px 24px!important}body.indev-panel-open #panel-island .island-wrap{height:37%!important}body.indev-panel-open #panel-island .island{height:88%!important;bottom:-44%!important}}
`;document.head.appendChild(css);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.MV_INDEV_12={version:'Indev1.0',aiImages:false,uiFix:true,dragonFace:'cute-expressive'};
console.info('[Indev1.0] UI clarity and interaction hotfix installed; AI image generation disabled.');
})();
