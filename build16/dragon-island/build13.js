/* Medievalville Build 13 — visual, elemental combat and arena stability update.
 * Loaded after Build12 hotfix. Existing save fields and learned skill values are retained.
 */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const iconMap = {
  '業火':['✹','#f07843'], '清流':['❖','#55b8d8'], '植物':['❧','#75ad59'],
  '旋風':['➶','#8ac9c4'], '風':['➶','#8ac9c4'], '大地':['⬟','#b68a55'], '土':['⬟','#b68a55'],
  '雷電':['ϟ','#e8c54f'], '金剛':['⬡','#b9a5e8']
};
const icon = (el, extra='') => { const [glyph,color]=iconMap[el]||['◇','#aab4b0']; return `<span class="mv13-element-icon ${extra}" style="--element-color:${color}" title="${el}" aria-label="${el}">${glyph}</span>`; };
const css = document.createElement('style');
css.textContent = `
.mv13-element-icon{display:inline-grid;place-items:center;width:25px;height:25px;flex:0 0 25px;border-radius:9px;border:1px solid color-mix(in srgb,var(--element-color),white 35%);background:radial-gradient(circle at 35% 25%,#fff9,transparent 48%),linear-gradient(145deg,color-mix(in srgb,var(--element-color),white 20%),color-mix(in srgb,var(--element-color),#17231f 35%));color:#fff;text-shadow:0 1px 3px #18251e;font-size:17px;font-weight:900;box-shadow:0 2px 7px #1c30252b,inset 0 1px 2px #fff8}
.mv13-element-icon.large{width:36px;height:36px;flex-basis:36px;border-radius:12px;font-size:23px}
.mv13-battle-unit{position:relative;overflow:visible}.mv13-projectile{position:absolute;z-index:30;left:50%;top:48%;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#fff 0 12%,var(--fx-color) 35%,transparent 72%);box-shadow:0 0 18px 7px var(--fx-color);pointer-events:none;animation:mv13Shot .48s cubic-bezier(.2,.7,.25,1) forwards}
@keyframes mv13Shot{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}15%{opacity:1}100%{transform:translate(calc(var(--shot-x,180px) - 50%),calc(var(--shot-y,0px) - 50%)) scale(1.7);opacity:0}}
.mv13-impact{animation:mv13Impact .42s ease-out}@keyframes mv13Impact{0%{filter:brightness(1)}35%{filter:brightness(2.4) drop-shadow(0 0 13px var(--fx-color))}100%{filter:none}}
.mv13-status{display:inline-flex;align-items:center;gap:4px;margin:2px}.mv13-status .mv13-element-icon{width:21px;height:21px;flex-basis:21px;font-size:14px}
.mv13-skill-picker{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.mv13-dragon-choice{display:flex;align-items:center;gap:9px;padding:9px 12px;border:1px solid #cbbd9d;border-radius:13px;background:linear-gradient(145deg,#fffdf5,#e8efe5);color:#385044;font-weight:800;cursor:pointer}.mv13-dragon-choice.active{outline:2px solid #b68d4c;background:#f8edce}.mv13-dragon-choice small{display:block;font-weight:500}.mv13-skill-tree{padding:16px;border:1px solid #d4c69f;border-radius:18px;background:linear-gradient(145deg,#fffdf6,#e8f1e8);margin:12px 0}.mv13-skill-path{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.mv13-skill-node{padding:12px;border-radius:13px;background:#f7f2e4;border:1px solid #d9cfb8;display:flex;flex-direction:column;gap:7px}.mv13-skill-node.learned{background:#e4f1df;border-color:#9cbd8e}.mv13-book-elements{display:flex;gap:5px;justify-content:center;margin-top:7px}.mv13-battle-status{display:flex;gap:5px;flex-wrap:wrap;margin:4px 0}
.mv10-arena .mv10-card button:disabled{opacity:.45}.mv13-arena-error{padding:12px;border-radius:12px;background:#fff0e9;border:1px solid #e3b7a8;color:#813d2d}.mv13-arena-ok{color:#315d43}.mv13-muted{font-size:12px;color:#718077}
`; document.head.appendChild(css);

// Four new triple-element species. Existing species and save records are not replaced.
const newSpecies = [
 {id:'arcanis',name:'アークレイヴ',element:'業火',elements:['業火','旋風','雷電'],colors:['#493b62','#d5a7ed','#27283f','#f7d9ff'],hp:174,atk:29,rate:9,desc:'三つの元素を翼に宿す、星炎の古竜。',breed:420000,shape:4},
 {id:'thalassyr',name:'タラシリオン',element:'清流',elements:['清流','植物','大地'],colors:['#286b78','#8dd5bf','#244b4d','#e1f4c5'],hp:218,atk:24,rate:9,desc:'深海と古代樹と大地の力を併せ持つ守護竜。',breed:450000,shape:5},
 {id:'briarion',name:'ブライアグラ',element:'大地',elements:['大地','業火','植物'],colors:['#654b37','#c77b4d','#342f2a','#e7c17b'],hp:236,atk:26,rate:10,desc:'溶岩の核と茨の装甲を持つ巨躯の竜。',breed:480000,shape:3},
 {id:'tempestral',name:'テンペストラ',element:'雷電',elements:['雷電','清流','旋風'],colors:['#385b83','#a4d9e8','#26334f','#f4e8a0'],hp:188,atk:32,rate:10,desc:'嵐雲を切り裂く三属性の高速飛竜。',breed:500000,shape:1}
];
if (Array.isArray(species)) for (const s of newSpecies) { const old=species.find(x=>x.id===s.id); if(!old) species.push(s); else Object.assign(old,s); }

const elementBonus = {'業火':[-3,3],'火':[-3,3],'清流':[5,-2],'植物':[7,-3],'旋風':[2,2],'風':[2,2],'大地':[14,-3],'土':[14,-3],'雷電':[-4,6],'金剛':[2,4]};
function dragonElements(d){const s=spec(d.species);return [...new Set([...(s.elements||[]),...(d.elements||[]),s.element].filter(Boolean))].slice(0,3);}
function finalStats(d){const s=spec(d.species),els=dragonElements(d);let hp=Number(s.hp)||100,atk=Number(s.atk)||10;for(const el of els){const b=elementBonus[el];if(b){hp+=b[0];atk+=b[1];}}const level=Math.max(1,Number(d.level)||1);return {hp:Math.max(1,Math.round(hp*(1+(level-1)*.15))),atk:Math.max(1,Math.round(atk+(level-1)*3)),elements:els};}
window.MV13_ELEMENT_BONUS=elementBonus; window.MV13_FINAL_STATS=finalStats;

// Keep discovered, unlocked and per-dragon skill data untouched; only add species to catalogue.
const oldNormalize=mvNormalize;
mvNormalize=function(input){const z=oldNormalize(input);z.dragons=(z.dragons||[]).map(d=>({...d,elements:Array.isArray(d.elements)?d.elements:[]}));z.discovered=Array.isArray(z.discovered)?z.discovered:[];z.unlocked=Array.isArray(z.unlocked)?z.unlocked:[];z.skills=z.skills||{};z.skillNodes=z.skillNodes||{};return z;};

// Attribute glyphs in battle, bestiary and dragon cards.
const oldBook=renderBook;
renderBook=function(){oldBook();const host=$('bookGrid');if(!host)return;host.querySelectorAll('.book-item').forEach((card,i)=>{const s=species[i];if(!s)return;const found=state.discovered.includes(s.id);const els=dragonElements({species:s.id,elements:s.elements||[]});let area=card.querySelector('.mv13-book-elements');if(!area){area=document.createElement('div');area.className='mv13-book-elements';const name=card.querySelector('small');if(name)name.replaceWith(area);else card.appendChild(area);}area.innerHTML=found?els.map(e=>icon(e)).join(''):'<small>未発見</small>';});};

// Per-dragon skill selection first, then show only that dragon's preserved skill tree.
let selectedSkillDragon=null;
const skillNames=['属性制御','鱗の共鳴','属性ブレス','守護の紋章','俊敏な翼','古代の咆哮','元素連鎖','竜脈解放','神殿共鳴','究極属性'];
const oldSkills=renderSkills;
renderSkills=function(){const host=$('skillTrees');if(!host){oldSkills();return;}if(!state.dragons?.length){host.innerHTML='<p>ドラゴンを孵化させるとスキルツリーが表示されます。</p>';return;}if(!selectedSkillDragon||!dragon(selectedSkillDragon))selectedSkillDragon=state.dragons[0].uid;const d=dragon(selectedSkillDragon),s=spec(d.species),els=dragonElements(d);const key=els[0]||s.element;const nodes=d.skillNodes||{};const rank=Math.max(0,Number(nodes[key]||0));host.innerHTML=`<div class="mv13-skill-picker">${state.dragons.map(x=>{const q=spec(x.species);return `<button class="mv13-dragon-choice ${x.uid===selectedSkillDragon?'active':''}" data-mv13-dragon="${x.uid}">${dragonSVG(x,'skillpick'+x.uid)}<span>${q.name}<small>Lv.${x.level}</small></span></button>`}).join('')}</div><section class="mv13-skill-tree"><h3>${s.name} · 専用スキルツリー</h3><div class="mv13-battle-status">${els.map(e=>icon(e,'large')).join('')}</div><p class="mv13-muted">この個体の習得状況を保持しています。既存スキルレベルは変更しません。</p><div class="mv13-skill-path">${skillNames.map((n,i)=>{const learned=rank>i,cost=i+1,req=2+i*2,ok=!learned&&rank===i&&state.level>=req&&d.level>=i+1&&state.skillPoints>=cost;return `<article class="mv13-skill-node ${learned?'learned':''}"><b>${learned?'✓ ':''}${n}</b><small>必要プレイヤーLv.${req} · 個体Lv.${i+1} · ${cost}pt</small><button data-mv13-rank="${i+1}" ${ok?'':'disabled'}>${learned?'習得済み':'習得する'}</button></article>`}).join('')}</div></section>`;host.querySelectorAll('[data-mv13-dragon]').forEach(b=>b.onclick=()=>{selectedSkillDragon=Number(b.dataset.mv13Dragon);renderSkills();});host.querySelectorAll('[data-mv13-rank]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.mv13Rank)-1,cost=i+1,cur=dragon(selectedSkillDragon);if(!cur)return;cur.skillNodes=cur.skillNodes||{};if(Number(cur.skillNodes[key]||0)!==i||state.skillPoints<cost||state.level<2+i*2||cur.level<i+1)return;state.skillPoints-=cost;cur.skillNodes[key]=i+1;renderSkills();save(true);toast(`${s.name}が「${skillNames[i]}」を習得！`);});};

// Attribute-derived base stats are applied to battle values without rewriting saved species data.
const oldStartBattle13=startBattle;
startBattle=function(){const previous=battle;oldStartBattle13();if(battle&&battle!==previous&&Array.isArray(battle.team)){battle.team.forEach(slot=>{const d=dragon(slot.uid);if(!d)return;const s=spec(d.species),els=dragonElements(d);let hpBonus=0;for(const el of els)hpBonus+=(elementBonus[el]?.[0]||0);slot.max=Math.max(1,Math.round((Number(s.hp)+hpBonus)*(1+(Math.max(1,Number(d.level)||1)-1)*.15)));slot.hp=slot.max;});mv3RenderBattleUnits();updateBattle();save(true);}};

// Element-specific battle behaviors. Keep the existing turn engine and status ticking.
const oldBattleTurn=battleTurn;
battleTurn=function(useSkill=true,element=null,forcedUid=null,targetIndex=0,allyTargetIndex=0){
 if(!battle||battle.done)return;
 const caster=battle.team.find(x=>x.uid===Number(forcedUid));if(!caster||caster.uid!==battle.activeUid)return;
 const d=dragon(caster.uid);if(!d)return;
 const els=dragonElements(d);if(element&&!els.includes(element)&&element!==spec(d.species).element){toast('このドラゴンはその属性を使えません');return;}
 if(element==='清流'&&Number(targetIndex)===-1){const ally=battle.team[allyTargetIndex];if(!ally||ally.hp<=0){toast('回復する味方を選んでください');return;}const before=ally.hp;const result=oldBattleTurn(useSkill,element,forcedUid,0);if(!battle||battle.done)return;const heal=Math.max(1,Math.round(finalStats(d).hp*.22));ally.hp=Math.min(ally.max,ally.hp+heal);const gained=ally.hp-before;if(gained>0){mv3AddStatus(ally,'shield',2);const log=$('battleLog');if(log)log.textContent+=`\n💧 ${spec(dragon(ally.uid).species).name}を ${gained} 回復！`;mv3RenderBattleUnits();updateBattle();save(true);}return result;}
 const validTargets=battle.enemies.map((e,i)=>e.hp>0?i:-1).filter(i=>i>=0);const before=battle.enemies.map(e=>e.hp);
 const stat=spec(d.species);let atkBonus=0;for(const el of dragonElements(d))atkBonus+=(elementBonus[el]?.[1]||0);const savedAtk=stat.atk;stat.atk=Number(savedAtk)+atkBonus;
 if(element==='業火'||element==='雷電'){const factor=element==='雷電'?.42:.32;for(let i=0;i<battle.enemies.length;i++){const e=battle.enemies[i];if(i!==targetIndex&&e.hp>0){e.hp=Math.max(0,e.hp-Math.max(1,Math.round(finalStats(d).atk*factor)));if(element==='業火')mv3AddStatus(e,'burn',2,Math.max(2,finalStats(d).atk*.08));else mv3AddStatus(e,'stun',1);}}}
 let result;try{result=oldBattleTurn(useSkill,element,forcedUid,targetIndex);}finally{stat.atk=savedAtk;}
 if(!battle||!Array.isArray(battle.enemies))return result;
 if(element==='業火'||element==='雷電'){const log=$('battleLog');if(log)log.textContent+=`\n${element==='業火'?'🔥 火輪が周囲へ広がった！':'⚡ 雷撃が敵陣を貫いた！'}`;}
 const base=finalStats(d),alive=battle.enemies.map((e,i)=>e.hp>0?i:-1).filter(i=>i>=0);
 if(element==='旋風'){for(const e of battle.enemies)if(e.hp>0)mv3AddStatus(e,'weaken',2,base.atk*.16);}
 if(element==='大地'){for(const e of battle.enemies)if(e.hp>0)mv3AddStatus(e,'weaken',3,base.atk*.25);}
 if(element==='植物'){const e=battle.enemies[targetIndex];if(e&&e.hp>0)mv3AddStatus(e,'poison',4,Math.max(3,base.atk*.2));}
 if(element==='業火'||element==='雷電'||element==='旋風'||element==='大地'||element==='植物'){
   battle.enemies.forEach((e,i)=>{if(e.hp<=0&&before[i]>0)e.hp=0;});
   if(battle.enemies.every(e=>e.hp<=0)&&!battle.done){const log=[];mv3FinishVictory(log,'属性スキルで敵軍を撃破！');}
   else{mv3RenderBattleUnits();updateBattle();save(true);}
 }
 return result;
};

// Drag 清流 onto an ally to heal; enemy-targeted attributes remain enemy drag actions.
const oldRenderBattleSkills=renderBattleSkills;
renderBattleSkills=function(){oldRenderBattleSkills();if(!battle||battle.done)return;const host=$('myFighter');if(!host)return;host.querySelectorAll('.battle-ally').forEach((node,i)=>{node.ondragover=e=>{try{const data=JSON.parse(e.dataTransfer.getData('text/plain')||'{}');if(data.element==='清流'&&battle.team[i]?.hp>0)e.preventDefault();}catch(_){}};node.ondrop=e=>{e.preventDefault();try{const data=JSON.parse(e.dataTransfer.getData('text/plain'));if(data.element==='清流')battleTurn(true,'清流',data.uid,-1,i);}catch(_){toast('回復対象を選べませんでした');}};});};

// Launch a visible projectile toward the selected target after each player action.
const oldPlayFx=mv3PlayPendingBattleFx;
if(typeof oldPlayFx==='function')mv3PlayPendingBattleFx=function(){oldPlayFx();const pending=battle?.pendingPlayerFx;if(!pending)return;const source=$('myFighter')?.querySelector('.active-turn')||$('myFighter'),target=$('enemyFighter')?.querySelectorAll('.enemy-slot')[pending.targetIndex];if(!source||!target)return;const a=source.getBoundingClientRect(),b=target.getBoundingClientRect(),shot=document.createElement('i');shot.className='mv13-projectile';shot.style.setProperty('--fx-color',(iconMap[pending.element]||['','#fff'])[1]);shot.style.setProperty('--shot-x',`${b.left-a.left}px`);shot.style.setProperty('--shot-y',`${b.top-a.top}px`);source.appendChild(shot);target.classList.add('mv13-impact');setTimeout(()=>{shot.remove();target.classList.remove('mv13-impact');},550);};

// Arena: use the authoritative status RPC instead of a fragile .single() profile lookup.
// This handles profiles not yet visible to PostgREST and displays actionable errors.
async function safeArenaLoad(){
 if(typeof mv10ArenaBusy!=='undefined'&&mv10ArenaBusy)return;
 mv10ArenaBusy=true;
 try{
   await mv10Connect();
   const status=await mv10Supabase.rpc('arena_get_status');if(status.error)throw status.error;
   const p=status.data||{};if(!p.user_id)throw new Error('プレイヤープロフィールがありません。supabase/schema.sql を最新状態で適用してください。');
   mv10SetStatus(`<strong class="mv13-arena-ok">接続済み</strong><span>${esc(p.display_name||'旅人')}</span><span>サーバーエナジー ${Number(p.energy)||0}/5</span><span>ジェム ${Number(p.gems)||0}</span><span>勝利 ${Number(p.wins)||0}</span>`);
   const {data:events,error}=await mv10Supabase.from('events').select('*').order('starts_at');if(error)throw error;
   const event=(events||[]).find(x=>x.id===mv10ArenaEvent&&new Date(x.ends_at).getTime()>Date.now());
   const evHost=$('mv10Events'),shopHost=$('mv10EventShop');
   if(evHost)evHost.innerHTML=event?`<b>${esc(event.title)}</b><p>${new Date(event.starts_at).toLocaleDateString('ja-JP')} ～ ${new Date(event.ends_at).toLocaleDateString('ja-JP')}</p><span class="mv10-dragon-badge">限定ドラゴン：テン · 金剛 / 雷電 / 植物</span>`:'現在開催中のイベントはありません';
   const shop=event?.definition?.shop||[];if(shopHost){shopHost.innerHTML=shop.map(x=>`<div class="mv10-item-row"><div><b>${x.id==='ten_egg'?'限定ドラゴン「テン」の卵':'三晶の紋章'}</b><small>${Number(x.price_gems)||0}ジェム · 購入上限 ${Number(x.limit)||0}</small></div><button data-mv10-buy="${esc(x.id)}">購入</button></div>`).join('')||'販売商品はありません';shopHost.querySelectorAll('[data-mv10-buy]').forEach(b=>b.onclick=()=>mv10BuyEvent(b.dataset.mv10Buy));}
   await mv10LoadBoard();await mv10LoadInventory();
 }catch(e){console.error('[Build13] arena load failed',e);const msg=String(e?.message||e||'不明なエラー');mv10SetStatus(`<strong>アリーナ接続エラー</strong><span>${esc(msg)}</span>`);const board=$('mv10Board');if(board)board.innerHTML=`<div class="mv13-arena-error">アリーナを読み込めませんでした。Supabase URL・Anon Key・匿名ログイン・最新SQLを確認してください。<br><small>${esc(msg)}</small></div>`;}
 finally{mv10ArenaBusy=false;}
}
if(typeof mv10LoadArena==='function')mv10LoadArena=safeArenaLoad;
if($('mv10RefreshBoard'))$('mv10RefreshBoard').onclick=()=>safeArenaLoad();
if($('mv10RegisterTeam'))$('mv10RegisterTeam').onclick=()=>mv10RegisterTeam().catch(e=>{console.error('[Build13] team registration',e);toast(`チーム登録失敗：${e.message||e}`);});
if($('mv10Board'))$('mv10Board').addEventListener('click',e=>{const b=e.target.closest('[data-mv10-challenge]');if(b&&!b.disabled){b.disabled=true;mv10Challenge(b.dataset.mv10Challenge).finally(()=>{if(b.isConnected)b.disabled=false;});}});

// Give the four new species recognizable body ornaments and replace tiny legacy element labels.
const mv13DragonSvgCore=dragonSVG;
dragonSVG=function(d,uid='d'){
 let svg=mv13DragonSvgCore(d,uid);const sid=d?.species;
 const ornament={
  arcanis:'<g fill="#f4d7ff" stroke="#604b79" stroke-width="2"><path d="M91 89l12-20 7 18 8-18 12 22-19 12z"/><path d="M54 52l-15-20 22 10M166 53l15-21-22 11" fill="none" stroke-width="4"/></g>',
  thalassyr:'<g fill="#a5e4cb" stroke="#286b78" stroke-width="2"><path d="M92 102q-18-20-9-31 16 8 18 24 5-18 20-25 8 17-8 32z"/><path d="M78 111q-12-9-18-2 6 13 19 12m64-10q12-9 18-2-6 13-19 12"/></g>',
  briarion:'<g fill="#d58b57" stroke="#583d2d" stroke-width="2"><path d="M79 91l-14-18 18 5 5-17 10 22m27 8 14-18-18 5-5-17-10 22"/><path d="M84 117l-7 13 17-4 7-12m24 3 7 13-17-4-7-12"/></g>',
  tempestral:'<g fill="none" stroke="#f4e6a0" stroke-width="4" stroke-linecap="round"><path d="M92 88l-9-13 13 3-5-15 17 18m14 7 9-13-13 3 5-15-17 18"/><path d="M108 100l-8 13 13-3-5 15 15-19"/></g>'
 };
 if(ornament[sid])svg=svg.replace('</svg>',ornament[sid]+'</svg>');return svg;
};
const mv13RenderDragonsCore=renderDragons;
renderDragons=function(){mv13RenderDragonsCore();const host=$('dragonList');if(!host)return;host.querySelectorAll('.dragon-card').forEach(card=>{const uid=Number(card.dataset.uid),d=dragon(uid);if(!d)return;const small=card.querySelector('small');if(!small)return;let badges=card.querySelector('.mv13-card-elements');if(!badges){badges=document.createElement('div');badges.className='mv13-book-elements mv13-card-elements';small.insertAdjacentElement('afterend',badges);}badges.innerHTML=dragonElements(d).map(e=>icon(e)).join('');});};
// Unified buff/debuff badges with the same polished element palette.
const mv13StatusMarkupCore=mv3StatusMarkup;
mv3StatusMarkup=function(list=[]){return `<span class="mv13-battle-status">${(list||[]).filter(s=>Number(s.turns)>0).map(s=>{const el=({burn:'業火',poison:'植物',slow:'旋風',stun:'雷電',armor:'大地',shield:'清流',haste:'旋風',root:'植物',weaken:'大地'})[s.kind]||'金剛';return `<span class="mv13-status" title="${esc(s.name||s.kind)}：残り${Number(s.turns)}ターン">${icon(el)}<small>${Number(s.turns)}</small></span>`;}).join('')}</span>`;};
// Relation-safe arena listing renderer (PostgREST may return a row, array, or null).
if(typeof mv10LoadBoard==='function')mv10LoadBoard=async function(){
 const {data,error}=await mv10Supabase.from('arena_listings').select('id,item_key,created_at,owner_id,arena_profiles(display_name,power)').eq('status','open').neq('owner_id',mv10User.id).order('created_at',{ascending:false}).limit(30);
 if(error)throw error;const host=$('mv10Board');if(!host)return;
 host.innerHTML=(data||[]).map(x=>{const profile=Array.isArray(x.arena_profiles)?x.arena_profiles[0]:x.arena_profiles;return `<article class="mv10-card"><span class="mv10-dragon-badge">PLAYER LISTING</span><h3>${x.item_key==='ten_egg'?'限定ドラゴンの卵':x.item_key==='triad_crest'?'三晶の紋章':esc(x.item_key)}</h3><p>出品者：${esc(profile?.display_name||'旅人')} · 戦力 ${Number(profile?.power)||0}</p><small>${new Date(x.created_at).toLocaleString('ja-JP')}</small><button data-mv10-challenge="${esc(x.id)}">⚔️ 挑戦する（2エナジー）</button></article>`;}).join('')||'<p>現在、他プレイヤーの出品はありません。</p>';
 host.querySelectorAll('[data-mv10-challenge]').forEach(b=>b.onclick=()=>{b.disabled=true;mv10Challenge(b.dataset.mv10Challenge).finally(()=>{if(b.isConnected)b.disabled=false;});});
};
// Replace legacy PNG placeholders in skill buttons with the new attribute glyphs.
const mv13RenderSkillsCore=renderBattleSkills;
renderBattleSkills=function(){mv13RenderSkillsCore();const dock=$('battleSkillDock');if(!dock)return;dock.querySelectorAll('.element-drag').forEach(btn=>{const el=btn.dataset.element;const img=btn.querySelector('img');if(img){const holder=document.createElement('span');holder.className='mv13-icon-slot';holder.innerHTML=icon(el);img.replaceWith(holder);}});};
// Refresh catalog and UI with all additions while preserving save data.
try{renderAll();renderBook();renderSkills();}catch(e){console.error('[Build13] UI refresh',e);}
const brand=document.querySelector('.brand small');if(brand)brand.textContent='ドラゴンの島 · Build 13';const title=document.querySelector('title');if(title)title.textContent='Medievalville · Build 13';
window.MEDIEVALVILLE_BUILD='Build13';window.MEDIEVALVILLE_BUILD_FIX='arena-profile-query-and-element-combat-overhaul';
try{save(true);}catch(e){console.warn('[Build13] save skipped',e);}
})();
