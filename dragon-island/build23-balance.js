/* BUILD 23: fair base stats, stronger skill-less combat, gem economy */
(function mv11BalanceEconomy(){
  // Compress extreme species stat gaps while retaining each dragon's relative role.
  species.forEach(s=>{
    const hp=Number(s.hp)||135, atk=Number(s.atk)||22;
    s.hp=Math.max(115,Math.min(165,Math.round(135+(hp-150)*0.35)));
    s.atk=Math.max(18,Math.min(26,Math.round(22+(atk-23)*0.35)));
  });

  // Enemy scaling now grows steadily across 35 stages instead of multiplying too sharply.
  mvStageEnemies=function(stage){
    const n=Math.max(1,Math.min(35,Number(stage)||1));
    const roster=MV3_STAGES[n]||MV3_STAGES[Math.min(20,Object.keys(MV3_STAGES).length)]||MV3_STAGES[20]||['ember','tide','thorn'];
    return roster.map((id,i)=>{
      const s=spec(id),hpScale=0.78+n*0.055+i*0.07,atkScale=0.52+n*0.032;
      const hp=Math.max(70,Math.round(s.hp*hpScale));
      return {...s,id,name:s.name+'・野生種',hp,maxHp:hp,atk:Math.max(8,Math.round(s.atk*atkScale)),level:n+i,bodyType:MV3_BODY[id],statuses:[]};
    });
  };

  // Normalize legacy save counters without deleting unlocked skills or earned points.
  const mv11NormalizeCore=mvNormalize;
  mvNormalize=function(input){
    const z=mv11NormalizeCore(input||{});
    z.skillPoints=Math.max(0,Math.floor(Number(z.skillPoints)||0));
    z.skillNodes=z.skillNodes&&typeof z.skillNodes==='object'?z.skillNodes:{};
    z.gems=Math.max(0,Math.floor(Number(z.gems)||0));
    z.battleEnergyMax=Math.max(5,Math.min(8,Math.floor(Number(z.battleEnergyMax)||5)));
    z.battleEnergy=Math.max(0,Math.min(z.battleEnergyMax,Math.floor(Number(z.battleEnergy??z.battleEnergyMax))));
    return z;
  };
  state.skillPoints=Math.max(0,Math.floor(Number(state.skillPoints)||0));
  state.gems=Math.max(0,Math.floor(Number(state.gems)||0));

  // Energy regenerates automatically every 20 minutes; the shop also sells +1 for gems.
  function mv11SyncEnergy(){
    const now=Date.now();
    state.battleEnergyMax=Math.max(5,Math.min(8,Math.floor(Number(state.battleEnergyMax)||5)));
    state.battleEnergy=Math.max(0,Math.min(state.battleEnergyMax,Math.floor(Number(state.battleEnergy??state.battleEnergyMax))));
    let stamp=Number(state.battleEnergyAt)||now;
    if(state.battleEnergy>=state.battleEnergyMax){state.battleEnergyAt=now;return state.battleEnergy;}
    const gained=Math.floor(Math.max(0,now-stamp)/1200000);
    if(gained){state.battleEnergy=Math.min(state.battleEnergyMax,state.battleEnergy+gained);stamp+=gained*1200000;}
    state.battleEnergyAt=state.battleEnergy>=state.battleEnergyMax?now:stamp;
    return state.battleEnergy;
  }
  mv7SyncEnergy=mv11SyncEnergy;mv5SyncEnergy=mv11SyncEnergy;
  function mv11EnergyMarkup(){
    mv11SyncEnergy();const max=state.battleEnergyMax,cur=state.battleEnergy,cost=5;
    const left=cur>=max?0:Math.max(0,1200000-(Date.now()-Number(state.battleEnergyAt||Date.now())));
    const mm=Math.floor(left/60000),ss=Math.floor(left%60000/1000);
    return `<div class="mv5-energy mv7-energy mv11-energy"><b>⚔ バトルエナジー</b><span>${cur}/${max}</span><div class="mv5-energy-pips">${Array.from({length:max},(_,i)=>`<i class="${i<cur?'filled':''}"></i>`).join('')}</div><small>${cur>=max?'満タン':`次の自動回復まで ${mm}分 ${String(ss).padStart(2,'0')}秒`} · 20分ごとに1回復</small><button type="button" id="mv11EnergyBuy" ${cur>=max||state.gems<cost?'disabled':''}>💎 ${cost}個でエナジー +1（ショップ）</button></div>`;
  }
  function mv11RenderEnergy(){
    const host=$('mv5EnergyHost');if(!host)return;
    host.innerHTML=mv11EnergyMarkup();
    const b=$('mv11EnergyBuy');if(b)b.onclick=()=>{
      const price=5;mv11SyncEnergy();
      if(state.battleEnergy>=state.battleEnergyMax){toast('エナジーは満タンです');return;}
      if(state.gems<price){toast(`ジェムが足りません。必要：${price}個`);return;}
      state.gems-=price;state.battleEnergy=Math.min(state.battleEnergyMax,state.battleEnergy+1);
      if(state.battleEnergy>=state.battleEnergyMax)state.battleEnergyAt=Date.now();
      renderWallet();mv11RenderEnergy();if(typeof mv11RenderShop==='function')mv11RenderShop();save(true);toast('ジェム5個を使ってエナジーを1回復しました');
    };
    const up=$('mv7EnergyUpgrade');if(up)up.onclick=()=>{
      const max=state.battleEnergyMax,cost=Math.round(6500*Math.pow(2.7,max-5)),need=7+(max-5)*4;
      if(max>=8){toast('エナジー上限は最大です');return;}
      if(state.level<need){toast(`プレイヤーLv.${need}が必要です`);return;}
      if(state.gold<cost){toast(`${cost.toLocaleString()}ゴールド必要です`);return;}
      state.gold-=cost;state.battleEnergyMax=max+1;renderWallet();mv11RenderEnergy();save(true);toast(`エナジー上限を${max+1}に拡張しました`);
    };
  }
  mv5EnergyMarkup=mv11EnergyMarkup;mv5RenderEnergy=mv11RenderEnergy;mv7RenderEnergy=mv11RenderEnergy;

  // Egg costs scale with the original incubation duration; instant hatch scales with remaining time.
  function mv11InstantHatchCost(egg){const left=Math.max(0,Number(egg.readyAt||0)-Date.now());return Math.max(3,3+Math.ceil(left/3600000*3));}
  const mv11HatchCore=hatch;
  hatch=function(id,instant=false){
    const egg=state.eggs.find(e=>String(e.id)===String(id));if(!egg){toast('卵が見つかりません');return;}
    const price=instant?mv11InstantHatchCost(egg):0;
    if(!instant&&Number(egg.readyAt)>Date.now()){toast(`孵化まで ${formatTime(egg.readyAt-Date.now())} · 即孵化には💎${mv11InstantHatchCost(egg)}個`);return;}
    if(instant&&state.gems<price){toast(`ジェムが足りません。即孵化には💎${price}個必要です（所持 ${state.gems}個）`);return;}
    if(instant){state.gems-=price;egg.readyAt=Date.now();}
    const before=state.dragons.length;mv11HatchCore(id);
    if(state.dragons.length>before){renderWallet();save(true);toast(instant?`即孵化完了！ ジェム${price}個を使用しました`:'孵化完了！ ジェムは消費していません');}
    else {if(instant)state.gems+=price;renderWallet();save(true);}
  };
  const mv11RenderBreedCore=renderBreed;
  renderBreed=function(){
    mv11RenderBreedCore();
    const host=$('eggArea');if(!host)return;
    if(!state.eggs.length)return;
    host.innerHTML=state.eggs.map(e=>{
      const left=Math.max(0,Number(e.readyAt||0)-Date.now()),s=spec(e.species),instant=mv11InstantHatchCost(e);
      const attrs=(e.elements||[s.element]).join('・');
      return `<div class="egg-card mv11-egg-card"><div class="egg">🥚</div><b>${s.name}の卵</b><small>${attrs}属性 · 孵化時間 ${formatTime(e.duration)}</small><div class="egg-timer">${left?formatTime(left):'孵化可能！'}</div><div class="mv11-egg-cost">通常孵化：無料（タイマー終了後）</div><button type="button" data-mv11-hatch="${e.id}" ${left?'disabled':''}>🐣 無料で孵化する</button><button type="button" class="secondary" data-mv11-instant="${e.id}">⚡ 即孵化（💎 ${instant}）</button></div>`;
    }).join('');
    host.querySelectorAll('[data-mv11-hatch]').forEach(b=>b.onclick=()=>hatch(b.dataset.mv11Hatch,false));
    host.querySelectorAll('[data-mv11-instant]').forEach(b=>b.onclick=()=>hatch(b.dataset.mv11Instant,true));
  };

  // Make the point balance and exact costs visible on the skill screen.
  const mv11RenderSkillsCore=renderSkills;
  renderSkills=function(){
    mv11RenderSkillsCore();const host=$('skillTrees');if(!host)return;
    const summary=document.createElement('div');summary.className='mv11-skill-summary';
    summary.innerHTML=`<b>スキルポイント：${state.skillPoints} pt</b><small>習得ボタンを押すと、表示された必要ポイントが即時消費されます。主属性・複合属性の両方で残高を確認します。</small>`;
    host.prepend(summary);
  };

  // Existing skill purchase handlers already subtract their listed costs.
  // Harden primary skill purchases against stale buttons and negative balances.
  const mv11SkillTreeCore=renderSkills;
  renderSkills=function(){
    mv11SkillTreeCore();
    $('skillTrees')?.querySelectorAll('[data-dragon-skill]').forEach(btn=>{
      btn.onclick=()=>{
        const d=dragon(btn.dataset.dragonSkill),rank=Number(btn.dataset.rank),el=d?spec(d.species).element:null,cost=rank;
        if(!d||!el||!Number.isInteger(rank)||rank<1||rank>10||state.level<2+(rank-1)*2||d.level<rank||Number(d.skillNodes?.[el]||0)!==rank-1||state.skillPoints<cost){toast('条件またはスキルポイントが不足しています');return;}
        d.skillNodes=d.skillNodes||{};d.skillNodes[el]=rank;state.skillPoints-=cost;mvXP(15,'スキル研究');renderAll();save(true);toast(`${spec(d.species).name}のスキルを習得。${cost}pt消費しました`);
      };
    });
  };

  // Basic attacks are useful without mastery; learned ranks add a modest, capped bonus.
  const mv11BattleTurnCore=battleTurn;
  battleTurn=function(useSkill=true,element=null,forcedUid=null,targetIndex=0,...rest){
    const d=dragon(forcedUid),s=d?spec(d.species):null;
    if(!s||element==='金剛')return mv11BattleTurnCore(useSkill,element,forcedUid,targetIndex,...rest);
    const original=s.atk,rank=Math.max(0,Math.min(6,Number(d.skillNodes?.[element||s.element]||0)));
    s.atk=original*(1.30+rank*0.04);
    try{return mv11BattleTurnCore(useSkill,element,forcedUid,targetIndex,...rest);}
    finally{s.atk=original;}
  };

  // Update the final battle and island panels once the new systems are installed.
  renderAll();mv11RenderEnergy();
  setInterval(()=>{const before=state.battleEnergy;mv11SyncEnergy();if(state.battleEnergy!==before){mv11RenderEnergy();save(true);}else if($('mv5EnergyHost'))mv11RenderEnergy();},1000);
  // Utility shop energy recovery is a gem purchase, independent of timed regeneration.
  const oldShopBuy=mv11BuyUtility;
  mv11BuyUtility=function(kind){
    if(kind!=='energy')return oldShopBuy(kind);
    const price=5;mv11SyncEnergy();
    if(state.battleEnergy>=state.battleEnergyMax){toast('バトルエナジーは満タンです');return;}
    if(state.gems<price){toast(`ジェムが足りません。必要：${price}個`);return;}
    state.gems-=price;state.battleEnergy=Math.min(state.battleEnergyMax,state.battleEnergy+1);
    if(state.battleEnergy>=state.battleEnergyMax)state.battleEnergyAt=Date.now();
    renderWallet();mv11RenderEnergy();mv11RenderShop();save(true);toast('ジェム5個でエナジーを1回復しました');
  };
  const shopEnergy=document.querySelector('[data-mv11-buy="energy"]');if(shopEnergy)shopEnergy.textContent='💎 5';
  console.info('Build 23 balance and gem economy loaded');
})();
