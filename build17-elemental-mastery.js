/* Build17: level-5/10 mastery, status effects and stronger body silhouettes. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const colors={業火:'#ff682c',清流:'#54d9f4',植物:'#8acb4c',旋風:'#c9fff3',雷電:'#d8bdff',大地:'#b98957',金剛:'#dce9f7'};
 let ac=null,master=null;
 function audio(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();master=ac.createGain();master.gain.value=(Number(localStorage.getItem('mv18Volume')||70)/100)*(localStorage.getItem('mv18Mute')==='1'?0:.8);master.connect(ac.destination);window.mv18Master=master}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
 function osc(f0,f1,dur,type='sine',vol=.1,delay=0){const c=audio();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(Math.max(25,f0),t);o.frequency.exponentialRampToValueAtTime(Math.max(25,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);filter.type='lowpass';filter.frequency.value=5200;o.connect(filter);filter.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.03)}
 function hiss(dur,vol,filterType,freq,delay=0){const c=audio();if(!c)return;const n=Math.max(1,Math.floor(c.sampleRate*dur)),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.7);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+delay;s.buffer=b;f.type=filterType;f.frequency.value=freq;f.Q.value=filterType==='bandpass'?1.2:.7;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t)}
 // Attribute mastery is tied to player level: Lv.5 = first evolution, Lv.10 = ultimate evolution.
 function mastery(el){const lv=Number(state.level||1);return lv>=10?2:lv>=5?1:0}
 function addMastery(el,targetIndex){if(!battle||!Array.isArray(battle.enemies))return;const tier=mastery(el);if(!tier)return;const caster=dragon(battle.activeUid),atk=Number(caster?spec(caster.species).atk:20)||20;const power=tier===2?atk*.34:atk*.16;const turns=tier===2?4:2;
  battle.enemies.forEach((e,i)=>{if(!e||e.hp<=0)return;switch(el){case '業火':mv3AddStatus(e,'burn',turns,power*(tier===2?.42:.25));break;case '清流':break;case '植物':mv3AddStatus(e,'poison',turns,power*(tier===2?.5:.3));mv3AddStatus(e,'weaken',turns,tier===2?.3:.15);break;case '旋風':mv3AddStatus(e,'weaken',turns,tier===2?.38:.2);mv3AddStatus(e,'slow',tier===2?2:1,0);break;case '雷電':mv3AddStatus(e,'stun',tier===2?2:1,0);mv3AddStatus(e,'weaken',turns,tier===2?.25:.12);break;case '大地':mv3AddStatus(e,'root',turns,0);mv3AddStatus(e,'weaken',turns,tier===2?.32:.16);break;case '金剛':break;}
   if(tier===2&&i!==targetIndex&&['業火','植物','旋風','雷電','大地'].includes(el))e.hp=Math.max(0,e.hp-Math.max(1,Math.round(power*.55)));
  });
  if(el==='清流'){battle.team.forEach(x=>{if(x.hp>0){const heal=x.max*(tier===2?.24:.12);x.hp=Math.min(x.max,x.hp+heal);if(tier===2)mv3AddStatus(x,'shield',2,0)}})}
  if(el==='金剛'){battle.team.forEach(x=>{if(x.hp>0)mv3AddStatus(x,'shield',tier===2?4:2,0)})}
 }
 const baseTurn=window.battleTurn;if(typeof baseTurn==='function'&&!baseTurn.__mv17){const wrapped=function(useSkill=true,element=null,uid=null,targetIndex=0,...rest){const d=dragon(Number(uid)||Number(battle?.activeUid)),el=element||(d?spec(d.species).element:'業火');if(battle&&!battle.done&&useSkill&&colors[el]){addMastery(el,Number(targetIndex)||0)}return baseTurn.apply(this,arguments)};wrapped.__mv17=true;window.battleTurn=wrapped;try{battleTurn=wrapped}catch(_){} }
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.matches('.mv15-skill-icon'))return;ui('tap')},true);
 function watch(id,kind){
  const n=$(id); if(!n||!window.MutationObserver)return;
  let old=Number((n.textContent||'').replace(/[^0-9.-]/g,''))||0;
  const observer=new MutationObserver(()=>{
   const v=Number((n.textContent||'').replace(/[^0-9.-]/g,''))||0;
   if(v<old)ui(kind); old=v;
  });
  observer.observe(n,{childList:true,subtree:true,characterData:true});
 }
 watch('gold','coin'); watch('gems','gem');
 const oldRender=window.renderSkills;if(typeof oldRender==='function'&&!oldRender.__mv17){const wrapped=function(){oldRender.apply(this,arguments);const host=$('skillTrees');if(!host)return;const lv=Number(state.level||1),tier=mastery('業火');host.querySelectorAll('.skill-tree,.mv13-skill-tree').forEach(tree=>{const note=document.createElement('div');note.className='mv17-mastery-note';note.innerHTML=`<b>属性スキル進化</b><span class="${lv>=5?'unlocked':''}">Lv.5 第一強化 ${lv>=5?'解放済み':'未解放'}</span><span class="${lv>=10?'ultimate':''}">Lv.10 最強強化 ${lv>=10?'解放済み':'未解放'}</span>`;tree.appendChild(note)});};wrapped.__mv17=true;window.renderSkills=wrapped;try{renderSkills=wrapped}catch(_){} }
 // More convincing body silhouettes: Toughest is broad and heavily plated, Winged is long and aerodynamic, Crawling is low and elongated.
 const css=document.createElement('style');css.textContent=`
 .mv17-mastery-note{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;padding:10px;border:1px solid #c9d8c8;border-radius:10px;background:#f5f8ee;color:#385542;font-size:11px}.mv17-mastery-note span{padding:4px 7px;border-radius:7px;background:#e8ece5;color:#788578}.mv17-mastery-note .unlocked{background:#e2f3d9;color:#356d3b;font-weight:900}.mv17-mastery-note .ultimate{background:#fff0c9;color:#8b5d13;font-weight:900}
 .dragon-rig.bodytype-armored{transform:scale(1.15,1.12)}.dragon-rig.bodytype-armored .part-body{transform:scale(1.16,1.1);transform-origin:52% 58%;filter:drop-shadow(0 0 4px #d7bd82)}.dragon-rig.bodytype-armored .part-head{transform:scale(1.08,.96);transform-origin:65% 55%}.dragon-rig.bodytype-armored .part-wing{transform:scale(1.12,1.08);transform-origin:50% 68%}.dragon-rig.bodytype-armored .part-tail{transform:scaleX(1.12);transform-origin:25% 55%}
 .dragon-rig.bodytype-winged{transform:scale(1.1,.92)}.dragon-rig.bodytype-winged .part-body{transform:scaleX(1.12) scaleY(.94);transform-origin:50% 60%}.dragon-rig.bodytype-winged .part-wing{transform:scale(1.18,1.08);transform-origin:50% 62%}
 .dragon-rig.bodytype-crawler{transform:scale(1.18,.82) translateY(7%)}.dragon-rig.bodytype-crawler .part-body{transform:scale(1.22,.92);transform-origin:50% 65%}.dragon-rig.bodytype-crawler .part-head{transform:scale(1.08,.92) translateY(4%);transform-origin:65% 60%}.dragon-rig.bodytype-crawler .part-tail{transform:scaleX(1.18) translateY(4%);transform-origin:20% 60%}
 `;document.head.appendChild(css);
 window.MEDIEVALVILLE_BUILD17='elemental-mastery-5-10-status-anatomy';
 console.info('[Build17] elemental mastery and status layer ready');
})();
