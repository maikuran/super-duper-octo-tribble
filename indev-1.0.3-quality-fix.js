/* Indev1.0.3 quality fix: dragon-shaped Star King, Void expedition, trinkets,
   academy touch targets, stable combat layout and safe stage 36-60 labels.
   No generated images; all new artwork is hand-authored SVG. */
(()=>{'use strict';
 const VERSION='Indev1.0.3';
 const $=id=>document.getElementById(id);
 const ELEMENTS=['業火','清流','植物','旋風','雷電','大地','ボイド','金剛','Prism'];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 document.title=`Medievalville · ${VERSION}`;
 document.documentElement.dataset.mvVersion=VERSION;
 document.body.dataset.mvVersion=VERSION;
 window.MEDIEVALVILLE_BUILD=VERSION;
 window.MEDIEVALVILLE_INDEV='1.0.3';

 // The trinket system is real: inventory, drops, equipment and four upgrade ranks.
 // Include every playable element; the old six-element constant omitted Void.
 try{MV4_ELEMENTS.splice(0,MV4_ELEMENTS.length,...ELEMENTS);}catch(_){}
 try{ELEMENTS.forEach(el=>{state.trinkets=state.trinkets||{};state.trinkets[el]=Math.max(0,Number(state.trinkets[el])||0);});}catch(_){}
 const drop=()=>{
   if(typeof state==='undefined'||typeof battle==='undefined'||!battle?.enemies)return;
   state.trinkets=state.trinkets||{};const got=[];
   for(const enemy of battle.enemies){if(Math.random()<.06){const el=ELEMENTS.includes(enemy.element)?enemy.element:'業火';state.trinkets[el]=(Number(state.trinkets[el])||0)+1;got.push(`${el}のトリンケット`);}}
   if(got.length){toast(`希少ドロップ！ ${got.join('・')}`);save(true);}else toast('敵を全滅！ 今回はトリンケットなし（敵1体につき6%）');
 };
 window.mv4DropTrinkets=drop;try{mv4DropTrinkets=drop;}catch(_){}
 if(typeof mv4TrinketInventory==='function'){
   const inv=()=>{state.trinkets=state.trinkets||{};ELEMENTS.forEach(e=>state.trinkets[e]=Math.max(0,Number(state.trinkets[e])||0));return state.trinkets;};
   window.mv4TrinketInventory=inv;try{mv4TrinketInventory=inv;}catch(_){}
 }

 // Star King is a true four-legged, long-necked winged dragon, not a humanoid idol.
 const star={id:'star_king_void',name:'スターキング',nameJa:'スターキング',nameEn:'Star King',element:'ボイド',elements:['ボイド','旋風','雷電'],colors:['#21163f','#7454bd','#d8c5ff','#f5eaff'],hp:158,atk:28,rate:2,breed:0,shape:'Winged',shapeType:'Winged',bodyType:'Winged',flight:true,desc:'ボイド・旋風・雷電の三属性を操る星冠の王竜。長い首としなやかな竜胴、四本の鉤爪、星雲の翼膜、星刃の尾と胸の星核を持つ。',descEn:'A triple-element Void, Wind and Lightning dragon with a long serpentine neck, four clawed limbs, vast nebula wings, a bladed star-tail and a radiant chest core.'};
 if(typeof species!=='undefined'&&Array.isArray(species)){const old=species.find(x=>x.id===star.id);if(old)Object.assign(old,star);else species.push(star);}
 const originalDragonSVG=window.dragonSVG;
 window.dragonSVG=function(d,uid='dragon'){
   if(d?.species!=='star_king_void')return originalDragonSVG?originalDragonSVG.apply(this,arguments):'🐉';
   const id=`sk-${String(uid).replace(/[^a-zA-Z0-9_-]/g,'')}`;
   return `<div class="dragon-rig star-king-rig" role="img" aria-label="スターキング・ボイド属性の飛竜">
   <svg viewBox="0 0 360 250" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="${id}-body" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#e8ddff"/><stop offset=".28" stop-color="#a58bdc"/><stop offset=".68" stop-color="#65478f"/><stop offset="1" stop-color="#241936"/></linearGradient>
    <linearGradient id="${id}-wing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#cbb7f4"/><stop offset=".42" stop-color="#7756b3"/><stop offset="1" stop-color="#20172f"/></linearGradient>
    <linearGradient id="${id}-belly" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0c5"/><stop offset="1" stop-color="#bd9bdc"/></linearGradient>
    <radialGradient id="${id}-core"><stop stop-color="#fff"/><stop offset=".28" stop-color="#f8e6a8"/><stop offset=".7" stop-color="#c79af7"/><stop offset="1" stop-color="#7952b5"/></radialGradient>
    <filter id="${id}-glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
   </defs>
   <!-- rear wing: broad bat-like frame with individually divided starry membranes -->
   <g stroke="#21172f" stroke-width="5" stroke-linejoin="round">
    <path d="M164 111 Q118 28 64 19 Q73 61 39 72 Q65 91 22 126 Q72 119 82 173 Q112 146 145 159Z" fill="url(#${id}-wing)"/>
    <path d="M164 111L64 19M157 121L39 72M148 135L22 126M138 147L82 173" fill="none" stroke="#d8c7f7" stroke-width="3"/>
    <path d="M196 111 Q242 28 296 19 Q287 61 321 72 Q295 91 338 126 Q288 119 278 173 Q248 146 215 159Z" fill="url(#${id}-wing)"/>
    <path d="M196 111L296 19M203 121L321 72M212 135L338 126M222 147L278 173" fill="none" stroke="#d8c7f7" stroke-width="3"/>
   </g>
   <!-- long tail, tapering into a crescent star-blade -->
   <path d="M126 158 Q90 176 63 199 Q38 216 18 203 Q34 232 70 222 Q108 209 153 180Z" fill="url(#${id}-body)" stroke="#21172f" stroke-width="6"/>
   <path d="M24 202 Q4 180 10 160 Q30 170 42 188 Q48 168 65 164 Q66 192 47 211Z" fill="#e9d7ff" stroke="#7454a7" stroke-width="4"/>
   <path d="M33 204l14-19 5 22-16 8Z" fill="#ffe8a2"/>
   <!-- four legs with visible elbows, wrists and hooked claws -->
   <g fill="url(#${id}-body)" stroke="#21172f" stroke-width="5" stroke-linejoin="round">
    <path d="M119 147 Q103 161 105 184 L91 204 Q87 215 102 217 L126 208 Q135 198 130 184 L145 163Z"/>
    <path d="M184 148 Q203 160 204 182 L221 199 Q230 211 216 217 L191 210 Q180 201 184 184 L166 164Z"/>
    <path d="M137 158 Q126 176 132 194 L119 214 Q116 226 131 228 L154 217 Q162 206 155 192 L160 170Z"/>
    <path d="M171 158 Q183 176 177 194 L190 214 Q193 226 178 228 L155 217 Q147 206 154 192 L150 170Z"/>
   </g>
   <g fill="#f5e6c0" stroke="#332247" stroke-width="2"><path d="M96 213l-8 8 15-2 4-7M117 218l-6 9 15-4 2-7M215 213l8 8-15-2-4-7M194 218l6 9-15-4-2-7M129 224l-7 9 16-4 2-7M181 224l7 9-16-4-2-7"/></g>
   <!-- strong dragon torso, ribbed belly and dorsal spines -->
   <path d="M91 126 Q111 100 154 106 Q195 105 222 129 Q229 151 208 170 Q173 188 128 174 Q96 162 91 126Z" fill="url(#${id}-body)" stroke="#21172f" stroke-width="6"/>
   <path d="M117 145 Q153 163 201 143 L194 164 Q158 182 129 163Z" fill="url(#${id}-belly)" stroke="#4b3567" stroke-width="3"/>
   <g fill="#d9c9fa" stroke="#342346" stroke-width="2"><path d="M110 112l-10-17 19 8 5-18 12 17 12-17 8 19 15-13 1 21Z"/><path d="M150 108l9-18 8 16 14-17 4 21Z"/></g>
   <g fill="none" stroke="#e8d8ff" stroke-width="2" opacity=".8"><path d="M111 130q9 8 18 0t18 0t18 0t18 0t18 0"/><path d="M119 139q9 7 18 0t18 0t18 0t18 0"/><path d="M132 151q8 6 16 0t16 0t16 0"/></g>
   <!-- neck rises from the shoulder into a distinctly draconic head and muzzle -->
   <path d="M190 126 Q211 104 222 82 Q228 61 248 57 L270 73 Q261 93 244 107 Q231 127 218 143Z" fill="url(#${id}-body)" stroke="#21172f" stroke-width="6"/>
   <path d="M244 74 Q260 51 285 57 Q307 62 314 79 L302 94 Q281 103 256 91Z" fill="url(#${id}-body)" stroke="#21172f" stroke-width="5"/>
   <path d="M292 83 Q321 82 337 96 Q319 110 293 103 L275 94Z" fill="#9e83cc" stroke="#21172f" stroke-width="4"/>
   <path d="M305 101l26-4-9 10-19 2" fill="#f4e9ff" stroke="#21172f" stroke-width="2"/>
   <!-- horns, crown-like brow crest, ears and cheek fins -->
   <g fill="#f0dfb9" stroke="#30203e" stroke-width="3"><path d="M253 62 Q241 37 248 18 Q266 31 269 56Z"/><path d="M277 59 Q282 33 302 22 Q305 46 291 67Z"/><path d="M246 78 Q225 62 219 43 Q245 47 260 68Z"/></g>
   <path d="M252 52l13-20 9 20 13-17 8 25-39 4Z" fill="#e9c77d" stroke="#fff0c8" stroke-width="3"/>
   <path d="M247 91 Q230 100 224 119 L250 108Z" fill="#8061b1" stroke="#30203e" stroke-width="3"/>
   <!-- expressive eye and nostrils -->
   <path d="M277 75 Q288 66 298 76 Q291 88 279 83Z" fill="#fff1c9" stroke="#2c1d3c" stroke-width="3"/><ellipse cx="289" cy="77" rx="3" ry="6" fill="#241832"/><circle cx="290" cy="75" r="1.8" fill="#fff"/>
   <circle cx="320" cy="93" r="2.3" fill="#271b39"/><path d="M301 97q8 5 15 1" fill="none" stroke="#332244" stroke-width="2.5"/>
   <!-- chest star core, shoulder regalia and floating orbit -->
   <path d="M145 147l12-17 12 17-12 19Z" fill="url(#${id}-core)" stroke="#fff0c8" stroke-width="3" filter="url(#${id}-glow)"/>
   <path d="M145 147l12-17 12 17-12 19Z" fill="none" stroke="#fff" stroke-width="1.5"/>
   <g fill="none" stroke="#e8cb86" stroke-width="3"><ellipse cx="166" cy="117" rx="58" ry="91" transform="rotate(42 166 117)"/><ellipse cx="166" cy="117" rx="58" ry="91" transform="rotate(-42 166 117)"/></g>
   <g fill="#fff0b7" stroke="#8e6bb6" stroke-width="2" filter="url(#${id}-glow)"><path d="M66 42l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"/><path d="M292 22l5 11 11 5-11 5-5 11-5-11-11-5 11-5Z"/><path d="M177 20l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z"/></g>
   </svg></div>`;
 };

 // Make sure all eight elements, including Void, appear as learnable expedition actions.
 const oldRenderSkills=window.renderBattleSkills;
 if(typeof oldRenderSkills==='function'){
   window.renderBattleSkills=function(){oldRenderSkills.apply(this,arguments);const b=typeof battle!=='undefined'?battle:null;if(!b||b.done)return;const slot=b.team?.find(x=>x.uid===b.activeUid&&x.hp>0),d=slot&&dragon(slot.uid);if(!d)return;const host=$('battleSkillDock');if(!host)return;
     const own=spec(d.species),els=[...new Set([own.element,...(d.elements||[])])].filter(e=>ELEMENTS.includes(e));
     const row=host.querySelector('.element-drag-list');if(!row)return;
     for(const el of els){let button=row.querySelector(`[data-element="${el}"]`);if(!button){const icon=({業火:'fire',清流:'water',植物:'plant',旋風:'wind',雷電:'lightning',大地:'earth',ボイド:'void',金剛:'adamant',Prism:'prism'})[el];button=document.createElement('button');button.type='button';button.className='element-drag';button.dataset.uid=String(d.uid);button.dataset.element=el;button.draggable=true;button.innerHTML=`<img src="assets/elements/${icon}-sigil.${el==='Prism'?'svg':'png'}" alt="">${el}で攻撃`;row.appendChild(button);button.addEventListener('click',()=>{if(Number(d.skillNodes?.[el]||0)<1){toast(`${el}スキルはアカデミーで習得してください`);return;}battleTurn(true,el,d.uid,Number(b.selectedTarget||0));});button.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',JSON.stringify({uid:d.uid,element:el}));e.dataTransfer.effectAllowed='copy';});}
       const rank=Number(d.skillNodes?.[el]||0);button.disabled=rank<1||Number(state.level)<({ボイド:10,金剛:10,Prism:10}[el]||1);button.title=rank?`${el} Rank ${rank}/10`:'アカデミーでスキルポイントを使いRank 1を習得';
     }
   };
   try{renderBattleSkills=window.renderBattleSkills}catch(_){}
 }

 // Prevent undefined/empty stage names at late expedition stages; keep stages 36-60 distinct.
 const oldStageEnemies=window.mvStageEnemies;
 if(typeof oldStageEnemies==='function'){
   window.mvStageEnemies=function(stage){const n=Math.max(1,Math.min(60,Math.floor(Number(stage)||1)));let out;
     if(n<=35)out=oldStageEnemies.call(this,n);
     else{const base=oldStageEnemies.call(this,35)||[],names=['星冠の竜王','虚空の大翼竜','天穹の覇竜','原初の星喰い','終末の王竜'];out=base.map((e,i)=>{const scale=1+(n-35)*.085;return {...e,name:`${names[(n+i)%names.length]}・覇級`,hp:Math.round(Number(e.maxHp||e.hp||150)*scale),maxHp:Math.round(Number(e.maxHp||e.hp||150)*scale),atk:Math.round(Number(e.atk||24)*(1+(n-35)*.045)),level:n+i,specialSkill:String(e.specialSkill||'星界竜撃'),element:ELEMENTS.includes(e.element)?e.element:'ボイド'};});}
     return (out||[]).map((e,i)=>{const s=typeof spec==='function'?spec(e.id||e.species):null;return {...e,name:String(e.name||s?.name||`野生ドラゴン ${i+1}`),element:ELEMENTS.includes(e.element)?e.element:(s?.element||'業火'),specialSkill:e.specialSkill==null?'属性竜撃':String(e.specialSkill)};});
   };
   try{mvStageEnemies=window.mvStageEnemies}catch(_){}
 }

 // Reuse the expedition battle field and command-bar visual system in the arena too.
 const arenaHost=$('mv31Arena');
 if(arenaHost&&typeof MutationObserver!=='undefined'){const sync=()=>{const teams=arenaHost.querySelector('.mv31-teams');if(teams){teams.classList.add('battle-scene','battle-arena');teams.querySelectorAll('.mv31-team').forEach(x=>x.classList.add('fighter'));}arenaHost.querySelectorAll('.mv31-unit').forEach((x,i)=>{x.classList.add(i<3?'battle-ally':'enemy-slot');x.querySelector('.mv31-unit-art')?.classList.add('battle-unit-art');});arenaHost.querySelector('.mv31-actions')?.classList.add('battle-controls');};new MutationObserver(sync).observe(arenaHost,{childList:true,subtree:true});sync();}

 // Academy: restore touch/click reliability without bypassing level, temple or point costs.
 const academyStyle=document.createElement('style');academyStyle.id='indev103-academy-touch-style';academyStyle.textContent=`
 #skillTrees{position:relative;z-index:3;pointer-events:auto;touch-action:pan-y}
 #skillTrees button{pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
 #p102LearnSkill{position:relative;z-index:10;min-height:48px;min-width:150px;cursor:pointer;user-select:none;-webkit-user-select:none}
 #p102LearnSkill:disabled{cursor:not-allowed;opacity:.48}
 `;document.head.appendChild(academyStyle);

 // No layout-shaking idle animations inside either battle. Keep animations on island/collection.
 const battleStyle=document.createElement('style');battleStyle.id='indev103-stable-battle-style';battleStyle.textContent=`
 html,body{overflow-anchor:none}
 #panel-battle,#panel-arena{overflow-anchor:none;scroll-behavior:auto}
 #panel-battle .dragon-rig,#panel-arena .dragon-rig{animation:none!important;transition:none!important;translate:0 0!important;rotate:0deg!important;scale:1!important}
 #panel-battle .battle-unit-art,#panel-arena .mv31-unit-art{overflow:visible!important;contain:layout paint}
 #panel-battle .status-icons,#panel-arena .mv103-status-row{display:flex!important;flex-wrap:wrap!important;gap:3px!important;max-width:100%!important;min-width:0!important;overflow:visible!important;white-space:normal!important}
 #panel-battle .status-icons i,#panel-arena .mv103-status{flex:0 1 auto!important;max-width:100%!important;white-space:nowrap!important}
 #panel-arena .mv31-arena{display:flex;flex-direction:column;gap:10px;min-height:0}
 #panel-arena .mv31-teams{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:stretch;margin:8px 0}
 #panel-arena .mv31-vs{display:none}
 #panel-arena .mv31-team{min-width:0;display:flex;flex-direction:column}
 #panel-arena .mv31-team-list{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
 #panel-arena .mv31-unit{min-width:0;display:grid;grid-template-rows:clamp(58px,10vh,90px) auto auto 6px auto;align-content:start;gap:3px;overflow:hidden}
 #panel-arena .mv31-unit-art{height:100%!important;min-height:0!important;overflow:visible!important}
 #panel-arena .mv31-unit b,#panel-arena .mv31-unit small{min-width:0;overflow-wrap:anywhere;white-space:normal}
 #panel-arena .mv31-actions{position:sticky;bottom:0;z-index:5;padding:9px;margin:0;background:#263e34;border-radius:12px;box-shadow:0 -5px 16px #10251d55}
 #panel-arena .mv31-actions button{min-height:44px;touch-action:manipulation}
 #panel-arena .mv31-log{max-height:clamp(76px,14vh,140px);min-height:54px;overflow:auto;overflow-anchor:none}
 @media(max-width:680px){#panel-arena .mv31-teams{grid-template-columns:1fr;gap:8px}#panel-arena .mv31-team-list{grid-template-columns:repeat(3,minmax(0,1fr))}#panel-arena .mv31-unit{grid-template-rows:58px auto auto 5px auto;padding:6px 3px}#panel-arena .mv31-actions{flex-wrap:wrap}#panel-arena .mv31-actions button{flex:1 1 130px}}
 `;document.head.appendChild(battleStyle);

 // Ensure the event reward's Star King grant stores the proper flight role and modestly superior stats.
 const oldGrantRender=window.mv31RenderHarvest;
 if(typeof oldGrantRender==='function'){
   window.mv31RenderHarvest=function(){oldGrantRender.apply(this,arguments);const host=$('mv31HarvestRewards');if(!host)return;host.querySelectorAll('[data-mv103-claim="starKing"]').forEach(btn=>{const old=btn.onclick;btn.onclick=function(ev){if(old)old.call(this,ev);const d=state?.dragons?.find(x=>x.species==='star_king_void');if(d){d.shape='Winged';d.flight=true;d.elements=['ボイド','旋風','雷電'];d.hp=spec('star_king_void').hp;save(true);}};});};
   try{mv31RenderHarvest=window.mv31RenderHarvest}catch(_){}
 }
 window.MV_INDEV_103_FIX={version:VERSION,starKing:'four-limbed winged dragon',elements:ELEMENTS,trinkets:true,expeditionVoid:true,stageMax:60,aiImages:false};
 console.info('[Indev1.0.3] quality fixes applied; version unchanged.');
})();
