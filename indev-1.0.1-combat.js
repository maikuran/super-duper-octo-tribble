/* Indev1.0.1 — GIF-based Void projectile, impact-before-enemy-turn combat,
   non-tonal elemental foley, and legacy navigation cleanup. No AI imagery/audio. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const VERSION='Indev1.0.2';
 document.title=`Medievalville · ${VERSION}`;
 const brand=document.querySelector('.brand small');
 if(brand)brand.textContent=`DRAGON ISLAND · ${VERSION}`;
 window.MEDIEVALVILLE_BUILD=VERSION;window.MEDIEVALVILLE_INDEV='1.0.2';
 document.querySelectorAll('.tabs, footer').forEach(n=>n.setAttribute('aria-hidden','true'));
 const css=document.createElement('style');
 css.textContent=`
  .tabs,body>footer{display:none!important}
  #indevTopRail{top:58px!important;z-index:1200!important;backdrop-filter:none!important}
  main{padding-top:52px!important}
  .mv102-element-wave{position:fixed;z-index:200000;left:var(--mv101-x);top:var(--mv101-y);width:var(--mv102-width,clamp(150px,22vw,250px));height:var(--mv102-height,100px);object-fit:contain;overflow:visible;pointer-events:none;transform-origin:50% 50%;filter:drop-shadow(0 0 7px var(--mv102-glow)) drop-shadow(0 0 17px var(--mv102-glow));animation:mv101VoidTravel var(--mv102-duration,1.02s) cubic-bezier(.2,.66,.18,1) forwards}
  @keyframes mv101VoidTravel{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--mv101-angle)) scale(.48)}10%{opacity:1}78%{opacity:1;transform:translate(calc(-50% + var(--mv101-dx)*.82),calc(-50% + var(--mv101-dy)*.82)) rotate(var(--mv101-angle)) scale(1.06)}100%{opacity:0;transform:translate(calc(-50% + var(--mv101-dx)),calc(-50% + var(--mv101-dy))) rotate(var(--mv101-angle)) scale(.88)}}
  .mv102-element-impact{position:fixed;z-index:200001;left:var(--mv101-hit-x);top:var(--mv101-hit-y);width:var(--mv102-hit-size,116px);height:var(--mv102-hit-size,92px);object-fit:contain;pointer-events:none;transform:translate(-50%,-50%);animation:mv101VoidImpact .62s ease-out forwards;filter:drop-shadow(0 0 13px var(--mv102-glow))}
  @keyframes mv101VoidImpact{0%{opacity:0;scale:.2}20%{opacity:1;scale:1.05}100%{opacity:0;scale:1.3}}
  .battle-ally.mv101-casting .battle-unit-art{transform:translateX(5px) scale(1.035);transition:transform .2s ease}
  .enemy-slot.mv101-hit .battle-unit-art{animation:mv101EnemyHit .34s ease-out}
  @keyframes mv101EnemyHit{0%{transform:translateX(0)}25%{transform:translateX(9px) rotate(2deg)}55%{transform:translateX(-5px) rotate(-1deg)}100%{transform:translateX(0)}}
  .mv101-attack-lock{opacity:.72!important;pointer-events:none!important}
  @media(max-width:720px){#indevTopRail{top:54px!important}.mv101-void-wave{width:min(54vw,230px)}}
 `;
 document.head.appendChild(css);

 // Procedural foley uses shaped noise bursts only: no oscillator pitches, beeps, or synth melodies.
 let audioCtx=null,master=null;
 function audio(){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  if(!audioCtx){audioCtx=new C();master=audioCtx.createGain();master.gain.value=.48;master.connect(audioCtx.destination)}
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  const muted=localStorage.getItem('mv18Mute')==='1';
  const volume=Math.max(0,Math.min(1,Number(localStorage.getItem('mv18Volume')||70)/100));
  master.gain.setTargetAtTime(muted?0:.48*volume,audioCtx.currentTime,.035);
  return audioCtx;
 }
 function noiseBurst({duration=.4,filter='bandpass',frequency=900,q=.7,gain=.12,delay=0,decay=1.8,attack=.015,frequencyEnd=null}){
  const c=audio();if(!c)return;
  const length=Math.max(1,Math.floor(c.sampleRate*duration));
  const buffer=c.createBuffer(1,length,c.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<length;i++){const t=i/length;data[i]=(Math.random()*2-1)*Math.pow(Math.max(.0001,1-t),decay)*(0.75+Math.random()*.25)}
  const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+delay;
  src.buffer=buffer;f.type=filter;f.frequency.setValueAtTime(frequency,t);if(frequencyEnd)f.frequency.exponentialRampToValueAtTime(Math.max(30,frequencyEnd),t+duration);f.Q.value=q;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+duration+.025);
 }
 const foley={
  '業火':()=>{noiseBurst({duration:.58,filter:'lowpass',frequency:1150,frequencyEnd:180,gain:.22,decay:.75});for(let i=0;i<7;i++)noiseBurst({duration:.075,filter:'highpass',frequency:2800+i*180,gain:.055,delay:i*.052,decay:3,attack:.002});noiseBurst({duration:.34,filter:'bandpass',frequency:520,q:.45,gain:.1,delay:.08,frequencyEnd:180});},
  '清流':()=>{noiseBurst({duration:.68,filter:'bandpass',frequency:720,q:.45,gain:.16,frequencyEnd:380,decay:.55});noiseBurst({duration:.52,filter:'highpass',frequency:2100,gain:.055,delay:.12,frequencyEnd:950,decay:.9});noiseBurst({duration:.24,filter:'lowpass',frequency:380,gain:.07,delay:.34,decay:.7});},
  '植物':()=>{for(let i=0;i<9;i++)noiseBurst({duration:.09,filter:'highpass',frequency:1800+Math.random()*1500,gain:.045,delay:i*.035,decay:2.7,attack:.003});noiseBurst({duration:.42,filter:'bandpass',frequency:650,q:.6,gain:.08,delay:.08,frequencyEnd:1250});},
  '旋風':()=>{noiseBurst({duration:.86,filter:'lowpass',frequency:780,frequencyEnd:170,gain:.19,decay:.42,attack:.12});noiseBurst({duration:.66,filter:'bandpass',frequency:1050,q:.45,gain:.095,delay:.08,frequencyEnd:420,decay:.5});},
  '雷電':()=>{noiseBurst({duration:.11,filter:'highpass',frequency:3200,gain:.2,decay:3,attack:.001});noiseBurst({duration:.82,filter:'lowpass',frequency:420,frequencyEnd:75,gain:.2,delay:.045,decay:.7,attack:.02});noiseBurst({duration:.18,filter:'bandpass',frequency:1150,gain:.07,delay:.13,frequencyEnd:250});},
  '大地':()=>{noiseBurst({duration:.92,filter:'lowpass',frequency:230,frequencyEnd:48,gain:.25,decay:.5,attack:.06});for(let i=0;i<5;i++)noiseBurst({duration:.13,filter:'bandpass',frequency:380+Math.random()*420,q:.65,gain:.07,delay:i*.055,decay:2});},
  'ボイド':()=>{noiseBurst({duration:.98,filter:'lowpass',frequency:260,frequencyEnd:42,gain:.2,decay:.48,attack:.08});noiseBurst({duration:.62,filter:'bandpass',frequency:740,q:.38,gain:.16,delay:.06,frequencyEnd:170,decay:.62,attack:.01});noiseBurst({duration:.24,filter:'highpass',frequency:2100,frequencyEnd:520,gain:.09,delay:.22,decay:1.2});},
  '金剛':()=>{noiseBurst({duration:.12,filter:'highpass',frequency:4100,gain:.14,decay:2.8,attack:.001});noiseBurst({duration:.72,filter:'bandpass',frequency:1850,q:1.8,gain:.1,delay:.015,frequencyEnd:620,decay:.65});noiseBurst({duration:.4,filter:'highpass',frequency:5200,gain:.035,delay:.08,decay:1.4});}
 };
 function playFoley(el){try{(foley[el]||foley['業火'])()}catch(e){console.warn('[Indev1.0.1] foley unavailable',e)}}

 let attackBusy=false;
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function center(el){if(!el)return null;const r=el.getBoundingClientRect();if(!r.width||!r.height)return null;return{x:r.left+r.width*.5,y:r.top+r.height*.48};}
 const ELEMENT_FX={
  '業火':{waveSvg:'<defs><linearGradient id=fireCore x1=0 y1=0 x2=1 y2=0><stop stop-color="#ff4b16"/><stop offset=".5" stop-color="#fff1a0"/><stop offset="1" stop-color="#ff8b24"/></linearGradient></defs><path d="M12 54 C52 8 89 18 116 48 C146 80 182 82 226 35" fill="none" stroke="url(#fireCore)" stroke-width="19" stroke-linecap="round"/><path d="M24 62 Q67 22 103 51 Q145 86 207 44 M58 72 Q92 43 126 66 Q163 88 190 62" fill="none" stroke="#ffcf58" stroke-width="5" stroke-linecap="round"/><path d="M68 40l-9-18 21 10 9-21 8 28 M157 69l4-20 13 13 11-18 2 25" fill="none" stroke="#fff2b2" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>',impact:'assets/effects/fire-burst.gif',glow:'#ff7134',w:230,h:110,duration:980,hit:122,angle:0},
  '清流':{waveSvg:'<defs><linearGradient id=waterCore x1=0 y1=0 x2=1 y2=0><stop stop-color="#38a9ff"/><stop offset=".5" stop-color="#e3ffff"/><stop offset="1" stop-color="#20d7d1"/></linearGradient></defs><path d="M8 53 C42 8 78 91 115 48 S184 13 232 54" fill="none" stroke="url(#waterCore)" stroke-width="17" stroke-linecap="round"/><path d="M16 72 C57 29 84 99 124 63 S185 37 223 70 M38 29 Q75 4 103 36 M146 29Q181 3 210 29" fill="none" stroke="#b9ffff" stroke-width="4" stroke-linecap="round"/><path d="M43 17q-8 12 0 17q8-5 0-17 M188 80q-8 12 0 17q8-5 0-17" fill="#b9ffff"/>',impact:'assets/effects/water-burst.gif',glow:'#4edaff',w:238,h:116,duration:1080,hit:132,angle:0},
  '植物':{waveSvg:'<path d="M8 58 C50 6 76 96 116 47 S184 9 230 54" fill="none" stroke="#8bc84f" stroke-width="9" stroke-linecap="round"/><path d="M14 72Q61 35 95 63T222 67 M45 39Q77 13 103 44 M137 47Q169 20 199 40" fill="none" stroke="#c9f17d" stroke-width="4" stroke-linecap="round"/><g fill="#67b84a" stroke="#e1f5a1" stroke-width="2"><path d="M52 26Q23 4 22 32Q39 49 52 26Z M87 77Q65 57 62 83Q76 98 87 77Z M157 25Q147 1 172 8Q181 23 157 25Z M204 70Q188 49 181 75Q192 91 204 70Z"/></g><path d="M32 49l-7-11m66 29l-9-12m84-20l-7-11m55 36l-9-12" stroke="#e6f8ad" stroke-width="3"/>',impact:'assets/effects/plant-burst.gif',glow:'#8bd45c',w:224,h:118,duration:1120,hit:128,angle:0},
  '旋風':{waveSvg:'<path d="M8 58C40 14 90 13 111 46C133 81 176 80 229 32" fill="none" stroke="#d8fff2" stroke-width="9" stroke-linecap="round"/><path d="M14 76C53 40 82 37 104 59C127 83 166 66 220 50 M37 35Q71 2 107 29 M139 28Q174 4 205 22" fill="none" stroke="#82d9c9" stroke-width="4" stroke-linecap="round"/><path d="M70 18q-12 19-29 20m110 39q14-18 32-20" fill="none" stroke="#f1fff9" stroke-width="3" stroke-linecap="round"/>',impact:'assets/effects/wind-burst.gif',glow:'#a9f3dc',w:248,h:92,duration:920,hit:120,angle:0},
  '雷電':{waveSvg:'<path d="M17 57L66 42 85 14 102 50 132 30 151 57 224 39" fill="none" stroke="#f5eaff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M17 57L66 42 85 14 102 50 132 30 151 57 224 39" fill="none" stroke="#a87bff" stroke-width="5" stroke-linejoin="round"/><path d="M88 46l-17 30m76-22l20 25m-48-29l-7-34" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',impact:'assets/effects/lightning-burst.gif',glow:'#e8d5ff',w:252,h:94,duration:760,hit:126,angle:0},
  '大地':{waveSvg:'<g fill="#9a7550" stroke="#e5bd86" stroke-width="3" stroke-linejoin="round"><path d="M10 71L43 28 77 68Z"/><path d="M61 77L111 12 151 75Z"/><path d="M139 74L181 31 230 69Z"/></g><path d="M19 81Q67 64 109 83T221 79" fill="none" stroke="#d9b28a" stroke-width="7" stroke-linecap="round"/><path d="M44 28l17 24m52-40l17 31m55-12l17 22" stroke="#f3d3a4" stroke-width="3"/>',impact:'assets/effects/earth-burst.gif',glow:'#d3a16c',w:226,h:116,duration:1160,hit:132,angle:0},
  'ボイド':{wave:'assets/effects/void-attack-wave.gif',impact:'assets/effects/void-burst.gif',glow:'#c13cff',w:280,h:112,duration:1200,hit:118,angle:0},
  '金剛':{waveSvg:'<defs><linearGradient id=adamantCore x1=0 y1=0 x2=1 y2=1><stop stop-color="#f4ffff"/><stop offset=".5" stop-color="#9bd5ee"/><stop offset="1" stop-color="#6486bd"/></linearGradient></defs><g fill="url(#adamantCore)" stroke="#eaffff" stroke-width="2.5"><path d="M8 57L42 19 72 57 41 83Z"/><path d="M65 57L110 5 153 57 110 88Z"/><path d="M145 58L187 21 232 58 189 82Z"/></g><path d="M42 19L41 83m69-78v83m79-67v61" stroke="#fff" stroke-width="2" opacity=".8"/>',impact:'assets/effects/adamant-burst.gif',glow:'#c8e9ff',w:230,h:112,duration:1040,hit:126,angle:0}
 };
 function center(el){if(!el)return null;const r=el.getBoundingClientRect();if(!r.width||!r.height)return null;return{x:r.left+r.width*.5,y:r.top+r.height*.48};}
 async function playElementWave(uid,targetIndex,element){
  const fx=ELEMENT_FX[element]||ELEMENT_FX['業火'];
  const source=document.querySelector(`#myFighter .battle-ally[data-uid="${Number(uid)}"] .battle-unit-art`)||document.querySelector(`#myFighter .battle-ally[data-uid="${Number(uid)}"]`);
  const target=document.querySelector(`#enemyFighter .enemy-slot[data-enemy="${Number(targetIndex)}"] .battle-unit-art`)||document.querySelector(`#enemyFighter .enemy-slot[data-enemy="${Number(targetIndex)}"]`);
  const a=center(source),b=center(target);if(!a||!b){await sleep(fx.duration+120);return;}
  const dx=b.x-a.x,dy=b.y-a.y,angle=Math.atan2(dy,dx)*180/Math.PI;
  const caster=source.closest('.battle-ally'),enemy=target.closest('.enemy-slot');caster?.classList.add('mv101-casting');
  const wave=fx.waveSvg?document.createElementNS('http://www.w3.org/2000/svg','svg'):document.createElement('img');wave.classList.add('mv102-element-wave');if(fx.waveSvg){wave.setAttribute('viewBox','0 0 240 100');wave.setAttribute('aria-label',`${element} attribute attack wave`);wave.setAttribute('role','img');wave.innerHTML=fx.waveSvg;}else{wave.src=fx.wave;wave.alt=`${element} attribute attack wave`;wave.draggable=false;}
  wave.style.setProperty('--mv101-x',`${a.x}px`);wave.style.setProperty('--mv101-y',`${a.y}px`);wave.style.setProperty('--mv101-dx',`${dx}px`);wave.style.setProperty('--mv101-dy',`${dy}px`);wave.style.setProperty('--mv101-angle',`${angle}deg`);wave.style.setProperty('--mv102-glow',fx.glow);wave.style.setProperty('--mv102-width',`${fx.w}px`);wave.style.setProperty('--mv102-height',`${fx.h}px`);wave.style.setProperty('--mv102-duration',`${fx.duration}ms`);
  document.body.appendChild(wave);
  await new Promise(resolve=>{let done=false;const finish=()=>{if(done)return;done=true;wave.remove();resolve()};wave.addEventListener('animationend',finish,{once:true});setTimeout(finish,fx.duration+140)});
  caster?.classList.remove('mv101-casting');
  if(enemy?.isConnected){const hit=center(target);if(hit){const impact=document.createElement('img');impact.className='mv102-element-impact';impact.src=fx.impact;impact.alt='';impact.draggable=false;impact.style.setProperty('--mv101-hit-x',`${hit.x}px`);impact.style.setProperty('--mv101-hit-y',`${hit.y}px`);impact.style.setProperty('--mv102-glow',fx.glow);impact.style.setProperty('--mv102-hit-size',`${fx.hit}px`);document.body.appendChild(impact);enemy.classList.add('mv101-hit');setTimeout(()=>{impact.remove();enemy.classList.remove('mv101-hit')},700)}}
  await sleep(160);
 }

 const baseTurn=window.battleTurn;
 if(typeof baseTurn==='function'&&!baseTurn.__mv101){
  const wrapped=async function(useSkill=true,element=null,forcedUid=null,targetIndex=0,...rest){
   if(attackBusy)return;
   const activeBattle=(typeof battle!=='undefined'?battle:null);
   const el=element||(activeBattle?.team?.find(x=>x.uid===Number(forcedUid))?spec(dragon(Number(forcedUid)).species).element:null);
   const valid=!!(activeBattle&&!activeBattle.done&&useSkill&&el&&activeBattle.team?.some(x=>x.uid===Number(forcedUid)&&x.uid===activeBattle.activeUid&&x.hp>0)&&activeBattle.enemies?.[Number(targetIndex)]?.hp>0);
   if(!valid)return baseTurn.apply(this,[useSkill,element,forcedUid,targetIndex,...rest]);
   attackBusy=true;
   const dock=$('battleSkillDock');dock?.classList.add('mv101-attack-lock');
   try{
    playFoley(el);
    await playElementWave(forcedUid,targetIndex,el);
    // Damage, hit reactions, and the enemy action are processed only after the projectile reaches the target.
    return await baseTurn.apply(this,[useSkill,element,forcedUid,targetIndex,...rest]);
   }finally{attackBusy=false;dock?.classList.remove('mv101-attack-lock');}
  };
  wrapped.__mv101=true;window.battleTurn=wrapped;
  try{battleTurn=wrapped}catch(_){ }
 }
 window.MV_INDEV_102={version:VERSION,elements:Object.keys(ELEMENT_FX),effects:ELEMENT_FX,turnOrder:'projectile-impact-then-enemy-turn',audio:'elemental-non-tonal-foley',aiImages:false};
 console.info(`[${VERSION}] all eight elemental projectiles and delayed enemy turn installed; legacy tabs hidden.`);
})();
