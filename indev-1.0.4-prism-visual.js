/* Indev1.0.4 Prism visual correction.
   Uses the existing SVG assets and current battle renderer; never routes Prism
   through the legacy generic/fire projectile GIF. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
let iconSerial=0;
function prismIcon(size='tiny'){
  const id='mv104PrismIcon'+(++iconSerial);
  const w=({tiny:20,small:26,medium:30,large:38})[size]||26;
  return `<svg class="mv104-prism-icon mv104-prism-icon-${size}" width="${w}" height="${w}" viewBox="0 0 48 48" role="img" aria-label="プリズム属性" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#ff4f83"/><stop offset=".18" stop-color="#ffb84b"/><stop offset=".36" stop-color="#f4e85b"/><stop offset=".54" stop-color="#65d98b"/><stop offset=".72" stop-color="#54c8ec"/><stop offset=".88" stop-color="#7d83f2"/><stop offset="1" stop-color="#d078e8"/></linearGradient></defs><path d="M12 4h24l10 13-22 27L2 17Z" fill="url(#${id})" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M12 4 24 44 2 17M36 4 24 44 46 17M12 4h24L24 17Z" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 4 24 17 36 4M2 17h44" fill="none" stroke="#fff" stroke-width="1.5" opacity=".9"/></svg>`;
}
const style=document.createElement('style');style.textContent=`
.mv104-prism-icon{display:inline-block;flex:none;vertical-align:middle;filter:drop-shadow(0 1px 3px #8c54bd88)}
.mv104-prism-icon-tiny{width:20px;height:20px}.mv104-prism-icon-small{width:26px;height:26px}.mv104-prism-icon-medium{width:30px;height:30px}.mv104-prism-icon-large{width:38px;height:38px}
.mv104-prism-projectile{position:fixed;z-index:2147483000;inset:0;width:100vw;height:100vh;overflow:visible;pointer-events:none}
.mv104-prism-projectile path.mv104-prism-beam{fill:none;stroke:url(#mv104PrismBeam);stroke-width:13;stroke-linecap:round;stroke-dasharray:24 13;filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 12px #c77aff);animation:mv104PrismTravel .48s linear forwards}
.mv104-prism-projectile path.mv104-prism-core{fill:none;stroke:#fff;stroke-opacity:.92;stroke-width:3;stroke-linecap:round;stroke-dasharray:18 15;animation:mv104PrismTravel .48s linear forwards}
.mv104-prism-projectile path.mv104-prism-ripple{fill:none;stroke:#fff;stroke-width:2.5;stroke-opacity:.9;transform-origin:center;animation:mv104PrismRipple .55s ease-out forwards}
@keyframes mv104PrismTravel{from{stroke-dashoffset:150;opacity:.35}to{stroke-dashoffset:0;opacity:1}}
@keyframes mv104PrismRipple{0%{opacity:1;transform:scale(.15)}100%{opacity:0;transform:scale(1.8)}}
.mv104-prism-impact{position:fixed;z-index:2147483001;width:104px;height:104px;object-fit:contain;pointer-events:none;transform:translate(-50%,-50%);filter:drop-shadow(0 0 10px #fff) drop-shadow(0 0 18px #b978ff);animation:mv104PrismImpact .62s ease-out forwards}
@keyframes mv104PrismImpact{0%{opacity:0;transform:translate(-50%,-50%) scale(.15) rotate(-20deg)}35%{opacity:1;transform:translate(-50%,-50%) scale(1.05) rotate(8deg)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.55) rotate(35deg)}}
.mv31-element-button[data-mv31-skill="Prism"]{background:linear-gradient(145deg,#fff,#f7eaff 55%,#e8faff)!important;border-color:#c68ce9!important;box-shadow:0 3px 12px #b879dc55!important}
.mv31-element-button[data-mv31-skill="Prism"] svg{width:100%;height:100%}
`;
document.head.append(style);

// The canonical element renderer is used by cards, skill lists and the bestiary.
const oldIcon=window.mvElementIcon;
const renderElementIcon=(el,size='tiny')=>el==='Prism'?prismIcon(size):typeof oldIcon==='function'?oldIcon(el,size):'';
window.mvElementIcon=renderElementIcon;
try{mvElementIcon=renderElementIcon}catch(_){}
window.mv29ElementSvg=renderElementIcon;
if(typeof mvElements!=='undefined'&&mvElements.Prism)mvElements.Prism.icon=prismIcon('small');
if(typeof MV3_ICON!=='undefined')MV3_ICON.Prism='prism';
if(typeof MV4_ICON!=='undefined')MV4_ICON.Prism='prism';

function center(node,x=.5,y=.5){const r=node.getBoundingClientRect();return{x:r.left+r.width*x,y:r.top+r.height*y}}
function prismWave(source,target){
  if(!source||!target)return;
  const a=center(source,.66,.48),b=center(target,.5,.46),dx=b.x-a.x,dy=b.y-a.y;
  const bend=Math.max(-70,Math.min(70,dy*.18));
  const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2-bend;
  const path=`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
  const length=Math.hypot(dx,dy)*1.12;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',`0 0 ${Math.max(1,innerWidth)} ${Math.max(1,innerHeight)}`);
  svg.setAttribute('width','100vw');svg.setAttribute('height','100vh');svg.classList.add('mv104-prism-projectile');
  svg.innerHTML=`<defs><linearGradient id="mv104PrismBeam" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#ff4d83"/><stop offset=".17" stop-color="#ffb84b"/><stop offset=".34" stop-color="#f5ed62"/><stop offset=".51" stop-color="#67df91"/><stop offset=".68" stop-color="#55cbed"/><stop offset=".84" stop-color="#7888ff"/><stop offset="1" stop-color="#d77aff"/></linearGradient></defs><path class="mv104-prism-beam" d="${path}"/><path class="mv104-prism-core" d="${path}"/><path class="mv104-prism-ripple" d="M ${b.x-22} ${b.y} Q ${b.x} ${b.y-25} ${b.x+22} ${b.y} Q ${b.x} ${b.y+25} ${b.x-22} ${b.y}"/>`;
  document.body.append(svg);
  const impact=document.createElement('img');impact.className='mv104-prism-impact';impact.src='assets/effects/prism-burst.svg';impact.alt='';impact.style.left=b.x+'px';impact.style.top=b.y+'px';
  setTimeout(()=>{document.body.append(impact)},270);
  setTimeout(()=>{svg.remove();impact.remove()},850);
}
function battleSource(uid){return $('myFighter')?.querySelector(`.battle-ally[data-uid="${Number(uid)}"] .battle-unit-art`)||$('myFighter')?.querySelector('.battle-ally.active-turn .battle-unit-art')||$('myFighter')}
function battleTarget(index){return $('enemyFighter')?.querySelector(`.enemy-slot[data-enemy="${Number(index)}"] .battle-unit-art`)||$('enemyFighter')?.querySelector(`.enemy-slot[data-enemy="${Number(index)}"]`)}

// Intercept only Prism pending FX. Every other element continues through the
// existing renderer unchanged, including the current Void wave and effects.
const oldBattleFx=window.mv3PlayPendingBattleFx;
if(typeof oldBattleFx==='function'){
  const prismAwareBattleFx=function(){
    const b=window.battle;
    if(!b)return oldBattleFx.apply(this,arguments);
    const player=b.pendingPlayerFx?.element==='Prism'?{...b.pendingPlayerFx}:null;
    const enemy=b.pendingEnemyFx?.element==='Prism'?{...b.pendingEnemyFx}:null;
    if(player)b.pendingPlayerFx=null;
    if(enemy)b.pendingEnemyFx=null;
    const result=oldBattleFx.apply(this,arguments);
    if(player)prismWave(battleSource(player.uid),battleTarget(player.targetIndex));
    if(enemy){const from=$('enemyFighter')?.querySelector(`.enemy-slot[data-enemy="${Number(enemy.targetIndex)}"] .battle-unit-art`);const to=$('myFighter')?.querySelector(`.battle-ally[data-uid="${Number(enemy.uid)}"] .battle-unit-art`);prismWave(from,to)}
    return result;
  };
  window.mv3PlayPendingBattleFx=prismAwareBattleFx;
  try{mv3PlayPendingBattleFx=prismAwareBattleFx}catch(_){}
}

// Build31's arena renderer had no Prism SVG case and fell back to the Void glyph.
// Replace only the generated Prism button contents after each render.
function repairArenaIcons(root=document){root.querySelectorAll('.mv31-element-button[data-mv31-skill="Prism"]').forEach(button=>{
  if(button.dataset.mv104PrismIcon==='1')return;
  button.innerHTML=prismIcon('large');button.dataset.mv104PrismIcon='1';
});}
const observer=new MutationObserver(records=>{for(const record of records){for(const node of record.addedNodes){if(node.nodeType===1)repairArenaIcons(node)}}});
observer.observe(document.body,{childList:true,subtree:true});
repairArenaIcons();

// Arena actions use a separate battle state, so animate its click/drop path too.
document.addEventListener('click',event=>{
  const button=event.target.closest?.('.mv31-element-button[data-mv31-skill="Prism"]');if(!button)return;
  const source=$('#mv31AllyTeam')?.querySelector('.mv31-unit.active-ally')||$('#mv31AllyTeam')?.querySelector('.mv31-unit:not(.defeated)');
  const target=$('#mv31EnemyTeam')?.querySelector('.mv31-unit.targeted:not(.defeated)')||$('#mv31EnemyTeam')?.querySelector('.mv31-unit:not(.defeated)');
  prismWave(source?.querySelector('.mv31-unit-art'),target?.querySelector('.mv31-unit-art'));
},true);
document.addEventListener('drop',event=>{
  const target=event.target.closest?.('#mv31EnemyTeam [data-mv31-foe]');if(!target)return;
  let data;try{data=JSON.parse(event.dataTransfer?.getData('text/plain')||'{}')}catch(_){return;}
  if(data.element!=='Prism')return;
  const source=$('#mv31AllyTeam')?.querySelector('.mv31-unit.active-ally')||$('#mv31AllyTeam')?.querySelector('.mv31-unit:not(.defeated)');
  prismWave(source?.querySelector('.mv31-unit-art'),target.querySelector('.mv31-unit-art'));
},true);

window.MV104_PRISM_VISUAL='svg-icon;prism-wave;arena-prism-icon;no-legacy-prism-gif;void-effects-preserved';
console.info('[Indev1.0.4] Prism icon and wave renderer connected');
})();
