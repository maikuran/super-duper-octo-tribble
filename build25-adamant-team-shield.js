/* BUILD 25: native Adamant battle sigil applies a team-wide shield; stage enemies are tougher. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);

 // Stronger stage curve: stage 11 enemies have meaningful HP and attack, while early stages remain fair.
 const mv25StageEnemiesCore=mvStageEnemies;
 mvStageEnemies=function(stage){
   const n=Math.max(1,Math.min(35,Number(stage)||1));
   const roster=MV3_STAGES[n]||MV3_STAGES[20]||['ember','tide','thorn'];
   return roster.map((id,i)=>{
     const s=spec(id);
     const hpScale=1.02+n*.045+i*.065;
     const atkScale=.92+n*.058;
     const hp=Math.round(s.hp*hpScale);
     return {...s,id,name:s.name+'・精鋭野生種',hp,maxHp:hp,atk:Math.max(12,Math.round(s.atk*atkScale)),level:n+i,bodyType:MV3_BODY[id],statuses:[],defenseRank:Math.min(5,Math.floor((n-1)/7))};
   });
 };

 // Extend the existing status system so the shield is visible with the original inline SVG Adamant glyph.
 const mv25AddStatusCore=mv3AddStatus;
 mv3AddStatus=function(unit,kind,turns=2,power=0){
   mv25AddStatusCore(unit,kind,turns,power);
   if(kind==='adamantShield'){
     const status=(unit.statuses||[]).find(x=>x.kind==='adamantShield');
     if(status)status.name='金剛結晶障壁';
   }
 };
 // Shield duration is consumed only when that ally is actually attacked, after absorption.
 const mv25EnemyActionCore=mv3EnemyAction;
 mv3EnemyAction=function(log){
   const before=(battle?.team||[]).map(x=>({uid:x.uid,shield:Number(x.gemShield||0)}));
   mv25EnemyActionCore(log);
   if(!battle)return;
   before.forEach(old=>{
     const ally=battle.team.find(x=>x.uid===old.uid);
     if(!ally||old.shield<=Number(ally.gemShield||0))return;
     ally.gemShieldTurns=Math.max(0,Number(ally.gemShieldTurns||0)-1);
     if(ally.gemShieldTurns<=0){ally.gemShield=0;ally.statuses=(ally.statuses||[]).filter(s=>s.kind!=='adamantShield');}
   });
 };

 // Keep the already-existing Build 6 battle button and its Build 13 SVG icon untouched.
 // Dropping that button on ANY living ally activates one team-wide shield.
 const mv25BattleTurnCore=battleTurn;
 battleTurn=function(useSkill=true,element=null,forcedUid=null,targetIndex=0,allyTargetIndex=0,...rest){
   if(!useSkill||element!=='金剛')return mv25BattleTurnCore.apply(this,arguments);
   if(!battle||battle.done)return;
   const casterSlot=battle.team.find(x=>x.uid===Number(forcedUid));
   const caster=casterSlot&&dragon(casterSlot.uid);
   const casterElements=caster?(caster.elements||[spec(caster.species).element]):[];
   if(!casterSlot||!caster||casterSlot.uid!==battle.activeUid||casterSlot.hp<=0||!casterElements.includes('金剛')){
     toast('現在の行動ドラゴンの金剛スキルを使ってください');return;
   }
   const living=battle.team.filter(x=>x.hp>0);
   if(!living.length)return;
   const tier=Number(state.level||1)>=10?2:Number(state.level||1)>=5?1:0;
   const duration=tier>=2?4:2;
   const ratio=tier>=2?.62:.42;
   const shieldTargets=tier>=2?[casterSlot]:living;
   shieldTargets.forEach(ally=>{
     const amount=Math.round(ally.max*ratio);
     ally.gemShield=Math.max(Number(ally.gemShield||0),amount);
     ally.gemShieldTurns=Math.max(Number(ally.gemShieldTurns||0),duration);
     mv3AddStatus(ally,'adamantShield',duration,amount);
   });
   const casterArt=$('myFighter')?.querySelector(`.battle-ally[data-uid="${Number(casterSlot.uid)}"] .battle-unit-art`),teamArt=$('myFighter');if(typeof window.mv105PlayWave==='function')window.mv105PlayWave('金剛',casterSlot.uid,0,casterArt,teamArt);
   const log=[`${spec(caster.species).name}の金剛スキル「七晶結界」！ 味方に結晶シールドを展開！（各 ${Math.round(casterSlot.max*ratio)} 相当・${duration}ターン）`];
   mv3EnemyAction(log);
   if(battle.team.every(x=>x.hp<=0)){
     battle.done=true;battle.result='defeat';$('attackBtn').disabled=true;log.push('味方全員が戦闘不能。育成して再挑戦！');
   }else{
     const start=battle.team.findIndex(x=>x.uid===battle.activeUid);let next=-1;
     for(let n=1;n<=battle.team.length;n++){const idx=(start+n)%battle.team.length;if(battle.team[idx].hp>0){next=idx;break;}}
     if(next>=0){battle.activeIndex=next;battle.activeUid=battle.team[next].uid;battle.turn++;}
   }
   battle.team.forEach(x=>{const owner=dragon(x.uid);if(owner)owner.hp=x.hp;});
   $('battleLog').textContent=log.join('\n');
   mv3RenderBattleUnits();mv3PlayPendingBattleFx();renderBattleSkills();updateBattle();save(true);
 };

 const mv25RenderSkillsCore=renderBattleSkills;
 renderBattleSkills=function(){
   mv25RenderSkillsCore();
   if(!battle||battle.done)return;
   const dock=$('battleSkillDock');
   const active=battle.team.find(x=>x.uid===battle.activeUid&&x.hp>0);
   if(!dock||!active)return;
   const nativeButton=dock.querySelector('.mv6-gem-skill');
   if(nativeButton){
     // Preserve its original SVG child exactly; only update accessible text and drag behavior.
     nativeButton.setAttribute('aria-label','金剛スキル：味方ドラゴンへドラッグして全員にシールド');
     nativeButton.title='味方ドラゴンへドロップ：味方全員に金剛シールド';
     nativeButton.ondragstart=e=>{e.dataTransfer.setData('text/plain',JSON.stringify({uid:Number(nativeButton.dataset.uid),element:'金剛'}));e.dataTransfer.effectAllowed='copy';};
     nativeButton.onclick=()=>battleTurn(true,'金剛',Number(nativeButton.dataset.uid),-1,0);
   }
   $('myFighter')?.querySelectorAll('.battle-ally').forEach(node=>{
     node.classList.add('mv25-ally-shield-drop');
     node.ondragover=e=>{
       if(!battle.done&&node.classList.contains('defeated')===false){e.preventDefault();e.dataTransfer.dropEffect='copy';node.classList.add('mv25-drop-ready');}
     };
     node.ondragleave=()=>node.classList.remove('mv25-drop-ready');
     node.ondrop=e=>{
       e.preventDefault();node.classList.remove('mv25-drop-ready');
       try{
         const data=JSON.parse(e.dataTransfer.getData('text/plain'));
         if(data.element!=='金剛')return;
         const targetIndex=Number([...$('myFighter').querySelectorAll('.battle-ally')].indexOf(node));
         battleTurn(true,'金剛',Number(data.uid),-1,targetIndex);
       }catch(err){console.warn('[Build25] Adamant drop failed',err);}
     };
   });
 };

 const css=document.createElement('style');
 css.textContent=`
 .battle-ally.mv25-ally-shield-drop{outline:2px dashed transparent;outline-offset:3px;transition:outline-color .15s,filter .15s,background .15s}
 .battle-ally.mv25-ally-shield-drop.mv25-drop-ready{outline-color:#9ee8e2;background:linear-gradient(120deg,#dffbfa88,#fff7d988);filter:drop-shadow(0 0 9px #a8eee8)}
 .battle-ally .mv13-status[title*="金剛結晶障壁"]{filter:drop-shadow(0 0 5px #a9e9e8)}
 .mv25-team-wave{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:20;mix-blend-mode:screen;filter:drop-shadow(0 0 12px #b8f8f1)}
 .mv6-gem-skill{border-color:#9acdc9!important;box-shadow:0 0 0 2px #d5f2ed,0 5px 14px #264d4a22!important}
 `;
 document.head.appendChild(css);
 try{renderBattleSkills();}catch(e){console.warn('[Build25] battle UI refresh skipped',e)}
 window.MEDIEVALVILLE_BUILD25='native-adamant-svg-team-shield-stage11-enemy-balance';
 console.info('[Build25] native Adamant SVG drag now shields all allies; enemy scaling increased');
})();
