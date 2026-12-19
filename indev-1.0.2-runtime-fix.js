/* Indev1.0.2 runtime recovery: restore independent script execution and one reliable UI router. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const VERSION='Indev1.0.2';
 document.title=`Medievalville · ${VERSION}`;
 document.documentElement.dataset.mvVersion=VERSION;
 window.MEDIEVALVILLE_BUILD=VERSION;
 window.MEDIEVALVILLE_INDEV='1.0.2';
 const labels={island:'島',build:'建築',dragons:'ドラゴン',breed:'繁殖',battle:'遠征',skills:'アカデミー',arena:'アリーナ',book:'図鑑',account:'アカウント'};
 let routing=false;
 function ensureBuildPanel(){
  if($('panel-build'))return $('panel-build');
  const main=document.querySelector('main');if(!main)return null;
  const panel=document.createElement('section');panel.id='panel-build';panel.className='panel';
  panel.innerHTML='<div class="section-head"><div><h2>島の建築・施設配置</h2><p>建物と生息地を管理します。</p></div></div><div id="indevBuildInfo"></div>';
  main.appendChild(panel);
  for(const id of ['buildToolbar','habitatCards']){const node=$(id);if(node)panel.appendChild(node);}
  const collect=$('collectAll');if(collect)panel.querySelector('.section-head').appendChild(collect);
  return panel;
 }
 function activate(name){
  if(!labels[name])return false;
  if(name==='build')ensureBuildPanel();
  const panel=$('panel-'+name);
  if(!panel){console.error(`[${VERSION}] panel missing: ${name}`);return false;}
  if(routing)return false;
  routing=true;
  try{
   if(typeof window.openTab==='function')window.openTab(name);
   document.querySelectorAll('main .panel').forEach(p=>p.classList.toggle('active',p===panel));
   document.querySelectorAll('.tabs [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));
   document.querySelectorAll('#indevTopRail [data-rail-tab]').forEach(b=>{
    const on=b.dataset.railTab===name;b.classList.toggle('active',on);b.setAttribute('aria-current',on?'page':'false');
   });
   document.documentElement.dataset.indevPanel=name;
   document.body.dataset.indevPanel=name;
   document.body.classList.toggle('indev-panel-open',name!=='island');
   if(name==='account')window.renderAccountState?.();
   if(name==='arena'){window.mv31RenderAllySelects?.();window.mv31LoadOpponents?.();}
   if(name==='skills')window.renderSkills?.();
   return true;
  }finally{routing=false;}
 }
 function install(){
  const rail=$('indevTopRail');
  if(rail&&!rail.dataset.mvRouteBound){
   rail.dataset.mvRouteBound='1';
   rail.addEventListener('click',e=>{
    const button=e.target.closest('[data-rail-tab]');if(!button||!rail.contains(button))return;
    e.preventDefault();e.stopPropagation();activate(button.dataset.railTab);
   });
  }
  document.querySelectorAll('.tabs [data-tab]').forEach(button=>{
   if(button.dataset.mvRouteBound)return;button.dataset.mvRouteBound='1';
   button.addEventListener('click',e=>{e.preventDefault();activate(button.dataset.tab);});
  });
  ensureBuildPanel();
  const active=document.querySelector('main .panel.active');
  const name=active?.id?.replace(/^panel-/,'')||'island';
  activate(labels[name]?name:'island');
  if(typeof window.renderAll==='function'){
   try{window.renderAll();}catch(error){console.error(`[${VERSION}] initial render failed`,error);}
  }
  // Account panel is created by the account module; synchronize the rail after late panel insertion.
  const main=document.querySelector('main');
  if(main&&!main.dataset.mvRouteObserver){
   main.dataset.mvRouteObserver='1';
   new MutationObserver(()=>{
    const activePanel=main.querySelector('.panel.active');
    const current=activePanel?.id?.replace(/^panel-/,'')||'island';
    document.documentElement.dataset.indevPanel=current;
    document.body.dataset.indevPanel=current;
    document.body.classList.toggle('indev-panel-open',current!=='island');
    rail?.querySelectorAll('[data-rail-tab]').forEach(b=>b.classList.toggle('active',b.dataset.railTab===current));
   }).observe(main,{subtree:true,attributes:true,attributeFilter:['class']});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.MV_INDEV_102_RUNTIME={version:VERSION,router:'single-delegated-handler',scripts:'ordered-independent-classic',aiImages:false};
 console.info(`[${VERSION}] runtime recovery and navigation router ready.`);
})();
