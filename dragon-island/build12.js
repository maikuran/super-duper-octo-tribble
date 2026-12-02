/* Medievalville Build 12: complete expedition rosters, stage records, first-clear rewards. */
'use strict';
const MV12_VERSION='12.2.0';

// Stages 21–35 receive their own three-species formations; no late-stage fallback copies stage 20.
const MV12_STAGE_ROSTERS={
  21:['ember','tide','obsidrax'],
  22:['thorn','cinder','aetherion'],
  23:['glacier','zephyr','verdantor'],
  24:['bloom','volt','ten'],
  25:['terra','stormwing','tempestral'],
  26:['quartz','adamant','briarion'],
  27:['ember','mossback','thalassyr'],
  28:['tide','onyx','arcanis'],
  29:['thorn','prism','aetherion'],
  30:['cinder','bastion','verdantor'],
  31:['glacier','luster','tempestral'],
  32:['bloom','geode','briarion'],
  33:['zephyr','crown','thalassyr'],
  34:['volt','terra','obsidrax'],
  35:['stormwing','quartz','ten']
};
Object.assign(MV3_STAGES,MV12_STAGE_ROSTERS);

// Validate every stage has three known, distinct dragons and a unique trio.
(function mv12ValidateRosters(){
  const seen=new Set();
  for(let stage=1;stage<=35;stage++){
    const roster=MV3_STAGES[stage];
    if(!Array.isArray(roster)||roster.length!==3||new Set(roster).size!==3||roster.some(id=>!species.some(s=>s.id===id)))
      throw new Error(`Build 12: invalid enemy roster for stage ${stage}`);
    const key=[...roster].sort().join('|');
    if(seen.has(key))throw new Error(`Build 12: duplicate enemy trio at stage ${stage}`);
    seen.add(key);
  }
})();

// Persist expedition progress while keeping every existing save field intact.
const mv12NormalizeCore=mvNormalize;
mvNormalize=function(input){
  const z=mv12NormalizeCore(input||{});
  z.stage=Math.max(1,Math.min(35,Number(z.stage)||1));
  const raw=z.stageRecords&&typeof z.stageRecords==='object'?z.stageRecords:{};
  z.stageRecords={};
  for(let n=1;n<=35;n++){
    const r=raw[n]&&typeof raw[n]==='object'?raw[n]:{};
    z.stageRecords[n]={
      clears:Math.max(0,Math.floor(Number(r.clears)||0)),
      firstClearAt:Math.max(0,Number(r.firstClearAt)||0),
      bestHpPercent:Math.max(0,Math.min(100,Number(r.bestHpPercent)||0))
    };
  }
  z.maxStageUnlocked=Math.max(1,Math.min(35,
    Number(z.maxStageUnlocked)||1,
    35));
  const highestRecorded=Object.entries(z.stageRecords).reduce((m,[n,r])=>Number(r.firstClearAt)>0?Math.max(m,Number(n)):m,0);
  z.maxStageUnlocked=Math.max(z.maxStageUnlocked,z.stage,Math.min(35,Math.max(1,Number(z.wins||0)+1)),Math.min(35,highestRecorded+1));
  return z;
};
state=mvNormalize(state);

function mv12SelectedStage(){return Math.max(1,Math.min(35,Number($('stageSelect')?.value||state.stage||1)));}
function mv12InstallProgressUI(){
  const panel=$('panel-battle');if(!panel||$('mv12StageProgress'))return;
  const host=document.createElement('section');host.id='mv12StageProgress';host.className='mv12-progress';
  const anchor=panel.querySelector('.battle-extra');
  if(anchor)anchor.insertAdjacentElement('afterend',host);else panel.appendChild(host);
}
function mv12RenderProgress(){
  const host=$('mv12StageProgress');if(!host)return;
  const unlocked=Math.max(1,Math.min(35,Number(state.maxStageUnlocked)||1));
  const stage=mv12SelectedStage();
  const record=state.stageRecords?.[stage]||{clears:0,firstClearAt:0,bestHpPercent:0};
  const firstClears=Object.values(state.stageRecords||{}).filter(r=>Number(r.firstClearAt)>0).length;
  const enemies=mvStageEnemies(stage);
  const stageName=mv7BattleNames?.[stage-1]||`第${stage}遠征`;
  host.innerHTML=`
    <div class="mv12-progress-head">
      <div><b>🏆 遠征記録</b><small>初回制覇で追加報酬。勝利後は次の遠征が解放されます。</small></div>
      <div class="mv12-progress-stats"><span>解放 ${unlocked}/35</span><span>初回制覇 ${firstClears}/35</span></div>
    </div>
    <div class="mv12-current-stage">
      <div class="mv12-current-copy"><b>第${stage}戦 · ${esc(stageName)}</b><small>${record.firstClearAt?'初回制覇済み':'初回制覇報酬：🪙 '+(350+stage*90)+' · 💎 '+(1+Math.floor((stage-1)/8))}</small><small>クリア ${record.clears}回 · 最高残存HP ${record.bestHpPercent.toFixed(1)}%</small></div>
      <div class="mv12-roster">${enemies.map((e,i)=>`<article class="mv12-roster-card"><div class="mv12-roster-art">${dragonSVG({species:e.id},`mv12-${stage}-${i}`)}</div><b>${esc(e.name)}</b><small>${esc(e.element)} · HP ${e.maxHp}</small></article>`).join('')}</div>
    </div>
    <div class="mv12-stage-grid" aria-label="遠征ステージ一覧">${Array.from({length:35},(_,i)=>{const n=i+1,r=state.stageRecords[n]||{};const locked=n>unlocked;return `<button type="button" class="mv12-stage-chip ${n===stage?'selected':''} ${r.firstClearAt?'cleared':''}" data-mv12-stage="${n}" ${locked?'disabled':''}><b>${String(n).padStart(2,'0')}</b><small>${locked?'🔒':r.firstClearAt?'✓':'挑戦'}</small></button>`}).join('')}</div>`;
  host.querySelectorAll('[data-mv12-stage]').forEach(b=>b.onclick=()=>{
    if(b.disabled)return;
    const sel=$('stageSelect');if(sel)sel.value=b.dataset.mv12Stage;
    state.stage=Number(b.dataset.mv12Stage);mv12RenderProgress();
  });
  const select=$('stageSelect');
  if(select){
    select.querySelectorAll('option').forEach(o=>{o.disabled=Number(o.value)>unlocked;});
    if(Number(select.value)>unlocked)select.value=String(unlocked);
    select.onchange=()=>{state.stage=mv12SelectedStage();mv12RenderProgress();};
  }
  document.querySelectorAll('#mv7PortalList [data-stage]').forEach(b=>{
    const n=Number(b.dataset.stage),locked=n>unlocked;
    b.disabled=locked;b.classList.toggle('unlocked',!locked);b.classList.toggle('selected',n===stage);
    const small=b.querySelector('small');if(small)small.textContent=locked?`第${n-1}戦の勝利が必要`:state.stageRecords?.[n]?.firstClearAt?'制覇済み · 再挑戦可':'挑戦可能';
    b.onclick=()=>{if(locked){toast('前の遠征をクリアしてください');return;}if(select)select.value=String(n);state.stage=n;mv12RenderProgress();};
  });
  const enter=$('mv7PortalEnter');if(enter)enter.onclick=()=>{
    const n=mv12SelectedStage();if(n>unlocked){toast('前の遠征をクリアしてください');return;}
    openTab('battle');if(select)select.value=String(n);mv12RenderProgress();
  };
}
function mv12RecordClear(){
  const stage=Math.max(1,Math.min(35,Number(state.stage)||1));
  const r=state.stageRecords[stage]||(state.stageRecords[stage]={clears:0,firstClearAt:0,bestHpPercent:0});
  r.clears++;
  const max=battle?.team?.reduce((n,x)=>n+Number(x.max||0),0)||0;
  const hp=battle?.team?.reduce((n,x)=>n+Math.max(0,Number(x.hp||0)),0)||0;
  if(max>0)r.bestHpPercent=Math.max(Number(r.bestHpPercent)||0,Math.min(100,hp/max*100));
  const first=!r.firstClearAt;
  if(first){
    r.firstClearAt=Date.now();
    const coins=350+stage*90,gems=1+Math.floor((stage-1)/8);
    state.gold=Number(state.gold||0)+coins;state.gems=Number(state.gems||0)+gems;
    const next=Math.min(35,stage+1);state.maxStageUnlocked=Math.max(Number(state.maxStageUnlocked)||1,next);
    const log=$('battleLog');if(log)log.textContent+=`\n🏆 初回制覇報酬：${coins.toLocaleString()}コイン・ジェム${gems}個`;
    toast(`第${stage}戦を初制覇！ 🪙${coins.toLocaleString()} · 💎${gems}`);
  }else{
    const next=Math.min(35,stage+1);state.maxStageUnlocked=Math.max(Number(state.maxStageUnlocked)||1,next);
  }
  renderAll();save(true);
}

// A valid battle still consumes the single Build 11 energy point; locked stages are rejected first.
const mv12StartBattleCore=startBattle;
startBattle=function(){
  const stage=mv12SelectedStage();
  if(stage>Number(state.maxStageUnlocked||1)){toast(`第${stage}戦は第${stage-1}戦の勝利後に解放されます`);return;}
  state.stage=stage;
  return mv12StartBattleCore();
};
const mv12BattleTurnCore=battleTurn;
battleTurn=function(...args){
  const wins=Number(state.wins||0);
  const result=mv12BattleTurnCore(...args);
  if(Number(state.wins||0)>wins)mv12RecordClear();
  return result;
};

const mv12RenderAllCore=renderAll;
renderAll=function(){mv12RenderAllCore();mv12RenderProgress();};
(function mv12Install(){
  mv12InstallProgressUI();
  const label=document.querySelector('.brand small');if(label)label.textContent='ドラゴンの島 · Build 12';
  const title=document.querySelector('title');if(title)title.textContent='Medievalville · Build 12';
  renderAll();mv12RenderProgress();
})();

/* BUILD 12.2: replace conflicting legacy wrappers with one authoritative battle,
   hatch, and incubation implementation. */
const MV122_VERSION='12.2.0';

// Incubation is measured in real milliseconds. Older builds accidentally turned
// 1–18 minute species values into 1–8 HOURS; migrate remaining time proportionally
// once, so existing eggs keep their progress instead of restarting.
function mv122IncubationDuration(egg){
  const s=spec(egg.species);
  const elements=[...new Set([...(Array.isArray(egg.elements)?egg.elements:[]),...(Array.isArray(s.elements)?s.elements:[]),s.element].filter(Boolean))];
  const gem=['adamant','onyx','prism','bastion','luster','geode','crown','ten','obsidrax'].includes(egg.species)||elements.includes('金剛');
  const triad=elements.length>=3;
  let ms=Math.max(60000,Math.min(300000,Number(s.breed)||120000));
  if(triad)ms=Math.round(ms*1.2);
  if(gem)ms=Math.round(ms*1.2);
  return Math.min(420000,ms);
}
function mv122MigrateEgg(egg,now=Date.now(),freshEgg=false){
  if(!egg||Number(egg.incubationVersion)>=2)return egg;
  const oldDuration=Math.max(0,Number(egg.duration)||0);
  const oldReady=Number(egg.readyAt)||0;
  const duration=mv122IncubationDuration(egg);
  let remaining;
  if(freshEgg)remaining=duration;
  else if(!oldReady||oldReady<=now)remaining=0;
  else if(oldDuration>0)remaining=Math.min(duration,Math.max(0,Math.round((oldReady-now)/oldDuration*duration)));
  else remaining=Math.min(duration,Math.max(0,oldReady-now));
  return {...egg,duration,readyAt:now+remaining,createdAt:now- Math.max(0,duration-remaining),incubationVersion:2};
}

// Apply the migration to every save format, including IndexedDB saves loaded later.
const mv122NormalizeCore=mvNormalize;
mvNormalize=function(input){
  const z=mv122NormalizeCore(input||{});
  z.eggs=(Array.isArray(z.eggs)?z.eggs:[]).map(e=>mv122MigrateEgg(e));
  return z;
};
state=mvNormalize(state);

// New eggs use the same short, species-based timer as migrated eggs.
const mv122BreedCore=breed;
breed=function(){
  const before=new Set((state.eggs||[]).map(e=>String(e.id)));
  mv122BreedCore();
  const now=Date.now();let changed=false;
  (state.eggs||[]).forEach(e=>{
    if(!before.has(String(e.id))){Object.assign(e,mv122MigrateEgg(e,now,true));changed=true;}
  });
  if(changed){renderAll();save(true);}
};

// Hatch is independent of house construction and habitat capacity. A house is
// assigned only when one is ready; it can never prevent the dragon from appearing.
hatch=function(id){
  const egg=(state.eggs||[]).find(e=>String(e.id)===String(id));
  if(!egg){toast('卵が見つかりません。画面を更新してください');return false;}
  const now=Date.now(),readyAt=Number(egg.readyAt)||0;
  if(readyAt>now){toast(`孵化まで ${formatTime(readyAt-now)}`);return false;}
  const s=species.find(x=>x.id===egg.species);
  if(!s){toast('卵のドラゴンデータがありません。卵は消費していません');return false;}
  if(!Array.isArray(state.dragons))state.dragons=[];
  if(!Array.isArray(state.discovered))state.discovered=[];
  const elements=[...new Set([...(Array.isArray(egg.elements)?egg.elements:[]),...(Array.isArray(s.elements)?s.elements:[]),s.element].filter(Boolean))].slice(0,3);
  const home=(state.objects||[]).find(o=>o.type==='house'&&elements.includes(o.houseElement)&&(!o.readyAt||Number(o.readyAt)<=now)&&o.completed!==false);
  const uid=Math.max(1,Number(state.nextUid)||1);
  const d={uid,species:s.id,level:1,xp:0,hp:Number(s.hp)||100,shape:(typeof MV3_BODY!=='undefined'&&MV3_BODY[s.id])||s.shapeType||s.shape||'Winged',colors:null,elements,houseId:home?.id||null};
  state.dragons.push(d);state.nextUid=uid+1;
  if(!state.discovered.includes(s.id))state.discovered.push(s.id);
  state.eggs=state.eggs.filter(e=>String(e.id)!==String(egg.id));
  try{if(typeof mvXP==='function')mvXP(40,'孵化');}catch(err){console.warn('[Build 12.2] hatch XP award skipped',err);}
  renderAll();save(true);
  toast(`${s.name}が誕生！${home?' 住まいに登録しました':'（住まいの空き状況に関係なく孵化）'}`);
  return true;
};

// Keep the original egg cards/shop controls, but make the countdown and hatch
// button derive from the authoritative readyAt timestamp on every render.
const mv122RenderBreedCore=renderBreed;
renderBreed=function(){
  mv122RenderBreedCore();
  const host=$('eggArea');if(!host)return;
  host.querySelectorAll('.egg-card').forEach((card,index)=>{
    const egg=state.eggs[index];if(!egg)return;
    const left=Math.max(0,(Number(egg.readyAt)||0)-Date.now());
    const timer=card.querySelector('.egg-timer');
    if(timer)timer.textContent=left>0?formatTime(left):'孵化可能！';
    let button=card.querySelector('[data-hatch]');
    if(left<=0){
      if(!button){button=document.createElement('button');button.type='button';button.dataset.hatch=String(egg.id);button.textContent='🐣 孵化する';card.appendChild(button);}
      button.disabled=false;button.onclick=()=>hatch(egg.id);
    }else if(button){button.remove();}
  });
};

// A single battle constructor avoids the old Build 5–11 wrapper chain, which
// could call stale constructors and spend energy twice (or not at all).
startBattle=function(){
  const stage=mv12SelectedStage();
  const unlocked=Math.max(1,Number(state.maxStageUnlocked)||1);
  if(stage>unlocked){toast(`第${stage}戦は第${stage-1}戦の勝利後に解放されます`);return false;}
  const ids=['party1','party2','party3'].map(id=>Number($(id)?.value));
  if(ids.some(id=>!id||!dragon(id))||new Set(ids).size!==3){toast('出場ドラゴンを重複なしで3体選択してください');return false;}
  if(typeof mv10SyncEnergy==='function')mv10SyncEnergy();
  else if(typeof mv11SyncEnergy==='function')mv11SyncEnergy();
  else if(typeof mv7SyncEnergy==='function')mv7SyncEnergy();
  const energy=Math.max(0,Number(state.battleEnergy)||0);
  if(energy<1){if(typeof mv11RenderEnergy==='function')mv11RenderEnergy();else if(typeof mv7RenderEnergy==='function')mv7RenderEnergy();toast('バトルエナジーがありません。回復後に再挑戦してください');return false;}
  const teamOwners=ids.map(id=>dragon(id));
  const enemies=mvStageEnemies(stage);
  if(teamOwners.length!==3||enemies.length!==3||enemies.some(e=>!Number(e.maxHp||e.hp)||!e.id)){
    toast('バトル編成を作成できませんでした。エナジーは消費していません');return false;
  }
  const triad=teamOwners.some(d=>typeof mv9DragonElements==='function'&&mv9DragonElements(d).length>=3);
  const team=teamOwners.map(d=>{
    const s=spec(d.species),rank=Math.max(0,Math.min(4,Number(d.trinketRank)||0));
    const bonus=[0,.05,.10,.14,.18][rank];
    let max=Math.round(s.hp*(1+(Number(d.level||1)-1)*.15)*(1+bonus)*(triad?1.08:1));
    return {uid:d.uid,max,hp:max,acted:false,statuses:[]};
  });
  const previous=battle;
  try{
    battle={team,enemies,turn:1,activeIndex:0,activeUid:team[0].uid,done:false,enemyTurn:0,round:1,stage,selectedTarget:0,triadResonance:triad};
    state.party=ids.slice();state.stage=stage;
    team.forEach(x=>{const owner=dragon(x.uid);if(owner)owner.hp=x.max;});
    $('myName').textContent='味方ドラゴン 3体';
    $('enemyName').textContent=`STAGE ${stage} · 敵軍 3体`;
    $('battleLog').textContent=`STAGE ${stage}：${enemies.map(e=>e.name).join(' / ')} が出現。味方の行動後に敵が反撃します。`+(triad?'\n✦ 三属性共鳴：味方全員の最大HP +8%':'');
    $('attackBtn').disabled=true;
    mv3RenderBattleUnits();renderBattleSkills();updateBattle();
  }catch(err){
    battle=previous;console.error('[Build 12.2] battle construction failed',err);
    toast('バトル開始に失敗しました。エナジーは消費していません');return false;
  }
  state.battleEnergy=Math.max(0,energy-1);
  if(state.battleEnergy<Number(state.battleEnergyMax||5)&&!Number(state.battleEnergyAt))state.battleEnergyAt=Date.now();
  if(typeof mv11RenderEnergy==='function')mv11RenderEnergy();else if(typeof mv7RenderEnergy==='function')mv7RenderEnergy();
  save(true);
  return true;
};

// Reconnect the actual button after every legacy handler has been installed.
$('battleStart').onclick=()=>mv9Safe('バトル開始',()=>startBattle());
renderAll();
if(typeof mv11RenderEnergy==='function')mv11RenderEnergy();
const brand=document.querySelector('.brand small');if(brand)brand.textContent='ドラゴンの島 · Build12';
const pageTitle=document.querySelector('title');if(pageTitle)pageTitle.textContent='Medievalville · Build12';


/* BUILD 12.3: bind every egg button to the current hatch function and make
   energy charging independent from cosmetic battle rendering. */
const MV123_VERSION='12.3.0';

const mv123RenderBreedCore=renderBreed;
renderBreed=function(){
  mv123RenderBreedCore();
  const host=$('eggArea');
  if(!host)return;
  host.querySelectorAll('.egg-card').forEach((card,index)=>{
    const egg=state.eggs[index];
    if(!egg)return;
    const left=Math.max(0,(Number(egg.readyAt)||0)-Date.now());
    const timer=card.querySelector('.egg-timer');
    if(timer)timer.textContent=left>0?formatTime(left):'孵化可能！';
    let button=card.querySelector('[data-hatch]');
    if(left<=0){
      if(!button){button=document.createElement('button');button.type='button';button.dataset.hatch=String(egg.id);button.textContent='🐣 孵化する';card.appendChild(button);}
      button.dataset.hatch=String(egg.id);
      button.disabled=false;
      button.onclick=(ev)=>{ev.preventDefault();ev.stopPropagation();hatch(egg.id);};
    }else if(button){button.remove();}
  });
};

function mv123SyncEnergy(){
  const max=Math.max(5,Math.min(8,Number(state.battleEnergyMax)||5));
  state.battleEnergyMax=max;
  state.battleEnergy=Math.max(0,Math.min(max,Number(state.battleEnergy??max)));
  const now=Date.now();
  if(state.battleEnergy>=max){state.battleEnergyAt=now;return state.battleEnergy;}
  let stamp=Number(state.battleEnergyAt)||now;
  if(!Number(state.battleEnergyAt))state.battleEnergyAt=stamp;
  const gained=Math.floor(Math.max(0,now-stamp)/1200000);
  if(gained){state.battleEnergy=Math.min(max,state.battleEnergy+gained);stamp+=gained*1200000;state.battleEnergyAt=state.battleEnergy>=max?now:stamp;}
  return state.battleEnergy;
}
function mv123RenderEnergy(){
  mv123SyncEnergy();const host=$('mv5EnergyHost');if(!host)return;
  const max=state.battleEnergyMax,now=Date.now();
  const left=state.battleEnergy>=max?0:Math.max(0,1200000-(now-Number(state.battleEnergyAt||now)));
  const mm=Math.floor(left/60000),ss=Math.floor(left%60000/1000);
  host.innerHTML=`<div class="mv5-energy mv7-energy"><b>⚔ バトルエナジー</b><span>${state.battleEnergy}/${max}</span><div class="mv5-energy-pips">${Array.from({length:max},(_,i)=>`<i class="${i<state.battleEnergy?'filled':''}"></i>`).join('')}</div><small>${state.battleEnergy>=max?'満タン':`次の回復まで ${mm}分 ${String(ss).padStart(2,'0')}秒`} · 20分ごとに1回復</small></div>`;
}
mv7SyncEnergy=mv123SyncEnergy;mv5SyncEnergy=mv123SyncEnergy;mv11SyncEnergy=mv123SyncEnergy;
mv11RenderEnergy=mv123RenderEnergy;mv7RenderEnergy=mv123RenderEnergy;

startBattle=function(){
  const stage=mv12SelectedStage(),unlocked=Math.max(1,Number(state.maxStageUnlocked)||1);
  if(stage>unlocked){toast(`第${stage-1}戦をクリアすると解放されます`);return false;}
  const ids=['party1','party2','party3'].map(id=>Number($(id)?.value));
  if(ids.some(id=>!id||!dragon(id))||new Set(ids).size!==3){toast('出場ドラゴンを重複なしで3体選択してください');return false;}
  if(mv123SyncEnergy()<1){mv123RenderEnergy();toast('バトルエナジーがありません');return false;}
  const owners=ids.map(id=>dragon(id)),enemies=mvStageEnemies(stage);
  if(owners.length!==3||enemies.length!==3||enemies.some(e=>!e||!e.id||!Number(e.maxHp||e.hp))){toast('バトル編成を作成できませんでした。エナジーは消費していません');return false;}
  const triad=owners.some(d=>typeof mv9DragonElements==='function'&&mv9DragonElements(d).length>=3);
  const team=owners.map(d=>{const st=spec(d.species),rank=Math.max(0,Math.min(4,Number(d.trinketRank)||0)),bonus=[0,.05,.10,.14,.18][rank]||0;const hp=Math.max(1,Math.round(Number(st.hp||100)*(1+(Number(d.level||1)-1)*.15)*(1+bonus)*(triad?1.08:1)));return {uid:d.uid,max:hp,hp,acted:false,statuses:[]};});
  const previous=battle,energyBefore=state.battleEnergy;
  try{
    battle={team,enemies,turn:1,activeIndex:0,activeUid:team[0].uid,done:false,enemyTurn:0,round:1,stage,selectedTarget:0,triadResonance:triad};
    state.party=ids.slice();state.stage=stage;team.forEach(x=>{const owner=dragon(x.uid);if(owner)owner.hp=x.max;});
    state.battleEnergy=Math.max(0,energyBefore-1);
    if(state.battleEnergy<state.battleEnergyMax&&!Number(state.battleEnergyAt))state.battleEnergyAt=Date.now();
  }catch(err){battle=previous;state.battleEnergy=energyBefore;console.error('[Build 12.3] battle setup failed',err);toast('バトル準備に失敗しました。エナジーは消費していません');return false;}
  try{$('myName').textContent='味方ドラゴン 3体';$('enemyName').textContent=`STAGE ${stage} · 敵軍 3体`;$('battleLog').textContent=`STAGE ${stage}：${enemies.map(e=>e.name).join(' / ')} が出現。味方の行動後に敵が反撃します。`+(triad?'\n✦ 三属性共鳴：味方全員の最大HP +8%':'');$('attackBtn').disabled=true;mv3RenderBattleUnits();renderBattleSkills();updateBattle();}catch(err){console.error('[Build 12.3] battle display update failed',err);}
  mv123RenderEnergy();save(true);return true;
};

$('battleStart').onclick=()=>mv9Safe('バトル開始',()=>startBattle());
renderBreed();mv123RenderEnergy();
const mv123Brand=document.querySelector('.brand small');if(mv123Brand)mv123Brand.textContent='ドラゴンの島 · Build12';
const mv123Title=document.querySelector('title');if(mv123Title)mv123Title.textContent='Medievalville · Build12';
