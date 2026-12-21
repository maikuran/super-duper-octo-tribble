/* Build14 visual correction: transparent battlefield rigs, targeted animated attacks,
   distinct SVG status symbols, and resilient dragon texture fallback. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const css = document.createElement('style');
css.textContent = `
/* Battlefield is scenery, not a stack of white interface cards. */
.battle-scene{position:relative;isolation:isolate;overflow:hidden;background-color:#203b30!important;background-blend-mode:normal}
.battle-arena{position:relative;z-index:1;background:linear-gradient(180deg,#142c2740,#17291e18)!important;border:1px solid #d4c18a55!important;box-shadow:inset 0 0 70px #081a164d!important}
.battle-arena>.fighter,.battle-arena>.fighter:first-child,.battle-arena>.fighter:last-child{background:transparent!important;border:0!important;box-shadow:none!important;padding:8px!important}
.battle-arena .fighter-art,.battle-arena>.fighter:first-child .fighter-art,.battle-arena>.fighter:last-child .fighter-art{background:transparent!important;border:0!important;box-shadow:none!important}
.battle-ally,.enemy-slot{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:3px 5px!important;backdrop-filter:none!important;overflow:visible!important}
.battle-ally .battle-unit-art,.enemy-slot .battle-unit-art{background:transparent!important;overflow:visible!important;filter:drop-shadow(0 8px 7px #071c18a8)}
.battle-unit-info{background:transparent!important;border:0!important;box-shadow:none!important;text-shadow:0 2px 4px #071a14;color:#fff!important}
.battle-unit-info>b,.battle-unit-info>small,.enemy-slot .battle-unit-info>b,.enemy-slot .battle-unit-info>small{color:#fff!important;text-shadow:0 2px 5px #081b16,0 0 9px #071a14!important}
.battle-ally .unit-health,.enemy-slot .unit-health{height:8px!important;background:#14251fd9!important;border:1px solid #d9e4c988!important;box-shadow:0 2px 7px #06161088!important}
.battle-ally .unit-health i,.enemy-slot .unit-health i{box-shadow:0 0 9px currentColor!important}
.battle-ally.active-turn{outline:0!important;filter:drop-shadow(0 0 12px #ffe08b)!important}
.enemy-slot.defeated,.battle-ally.defeated{opacity:.28!important}
.dragon-rig img{display:block!important;visibility:visible!important;opacity:1!important;object-fit:contain!important}
/* Fast, readable, GIF-like projectile motion with a traveling core and impact rings. */
.mv14-shot{position:fixed;z-index:99999;left:0;top:0;width:42px;height:16px;pointer-events:none;transform:translate(-50%,-50%);transform-origin:50% 50%;border-radius:100%;background:linear-gradient(90deg,transparent,var(--shot-color),#fff 48%,var(--shot-color),transparent);filter:drop-shadow(0 0 8px var(--shot-color)) drop-shadow(0 0 18px var(--shot-color));animation:mv14Flight .42s cubic-bezier(.18,.7,.2,1) forwards}
.mv14-shot:before{content:'';position:absolute;inset:-11px 12px;border-radius:50%;background:radial-gradient(ellipse,var(--shot-color),transparent 70%);filter:blur(5px);opacity:.9}
.mv14-shot-gif{position:fixed;z-index:99999;left:0;top:0;width:54px;height:54px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 0 12px var(--shot-color));animation:mv14GifFlight .42s cubic-bezier(.18,.7,.2,1) forwards}
 mv14GifFlight{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--shot-angle)) scale(.2)}15%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--shot-dx)),calc(-50% + var(--shot-dy))) rotate(var(--shot-angle)) scale(1.35)}}
.mv14-shot:after{content:'';position:absolute;right:7px;top:50%;width:12px;height:12px;transform:translateY(-50%) rotate(45deg);background:#fff;border-radius:2px;box-shadow:0 0 12px 5px var(--shot-color)}
@keyframes mv14Flight{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--shot-angle)) scale(.25)}12%{opacity:1}82%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--shot-dx)),calc(-50% + var(--shot-dy))) rotate(var(--shot-angle)) scale(1.25)}}
.mv14-impact{position:fixed;z-index:99998;left:0;top:0;width:30px;height:30px;border:3px solid var(--shot-color);border-radius:50%;pointer-events:none;animation:mv14Impact .52s ease-out forwards;box-shadow:0 0 16px var(--shot-color),inset 0 0 12px var(--shot-color)}
.mv14-impact:before,.mv14-impact:after{content:'';position:absolute;inset:-10px;border:2px solid #fff;border-radius:50%;animation:mv14Ring .52s ease-out forwards}
.mv14-impact:after{inset:-19px;border-color:var(--shot-color);animation-delay:.06s}
@keyframes mv14Impact{0%{opacity:0;transform:translate(-50%,-50%) scale(.1)}25%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.6)}}
@keyframes mv14Ring{0%{opacity:.9;transform:scale(.25)}100%{opacity:0;transform:scale(1.7)}}
.mv14-muzzle{position:absolute;z-index:20;left:50%;top:45%;width:25px;height:25px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0 12%,var(--shot-color) 25%,transparent 72%);filter:drop-shadow(0 0 12px var(--shot-color));animation:mv14Muzzle .25s ease-out forwards}
@keyframes mv14Muzzle{0%{opacity:0;transform:translate(-50%,-50%) scale(.1)}35%{opacity:1;transform:translate(-50%,-50%) scale(1.7)}100%{opacity:0;transform:translate(-50%,-50%) scale(2.4)}}
.mv14-status{display:inline-flex;align-items:center;gap:3px;margin:2px;padding:2px 4px;border-radius:7px;background:#10241dbb;border:1px solid #d5e5d244;box-shadow:0 2px 5px #071b1699;color:#fff}
.mv14-status svg{width:19px;height:19px;display:block;overflow:visible}
.mv14-status small{font-size:9px;font-weight:900;color:#fff;text-shadow:0 1px 3px #000}
@media(max-width:680px){.battle-arena>.fighter{padding:3px!important}.battle-ally,.enemy-slot{padding:2px!important}.battle-ally .battle-unit-art,.enemy-slot .battle-unit-art{filter:drop-shadow(0 5px 4px #071c18a8)}}
`;
document.head.appendChild(css);

// A second-level vector fallback means a missing PNG can never leave an empty rig.
window.mv14TextureFallback = function(img, part) {
  if (!img || img.dataset.mv14Fallback) return;
  img.dataset.mv14Fallback = '1';
  img.onerror = function() {
    this.onerror = null;
    const palettes={body:['#527b69','#a7c9a8'],head:['#456d60','#d7e8c2'],wing:['#426e69','#a7d9c7'],tail:['#355d52','#8eb9a2'],ornament:['#a98b4f','#f2d99a']};
    const c=palettes[part]||palettes.body;
    const shapes={body:'M12 55 Q18 15 58 22 Q92 12 104 51 Q91 88 49 83 Q16 82 12 55Z',head:'M18 48 Q23 14 67 20 Q96 28 91 54 Q74 78 35 68Z',wing:'M8 88 Q23 17 93 8 Q69 43 108 66 Q61 57 8 88Z',tail:'M8 45 Q50 15 90 44 Q65 56 108 19 Q88 73 8 45Z',ornament:'M50 94 L12 34 L38 47 L50 5 L64 47 L91 26 Z'};
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${c[1]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient></defs><path d="${shapes[part]||shapes.body}" fill="url(#g)" stroke="#182d29" stroke-width="5"/><path d="M22 50 Q55 20 89 48" fill="none" stroke="#f5f1cf" stroke-width="3" opacity=".7"/></svg>`;
    this.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  };
  img.src='assets/dragons/ember_'+part+'.png';
};

// Ensure every rendered species part is checked and has the same resilient fallback.
const dragonCore=dragonSVG;
dragonSVG=function(d,uid='d'){
  let html=dragonCore(d,uid);
  html=html.replace(/<img([^>]*class="([^"]+)"[^>]*src="assets\/dragons\/([^" ]+)"[^>]*)>/g,(tag,attrs,cls)=>{
    const part=cls.includes('wing')?'wing':cls.includes('tail')?'tail':cls.includes('head')?'head':cls.includes('body')?'body':'ornament';
    const clean=attrs.replace(/\s+onerror="[^"]*"/g,'');
    return `<img${clean} loading="eager" decoding="async" onerror="window.mv14TextureFallback(this,'${part}')">`;
  });
  return html;
};

// Completely separate status glyphs: none reuse the element sigils or their colors.
const statusDraw={
 burn:`<path d="M12 2C14 7 8 8 11 13c1-2 3-3 4-6 5 6 5 10 2 14a8 8 0 1 1-12-1c-2-5 2-8 7-18Z"/><path d="M12 14c3 3 2 7-1 8-3-2-3-5 1-8Z"/>`,
 poison:`<path d="M8 3h8M10 3v5l-5 9a4 4 0 0 0 4 6h6a4 4 0 0 0 4-6l-5-9V3"/><path d="M7 16h10M10 19h1m4-2h1"/>`,
 slow:`<path d="M12 2v4m0 12v4M2 12h4m12 0h4M4.9 4.9l2.8 2.8m8.6 8.6 2.8 2.8m0-14.2-2.8 2.8m-8.6 8.6-2.8 2.8"/><path d="M8 12h8m-7-3 3 3-3 3"/>`,
 stun:`<path d="M13 2 5 14h6l-1 8 9-13h-6l0-7Z"/>`,
 armor:`<path d="M12 2 20 5v6c0 5-3 9-8 11-5-2-8-6-8-11V5l8-3Z"/><path d="m8 12 3 3 5-6"/>`,
 shield:`<path d="M12 2 20 5v6c0 5-3 9-8 11-5-2-8-6-8-11V5l8-3Z"/><path d="M8 12h8m-4-4v8"/>`,
 haste:`<path d="M3 12h12m-4-4 4 4-4 4M7 5h13M7 19h13"/>`,
 root:`<path d="M12 21V9m0 5c-5 0-8-3-8-7 5 0 8 2 8 7Zm0-3c0-5 3-8 8-8 0 5-3 8-8 8Z"/><path d="M12 16c-2 0-4 2-4 4m4-2c2 0 4 1 5 3"/>`,
 weaken:`<path d="M12 3v14m-5-5 5 5 5-5"/><path d="M4 21h16"/>`
};
window.mv14StatusSvg=function(kind){const body=statusDraw[kind]||`<circle cx="12" cy="12" r="8"/><path d="M12 7v6m0 4h.01"/>`;const color=({burn:'#ff8654',poison:'#b5d66b',slow:'#91c9e9',stun:'#ffe06a',armor:'#d7c8a0',shield:'#7fe0d3',haste:'#f3d18b',root:'#91c77c',weaken:'#d9a1a1'})[kind]||'#d5dfdc';return `<svg viewBox="0 0 24 24" role="img" aria-hidden="true" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;};
mv3StatusMarkup=function(list=[]){return `<span class="status-icons">${(list||[]).filter(s=>Number(s.turns)>0).map(s=>`<span class="mv14-status" title="${esc(s.name||s.kind)}：残り${Number(s.turns)}ターン">${mv14StatusSvg(s.kind)}<small>${Number(s.turns)}</small></span>`).join('')}</span>`;};

// Shoot from the acting dragon's body to the exact enemy slot (or enemy to ally).
// Use viewport coordinates so the projectile cannot get trapped inside a card.
function mv14AnimateShot(source,target,element){
  if(!source||!target)return;
  const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
  const sx=a.left+a.width*.68,sy=a.top+a.height*.48,tx=b.left+b.width*.45,ty=b.top+b.height*.42;
  const dx=tx-sx,dy=ty-sy,angle=Math.atan2(dy,dx)*180/Math.PI;
  const color=({'業火':'#ff713d','清流':'#5edbfa','植物':'#9ce36e','旋風':'#b9f4e7','雷電':'#ffe45c','大地':'#c79a68','金剛':'#c7a8ff'})[element]||'#f4f0d4';
  const muzzle=document.createElement('i');muzzle.className='mv14-muzzle';muzzle.style.cssText=`left:${sx}px;top:${sy}px;--shot-color:${color}`;document.body.appendChild(muzzle);
  const shot=document.createElement('i');shot.className='mv14-shot';shot.style.cssText=`left:${sx}px;top:${sy}px;--shot-color:${color};--shot-dx:${dx}px;--shot-dy:${dy}px;--shot-angle:${angle}deg`;document.body.appendChild(shot);
  const gifShot=document.createElement("img");gifShot.className="mv14-shot-gif";gifShot.src="assets/effects/attack-wave.gif";gifShot.alt="";gifShot.style.cssText=`left:${sx}px;top:${sy}px;--shot-color:${color};--shot-dx:${dx}px;--shot-dy:${dy}px;--shot-angle:${angle}deg`;document.body.appendChild(gifShot);
  const impact=document.createElement('i');impact.className='mv14-impact';impact.style.cssText=`left:${tx}px;top:${ty}px;--shot-color:${color}`;
  setTimeout(()=>{document.body.appendChild(impact);target.classList.add('mv14-hit');setTimeout(()=>{impact.remove();target.classList.remove('mv14-hit');},620);},360);
  setTimeout(()=>{muzzle.remove();shot.remove();gifShot.remove();},520);
  // Existing animated GIF bursts remain part of the hit, not a static icon overlay.
  const key=({'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','金剛':'adamant'})[element];
  if(key){const gif=document.createElement('img');gif.className='element-burst mv14-gif-impact';gif.src=`assets/effects/${key}-burst.gif`;gif.alt='';gif.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:35;pointer-events:none;mix-blend-mode:screen';target.appendChild(gif);setTimeout(()=>gif.remove(),1450);}
}
const oldFx=mv3PlayPendingBattleFx;
mv3PlayPendingBattleFx=function(){
  if(!battle)return;
  const p=battle.pendingPlayerFx,e=battle.pendingEnemyFx;
  if(p){const src=$('myFighter')?.querySelector(`.battle-ally[data-uid="${Number(p.uid||battle.activeUid)}"] .battle-unit-art`)||$('myFighter')?.querySelector('.active-turn .battle-unit-art');const dst=$('enemyFighter')?.querySelector(`.enemy-slot[data-enemy="${Number(p.targetIndex)}"] .battle-unit-art`);mv14AnimateShot(src,dst,p.element);battle.pendingPlayerFx=null;}
  if(e){const src=$('enemyFighter')?.querySelector(`.enemy-slot[data-enemy="${Number(e.targetIndex ?? ((Number(battle.enemyTurn||0)+battle.enemies.length-1)%battle.enemies.length))}"] .battle-unit-art`);const dst=$('myFighter')?.querySelector(`.battle-ally[data-uid="${Number(e.uid)}"] .battle-unit-art`);mv14AnimateShot(src,dst,e.element);battle.pendingEnemyFx=null;}
  if(!p&&!e&&typeof oldFx==='function')oldFx();
};

// Keep battle status icons and dragon textures refreshed after battle transitions.
try{if(battle){mv3RenderBattleUnits();renderBattleSkills();updateBattle();}}catch(err){console.warn('[Build14 visual correction] refresh skipped',err)}
window.MEDIEVALVILLE_BUILD_FIX='transparent-battlefield-targeted-gif-attacks-svg-status-texture-fallback';
})();
