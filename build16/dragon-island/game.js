'use strict';
const $=id=>document.getElementById(id);
const species=[
{id:'ember',name:'イグニス',element:'業火',colors:['#b83b26','#ed8a38','#70251f','#f6c47a'],hp:96,atk:19,rate:5,desc:'火山の奥で生まれた、黒曜石の角と灼熱の翼を持つ竜。',breed:90000,shape:0},
{id:'tide',name:'ネレウス',element:'清流',colors:['#237fa6','#68d1dc','#164b73','#b7f4ef'],hp:120,atk:14,rate:4,desc:'深海の流れをまとい、滑らかな鱗と水膜の翼を持つ竜。',breed:120000,shape:1},
{id:'thorn',name:'ヴァーデ',element:'植物',colors:['#477c3d','#9cbd5a','#284c32','#d4e49b'],hp:110,atk:16,rate:4,desc:'古代樹の森を守る、葉脈模様の翼と枝角を持つ竜。',breed:150000,shape:2},
{id:'cinder',name:'アッシュ',element:'業火',colors:['#5c5354','#c16a43','#302c35','#eebc8b'],hp:145,atk:22,rate:6,desc:'灰の大地を歩く重装甲の竜。背中に赤熱した棘が並ぶ。',breed:210000,shape:3},
{id:'glacier',name:'リュミエ',element:'清流',colors:['#477caa','#b5e5f4','#31547d','#f1ffff'],hp:130,atk:21,rate:7,desc:'氷河の風を操る、結晶角と半透明の翼を持つ竜。',breed:240000,shape:4},
{id:'bloom',name:'シルヴァ',element:'植物',colors:['#526e42','#c4a66a','#354a31','#e5d49a'],hp:160,atk:18,rate:7,desc:'花咲く古樹の精霊。苔と花粉をまとう大型の竜。',breed:300000,shape:5}
];
const elementInfo={業火:{color:'#e66b3e',skills:[['熾火の爪','通常攻撃に追加ダメージ',1,1],['灼熱の息','強力な火炎ブレス',2,1],['火輪爆発','敵全体に大ダメージ',3,1]]},清流:{color:'#379fca',skills:[['水流の盾','被ダメージを軽減',1,1],['癒やしの雨','HPを回復する',2,1],['深海の奔流','回復しつつ反撃',3,1]]},植物:{color:'#64a65c',skills:[['棘の鱗','反撃ダメージを追加',1,1],['胞子毒','毒で継続ダメージ',2,1],['森の侵食','毒と大ダメージ',3,1]]}};
const fresh=()=>({gold:900,gems:30,level:1,xp:0,dragons:[{uid:1,species:'ember',level:1,xp:0,colors:null,hp:96,shape:'Winged'},{uid:2,species:'tide',level:1,xp:0,colors:null,hp:120,shape:'Winged'},{uid:3,species:'thorn',level:1,xp:0,colors:null,hp:110,shape:'Crawling'}],eggs:[],nextUid:4,discovered:['ember','tide','thorn'],lastTick:Date.now(),wins:0,skillPoints:0,unlocked:['業火','清流','植物'],skills:{},objects:[{id:'hab1',type:'building',kind:'火山の巣',icon:'🌋',x:25,y:37},{id:'hab2',type:'building',kind:'水晶池',icon:'💧',x:74,y:35},{id:'tree1',type:'building',kind:'古樹',icon:'🌳',x:12,y:63}],positions:{},grid:{width:8,height:6,extra:0},habitatLevel:1});
let state=load(),selectedUid=null,battle=null,toastTimer=null,dragging=null;
function load(){try{let s=JSON.parse(localStorage.getItem('dragonIslandSave'));if(!s||!Array.isArray(s.dragons))return fresh();let f=fresh();return {...f,...s,dragons:s.dragons.map(d=>({...d,colors:d.colors||null})),objects:s.objects||f.objects,unlocked:s.unlocked||f.unlocked,skills:s.skills||{}}}catch{return fresh()}}
function save(silent=false){state.lastTick=Date.now();localStorage.setItem('dragonIslandSave',JSON.stringify(state));if(!silent)toast('島の状態を保存しました')}
function spec(id){return species.find(s=>s.id===id)||species[0]}function dragon(uid){return state.dragons.find(d=>d.uid===Number(uid))}function toast(m){$('toast').textContent=m;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function addGold(n){state.gold+=n;renderWallet()}function renderWallet(){$('gold').textContent=Math.floor(state.gold).toLocaleString();$('gems').textContent=state.gems;$('playerLevel').textContent=state.level;$('skillPoints').textContent=state.skillPoints;if($('skillPointLabel'))$('skillPointLabel').textContent=state.skillPoints}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function dragonSVG(d,uid='d'){const s=spec(d.species),c=d.colors||s.colors;const id=`p${String(uid).replace(/[^a-z0-9]/gi,'')}`;let scale='';for(let i=0;i<34;i++){let x=45+(i%9)*11,y=91+Math.floor(i/9)*8;scale+=`<path d="M${x} ${y}l4 4 4-4" fill="none" stroke="${c[2]}" stroke-width="1.25" opacity=".52"/>`}
return `<svg class="dragon-svg shape-${s.shape}" viewBox="0 0 220 165" role="img" aria-label="${esc(s.name)}"><defs><linearGradient id="${id}body" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${c[1]}"/><stop offset=".45" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient><linearGradient id="${id}wing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c[1]}" stop-opacity=".9"/><stop offset="1" stop-color="${c[2]}" stop-opacity=".96"/></linearGradient><linearGradient id="${id}belly" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c[3]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><radialGradient id="${id}shine"><stop stop-color="${c[3]}"/><stop offset="1" stop-color="${c[0]}" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="111" cy="150" rx="76" ry="8" fill="#17382c" opacity=".18"/><g class="tail"><path d="M67 111Q33 120 24 99Q16 85 6 91Q17 107 5 119Q33 138 75 125Z" fill="url(#${id}body)" stroke="${c[2]}" stroke-width="2"/><path d="M12 112l-7 7 13 1" fill="${c[1]}"/></g>
<g class="wing back"><path d="M102 95Q83 39 41 15Q54 48 22 59Q48 63 31 91Q60 78 76 111Z" fill="url(#${id}wing)" stroke="${c[2]}" stroke-width="3"/><path d="M102 95L41 15M91 89L22 59M82 92L31 91M70 85L51 47" fill="none" stroke="${c[3]}" stroke-width="1.5" opacity=".8"/><path d="M41 15Q50 48 22 59Q51 64 31 91" fill="none" stroke="#fff" opacity=".2"/></g>
<g class="wing"><path d="M117 94Q131 38 181 20Q163 53 204 62Q171 68 188 96Q151 81 136 116Z" fill="url(#${id}wing)" stroke="${c[2]}" stroke-width="3"/><path d="M117 94L181 20M130 91L204 62M140 98L188 96M152 87L174 49" fill="none" stroke="${c[3]}" stroke-width="1.6" opacity=".85"/><path d="M181 20Q163 53 204 62Q171 68 188 96" fill="none" stroke="#fff" opacity=".22"/></g>
<g class="leg"><path d="M76 111Q66 127 70 143L87 145L96 119Z" fill="url(#${id}body)" stroke="${c[2]}" stroke-width="2"/><path d="M69 142l-3 6 22 1 4-5" fill="${c[3]}" stroke="${c[2]}"/></g><g class="leg"><path d="M132 111Q145 126 143 143L159 145L157 116Z" fill="url(#${id}body)" stroke="${c[2]}" stroke-width="2"/><path d="M143 142l-2 6 22 1 3-5" fill="${c[3]}" stroke="${c[2]}"/></g>
<g class="neck"><path d="M127 102Q151 76 161 53L184 57Q176 91 151 117Z" fill="url(#${id}body)" stroke="${c[2]}" stroke-width="2.5"/><path d="M139 98Q155 80 164 61L174 64Q164 91 149 106Z" fill="url(#${id}belly)" opacity=".8"/></g>
<g class="body"><path d="M54 99Q65 70 106 72Q145 71 157 100Q154 128 117 134Q76 135 54 112Z" fill="url(#${id}body)" stroke="${c[2]}" stroke-width="3"/><path d="M79 119Q104 130 137 116Q135 133 111 136Q91 134 79 119Z" fill="url(#${id}belly)" opacity=".9"/>${scale}<path d="M74 85Q104 70 137 87" fill="none" stroke="${c[3]}" stroke-width="2" opacity=".55"/></g>
<g class="head"><path d="M151 59Q162 37 187 43Q207 47 207 65Q202 83 177 82L157 75Z" fill="url(#${id}body)" stroke="${c[2]}" stroke-width="3"/><path d="M185 75Q205 70 215 81Q207 91 184 85Z" fill="${c[1]}" stroke="${c[2]}" stroke-width="2"/><path d="M164 45Q157 26 147 21Q168 22 176 43Z" fill="${c[2]}" stroke="${c[3]}" stroke-width="1.5"/><path d="M181 43Q181 24 193 17Q192 36 199 45Z" fill="${c[2]}" stroke="${c[3]}" stroke-width="1.5"/><ellipse cx="191" cy="58" rx="5.2" ry="4" fill="${c[3]}"/><ellipse cx="193" cy="58" rx="1.7" ry="3.2" fill="#17232b"/><path d="M201 78l7 2" stroke="${c[2]}" stroke-width="2"/><path d="M166 48Q181 40 194 47" fill="none" stroke="#fff" stroke-width="2" opacity=".45"/></g>
<path class="glow" d="M99 78Q112 61 126 78Q113 91 99 78Z" fill="url(#${id}shine)"/><g fill="${c[3]}" stroke="${c[2]}" stroke-width="1"><path d="M91 77l7-14 7 14M108 75l7-16 7 16M126 78l7-12 6 14"/></g></svg>`}
function renderIsland(){let objects=[];state.dragons.forEach((d,i)=>{let p=state.positions['d'+d.uid]||{x:35+(i%4)*10,y:77-Math.floor(i/4)*12};objects.push(`<div class="island-object dragon-object" data-object="d${d.uid}" style="left:${p.x}%;top:${p.y}%" title="${esc(spec(d.species).name)}">${dragonSVG(d,'island'+d.uid)}</div>`)});state.objects.forEach(o=>{objects.push(`<div class="island-object building-object" data-object="${esc(o.id)}" style="left:${o.x}%;top:${o.y}%" title="${esc(o.kind)}"><span>${o.icon}</span><small class="building-label">${esc(o.kind)}</small></div>`)});$('islandObjects').style.setProperty('--grid-cols',Number(state.grid?.width||8));$('islandObjects').style.setProperty('--grid-rows',Number(state.grid?.height||6));$('islandObjects').innerHTML=objects.join('');$('islandObjects').querySelectorAll('.island-object').forEach(el=>{el.addEventListener('pointerdown',startDrag);el.addEventListener('click',()=>{if(el.dataset.object.startsWith('d')){openTab('dragons');selectDragon(el.dataset.object.slice(1))}})})}
function startDrag(e){if(e.target.closest('button'))return;dragging={el:e.currentTarget,id:e.currentTarget.dataset.object};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault()}$('islandObjects').addEventListener('pointermove',e=>{if(!dragging)return;let r=$('islandCanvas').getBoundingClientRect(),cols=Number(state.grid?.width||8),rows=Number(state.grid?.height||6),cellW=100/cols,cellH=100/rows;let col=Math.max(0,Math.min(cols-1,Math.floor((e.clientX-r.left)/r.width*cols))),row=Math.max(0,Math.min(rows-1,Math.floor((e.clientY-r.top)/r.height*rows)));let x=(col+.5)*cellW,y=(row+.5)*cellH;let id=dragging.id;let occupied=[...state.dragons.filter(d=>'d'+d.uid!==id).map(d=>state.positions['d'+d.uid]||{x:35,y:70}),...state.objects.filter(o=>o.id!==id)];if(occupied.some(p=>Math.floor(p.x/cellW)===col&&Math.floor(p.y/cellH)===row))return;dragging.el.style.left=x+'%';dragging.el.style.top=y+'%';if(id.startsWith('d'))state.positions[id]={x,y};else{let o=state.objects.find(v=>v.id===id);if(o){o.x=x;o.y=y}}});$('islandObjects').addEventListener('pointerup',()=>{if(dragging){save(true);dragging=null}});$('islandObjects').addEventListener('pointercancel',()=>dragging=null);
const buildings=[{kind:'業火の巣',icon:'🔥',cost:180},{kind:'清流の泉',icon:'⛲',cost:180},{kind:'古樹の庭',icon:'🌳',cost:180},{kind:'竜の塔',icon:'🏰',cost:420},{kind:'結晶鉱山',icon:'💎',cost:650},{kind:'花園',icon:'🌺',cost:300}];function renderBuild(){ $('buildToolbar').innerHTML=buildings.map((b,i)=>`<button class="build-item" data-build="${i}" ${state.gold<b.cost?'disabled':''}><span>${b.icon}</span><span><b>${b.kind}</b><br><small>🪙 ${b.cost}</small></span></button>`).join('');$('buildToolbar').querySelectorAll('[data-build]').forEach(btn=>btn.onclick=()=>{let b=buildings[+btn.dataset.build];if(state.gold<b.cost)return;state.gold-=b.cost;state.objects.push({id:'b'+Date.now(),type:'building',kind:b.kind,icon:b.icon,x:45+Math.random()*12,y:35+Math.random()*30});renderAll();toast(`${b.kind}を建築しました。島でドラッグして配置！`)})}
function renderHabitatCards(){$('habitatCards').innerHTML=buildings.slice(0,3).map(b=>`<article class="hab-card"><h3>${b.icon} ${b.kind}</h3><p>対応する属性のドラゴンの生産を支援</p><b>建築費 🪙 ${b.cost}</b></article>`).join('')}
function renderDragons(){$('dragonCount').textContent=`${state.dragons.length} 匹`;if(selectedUid&&!dragon(selectedUid))selectedUid=null;$('dragonList').innerHTML=state.dragons.map(d=>{let s=spec(d.species);return `<div class="dragon-card ${selectedUid===d.uid?'selected':''}" data-uid="${d.uid}"><div class="dragon-art">${dragonSVG(d,'card'+d.uid)}</div><b>${s.name}</b><small>${s.element}属 · Lv.${d.level}</small></div>`}).join('');$('dragonList').querySelectorAll('[data-uid]').forEach(el=>el.onclick=()=>selectDragon(el.dataset.uid));if(selectedUid)renderDetail();else $('dragonDetail').innerHTML='ドラゴンを選択してください。'}
function selectDragon(uid){selectedUid=Number(uid);renderDragons()}function renderDetail(){let d=dragon(selectedUid);if(!d)return;let s=spec(d.species),c=d.colors||s.colors,need=d.level*55;$('dragonDetail').className='detail';$('dragonDetail').innerHTML=`<div class="detail-row"><div class="detail-emoji">${dragonSVG(d,'detail'+d.uid)}</div><div class="detail-info"><h3>${s.name} <small>Lv.${d.level}</small></h3><p>${s.element}属 · ${s.desc}</p><p>HP ${s.hp+(d.level-1)*12} · 攻撃 ${s.atk+(d.level-1)*3} · 経験値 ${d.xp}/${need}</p><p>ゴールド生産 ${s.rate*d.level}/秒</p></div></div><div class="detail-actions"><button id="feedBtn">🍎 エサを与える（🪙 25）</button></div><div class="texture-title">部位ごとのテクスチャカラー調整</div><div class="part-editor">${[['体・鱗',0],['翼膜',1],['影・角',2],['腹・模様',3]].map(([n,i])=>`<label>${n}<input type="color" data-color="${i}" value="${c[i]}"></label>`).join('')}</div>`;$('feedBtn').onclick=()=>feed(d.uid);$('dragonDetail').querySelectorAll('[data-color]').forEach(inp=>inp.oninput=()=>{d.colors=d.colors||[...s.colors];d.colors[+inp.dataset.color]=inp.value;let scroll=$('dragonDetail').scrollTop;renderDetail();renderDragons();renderIsland();$('dragonDetail').scrollTop=scroll;save(true)})}
function feed(uid){let d=dragon(uid);if(!d||state.gold<25){toast('ゴールドが足りません');return}state.gold-=25;d.xp+=32;if(d.xp>=d.level*55){d.xp-=d.level*55;d.level++;state.xp+=25;state.level=1+Math.floor(state.xp/200);toast(`${spec(d.species).name}がLv.${d.level}に成長！`)}else toast('エサをあげました');renderAll()}
function renderBreed(){let opts=state.dragons.map(d=>`<option value="${d.uid}">${spec(d.species).name}（Lv.${d.level}）</option>`).join('');$('parentA').innerHTML=opts;$('parentB').innerHTML=opts;if(state.dragons.length>1&&$('parentB').selectedIndex===0)$('parentB').selectedIndex=1;$('eggArea').innerHTML=state.eggs.length?state.eggs.map(e=>{let left=Math.max(0,e.readyAt-Date.now()),s=spec(e.species);return `<div class="egg-card"><div class="egg">🥚</div><b>${s.name}の卵</b><small>${s.element}属 · 孵化時間 ${formatTime(e.duration)}</small><div class="egg-timer" data-egg="${e.id}">${left?formatTime(left):'孵化可能！'}</div>${left?'':`<button data-hatch="${e.id}">🐣 孵化する</button>`}</div>`}).join(''):'<div class="detail empty">まだ卵がありません。2匹を選んで繁殖させましょう。</div>';$('eggArea').querySelectorAll('[data-hatch]').forEach(b=>b.onclick=()=>hatch(b.dataset.hatch))}
function formatTime(ms){let s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return h?`${h}時間 ${m}分 ${ss}秒`:m?`${m}分 ${ss}秒`:`${ss}秒`}
function breed(){let a=dragon($('parentA').value),b=dragon($('parentB').value);if(!a||!b||a.uid===b.uid){toast('異なる2匹を選択してください');return}if(state.gold<100){toast('ゴールドが足りません');return}state.gold-=100;let sa=spec(a.species),sb=spec(b.species),elements=[sa.element,sb.element],pool=species.filter(s=>elements.includes(s.element));if(sa.element!==sb.element){let hybrid=species.filter(s=>elements.includes(s.element)&&!state.discovered.includes(s.id));if(hybrid.length&&Math.random()<.38)pool=hybrid}let child=pool[Math.floor(Math.random()*pool.length)]||sa;let duration=Math.round((sa.breed+sb.breed)/2*(sa.element===sb.element?.85:1.25));duration=Math.max(60000,duration);let id=Date.now()+Math.floor(Math.random()*999);state.eggs.push({id,species:child.id,readyAt:Date.now()+duration,duration});toast(`繁殖成功！ ${child.name}の卵。孵化まで ${formatTime(duration)}`);renderAll();save(true)}
function hatch(id){let e=state.eggs.find(x=>String(x.id)===String(id));if(!e||e.readyAt>Date.now())return;let s=spec(e.species);state.dragons.push({uid:state.nextUid++,species:e.species,level:1,xp:0,colors:null});if(!state.discovered.includes(e.species))state.discovered.push(e.species);state.eggs=state.eggs.filter(x=>x.id!==e.id);toast(`${s.name}が誕生！`);renderAll();save(true)}
function advantage(a,b){return (a==='業火'&&b==='植物')||(a==='植物'&&b==='清流')||(a==='清流'&&b==='業火')}
function renderBattle(){ $('battleDragon').innerHTML=state.dragons.map(d=>`<option value="${d.uid}">${spec(d.species).name} Lv.${d.level}</option>`).join('')}
function startBattle(){let d=dragon($('battleDragon').value);if(!d)return;let s=spec(d.species),enemy=species[(state.wins+3)%species.length];battle={uid:d.uid,myMax:s.hp+(d.level-1)*12,myHp:s.hp+(d.level-1)*12,enemy:enemy,enemyMax:enemy.hp+state.wins*8,enemyHp:enemy.hp+state.wins*8,enemyAtk:enemy.atk+Math.floor(state.wins*1.5),done:false,poison:0,shield:0};$('myFighter').innerHTML=dragonSVG(d,'battlemy');$('enemyFighter').innerHTML=dragonSVG({species:enemy.id},'battleenemy');$('myName').textContent=s.name;$('enemyName').textContent=enemy.name;$('battleLog').textContent=`${s.name}（${s.element}） vs ${enemy.name}（${enemy.element}）！`; $('attackBtn').disabled=false;$('skillAttackBtn').disabled=false;updateBattle()}
function updateBattle(){$('myHp').style.width=Math.max(0,battle.myHp/battle.myMax*100)+'%';$('enemyHp').style.width=Math.max(0,battle.enemyHp/battle.enemyMax*100)+'%';$('myHpText').textContent=`HP ${Math.max(0,Math.ceil(battle.myHp))} / ${battle.myMax}`;$('enemyHpText').textContent=`HP ${Math.max(0,Math.ceil(battle.enemyHp))} / ${battle.enemyMax}`}
function battleTurn(useSkill=false){if(!battle||battle.done)return;let d=dragon(battle.uid),s=spec(d.species),dmg=s.atk+(d.level-1)*3+Math.floor(Math.random()*7),msg='';if(advantage(s.element,battle.enemy.element))dmg=Math.round(dmg*1.5);if(useSkill){let skill=(state.skills[s.element]||0);if(skill===0){toast(`${s.element}スキルをスキルツリーで習得してください`);return}if(s.element==='清流'){battle.myHp=Math.min(battle.myMax,battle.myHp+24+skill*7);dmg=Math.round(dmg*.85);msg='癒やしの水流！HP回復。'}else if(s.element==='植物'){battle.poison=3;dmg=Math.round(dmg*1.25);msg='毒の胞子！相手を毒状態にした。'}else{dmg=Math.round(dmg*1.65);msg='業火のブレス！'} }battle.enemyHp-=dmg;if(battle.poison>0&&battle.enemyHp>0){battle.enemyHp-=8;battle.poison--}if(battle.enemyHp<=0){battle.enemyHp=0;battle.done=true;battle.team.forEach(x=>{let owner=dragon(x.uid);if(owner)owner.hp=Number(x.hp.toFixed(1))});state.wins++;state.skillPoints++;state.gold+=150;state.xp+=40;state.level=1+Math.floor(state.xp/200);if(state.wins===2&&!state.unlocked.includes('清流'))state.unlocked.push('清流');if(state.wins===3&&!state.unlocked.includes('植物'))state.unlocked.push('植物');$('battleLog').textContent=`勝利！ ${msg} ${dmg}ダメージ。🪙150とスキルポイント1を獲得！`;$('attackBtn').disabled=true;$('skillAttackBtn').disabled=true;updateBattle();renderAll();save(true);return}let hit=battle.enemyAtk;if(advantage(battle.enemy.element,s.element))hit=Math.round(hit*1.5);if(battle.shield)hit=Math.max(1,hit-8);battle.myHp-=hit;if(battle.myHp<=0){battle.myHp=0;battle.done=true;$('attackBtn').disabled=true;$('skillAttackBtn').disabled=true}$('battleLog').textContent=`${msg}${s.name}が${dmg}ダメージ！ ${battle.enemy.name}の反撃 ${hit}ダメージ。${battle.done?'敗北…ドラゴンを育てて再挑戦！':''}`;updateBattle();renderWallet()}
function renderSkills(){ $('skillTrees').innerHTML=Object.entries(elementInfo).map(([el,data])=>`<div class="skill-tree"><h3 style="color:${data.color}">${el}属</h3>${data.skills.map(([name,desc,cost,rank],i)=>{let learned=(state.skills[el]||0)>=i+1,prev=i===0||(state.skills[el]||0)>=i;return `<div class="skill-node ${learned?'learned':''}"><div><b>${learned?'✓ ':''}${name}</b><small>${desc} · ${cost}pt</small></div><button data-skill="${el}" data-rank="${i+1}" ${learned||!prev||state.skillPoints<cost?'disabled':''}>${learned?'習得済み':'習得'}</button></div>`}).join('')}</div>`).join('');$('skillTrees').querySelectorAll('[data-skill]').forEach(btn=>btn.onclick=()=>{let el=btn.dataset.skill,rank=+btn.dataset.rank;if(state.skillPoints<1||(state.skills[el]||0)!==rank-1)return;state.skillPoints--;state.skills[el]=rank;renderAll();save(true);toast(`${el}属スキルを習得！`)})}
function renderBook(){$('bookCount').textContent=`発見 ${state.discovered.length} / ${species.length}`;$('bookGrid').innerHTML=species.map(s=>{let found=state.discovered.includes(s.id);return `<div class="book-item ${found?'':'locked'}"><div class="dragon-art">${found?dragonSVG({species:s.id},'book'+s.id):'❔'}</div><b>${found?s.name:'？？？'}</b><small>${found?s.element+'属':'未発見'}</small></div>`}).join('')}
function collect(){let n=state.dragons.reduce((a,d)=>a+spec(d.species).rate*d.level*20,0);addGold(n);toast(`${n}ゴールドを回収しました`);renderBuild();save(true)}function openTab(n){document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===n));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+n))}
// Medievalville island grid / habitat capacity economy.
function mvHabitatCapacity(){const base=3+Math.max(0,Number(state.habitatLevel||1)-1)*2;const houses=(state.objects||[]).filter(o=>o.type==='house'&&(!o.readyAt||o.readyAt<=Date.now())).reduce((n,o)=>n+4*Math.max(1,Number(o.level)||1),0);return Math.max(base,houses); }
function mvGridCost(){return Math.round(500*Math.pow(1.7,Number(state.grid?.extra||0)));}
function mvExpandGrid(){let cost=mvGridCost();if(state.gold<cost){toast(`新しい区画には ${cost} ゴールド必要です`);return;}state.gold-=cost;state.grid.extra++;state.grid.width+=2;state.grid.height+=1;toast(`島の区画を拡張！ ${state.grid.width}×${state.grid.height} マス`);renderAll();save(true);}
function mvUpgradeHabitat(){let next=state.habitatLevel+1,needLevel=next*3,cost=350*next*next;if(state.level<needLevel){toast(`プレイヤーLv.${needLevel}でアップグレード解放`);return;}if(state.gold<cost){toast(`アップグレードには ${cost} ゴールド必要です`);return;}state.gold-=cost;state.habitatLevel=next;state.objects.push({id:'hab-up-'+Date.now(),type:'building',kind:'竜の居住棟 Lv.'+next,icon:'🏘️',level:next,x:52,y:52,readyAt:Date.now()+45000,completed:false});toast(`居住棟Lv.${next}の工事開始（45秒）`);renderAll();save(true);}
function mvRefreshIslandEconomy(){let cap=mvHabitatCapacity(),count=state.dragons.length;let el=$('islandEconomy');if(el)el.innerHTML=`<div class="economy-pill">🐉 居住数 <b>${count} / ${cap}</b></div><div class="economy-pill">▦ 区画 <b>${state.grid.width} × ${state.grid.height} マス</b></div><div class="economy-pill">🏘️ 居住棟 Lv.${state.habitatLevel}</div><button id="expandIsland" class="build-item">＋ 区画拡張 🪙 ${mvGridCost()}</button><button id="upgradeHabitat" class="build-item">🏘️ 居住棟アップグレード</button>`;if($('expandIsland'))$('expandIsland').onclick=mvExpandGrid;if($('upgradeHabitat'))$('upgradeHabitat').onclick=mvUpgradeHabitat;}

function renderAll(){mvHouseDefs().forEach(h=>mvHouseFor(h.element));renderWallet();mvRefreshIslandEconomy();renderIsland();renderBuild();renderHabitatCards();renderDragons();renderBreed();renderBattle();renderSkills();renderBook()}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>openTab(t.dataset.tab));$('breedBtn').onclick=breed;$('collectAll').onclick=()=>toast('完成した属性ハウスからゴールドが毎分自動で入ります。');$('battleStart').onclick=startBattle;$('attackBtn').onclick=()=>battleTurn(false);$('skillAttackBtn').onclick=()=>battleTurn(true);$('saveBtn').onclick=()=>save();
setInterval(()=>{let now=Date.now();state.lastTick=now;state.eggs.forEach(e=>{let node=document.querySelector(`[data-egg="${e.id}"]`);if(node){let left=e.readyAt-now;node.textContent=left>0?formatTime(left):'孵化可能！';if(left<=0)renderBreed()}})},1000);
window.addEventListener('beforeunload',()=>save(true));

// ===== Medievalville Develop Build 1 systems =====
const MV_DB='medievalville-db', MV_STORE='saves', MV_KEY='main';let mvSaveEnabled=true;
window.mv9StorageReady=false;
function mvOpenDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open(MV_DB,1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(MV_STORE))q.result.createObjectStore(MV_STORE)};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
async function mvRead(){const db=await mvOpenDB();return new Promise((resolve,reject)=>{const q=db.transaction(MV_STORE,'readonly').objectStore(MV_STORE).get(MV_KEY);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>reject(q.error)})}
async function mvWrite(data){const db=await mvOpenDB();return new Promise((resolve,reject)=>{const tx=db.transaction(MV_STORE,'readwrite');tx.objectStore(MV_STORE).put(data,MV_KEY);tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error)})}
async function mvDelete(){const db=await mvOpenDB();return new Promise((resolve,reject)=>{const tx=db.transaction(MV_STORE,'readwrite');tx.objectStore(MV_STORE).delete(MV_KEY);tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error)})}
const mvExtra=[
{id:'zephyr',name:'セフィロス',element:'旋風',colors:['#4b9a9b','#aadde0','#28545e','#e0fff4'],hp:108,atk:18,rate:5,desc:'雲海を裂く風切り羽と軽量な骨格を持つ飛竜。',breed:180000,shape:6},
{id:'volt',name:'ヴォルティア',element:'雷電',colors:['#6b5db0','#d6c9ff','#30285f','#fff0a0'],hp:100,atk:23,rate:6,desc:'雷雲の電荷を角と翼に蓄える高速竜。',breed:210000,shape:7},
{id:'terra',name:'ガイアード',element:'大地',colors:['#8c6947','#c9a779','#493627','#f0d9a5'],hp:175,atk:17,rate:4,desc:'岩盤のような鱗と鉱石の角を持つ巨竜。',breed:240000,shape:8},
{id:'stormwing',name:'テンペスト',element:'旋風',colors:['#477eae','#b8d7ee','#273d67','#fff0a0'],hp:132,atk:24,rate:7,desc:'嵐の上昇気流を操る長翼の竜。',breed:280000,shape:9},
{id:'quartz',name:'クォーツ',element:'雷電',colors:['#81758f','#d8cde8','#3b3450','#ffffff'],hp:148,atk:25,rate:7,desc:'結晶装甲に雷光を走らせる希少竜。',breed:320000,shape:10},
{id:'mossback',name:'モスガルド',element:'大地',colors:['#587746','#aab779','#2e482e','#e6e6ad'],hp:195,atk:20,rate:8,desc:'苔むした岩甲と古代樹の根を背負う竜。',breed:360000,shape:11}
];
species.push(...mvExtra);
const mvElements={
'業火':{color:'#e66b3e',icon:'🔥',weak:'清流',skills:[['熾火の爪','通常攻撃+8%',1,1,1],['熾火の爪・強化','通常攻撃の威力をさらに強化',2,4,2],['火輪爆発','敵全体へ爆発ダメージ',3,6,3]]},
'清流':{color:'#379fca',icon:'💧',weak:'雷電',skills:[['水流の盾','被ダメージ軽減',1,1,1],['水流の盾・強化','防御と回復量を強化',2,4,2],['深海の奔流','回復と反撃',3,6,3]]},
'植物':{color:'#64a65c',icon:'🌿',weak:'業火',skills:[['棘の鱗','反撃ダメージ',1,1,1],['棘の鱗・強化','反撃と毒の威力を強化',2,4,2],['森の侵食','毒と防御低下',3,6,3]]},
'旋風':{color:'#51aeb0',icon:'🌪️',weak:'大地',skills:[['風刃','素早い連続斬撃',1,1,1],['風刃・強化','連続斬撃の威力を強化',2,4,2],['真空竜巻','敵全体を巻き上げる',3,6,3]]},
'雷電':{color:'#a08be8',icon:'⚡',weak:'旋風',skills:[['電弧','感電追加ダメージ',1,1,1],['電弧・強化','感電と追加ダメージを強化',2,4,2],['天雷降臨','麻痺を伴う大落雷',3,6,3]]},
'大地':{color:'#a98455',icon:'🪨',weak:'雷電',skills:[['岩肌','防御力上昇',1,1,1],['岩肌・強化','防御と反撃を強化',2,4,2],['大地の怒り','地割れ全体攻撃',3,6,3]]}};
Object.assign(elementInfo,mvElements);
const mvOldFresh=fresh;
function mvNormalize(s){let f=mvOldFresh();let z={...f,...s};z.gold=Number(z.gold??f.gold);z.gems=Number(z.gems??f.gems);z.xp=Number(z.xp||0);z.level=Number(z.level||1);z.dragons=(z.dragons||f.dragons).map(d=>({...d,level:Number(d.level||1),xp:Number(d.xp||0),hp:Number(d.hp??(spec(d.species).hp+(d.level-1)*12)),elements:d.elements||[spec(d.species).element],colors:d.colors||null,shape:d.shape||(['cinder','bloom','terra','mossback'].includes(d.species)?'Toughest':(['thorn','quartz'].includes(d.species)?'Crawling':'Winged'))}));z.eggs=z.eggs||[];z.objects=z.objects||f.objects;z.positions=z.positions||{};z.unlocked=Array.from(new Set([...(z.unlocked||f.unlocked)]));z.skills=z.skills||{};z.skillNodes=z.skillNodes||{};z.party=z.party||z.dragons.slice(0,3).map(d=>d.uid);z.stage=Number(z.stage||1);z.construction=z.construction||[];z.grid=z.grid||{width:8,height:6,extra:0};z.habitatLevel=Number(z.habitatLevel||1);return z}
state=mvNormalize(state);
function dragonSVG(d,uid='d'){const s=spec(d.species),id=s.id;return `<div class="dragon-rig species-${id} shape-${String(d.shape||'Winged').toLowerCase()}" aria-label="${esc(s.name)}"><img class="part-wing left" src="assets/dragons/${id}_wing.png"><img class="part-wing right" src="assets/dragons/${id}_wing.png"><img class="part-tail" src="assets/dragons/${id}_tail.png"><img class="part-body" src="assets/dragons/${id}_body.png"><img class="part-head" src="assets/dragons/${id}_head.png"><img class="species-ornament" src="assets/dragons/${id}_ornament.png" alt=""></div>`}
function mvXP(amount,reason='経験値'){amount=Number(amount);if(!Number.isFinite(amount)||amount<=0)return;state.xp=Number((state.xp+amount).toFixed(2));let need=100+state.level*75;let leveled=0;while(state.xp>=need){state.xp=Number((state.xp-need).toFixed(2));state.level++;leveled++;need=100+state.level*75}if(leveled)toast(`プレイヤーLv.${state.level}！ ${reason}で成長`);renderWallet()}
function addGold(n){state.gold=new Decimal(state.gold).plus(n).toNumber();renderWallet()}
function save(silent=false){if(window.mv9StorageReady===false)return Promise.resolve(false);mvSaveEnabled=true;state.lastTick=Date.now();try{mvWrite(state).then(()=>{if(!silent)toast('島の状態を保存しました')}).catch(e=>{console.error('Save failed',e);try{localStorage.setItem('dragonIslandSave',JSON.stringify(state))}catch(_){}if(!silent)toast('保存できませんでした。ブラウザの保存設定を確認してください')})}catch(e){console.error('Save failed',e);try{localStorage.setItem('dragonIslandSave',JSON.stringify(state))}catch(_){}if(!silent)toast('保存できませんでした')}}
async function mvLoad(){try{const stored=await mvRead();if(stored){state=mvNormalize(stored)}else{const legacy=localStorage.getItem('dragonIslandSave');if(legacy){state=mvNormalize(JSON.parse(legacy));try{await mvWrite(state)}catch(_){} } }renderAll();renderBattle();renderSkills()}catch(e){console.error('Load failed',e);try{const legacy=localStorage.getItem('dragonIslandSave');if(legacy)state=mvNormalize(JSON.parse(legacy))}catch(_){}renderAll();renderBattle();renderSkills()}}
async function mvDeleteSave(){if(!confirm('Medievalvilleのセーブデータを完全に削除しますか？'))return;await mvDelete();localStorage.removeItem('dragonIslandSave');state=mvNormalize(fresh());selectedUid=null;battle=null;renderAll();mvSaveEnabled=false;toast('セーブデータを削除しました')}
function renderWallet(){ $('gold').textContent=Number(state.gold).toFixed(1);$('gems').textContent=state.gems;$('playerLevel').textContent=state.level;$('skillPoints').textContent=state.skillPoints;if($('skillPointLabel'))$('skillPointLabel').textContent=state.skillPoints;let xpNeed=100+state.level*75;let n=$('playerXp');if(n)n.textContent=`XP ${state.xp.toFixed(1)} / ${xpNeed}`}
function mvElementIcon(el){return mvElements[el]?.icon||'✦'}
function renderBattle(){const opts=state.dragons.map(d=>`<option value="${d.uid}">${spec(d.species).name} Lv.${d.level}</option>`).join('');['party1','party2','party3'].forEach((id,i)=>{let n=$(id);if(!n)return;n.innerHTML=opts;n.value=state.party[i]||state.dragons[i]?.uid||state.dragons[0]?.uid});let old=$('battleDragon');if(old)old.innerHTML=opts;let stage=$('stageSelect');if(stage)stage.value=String(state.stage||1)}
function advantage(a,b){const cycle=['業火','植物','清流','旋風','大地','雷電','ボイド'];return (a==='ボイド'&&b==='金剛')||(a==='金剛'&&b==='ボイド')||(cycle.indexOf(a)+1)%cycle.length===cycle.indexOf(b)}
function mvStageEnemy(stage){let idx=Math.min(species.length-1,(stage*2+state.wins)%species.length);let base=spec(species[idx].id);return {...base,hp:base.hp*(1+stage*.22),atk:base.atk*(1+stage*.19),element:base.element}}
function startBattle(){let ids=['party1','party2','party3'].map(id=>Number($(id)?.value)).filter(Boolean);ids=[...new Set(ids)].slice(0,3);if(!ids.length){toast('出場ドラゴンを選択してください');return}state.party=ids;state.stage=Number($('stageSelect')?.value||1);let team=ids.map(uid=>dragon(uid)).filter(Boolean);let enemy=mvStageEnemy(state.stage);let max=team.reduce((n,d)=>n+spec(d.species).hp+(d.level-1)*12,0);battle={team:team.map(d=>({uid:d.uid,max:spec(d.species).hp+(d.level-1)*12,hp:spec(d.species).hp+(d.level-1)*12})),active:0,enemy,enemyMax:enemy.hp,enemyHp:enemy.hp,enemyAtk:enemy.atk,done:false,turn:0,poison:0,shield:0,ai:state.stage};$('myFighter').innerHTML=team.map(d=>`<div class="battle-ally" data-ally="${d.uid}">${dragonSVG(d,'ally'+d.uid)}<b>${esc(spec(d.species).name)}</b><small class="ally-hp">HP ${Math.ceil(Math.min(spec(d.species).hp+(d.level-1)*12,spec(d.species).hp+(d.level-1)*12))}</small></div>`).join('');$('enemyFighter').innerHTML=dragonSVG({species:enemy.id},'enemy');$('enemyFighter').classList.add('battle-drop-target');$('myName').textContent=team.map(d=>spec(d.species).name).join(' / ');$('enemyName').textContent=`${enemy.name} · Stage ${state.stage}`;$('battleLog').textContent=`${team.length}匹のチームで ${enemy.name} に挑戦！ AI戦術レベル ${state.stage}`;$('attackBtn').disabled=false;renderBattleSkills();updateBattle()}
function updateBattle(){if(!battle)return;let my=battle.team.reduce((a,x)=>a+x.hp,0),max=battle.team.reduce((a,x)=>a+x.max,0);$('myHp').style.width=Math.max(0,my/max*100)+'%';$('enemyHp').style.width=Math.max(0,battle.enemyHp/battle.enemyMax*100)+'%';$('myHpText').textContent=`チームHP ${my.toFixed(1)} / ${max.toFixed(1)}`;document.querySelectorAll('.battle-ally').forEach(el=>{let x=battle.team.find(t=>t.uid===Number(el.dataset.ally));let h=el.querySelector('.ally-hp');if(x&&h)h.textContent=`HP ${x.hp.toFixed(1)} / ${x.max.toFixed(1)}`;el.classList.toggle('active-ally',!!x&&x.uid===battle.team[battle.active]?.uid)});$('enemyHpText').textContent=`HP ${Math.max(0,battle.enemyHp).toFixed(1)} / ${battle.enemyMax.toFixed(1)}`}
function renderBattleSkills(){
 const dock=$('battleSkillDock');if(!dock||!battle)return;
 const living=battle.team.filter(x=>x.hp>0);
 if(!living.length){dock.innerHTML='<b>チーム全員が戦闘不能です</b>';return;}
 const current=battle.team.find((x,i)=>i>=battle.active&&x.hp>0)||living[0];
 const d=dragon(current.uid),el=d?spec(d.species).element:'業火';
 const rank=Number(state.skillNodes?.[el]||0),skill=rank>0?(mvElements[el]?.skills||[])[Math.min(2,rank-1)]:null;
 dock.innerHTML=`<div class="drag-instruction">🐉 出場ドラゴンを敵へドラッグして通常攻撃。習得済みスキルもドラッグできます。</div><div class="battle-drag-team">${living.map(x=>{let dd=dragon(x.uid);return `<div class="battle-drag-token" draggable="true" data-uid="${x.uid}"><div class="token-art">${dragonSVG(dd,'drag'+x.uid)}</div><b>${esc(spec(dd.species).name)}</b><small>HP ${x.hp.toFixed(1)} / ${x.max.toFixed(1)}</small></div>`}).join('')}</div>${skill?`<div class="skill-token" draggable="true" data-element="${el}"><img src="assets/elements/${({'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','ボイド':'void'})[el]}.png" alt="${el}"><b>${skill[0]}</b><small>Lv.${rank}</small></div>`:`<small>スキル未習得：通常攻撃はドラッグで使用できます。</small>`}`;
 dock.querySelectorAll('[draggable=true]').forEach(token=>token.addEventListener('dragstart',e=>{const data=token.dataset.uid?{kind:'attack',uid:Number(token.dataset.uid)}:{kind:'skill',element:token.dataset.element};e.dataTransfer.setData('text/plain',JSON.stringify(data));e.dataTransfer.effectAllowed='copy'}));
 const target=$('enemyFighter');target.ondragover=e=>{if(!battle||battle.done)return;e.preventDefault();target.classList.add('drop-ready')};target.ondragleave=()=>target.classList.remove('drop-ready');target.ondrop=e=>{e.preventDefault();target.classList.remove('drop-ready');try{const v=JSON.parse(e.dataTransfer.getData('text/plain'));if(v.kind==='attack')battleTurn(false,null,v.uid);else if(v.kind==='skill')battleTurn(true,v.element)}catch(err){console.error('Battle drag payload error',err);toast('攻撃操作に失敗しました。もう一度ドラッグしてください')}};
}
function mvEnemyAI(){
 if(!battle||battle.done)return '敵AIは待機中。';
 const alive=battle.team.filter(x=>Number.isFinite(x.hp)&&x.hp>0);
 if(!alive.length)return '味方は全滅した。';
 const stage=Math.max(1,Math.min(20,Number(battle.ai)||1));
 const turn=Math.max(0,Number(battle.turn)||0);
 // Stage AI deliberately uses deterministic tactics; no external AI/API call is made.
 let pattern='通常攻撃';
 if(stage>=2&&turn%4===2)pattern='狙い撃ち';
 if(stage>=4&&turn%3===1)pattern='属性連携';
 if(stage>=6&&turn%5===4)pattern='重撃';
 let target=alive[(turn+stage)%alive.length];
 if(stage>=5){const weakest=alive.slice().sort((a,b)=>(a.hp/a.max)-(b.hp/b.max))[0];if(turn%2===0)target=weakest;}
 const targetD=dragon(target.uid),targetEl=targetD?spec(targetD.species).element:'大地';
 let multiplier=pattern==='重撃'?1.55:pattern==='属性連携'?1.22:pattern==='狙い撃ち'?1.12:1;
 let hit=Math.max(1,Number(battle.enemyAtk)||8)*multiplier;
 if(advantage(battle.enemy.element,targetEl))hit*=1.25;
 if(battle.shield>0){hit=Math.max(1,hit-battle.shield);battle.shield=0;}
 hit=Number(hit.toFixed(1));target.hp=Math.max(0,Number((target.hp-hit).toFixed(1)));
 const owner=targetD?spec(targetD.species).name:'ドラゴン';
 return `${battle.enemy.name}の戦術「${pattern}」！ ${owner}に ${hit.toFixed(1)} ダメージ。`;
}
function battleTurn(useSkill=false,element=null,forcedUid=null){if(!battle||battle.done)return;let active=forcedUid?battle.team.find(x=>x.uid===Number(forcedUid)&&x.hp>0):(battle.team.find((x,i)=>i>=battle.active&&x.hp>0)||battle.team.find(x=>x.hp>0));if(!active){battle.done=true;return}let d=dragon(active.uid),s=spec(d.species),dmg=new Decimal(s.atk).plus((d.level-1)*2.75+Math.random()*5).toNumber(),msg='';if(advantage(s.element,battle.enemy.element))dmg*=1.5;if(useSkill){let el=element||s.element,rank=Number(state.skillNodes[el]||0);if(!rank){toast(`${el}のスキルを習得してください`);return}dmg*=1+rank*.18;msg=`${mvElementIcon(el)} ${el}スキル発動！ `;if(el==='清流')active.hp=Math.min(active.max,active.hp+20*rank);if(el==='植物'||el==='業火')battle.poison=2+rank;if(el==='大地')battle.shield=rank*4;if(el==='雷電'&&battle.ai>2)battle.enemyAtk*=.8;if(el==='旋風')battle.enemyHp-=dmg*.2}battle.enemyHp=Number((battle.enemyHp-dmg).toFixed(1));if(battle.poison>0&&battle.enemyHp>0){battle.enemyHp-=6.5;battle.poison--}if(battle.enemyHp<=0){battle.enemyHp=0;battle.done=true;battle.team.forEach(x=>{let owner=dragon(x.uid);if(owner)owner.hp=Number(x.hp.toFixed(1))});state.wins++;state.gold=new Decimal(state.gold).plus(150+state.stage*35).toNumber();state.skillPoints+=1+Math.floor(state.stage/3);mvXP(65+state.stage*20,'ステージ勝利');state.stage=Math.min(6,state.stage+1);$('battleLog').textContent=`勝利！ ${msg}${dmg.toFixed(1)} ダメージ。報酬と経験値を獲得！`; $('attackBtn').disabled=true;renderAll();updateBattle();save(true);return}battle.turn++;let ai=mvEnemyAI();battle.active=(battle.active+1)%battle.team.length;while(battle.team[battle.active]&&battle.team[battle.active].hp<=0)battle.active=(battle.active+1)%battle.team.length;if(battle.team.every(x=>x.hp<=0)){battle.done=true;$('attackBtn').disabled=true;battle.team.forEach(x=>{let owner=dragon(x.uid);if(owner)owner.hp=0})}$('battleLog').textContent=`${msg}${s.name}が ${dmg.toFixed(1)} ダメージ！
${ai||''}${battle.done?'\n敗北…ドラゴンを育成して再挑戦！':''}`;updateBattle();battle.team.forEach(x=>{let owner=dragon(x.uid);if(owner)owner.hp=Math.max(0,Number(x.hp.toFixed(1)))});renderBattleSkills();save(true)}
function renderSkills(){let host=$('skillTrees');if(!host)return;host.innerHTML=Object.entries(mvElements).map(([el,data])=>{let rank=Number(state.skillNodes[el]||0),building=state.objects.filter(o=>o.type==='building'&&(!o.readyAt||o.readyAt<=Date.now())).reduce((m,o)=>Math.max(m,Number(o.level||1)),0);return `<section class="skill-tree"><h3 style="color:${data.color}">${data.icon} ${el}属スキル分岐</h3><div class="skill-branch">${data.skills.map((sk,i)=>{let learned=rank>=i+1,needLv=[1,4,8][i],needBuild=[1,2,3][i],req=i===0||rank>=i,ok=state.level>=needLv&&building>=needBuild&&req&&state.skillPoints>=sk[2];return `<article class="skill-node ${learned?'learned':''} ${ok?'':'locked'}"><b>${learned?'✓ ':''}${sk[0]}</b><small>${sk[1]}</small><span class="skill-req">必要：プレイヤーLv.${needLv} · 建物Lv.${needBuild} · ${sk[2]}pt</span><button data-mvskill="${el}" data-rank="${i+1}" ${learned||!ok?'disabled':''}>${learned?'習得済み':'習得する'}</button></article>`}).join('')}</div></section>`}).join('');host.querySelectorAll('[data-mvskill]').forEach(btn=>btn.onclick=()=>{let el=btn.dataset.mvskill,r=Number(btn.dataset.rank);if(Number(state.skillNodes[el]||0)!==r-1)return;state.skillNodes[el]=r;state.skillPoints-=mvElements[el].skills[r-1][2];mvXP(15,'スキル研究');renderAll();save(true);toast(`${el}のスキル「${mvElements[el].skills[r-1][0]}」を習得！`)})}
function renderBuild(){const now=Date.now();$('buildToolbar').innerHTML=buildings.map((b,i)=>`<button class="build-item" data-build="${i}" ${state.gold<b.cost?'disabled':''}><span>${b.icon}</span><span><b>${b.kind}</b><br><small>🪙 ${b.cost} · 建築 ${Math.round((b.time||45000)/1000)}秒</small></span></button>`).join('');$('buildToolbar').querySelectorAll('[data-build]').forEach(btn=>btn.onclick=()=>{let b=buildings[+btn.dataset.build];if(state.gold<b.cost)return;state.gold-=b.cost;let duration=b.time||45000;state.objects.push({id:'b'+Date.now(),type:'building',kind:b.kind,icon:b.icon,x:45+Math.random()*12,y:35+Math.random()*30,level:1,completed:false,readyAt:Date.now()+duration,finishAt:Date.now()+duration});mvXP(20,'建築作業');renderAll();save(true);toast(`${b.kind}の建築開始！ ${formatTime(duration)}後に完成`)});$('buildToolbar').insertAdjacentHTML('beforeend',`<button class="build-item" id="upgradeBuilding" ${state.gold<500?'disabled':''}>⬆️ <span><b>建物アップグレード</b><br><small>🪙 500 · 90秒</small></span></button>`);$('upgradeBuilding').onclick=()=>{let b=state.objects.filter(o=>o.type==='building'&&(!o.readyAt||o.readyAt<=Date.now())).sort((a,b)=>(b.level||1)-(a.level||1))[0];if(!b||state.gold<500){toast('完成済みの建物かゴールドが必要です');return}state.gold-=500;let next=(b.level||1)+1;b.readyAt=Date.now()+90000;b.finishAt=b.readyAt;b.completed=false;b.upgradeTo=next;mvXP(35,'建物強化');save(true);renderAll();toast(`${b.kind} Lv.${next}への強化を開始（90秒）`)}}
function renderIsland(){let objects=[];state.dragons.forEach((d,i)=>{let p=state.positions['d'+d.uid]||{x:35+(i%4)*10,y:77-Math.floor(i/4)*12};objects.push(`<div class="island-object dragon-object" data-object="d${d.uid}" style="left:${p.x}%;top:${p.y}%" title="${esc(spec(d.species).name)}">${dragonSVG(d,'island'+d.uid)}</div>`)});state.objects.forEach(o=>{let done=!o.readyAt||o.readyAt<=Date.now();objects.push(`<div class="island-object building-object ${done?'':'constructing'}" data-object="${esc(o.id)}" style="left:${o.x}%;top:${o.y}%" title="${esc(o.kind)}"><span>${o.icon}</span><small class="building-label">${esc(o.kind)} Lv.${o.level||1}</small>${done?'':`<small class="build-clock">${formatTime(o.readyAt-Date.now())}</small>`}</div>`)});$('islandObjects').style.setProperty('--grid-cols',Number(state.grid?.width||8));$('islandObjects').style.setProperty('--grid-rows',Number(state.grid?.height||6));$('islandObjects').innerHTML=objects.join('');$('islandObjects').querySelectorAll('.island-object').forEach(el=>{el.addEventListener('pointerdown',startDrag);el.addEventListener('click',()=>{if(el.dataset.object.startsWith('d')){openTab('dragons');selectDragon(el.dataset.object.slice(1))}})})}
function feed(uid){let d=dragon(uid);if(!d||state.gold<25){toast('ゴールドが足りません');return}state.gold-=25;d.xp=Number((d.xp+32.5).toFixed(1));let need=d.level*55;if(d.xp>=need){d.xp-=need;d.level++;mvXP(30,'ドラゴン育成');toast(`${spec(d.species).name}がLv.${d.level}に成長！`)}else{mvXP(8,'エサやり');toast('エサを与えました')}renderAll();save(true)}
function breed(){let a=dragon($('parentA').value),b=dragon($('parentB').value);if(!a||!b||a.uid===b.uid){toast('異なる2匹を選択してください');return}if(state.gold<100){toast('ゴールドが足りません');return}state.gold-=100;let sa=spec(a.species),sb=spec(b.species),pool=species.filter(s=>[sa.element,sb.element].includes(s.element));let child=pool[Math.floor(Math.random()*pool.length)]||sa;let inherited=[...new Set([...(a.elements||[sa.element]),...(b.elements||[sb.element]),child.element])].slice(0,3);let duration=Math.round((sa.breed+sb.breed)/2*(sa.element===sb.element?.85:1.25));let id=Date.now()+Math.floor(Math.random()*999);state.eggs.push({id,species:child.id,elements:inherited,readyAt:Date.now()+duration,duration});mvXP(18,'繁殖研究');toast(`${child.name}の卵。最大3属性を遺伝。孵化まで ${formatTime(duration)}`);renderAll();save(true)}
function hatch(id){let e=state.eggs.find(x=>String(x.id)===String(id));if(!e||e.readyAt>Date.now())return;let s=spec(e.species);state.dragons.push({uid:state.nextUid++,species:e.species,level:1,xp:0,hp:s.hp,shape:'Winged',colors:null,elements:e.elements||[s.element]});if(!state.discovered.includes(e.species))state.discovered.push(e.species);state.eggs=state.eggs.filter(x=>x.id!==e.id);mvXP(35,'孵化');toast(`${s.name}が誕生！`);renderAll();save(true)}
function collect(){let n=state.dragons.reduce((a,d)=>a+spec(d.species).rate*d.level*20,0);addGold(n);mvXP(5,'ゴールド回収');toast(`${n.toFixed(1)}ゴールドを回収`);renderBuild();save(true)}
function renderDetail(){let d=dragon(selectedUid);if(!d)return;let s=spec(d.species),c=d.colors||s.colors,need=d.level*55;$('dragonDetail').className='detail';$('dragonDetail').innerHTML=`<div class="detail-row"><div class="detail-emoji">${dragonSVG(d,'detail'+d.uid)}</div><div class="detail-info"><h3>${s.name} <small>Lv.${d.level}</small></h3><p>${(d.elements||[s.element]).map(e=>mvElementIcon(e)+' '+e).join(' / ')}属 · ${s.desc}</p><p>HP ${(s.hp+(d.level-1)*12).toFixed(1)} · 攻撃 ${(s.atk+(d.level-1)*2.75).toFixed(1)} · 経験値 ${Number(d.xp).toFixed(1)}/${need}</p></div></div><div class="detail-actions"><button id="feedBtn">🍎 エサを与える（🪙 25）</button></div><div class="texture-title">ドラゴンの形態</div><div class="texture-title">部位別PNGテクスチャ（個体固有）</div><div class="part-editor"><span>体・鱗：${s.id}_body.png</span><span>翼膜：${s.id}_wing.png</span><span>尾：${s.id}_tail.png</span><span>頭・角：${s.id}_head.png</span></div>`;$('feedBtn').onclick=()=>feed(d.uid);$('dragonDetail').querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{d.shape=b.dataset.shape;renderDragons();save(true)});}
function renderDragons(){ $('dragonCount').textContent=`${state.dragons.length} 匹`;if(selectedUid&&!dragon(selectedUid))selectedUid=null;$('dragonList').innerHTML=state.dragons.map(d=>{let s=spec(d.species);return `<div class="dragon-card ${selectedUid===d.uid?'selected':''}" data-uid="${d.uid}"><div class="dragon-art">${dragonSVG(d,'card'+d.uid)}</div><b>${s.name}</b><small>HP ${Number(d.hp??s.hp).toFixed(1)} · ${esc(d.shape||'Winged')} · ${(d.elements||[s.element]).map(e=>`<img class="element-mini" src="assets/elements/${({'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','ボイド':'void'})[e]}.png" alt="${e}">${e}`).join(' ')} · Lv.${d.level}</small></div>`}).join('');$('dragonList').querySelectorAll('[data-uid]').forEach(el=>el.onclick=()=>selectDragon(el.dataset.uid));if(selectedUid)renderDetail();else $('dragonDetail').innerHTML='ドラゴンを選択してください。'}
function renderBook(){$('bookCount').textContent=`発見 ${state.discovered.length} / ${species.length}`;$('bookGrid').innerHTML=species.map(s=>{let found=state.discovered.includes(s.id);return `<div class="book-item ${found?'':'locked'}"><div class="dragon-art">${found?dragonSVG({species:s.id},'book'+s.id):'❔'}</div><b>${found?s.name:'？？？'}</b><small>${found?s.element+'属':'未発見'}</small></div>`}).join('')}

// Medievalville island grid / habitat capacity economy.
function mvHabitatCapacity(){return 3+Math.max(0,state.habitatLevel-1)*2+state.objects.filter(o=>o.type==='building'&&o.kind.includes('巣')&&(!o.readyAt||o.readyAt<=Date.now())).length*2;}
function mvGridCost(){return Math.round(500*Math.pow(1.7,Number(state.grid?.extra||0)));}
function mvExpandGrid(){let cost=mvGridCost();if(state.gold<cost){toast(`新しい区画には ${cost} ゴールド必要です`);return;}state.gold-=cost;state.grid.extra++;state.grid.width+=2;state.grid.height+=1;toast(`島の区画を拡張！ ${state.grid.width}×${state.grid.height} マス`);renderAll();save(true);}
function mvUpgradeHabitat(){let next=state.habitatLevel+1,needLevel=next*3,cost=350*next*next;if(state.level<needLevel){toast(`プレイヤーLv.${needLevel}でアップグレード解放`);return;}if(state.gold<cost){toast(`アップグレードには ${cost} ゴールド必要です`);return;}state.gold-=cost;state.habitatLevel=next;state.objects.push({id:'hab-up-'+Date.now(),type:'building',kind:'竜の居住棟 Lv.'+next,icon:'🏘️',level:next,x:52,y:52,readyAt:Date.now()+45000,completed:false});toast(`居住棟Lv.${next}の工事開始（45秒）`);renderAll();save(true);}
function mvRefreshIslandEconomy(){let cap=mvHabitatCapacity(),count=state.dragons.length;let el=$('islandEconomy');if(el)el.innerHTML=`<div class="economy-pill">🐉 居住数 <b>${count} / ${cap}</b></div><div class="economy-pill">▦ 区画 <b>${state.grid.width} × ${state.grid.height} マス</b></div><div class="economy-pill">🏘️ 居住棟 Lv.${state.habitatLevel}</div><button id="expandIsland" class="build-item">＋ 区画拡張 🪙 ${mvGridCost()}</button><button id="upgradeHabitat" class="build-item">🏘️ 居住棟アップグレード</button>`;if($('expandIsland'))$('expandIsland').onclick=mvExpandGrid;if($('upgradeHabitat'))$('upgradeHabitat').onclick=mvUpgradeHabitat;}

function renderAll(){mvHouseDefs().forEach(h=>mvHouseFor(h.element));renderWallet();mvRefreshIslandEconomy();renderIsland();renderBuild();renderHabitatCards();renderDragons();renderBreed();renderBattle();renderSkills();renderBook()}
// new unlocks: stage progression makes the other six dragons discoverable
function mvUnlocks(){let thresholds=[2,3,4,5,6,7];mvExtra.forEach((s,i)=>{if(state.wins>=thresholds[i]&&!state.discovered.includes(s.id)){state.discovered.push(s.id);state.dragons.length<mvHabitatCapacity()&&state.dragons.push({uid:state.nextUid++,species:s.id,level:1,xp:0,hp:s.hp,shape:s.shapeType||'Winged',colors:null,elements:[s.element]});toast(`${s.name}を発見！`)}})}
const mvOldBattleTurn=battleTurn;
const mvOriginalTurn=battleTurn;
const mvPrevStart=startBattle;
const mvOriginalSetInterval=setInterval;
$('saveBtn').onclick=()=>save();$('loadBtn').onclick=()=>mvLoad();$('deleteSaveBtn').onclick=()=>mvDeleteSave();$('attackBtn').onclick=()=>battleTurn(false);
const mvOldRenderWallet=renderWallet;
// Add player XP readout and stage unlocks to successful battle rewards via save-state observer.
const mvOriginalHatch=hatch;
// Construction completion, passive income and timed eggs persist across reloads.
setInterval(()=>{let now=Date.now(),changed=false;state.objects.forEach(o=>{if(o.readyAt&&o.readyAt<=now&&!o.completed){o.completed=true;if(o.upgradeTo){o.level=o.upgradeTo;delete o.upgradeTo}mvXP(35,'建築完成');toast(`${o.kind} Lv.${o.level||1}が完成！`);changed=true}let node=document.querySelector(`[data-object=\"${o.id}\"] .build-clock`);if(node)node.textContent=formatTime(o.readyAt-now)});if(changed){renderAll();save(true)}},1000);
// Override victory handler wrapper to award discoveries on later stage clears.
const mvBattleTurnCore=battleTurn;
battleTurn=function(useSkill=false,element=null,forcedUid=null,targetIndex=0){let before=state.wins;mvBattleTurnCore(useSkill,element,forcedUid,targetIndex);if(state.wins>before){mvUnlocks();renderAll();save(true)}};
// Skill icon drop target is re-bound when a battle starts.
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&battle&&!battle.done)toast('バトル中です')});
// Load the IndexedDB save after the UI has mounted.


/* ================= MEDIEVALVILLE BUILD 2 ================= */
function mvHouseDefs(){return [
 {element:'業火',name:'熔炉竜舎',icon:'🔥',cost:260,rate:5,time:90000},
 {element:'清流',name:'水晶の水庭',icon:'💧',cost:320,rate:6,time:110000},
 {element:'植物',name:'花蔦の温室',icon:'🌿',cost:350,rate:6,time:120000},
 {element:'旋風',name:'風見の巣塔',icon:'🌪️',cost:480,rate:8,time:150000},
 {element:'雷電',name:'雷晶の尖塔',icon:'⚡',cost:560,rate:9,time:180000},
 {element:'大地',name:'岩盤の洞居',icon:'🪨',cost:620,rate:10,time:210000}
]}
function mvTempleDefs(){return [
 {element:'業火',name:'業火神殿',icon:'🏛️',cost:1800,need:7,req:'業火の竜 Lv.5以上を3体',check:()=>state.dragons.filter(d=>d.level>=5&&(d.elements||[spec(d.species).element]).includes('業火')).length>=3},
 {element:'清流',name:'清流神殿',icon:'⛲',cost:2100,need:7,req:'清流の竜 Lv.5以上を3体',check:()=>state.dragons.filter(d=>d.level>=5&&(d.elements||[spec(d.species).element]).includes('清流')).length>=3},
 {element:'植物',name:'植物神殿',icon:'🌳',cost:2300,need:7,req:'植物の竜 Lv.5以上を3体',check:()=>state.dragons.filter(d=>d.level>=5&&(d.elements||[spec(d.species).element]).includes('植物')).length>=3},
 {element:'旋風',name:'旋風神殿',icon:'🌀',cost:2800,need:7,req:'旋風の竜 Lv.5以上を3体',check:()=>state.dragons.filter(d=>d.level>=5&&(d.elements||[spec(d.species).element]).includes('旋風')).length>=3},
 {element:'雷電',name:'雷電神殿',icon:'⚡',cost:3200,need:7,req:'雷電の竜 Lv.5以上を3体',check:()=>state.dragons.filter(d=>d.level>=5&&(d.elements||[spec(d.species).element]).includes('雷電')).length>=3},
 {element:'大地',name:'大地神殿',icon:'⛰️',cost:3600,need:7,req:'大地の竜 Lv.5以上を3体',check:()=>state.dragons.filter(d=>d.level>=5&&(d.elements||[spec(d.species).element]).includes('大地')).length>=3}
]}
function mvHouseFor(el){const legacy={'業火':'火山の巣','清流':'水晶池','植物':'古樹'};state.objects.forEach(o=>{if(!o.houseElement&&legacy[el]===o.kind){o.houseElement=el;o.type='house';o.level=o.level||1;state.houseLevels=state.houseLevels||{};state.houseLevels[el]=Math.max(1,state.houseLevels[el]||0)}});return state.objects.find(o=>o.houseElement===el&&o.type==='house'&&(!o.readyAt||o.readyAt<=Date.now()))}
function mvBuildHouse(el){let h=mvHouseDefs().find(x=>x.element===el),lv=state.houseLevels?.[el]||0,cost=Math.round(h.cost*Math.pow(1.72,lv));if(state.level<lv*2+1){toast(`プレイヤーLv.${lv*2+1}が必要です`);return}if(state.gold<cost){toast(`${cost}コイン必要です`);return}state.gold-=cost;state.houseLevels=state.houseLevels||{};state.houseLevels[el]=lv+1;let dur=h.time*(lv+1);let o=state.objects.find(x=>x.type==='house'&&x.houseElement===el);if(!o){o={id:'house-'+el+'-'+Date.now(),type:'house',kind:h.name,icon:h.icon,houseElement:el,level:lv+1,x:12+Math.random()*75,y:36+Math.random()*45};state.objects.push(o)}o.level=lv+1;o.readyAt=Date.now()+dur;o.completed=false;renderAll();save(true);toast(`${h.name} Lv.${lv+1} 建築開始・${formatTime(dur)}`)}
function mvBuildTemple(el){let t=mvTempleDefs().find(x=>x.element===el),old=state.temples?.[el]||0;if(state.level<t.need+old*3){toast(`プレイヤーLv.${t.need+old*3}が必要です`);return}let requiredCount=3+old*2,requiredDragonLevel=5+old*2;let eligible=state.dragons.filter(d=>d.level>=requiredDragonLevel&&(d.elements||[spec(d.species).element]).includes(el)).length;if(eligible<requiredCount){toast(`${el}属性ドラゴン Lv.${requiredDragonLevel}以上が${requiredCount}体必要です（現在 ${eligible}体）`);return}let cost=Math.round(t.cost*Math.pow(2.15,old));if(state.gold<cost){toast(`${cost}コイン必要です`);return}state.gold-=cost;state.temples=state.temples||{};state.temples[el]=old+1;let dur=240000*(old+1);let temple=state.objects.find(o=>o.type==='temple'&&o.houseElement===el);if(!temple){temple={id:'temple-'+el+'-'+Date.now(),type:'temple',kind:t.name,icon:t.icon,houseElement:el,x:20+Math.random()*60,y:35+Math.random()*42};state.objects.push(temple)}temple.level=old+1;temple.readyAt=Date.now()+dur;temple.completed=false;renderAll();save(true);toast(`${t.name} Lv.${old+1} 建築開始（${formatTime(dur)}）`)}
function mvBuildPanel(){let host=$('habitatCards');if(!host)return;host.innerHTML='<h3 class="build-section-title">属性ハウス — ドラゴンの居住施設</h3><div class="house-grid">'+mvHouseDefs().map(h=>{let lv=state.houseLevels?.[h.element]||0,cost=Math.round(h.cost*Math.pow(1.72,lv));let housed=state.dragons.filter(d=>(d.elements||[spec(d.species).element]).includes(h.element)).length;return `<article class="house-card house-${({'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','金剛':'adamant','ボイド':'void'})[h.element]}"><div class="house-art"><img src="assets/houses/${({'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','金剛':'adamant','ボイド':'void'})[h.element]}-house.jpg" alt="${h.element}の属性ハウス"><span>${h.icon}</span></div><b>${h.name}</b><small>${h.element}属性 · Lv.${lv} · ${housed}体が入居</small><p>居住施設 · 毎分ゴールド自動収入</p><button data-house="${h.element}">建築 / 強化 🪙 ${cost}</button></article>`}).join('')+'</div><h3 class="build-section-title">属性神殿 — 属性の研究と上位解放</h3><div class="temple-grid">'+mvTempleDefs().map(t=>{let lv=state.temples?.[t.element]||0,cost=Math.round(t.cost*Math.pow(2.15,lv));return `<article class="temple-card"><div class="temple-art temple-${({'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','金剛':'adamant','ボイド':'void'})[t.element]}"></div><b>${t.icon} ${t.name}</b><small>Lv.${lv} · 解放条件：プレイヤーLv.${t.need+lv*3}</small><p>${t.req}</p><button data-temple="${t.element}">神殿を強化 🪙 ${cost}</button></article>`}).join('')+'</div>';
host.querySelectorAll('[data-house]').forEach(b=>b.onclick=()=>mvBuildHouse(b.dataset.house));host.querySelectorAll('[data-temple]').forEach(b=>b.onclick=()=>mvBuildTemple(b.dataset.temple))}
function renderHabitatCards(){mvBuildPanel()}
function renderIsland(){let html=[];state.objects.forEach(o=>{let done=!o.readyAt||o.readyAt<=Date.now();html.push(`<div class="island-object building-object ${o.type==='house'?'house-object':''} ${o.type==='temple'?'temple-object':''} ${done?'':'constructing'}" data-object="${esc(o.id)}" style="left:${o.x}%;top:${o.y}%"><div class="building-texture ${o.type} house-${({'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','ボイド':'void'})[o.houseElement]||''}"><span>${o.icon}</span><i></i><i></i><i></i></div><small class="building-label">${esc(o.kind)} Lv.${o.level||1}</small>${done?'':`<small class="build-clock">${formatTime(o.readyAt-Date.now())}</small>`}</div>`)});state.dragons.forEach((d,i)=>{let el=(d.elements||[spec(d.species).element])[0],house=mvHouseFor(el);let p=state.positions['d'+d.uid]||{x:30+(i%5)*9,y:72-Math.floor(i/5)*11};if(house){p={x:house.x+(i%2?2:-2),y:house.y+5};}html.push(`<div class="island-object dragon-object ${house?'inside-house':''}" data-object="d${d.uid}" style="left:${p.x}%;top:${p.y}%" title="${esc(spec(d.species).name)}">${dragonSVG(d,'island2'+d.uid)}<small>${esc(spec(d.species).name)}</small></div>`)});$('islandObjects').innerHTML=html.join('');$('islandObjects').querySelectorAll('.island-object').forEach(el=>{el.addEventListener('pointerdown',startDrag);el.addEventListener('click',()=>{if(el.dataset.object.startsWith('d')){openTab('dragons');selectDragon(el.dataset.object.slice(1))}})})}
function breed(){let a=dragon($('parentA').value),b=dragon($('parentB').value);if(!a||!b||a.uid===b.uid){toast('異なる親ドラゴンを選んでください');return}let el=spec(a.species).element,house=mvHouseFor(el);if(!house){toast(`${el}属性ハウスが完成していないため孵化できません。先にハウスを建ててください`);return}let cost=250+state.eggs.length*180;if(state.gold<cost){toast(`${cost}コイン必要です`);return}state.gold-=cost;let sa=spec(a.species),sb=spec(b.species),pool=species.filter(s=>[sa.element,sb.element].includes(s.element));let child=pool[Math.floor(Math.random()*pool.length)]||sa;let duration=Math.max(240000,Math.round((sa.breed+sb.breed)/2*2.1));let id=Date.now()+Math.floor(Math.random()*999);state.eggs.push({id,species:child.id,elements:[...new Set([sa.element,sb.element,child.element])].slice(0,3),readyAt:Date.now()+duration,duration});mvXP(25,'繁殖');renderAll();save(true);toast(`${child.name}の卵。孵化まで ${formatTime(duration)}`)}
function hatch(id){let e=state.eggs.find(x=>String(x.id)===String(id));if(!e||e.readyAt>Date.now())return;let s=spec(e.species),el=s.element;if(!mvHouseFor(el)){toast(`${el}属性ハウスが必要です`);return}let house=mvHouseFor(el);let count=state.dragons.filter(d=>(d.elements||[spec(d.species).element]).includes(el)).length;if(count>=2+(house.level||1)*2){toast(`${house.kind}の定員です。ハウスを強化してください`);return}state.dragons.push({uid:state.nextUid++,species:e.species,level:1,xp:0,hp:s.hp,shape:s.shapeType||'Winged',elements:e.elements||[el],houseId:house.id});state.discovered.push(...(!state.discovered.includes(e.species)?[e.species]:[]));state.eggs=state.eggs.filter(x=>x.id!==e.id);mvXP(40,'孵化');renderAll();save(true);toast(`${s.name}が${house.kind}に入居しました！`)}
function collect(){let n=0;mvHouseDefs().forEach(h=>{let lv=state.houseLevels?.[h.element]||0,house=state.objects.find(o=>o.type==='house'&&o.houseElement===h.element&&(!o.readyAt||o.readyAt<=Date.now()));if(lv>0&&house)n+=h.rate*lv*60});addGold(n);mvXP(8,'ハウス収益');toast(`${n}コインを回収しました`);renderWallet();save(true)}
function feed(uid){let d=dragon(uid);if(!d)return;let cost=Math.round(45*Math.pow(1.28,d.level-1));if(state.gold<cost){toast(`${cost}コイン必要です`);return}state.gold-=cost;d.xp+=Math.max(20,d.level*17);let need=Math.round(100*Math.pow(d.level,1.55));if(d.xp>=need){d.xp-=need;d.level++;toast(`${spec(d.species).name} Lv.${d.level}！ 個体のみ強化`)}else toast(`育成経験値 +${Math.max(20,d.level*17)}（次Lvまで ${Math.max(0,need-d.xp).toFixed(0)}）`);renderAll();save(true)}
function renderDetail(){let d=dragon(selectedUid);if(!d)return;let s=spec(d.species),need=Math.round(100*Math.pow(d.level,1.55));$('dragonDetail').className='detail';$('dragonDetail').innerHTML=`<div class="detail-row"><div class="detail-emoji">${dragonSVG(d,'detailb2'+d.uid)}</div><div class="detail-info"><h3>${s.name} <small>Lv.${d.level} · ${d.shape||'Winged'}</small></h3><p>${(d.elements||[s.element]).join(' / ')}属性 · ${s.desc}</p><p>HP ${s.hp+(d.level-1)*15} · 攻撃 ${(s.atk+(d.level-1)*3).toFixed(1)} · 個体経験値 ${d.xp}/${need}</p></div></div><div class="detail-actions"><button id="feedBtn">🍎 育成する（個体のみ強化）</button></div><p class="detail-note">Winged / Toughest / Crawling は種族ではなく体型です。シルヴァもWingedなど自由に選択できます。</p>`;$('feedBtn').onclick=()=>feed(d.uid);$('dragonDetail').querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{d.shape=b.dataset.shape;renderDragons();save(true)})}
function renderDragons(){ $('dragonCount').textContent=`${state.dragons.length} 匹`;if(selectedUid&&!dragon(selectedUid))selectedUid=null;$('dragonList').innerHTML=state.dragons.map(d=>{let s=spec(d.species);return `<div class="dragon-card ${selectedUid===d.uid?'selected':''}" data-uid="${d.uid}"><div class="dragon-art">${dragonSVG(d,'cardb2'+d.uid)}</div><b>${s.name}</b><small>HP ${d.hp??s.hp} · ${d.shape||'Winged'} · Lv.${d.level} · ${(d.elements||[s.element]).join('/')}</small></div>`}).join('');$('dragonList').querySelectorAll('[data-uid]').forEach(el=>el.onclick=()=>selectDragon(el.dataset.uid));if(selectedUid)renderDetail();else $('dragonDetail').innerHTML='ドラゴンを選択してください。'}
function renderSkills(){let host=$('skillTrees');if(!host)return;let names=['基礎属性制御','鱗の共鳴','属性ブレス','守護の紋章','俊敏な翼','古代の咆哮','元素連鎖','竜脈解放','神殿共鳴','究極属性'];host.innerHTML=state.dragons.map(d=>{let el=spec(d.species).element,nodes=d.skillNodes?.[el]||0;return `<section class="skill-tree individual-tree"><h3>${mvElements[el].icon} ${spec(d.species).name}専用 · ${el}属性の枝</h3><small class="individual-caption">このドラゴンだけが強化されます。他のドラゴンには効果がありません。</small><div class="branch-scroll"><div class="branch-path">${names.map((n,i)=>{let req=2+i*2,cost=1+i,learned=nodes>i,ok=state.level>=req&&nodes===i&&state.skillPoints>=cost;return `<article class="branch-node ${learned?'learned':''}"><span class="branch-dot">${learned?'✓':i+1}</span><b>${n}</b><small>必要プレイヤーLv.${req} · ${cost}pt · 個体Lv.${Math.max(1,i+1)}</small><button data-dragon-skill="${d.uid}" data-rank="${i+1}" ${!ok||d.level<i+1?'disabled':''}>${learned?'習得済み':'習得'}</button></article>`}).join('')}</div></div></section>`}).join('');host.querySelectorAll('[data-dragon-skill]').forEach(b=>b.onclick=()=>{let d=dragon(b.dataset.dragonSkill),el=spec(d.species).element,i=Number(b.dataset.rank)-1,cost=i+1;if(!d.skillNodes)d.skillNodes={};if(state.level<2+i*2||d.level<i+1||Number(d.skillNodes[el]||0)!==i||state.skillPoints<cost)return;state.skillPoints-=cost;d.skillNodes[el]=i+1;renderAll();save(true);toast(`${spec(d.species).name}だけが「${names[i]}」を習得`)})}
function mvStageEnemies(stage){let offset=(stage*2+state.wins)%species.length;return [0,1,2].map((n)=>{let s=species[(offset+n*3)%species.length];let scale=1+stage*.28+n*.12;return {...s,hp:Math.round(s.hp*scale),atk:Math.round(s.atk*(1+stage*.18)),maxHp:Math.round(s.hp*scale),alive:true}})}
function startBattle(){let ids=['party1','party2','party3'].map(id=>Number($(id)?.value)).filter(Boolean);ids=[...new Set(ids)].slice(0,3);if(ids.length!==3){toast('3体のドラゴンを選択してください');return}state.party=ids;state.stage=Number($('stageSelect').value||1);let team=ids.map(uid=>dragon(uid)).filter(Boolean);if(team.length!==3)return;let enemies=mvStageEnemies(state.stage);battle={team:team.map(d=>({uid:d.uid,max:spec(d.species).hp+(d.level-1)*15,hp:spec(d.species).hp+(d.level-1)*15,acted:false})),enemies,enemyIndex:0,enemy:enemies[0],enemyMax:enemies[0].maxHp,enemyHp:enemies[0].hp,enemyAtk:enemies[0].atk,active:0,turn:1,done:false,poison:0,shield:0,ai:state.stage};$('myFighter').innerHTML=team.map(d=>`<div class="battle-ally">${dragonSVG(d,'team'+d.uid)}<b>${spec(d.species).name}</b><small class="ally-hp">HP ${spec(d.species).hp+(d.level-1)*15}</small></div>`).join('');$('enemyFighter').innerHTML=enemies.map((e,i)=>`<div class="enemy-slot" data-enemy="${i}"><div class="enemy-art">${dragonSVG({species:e.id,shape:e.shapeType||'Winged'},'enemy'+i)}</div><b>${e.name}</b><small>${e.element} · HP <span>${e.hp}</span>/${e.hp}</small><div class="enemy-mini-health"><i style="width:100%"></i></div></div>`).join('');$('myName').textContent='味方ドラゴン 3体';$('enemyName').textContent=`STAGE ${state.stage} · 敵軍 3体`;$('battleLog').textContent=`Stage ${state.stage}：敵3体が戦場に出現。味方ドラゴンの順番に属性を選んで敵へドラッグ！`;$('attackBtn').disabled=false;renderBattleSkills();updateBattle()}
function renderBattleSkills(){let dock=$('battleSkillDock');if(!dock||!battle)return;let living=battle.team.filter(x=>x.hp>0);dock.innerHTML='<div class="drag-instruction">各ドラゴンのターン：そのドラゴンの属性を敵にドラッグ。属性解放はドラゴンLvで決まります。</div><div class="battle-drag-team">'+living.map(x=>{let d=dragon(x.uid),el=spec(d.species).element,unlocked=[el,...(d.elements||[])].filter((v,i,a)=>a.indexOf(v)===i&&state.level>=({業火:1,清流:1,植物:1,旋風:4,雷電:7,大地:10,ボイド:10}[v]||99));return `<div class="turn-card ${x.acted?'acted':''}"><div class="token-art">${dragonSVG(d,'turn'+d.uid)}</div><b>${spec(d.species).name} · ${x.acted?'行動済':'待機'}</b><small>個体Lv.${d.level} / HP ${x.hp.toFixed(0)}</small><div class="element-drag-list">${unlocked.map(el=>`<div class="element-drag" draggable="true" data-uid="${x.uid}" data-element="${el}">${mvElementIcon(el)} ${el}</div>`).join('')||'<small>属性未解放</small>'}</div></div>`}).join('')+'</div>';dock.querySelectorAll('[draggable=true]').forEach(t=>t.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',JSON.stringify({uid:Number(t.dataset.uid),element:t.dataset.element}));e.dataTransfer.effectAllowed='copy'}));$('enemyFighter').querySelectorAll('.enemy-slot').forEach(slot=>{slot.ondragover=e=>{if(!battle.done)e.preventDefault()};slot.ondrop=e=>{e.preventDefault();try{let data=JSON.parse(e.dataTransfer.getData('text/plain'));battleTurn(true,data.element,data.uid,Number(slot.dataset.enemy))}catch{toast('属性ドラッグに失敗')}}})}
function updateBattle(){if(!battle)return;let my=battle.team.reduce((a,x)=>a+x.hp,0),max=battle.team.reduce((a,x)=>a+x.max,0);$('myHp').style.width=Math.max(0,my/max*100)+'%';$('myHpText').textContent=`味方HP ${my.toFixed(1)} / ${max.toFixed(1)}`;$('enemyHp').style.width=Math.max(0,battle.enemies.reduce((a,e)=>a+e.hp,0)/battle.enemies.reduce((a,e)=>a+e.maxHp,0)*100)+'%';$('enemyHpText').textContent=`敵軍残HP ${battle.enemies.reduce((a,e)=>a+e.hp,0)} / ${battle.enemies.reduce((a,e)=>a+e.maxHp,0)}`;document.querySelectorAll('.battle-ally').forEach((el,i)=>{let x=battle.team[i],h=el.querySelector('.ally-hp');if(h)h.textContent=`HP ${x.hp.toFixed(1)} / ${x.max.toFixed(1)}`});document.querySelectorAll('.enemy-slot').forEach((el,i)=>{let e=battle.enemies[i],h=el.querySelector('small span'),bar=el.querySelector('.enemy-mini-health i');if(h)h.textContent=Math.max(0,e.hp);if(bar)bar.style.width=Math.max(0,e.hp/e.maxHp*100)+'%' ;el.classList.toggle('defeated',e.hp<=0)})}
function battleTurn(useSkill=true,element=null,forcedUid=null,targetIndex=0){if(!battle||battle.done)return;let ally=battle.team.find(x=>x.uid===Number(forcedUid));if(!ally||ally.hp<=0||ally.acted){toast('そのドラゴンは今ターン行動できません');return}let d=dragon(ally.uid),base=spec(d.species),el=element||base.element,required=({業火:1,清流:1,植物:1,旋風:4,雷電:7,大地:10,ボイド:10}[el]||99);if(state.level<required){toast(`属性「${el}」はプレイヤーLv.${required}で解放`);return}let target=battle.enemies[targetIndex];if(!target||target.hp<=0){toast('その敵はすでに倒されています');return}let dmg=base.atk+(d.level-1)*3+Math.random()*5;if(advantage(el,target.element))dmg*=1.5;let rank=Number(d.skillNodes?.[el]||0);dmg*=1+rank*.045;target.hp=Math.max(0,target.hp-dmg);ally.acted=true;let fx=document.createElement('img');fx.src='assets/effects/attack-wave.gif';fx.className='attack-wave';$('enemyFighter').querySelector(`[data-enemy="${targetIndex}"]`)?.appendChild(fx);setTimeout(()=>fx.remove(),1300);let log=`${base.name}が ${mvElementIcon(el)}${el}属性で ${target.name} に ${dmg.toFixed(1)} ダメージ！`;
if(battle.enemies.every(e=>e.hp<=0)){battle.done=true;state.wins++;let reward=300+state.stage*125;state.gold+=reward;state.skillPoints+=2+Math.floor(state.stage/2);mvXP(100+state.stage*45,'ステージ勝利');mvUnlocks();$('battleLog').textContent=log+'\n敵3体を全滅！ 報酬 '+reward+'コイン';$('attackBtn').disabled=true;renderAll();save(true);return}
if(battle.team.every(x=>x.acted||x.hp<=0)){battle.team.forEach(x=>x.acted=false);battle.turn++;let alive=battle.team.filter(x=>x.hp>0);let t=alive[(battle.turn+battle.stage)%alive.length];let hit=battle.enemyAtk*(battle.turn%4===0?1.45:1);t.hp=Math.max(0,t.hp-hit);log+=`\n敵軍の反撃！ ${spec(dragon(t.uid).species).name}に ${hit.toFixed(1)} ダメージ。`;if(battle.team.every(x=>x.hp<=0)){battle.done=true;log+='\n敗北…個体を育成して再挑戦！';$('attackBtn').disabled=true}}
$('battleLog').textContent=log;updateBattle();renderBattleSkills();battle.team.forEach(x=>{let owner=dragon(x.uid);if(owner)owner.hp=x.hp});save(true)}
// Wide, immersive island-first layout and tabbed subpanels.
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('panel-'+b.dataset.tab).classList.add('active')}));
$('battleStart').onclick=startBattle;$('collectAll').onclick=()=>toast('完成した属性ハウスからゴールドが毎分自動で入ります。');
// Player levels unlock new combat attributes and 10-node individual elemental branches.
function renderAll(){mvHouseDefs().forEach(h=>mvHouseFor(h.element));renderWallet();mvRefreshIslandEconomy();renderIsland();renderBuild();renderHabitatCards();renderDragons();renderBreed();renderBattle();renderSkills();renderBook()}
// Passive house income every minute, based on completed levels.
setInterval(()=>{let income=0;mvHouseDefs().forEach(h=>{let lv=state.houseLevels?.[h.element]||0,house=state.objects.find(o=>o.type==='house'&&o.houseElement===h.element&&(!o.readyAt||o.readyAt<=Date.now()));if(lv&&house)income+=h.rate*lv});if(income){state.gold=Number((Number(state.gold)+income).toFixed(1));renderWallet();save(true);}},60000);
// Upgrade labels and stage range.
$('stageSelect').innerHTML=Array.from({length:20},(_,i)=>`<option value="${i+1}">STAGE ${i+1} · ${['草原','灰燼の谷','深海神殿','雷鳴の峰','古代巨石林'][i%5]}</option>`).join('');
// Startup is intentionally deferred until every Build 3 registry is initialized.

// ================= MEDIEVALVILLE BUILD 3 =================
// Species anatomy is intrinsic and cannot be edited by the player.
const MV3_BODY={ember:'Winged',tide:'Crawling',thorn:'Winged',cinder:'Toughest',glacier:'Winged',bloom:'Crawling',zephyr:'Winged',volt:'Crawling',terra:'Toughest',stormwing:'Winged',quartz:'Toughest',mossback:'Toughest'};
const MV3_ANIM={Winged:'winged',Toughest:'armored',Crawling:'crawler'};
const MV3_ICON={'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','ボイド':'void'};
function mv3Body(d){return MV3_BODY[d.species]||'Winged'};
function mv3LockBodies(){state.dragons.forEach(d=>{d.shape=mv3Body(d)});}
const mv3OldDragonSVG=dragonSVG;
dragonSVG=function(d,uid='d'){let fixed={...d,shape:mv3Body(d)};let html=mv3OldDragonSVG(fixed,uid);html=html.replace(/shape-(winged|toughest|crawling)/g,'bodytype-$1').replace('bodytype-toughest','bodytype-armored').replace('bodytype-crawling','bodytype-crawler');return html;};
// Distinct body types get different proportions and idle movement; species PNG parts/ornaments remain unique.
function renderDetail(){let d=dragon(selectedUid);if(!d)return;let s=spec(d.species),need=Math.round(100*Math.pow(d.level,1.55));let body=mv3Body(d);$('dragonDetail').className='detail';$('dragonDetail').innerHTML=`<div class="detail-row"><div class="detail-emoji">${dragonSVG(d,'detail3'+d.uid)}</div><div class="detail-info"><h3>${s.name} <small>Lv.${d.level} · ${body}</small></h3><p>${(d.elements||[s.element]).join(' / ')}属性 · ${s.desc}</p><p>HP ${d.hp??s.hp} · 攻撃 ${(s.atk+(d.level-1)*3).toFixed(1)} · 個体経験値 ${d.xp}/${need}</p><p class="body-note">体型は種族固有です。変更できません。専用の骨格・待機モーション・装飾を持ちます。</p></div></div><div class="detail-actions"><button id="feedBtn">🍎 個体を育成する（このドラゴンだけ強化）</button></div><div class="texture-title">固有パーツ・装飾</div><div class="part-editor"><span>専用頭部・角：${s.id}_head.png</span><span>専用体表・鱗：${s.id}_body.png</span><span>専用翼・背部：${s.id}_wing.png</span><span>専用尾・棘：${s.id}_tail.png</span></div>`;$('feedBtn').onclick=()=>feed(d.uid);}
function renderDragons(){mv3LockBodies();$('dragonCount').textContent=`${state.dragons.length} 匹`;$('dragonList').innerHTML=state.dragons.map(d=>{let s=spec(d.species);return `<div class="dragon-card ${selectedUid===d.uid?'selected':''}" data-uid="${d.uid}"><div class="dragon-art">${dragonSVG(d,'card3'+d.uid)}</div><b>${s.name}</b><small>HP ${Number(d.hp??s.hp).toFixed(1)} · ${mv3Body(d)} · ${(d.elements||[s.element]).join('/')} · Lv.${d.level}</small></div>`}).join('');$('dragonList').querySelectorAll('[data-uid]').forEach(el=>el.onclick=()=>selectDragon(el.dataset.uid));if(selectedUid)renderDetail();else $('dragonDetail').innerHTML='ドラゴンを選択してください。'}
// Render real house texture images directly on the island, not emoji placeholders.
function renderIsland(){let objects=[];state.dragons.forEach((d,i)=>{let el=(d.elements||[spec(d.species).element])[0],house=state.objects.find(o=>o.type==='house'&&o.houseElement===el&&(!o.readyAt||o.readyAt<=Date.now())),occupants=house?state.dragons.filter(x=>(x.elements||[spec(x.species).element])[0]===el).findIndex(x=>x.uid===d.uid):0,p=house?{x:house.x+((occupants%3)-1)*3,y:house.y+7+Math.floor(occupants/3)*2}:(state.positions['d'+d.uid]||{x:35+(i%4)*10,y:77-Math.floor(i/4)*12});objects.push(`<div class="island-object dragon-object ${house?'inside-house':''}" data-object="d${d.uid}" style="left:${p.x}%;top:${p.y}%" title="${esc(spec(d.species).name)}">${dragonSVG(d,'island3'+d.uid)}<small>${esc(spec(d.species).name)}</small></div>`)});state.objects.forEach(o=>{let el=o.houseElement||({'火山の巣':'業火','水晶池':'清流','古樹':'植物'})[o.kind],key=MV3_ICON[el];let special=o.kind.includes('竜の塔')?'dragon-tower':o.kind.includes('鉱山')?'crystal-mine':o.kind.includes('花園')?'flower-garden':o.kind.includes('居住棟')?'dragon-residence':null;let file=key?`assets/houses/${key}-${o.type==='temple'?'temple':'house'}.jpg`:special?`assets/facilities/${special}.jpg`:null;let art=file?`<img src="${file}" alt="${esc(o.kind)}">`:`<span class="facility-monument">${o.type==='temple'?'♜':'✧'}</span>`;objects.push(`<div class="island-object building-object ${o.type==='temple'?'temple-object':'house-object'}" data-object="${esc(o.id)}" style="left:${o.x}%;top:${o.y}%" title="${esc(o.kind)}">${art}<small class="building-label">${esc(o.kind)} Lv.${o.level||1}</small></div>`)});$('islandObjects').style.setProperty('--grid-cols',Number(state.grid?.width||8));$('islandObjects').style.setProperty('--grid-rows',Number(state.grid?.height||6));$('islandObjects').innerHTML=objects.join('');$('islandObjects').querySelectorAll('.island-object').forEach(el=>{el.addEventListener('pointerdown',startDrag);el.addEventListener('click',()=>{if(el.dataset.object.startsWith('d')){openTab('dragons');selectDragon(el.dataset.object.slice(1))}})})}
// Stage-specific enemy rosters; enemy formations are not random copies of the same trio.
const MV3_STAGES={1:['thorn','tide','ember'],2:['cinder','mossback','ember'],3:['glacier','tide','bloom'],4:['volt','stormwing','zephyr'],5:['terra','mossback','quartz'],6:['quartz','stormwing','cinder'],7:['ember','glacier','terra'],8:['tide','thorn','volt'],9:['bloom','zephyr','quartz'],10:['mossback','cinder','stormwing'],11:['terra','ember','volt'],12:['glacier','thorn','quartz'],13:['zephyr','tide','mossback'],14:['cinder','bloom','terra'],15:['stormwing','volt','thorn'],16:['quartz','ember','tide'],17:['mossback','glacier','zephyr'],18:['bloom','terra','volt'],19:['cinder','quartz','thorn'],20:['stormwing','ember','mossback']};
function mvStageEnemies(stage){let roster=MV3_STAGES[stage]||MV3_STAGES[20];return roster.map((id,i)=>{let s=spec(id),scale=1+stage*.24+i*.16;return {...s,id,name:s.name+'・野生種',hp:Math.round(s.hp*scale),maxHp:Math.round(s.hp*scale),atk:Math.round(s.atk*(1+stage*.16)),level:stage+i,bodyType:MV3_BODY[id],statuses:[]}})}
function mv3StatusIcon(s){const icons={burn:'🔥',poison:'☠',slow:'❄',stun:'⚡',armor:'🛡',shield:'💧',haste:'💨',root:'🌿',weaken:'⬇',damageIncrease:'⬆️',damageDecrease:'📉'};return icons[s.kind]||'✦'}
function mv3StatusMarkup(list=[]){return `<span class="status-icons">${list.filter(s=>s.turns>0).map(s=>`<i title="${s.name||s.kind}：残り${s.turns}ターン">${mv3StatusIcon(s)}<em>${s.turns}</em></i>`).join('')}</span>`}
function mv3AddStatus(unit,kind,turns=2,power=0){unit.statuses=unit.statuses||[];let old=unit.statuses.find(x=>x.kind===kind);if(old){old.turns=Math.max(old.turns,turns);old.power=Math.max(old.power,power)}else unit.statuses.push({kind,turns,power,name:({burn:'火傷',poison:'毒',slow:'鈍足',stun:'麻痺',armor:'装甲強化',shield:'水の盾',haste:'加速',root:'拘束',weaken:'攻撃低下',damageIncrease:'Damage Increase / 与ダメージ上昇',damageDecrease:'Damage Decrease / 敵の与ダメージ低下'})[kind]})}
function mv3Has(unit,kind){return (unit.statuses||[]).some(s=>s.kind===kind&&s.turns>0)}
function mv3Tick(unit){(unit.statuses||[]).forEach(s=>{if(s.kind==='burn'||s.kind==='poison')unit.hp=Math.max(0,unit.hp-s.power);s.turns--});unit.statuses=(unit.statuses||[]).filter(s=>s.turns>0)}
function mv3RenderBattleUnits(){if(!battle)return;$('myFighter').innerHTML=battle.team.map(x=>{let d=dragon(x.uid);return `<div class="battle-ally ${x.hp<=0?'defeated':''} ${battle.activeUid===x.uid?'active-turn':''}" data-uid="${x.uid}"><div class="battle-unit-art">${dragonSVG(d,'ally3'+d.uid)}</div><div class="battle-unit-info"><b>${spec(d.species).name}</b>${mv3StatusMarkup(x.statuses)}<small class="ally-hp">HP ${Math.ceil(x.hp)} / ${x.max}</small><div class="unit-health"><i style="width:${Math.max(0,x.hp/x.max*100)}%"></i></div></div></div>`}).join('');$('enemyFighter').innerHTML=battle.enemies.map((e,i)=>`<div class="enemy-slot ${e.hp<=0?'defeated':''}" data-enemy="${i}"><div class="battle-unit-art">${dragonSVG({species:e.id},'enemy3'+i)}</div><div class="battle-unit-info"><b>${e.name}</b>${mv3StatusMarkup(e.statuses)}<small>${e.element} · HP <span>${Math.ceil(e.hp)}</span> / ${e.maxHp}</small><div class="unit-health enemy-health"><i style="width:${Math.max(0,e.hp/e.maxHp*100)}%"></i></div></div></div>`).join('')}
function mv3PlayPendingBattleFx(){
 if(!battle)return;
 const pending=[];
 if(battle.pendingPlayerFx){const x=battle.pendingPlayerFx;const node=$('enemyFighter')?.querySelector(`[data-enemy="${Number(x.targetIndex)}"] .battle-unit-art`);if(node)pending.push({node,element:x.element});battle.pendingPlayerFx=null;}
 if(battle.pendingEnemyFx){const x=battle.pendingEnemyFx;const node=$('myFighter')?.querySelector(`.battle-ally[data-uid="${Number(x.uid)}"] .battle-unit-art`);if(node)pending.push({node,element:x.element});battle.pendingEnemyFx=null;}
 pending.forEach(({node,element})=>{const key=MV3_ICON[element];if(!key)return;const fx=document.createElement('img');fx.src=`assets/effects/${key}-burst.gif`;fx.className='element-burst';fx.alt='';node.appendChild(fx);setTimeout(()=>fx.remove(),1100);});
}
function mv3FinishVictory(log,reason=''){
 if(!battle||battle.done)return;
 battle.done=true;battle.result='victory';state.wins++;
 const reward=300+Number(state.stage||1)*125;
 state.gold+=reward;state.skillPoints+=2+Math.floor(Number(state.stage||1)/2);
 mvXP(100+Number(state.stage||1)*45,'ステージ勝利');mvUnlocks();
 if(reason)log.push(reason);
 log.push(`敵軍を全滅！ 報酬 ${reward}コイン`);
 battle.team.forEach(x=>{const owner=dragon(x.uid);if(owner)owner.hp=x.hp;});
 $('attackBtn').disabled=true;mv3RenderBattleUnits();mv3PlayPendingBattleFx();renderBattleSkills();
 $('battleLog').textContent=log.join('\n');updateBattle();renderAll();save(true);
}
function startBattle(){let ids=['party1','party2','party3'].map(id=>Number($(id)?.value)).filter(Boolean);ids=[...new Set(ids)].slice(0,3);if(ids.length!==3){toast('味方ドラゴンを3体選んでください');return}state.party=ids;state.stage=Number($('stageSelect').value||1);let team=ids.map(uid=>dragon(uid)).filter(Boolean);let enemies=mvStageEnemies(state.stage);battle={team:team.map(d=>({uid:d.uid,max:spec(d.species).hp+(d.level-1)*15,hp:Math.min(d.hp??spec(d.species).hp,spec(d.species).hp+(d.level-1)*15),acted:false,statuses:[]})),enemies,turn:1,activeIndex:0,activeUid:team[0].uid,done:false,enemyTurn:0,round:1};battle.team.forEach(x=>{x.hp=x.max});$('myName').textContent='味方ドラゴン';$('enemyName').textContent=`STAGE ${state.stage} · 敵軍`;$('battleLog').textContent=`STAGE ${state.stage}：${enemies.map(e=>e.name).join(' / ')} が出現。味方と敵が一手ずつ交互に行動します。`;$('attackBtn').disabled=true;mv3RenderBattleUnits();renderBattleSkills();updateBattle()}
function renderBattleSkills(){
 const dock=$('battleSkillDock');if(!dock||!battle)return;
 if(battle.done){const won=battle.result==='victory'||(battle.enemies.every(e=>e.hp<=0)&&!battle.team.every(x=>x.hp<=0));dock.innerHTML=`<div class="battle-finished">${won?'🏆 敵軍を全滅！':'⚑ 味方チームは戦闘不能…'} <small>${won?'次の遠征が選べます':'ドラゴンを育成して再挑戦しましょう'}</small></div>`;return;}
 const x=battle.team.find(t=>t.uid===battle.activeUid&&t.hp>0);
 if(!x){dock.innerHTML='<b>味方ターン待機中</b>';return;}
 let d=dragon(x.uid),own=spec(d.species).element;
 let els=[...new Set([own,...(d.elements||[])])].filter(el=>state.level>=({業火:1,清流:1,植物:1,旋風:1,雷電:1,大地:1,ボイド:10}[el]||99));
 if(!Number.isInteger(battle.selectedTarget)||!battle.enemies[battle.selectedTarget]||battle.enemies[battle.selectedTarget].hp<=0){battle.selectedTarget=battle.enemies.findIndex(e=>e.hp>0);}
 dock.innerHTML=`<div class="turn-header"><b>第${battle.turn}ターン · ${spec(d.species).name}の行動</b><small>敵を選択してから属性紋章をドラッグ、または紋章をクリック</small></div><div class="element-drag-list">${els.map(el=>`<button type="button" class="element-drag" draggable="true" data-uid="${x.uid}" data-element="${el}"><img src="assets/elements/${MV3_ICON[el]}-sigil.png" alt="">${el}で攻撃</button>`).join('')}</div><div class="battle-turn-note">攻撃対象：敵${battle.selectedTarget+1} · 攻撃後は敵の行動ターン</div>`;
 dock.querySelectorAll('.element-drag').forEach(t=>{
   t.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',JSON.stringify({uid:Number(t.dataset.uid),element:t.dataset.element}));e.dataTransfer.effectAllowed='copy';});
   t.addEventListener('click',()=>battleTurn(true,t.dataset.element,Number(t.dataset.uid),Number(battle.selectedTarget)));
 });
 $('enemyFighter').querySelectorAll('.enemy-slot').forEach((slot,i)=>{
   slot.classList.toggle('target-selected',i===battle.selectedTarget);
   slot.setAttribute('role','button');slot.setAttribute('tabindex','0');
   const choose=()=>{if(!battle||battle.done||battle.enemies[i]?.hp<=0)return;battle.selectedTarget=i;renderBattleSkills();};
   slot.onclick=e=>{if(e.target.closest('button'))return;choose();};
   slot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}};
   slot.ondragover=e=>{if(!battle.done&&battle.enemies[i]?.hp>0){e.preventDefault();slot.classList.add('drop-ready');}};
   slot.ondragleave=()=>slot.classList.remove('drop-ready');
   slot.ondrop=e=>{e.preventDefault();slot.classList.remove('drop-ready');try{const data=JSON.parse(e.dataTransfer.getData('text/plain'));if(data.uid!==battle.activeUid){toast('現在の行動ドラゴンの属性紋章を使ってください');return;}battle.selectedTarget=i;battleTurn(true,data.element,data.uid,i);}catch(err){console.error('Enemy target drop failed',err);toast('属性紋章を敵にドロップしてください');}};
 });
}
function mv3EnemyAction(log){
 if(!battle||battle.done)return;
 const living=battle.team.filter(x=>x.hp>0);
 if(!living.length){battle.done=true;return;}
 const foes=battle.enemies.filter(e=>e.hp>0);
 if(!foes.length)return;
 // Each surviving enemy takes its place in a fixed round-robin rotation.
 let enemy=null;
 for(let n=0;n<battle.enemies.length;n++){
   const idx=(Number(battle.enemyTurn||0)+n)%battle.enemies.length;
   if(battle.enemies[idx].hp>0){enemy=battle.enemies[idx];battle.enemyTurn=(idx+1)%battle.enemies.length;break;}
 }
 if(!enemy)return;
 const livingNow=battle.team.filter(x=>x.hp>0);
 const target=livingNow[(Number(battle.enemyTurn||0)+state.stage)%livingNow.length];
 if(!target)return;
 if(mv3Has(enemy,'stun')){log.push(`${enemy.name}は麻痺して行動できない！`);mv3Tick(enemy);return;}
 if(mv3Has(target,'stun')){log.push(`${spec(dragon(target.uid).species).name}は麻痺で攻撃を回避！`);mv3Tick(target);mv3Tick(enemy);return;}
 const weaken=mv3Has(enemy,'weaken')?.65:1;
 const damageDecrease=mv3Has(enemy,'damageDecrease')?.70:1;
 const shield=mv3Has(target,'shield')?.45:1;
 const armor=mv3Has(target,'armor')?.65:1;
 const haste=mv3Has(target,'haste')?.82:1;
 const root=mv3Has(enemy,'root')?.72:1;
 const hit=Math.max(1,Number(enemy.atk||8)*weaken*damageDecrease*shield*armor*haste*root);
 target.hp=Math.max(0,Number((target.hp-hit).toFixed(1)));
 log.push(`${enemy.name}の行動！ ${spec(dragon(target.uid).species).name}に ${hit.toFixed(1)} ダメージ`);
 battle.pendingEnemyFx={uid:target.uid,element:enemy.element,targetIndex:battle.enemies.indexOf(enemy)};
 if(target.hp<=0)log.push(`${spec(dragon(target.uid).species).name}が戦闘不能！`);
 mv3Tick(target);mv3Tick(enemy);
}

function battleTurn(useSkill=true,element=null,forcedUid=null,targetIndex=0){if(!battle||battle.done)return;let ally=battle.team.find(x=>x.uid===Number(forcedUid));if(!ally||ally.uid!==battle.activeUid||ally.hp<=0||!dragon(ally.uid)){toast('現在の行動ドラゴンではありません');return}let d=dragon(ally.uid),base=spec(d.species),el=element||base.element,target=battle.enemies[targetIndex];if(!target||target.hp<=0){toast('その敵はすでに倒れています');return}let req=({業火:1,清流:1,植物:1,旋風:1,雷電:1,大地:1,ボイド:10}[el]||99);if(state.level<req){toast(`属性「${el}」はプレイヤーLv.${req}で解放`);return}let trank=Math.min(4,Number(d.trinketRank||0));
// Damage Increase and Damage Decrease are both effects of the Void skill only.
if(el==='ボイド'){
 battle.team.filter(x=>x.hp>0).forEach(x=>mv3AddStatus(x,'damageIncrease',3,.30));
 mv3AddStatus(target,'damageDecrease',3,.30);
}
let dmg=(base.atk+(d.level-1)*3+Math.random()*4)*(1+([0,0.05,0.10,0.14,0.18][trank]||0))*(mv3Has(ally,'weaken')?.65:1)*(mv3Has(ally,'damageIncrease')?1.30:1);if(advantage(el,target.element))dmg*=1.5;let status='';if(el==='業火'){dmg*=1.12;mv3AddStatus(target,'burn',3,Math.max(3,base.atk*.16));status='火傷';}else if(el==='清流'){ally.hp=Math.min(ally.max,ally.hp+base.hp*.12);mv3AddStatus(ally,'shield',2);status='水の盾・小回復';}else if(el==='植物'){mv3AddStatus(target,'poison',3,Math.max(3,base.atk*.14));mv3AddStatus(target,'root',1);status='毒・拘束';}else if(el==='旋風'){dmg*=1.08;mv3AddStatus(ally,'haste',2);status='加速';}else if(el==='雷電'){mv3AddStatus(target,'stun',1);status='麻痺';}else if(el==='大地'){mv3AddStatus(ally,'armor',3);mv3AddStatus(target,'weaken',2);status='装甲強化・攻撃低下';}else if(el==='ボイド'){mv3AddStatus(target,'weaken',3,.4);mv3AddStatus(target,'slow',2,0);dmg*=1.18;status='虚無侵食・鈍化';}target.hp=Math.max(0,target.hp-dmg);let effects=el==='ボイド'?'[味方：Damage Increase +30%] [敵：Damage Decrease -30%]':'';let log=[`${base.name}が ${el}属性で ${target.name} に ${dmg.toFixed(1)} ダメージ！ ${effects} ${status?`[${status}]`:''}`];battle.pendingPlayerFx={targetIndex,element:el,uid:ally.uid};
if(battle.enemies.every(e=>e.hp<=0)){mv3FinishVictory(log);return}
// Every ally action is followed immediately by one enemy action: strict alternating turns.
mv3EnemyAction(log);
if(battle.team.every(x=>x.hp<=0)){battle.done=true;battle.result='defeat';$('attackBtn').disabled=true;log.push('味方全員が戦闘不能。育成して再挑戦！');}
else if(battle.enemies.every(e=>e.hp<=0)){mv3FinishVictory(log,'継続ダメージで敵軍を全滅！');return;}
else{let start=battle.team.findIndex(x=>x.uid===battle.activeUid);let next=-1;for(let n=1;n<=battle.team.length;n++){let idx=(start+n)%battle.team.length;if(battle.team[idx].hp>0){next=idx;break}}if(next>=0){battle.activeIndex=next;battle.activeUid=battle.team[next].uid;battle.turn++}else{battle.done=true;$('attackBtn').disabled=true}}
$('battleLog').textContent=log.join('\n');battle.team.forEach(x=>{let owner=dragon(x.uid);if(owner)owner.hp=x.hp});mv3RenderBattleUnits();mv3PlayPendingBattleFx();renderBattleSkills();updateBattle();save(true)}
function updateBattle(){if(!battle)return;let my=battle.team.reduce((a,x)=>a+x.hp,0),max=battle.team.reduce((a,x)=>a+x.max,0),eh=battle.enemies.reduce((a,e)=>a+Math.max(0,e.hp),0),em=battle.enemies.reduce((a,e)=>a+e.maxHp,0);$('myHp').style.width=Math.max(0,my/max*100)+'%';$('myHpText').textContent=`味方HP ${Math.ceil(my)} / ${max}`;$('enemyHp').style.width=Math.max(0,eh/em*100)+'%';$('enemyHpText').textContent=`敵軍残HP ${Math.ceil(eh)} / ${em}`;}
// Keep old save formats, but permanently overwrite editable shape with species anatomy.
const mv3OriginalLoad=load;load=function(){let s=mv3OriginalLoad();(s.dragons||[]).forEach(d=>d.shape=mv3Body(d));return s};
$('battleStart').onclick=startBattle;


// ==================== BUILD 4: Trinkets, balanced economy, elemental combat ====================
const MV4_ELEMENTS=['業火','清流','植物','旋風','雷電','大地'];
const MV4_ICON={'業火':'fire','清流':'water','植物':'plant','旋風':'wind','雷電':'lightning','大地':'earth','ボイド':'void'};
const MV4_PLAYER_LEVEL={業火:1,清流:1,植物:1,旋風:1,雷電:1,大地:1,ボイド:10};
function mv4HasElement(d,el){return spec(d.species).element===el||(Array.isArray(d.elements)&&d.elements.includes(el));}
function mv4TrinketInventory(){state.trinkets=state.trinkets||{};MV4_ELEMENTS.forEach(e=>state.trinkets[e]=Math.max(0,Number(state.trinkets[e]||0)));return state.trinkets;}
function mv4DropTrinkets(){
 const inv=mv4TrinketInventory();let drops=[];
 (battle?.enemies||[]).forEach(enemy=>{
   if(Math.random()<0.035){let el=MV4_ELEMENTS.includes(enemy.element)?enemy.element:'業火';inv[el]++;drops.push(el+'のトリンケット');}
 });
 if(drops.length){toast('希少ドロップ！ '+drops.join('・'));save(true);}
 else toast('敵を全滅！ トリンケットは見つからなかった…');
}
const mv4BattleCore=battleTurn;
battleTurn=function(useSkill=true,element=null,forcedUid=null,targetIndex=0){
 const winsBefore=state.wins;
 mv4BattleCore(useSkill,element,forcedUid,targetIndex);
 if(state.wins>winsBefore){mv4DropTrinkets();if(selectedUid)renderDetail();}
};
const mv4StartCore=startBattle;
startBattle=function(){
 mv4StartCore();
 if(!battle||!battle.team)return;
 battle.team.forEach(slot=>{
   const d=dragon(slot.uid),rank=Math.min(4,Number(d?.trinketRank||0));
   if(d&&rank){const base=spec(d.species).hp+(d.level-1)*15,bonus=Math.round(base*rank*.08);slot.max+=bonus;slot.hp=Math.min(slot.max,slot.hp+bonus);}
 });
 mv3RenderBattleUnits();updateBattle();
};
const mv4RenderDetailCore=renderDetail;
renderDetail=function(){
 mv4RenderDetailCore();
 const d=dragon(selectedUid);if(!d)return;
 const inv=mv4TrinketInventory(),rank=Math.min(4,Number(d.trinketRank||0));
 const element=MV4_ELEMENTS.find(el=>mv4HasElement(d,el));
 const required=rank===0?5:12;
 const nextRank=rank+1;
 const owned=element?inv[element]||0:0;
 const panel=document.createElement('section');panel.className='trinket-panel';
 panel.innerHTML=`<h3>✧ 属性トリンケット</h3>
 <p>装着段階：${rank}/4 · HP上限 +${rank*8}% · 攻撃力 +${rank*8}%</p>
 <p>対応属性：${element||'なし'} · 所持数：${owned}</p>
 <p>次の付与：プレイヤーLv.${required}以上 / ${element||'属性'}トリンケット 1個</p>
 <button type="button" id="mv4TrinketEquip" ${(!element||rank>=4||state.level<required||owned<1)?'disabled':''}>${rank===0?'第1段階を付与':'次段階へ強化'}</button>
 <small>敵から低確率で入手。ドラゴン1体につき最大4段階。属性が一致する個体にのみ付与できます。</small>`;
 $('dragonDetail').appendChild(panel);
 $('mv4TrinketEquip').onclick=()=>{
   if(!element||rank>=4)return;
   const req=rank===0?5:12;
   if(state.level<req){toast(`プレイヤーLv.${req}が必要です`);return;}
   if((inv[element]||0)<1){toast(`${element}のトリンケットがありません`);return;}
   inv[element]--;d.trinketRank=rank+1;
   const base=spec(d.species).hp+(d.level-1)*15;
   d.hp=Math.min(base*(1+d.trinketRank*.08),Number(d.hp??base)+base*.08);
   renderDetail();renderDragons();save(true);toast(`${spec(d.species).name}に${element}のトリンケットを付与！`);
 };
};
function mv4RenderInventory(){
 const host=$('dragonDetail');if(!host)return;
}
const mv4GoldButton=$('collectAll');
if(mv4GoldButton){mv4GoldButton.textContent='🪙 自動ゴールド収入';mv4GoldButton.disabled=true;mv4GoldButton.title='完成した属性ハウスから毎分自動でゴールドを獲得します';}

// Start only after the species, body-type and elemental registries exist.
renderAll();setInterval(()=>{if(mvSaveEnabled&&window.mv9StorageReady)save(true)},15000);

/* ================= MEDIEVALVILLE BUILD 5 ================= */
// Three additional species use the already bundled, species-specific PNG part sets.
const MV5_NEW_SPECIES=[
 {id:'zephyr',name:'セレスト',element:'旋風',colors:['#6f9eaa','#d5f1e8','#365c70','#fff0c2'],hp:112,atk:23,rate:8,desc:'雲海を裂く細身の風竜。長い尾羽と風切り羽を持ち、翼端に淡い金色の紋が走る。',breed:330000,shape:6},
 {id:'stormwing',name:'ヴォルテクス',element:'雷電',colors:['#554d8e','#a99ce8','#282c50','#f5e9ff'],hp:128,atk:25,rate:9,desc:'雷雲の頂で生まれた雷竜。結晶状の角と稲妻模様の翼を持ち、胸部に青白い発光核を宿す。',breed:360000,shape:7},
 {id:'terra',name:'ガイアド',element:'大地',colors:['#806044','#c5a477','#44372c','#e8d2a0'],hp:178,atk:19,rate:10,desc:'古代岩盤を背負う重厚な地竜。岩層の装甲、鉱脈の角、幅広い前脚で大地を踏みしめる。',breed:390000,shape:8}
];
MV5_NEW_SPECIES.forEach(s=>{if(!species.some(x=>x.id===s.id))species.push(s)});
Object.assign(MV3_BODY,{zephyr:'Winged',stormwing:'Winged',terra:'Toughest'});

// Energy is spent once per battle; one point regenerates every 25 real-time minutes.
function mv5SyncEnergy(){
 state.battleEnergy=Math.max(0,Math.min(3,Number(state.battleEnergy??3)));
 let now=Date.now(),stamp=Number(state.battleEnergyAt||now),elapsed=Math.max(0,now-stamp),gained=Math.floor(elapsed/1500000);
 if(gained>0){state.battleEnergy=Math.min(3,state.battleEnergy+gained);stamp+=gained*1500000;}
 if(state.battleEnergy>=3)stamp=now;
 state.battleEnergyAt=stamp;
 return state.battleEnergy;
}
function mv5EnergyMarkup(){
 mv5SyncEnergy();let next=state.battleEnergy>=3?0:Math.max(0,1500000-(Date.now()-Number(state.battleEnergyAt||Date.now())));
 let mm=Math.floor(next/60000),ss=Math.floor(next%60000/1000);
 return `<div class="mv5-energy"><b>⚔ バトルエナジー</b><span>${state.battleEnergy}/3</span><div class="mv5-energy-pips">${[0,1,2].map(i=>`<i class="${i<state.battleEnergy?'filled':''}"></i>`).join('')}</div><small>${state.battleEnergy>=3?'満タン':`次の回復まで ${mm}分 ${String(ss).padStart(2,'0')}秒`} · 25分ごとに1回復</small></div>`;
}
function mv5RenderEnergy(){let host=document.getElementById('mv5EnergyHost');if(host)host.innerHTML=mv5EnergyMarkup();}
const mv5StartBattleCore=startBattle;
startBattle=function(){
 let ids=['party1','party2','party3'].map(id=>Number($(id)?.value)).filter(Boolean);
 if(new Set(ids).size!==3||ids.length!==3){toast('出場ドラゴンを3体選択してください');return}
 if(ids.some(id=>!dragon(id))){toast('出場ドラゴンを選び直してください');return}
 if(mv5SyncEnergy()<1){mv5RenderEnergy();toast('バトルエナジー不足。回復まで待ってください');return}
 const before=battle;
 mv5StartBattleCore();
 if(battle&&battle!==before&&!battle.done){state.battleEnergy=Math.max(0,state.battleEnergy-1);if(state.battleEnergy<3&&!state.battleEnergyAt)state.battleEnergyAt=Date.now();save(true);}
 mv5RenderEnergy();
};

// Allow multiple independent houses of the same element. Each purchase creates a new plot;
// the old per-element houseLevels counter remains as the cumulative income/upgrade rank.
function mv5BuildHouse(el){
 const h=mvHouseDefs().find(x=>x.element===el);if(!h)return;
 state.houseLevels=state.houseLevels||{};let lv=Number(state.houseLevels[el]||0);
 let same=state.objects.filter(o=>o.type==='house'&&o.houseElement===el).length;
 let cost=Math.round(h.cost*Math.pow(1.48,lv)+same*h.cost*.35);
 if(state.level<lv*2+1){toast(`プレイヤーLv.${lv*2+1}が必要です`);return}
 if(state.gold<cost){toast(`${cost}コイン必要です`);return}
 state.gold-=cost;state.houseLevels[el]=lv+1;
 let dur=Math.round(h.time*(1+same*.18));
 state.objects.push({id:'house-'+el+'-'+Date.now()+'-'+Math.floor(Math.random()*9999),type:'house',kind:h.name+(same?'・別棟':''),icon:h.icon,houseElement:el,level:1,x:12+Math.random()*75,y:34+Math.random()*48,readyAt:Date.now()+dur,completed:false});
 mvXP(24,'増築');renderAll();save(true);toast(`${h.name}を新築しました（同属性 ${same+1}棟目）`);
}
const mv5OldBuildPanel=mvBuildPanel;
mvBuildPanel=function(){mv5OldBuildPanel();let host=$('habitatCards');if(!host)return;host.querySelectorAll('[data-house]').forEach(b=>{let el=b.dataset.house,n=state.objects.filter(o=>o.type==='house'&&o.houseElement===el).length;let h=mvHouseDefs().find(x=>x.element===el),lv=Number(state.houseLevels?.[el]||0),cost=Math.round(h.cost*Math.pow(1.48,lv)+n*h.cost*.35);b.textContent=`別棟を建築（棟所有） 🪙 `;});};

// Multi-house capacity and resident placement use all completed houses, not just the first one.
function mv5HouseCapacity(el){return state.objects.filter(o=>o.type==='house'&&o.houseElement===el&&(!o.readyAt||o.readyAt<=Date.now())).reduce((n,o)=>n+4*Math.max(1,Number(o.level||1)),0)}
const mv5HatchCore=hatch;
hatch=function(id){let egg=state.eggs.find(x=>String(x.id)===String(id));if(!egg)return;let el=spec(egg.species).element;let housed=state.dragons.filter(d=>(d.elements||[spec(d.species).element]).includes(el)).length;let cap=mv5HouseCapacity(el);mv5HatchCore(id)};

// New discoveries are included in the book and can enter breeding pools naturally.
const mv5OldBook=renderBook;
renderBook=function(){mv5OldBook();let host=$('bookGrid');if(!host)return;host.querySelectorAll('[data-species="zephyr"],[data-species="stormwing"],[data-species="terra"]').forEach(x=>x.classList.add('new-species-entry'));};

// Add an expedition journal with milestone rewards and a compact energy display.
(function mv5InstallUI(){
 const battlePanel=$('panel-battle');if(battlePanel&&!$('mv5EnergyHost')){let host=document.createElement('div');host.id='mv5EnergyHost';battlePanel.insertBefore(host,battlePanel.querySelector('.battle-scene'));}
 const islandPanel=$('panel-island');if(islandPanel&&!$('mv5Expedition')){let box=document.createElement('section');box.id='mv5Expedition';box.className='mv5-expedition';box.innerHTML='<div><b>🧭 探索遠征</b><small>バトル勝利で遠征印を獲得。3個で追加報酬。</small></div><strong id="mv5ExpeditionCount">0 / 3</strong><button id="mv5ExpeditionClaim" type="button">報酬を受け取る</button>';islandPanel.appendChild(box);}
 const claim=$('mv5ExpeditionClaim');if(claim)claim.onclick=()=>{state.expeditionMarks=Number(state.expeditionMarks||0);if(state.expeditionMarks<3){toast(`遠征印があと${3-state.expeditionMarks}個必要です`);return}state.expeditionMarks-=3;state.gold+=220;state.gems+=3;mvXP(55,'遠征報酬');renderAll();save(true);toast('遠征報酬：220ゴールド・宝石3個・経験値55！')};
})();
const mv5RenderAllCore=renderAll;
renderAll=function(){mv5RenderAllCore();mv5RenderEnergy();let n=$('mv5ExpeditionCount');if(n)n.textContent=`${Number(state.expeditionMarks||0)%3} / 3`;};
const mv5BattleTurnCore=battleTurn;
battleTurn=function(...args){let wins=Number(state.wins||0);mv5BattleTurnCore(...args);if(Number(state.wins||0)>wins){state.expeditionMarks=Number(state.expeditionMarks||0)+1;save(true);let n=$('mv5ExpeditionCount');if(n)n.textContent=`${state.expeditionMarks%3} / 3`;}};
setInterval(()=>{mv5SyncEnergy();mv5RenderEnergy()},1000);

/* ================= MEDIEVALVILLE BUILD 6 ================= */
const MV6_GEM_DRAGONS=[
{id:'adamant',name:'アダマンティス',element:'金剛',colors:['#547d83','#c8f3e9','#263e4c','#fff0bd'],hp:190,atk:27,rate:12,desc:'蒼白い金剛石の冠と六枚の結晶板を背負う守護竜。',breed:520000,shape:9},
{id:'onyx',name:'オニキシア',element:'金剛',colors:['#313744','#8b9aa8','#141b2a','#d8f4ff'],hp:220,atk:25,rate:13,desc:'黒曜金剛の装甲と刃状の尾を持つ夜の重装竜。',breed:560000,shape:10},
{id:'prism',name:'プリズマ',element:'金剛',colors:['#6d6da2','#d8c8ff','#38365f','#fff1dc'],hp:170,atk:32,rate:14,desc:'虹彩結晶の翼を広げ、光を屈折させる飛翔竜。',breed:590000,shape:11},
{id:'bastion',name:'バスティオン',element:'金剛',colors:['#777d75','#c8d0b8','#3e4945','#f4d79b'],hp:280,atk:22,rate:15,desc:'城壁のような肩甲と大地を割る四本角を持つ巨竜。',breed:630000,shape:12},
{id:'luster',name:'ラスター',element:'金剛',colors:['#927b54','#f0d9a0','#4b3a2b','#fff5d4'],hp:185,atk:35,rate:16,desc:'金剛の光輪と細密な金属羽根を持つ高速竜。',breed:670000,shape:13},
{id:'geode',name:'ジオード',element:'金剛',colors:['#4b7375','#a7d7d0','#27484b','#f1d9b4'],hp:250,atk:29,rate:17,desc:'晶洞を思わせる胸殻と鉱脈の尾を持つ地底竜。',breed:710000,shape:14},
{id:'crown',name:'クラウン',element:'金剛',colors:['#5d567d','#c7b8ed','#302b4e','#fff0c7'],hp:230,atk:34,rate:18,desc:'七つの冠晶と浮遊する結晶環を従える古代王竜。',breed:760000,shape:15}
];
MV6_GEM_DRAGONS.forEach(s=>{if(!species.some(x=>x.id===s.id))species.push(s)});
Object.assign(MV3_BODY,{adamant:'Toughest',onyx:'Toughest',prism:'Winged',bastion:'Toughest',luster:'Winged',geode:'Crawling',crown:'Winged'});
MV3_ICON['金剛']='adamant';MV4_ELEMENTS.push('金剛');MV4_ICON['金剛']='adamant';
if(!mvElements['金剛'])mvElements['金剛']={icon:'💎',color:'#8dd9d1',skills:[['金剛波動','味方全体に結晶障壁を展開',1,1],['晶壁反射','受けた攻撃の一部を反射',2,1],['七晶結界','障壁を強化し継続',3,1]]};
const mv6Advantage=advantage;advantage=function(a,b){if(a==='金剛')return ['雷電','大地'].includes(b);if(b==='金剛')return ['業火','旋風'].includes(a);return mv6Advantage(a,b)};
function mv6HasGemTemple(){return (state.temples?.['金剛']||0)>0&&state.objects.some(o=>o.type==='temple'&&o.houseElement==='金剛'&&(!o.readyAt||o.readyAt<=Date.now()))}
const mv6FeedCore=feed;
feed=function(uid){let d=dragon(uid);if(!d)return;let old=d.level;let xp=d.xp+Math.max(20,d.level*17),need=Math.round(100*Math.pow(d.level,1.55));let next=old+(xp>=need?1:0);if(next>7){let el=spec(d.species).element,temple=state.objects.some(o=>o.type==='temple'&&o.houseElement===el&&(!o.readyAt||o.readyAt<=Date.now()));if(!temple){toast(`${el}属性神殿が必要です。Lv.7までは育成できます`);return}}if(next>=14){let count=state.dragons.filter(x=>x.level>=11).length;if(count<3){toast(`Lv.14解放にはLv.11以上のドラゴンが3体必要です（現在 ${count}体）`);return}}mv6FeedCore(uid);d=dragon(uid);if(d&&d.level>old){let s=spec(d.species),before=Math.round(s.hp*(1+(old-1)*.15)),after=Math.round(s.hp*(1+(d.level-1)*.15));d.hp=Math.min(after,Number(d.hp??before)+(after-before));}renderDetail();save(true)};
const mv6DetailCore=renderDetail;renderDetail=function(){mv6DetailCore();let d=dragon(selectedUid);if(!d)return;let s=spec(d.species),el=s.element,temple=state.objects.some(o=>o.type==='temple'&&o.houseElement===el&&(!o.readyAt||o.readyAt<=Date.now())),stats=document.createElement('section');stats.className='mv6-dragon-stats';stats.innerHTML=`<h3>📜 戦闘記録</h3><div>Lv.1基礎HP：${s.hp}　/　Lv.1基礎ダメージ：${s.atk}</div><div>現在HP：${Math.round(s.hp*(1+(d.level-1)*.15))}　/　現在攻撃：${(s.atk+(d.level-1)*3).toFixed(1)}</div><div>神殿：${temple?'建設済み':'未建設'}　/　Lv.8以降は属性神殿が必要</div><div>Lv.14条件：Lv.11以上のドラゴン3体（${state.dragons.filter(x=>x.level>=11).length}/3）</div>`;$('dragonDetail').appendChild(stats)};
// Seven newly designed gem-dragon species, each uses its own complete set of five PNG textures.
const mv6GemStyles={adamant:['#547d83','#c8f3e9','#263e4c','#fff0bd'],onyx:['#313744','#8b9aa8','#141b2a','#d8f4ff'],prism:['#6d6da2','#d8c8ff','#38365f','#fff1dc'],bastion:['#777d75','#c8d0b8','#3e4945','#f4d79b'],luster:['#927b54','#f0d9a0','#4b3a2b','#fff5d4'],geode:['#4b7375','#a7d7d0','#27484b','#f1d9b4'],crown:['#5d567d','#c7b8ed','#302b4e','#fff0c7']};
const mv6Sigil=document.createElement('img');mv6Sigil.src='assets/elements/adamant-sigil.png';mv6Sigil.alt='金剛';mv6Sigil.className='mv6-gem-sigil';
const mv6TempleDefs=mvTempleDefs;mvTempleDefs=function(){let a=mv6TempleDefs();if(!a.some(x=>x.element==='金剛'))a.push({element:'金剛',name:'七晶金剛神殿',icon:'💎',cost:6800,need:9,req:'金剛竜 Lv.5以上を3体',check:()=>state.dragons.filter(d=>d.level>=5&&spec(d.species).element==='金剛').length>=3});return a};
const mv6BuildTemple=mvBuildTemple;mvBuildTemple=function(el){if(el!=='金剛')return mv6BuildTemple(el);let t=mvTempleDefs().find(x=>x.element===el),old=state.temples?.[el]||0,count=state.dragons.filter(d=>d.level>=5&&spec(d.species).element==='金剛').length;if(state.level<t.need||count<3){toast(`プレイヤーLv.${t.need}と金剛竜Lv.5以上が3体必要です（現在${count}体）`);return}let cost=Math.round(t.cost*Math.pow(2.15,old));if(state.gold<cost){toast(`${cost}ゴールド必要です`);return}state.gold-=cost;state.temples=state.temples||{};state.temples[el]=old+1;let o={id:'temple-金剛-'+Date.now(),type:'temple',kind:t.name,icon:'💎',houseElement:el,level:old+1,x:24+Math.random()*50,y:35+Math.random()*38,readyAt:Date.now()+300000,completed:false};state.objects.push(o);renderAll();save(true);toast('七晶金剛神殿の建築を開始！')};
const mv6HouseDefs=mvHouseDefs;mvHouseDefs=function(){let a=mv6HouseDefs();if(!a.some(x=>x.element==='金剛'))a.push({element:'金剛',name:'七晶の結晶巣',icon:'💎',cost:1100,rate:20,time:260000});return a};
const mv6BuildHouse=mv5BuildHouse;mv5BuildHouse=function(el){return mv6BuildHouse(el)};
const mv6BattleSkills=renderBattleSkills;renderBattleSkills=function(){mv6BattleSkills();if(!battle||battle.done)return;let dock=$('battleSkillDock'),x=battle.team.find(t=>t.uid===battle.activeUid&&t.hp>0);if(!dock||!x)return;let d=dragon(x.uid);if(!d||!((d.elements||[spec(d.species).element]).includes('金剛')||spec(d.species).element==='金剛'))return;let btn=document.createElement('button');btn.className='element-drag mv6-gem-skill';btn.type='button';btn.draggable=true;btn.dataset.uid=x.uid;btn.dataset.element='金剛';btn.innerHTML='<img src="assets/elements/adamant-sigil.png" alt="">金剛波動・味方にドラッグ';btn.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',JSON.stringify({uid:x.uid,element:'金剛'}));e.dataTransfer.effectAllowed='copy'});btn.onclick=()=>battleTurn(true,'金剛',x.uid,-1);dock.querySelector('.element-drag-list')?.appendChild(btn);$('myFighter').querySelectorAll('.battle-ally').forEach((node,i)=>{node.classList.add('mv6-ally-drop');node.ondragover=e=>e.preventDefault();node.ondrop=e=>{e.preventDefault();try{let data=JSON.parse(e.dataTransfer.getData('text/plain'));if(data.element==='金剛')battleTurn(true,'金剛',data.uid,-1,i)}catch(_){}}})};
const mv6BattleCore=battleTurn;battleTurn=function(useSkill=true,element=null,forcedUid=null,targetIndex=0,allyTargetIndex=0){if(element!=='金剛')return mv6BattleCore(useSkill,element,forcedUid,targetIndex);if(!battle||battle.done)return;let slot=battle.team.find(x=>x.uid===Number(forcedUid)),caster=dragon(forcedUid);if(!slot||slot.uid!==battle.activeUid||slot.hp<=0||spec(caster.species).element!=='金剛'){toast('金剛波動を使える行動ドラゴンではありません');return}let target=battle.team[allyTargetIndex]||slot;if(target.hp<=0){toast('戦闘不能の味方には付与できません');return}let shield=Math.round((spec(caster.species).hp+(caster.level-1)*15)*.42);mv3AddStatus(target,'shield',3);target.gemShield=Math.max(Number(target.gemShield||0),shield);let fx=document.createElement('img');fx.src='assets/effects/adamant-wave.gif';fx.className='element-burst mv6-wave';$('myFighter').querySelectorAll('.battle-ally')[allyTargetIndex]?.appendChild(fx);setTimeout(()=>fx.remove(),1800);let log=[`${spec(caster.species).name}の金剛波動！ ${spec(dragon(target.uid).species).name}に吸収シールド ${shield} を展開！`];slot.acted=true;mv3EnemyAction(log);if(battle.team.every(x=>x.hp<=0)){battle.done=true;log.push('味方全員が戦闘不能…')}else{let start=battle.team.findIndex(x=>x.uid===battle.activeUid),next=-1;for(let n=1;n<=battle.team.length;n++){let i=(start+n)%battle.team.length;if(battle.team[i].hp>0){next=i;break}}if(next>=0){battle.activeIndex=next;battle.activeUid=battle.team[next].uid;battle.turn++}}$('battleLog').textContent=log.join('\n');mv3RenderBattleUnits();renderBattleSkills();updateBattle();save(true)};
// Absorption shields subtract their full remaining pool from incoming enemy hits.
const mv6EnemyCore=mv3EnemyAction;mv3EnemyAction=function(log){let before=battle?.team.map(x=>x.hp)||[];mv6EnemyCore(log);if(!battle)return;battle.team.forEach((x,i)=>{let loss=Math.max(0,(before[i]||0)-x.hp);if(loss>0&&x.gemShield){let absorbed=Math.min(loss,x.gemShield);x.gemShield-=absorbed;x.hp=Math.min(x.max,x.hp+absorbed);if(absorbed)log.push(`金剛シールドが ${absorbed.toFixed(1)} ダメージを吸収！`);if(x.gemShield<=0)mv3AddStatus(x,'shield',0)}})};
const mv6BookCore=renderBook;renderBook=function(){mv6BookCore();let h=$('panel-book')?.querySelector('h2');if(h)h.textContent='ドラゴン辞典';let p=$('panel-book')?.querySelector('.section-head p');if(p)p.textContent='全ドラゴンの基礎能力・属性スキル・固有バフを調べる';let nav=document.querySelector('.tab[data-tab="book"]');if(nav)nav.textContent='📚 辞典';let host=$('bookGrid');if(host){host.innerHTML=species.map(s=>{let found=state.discovered.includes(s.id),icon=s.element==='金剛'?'💎':(MV3_ICON[s.element]||'');return `<article class="mv6-dictionary-card ${found?'':'locked'}"><div class="dragon-art">${found?dragonSVG({species:s.id},'dict'+s.id):'❔'}</div><b>${found?s.name:'？？？'}</b><small>${s.element}属性 · ${found?'発見済み':'未発見'}</small><div>Lv.1 HP ${s.hp}　/　攻撃 ${s.atk}</div><div>スキル：${s.element==='金剛'?'金剛波動・晶壁反射・七晶結界':(mvElements[s.element]?.skills||[]).map(x=>x[0]).join('・')}</div><div>固有バフ：${s.element==='金剛'?'味方単体に吸収シールド':s.element==='清流'?'回復・水盾':s.element==='業火'?'火傷追加':s.element==='植物'?'毒・拘束':s.element==='旋風'?'加速':s.element==='雷電'?'麻痺': '装甲強化'}</div></article>`}).join('')}};
// Dragon level growth applies to both max HP and attack; battle UI reflects the same values.
const mv6BattleStartCore=startBattle;startBattle=function(){mv6BattleStartCore();if(battle?.team)battle.team.forEach(x=>{let d=dragon(x.uid),s=spec(d.species),rank=Math.min(4,Number(d.trinketRank||0));x.max=Math.round(s.hp*(1+(d.level-1)*.15)*(1+([0,0.05,0.10,0.14,0.18][rank]||0)));x.hp=x.max});if(battle){mv3RenderBattleUnits();updateBattle()}};
const mv6BuildHouseCore=mvBuildHouse;mvBuildHouse=function(el){if(el==='金剛'){let h=mvHouseDefs().find(x=>x.element===el),count=state.objects.filter(o=>o.type==='house'&&o.houseElement===el).length,cost=Math.round(h.cost*Math.pow(1.48,count));if(state.gold<cost){toast(`${cost}ゴールド必要です`);return}state.gold-=cost;state.objects.push({id:'house-金剛-'+Date.now(),type:'house',kind:h.name+' '+(count+1),icon:'💎',houseElement:el,level:1,x:14+Math.random()*72,y:35+Math.random()*45,readyAt:Date.now()+h.time,completed:false});renderAll();save(true);toast('七晶の結晶巣を建築開始！');return}return mv5BuildHouse(el)};
// Rebind the current build panel so every house/temple button uses Build 6 registries.
const mv6BuildPanelCore=mvBuildPanel;mvBuildPanel=function(){mv6BuildPanelCore();let host=$('habitatCards');if(!host)return;host.querySelectorAll('[data-house]').forEach(b=>b.onclick=()=>mvBuildHouse(b.dataset.house));host.querySelectorAll('[data-temple]').forEach(b=>b.onclick=()=>mvBuildTemple(b.dataset.temple));};
// Refresh every screen after Build 6 registries and render overrides are installed.
renderAll();

/* ==================== BUILD 7 ==================== */
// Keep breeding selections stable across every render and save.
const mv7RenderBreedCore=renderBreed;
renderBreed=function(){const a=$('parentA')?.value,b=$('parentB')?.value;mv7RenderBreedCore();if($('parentA')&&dragon(a))$('parentA').value=a;if($('parentB')&&dragon(b))$('parentB').value=b;};
// Remove obsolete starter-nest props; modern elemental houses are the only habitat system.
state.objects=(state.objects||[]).filter(o=>!(o.type==='building'&&['火山の巣','水晶池','古樹'].includes(o.kind)));
// Island space expansion: progressive gold + player-level gates and visible capacity.
function mv7GridCost(){const n=Number(state.grid?.extra||0);return Math.round(1800*Math.pow(2.05,n));}
mvGridCost=mv7GridCost;
mvExpandGrid=function(){const n=Number(state.grid?.extra||0),need=3+n*2,cost=mv7GridCost();if(state.level<need){toast(`区画拡張にはプレイヤーLv.${need}が必要です`);return}if(state.gold<cost){toast(`区画拡張には ${cost.toLocaleString()} ゴールド必要です`);return}state.gold-=cost;state.grid.extra=n+1;state.grid.width+=2;state.grid.height+=1;renderAll();save(true);toast(`島を拡張！ ${state.grid.width}×${state.grid.height} マスになりました`)};
// Energy capacity upgrades are deliberately expensive and level-gated.
function mv7SyncEnergy(){state.battleEnergyMax=Math.max(3,Math.min(8,Number(state.battleEnergyMax||3)));state.battleEnergy=Math.max(0,Math.min(state.battleEnergyMax,Number(state.battleEnergy??3)));let now=Date.now(),stamp=Number(state.battleEnergyAt||now),elapsed=Math.max(0,now-stamp),gained=Math.floor(elapsed/1500000);if(gained){state.battleEnergy=Math.min(state.battleEnergyMax,state.battleEnergy+gained);stamp+=gained*1500000}if(state.battleEnergy>=state.battleEnergyMax)stamp=now;state.battleEnergyAt=stamp;return state.battleEnergy}
mv5SyncEnergy=mv7SyncEnergy;
const mv7EnergyMarkupCore=mv5EnergyMarkup;
mv5EnergyMarkup=function(){mv7SyncEnergy();let max=state.battleEnergyMax,next=state.battleEnergy>=max?0:Math.max(0,1500000-(Date.now()-Number(state.battleEnergyAt||Date.now()))),mm=Math.floor(next/60000),ss=Math.floor(next%60000/1000),cost=Math.round(4500*Math.pow(3.1,max-3)),need=4+(max-3)*5;return `<div class="mv5-energy mv7-energy"><b>⚔ バトルエナジー</b><span>${state.battleEnergy}/${max}</span><div class="mv5-energy-pips">${Array.from({length:max},(_,i)=>`<i class="${i<state.battleEnergy?'filled':''}"></i>`).join('')}</div><small>${state.battleEnergy>=max?'満タン':`次の回復まで ${mm}分 ${String(ss).padStart(2,'0')}秒`} · 25分ごとに1回復</small><button id="mv7EnergyUpgrade" ${max>=8?'disabled':''}>最大値を拡張（Lv.${need}・🪙 ${cost.toLocaleString()}）</button></div>`};
const mv7RenderEnergyCore=mv5RenderEnergy;function mv7RenderEnergy(){mv7RenderEnergyCore();const b=$('mv7EnergyUpgrade');if(b)b.onclick=()=>{let max=state.battleEnergyMax||3,cost=Math.round(4500*Math.pow(3.1,max-3)),need=4+(max-3)*5;if(max>=8){toast('エナジー最大値は8です');return}if(state.level<need){toast(`プレイヤーLv.${need}が必要です`);return}if(state.gold<cost){toast(`${cost.toLocaleString()}ゴールド必要です`);return}state.gold-=cost;state.battleEnergyMax=max+1;renderAll();save(true);toast(`バトルエナジー上限が${max+1}に拡張されました`)};}
mv5RenderEnergy=mv7RenderEnergy;
// A battle consumes exactly one energy only after a valid battle has actually begun.
const mv7StartBattleCore=startBattle;
startBattle=function(){if(mv7SyncEnergy()<1){mv7RenderEnergy();toast('バトルエナジーがありません');return}mv7StartBattleCore();mv7RenderEnergy()};
// Dragon level cap is 35, with progressively steeper growth requirements.
const mv7FeedCore=feed;
feed=function(uid){const d=dragon(uid);if(!d)return;if(d.level>=35){toast('ドラゴンは最大Lv.35です');return}const old=d.level;mv7FeedCore(uid);const after=dragon(uid);if(after&&after.level>35)after.level=35;if(after&&after.level>old)save(true)};
// Thirty-five named expeditions with distinct opponents and escalating difficulty.
const mv7BattleNames=['若葉の見張り番','灰燼の番犬','深海の守護者','雷鳴の騎士','古石の巨人','嵐翼の追跡者','紅蓮の双頭竜','氷晶の番人','毒花の女王','黒曜の騎兵','砂嵐の狩人','月影の飛竜','溶岩の巨獣','蒼海の魔導竜','雷冠の覇者','忘却の門番','七晶の守護獣','星喰らい','白霜の皇竜','深淵の審判者','烈風の大公','古代樹の精霊王','天雷の巨竜','奈落の双王','紅蓮帝ヴァルグ','氷海帝ネレザ','翠晶の女王','黒天の竜騎士','七属性の試練','終焉の古竜','世界樹の竜王','虚空の覇竜','天穹の守護神','原初の七晶竜','創世竜メディエル'];
const mv7StageCore=mvStageEnemy;
mvStageEnemy=function(stage){let n=Math.max(1,Math.min(35,Number(stage)||1)),base=mv7StageCore(Math.min(6,n));let s=species[(n*3+Math.floor(n/2))%species.length];return {...base,id:s.id,name:mv7BattleNames[n-1],element:s.element,hp:Math.round((90+n*n*8)*(1+n*.045)),atk:Math.round((12+n*2.15)*(1+n*.025)),rate:s.rate}};
function mv7ExtendStages(){const sel=$('stageSelect');if(!sel)return;const keep=Number(sel.value||1);sel.innerHTML=mv7BattleNames.map((name,i)=>`<option value="${i+1}">第${i+1}戦・${name}</option>`).join('');sel.value=String(Math.min(35,Math.max(1,keep)));}
// Full-screen feature windows: island remains the home view; each feature opens as its own panel.
const mv7OpenTabCore=openTab;
openTab=function(name){mv7OpenTabCore(name);document.body.classList.toggle('mv7-window-open',name!=='island');};
function mv7CloseWindow(){openTab('island')}
function mv7InstallWindows(){document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>openTab(t.dataset.tab));document.querySelectorAll('.panel:not(#panel-island)').forEach(p=>{if(!p.querySelector('.mv7-close'))p.insertAdjacentHTML('afterbegin','<button class="mv7-close" type="button" aria-label="閉じる">✕</button>');p.querySelector('.mv7-close').onclick=mv7CloseWindow});}
// Dedicated shop and trinket hall, plus battle portal shortcuts.
function mv7AddFeaturePanels(){const nav=document.querySelector('.tabs');if(nav&&!document.querySelector('[data-tab="shop"]'))nav.insertAdjacentHTML('beforeend','<button class="tab" data-tab="shop">🛒 ショップ</button><button class="tab" data-tab="trinkets">💠 トリンケット場</button><button class="tab" data-tab="portal">🌀 バトルポータル</button>');const main=document.querySelector('main');if(!$('panel-shop'))main.insertAdjacentHTML('beforeend',`<section id="panel-shop" class="panel mv7-feature"><div class="section-head"><div><h2>島の商店</h2><p>島の発展に必要な資源を購入。</p></div></div><div class="mv7-feature-grid"><article><div>🪙</div><b>ゴールド補給</b><p>宝石5個でゴールド1,000</p><button data-buy="gold">💎 5個で交換</button></article><article><div>🥚</div><b>孵化促進</b><p>卵1個の残り時間を30分短縮</p><button data-buy="hatch">🪙 900</button></article><article><div>🍎</div><b>育成セット</b><p>全ドラゴンに育成経験値を付与</p><button data-buy="feed">🪙 1,200</button></article></div></section>`);if(!$('panel-trinkets'))main.insertAdjacentHTML('beforeend',`<section id="panel-trinkets" class="panel mv7-feature"><div class="section-head"><div><h2>トリンケット場</h2><p>戦闘で集めた属性トリンケットを装備。</p></div></div><div id="mv7TrinketList" class="mv7-feature-grid"></div></section>`);if(!$('panel-portal'))main.insertAdjacentHTML('beforeend',`<section id="panel-portal" class="panel mv7-feature"><div class="section-head"><div><h2>バトルポータル</h2><p>遠征先を選び、3体のチームで挑戦。</p></div></div><div id="mv7PortalList" class="mv7-portal-grid"></div><button class="primary" id="mv7PortalEnter">選択した遠征へ進む</button></section>`);}
function mv7RenderFeatures(){const t=$('mv7TrinketList');if(t){const inv=state.trinkets||{};t.innerHTML=(MV4_ELEMENTS||['業火','清流','植物','旋風','雷電','大地','金剛']).map((el,i)=>`<article><div>💠</div><b>${el}トリンケット</b><p>所持数：${Number(inv[el]||0)}</p><small>装備はドラゴン詳細画面から行えます。</small></article>`).join('')}const p=$('mv7PortalList');if(p)p.innerHTML=mv7BattleNames.map((n,i)=>`<button class="mv7-stage ${Number(state.wins||0)>=i?'unlocked':''}" data-stage="${i+1}"><b>第${i+1}戦</b><span>${n}</span><small>${i+1<=Number(state.wins||0)+1?'挑戦可能':'勝利数 '+(i)+' 必要'}</small></button>`).join('');}
function mv7InstallActions(){document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{let k=b.dataset.buy;if(k==='gold'){if(state.gems<5){toast('宝石が足りません');return}state.gems-=5;state.gold+=1000}else if(k==='hatch'){if(state.gold<900||!state.eggs.length){toast('卵と900ゴールドが必要です');return}state.gold-=900;state.eggs[0].readyAt=Math.max(Date.now(),state.eggs[0].readyAt-1800000)}else if(k==='feed'){if(state.gold<1200){toast('ゴールドが足りません');return}state.gold-=1200;state.dragons.forEach(d=>d.xp=Number(d.xp||0)+45)}renderAll();save(true);toast('購入内容を反映しました')});document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{let n=Number(b.dataset.stage);if(n>Number(state.wins||0)+1){toast('前の遠征をクリアしてください');return}$('stageSelect').value=String(n);document.querySelectorAll('[data-stage]').forEach(x=>x.classList.toggle('selected',x===b))});if($('mv7PortalEnter'))$('mv7PortalEnter').onclick=()=>{openTab('battle');$('stageSelect').value=String(Math.min(35,Number(document.querySelector('.mv7-stage.selected')?.dataset.stage||1)))};}
const mv7RenderAllCore=renderAll;
renderAll=function(){mv7RenderAllCore();mv7ExtendStages();mv7RenderFeatures();mv7InstallActions();mv7InstallWindows();};
// Softer, rounder face details to make the whole existing dragon roster cuter.
const mv7DragonSvgCore=dragonSVG;
dragonSVG=function(d,uid='d'){let svg=mv7DragonSvgCore(d,uid);return svg.replace('rx="5.2" ry="4"','rx="6.4" ry="5.4"').replace('rx="1.7" ry="3.2"','rx="2.1" ry="3.8"').replace('</g>\n<path class="glow"','<path d="M178 69q5 4 10 0" fill="none" stroke="#fff4df" stroke-width="1.5" stroke-linecap="round" opacity=".85"/><circle cx="178" cy="73" r="3" fill="#f49a9a" opacity=".5"/><circle cx="202" cy="73" r="3" fill="#f49a9a" opacity=".5"/></g>\n<path class="glow"')};
// Install new UI after the original page has finished defining all systems.
(function(){mv7AddFeaturePanels();mv7ExtendStages();mv7InstallWindows();mv7RenderFeatures();mv7InstallActions();openTab('island');renderAll()})();

/* ==================== BUILD 8 ==================== */
// Energy: validate a complete party, then spend exactly one point only when a new battle is created.
const mv8StartBattleCore=startBattle;
startBattle=function(){
  const ids=['party1','party2','party3'].map(id=>Number($(id)?.value)).filter(Boolean);
  if(ids.length!==3||new Set(ids).size!==3||ids.some(id=>!dragon(id))){toast('異なるドラゴンを3体選択してください');return;}
  mv7SyncEnergy();
  if(state.battleEnergy<1){mv7RenderEnergy();toast('バトルエナジーがありません。回復を待ってください');return;}
  const before=battle;
  mv8StartBattleCore();
  if(battle&&battle!==before&&Array.isArray(battle.team)&&battle.team.length===3){
    state.battleEnergy=Math.max(0,state.battleEnergy-1);
    if(state.battleEnergy<state.battleEnergyMax&&!state.battleEnergyAt)state.battleEnergyAt=Date.now();
    save(true);
  }
  mv7RenderEnergy();
};

// Completed annexes are all valid homes; an unfinished first building must not block a ready annex.
const mv8HouseForCore=mvHouseFor;
mvHouseFor=function(el){
  (state.objects||[]).forEach(o=>{if(o.type==='house'&&o.houseElement===el){o.level=Math.max(1,Number(o.level||1));}});
  return (state.objects||[]).filter(o=>o.type==='house'&&o.houseElement===el&&(!o.readyAt||o.readyAt<=Date.now())).sort((a,b)=>Number(b.level||1)-Number(a.level||1))[0]||null;
};

// Breeding takes real-world time: ordinary species 1-4 hours, Adamant species 6-8 hours.
const mv8BreedCore=breed;
breed=function(){
  const a=dragon($('parentA')?.value),b=dragon($('parentB')?.value);
  if(!a||!b||a.uid===b.uid){toast('異なる親ドラゴンを選んでください');return;}
  const sa=spec(a.species),sb=spec(b.species),pool=species.filter(s=>[sa.element,sb.element].includes(s.element));
  const child=pool[Math.floor(Math.random()*pool.length)]||sa;
  const gem=['adamant','onyx','prism','bastion','luster','geode','crown'].includes(child.id)||sa.element==='金剛'||sb.element==='金剛';
  const hours=gem?(6+Math.random()*2):(1+Math.min(3,((sa.breed+sb.breed)/2)/760000*3));
  const duration=Math.round(hours*60*60*1000);
  const oldBreed=breed; // retain the established cost, house, egg and save flow below
  let cost=250+state.eggs.length*180;
  if(state.gold<cost){toast(`${cost}コイン必要です`);return;}
  const house=mvHouseFor(sa.element);
  if(!house){toast(`${sa.element}属性ハウスが完成していません。先に建築を完了してください`);return;}
  state.gold-=cost;
  const id=Date.now()+Math.floor(Math.random()*999);
  state.eggs.push({id,species:child.id,elements:[...new Set([sa.element,sb.element,child.element])].slice(0,3),readyAt:Date.now()+duration,duration});
  mvXP(25,'繁殖');renderAll();save(true);toast(`${child.name}の卵。孵化まで ${formatTime(duration)}`);
};

// Mine: one gem every 10 minutes, up to 24 stored. Construction is expensive and level-gated.
function mv8MineReady(){state.gemMine=state.gemMine||{built:false,level:0,stored:0,lastAt:Date.now()};const m=state.gemMine,now=Date.now();if(m.built){const elapsed=Math.max(0,now-Number(m.lastAt||now)),earned=Math.floor(elapsed/600000);if(earned){m.stored=Math.min(24,Number(m.stored||0)+earned);m.lastAt+=earned*600000;}if(m.stored>=24)m.lastAt=now;}return m;}
function mv8BuildMine(){const m=mv8MineReady();if(m.built){toast('鉱山はすでに建設済みです');return;}if(state.level<8){toast('鉱山の建設にはプレイヤーLv.8が必要です');return;}if(state.gold<5200){toast('鉱山の建設には5,200ゴールド必要です');return;}state.gold-=5200;m.built=true;m.level=1;m.stored=0;m.lastAt=Date.now();state.objects.push({id:'gem-mine-'+Date.now(),type:'building',kind:'七晶採掘鉱山',icon:'⛏️',x:82,y:72,level:1});renderAll();save(true);toast('七晶採掘鉱山を建設しました！10分ごとにジェムを採掘します');}
function mv8CollectMine(){const m=mv8MineReady();if(!m.built){toast('先に鉱山を建設してください');return;}if(m.stored<1){toast('まだジェムが採掘されていません');return;}const n=m.stored;m.stored=0;m.lastAt=Date.now();state.gems=Number(state.gems||0)+n;renderAll();save(true);toast(`ジェムを${n}個回収しました！`);}
function mv8MineMarkup(){const m=mv8MineReady(),left=m.built&&m.stored<24?Math.max(0,600000-(Date.now()-m.lastAt)):0;return `<section class="mv8-mine-card"><div class="mv8-mine-art">⛏️💎</div><div><h3>七晶採掘鉱山</h3><p>${m.built?'稼働中 · 10分ごとにジェム1個':'未建設 · プレイヤーLv.8 / 5,200ゴールド'}</p><b>保管ジェム：${m.stored}/24</b><small>${m.built?(m.stored>=24?'保管庫が満杯':`次の採掘まで ${Math.ceil(left/60000)}分`):'建設後、時間経過で自動採掘'}</small></div><div class="mv8-mine-actions">${m.built?'<button id="mv8MineCollect">💎 回収する</button>':'<button id="mv8MineBuild">鉱山を建設 🪙 5,200</button>'}</div></section>`;}

// Milestones clearly show player level, victories, and each unlock condition.
function mv8CheckAdamant(){state.unlocked=state.unlocked||[];state.discovered=state.discovered||[];if(Number(state.wins||0)>=17&&Number(state.level||1)>=9&&!state.discovered.includes('adamant')){state.discovered.push('adamant');if(!state.dragons.some(d=>d.species==='adamant')&&state.dragons.length<mvHabitatCapacity()){state.dragons.push({uid:state.nextUid++,species:'adamant',level:1,xp:0,hp:190,shape:'Toughest',elements:['金剛']});toast('マイルストーン達成！アダマンティスが島にやってきました！');}state.unlocked.push('金剛');save(true);}}
function mv8MilestoneMarkup(){mv8CheckAdamant();const milestones=[{name:'風属性の解放',desc:'プレイヤーLv.4',ok:state.level>=4},{name:'雷属性の解放',desc:'プレイヤーLv.7',ok:state.level>=7},{name:'鉱山建設',desc:'プレイヤーLv.8・5,200ゴールド',ok:!!state.gemMine?.built},{name:'金剛属性・アダマンティス',desc:'遠征17勝以上 ＋ プレイヤーLv.9',ok:state.discovered?.includes('adamant')},{name:'七晶神殿',desc:'アダマンティスを含む金剛竜3体 Lv.5以上',ok:Number(state.temples?.['金剛']||0)>0}];return `<section class="mv8-milestone-card"><h3>🏆 島のマイルストーン</h3><div class="mv8-progress"><b>プレイヤー Lv.${state.level}</b><span>遠征勝利 ${state.wins||0}回</span><span>ドラゴン ${state.dragons.length}体</span></div>${milestones.map((m,i)=>`<article class="mv8-milestone ${m.ok?'done':''}"><i>${m.ok?'✓':i+1}</i><div><b>${m.name}</b><small>${m.desc}</small></div><strong>${m.ok?'解放済み':'未解放'}</strong></article>`).join('')}</section>`;}
function mv8AddPanels(){const nav=document.querySelector('.tabs'),main=document.querySelector('main');if(nav&&!document.querySelector('[data-tab="milestones"]'))nav.insertAdjacentHTML('beforeend','<button class="tab" data-tab="milestones">🏆 マイルストーン</button>');if(!$('panel-milestones'))main.insertAdjacentHTML('beforeend','<section id="panel-milestones" class="panel mv8-feature"><div class="section-head"><div><h2>マイルストーン</h2><p>現在のレベルと解放状況、次の目標を確認。</p></div></div><div id="mv8Milestones"></div></section>');if(!$('mv8MineHost'))$('panel-island').insertAdjacentHTML('beforeend','<div id="mv8MineHost"></div>');}
function mv8Render(){mv8CheckAdamant();const host=$('mv8MineHost');if(host){host.innerHTML=mv8MineMarkup();if($('mv8MineBuild'))$('mv8MineBuild').onclick=mv8BuildMine;if($('mv8MineCollect'))$('mv8MineCollect').onclick=mv8CollectMine;}const ms=$('mv8Milestones');if(ms)ms.innerHTML=mv8MilestoneMarkup();}

// Enemies now announce and use elemental abilities; enemy skill rank scales with expedition stage.
const mv8EnemyActionCore=mv3EnemyAction;
mv3EnemyAction=function(log){
  const aliveEnemy=(battle?.enemies||[]).filter(e=>e.hp>0);const before=Number(battle?.enemyTurn||0);
  mv8EnemyActionCore(log);
  if(!battle||battle.done||!aliveEnemy.length)return;
  const enemy=aliveEnemy[0],living=battle.team.filter(x=>x.hp>0);if(!living.length)return;
  const target=living[(Number(battle.enemyTurn||0)+Number(state.stage||1))%living.length]||living[0];
  enemy.skillLevel=Math.max(1,Math.min(7,1+Math.floor((Number(state.stage||1)-1)/5)));
  if((before+1)%2!==0)return;
  const rank=enemy.skillLevel,el=enemy.element;let name='';
  if(el==='業火'){mv3AddStatus(target,'burn',2,2+rank*1.4);name='灼熱の爪';}
  else if(el==='清流'){enemy.hp=Math.min(enemy.maxHp,enemy.hp+rank*7);name='再生の水脈';}
  else if(el==='植物'){mv3AddStatus(target,'poison',2,2+rank*1.2);name='胞子散布';}
  else if(el==='旋風'){mv3AddStatus(target,'slow',2,rank);name='旋風封じ';}
  else if(el==='雷電'){mv3AddStatus(target,'stun',1);name='雷撃麻痺';}
  else if(el==='大地'){mv3AddStatus(enemy,'armor',2,rank);name='岩甲';}
  else if(el==='金剛'){mv3AddStatus(enemy,'shield',2,rank*3);name='晶壁障壁';}
  if(name)log.push(`敵スキル：${enemy.name}の「${name}」Lv.${rank}！`);
};

// Add skill ranks beside each allied element button and show enemy skill ranks in enemy cards.
const mv8RenderSkillsCore=renderBattleSkills;
renderBattleSkills=function(){mv8RenderSkillsCore();if(!battle)return;document.querySelectorAll('#battleSkillDock .element-drag').forEach(btn=>{const uid=Number(btn.dataset.uid),d=dragon(uid),el=btn.dataset.element;if(!d)return;const rank=Number(d.skillNodes?.[el]||state.skillNodes?.[el]||0);let tag=btn.querySelector('.mv8-skill-rank');if(!tag){tag=document.createElement('small');tag.className='mv8-skill-rank';btn.appendChild(tag);}tag.textContent=`スキルLv.${rank}`;});document.querySelectorAll('#enemyFighter .enemy-slot').forEach((slot,i)=>{const e=battle.enemies[i];if(!e)return;let tag=slot.querySelector('.mv8-enemy-skill');if(!tag){tag=document.createElement('small');tag.className='mv8-enemy-skill';slot.querySelector('.battle-unit-info')?.appendChild(tag);}if(tag)tag.textContent=`敵スキルLv.${Math.max(1,Math.min(7,1+Math.floor((Number(state.stage||1)-1)/5)))}`;});};

// Mine progress is calculated on every render and while the page remains open.
const mv8RenderAllCore=renderAll;
renderAll=function(){mv8RenderAllCore();mv8Render();};
(function(){mv8AddPanels();mv8Render();const oldOpen=openTab;openTab=function(name){oldOpen(name);document.body.classList.toggle('mv7-window-open',name!=='island');};document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>openTab(t.dataset.tab));document.querySelectorAll('.panel:not(#panel-island)').forEach(p=>{if(!p.querySelector('.mv7-close'))p.insertAdjacentHTML('afterbegin','<button class="mv7-close" type="button" aria-label="閉じる">✕</button>');p.querySelector('.mv7-close').onclick=()=>openTab('island');});renderAll();setInterval(()=>{if(state.gemMine?.built){mv8MineReady();mv8Render();save(true);}},60000);})();

// Build 8 balance and legacy-save migration.
(function mv8BalanceAndMigration(){
  const gemStats={adamant:[150,19,8],onyx:[165,18,8],prism:[138,22,9],bastion:[205,16,9],luster:[145,23,10],geode:[185,20,10],crown:[170,22,11]};
  Object.entries(gemStats).forEach(([id,v])=>{const s=spec(id);if(s&&s.element==='金剛'){s.hp=v[0];s.atk=v[1];s.rate=v[2];}});
  (state.eggs||[]).forEach(e=>{if(Number(e.duration||0)<3600000){const gem=['adamant','onyx','prism','bastion','luster','geode','crown'].includes(e.species);const hours=gem?7:Math.max(1,Math.min(4,1+(Number(spec(e.species).breed||90000)/760000)*3));e.duration=Math.round(hours*3600000);e.readyAt=Math.max(Number(e.readyAt||0),Date.now()+e.duration);}});
})();
// Retry the Adamant milestone grant when habitat space becomes available.
const mv8CheckAdamantCore=mv8CheckAdamant;
mv8CheckAdamant=function(){state.unlocked=state.unlocked||[];state.discovered=state.discovered||[];if(Number(state.wins||0)>=17&&Number(state.level||1)>=9){if(!state.discovered.includes('adamant'))state.discovered.push('adamant');if(!state.dragons.some(d=>d.species==='adamant')){state.dragons.push({uid:state.nextUid++,species:'adamant',level:1,xp:0,hp:150,shape:'Toughest',elements:['金剛']});if(!state.unlocked.includes('金剛'))state.unlocked.push('金剛');save(true);toast('マイルストーン達成！アダマンティスが島にやってきました！');}}};
// Correctly identify the enemy whose turn was just executed.
const mv8EnemySkillCore=mv8EnemyActionCore;
mv3EnemyAction=function(log){const arr=battle?.enemies||[],start=Number(battle?.enemyTurn||0);let acted=null;for(let n=0;n<arr.length;n++){const e=arr[(start+n)%arr.length];if(e&&e.hp>0){acted=e;break;}}const before=Number(battle?.enemyTurn||0);mv8EnemySkillCore(log);if(!battle||battle.done||!acted)return;const living=battle.team.filter(x=>x.hp>0);if(!living.length)return;const target=living[(Number(battle.enemyTurn||0)+Number(state.stage||1))%living.length]||living[0];acted.skillLevel=Math.max(1,Math.min(7,1+Math.floor((Number(state.stage||1)-1)/5)));if((before+1)%2!==0)return;const rank=acted.skillLevel,el=acted.element;let name='';if(el==='業火'){mv3AddStatus(target,'burn',2,2+rank*1.4);name='灼熱の爪'}else if(el==='清流'){acted.hp=Math.min(acted.maxHp,acted.hp+rank*7);name='再生の水脈'}else if(el==='植物'){mv3AddStatus(target,'poison',2,2+rank*1.2);name='胞子散布'}else if(el==='旋風'){mv3AddStatus(target,'weaken',1);name='旋風封じ'}else if(el==='雷電'){mv3AddStatus(target,'stun',1);name='雷撃麻痺'}else if(el==='大地'){mv3AddStatus(acted,'armor',2,rank);name='岩甲'}else if(el==='金剛'){mv3AddStatus(acted,'shield',2,rank*3);name='晶壁障壁'}if(name)log.push(`敵スキル：${acted.name}の「${name}」Lv.${rank}！`);};

// Final start handler calls the unwrapped battle constructor so energy is charged exactly once.
startBattle=function(){
  const ids=['party1','party2','party3'].map(id=>Number($(id)?.value)).filter(Boolean);
  if(ids.length!==3||new Set(ids).size!==3||ids.some(id=>!dragon(id))){toast('異なるドラゴンを3体選択してください');return;}
  mv7SyncEnergy();if(state.battleEnergy<1){mv7RenderEnergy();toast('バトルエナジーがありません。回復を待ってください');return;}
  const before=battle;
  mv5StartBattleCore();
  if(battle&&battle!==before&&Array.isArray(battle.team)&&battle.team.length===3){
    battle.team.forEach(x=>{const d=dragon(x.uid),s=spec(d.species);x.max=Math.round(s.hp*(1+(d.level-1)*.15)*(1+([0,.05,.10,.14,.18][Math.min(4,Number(d.trinketRank||0))]||0)));x.hp=x.max;});
    state.battleEnergy=Math.max(0,state.battleEnergy-1);if(state.battleEnergy<state.battleEnergyMax&&!state.battleEnergyAt)state.battleEnergyAt=Date.now();
    mv3RenderBattleUnits();renderBattleSkills();updateBattle();save(true);
  }
  mv7RenderEnergy();
};
renderAll();

/* ==================== BUILD 9: STABILITY + TRIAD DRAGONS ==================== */
const MV9_TRIAD_SPECIES = [
  {id:'arcanis',name:'アークレイヴ',element:'業火',elements:['業火','旋風','雷電'],colors:['#8c3b28','#e5b45a','#4c9ac3','#fff0c4'],hp:174,atk:29,rate:13,desc:'熔鋼の冠角と三重の翼膜を持つ古代竜。胸の火核を風脈が包み、雷光が鱗の継ぎ目を走る。',breed:620000,shape:9},
  {id:'thalassyr',name:'タラシリオン',element:'清流',elements:['清流','植物','大地'],colors:['#176c91','#7dd8d0','#d6f4ff','#e9f5c9'],hp:218,atk:24,rate:14,desc:'深海の鰭、古樹の枝角、岩盤の甲殻を併せ持つ巨竜。背の珊瑚冠には淡い潮光が灯る。',breed:650000,shape:10},
  {id:'briarion',name:'ブライアグラ',element:'大地',elements:['大地','業火','植物'],colors:['#526b36','#c78a45','#a8d86c','#f0d6a0'],hp:236,atk:26,rate:15,desc:'苔むす岩鎧に熾火の鉱脈が走る森の守護竜。肩から伸びる枝角と花弁状の尾飾りが特徴。',breed:680000,shape:11},
  {id:'tempestral',name:'テンペストラ',element:'雷電',elements:['雷電','清流','旋風'],colors:['#4d4d92','#b8c4e8','#83dfff','#f4f2ff'],hp:188,atk:32,rate:16,desc:'嵐の眼を巡る三重属性竜。銀青の長翼、稲妻の冠、流線形の尾羽を持つ。',breed:710000,shape:12}
];
MV9_TRIAD_SPECIES.forEach(s=>{const old=species.find(x=>x.id===s.id);if(old)Object.assign(old,s);else species.push(s)});
Object.assign(MV3_BODY,{arcanis:'Winged',thalassyr:'Crawling',briarion:'Toughest',tempestral:'Winged'});

function mv9DragonElements(d){const s=spec(d.species);return [...new Set([...(Array.isArray(d?.elements)?d.elements:[]),...(Array.isArray(s.elements)?s.elements:[]),s.element].filter(el=>(el==='金剛'||Object.prototype.hasOwnProperty.call(mvElements,el))))].slice(0,3)}
function mv9Safe(label,fn){try{return fn()}catch(err){console.error(`[Medievalville ${label}]`,err);toast(`${label}でエラーが発生しました。セーブ内容は維持されています`);return undefined}}

// Normalize older saves without deleting player progress or unknown optional systems.
const mv9NormalizeCore=mvNormalize;
mvNormalize=function(input){
  const z=mv9NormalizeCore(input||{});
  z.dragons=(Array.isArray(z.dragons)?z.dragons:[]).map((d,i)=>{
    // Keep valid-looking IDs even when their species definition is registered by a later build script.
    // Previously every not-yet-registered ID was overwritten with 'ember' (Ignis).
    const valid=(typeof d?.species==='string'&&d.species.trim())?d.species:'ember';
    const s=spec(valid),elements=Array.isArray(d.elements)&&d.elements.length?d.elements:mv9DragonElements({species:valid});
    return {...d,uid:Number.isFinite(Number(d.uid))?Number(d.uid):i+1,species:valid,level:Math.max(1,Math.min(35,Number(d.level)||1)),xp:Math.max(0,Number(d.xp)||0),hp:Math.max(0,Number(d.hp??s.hp)),elements:[...new Set([...elements,...(Array.isArray(s.elements)?s.elements:[]),s.element])].filter(el=>(el==='金剛'||Object.prototype.hasOwnProperty.call(mvElements,el))).slice(0,3)};
  });
  // Preserve eggs whose species definitions are loaded by later build scripts.
  z.eggs=(Array.isArray(z.eggs)?z.eggs:[]).filter(e=>e&&typeof e.species==='string'&&e.species.trim()).map(e=>({...e,elements:[...new Set([...(Array.isArray(e.elements)?e.elements:[]),...(spec(e.species).elements||[]),spec(e.species).element])].filter(el=>(el==='金剛'||Object.prototype.hasOwnProperty.call(mvElements,el))).slice(0,3),duration:Math.max(60000,Number(e.duration)||3600000),readyAt:Math.max(0,Number(e.readyAt)||Date.now())}));
  z.discovered=Array.from(new Set([...(Array.isArray(z.discovered)?z.discovered:[]),...z.dragons.map(d=>d.species)]));
  z.nextUid=Math.max(Number(z.nextUid)||1,...z.dragons.map(d=>d.uid+1));
  z.party=[...new Set((Array.isArray(z.party)?z.party:[]).map(Number).filter(id=>z.dragons.some(d=>d.uid===id)))].slice(0,3);z.dragons.forEach(d=>{if(z.party.length<3&&!z.party.includes(d.uid))z.party.push(d.uid)});
  z.battleEnergyMax=Math.max(3,Math.min(8,Number(z.battleEnergyMax)||3));
  z.battleEnergy=Math.max(0,Math.min(z.battleEnergyMax,Number(z.battleEnergy??z.battleEnergyMax)));
  z.battleEnergyAt=Number(z.battleEnergyAt)||Date.now();
  z.gemMine=z.gemMine&&typeof z.gemMine==='object'?{built:!!z.gemMine.built,level:Math.max(0,Number(z.gemMine.level)||0),stored:Math.max(0,Math.min(24,Number(z.gemMine.stored)||0)),lastAt:Number(z.gemMine.lastAt)||Date.now()}: {built:false,level:0,stored:0,lastAt:Date.now()};
  return z;
};
state=mv9Normalize(state);

// Three-attribute breeding: all three inherited elements are retained, and any matching completed house can host the eggling.
breed=function(){
  const a=dragon($('parentA')?.value),b=dragon($('parentB')?.value);
  if(!a||!b||a.uid===b.uid){toast('異なる親ドラゴンを2体選んでください');return;}
  const ae=mv9DragonElements(a),be=mv9DragonElements(b),parentSet=new Set([...ae,...be]);
  const parentHouse=ae.map(el=>mvHouseFor(el)).find(Boolean);
  if(!parentHouse){toast(`親Aの属性（${ae.join('・')}）に対応する完成済みハウスが必要です`);return;}
  const cost=250+state.eggs.length*180;
  if(Number(state.gold)<cost){toast(`${cost.toLocaleString()}ゴールド必要です`);return;}
  const pool=species.filter(s=>[...new Set([...(s.elements||[]),s.element])].some(el=>parentSet.has(el)));
  const child=pool[Math.floor(Math.random()*pool.length)]||spec(a.species);
  const childElements=[...new Set([...(child.elements||[]),child.element,...ae,...be])].filter(el=>(el==='金剛'||Object.prototype.hasOwnProperty.call(mvElements,el))).slice(0,3);
  const triad=childElements.length===3;
  const hours=triad?(6+Math.random()*2):(1+Math.min(3,((spec(a.species).breed+spec(b.species).breed)/2)/760000*3));
  const duration=Math.round(hours*3600000),id=Date.now()+Math.floor(Math.random()*100000);
  state.gold-=cost;
  state.eggs.push({id,species:child.id,elements:childElements,readyAt:Date.now()+duration,duration});
  mvXP(25,'三属性交配研究');renderAll();save(true);
  toast(`${child.name}の卵が生まれました（${childElements.join('・')}）・孵化まで ${formatTime(duration)}`);
};

// Hatch using any matching completed house; capacity is checked once per actual resident.
hatch=function(id){
  const egg=state.eggs.find(e=>String(e.id)===String(id));
  if(!egg){toast('卵が見つかりません');return;}
  if(Number(egg.readyAt)>Date.now()){toast(`孵化まで ${formatTime(egg.readyAt-Date.now())}`);return;}
  
  const elements=[...new Set([...(egg.elements||[]),...(spec(egg.species).elements||[]),spec(egg.species).element])].filter(el=>(el==='金剛'||Object.prototype.hasOwnProperty.call(mvElements,el)));
  const homes=elements.flatMap(el=>{const list=(state.objects||[]).filter(o=>o.type==='house'&&o.houseElement===el&&(!o.readyAt||o.readyAt<=Date.now())).sort((a,b)=>Number(b.level||1)-Number(a.level||1));return list.map((house,index)=>{const capacity=4*Math.max(1,Number(house.level)||1);const occupants=state.dragons.filter(d=>d.houseId===house.id||(!d.houseId&&index===0&&mv9DragonElements(d).includes(el))).length;return {el,house,capacity,occupants};});}).filter(x=>x.occupants<x.capacity).sort((x,y)=>(x.occupants/x.capacity)-(y.occupants/y.capacity));
  if(!homes.length){toast(`孵化には ${elements.join(' / ')} のいずれかの完成済みハウスと空き枠が必要です`);return;}
  const home={el:homes[0].el,house:homes[0].house},s=spec(egg.species);
  const d={uid:Number(state.nextUid)||1,species:egg.species,level:1,xp:0,hp:s.hp,shape:MV3_BODY[egg.species]||s.shape||'Winged',colors:null,elements:[home.el,...elements.filter(el=>el!==home.el)].slice(0,3),houseId:home.house.id};
  state.nextUid=d.uid+1;state.dragons.push(d);state.discovered=state.discovered||[];if(!state.discovered.includes(d.species))state.discovered.push(d.species);
  state.eggs=state.eggs.filter(e=>String(e.id)!==String(egg.id));mvXP(40,'三属性孵化');renderAll();save(true);toast(`${s.name}が誕生！ ${d.elements.join('・')}属性の巣に入居しました`);
};

// Start the actual 3-vs-3 battle core, then spend exactly one energy after the team is created.
startBattle=function(){
  const ids=['party1','party2','party3'].map(id=>Number($(id)?.value));
  if(ids.some(id=>!id||!dragon(id))||new Set(ids).size!==3){toast('出場ドラゴンを重複なしで3体選択してください');return;}
  mv7SyncEnergy();if(state.battleEnergy<1){mv7RenderEnergy();toast('バトルエナジーがありません。回復後に再挑戦してください');return;}
  const before=battle;
  mv5StartBattleCore();
  if(!battle||battle===before||!Array.isArray(battle.team)||battle.team.length!==3||!Array.isArray(battle.enemies)||battle.enemies.length!==3){toast('バトルの準備に失敗しました。エナジーは消費していません');return;}
  battle.team.forEach(x=>{const d=dragon(x.uid),s=spec(d.species),rank=Math.min(4,Number(d.trinketRank||0));x.max=Math.round(s.hp*(1+(d.level-1)*.15)*(1+([0,0.05,0.10,0.14,0.18][rank]||0)));x.hp=x.max;});
  const triad=battle.team.some(x=>mv9DragonElements(dragon(x.uid)).length===3);
  if(triad){battle.team.forEach(x=>{x.max=Math.round(x.max*1.08);x.hp=x.max;});battle.triadResonance=true;}
  state.battleEnergy=Math.max(0,state.battleEnergy-1);
  if(!state.battleEnergyAt)state.battleEnergyAt=Date.now();
  mv3RenderBattleUnits();renderBattleSkills();updateBattle();
  if(triad)$('battleLog').textContent+='\n✦ 三属性共鳴：味方全員の最大HPが8%上昇！';
  save(true);mv7RenderEnergy();
};

// A small research window documents the new dragons without exposing locked artwork before discovery.
function mv9AddResearchPanel(){
  const nav=document.querySelector('.tabs'),main=document.querySelector('main');
  if(nav&&!document.querySelector('[data-tab="triad-research"]'))nav.insertAdjacentHTML('beforeend','<button class="tab" data-tab="triad-research">✧ 三属性研究</button>');
  if(main&&!$('panel-triad-research'))main.insertAdjacentHTML('beforeend','<section id="panel-triad-research" class="panel mv9-research"><div class="section-head"><div><h2>三属性竜の研究記録</h2><p>複数属性を受け継ぐ希少種。交配で発見し、3対3戦闘では三属性共鳴を発動。</p></div></div><div id="mv9TriadGrid" class="mv9-triad-grid"></div><div class="mv9-resonance-note"><b>✦ 三属性共鳴</b><span>出場チームに三属性竜が1体以上いると、味方3体の最大HPが8%上昇します。</span></div></section>');
}
function mv9RenderResearch(){const host=$('mv9TriadGrid');if(!host)return;host.innerHTML=MV9_TRIAD_SPECIES.map(s=>{const found=(state.discovered||[]).includes(s.id);return `<article class="mv9-triad-card ${found?'found':'locked'}"><div class="mv9-triad-art">${found?dragonSVG({species:s.id,elements:s.elements},'mv9'+s.id):'<span class="mv9-unknown">?</span>'}</div><div class="mv9-triad-copy"><b>${found?s.name:'未発見の三属性竜'}</b><small>${s.elements.join(' ・ ')}</small><p>${found?s.desc:'親ドラゴンの属性を組み合わせると、交配候補に現れます。'}</p><span>HP ${s.hp} · 攻撃 ${s.atk} · 🪙/分 ${s.rate}</span></div></article>`}).join('');}

// Safe save queue prevents rapid UI actions from racing and overwriting newer progress.
let mv9SaveQueue=Promise.resolve();
save=function(silent=false){
  mvSaveEnabled=true;state.lastTick=Date.now();
  let snapshot;try{snapshot=JSON.parse(JSON.stringify(state));}catch(err){console.error('Save snapshot failed',err);toast('保存データを作成できませんでした');return Promise.resolve(false);}
  try{localStorage.setItem("dragonIslandSave",JSON.stringify(snapshot));}catch(_){}
  mv9SaveQueue=mv9SaveQueue.catch(()=>false).then(()=>mvWrite(snapshot)).then(()=>{try{localStorage.setItem('dragonIslandSave',JSON.stringify(snapshot));}catch(_){}if(!silent)toast('島の状態を保存しました');return true;}).catch(err=>{console.error('Save failed',err);try{localStorage.setItem('dragonIslandSave',JSON.stringify(snapshot));if(!silent)toast('ローカル保存に切り替えました');return true;}catch(localErr){console.error('Fallback save failed',localErr);if(!silent)toast('保存できませんでした。空き容量を確認してください');return false;}});
  return mv9SaveQueue;
};
mvDeleteSave=async function(){if(!confirm('Medievalvilleのセーブデータを削除しますか？'))return;try{await mvDelete();}catch(err){console.warn('IndexedDB delete failed; local save will still be cleared',err);}try{localStorage.removeItem('dragonIslandSave');}catch(_){}state=mv9Normalize(fresh());selectedUid=null;battle=null;renderAll();save(true);toast('セーブデータを削除しました');};

// Reconnect controls to the final implementations; older inline handlers had captured obsolete functions.
$('breedBtn').onclick=()=>mv9Safe('交配',()=>breed());
$('battleStart').onclick=()=>mv9Safe('バトル開始',()=>startBattle());
$('saveBtn').onclick=()=>mv9Safe('保存',()=>save());
$('loadBtn').onclick=()=>mv9Safe('ロード',()=>mvLoad());
$('deleteSaveBtn').onclick=()=>mv9Safe('セーブ削除',()=>mvDeleteSave());

const mv9RenderAllCore=renderAll;
renderAll=function(){mv9RenderAllCore();mv9RenderResearch();};
mv9AddResearchPanel();
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>mv9Safe('画面切替',()=>openTab(t.dataset.tab)));
document.querySelectorAll('.panel:not(#panel-island)').forEach(p=>{if(!p.querySelector('.mv7-close'))p.insertAdjacentHTML('afterbegin','<button class="mv7-close" type="button" aria-label="閉じる">✕</button>');p.querySelector('.mv7-close').onclick=()=>openTab('island');});
renderAll();

// The primary branch remains unchanged; triad dragons gain usable secondary and tertiary branches.
const mv9RenderSkillsCore=renderSkills;
renderSkills=function(){
  mv9RenderSkillsCore();
  const host=$('skillTrees');if(!host)return;
  const multi=state.dragons.filter(d=>mv9DragonElements(d).length>1);
  if(!multi.length)return;
  const names=['属性共鳴','複合ブレス','元素連鎖'];
  const section=document.createElement('section');section.className='mv9-secondary-skills';
  section.innerHTML=`<h3>✧ 三属性ドラゴン・複合属性の枝</h3><p>主属性以外の属性スキルも個体ごとに習得できます。</p>`+multi.map(d=>{
    const els=mv9DragonElements(d),secondary=els.filter(el=>el!==spec(d.species).element&&mvElements[el]);
    return `<article class="mv9-secondary-dragon"><b>${spec(d.species).name} · ${els.join(' / ')}</b><div class="mv9-secondary-branches">${secondary.map(el=>{const rank=Number(d.skillNodes?.[el]||0);return `<div class="mv9-secondary-branch"><strong>${mvElements[el].icon} ${el}</strong>${names.map((name,i)=>{const cost=[2,4,6][i],need=[4,8,12][i],learned=rank>=i+1,ok=rank===i&&state.level>=need&&d.level>=i+1&&state.skillPoints>=cost;return `<div class="mv9-secondary-node"><span>${learned?'✓ ':''}${name} · ${cost}pt · Lv.${need}</span><button type="button" data-mv9-dragon="${d.uid}" data-mv9-element="${el}" data-mv9-rank="${i+1}" ${learned||!ok?'disabled':''}>${learned?'習得済み':'習得'}</button></div>`}).join('')}</div>`}).join('')}</div></article>`;
  }).join('');
  host.appendChild(section);
  section.querySelectorAll('[data-mv9-dragon]').forEach(btn=>btn.onclick=()=>mv9Safe('複合属性スキル',()=>{
    const d=dragon(btn.dataset.mv9Dragon),el=btn.dataset.mv9Element,rank=Number(btn.dataset.mv9Rank),cost=[2,4,6][rank-1],need=[4,8,12][rank-1];
    if(!d||!mv9DragonElements(d).includes(el)||Number(d.skillNodes?.[el]||0)!==rank-1||state.level<need||d.level<rank||state.skillPoints<cost)return;
    d.skillNodes=d.skillNodes||{};d.skillNodes[el]=rank;state.skillPoints-=cost;mvXP(15,'複合属性研究');renderAll();save(true);toast(`${spec(d.species).name}が${el}の複合スキルを習得！`);
  }));
};

// Keep storage writes disabled until the newest IndexedDB/local backup has been reconciled.
const mv9SaveReadyCore=save;
save=function(silent=false){if(!window.mv9StorageReady)return Promise.resolve(false);return mv9SaveReadyCore(silent);};
// Count all completed elemental houses together so annexes really increase island capacity.
mvHabitatCapacity=function(){const base=3+Math.max(0,Number(state.habitatLevel||1)-1)*2;const total=(state.objects||[]).filter(o=>o.type==='house'&&(!o.readyAt||o.readyAt<=Date.now())).reduce((n,o)=>n+4*Math.max(1,Number(o.level)||1),0);return Math.max(base,total);};
// Reconcile IndexedDB and local backup once, then enable all automatic writes.
mvLoad=async function(){
  let dbSave=null,localSave=null;
  try{dbSave=await mvRead();}catch(err){console.warn('IndexedDB read unavailable; using local backup',err);}
  try{const raw=localStorage.getItem('dragonIslandSave');if(raw)localSave=JSON.parse(raw);}catch(err){console.warn('Local save could not be parsed',err);}
  const chosen=localSave&&Number(localSave.lastTick||0)>=Number(dbSave?.lastTick||0)?localSave:(dbSave||localSave);
  if(chosen)state=mv9Normalize(chosen);else state=mv9Normalize(state);
  window.mv9StorageReady=true;
  renderAll();renderBattle();renderSkills();await save(true);return true;
};
window.mv9StorageReady=false;
renderAll();
// Build 11 owns startup reconciliation; the legacy loader is intentionally disabled.

// Display inherited attributes consistently in the egg list, dragon index and dictionary.
const mv9RenderBreedCore=renderBreed;
renderBreed=function(){const a=$('parentA')?.value,b=$('parentB')?.value;mv9RenderBreedCore();if($('parentA')&&dragon(a))$('parentA').value=a;if($('parentB')&&dragon(b))$('parentB').value=b;document.querySelectorAll('#eggArea .egg-card').forEach((card,i)=>{const egg=state.eggs[i];if(!egg)return;const line=card.querySelector('small');if(line)line.textContent=`${(egg.elements||[spec(egg.species).element]).join('・')}属性 · 孵化時間 ${formatTime(egg.duration)}`;});};
const mv9RenderBookCore=renderBook;
renderBook=function(){mv9RenderBookCore();const cards=document.querySelectorAll('#bookGrid .mv6-dictionary-card');cards.forEach((card,i)=>{const s=species[i],line=card.querySelector('small');if(s&&line)line.textContent=`${(s.elements||[s.element]).join('・')}属性 · ${(state.discovered||[]).includes(s.id)?'発見済み':'未発見'}`;});};
const mv9RenderBattleCore=renderBattle;
renderBattle=function(){mv9RenderBattleCore();['party1','party2','party3'].forEach(id=>$(id)?.querySelectorAll('option').forEach(o=>{const d=dragon(o.value);if(d)o.textContent=`${spec(d.species).name}（${mv9DragonElements(d).join('・')} · Lv.${d.level}）`;}));};
const mv9RenderBreedLabelsCore=renderBreed;
renderBreed=function(){mv9RenderBreedLabelsCore();[$('parentA'),$('parentB')].forEach(sel=>sel?.querySelectorAll('option').forEach(o=>{const d=dragon(o.value);if(d)o.textContent=`${spec(d.species).name}（${mv9DragonElements(d).join('・')} · Lv.${d.level}）`;}));};

// One-time incubation migration also covers saves that existed only in IndexedDB.
const mv9NormalizeEggCore=mv9Normalize;
mv9Normalize=function(input){const z=mv9NormalizeEggCore(input),now=Date.now();z.eggs=z.eggs.map(e=>{if(Number(e.duration||0)>=3600000||e.incubationMigrated)return e;const s=spec(e.species),gem=['adamant','onyx','prism','bastion','luster','geode','crown'].includes(e.species)||s.element==='金剛';const hours=gem?7:Math.max(1,Math.min(4,1+(Number(s.breed||90000)/760000)*3));const duration=Math.round(hours*3600000);return {...e,duration,readyAt:Math.max(Number(e.readyAt)||0,now+duration),incubationMigrated:true};});return z;};
const mv9RenderIslandCore=renderIsland;
renderIsland=function(){mv9RenderIslandCore();document.querySelectorAll('.dragon-object[data-object]').forEach(node=>{const d=dragon(node.dataset.object.slice(1));if(!d?.houseId)return;const house=state.objects.find(o=>o.id===d.houseId&&o.type==='house'&&(!o.readyAt||o.readyAt<=Date.now()));if(!house)return;const residents=state.dragons.filter(x=>x.houseId===house.id),index=Math.max(0,residents.findIndex(x=>x.uid===d.uid));node.style.left=`${house.x+((index%3)-1)*3}%`;node.style.top=`${house.y+7+Math.floor(index/3)*2}%`;node.classList.add('inside-house');});};

/* ==================== BUILD 10: ONLINE ARENA + ISLAND EXPANSION ==================== */
const MV10_SPECIES=[
 {id:'ten',name:'テン',element:'金剛',elements:['金剛','雷電','植物'],colors:['#b69a48','#fff0a1','#51472b','#e6f3a9'],hp:310,atk:46,rate:24,desc:'三晶の冠と金剛の外殻を持つ限定竜。雷電の紋が翼に走り、植物の花冠が尾を彩る。',breed:980000,shape:'Toughest'},
 {id:'aetherion',name:'エーテリオン',element:'旋風',elements:['旋風','清流','雷電'],colors:['#6b80b5','#dceaff','#303b70','#b9f3ff'],hp:285,atk:51,rate:22,desc:'雲海を渡る蒼銀の三属性竜。羽根の先に水晶の鈴飾りを持つ。',breed:920000,shape:'Winged'},
 {id:'verdantor',name:'ヴェルダント',element:'植物',elements:['植物','大地','清流'],colors:['#4d985d','#d8f3a1','#244e37','#f5d99a'],hp:340,atk:43,rate:23,desc:'森と泉を守る柔らかな苔甲の竜。背には若葉と小さな花が咲く。',breed:950000,shape:'Crawling'},
 {id:'obsidrax',name:'オブシドラクス',element:'金剛',elements:['金剛','業火','大地'],colors:['#635d78','#e3b8ff','#28263f','#f6c078'],hp:365,atk:48,rate:25,desc:'黒曜の鎧と熔岩の光脈を持つ重厚な古竜。額の結晶が淡く輝く。',breed:1100000,shape:'Toughest'}
];
MV10_SPECIES.forEach(s=>{const old=species.find(x=>x.id===s.id);if(old)Object.assign(old,s);else species.push(s)});
Object.assign(MV3_BODY,{ten:'Toughest',aetherion:'Winged',verdantor:'Crawling',obsidrax:'Toughest'});
function mv10Elements(d){return [...new Set([...(d?.elements||[]),...(spec(d?.species).elements||[]),spec(d?.species).element].filter(Boolean))].slice(0,3)}

// New visual language: softer cards, brighter island lighting, more readable build grid.
(function mv10Visual(){
 const style=document.createElement('style');style.textContent=`
 :root{--mv10-cream:#fff8e9;--mv10-ink:#344a40;--mv10-gold:#d9b66d;--mv10-mint:#dff0df}
 body{background:linear-gradient(145deg,#d8eadc,#f5ead2 55%,#d4e7e7);color:var(--mv10-ink)}
 .topbar{background:linear-gradient(100deg,#243d34,#416c55);box-shadow:0 5px 24px #1d352b44}
 .panel{border-radius:22px}.section-head h2{letter-spacing:.02em;color:#365a48}
 .mv10-arena{max-width:1160px;margin:auto}.mv10-status{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:14px 17px;border-radius:16px;background:linear-gradient(120deg,#e4f2e7,#fff5db);border:1px solid #c6d7b8;margin:14px 0;color:#365543}
 .mv10-status strong{font-size:18px}.mv10-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:14px;margin:16px 0}
 .mv10-card{padding:17px;border:1px solid #d6c69e;border-radius:18px;background:linear-gradient(145deg,#fffdf5,#e8f2e6);box-shadow:0 8px 22px #304c3212;display:flex;flex-direction:column;gap:9px}
 .mv10-card h3{margin:0;color:#3b624b}.mv10-card p{margin:0;color:#66786b;font-size:12px;line-height:1.6}.mv10-card button,.mv10-action{border:0;border-radius:11px;padding:11px 14px;background:linear-gradient(120deg,#416d53,#2d5544);color:#fff6dd;font-weight:900;cursor:pointer}.mv10-card button:disabled{opacity:.4;cursor:not-allowed}
 .mv10-item-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid #dce3d6}.mv10-item-row small{display:block;color:#758476}.mv10-arena .mv10-muted{font-size:11px;color:#748579}
 .mv10-island-tools{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:16px auto;padding:14px 18px;width:min(1500px,96vw);border-radius:16px;background:#fff9e9;border:1px solid #d9c99e}
 .mv10-island-tools button{border:1px solid #b69a62;border-radius:10px;padding:9px 12px;background:#41674f;color:#fff5df;font-weight:800}
 .mv10-limited{border-color:#c5a45d;background:linear-gradient(145deg,#fff7d9,#e6f2e5)}.mv10-dragon-badge{font-size:10px;letter-spacing:.08em;color:#8b6b31;font-weight:900}
 .mv10-trinket-rebalance{padding:14px;border-radius:14px;background:#f2ead7;border:1px solid #d8c89f;color:#685633}
 .dragon-rig.species-ten,.dragon-rig.species-aetherion,.dragon-rig.species-verdantor,.dragon-rig.species-obsidrax{filter:drop-shadow(0 5px 7px #29433545)}
 .dragon-rig.species-ten{animation:mv10Ten 3.4s ease-in-out infinite}.dragon-rig.species-aetherion{animation:mv10Aether 3s ease-in-out infinite}.dragon-rig.species-verdantor{animation:mv10Verdant 4.5s ease-in-out infinite}.dragon-rig.species-obsidrax{animation:mv10Obsid 5s ease-in-out infinite}
 @keyframes mv10Ten{50%{translate:0 -6px;filter:drop-shadow(0 0 12px #e6d17a)}}@keyframes mv10Aether{50%{translate:0 -4px;rotate:1deg;filter:drop-shadow(0 0 10px #a9dcff)}}@keyframes mv10Verdant{50%{translate:0 2px;scale:1.025 .99;filter:drop-shadow(0 0 9px #a4d77b)}}@keyframes mv10Obsid{50%{translate:0 -2px;filter:drop-shadow(0 0 12px #bd91d9)}}
 @media(max-width:620px){.mv10-status{align-items:flex-start}.mv10-card{padding:13px}}
 `;document.head.appendChild(style);
})();

// Remove every overlapping island occupant. Objects are assigned a unique grid cell and
// pointer movement is snapped to the same cell system, including after old-save migration.
function mv10CellKey(x,y){const w=Math.max(1,Number(state.grid?.width)||8),h=Math.max(1,Number(state.grid?.height)||6);return `${Math.max(0,Math.min(w-1,Math.floor(x/100*w)))}:${Math.max(0,Math.min(h-1,Math.floor(y/100*h)))}`}
function mv10ResolveIslandCells(){const w=Math.max(8,Number(state.grid?.width)||8),h=Math.max(6,Number(state.grid?.height)||6);state.grid={...(state.grid||{}),width:w,height:h};const used=new Set();const entries=[...(state.objects||[]).map(o=>({id:o.id,obj:o})),...(state.dragons||[]).map(d=>({id:'d'+d.uid,obj:d,dragon:true}))];for(const e of entries){let p=e.dragon?(state.positions['d'+e.obj.uid]||{x:25,y:70}):e.obj;let cx=Math.max(0,Math.min(w-1,Math.floor(Number(p.x||0)/100*w))),cy=Math.max(0,Math.min(h-1,Math.floor(Number(p.y||0)/100*h)));if(used.has(`${cx}:${cy}`)){let found=false;for(let r=1;r<=Math.max(w,h)&&!found;r++)for(let yy=0;yy<h&&!found;yy++)for(let xx=0;xx<w&&!found;xx++){if(Math.abs(xx-cx)+Math.abs(yy-cy)<=r&&!used.has(`${xx}:${yy}`)){cx=xx;cy=yy;found=true;}}}used.add(`${cx}:${cy}`);const pos={x:(cx+.5)*100/w,y:(cy+.5)*100/h};if(e.dragon)state.positions['d'+e.obj.uid]=pos;else{e.obj.x=pos.x;e.obj.y=pos.y;}}}
const mv10RenderIslandCore=renderIsland;renderIsland=function(){mv10ResolveIslandCells();mv10RenderIslandCore();const grid=$('islandObjects');if(grid){grid.style.setProperty('--grid-cols',state.grid.width);grid.style.setProperty('--grid-rows',state.grid.height);}};
const mv10ExpandCore=mvExpandGrid;mvExpandGrid=function(){const old=state.grid.width+'x'+state.grid.height;mv10ExpandCore();if(state.grid.width+'x'+state.grid.height!==old){mv10ResolveIslandCells();renderIsland();save(true);}};
// Rebalance island grid expansion and the offline expedition battery.
function mv10SyncEnergy(){state.battleEnergyMax=Math.max(5,Math.min(8,Number(state.battleEnergyMax)||5));state.battleEnergy=Math.max(0,Math.min(state.battleEnergyMax,Number(state.battleEnergy??5)));const now=Date.now(),stamp=Number(state.battleEnergyAt||now),gained=Math.floor(Math.max(0,now-stamp)/1200000);if(gained){state.battleEnergy=Math.min(state.battleEnergyMax,state.battleEnergy+gained);state.battleEnergyAt+=gained*1200000;}if(state.battleEnergy>=state.battleEnergyMax)state.battleEnergyAt=now;return state.battleEnergy;}
mv7SyncEnergy=mv10SyncEnergy;mv5SyncEnergy=mv10SyncEnergy;
const mv10EnergyMarkupCore=mv5EnergyMarkup;mv5EnergyMarkup=function(){mv10SyncEnergy();const max=state.battleEnergyMax,left=state.battleEnergy>=max?0:Math.max(0,1200000-(Date.now()-Number(state.battleEnergyAt||Date.now()))),mm=Math.floor(left/60000),ss=Math.floor(left%60000/1000),cost=Math.round(6500*Math.pow(2.7,max-5)),need=7+(max-5)*4;return `<div class="mv5-energy mv7-energy"><b>⚔ バトルエナジー</b><span>${state.battleEnergy}/${max}</span><div class="mv5-energy-pips">${Array.from({length:max},(_,i)=>`<i class="${i<state.battleEnergy?'filled':''}"></i>`).join('')}</div><small>${state.battleEnergy>=max?'満タン':`次の回復まで ${mm}分 ${String(ss).padStart(2,'0')}秒`} · 20分ごとに1回復</small><button id="mv7EnergyUpgrade" ${max>=8?'disabled':''}>上限拡張（Lv.${need}・🪙 ${cost.toLocaleString()}）</button></div>`;};

// Trinkets now have three tiers, diminishing bonuses and a unique element match.
const mv10TrinketDetailCore=renderDetail;renderDetail=function(){mv10TrinketDetailCore();const d=dragon(selectedUid);if(!d)return;const panel=$('dragonDetail').querySelector('.trinket-panel');if(!panel)return;const rank=Math.max(0,Math.min(4,Number(d.trinketRank)||0)),el=mv10Elements(d).find(x=>(MV4_ELEMENTS||[]).includes(x))||'金剛';const inv=state.trinkets||{};panel.innerHTML=`<h3>✧ 属性トリンケット改訂版</h3><p>装着段階 ${rank}/4 · HP +${[0,5,10,14,18][rank]}% · 攻撃 +${[0,4,8,11,14][rank]}%</p><p>対応属性：${el} · 所持数：${Number(inv[el]||0)}</p><p>必要レベル：${[5,10,17,25][rank]||'最大'} · 次段階は希少なほど強化効率が低下</p><button id="mv10TrinketEquip" ${rank>=4||state.level<[5,10,17,25][rank]||Number(inv[el]||0)<1?'disabled':''}>${rank===0?'装着':`第${rank+1}段階へ強化`}</button><small>同属性のトリンケットを消費。第4段階はHP+18%・攻撃+14%。</small>`;const btn=$('mv10TrinketEquip');if(btn)btn.onclick=()=>{const req=[5,10,17,25][rank];if(rank>=4||state.level<req||Number(inv[el]||0)<1)return;inv[el]--;d.trinketRank=rank+1;d.hp=Math.round(spec(d.species).hp*(1+(d.level-1)*.15)*(1+[.05,.10,.14,.18][rank]));renderDetail();renderDragons();save(true);toast('トリンケットを強化しました');};};

// Supabase-backed arena. The island remains local-first; PvP listings, profiles,
// event definitions, energy, matches and item transfers are authoritative in Postgres.
let mv10Supabase=null,mv10User=null,mv10ArenaBusy=false,mv10ArenaEvent='ten-triad-festival';
function mv10SupabaseReady(){const c=window.MEDIEVALVILLE_SUPABASE;return !!(window.supabase?.createClient&&c?.url?.startsWith('https://')&&!c.url.includes('YOUR-PROJECT')&&c.anonKey&&!c.anonKey.includes('YOUR_'));}
async function mv10Connect(){if(!mv10SupabaseReady())throw new Error('SupabaseのURLとAnon Keyを supabase-config.js に設定してください');if(!mv10Supabase){const c=window.MEDIEVALVILLE_SUPABASE;mv10Supabase=window.supabase.createClient(c.url,c.anonKey);}let {data:{session}}=await mv10Supabase.auth.getSession();if(!session){const r=await mv10Supabase.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session;}mv10User=session.user;return mv10User;}
function mv10ArenaPanel(){const nav=document.querySelector('.tabs'),main=document.querySelector('main');if(nav&&!document.querySelector('[data-tab="arena"]'))nav.insertAdjacentHTML('beforeend','<button class="tab" data-tab="arena">🏟️ オンラインアリーナ</button>');if(main&&!$('panel-arena'))main.insertAdjacentHTML('beforeend',`<section id="panel-arena" class="panel mv10-arena"><div class="section-head"><div><h2>🏟️ オンラインアリーナ</h2><p>他プレイヤーの出品に挑戦し、勝利してアイテムを獲得。試合と商品移転はSupabaseサーバーで処理。</p></div></div><div id="mv10ArenaStatus" class="mv10-status"><strong>接続確認中…</strong></div><div class="mv10-grid"><article class="mv10-card"><h3>🎪 開催イベント</h3><div id="mv10Events">イベント情報を読み込みます。</div></article><article class="mv10-card"><h3>🎁 イベントショップ</h3><div id="mv10EventShop">Supabase接続後に商品を表示。</div></article><article class="mv10-card"><h3>🛡️ アリーナ登録チーム</h3><label>プレイヤー名<input id="mv10PlayerName" maxlength="18" value="旅人"></label><p>出場1〜3のドラゴンをサーバーに登録します。</p><button id="mv10RegisterTeam">チームを登録</button></article></div><div class="section-head"><div><h2>⚔️ 商品争奪ボード</h2><p>出品された商品に挑戦。勝利したプレイヤーへ商品が移転します。挑戦コストは2エナジー。</p></div><button id="mv10RefreshBoard">更新</button></div><div id="mv10Board" class="mv10-grid"></div><div class="section-head"><div><h2>🎒 サーバー倉庫</h2><p>イベント商品・対戦で獲得した商品。</p></div></div><div id="mv10Inventory" class="mv10-card"></div><div class="mv10-muted">オンラインアリーナはSupabase接続後に有効になります。サービスキーはブラウザに置かないでください。</div></section>`);}
function mv10SetStatus(html){const n=$('mv10ArenaStatus');if(n)n.innerHTML=html;}
async function mv10LoadArena(){if(mv10ArenaBusy)return;mv10ArenaBusy=true;try{await mv10Connect();const status=await mv10Supabase.rpc('arena_get_status');if(status.error)throw status.error;const {data:p,error:pe}=await mv10Supabase.from('arena_profiles').select('*').eq('user_id',mv10User.id).single();if(pe)throw pe;mv10SetStatus(`<strong>接続済み</strong><span>${esc(p.display_name)}</span><span>サーバーエナジー ${p.energy}/5</span><span>ジェム ${p.gems}</span><span>勝利 ${p.wins}</span>`);const {data:events,error:ee}=await mv10Supabase.from('events').select('*').order('starts_at');if(ee)throw ee;const event=events?.find(x=>x.id===mv10ArenaEvent);$('mv10Events').innerHTML=event?`<b>${esc(event.title)}</b><p>${new Date(event.starts_at).toLocaleDateString('ja-JP')} ～ ${new Date(event.ends_at).toLocaleDateString('ja-JP')}</p><span class="mv10-dragon-badge">限定ドラゴン：テン · 金剛 / 雷電 / 植物</span>`:'現在開催中のイベントはありません';const shop=event?.definition?.shop||[];$('mv10EventShop').innerHTML=shop.map(x=>`<div class="mv10-item-row"><div><b>${x.id==='ten_egg'?'限定ドラゴン「テン」の卵':'三晶の紋章'}</b><small>${x.price_gems}ジェム · 在庫購入制限 ${x.limit}</small></div><button data-mv10-buy="${esc(x.id)}">購入</button></div>`).join('')||'販売商品はありません';$('mv10EventShop').querySelectorAll('[data-mv10-buy]').forEach(b=>b.onclick=()=>mv10BuyEvent(b.dataset.mv10Buy));await mv10LoadBoard();await mv10LoadInventory();}catch(e){console.error('Arena connection:',e);mv10SetStatus(`<strong>接続できません</strong><span>${esc(e.message||String(e))}</span>`);if($('mv10Board'))$('mv10Board').innerHTML='<p>Supabase設定・SQL適用・匿名ログイン設定を確認してください。</p>';}finally{mv10ArenaBusy=false;}}
async function mv10RegisterTeam(){await mv10Connect();const ids=['party1','party2','party3'].map(id=>Number($(id)?.value));if(ids.some(x=>!x)||new Set(ids).size!==3)throw new Error('アリーナ登録には異なるドラゴン3体が必要です');const roster=ids.map(uid=>{const d=dragon(uid);return {species:d.species,level:d.level};});const {data,error}=await mv10Supabase.rpc('arena_set_roster',{p_display_name:$('mv10PlayerName').value,p_roster:roster});if(error)throw error;toast(`チーム登録完了 · 戦力 ${data.power}`);await mv10LoadArena();}
async function mv10BuyEvent(item){try{await mv10Connect();const {data,error}=await mv10Supabase.rpc('arena_event_purchase',{p_item_key:item});if(error)throw error;toast('イベント商品を購入しました');await mv10LoadArena();await mv10LoadInventory();}catch(e){toast(e.message||'購入に失敗しました');}}
async function mv10LoadBoard(){const {data,error}=await mv10Supabase.from('arena_listings').select('id,item_key,created_at,owner_id,arena_profiles!inner(display_name,power)').eq('status','open').neq('owner_id',mv10User.id).order('created_at',{ascending:false}).limit(30);if(error)throw error;const host=$('mv10Board');host.innerHTML=(data||[]).map(x=>`<article class="mv10-card"><span class="mv10-dragon-badge">PLAYER LISTING</span><h3>${x.item_key==='ten_egg'?'限定ドラゴンの卵':x.item_key==='triad_crest'?'三晶の紋章':esc(x.item_key)}</h3><p>出品者：${esc(x.arena_profiles.display_name)} · 戦力 ${x.arena_profiles.power}</p><small>${new Date(x.created_at).toLocaleString('ja-JP')}</small><button data-mv10-challenge="${x.id}">⚔️ 挑戦する（2エナジー）</button></article>`).join('')||'<p>現在、他プレイヤーの出品はありません。イベントショップで商品を入手し、出品して対戦を待ちましょう。</p>';host.querySelectorAll('[data-mv10-challenge]').forEach(b=>b.onclick=()=>mv10Challenge(b.dataset.mv10Challenge));}
async function mv10LoadInventory(){const {data,error}=await mv10Supabase.from('arena_inventory').select('item_key,quantity').eq('user_id',mv10User.id);if(error)throw error;const host=$('mv10Inventory');host.innerHTML=(data||[]).filter(x=>x.quantity>0).map(x=>`<div class="mv10-item-row"><div><b>${x.item_key==='ten_egg'?'テンの卵':x.item_key==='triad_crest'?'三晶の紋章':esc(x.item_key)}</b><small>所持 ${x.quantity}</small></div><button data-mv10-list="${esc(x.item_key)}">1個を出品</button></div>`).join('')||'サーバー倉庫は空です。イベントショップで商品を購入できます。';host.querySelectorAll('[data-mv10-list]').forEach(b=>b.onclick=()=>mv10CreateListing(b.dataset.mv10List));}
async function mv10CreateListing(item){try{await mv10Connect();const {error}=await mv10Supabase.rpc('arena_create_listing',{p_item_key:item});if(error)throw error;toast('商品をアリーナに出品しました');await mv10LoadInventory();await mv10LoadBoard();}catch(e){toast(e.message||'出品に失敗しました');}}
async function mv10Challenge(id){try{await mv10Connect();const {data,error}=await mv10Supabase.rpc('arena_challenge',{p_listing_id:id,p_event_id:mv10ArenaEvent});if(error)throw error;toast(data.you_won?`勝利！ ${data.item_key} を獲得！`:`敗北… ${data.item_key} は相手のものになりました`);await mv10LoadArena();}catch(e){toast(e.message||'対戦に失敗しました');}}
function mv10InstallArena(){mv10ArenaPanel();document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>mv9Safe('画面切替',()=>{openTab(t.dataset.tab);if(t.dataset.tab==='arena')mv10LoadArena();}));$('mv10RegisterTeam').onclick=()=>mv9Safe('チーム登録',()=>mv10RegisterTeam().catch(e=>toast(e.message)));$('mv10RefreshBoard').onclick=()=>mv9Safe('アリーナ更新',()=>mv10LoadArena());}

// Build the event/arena UI only after every legacy panel exists.
mv10InstallArena();
const mv10RenderAllCore=renderAll;renderAll=function(){mv10RenderAllCore();};
// If the arena tab is entered from a programmatic shortcut, still fetch the server data.
const mv10OpenTabCore=openTab;openTab=function(name){mv10OpenTabCore(name);if(name==='arena')mv10LoadArena();};
// Correct all old save layouts to the new island grid without deleting buildings.
const mv10NormalizeCore=mvNormalize;mvNormalize=function(input){const z=mv10NormalizeCore(input);z.grid=z.grid||{width:8,height:6,extra:0};z.grid.width=Math.max(8,Number(z.grid.width)||8);z.grid.height=Math.max(6,Number(z.grid.height)||6);z.battleEnergyMax=Math.max(5,Math.min(8,Number(z.battleEnergyMax)||5));z.battleEnergy=Math.max(0,Math.min(z.battleEnergyMax,Number(z.battleEnergy??5)));z.trinkets=z.trinkets||{};return z;};
renderAll();mv10ResolveIslandCells();save(true);

// Limited event eggs are consumed server-side before the local dragon is granted.
async function mv10ClaimTenEgg(){try{await mv10Connect();const {error}=await mv10Supabase.rpc('arena_consume_item',{p_item_key:'ten_egg'});if(error)throw error;if(!state.dragons.some(d=>d.species==='ten')){const d={uid:state.nextUid++,species:'ten',level:1,xp:0,hp:spec('ten').hp,shape:'Toughest',elements:['金剛','雷電','植物']};state.dragons.push(d);state.discovered.push('ten');state.unlocked.push('金剛','雷電','植物');renderAll();save(true);}toast('限定ドラゴン「テン」が島に到着！');await mv10LoadInventory();}catch(e){toast(e.message||'受取に失敗しました');}}
const mv10InventoryCore=mv10LoadInventory;mv10LoadInventory=async function(){await mv10InventoryCore();const host=$('mv10Inventory');if(!host)return;host.querySelectorAll('[data-mv10-list]').forEach(btn=>{if(btn.dataset.mv10List==='ten_egg'){const claim=document.createElement('button');claim.textContent='テンを受け取る';claim.onclick=mv10ClaimTenEgg;btn.before(claim);}});};

// Final render pass: after house placement, enforce unique visible cells for every object.
const mv10RenderIslandUniqueCore=renderIsland;renderIsland=function(){mv10RenderIslandUniqueCore();const host=$('islandObjects');if(!host)return;const w=Math.max(1,Number(state.grid.width)||8),h=Math.max(1,Number(state.grid.height)||6),used=new Set();host.querySelectorAll('.island-object').forEach(node=>{const id=node.dataset.object;let pos;if(id?.startsWith('d'))pos=state.positions[id]||{x:30,y:70};else pos=state.objects.find(o=>String(o.id)===id)||{x:50,y:50};let cx=Math.max(0,Math.min(w-1,Math.floor(Number(pos.x||0)/100*w))),cy=Math.max(0,Math.min(h-1,Math.floor(Number(pos.y||0)/100*h)));if(used.has(`${cx}:${cy}`)){let found=false;for(let r=1;r<=Math.max(w,h)&&!found;r++)for(let yy=0;yy<h&&!found;yy++)for(let xx=0;xx<w&&!found;xx++)if(Math.abs(xx-cx)+Math.abs(yy-cy)<=r&&!used.has(`${xx}:${yy}`)){cx=xx;cy=yy;found=true;}}used.add(`${cx}:${cy}`);const p={x:(cx+.5)*100/w,y:(cy+.5)*100/h};node.style.left=p.x+'%';node.style.top=p.y+'%';if(id?.startsWith('d'))state.positions[id]=p;else{const o=state.objects.find(x=>String(x.id)===id);if(o){o.x=p.x;o.y=p.y;}}});};
// Apply the revised three-tier trinket curve to battle HP after the battle core has built its team.
const mv10BattleStartCore=startBattle;startBattle=function(){const before=battle;mv10BattleStartCore();if(battle&&battle!==before&&Array.isArray(battle.team)&&battle.team.length===3){battle.team.forEach(slot=>{const d=dragon(slot.uid);if(!d)return;const s=spec(d.species),rank=Math.max(0,Math.min(4,Number(d.trinketRank)||0)),bonus=[0,.05,.10,.14,.18][rank];slot.max=Math.round(s.hp*(1+(d.level-1)*.15)*(1+bonus)*(battle.triadResonance?1.08:1));slot.hp=slot.max;});mv3RenderBattleUnits();updateBattle();}};

// Optional cloud-save migration: with Supabase configured, the newest timestamp wins at startup.
let mv10CloudReady=false,mv10CloudSaveQueue=Promise.resolve(),mv10CloudLastPush=0;
async function mv10CloudBootstrap(){if(!mv10SupabaseReady())return;try{await mv10Connect();const {data,error}=await mv10Supabase.rpc('arena_load_game');if(error)throw error;const remote=data?.save_data,localTick=Number(state.lastTick||0),remoteTick=Number(remote?.lastTick||0);if(remote&&remoteTick>localTick){state=mvNormalize(remote);renderAll();renderBattle();renderSkills();toast('クラウドセーブを復元しました');}mv10CloudReady=true;save(true);console.info('Build 10 cloud save ready');}catch(e){console.warn('Cloud save unavailable; local save remains active',e);}}
const mv10SaveCore=save;save=function(silent=false){const result=mv10SaveCore(silent);if(mv10CloudReady&&mv10Supabase&&mv10User&&Date.now()-mv10CloudLastPush>4000){mv10CloudLastPush=Date.now();let snapshot;try{snapshot=JSON.parse(JSON.stringify(state));}catch(e){console.error('Cloud save snapshot failed',e);return result;}mv10CloudSaveQueue=mv10CloudSaveQueue.catch(()=>false).then(async()=>{const {error}=await mv10Supabase.rpc('arena_save_game',{p_save:snapshot});if(error)throw error;return true;}).catch(e=>{console.warn('Cloud save failed; local save is safe',e);return false;});}return result;};
if(mv10SupabaseReady())mv10CloudBootstrap();
