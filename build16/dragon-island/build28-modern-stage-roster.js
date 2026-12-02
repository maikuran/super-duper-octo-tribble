/* BUILD 28: battle expeditions use the modern dragon IDs only; elite species gain signature skills. */
(()=>{
 'use strict';
 const legacy=new Set(['ember','tide','thorn','cinder','glacier','bloom']);
 const preferred=[
  'zephyr','volt','terra','stormwing','quartz','mossback',
  'frostveil','sunspire','umbraclaw','thorncrown','stormglass',
  'adamant','onyx','prism','bastion','luster','geode','crown',
  'arcanis','thalassyr','briarion','tempestral',
  'voidmaw','nightveil','riftclaw','eclipsor','starshard','gravemantle','tidecrest','bloomspire','stormlance','solflare',
  'obsidrax','aetherion','verdantor','ten',
  'astrella','celestia','cometis','lunaris','miralune','noctia','frostveil','sunspire','stormglass','voidmaw','thorncrown','tidecrest'
 ];
 const pool=[...new Set(preferred)].filter(id=>!legacy.has(id)&&species.some(s=>s.id===id));
 if(pool.length<12) throw new Error('[Build28] modern dragon registry is incomplete: '+pool.length);
 const elite=new Set(['adamant','onyx','prism','bastion','luster','geode','crown','arcanis','thalassyr','briarion','tempestral','voidmaw','nightveil','riftclaw','eclipsor','starshard','gravemantle','tidecrest','bloomspire','stormlance','solflare','obsidrax','aetherion','verdantor','ten','astrella','celestia','cometis','lunaris','miralune','noctia']);
 const signature={
  ten:{name:'三晶・終極審判',kind:'burst',power:2.25},obsidrax:{name:'黒曜熔核',kind:'burn',power:1.75},
  aetherion:{name:'天穹断層',kind:'weaken',power:1.65},voidmaw:{name:'虚空侵蝕',kind:'poison',power:1.8},
  crown:{name:'王晶障壁',kind:'teamshield',power:1.7},tempestral:{name:'雷嵐連鎖',kind:'stun',power:1.55},
  thalassyr:{name:'深海樹界',kind:'heal',power:1.7},bastion:{name:'城壁粉砕',kind:'smash',power:1.9},
  arcanis:{name:'三重元素砲',kind:'burst',power:1.8},verdantor:{name:'世界樹の再生',kind:'heal',power:1.8},
  riftclaw:{name:'時空裂爪',kind:'smash',power:1.75},starshard:{name:'星屑連弾',kind:'burst',power:1.7},
  stormlance:{name:'天槍雷撃',kind:'stun',power:1.65},gravemantle:{name:'地殻崩落',kind:'smash',power:1.85},
  adamant:{name:'金剛全域障壁',kind:'teamshield',power:1.55},prism:{name:'虹晶反射',kind:'weaken',power:1.6}
 };
 // Keep all 35 formations unique. Every stage uses three IDs outside the original six starter dragons.
 const rosters={},used=new Set();
 for(let stage=1;stage<=35;stage++){
  let start=(stage*7+Math.floor(stage/3)*5)%pool.length,chosen=[];
  for(let step=0;step<pool.length&&chosen.length<3;step++){
   const id=pool[(start+step*11)%pool.length];if(!chosen.includes(id))chosen.push(id);
  }
  // Later stages deliberately include a signature-skill species in every formation.
  if(stage>=12){
   const bosses=pool.filter(id=>signature[id]);
   const boss=bosses[(stage-12)%bosses.length];
   if(!chosen.includes(boss))chosen[2]=boss;
  }
  let key=chosen.slice().sort().join('|');
  if(used.has(key)){
   for(let k=1;k<pool.length;k++){
    const alt=pool[(start+k)%pool.length],next=[chosen[0],chosen[1],alt];
    if(new Set(next).size===3&&!used.has(next.slice().sort().join('|'))){chosen=next;key=next.slice().sort().join('|');break;}
   }
  }
  used.add(key);rosters[stage]=chosen;
 }
 Object.keys(MV3_STAGES).forEach(k=>delete MV3_STAGES[k]);
 Object.assign(MV3_STAGES,rosters);
 // Correct missing body-type entries for every new species without changing their art IDs.
 pool.forEach((id,i)=>{if(!MV3_BODY[id]){const s=spec(id);MV3_BODY[id]=s.shape==='Toughest'?'Toughest':s.shape==='Crawling'?'Crawling':(i%4===0?'Toughest':i%4===1?'Crawling':'Winged')}});
 const oldStageEnemies=mvStageEnemies;
 mvStageEnemies=function(stage){
  const n=Math.max(1,Math.min(35,Number(stage)||1));
  return rosters[n].map((id,i)=>{
   const s=spec(id),isElite=elite.has(id),sig=signature[id]||null;
   const hpBase=Number(s.hp)||145,atkBase=Number(s.atk)||24;
   const hpScale=(.92+n*.075+i*.09)*(isElite?1.16:1);
   const atkScale=(.68+n*.048+i*.055)*(isElite?1.22:1);
   const hp=Math.round(hpBase*hpScale),atk=Math.max(10,Math.round(atkBase*atkScale));
   return {...s,id,name:s.name+(sig?'・覇級':'・新世代'),hp,maxHp:hp,atk,level:n+i,bodyType:MV3_BODY[id],statuses:[],
    skillLevel:Math.max(1,Math.min(10,1+Math.floor((n-1)/4)+(isElite?1:0))),specialSkill:sig?.name||null,
    specialKind:sig?.kind||null,specialPower:sig?.power||1,powerClass:isElite?'ELITE':'ADVANCED',specialCooldown:0};
  });
 };
 // Signature skills are real battle effects, not just labels. They fire every second enemy action.
 const oldEnemyAction=mv3EnemyAction;
 mv3EnemyAction=function(log){
  const enemies=battle?.enemies||[],start=Number(battle?.enemyTurn||0);
  let actor=null;for(let i=0;i<enemies.length;i++){const e=enemies[(start+i)%enemies.length];if(e&&e.hp>0){actor=e;break;}}
  oldEnemyAction(log);
  if(!battle||battle.done||!actor||!actor.specialKind||!actor.specialSkill)return;
  actor.specialCooldown=Math.max(0,Number(actor.specialCooldown||0)-1);
  if(actor.specialCooldown>0)return;
  const living=battle.team.filter(x=>x.hp>0);if(!living.length)return;
  const target=living[(Number(battle.enemyTurn||0)+Number(state.stage||1))%living.length]||living[0];
  const rank=Math.max(1,Math.min(10,Number(actor.skillLevel)||1)),power=Number(actor.specialPower)||1;
  const damage=Math.max(1,Math.round(Number(actor.atk||10)*(.42+rank*.105)*power));
  let message='';
  switch(actor.specialKind){
   case 'burst': target.hp=Math.max(0,target.hp-damage);message=`${damage}ダメージ`;if(actor.id==='ten'||actor.id==='arcanis')mv3AddStatus(target,'burn',2,rank*1.8);break;
   case 'smash': target.hp=Math.max(0,target.hp-damage);mv3AddStatus(target,'weaken',2,rank);message=`${damage}ダメージ＋攻撃低下`;break;
   case 'burn': mv3AddStatus(target,'burn',3,rank*2.2);target.hp=Math.max(0,target.hp-Math.round(damage*.55));message='熔核火傷';break;
   case 'poison': mv3AddStatus(target,'poison',3,rank*2);mv3AddStatus(target,'weaken',2,rank);message='虚空侵蝕・毒/攻撃低下';break;
   case 'stun': target.hp=Math.max(0,target.hp-Math.round(damage*.8));mv3AddStatus(target,'stun',1);message='雷撃＋麻痺';break;
   case 'heal': actor.hp=Math.min(actor.maxHp,actor.hp+Math.round(actor.maxHp*(.045+rank*.009)*power));mv3AddStatus(actor,'armor',2,rank);message='自己回復＋装甲強化';break;
   case 'teamshield': enemies.filter(e=>e.hp>0).forEach(e=>mv3AddStatus(e,'shield',2,Math.round(rank*2.4*power)));message='敵全体に結晶障壁';break;
  }
  actor.specialCooldown=2;
  log.push(`必殺スキル：${actor.name}「${actor.specialSkill}」Lv.${rank}！ ${message}`);
 };
 // Add clear visual labels to enemy cards after the normal battle renderer runs.
 const oldRenderUnits=mv3RenderBattleUnits;
 mv3RenderBattleUnits=function(){
  oldRenderUnits();if(!battle)return;
  document.querySelectorAll('#enemyFighter .enemy-slot').forEach((slot,i)=>{
   const e=battle.enemies[i];if(!e)return;const info=slot.querySelector('.battle-unit-info');if(!info)return;
   let tag=info.querySelector('.mv28-enemy-power');if(!tag){tag=document.createElement('small');tag.className='mv28-enemy-power';info.appendChild(tag);}
   tag.textContent=`${e.powerClass==='ELITE'?'✦ 覇級':'◆ 新世代'} · ${e.specialSkill||'属性スキル'} Lv.${e.skillLevel}`;
  });
 };
 const css=document.createElement('style');css.textContent=`.mv28-enemy-power{display:block!important;margin-top:4px;padding:3px 7px;border-radius:7px;background:linear-gradient(90deg,#332b55,#594777);color:#f7e8ff!important;font-weight:800;letter-spacing:.03em}.enemy-slot:has(.mv28-enemy-power){border-color:#8d78b7}`;document.head.appendChild(css);
 try{mv7ExtendStages();renderBattle();mv12RenderProgress?.();if(battle)mv3RenderBattleUnits();}catch(e){console.warn('[Build28] stage UI refresh skipped',e)}
 window.MEDIEVALVILLE_BUILD28='modern-dragon-id-stage-rosters-signature-skills';
 console.info(`[Build28] all 35 stages now use ${pool.length} modern dragon IDs; signature skills enabled`);
})();
