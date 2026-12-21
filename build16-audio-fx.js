/* Build16: interface feedback sounds. Combat audio and waves are owned by Indev1.0.5. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 let ctx=null,master=null,lastUi=0;
 function audio(){if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC();master=ctx.createGain();master.gain.value=.42;master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}
 function tone(freq,end,dur,wave='sine',vol=.12,delay=0,slide=0){const c=audio();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(Math.max(30,freq),t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,end),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.025)}
 function noise(dur,vol,filterType='bandpass',freq=900,delay=0){const c=audio();if(!c)return;const n=Math.max(1,Math.floor(c.sampleRate*dur)),buf=c.createBuffer(1,n,c.sampleRate),a=buf.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+delay;src.buffer=buf;f.type=filterType;f.frequency.value=freq;f.Q.value=filterType==='bandpass'?0.8:0.5;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(f);f.connect(g);g.connect(master);src.start(t)}
 function uiSound(kind){const now=performance.now();if(now-lastUi<38)return;lastUi=now;
  if(kind==='coin'){tone(1240,1760,.12,'sine',.105);tone(1660,2200,.17,'triangle',.075,.065,1);tone(880,1320,.22,'sine',.05,.13,1)}
  else if(kind==='gem'){tone(1568,2093,.18,'sine',.075);tone(2093,2637,.25,'triangle',.06,.075,1)}
  else if(kind==='success'){tone(523,784,.22,'sine',.09);tone(659,988,.25,'sine',.09,.11,1);tone(784,1175,.38,'triangle',.105,.22,1)}
  else if(kind==='fail'){tone(260,180,.22,'triangle',.09,0,-1);tone(190,110,.3,'sine',.09,.12,-1)}
  else {tone(520,680,.075,'sine',.05);tone(780,920,.055,'triangle',.022,.035,1)}
 }
 // Elemental combat audio and waves are owned by the Indev1.0.5 canonical renderer.
 // Button press sound. Currency sounds are triggered only when the displayed balance really decreases.
 document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled||b.matches('.mv15-skill-icon'))return;uiSound('tap')},true);
 function watchBalance(id,kind){const node=$(id);if(!node||!window.MutationObserver)return;let old=Number((node.textContent||'').replace(/[^0-9.-]/g,''))||0;new MutationObserver(()=>{const next=Number((node.textContent||'').replace(/[^0-9.-]/g,''))||0;if(next<old)uiSound(kind);old=next}).observe(node,{childList:true,subtree:true,characterData:true})}
 watchBalance('gold','coin');watchBalance('gems','gem');
 // Toast text supplies distinct confirmation/failure feedback after the game reports its result.
 const toast=$('toast');if(toast&&window.MutationObserver){let prev='';new MutationObserver(()=>{const t=(toast.textContent||'').trim();if(!t||t===prev)return;prev=t;if(/成功|強化しました|獲得しました|完了|装着しました/.test(t))uiSound('success');else if(/不足|必要です|失敗|できません|足りません/.test(t))uiSound('fail')}).observe(toast,{childList:true,subtree:true,characterData:true})}

 window.MEDIEVALVILLE_BUILD_AUDIO_FX='build16-ui-feedback-only';
 console.info('[Build16] interface feedback audio ready');
})();
