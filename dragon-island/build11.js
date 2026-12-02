/* Medievalville Build 11: stability, persistence, spaces, utility shop, real-time breeding. */
'use strict';
const MV11_VERSION='11.0.0';
const mv11Copy=v=>JSON.parse(JSON.stringify(v));
let mv11WriteQueue=Promise.resolve();
let mv11LastCloudWrite=0;
async function mv11ReadIDB(){
  const db=await mvOpenDB();
  return new Promise((resolve,reject)=>{
    let req;try{req=db.transaction(MV_STORE,'readonly').objectStore(MV_STORE).get(MV_KEY);}catch(e){db.close();reject(e);return;}
    req.onsuccess=()=>resolve(req.result||null);
    req.onerror=()=>reject(req.error||new Error('IndexedDB read failed'));
    req.transaction.oncomplete=()=>db.close();
    req.transaction.onerror=()=>{db.close();reject(req.transaction.error||new Error('IndexedDB transaction failed'));};
    req.transaction.onabort=()=>{db.close();reject(req.transaction.error||new Error('IndexedDB transaction aborted'));};
  });
}
async function mv11WriteIDB(data){
  const db=await mvOpenDB();
  return new Promise((resolve,reject)=>{
    let tx;try{tx=db.transaction(MV_STORE,'readwrite');tx.objectStore(MV_STORE).put(data,MV_KEY);}catch(e){db.close();reject(e);return;}
    tx.oncomplete=()=>{db.close();resolve(true);};
    tx.onerror=()=>{db.close();reject(tx.error||new Error('IndexedDB write failed'));};
    tx.onabort=()=>{db.close();reject(tx.error||new Error('IndexedDB write aborted'));};
  });
}
function mv11SyncEnergy(){
  state.battleEnergyMax=Math.max(5,Math.min(8,Number(state.battleEnergyMax)||5));
  state.battleEnergy=Math.max(0,Math.min(state.battleEnergyMax,Number(state.battleEnergy??state.battleEnergyMax)));
  const now=Date.now(),stamp=Number(state.battleEnergyAt)||now;
  const gained=Math.floor(Math.max(0,now-stamp)/1200000);
  if(gained){state.battleEnergy=Math.min(state.battleEnergyMax,state.battleEnergy+gained);state.battleEnergyAt=stamp+gained*1200000;}
  if(state.battleEnergy>=state.battleEnergyMax)state.battleEnergyAt=now;
  return state.battleEnergy;
}
function mv11Persist(silent=false){
  if(typeof mv11StoreSpace==='function'&&state?.currentSpace)mv11StoreSpace();
  state.lastTick=Date.now();
  let snapshot;
  try{snapshot=mv11Copy(state);}catch(e){console.error('Build11 snapshot failed',e);if(!silent)toast('保存データを作成できませんでした');return Promise.resolve(false);}
  const raw=JSON.stringify(snapshot);
  mv11WriteQueue=mv11WriteQueue.then(async()=>{
    let localOK=false,idbOK=false;
    try{localStorage.setItem('dragonIslandSave',raw);localOK=true;}catch(e){console.warn('Build11 local backup unavailable',e);}
    try{await mv11WriteIDB(snapshot);idbOK=true;}catch(e){console.warn('Build11 IndexedDB write unavailable',e);}
    if(!localOK&&!idbOK)throw new Error('ブラウザの保存領域が利用できません');
    if(mv10CloudReady&&mv10Supabase&&mv10User&&Date.now()-mv11LastCloudWrite>2500){
      mv11LastCloudWrite=Date.now();
      const {error}=await mv10Supabase.rpc('arena_save_game',{p_save:snapshot});
      if(error)console.warn('Build11 cloud save failed; local backup retained',error);
    }
    return true;
  }).then(ok=>{if(!silent)toast('保存しました');return ok;}).catch(e=>{console.error('Build11 save failed',e);if(!silent)toast('保存に失敗しました。ブラウザの保存領域を確認してください');return false;});
  return mv11WriteQueue;
}
async function mv11LoadSave(){
  let local=null,db=null;
  try{const raw=localStorage.getItem('dragonIslandSave');if(raw)local=JSON.parse(raw);}catch(e){console.warn('Build11 local save read failed',e);}
  try{db=await mv11ReadIDB();}catch(e){console.warn('Build11 IndexedDB read failed',e);}
  const chosen=(local&&Number(local.lastTick||0)>=Number(db?.lastTick||0))?local:(db||local);
  if(chosen)state=mvNormalize(chosen);
  window.mv9StorageReady=true;
  renderAll();
  mv11SyncEnergy();
  await mv11Persist(true);
  return !!chosen;
}
// One final save path replaces the historical fire-and-forget IndexedDB wrappers.
save=function(silent=false){return mv11Persist(silent);};
mvLoad=mv11LoadSave;
// Existing save buttons now wait for actual persistence and show truthful feedback.
$('saveBtn').onclick=()=>mv9Safe('保存',()=>save(false));
$('loadBtn').onclick=()=>mv9Safe('ロード',()=>mvLoad().then(()=>toast('保存データを読み込みました')));
$('deleteSaveBtn').onclick=()=>mv9Safe('セーブ削除',()=>mvDeleteSave());

// Space system: two independent build layouts; dragons are shared, their positions are per-space.
function mv11InitSpaces(){
  state.spaces=state.spaces&&typeof state.spaces==='object'?state.spaces:{};
  state.currentSpace=state.currentSpace==='sky'?'sky':'home';
  if(!state.spaces.home)state.spaces.home={objects:mv11Copy(state.objects||[]),positions:mv11Copy(state.positions||{})};
  if(!state.spaces.sky)state.spaces.sky={objects:[{id:'mv11-sky-nest',type:'house',kind:'空中の巣',houseElement:'業火',icon:'🏡',x:50,y:43,level:1,readyAt:Date.now()}],positions:{}};
  const active=state.spaces[state.currentSpace];
  state.objects=mv11Copy(active.objects||[]);state.positions=mv11Copy(active.positions||{});
}
function mv11StoreSpace(){state.spaces=state.spaces||{};state.spaces[state.currentSpace]={objects:mv11Copy(state.objects||[]),positions:mv11Copy(state.positions||{})};}
function mv11SwitchSpace(dir){
  const next=dir<0?'home':'sky';if(next===state.currentSpace)return;
  const cost=next==='sky'?1800:0;
  if(cost&&Number(state.gold)<cost){toast(`天空の島への移動には ${cost.toLocaleString()} コイン必要です`);return;}
  if(cost)state.gold-=cost;
  mv11StoreSpace();state.currentSpace=next;
  const target=state.spaces[next]||{objects:[],positions:{}};
  state.objects=mv11Copy(target.objects||[]);state.positions=mv11Copy(target.positions||{});
  renderAll();mv11RenderSpaceControls();save(true);
  toast(next==='sky'?'天空の島へ移動しました':'本島へ戻りました');
}
function mv11RenderSpaceControls(){
  const host=$('mv11SpaceControls');if(!host)return;
  host.innerHTML=`<div class="mv11-space-switch"><button type="button" data-space="left" ${state.currentSpace==='home'?'disabled':''}>◀ 本島</button><strong>${state.currentSpace==='home'?'🌿 本島':'☁️ 天空の島'}</strong><button type="button" data-space="right" ${state.currentSpace==='sky'?'disabled':''}>天空の島 ▶ · 🪙1,800</button></div>`;
  host.querySelectorAll('[data-space]').forEach(b=>b.onclick=()=>mv11SwitchSpace(b.dataset.space==='left'?-1:1));
  const title=$('islandCanvas')?.querySelector('.island-title');if(title)title.innerHTML=`<span>${state.currentSpace==='home'?'MY ISLAND':'SKY SANCTUARY'}</span><small>レベル <b id="playerLevel">${state.level}</b> · ドラッグで自由配置</small>`;
}
function mv11InstallSpace(){
  const island=$('panel-island');if(!island||$('mv11SpaceControls'))return;
  const h=document.createElement('div');h.id='mv11SpaceControls';island.insertBefore(h,island.querySelector('.section-head'));
  mv11RenderSpaceControls();
}

// Real-time breeding table. Adamant/金剛 and triad eggs take 6–8 hours.
const mv11ElementHours={'業火':2,'清流':2.5,'植物':3,'旋風':3.5,'雷電':4,'大地':5,'金剛':6.5};
breed=function(){
  const a=dragon($('parentA')?.value),b=dragon($('parentB')?.value);
  if(!a||!b||a.uid===b.uid){toast('異なる親ドラゴンを2体選んでください');return;}
  const ae=mv9DragonElements(a),be=mv9DragonElements(b),parents=[...new Set([...ae,...be])];
  const house=parents.map(el=>mvHouseFor(el)).find(Boolean);
  if(!house){toast(`親の属性（${parents.join('・')}）に対応する完成済みハウスが必要です`);return;}
  const cost=250+state.eggs.length*180;if(Number(state.gold)<cost){toast(`${cost.toLocaleString()}コイン必要です`);return;}
  const pool=species.filter(s=>[...new Set([...(s.elements||[]),s.element])].some(el=>parents.includes(el)));
  const child=pool[Math.floor(Math.random()*pool.length)]||spec(a.species);
  const elements=[...new Set([...(child.elements||[]),child.element,...ae,...be])].filter(el=>el==='金剛'||mvElements[el]).slice(0,3);
  const triad=elements.length===3,adamant=elements.includes('金剛')||['adamant','onyx','prism','bastion','luster','geode','crown'].includes(child.id);
  const base=Math.max(...elements.map(el=>mv11ElementHours[el]||1));
  const hours=(adamant||triad)?6+Math.random()*2:Math.min(6,base+(Math.random()*.45));
  const duration=Math.round(hours*3600000),id=Date.now()+Math.floor(Math.random()*100000);
  state.gold-=cost;state.eggs.push({id,species:child.id,elements,duration,readyAt:Date.now()+duration});
  mvXP(25,'繁殖研究');renderAll();save(true);
  toast(`${child.name}の卵が生まれました。孵化まで約${hours.toFixed(1)}時間`);
};

// Utility shop: purchases shorten actual readyAt timestamps; no fake visual-only reductions.
function mv11InstallShop(){
  const nav=document.querySelector('.tabs'),main=document.querySelector('main');
  if(nav&&!document.querySelector('[data-tab="shop"]'))nav.insertAdjacentHTML('beforeend','<button class="tab" data-tab="shop">🧰 便利ショップ</button>');
  let panel=$('panel-shop');
  if(main&&!panel){main.insertAdjacentHTML('beforeend','<section id="panel-shop" class="panel mv11-shop"></section>');panel=$('panel-shop');}
  if(panel&&!$('mv11ShopContent'))panel.insertAdjacentHTML('beforeend',`<section id="mv11ShopContent" class="mv11-shop-content"><div class="section-head"><div><h2>🧰 Build 11 便利ショップ</h2><p>コインで孵化・遠征・育成をサポートします。</p></div></div><div class="mv11-shop-grid"><article><b>⚔️ バトルエナジー回復</b><p>エナジーを1回復（上限まで）</p><button data-mv11-buy="energy">💎 5</button></article><article><b>🍬 成長おやつ</b><p>選択中のドラゴンに経験値50</p><button data-mv11-buy="xp">🪙 180</button></article></div><p class="mv11-shop-note">孵化時間の短縮商品はありません。卵はタイマー終了後に無料で孵化できます。</p></section>`);
  document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{if(t.dataset.tab==='shop')mv11RenderShop();}));
  $('panel-shop')?.addEventListener('click',e=>{const b=e.target.closest('[data-mv11-buy]');if(b)mv11BuyUtility(b.dataset.mv11Buy);});
}
function mv11BuyUtility(kind){
  const prices={energy:500,xp:180},price=prices[kind];if(!price)return;
  if(Number(state.gold)<price){toast('コインが足りません');return;}
  if(kind==='energy'){
    mv11SyncEnergy();if(state.battleEnergy>=state.battleEnergyMax){toast('バトルエナジーは満タンです');return;}
    state.gold-=price;state.battleEnergy++;if(state.battleEnergy>=state.battleEnergyMax)state.battleEnergyAt=Date.now();
    mv11RenderEnergy();renderWallet();save(true);toast('バトルエナジーを1回復しました');return;
  }
  if(kind==='xp'){
    if(!selectedUid||!dragon(selectedUid)){toast('先にドラゴン一覧から対象を選択してください');return;}
    state.gold-=price;const d=dragon(selectedUid);d.xp=Number(d.xp||0)+50;const need=d.level*55;if(d.xp>=need&&d.level<35){d.xp-=need;d.level++;}renderAll();save(true);toast(`${spec(d.species).name}に成長おやつを与えました`);
  }
}
function mv11RenderShop(){ /* 孵化時間短縮商品・卵選択UIは廃止 */ }

const mv11RenderBreedCore=renderBreed;
renderBreed=function(){mv11RenderBreedCore();};

// Final energy wrapper: a valid 3-dragon battle consumes exactly one point at start.
const mv11BattleStartCore=startBattle;
startBattle=function(){
  mv11SyncEnergy();if(state.battleEnergy<1){mv11RenderEnergy();toast('バトルエナジー不足。回復を待ってください');return;}
  const beforeBattle=battle,beforeEnergy=state.battleEnergy;
  try{mv11BattleStartCore();}catch(e){console.error('Build11 battle start failed',e);toast('バトル準備に失敗しました。エナジーは消費していません');return;}
  if(battle&&battle!==beforeBattle&&!battle.done&&Array.isArray(battle.team)&&battle.team.length===3&&Array.isArray(battle.enemies)&&battle.enemies.length===3){
    state.battleEnergy=Math.max(0,beforeEnergy-1);if(state.battleEnergy<state.battleEnergyMax&&!state.battleEnergyAt)state.battleEnergyAt=Date.now();
    mv11RenderEnergy();save(true);
  }else if(battle===beforeBattle){state.battleEnergy=beforeEnergy;mv11RenderEnergy();}
};
// Use the same 20-minute regeneration rule in every historical wrapper.
if(typeof mv7SyncEnergy==='function')mv7SyncEnergy=mv11SyncEnergy;
function mv11RenderEnergy(){mv11SyncEnergy();const host=$('mv5EnergyHost');if(host){const max=state.battleEnergyMax,left=state.battleEnergy>=max?0:Math.max(0,1200000-(Date.now()-Number(state.battleEnergyAt||Date.now()))),mm=Math.floor(left/60000),ss=Math.floor(left%60000/1000);host.innerHTML=`<div class="mv5-energy mv7-energy"><b>⚔ バトルエナジー</b><span>${state.battleEnergy}/${max}</span><div class="mv5-energy-pips">${Array.from({length:max},(_,i)=>`<i class="${i<state.battleEnergy?'filled':''}"></i>`).join('')}</div><small>${state.battleEnergy>=max?'満タン':`次の回復まで ${mm}分 ${String(ss).padStart(2,'0')}秒`} · 20分ごとに1回復</small></div>`;}}

// Repair the arena entry point and keep the tab/panel present even if a legacy render failed.
function mv11InstallArena(){
  if(typeof mv10ArenaPanel==='function')mv10ArenaPanel();
  const nav=document.querySelector('.tabs');
  if(nav&&!nav.querySelector('[data-tab="arena"]'))nav.insertAdjacentHTML('beforeend','<button class="tab" data-tab="arena">🏟️ オンラインアリーナ</button>');
  document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{if(t.dataset.tab==='arena'&&typeof mv10LoadArena==='function')mv10LoadArena();}));
  if($('mv10RegisterTeam'))$('mv10RegisterTeam').onclick=()=>mv10RegisterTeam().catch(e=>toast(e.message||'チーム登録に失敗しました'));
  if($('mv10RefreshBoard'))$('mv10RefreshBoard').onclick=()=>mv10LoadArena();
}

// Preserve all existing assets and append a clear Build 11 header.
function mv11Install(){
  mv11InitSpaces();mv11InstallSpace();mv11InstallShop();mv11InstallArena();
  const title=document.querySelector('.brand small');if(title)title.textContent='ドラゴンの島 · Build 11';
  const doc=document.querySelector('title');if(doc)doc.textContent='Medievalville · Build 11';
  renderAll();mv11RenderSpaceControls();mv11RenderShop();mv11RenderEnergy();
  document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{if(t.dataset.tab==='arena')mv10LoadArena?.();if(t.dataset.tab==='shop')mv11RenderShop();}));
  setInterval(()=>{mv11SyncEnergy();mv11RenderEnergy();},1000);
  setInterval(()=>{if(window.mv9StorageReady)save(true);},20000);
}
try{mv11Install();}catch(e){console.error('Build11 installation error',e);toast('Build 11初期化でエラーが発生しました');}
// Re-read the final reconciled save after the older startup migration has been superseded.
// This second pass is deliberate: it prevents an earlier async Build 9 loader from winning a race.
mv11LoadSave().then(()=>{
  mv11InitSpaces();
  renderAll();
  mv11RenderSpaceControls();
  mv11RenderShop();
  mv11RenderEnergy();
  save(true);
}).catch(e=>{console.error('Build11 final save reconciliation failed',e);window.mv9StorageReady=true;mv11InitSpaces();renderAll();});
const mv11DeleteSaveCore=mvDeleteSave;
mvDeleteSave=async function(){await mv11DeleteSaveCore();mv11InitSpaces();renderAll();mv11RenderSpaceControls();await save(true);};
