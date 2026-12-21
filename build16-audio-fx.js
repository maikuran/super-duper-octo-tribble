/* Build16: bespoke elemental impact choreography and layered synthesized UI/combat audio. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const palette={業火:'#ff6a24',清流:'#48d9f5',植物:'#83d64d',旋風:'#b8f7e8',雷電:'#d7b7ff',大地:'#c58a4d',金剛:'#dcecff'};
 const glyph={業火:'✹',清流:'❖',植物:'❧',旋風:'➶',雷電:'ϟ',大地:'⬟',金剛:'⬡'};
 let ctx=null,master=null,lastUi=0;
 function audio(){if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC();master=ctx.createGain();master.gain.value=.42;master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}
 function tone(freq,end,dur,wave='sine',vol=.12,delay=0,slide=0){const c=audio();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(Math.max(30,freq),t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,end),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.025)}
 function noise(dur,vol,filterType='bandpass',freq=900,delay=0){const c=audio();if(!c)return;const n=Math.max(1,Math.floor(c.sampleRate*dur)),buf=c.createBuffer(1,n,c.sampleRate),a=buf.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+delay;src.buffer=buf;f.type=filterType;f.frequency.value=freq;f.Q.value=filterType==='bandpass'?0.8:0.5;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(f);f.connect(g);g.connect(master);src.start(t)}
 const sounds={
  業火:()=>{tone(165,48,.38,'sawtooth',.14,0,-1);tone(520,92,.23,'triangle',.075,.035,-1);noise(.32,.105,'lowpass',1050,.012);tone(78,42,.22,'sine',.055,.08,-1)},
  清流:()=>{tone(620,245,.43,'sine',.105,0,-1);tone(930,410,.34,'sine',.065,.065,-1);noise(.4,.06,'bandpass',1380,.02);tone(1240,760,.28,'sine',.035,.13,-1)},
  植物:()=>{tone(275,168,.3,'triangle',.11,0,-1);tone(710,325,.38,'sine',.07,.085,-1);noise(.23,.05,'highpass',2250,.035);tone(420,610,.22,'triangle',.035,.16,1)},
  旋風:()=>{noise(.44,.105,'bandpass',760);tone(420,920,.4,'sine',.07,.02,1);tone(860,540,.32,'triangle',.035,.1,-1)},
  雷電:()=>{noise(.14,.18,'highpass',1750);tone(1040,115,.23,'sawtooth',.075,.012,-1);tone(1510,380,.17,'sine',.05,.075,-1);tone(360,95,.2,'triangle',.045,.035,-1)},
  大地:()=>{tone(98,42,.46,'sine',.17,0,-1);noise(.32,.11,'lowpass',390,.018);tone(225,88,.28,'triangle',.07,.095,-1);tone(65,38,.32,'sine',.06,.13,-1)},
  金剛:()=>{tone(740,1120,.43,'sine',.105,0,1);tone(1110,1480,.5,'triangle',.065,.085,1);tone(370,740,.52,'sine',.055,.17,1);tone(1480,1760,.32,'sine',.03,.24,1)}
 };
 function playElement(el){(sounds[el]||sounds.業火)()}
 function uiSound(kind){const now=performance.now();if(now-lastUi<38)return;lastUi=now;
  if(kind==='coin'){tone(1240,1760,.12,'sine',.105);tone(1660,2200,.17,'triangle',.075,.065,1);tone(880,1320,.22,'sine',.05,.13,1)}
  else if(kind==='gem'){tone(1568,2093,.18,'sine',.075);tone(2093,2637,.25,'triangle',.06,.075,1)}
  else if(kind==='success'){tone(523,784,.22,'sine',.09);tone(659,988,.25,'sine',.09,.11,1);tone(784,1175,.38,'triangle',.105,.22,1)}
  else if(kind==='fail'){tone(260,180,.22,'triangle',.09,0,-1);tone(190,110,.3,'sine',.09,.12,-1)}
  else {tone(520,680,.075,'sine',.05);tone(780,920,.055,'triangle',.022,.035,1)}
 }
 function impact(el,target){if(!target)return;const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.42,c=palette[el]||'#fff';
  const root=document.createElement('div');root.className='mv16-impact '+('mv16-'+({業火:'fire',清流:'water',植物:'plant',旋風:'wind',雷電:'lightning',大地:'earth',金剛:'adamant'}[el]||'fire'));root.style.cssText=`left:${x}px;top:${y}px;--fx:${c}`;
  const core=document.createElement('i');core.className='mv16-core';core.textContent=glyph[el]||'✦';root.appendChild(core);
  for(let i=0;i<14;i++){const p=document.createElement('i');p.className='mv16-shard';p.style.setProperty('--a',(i*25.7+Math.random()*12)+'deg');p.style.setProperty('--d',(34+Math.random()*48)+'px');p.style.setProperty('--delay',(Math.random()*.09)+'s');root.appendChild(p)}
  document.body.appendChild(root);setTimeout(()=>root.remove(),1050);
 }
 // Validate the selected ally and target before playing an attack cue; leave combat math untouched.
 if(typeof window.battleTurn==='function'&&!window.battleTurn.__mv16Wrapped){const base=window.battleTurn;const wrapped=function(useSkill,element,...args){
   if(useSkill&&palette[element]&&typeof battle!=='undefined'&&battle&&!battle.done){
    const uid=Number(args[0]),idx=Number(args[1]??0),ally=battle.team?.find(x=>Number(x.uid)===uid&&x.hp>0),isCurrent=ally&&Number(battle.activeUid)===uid;
    const target=element==='金剛'?(document.querySelector(`#myFighter .battle-ally:first-child .battle-unit-art`)||document.querySelector(`#myFighter .battle-ally:first-child`)):(document.querySelector(`#enemyFighter .enemy-slot[data-enemy="${idx}"] .battle-unit-art`)||document.querySelector(`#enemyFighter .enemy-slot[data-enemy="${idx}"]`));
    const validTarget=element==='金剛'?!!ally:!!battle.enemies?.[idx]&&battle.enemies[idx].hp>0;
    if(isCurrent&&validTarget){playElement(element);impact(element,target)}
   }
   return base.apply(this,arguments)
  };wrapped.__mv16Wrapped=true;window.battleTurn=wrapped;try{battleTurn=wrapped}catch(_){} }
 // Button press sound. Currency sounds are triggered only when the displayed balance really decreases.
 document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled||b.matches('.mv15-skill-icon'))return;uiSound('tap')},true);
 function watchBalance(id,kind){const node=$(id);if(!node||!window.MutationObserver)return;let old=Number((node.textContent||'').replace(/[^0-9.-]/g,''))||0;new MutationObserver(()=>{const next=Number((node.textContent||'').replace(/[^0-9.-]/g,''))||0;if(next<old)uiSound(kind);old=next}).observe(node,{childList:true,subtree:true,characterData:true})}
 watchBalance('gold','coin');watchBalance('gems','gem');
 // Toast text supplies distinct confirmation/failure feedback after the game reports its result.
 const toast=$('toast');if(toast&&window.MutationObserver){let prev='';new MutationObserver(()=>{const t=(toast.textContent||'').trim();if(!t||t===prev)return;prev=t;if(/成功|強化しました|獲得しました|完了|装着しました/.test(t))uiSound('success');else if(/不足|必要です|失敗|できません|足りません/.test(t))uiSound('fail')}).observe(toast,{childList:true,subtree:true,characterData:true})}
 const style=document.createElement('style');style.textContent=`
 .mv16-impact{position:fixed;z-index:100002;width:8px;height:8px;pointer-events:none;transform:translate(-50%,-50%);animation:mv16-root .9s ease-out forwards}
 .mv16-core{position:absolute;left:50%;top:50%;display:grid;place-items:center;width:48px;height:48px;margin:-24px;border:2px solid var(--fx);border-radius:50%;color:white;font:bold 30px serif;text-shadow:0 0 12px var(--fx);box-shadow:0 0 22px var(--fx),inset 0 0 16px var(--fx);animation:mv16-core .72s cubic-bezier(.12,.7,.2,1) forwards}
 .mv16-shard{position:absolute;left:0;top:0;width:5px;height:22px;border-radius:8px;background:linear-gradient(transparent,var(--fx),white);box-shadow:0 0 10px var(--fx);transform:rotate(var(--a)) translateY(-8px);animation:mv16-shard .72s var(--delay) cubic-bezier(.1,.65,.2,1) forwards}
 .mv16-fire .mv16-core{border-radius:48% 52% 42% 58%;background:radial-gradient(circle,#fff7ba 0 13%,#ff9b36 35%,#a51d14 75%,transparent);filter:drop-shadow(0 0 12px #ff5b20)}
 .mv16-water .mv16-core{border-radius:48% 52% 62% 38%;background:radial-gradient(circle,#fff 0 10%,#8af4ff 30%,#168bd2 70%,transparent);transform:rotate(45deg);animation:mv16-water .75s ease-out forwards}
 .mv16-plant .mv16-shard{width:9px;height:24px;border-radius:100% 0 100% 0;background:linear-gradient(90deg,#286b31,#baff7a)}
 .mv16-wind .mv16-core{border-style:dashed;border-width:4px;background:conic-gradient(from 20deg,transparent,#eaffff66,transparent,#a5f4e8aa,transparent)}
 .mv16-lightning .mv16-shard{width:4px;height:28px;clip-path:polygon(45% 0,100% 0,58% 42%,100% 42%,0 100%,35% 52%,0 52%);background:#fff3a4;box-shadow:0 0 15px #b99aff}
 .mv16-earth .mv16-shard{width:12px;height:18px;clip-path:polygon(50% 0,100% 65%,70% 100%,15% 85%,0 35%);background:linear-gradient(#e4bc83,#80502d)}
 .mv16-adamant .mv16-core{border-radius:7px;transform:rotate(45deg);background:linear-gradient(135deg,#fff,#9fc8ee55 45%,#596f9c88);box-shadow:0 0 28px #cce8ff}
 @keyframes mv16-root{0%{opacity:1}65%{opacity:1}100%{opacity:0}}
 @keyframes mv16-core{0%{transform:scale(.15) rotate(-35deg);opacity:0}28%{transform:scale(1.25) rotate(12deg);opacity:1}100%{transform:scale(1.8) rotate(65deg);opacity:0}}
 @keyframes mv16-water{0%{transform:rotate(45deg) scale(.2)}35%{transform:rotate(145deg) scale(1.15)}100%{transform:rotate(260deg) scale(1.7);opacity:0}}
 @keyframes mv16-shard{0%{opacity:0;transform:rotate(var(--a)) translateY(-8px) scale(.3)}18%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(-1 * var(--d))) scale(.65)}}
 `;document.head.appendChild(style);
 window.MEDIEVALVILLE_BUILD_AUDIO_FX='build16-elemental-layered-synth-ui-feedback';
 console.info('[Build16] elemental audio and impact FX ready');
})();
