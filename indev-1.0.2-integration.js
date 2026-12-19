/* Indev1.0.2 unified shell and responsive battle workspace.
   One early static command rail; no legacy-tab flash; no AI-generated assets. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const VERSION='Indev1.0.2';
 document.title=`Medievalville · ${VERSION}`;
 document.documentElement.dataset.mvVersion=VERSION;
 document.body.dataset.mvVersion=VERSION;
 window.MEDIEVALVILLE_BUILD=VERSION;
 window.MEDIEVALVILLE_INDEV='1.0.2';
 const rail=$('indevTopRail');
 const css=document.createElement('style');
 css.id='mv-indev102-layout';
 css.textContent=`
 :root{--mv-shell-top:116px;--mv-island-strip:clamp(108px,15vh,142px)}
 html,body{width:100%;height:100%;min-height:100%;overflow:hidden!important;overscroll-behavior:none!important}
 body{margin:0!important}
 .topbar{position:fixed!important;inset:0 0 auto!important;height:68px!important;min-height:68px!important;z-index:1250!important}
 #indevTopRail{position:fixed!important;top:68px!important;left:0!important;right:0!important;height:48px!important;z-index:1240!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;scrollbar-width:none!important}
 #indevTopRail::-webkit-scrollbar{display:none!important}
 main{position:relative!important;width:100%!important;max-width:none!important;height:calc(100dvh - var(--mv-shell-top))!important;margin:0!important;padding:var(--mv-shell-top) 0 0!important;overflow:visible!important}
 .tabs,body>footer,#indevDock{display:none!important}
 #panel-island{display:block!important;position:relative!important;margin:0!important;padding:0!important;min-height:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}
 #panel-island>.section-head,#panel-island>.build-toolbar,#panel-island>.habitat-cards,#panel-island>.tip{display:none!important}
 #panel-island .island-wrap{height:calc(100dvh - var(--mv-shell-top))!important;min-height:0!important;max-height:none!important;border-radius:0!important;overflow:hidden!important}
 #panel-island .island{height:100%!important;min-height:0!important;max-height:none!important;bottom:0!important;border-radius:0!important}
 #panel-island .island-hint,#panel-island .island-economy{display:none!important}
 body.indev-panel-open #panel-island{position:fixed!important;display:block!important;top:var(--mv-shell-top)!important;left:0!important;right:0!important;width:100%!important;height:var(--mv-island-strip)!important;min-height:0!important;z-index:100!important;overflow:hidden!important;pointer-events:none!important}
 body.indev-panel-open #panel-island .island-wrap{height:100%!important;min-height:0!important}
 body.indev-panel-open #panel-island .island{height:100%!important;min-height:0!important;bottom:0!important;transform:scale(.96)!important;transform-origin:top center!important}
 body.indev-panel-open #panel-island .island-title,body.indev-panel-open #panel-island .island-footer{display:none!important}
 main>.panel.active:not(#panel-island){display:block!important;position:fixed!important;z-index:700!important;top:calc(var(--mv-shell-top) + var(--mv-island-strip))!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;padding:clamp(12px,2vw,24px)!important;overflow:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;border-radius:18px 18px 0 0!important;background:#f1efe4!important;color:#26372f!important;box-shadow:0 -10px 28px #071b1b55!important;opacity:1!important;visibility:visible!important;filter:none!important;backdrop-filter:none!important;transform:none!important;pointer-events:auto!important;scrollbar-gutter:stable}
 main>.panel.active:not(#panel-island) *{backdrop-filter:none!important}
 main>.panel.active:not(#panel-island) button,main>.panel.active:not(#panel-island) input,main>.panel.active:not(#panel-island) select,main>.panel.active:not(#panel-island) textarea{pointer-events:auto!important;touch-action:manipulation!important}
 /* Battle takes the entire usable viewport: no island strip, no clipped team cards. */
 body[data-indev-panel="battle"] #panel-island,body[data-indev-panel="arena"] #panel-island{display:none!important}
 body[data-indev-panel="battle"] main>.panel.active#panel-battle,body[data-indev-panel="arena"] main>.panel.active#panel-arena{top:var(--mv-shell-top)!important;bottom:0!important;left:0!important;right:0!important;width:100vw!important;height:auto!important;max-height:none!important;border-radius:0!important;padding:clamp(8px,1.4vw,18px)!important;overflow:auto!important}
 #panel-battle .section-head{margin:0 0 8px!important;align-items:center!important}
 #panel-battle .section-head h2{font-size:clamp(17px,2vw,23px)!important}
 #panel-battle .affinity-guide{margin:0 0 8px!important;padding:7px 10px!important;font-size:11px!important}
 #panel-battle .battle-scene{height:clamp(290px,43vh,440px)!important;min-height:0!important;margin:0!important;padding:10px clamp(8px,1.4vw,18px)!important;border-radius:14px!important;display:flex!important;flex-direction:column!important}
 #panel-battle .battle-scene-title{margin:0 0 6px!important;flex:none!important}
 #panel-battle .battle-arena{flex:1 1 auto!important;min-height:0!important;height:auto!important;max-width:none!important;padding:4px!important;gap:9px!important}
 #panel-battle .battle-arena>.fighter{min-width:0!important;min-height:0!important;padding:7px!important;overflow:hidden!important}
 #panel-battle .battle-arena>.fighter:first-child .fighter-art,#panel-battle .battle-arena>.fighter:last-child .fighter-art{height:auto!important;min-height:0!important;max-height:none!important;overflow:auto!important;gap:5px!important;padding:2px!important}
 #panel-battle .battle-ally{min-height:64px!important;grid-template-columns:76px minmax(0,1fr)!important;padding:4px 6px!important;gap:2px 6px!important}
 #panel-battle .battle-ally .battle-unit-art{width:76px!important;height:58px!important}
 #panel-battle .enemy-slot{min-height:64px!important;grid-template-columns:82px minmax(0,1fr)!important;padding:4px 6px!important;gap:2px 6px!important}
 #panel-battle .enemy-slot .battle-unit-art{width:82px!important;height:58px!important}
 #panel-battle .battle-log{min-height:34px!important;max-height:76px!important;margin:7px 0!important;padding:8px 10px!important;overflow:auto!important}
 #panel-battle .battle-extra{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:8px!important;margin:7px 0!important}
 #panel-battle .party-selects{display:flex!important;flex:1 1 440px!important;flex-wrap:wrap!important;gap:7px!important}
 #panel-battle .party-selects label{flex:1 1 120px!important;min-width:0!important}
 #panel-battle .battle-controls{display:flex!important;flex-wrap:wrap!important;gap:8px!important;margin:7px 0!important}
 #panel-battle .battle-controls button{min-height:40px!important}
 #panel-battle .battle-skill-dock{padding:9px!important;gap:7px!important}
 #panel-battle .battle-drag-team{gap:6px!important}
 #panel-battle .battle-drag-token{width:90px!important;min-height:78px!important;padding:5px!important}
 #panel-battle .token-art{height:44px!important}
 #panel-arena .mv31-arena{min-height:100%!important}
 #panel-arena .mv31-teams{gap:8px!important}
 #panel-arena .mv31-unit-art{height:clamp(54px,9vh,88px)!important}
 @media(max-width:720px){
  :root{--mv-shell-top:106px;--mv-island-strip:clamp(84px,13vh,112px)}
  .topbar{height:58px!important;min-height:58px!important;padding:0 8px!important}
  #indevTopRail{top:58px!important;height:48px!important;justify-content:flex-start!important;padding:4px 7px!important}
  #indevTopRail button{height:36px!important;padding:0 9px!important;font-size:11px!important}
  #panel-battle .section-head{margin-bottom:5px!important}
  #panel-battle .section-head .counter{display:none!important}
  #panel-battle .battle-scene{height:clamp(250px,42vh,360px)!important;padding:7px 5px!important}
  #panel-battle .battle-arena{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:5px!important}
  #panel-battle .battle-arena>.fighter{padding:4px!important}
  #panel-battle .battle-ally{grid-template-columns:54px minmax(0,1fr)!important;min-height:56px!important;padding:3px!important}
  #panel-battle .battle-ally .battle-unit-art{width:54px!important;height:48px!important}
  #panel-battle .enemy-slot{grid-template-columns:58px minmax(0,1fr)!important;min-height:56px!important;padding:3px!important}
  #panel-battle .enemy-slot .battle-unit-art{width:58px!important;height:48px!important}
  #panel-battle .battle-ally .battle-unit-info>b,#panel-battle .enemy-slot .battle-unit-info>b{font-size:9px!important}
  #panel-battle .battle-ally .battle-unit-info>small,#panel-battle .enemy-slot .battle-unit-info>small{font-size:8px!important}
  #panel-battle .battle-log{max-height:58px!important;font-size:10px!important}
  #panel-battle .battle-extra{font-size:10px!important}
  #panel-battle .battle-skill-dock{padding:6px!important}
 }
 @media(max-height:680px) and (min-width:721px){#panel-battle .battle-scene{height:clamp(220px,38vh,310px)!important}#panel-battle .battle-ally,#panel-battle .enemy-slot{min-height:52px!important}#panel-battle .battle-ally .battle-unit-art,#panel-battle .enemy-slot .battle-unit-art{height:46px!important}}
 `;
 document.head.appendChild(css);
 // Normalize the selected route immediately, before the first interaction.
 const initial=document.querySelector('main .panel.active')?.id?.replace('panel-','')||'island';
 document.documentElement.dataset.indevPanel=initial;
 document.body.dataset.indevPanel=initial;
 document.body.classList.toggle('indev-panel-open',initial!=='island');
 if(rail){rail.querySelectorAll('[data-rail-tab]').forEach(b=>b.classList.toggle('active',b.dataset.railTab===initial));}
 console.info(`[${VERSION}] unified startup shell and viewport-fitted feature screens active.`);
 window.MV_INDEV_102_LAYOUT={version:VERSION,legacyTabs:'hidden-before-first-paint',runtime:'single-classic-script',battle:'viewport-fitted',aiImages:false};
})();
