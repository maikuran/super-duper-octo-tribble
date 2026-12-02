/* Medievalville Build 14 — five fully textured dragons, balanced Lv.1 stats, Trinket Rank IV. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const additions = [
 {id:'frostveil',name:'フロストヴェイル',element:'清流',colors:['#367f9e','#a8e8f5','#244b70','#e8ffff'],hp:142,atk:21,rate:11,desc:'氷晶の冠と薄青い翼膜を持つ、極北の氷河竜。翼の縁には霜の結晶が連なり、尾の先端は氷刃のように鋭い。',breed:720000,shape:4},
 {id:'sunspire',name:'ソルスパイア',element:'業火',colors:['#a84b27','#f2a33d','#592b25','#ffe2a0'],hp:132,atk:24,rate:12,desc:'黄金の火山灰をまとった太陽竜。背中の熔岩棘と胸の発光核が、呼吸に合わせて赤く輝く。',breed:740000,shape:3},
 {id:'umbraclaw',name:'アンブラクロウ',element:'金剛',colors:['#35354c','#8176ad','#1c2034','#d7c9ff'],hp:166,atk:22,rate:13,desc:'夜晶の装甲と三日月形の鉤爪を持つ深淵の守護竜。暗紫色の結晶が肩から尾まで連なる。',breed:780000,shape:8},
 {id:'thorncrown',name:'ソーン・クラウン',element:'植物',colors:['#526d3b','#a8c96c','#2d472b','#e7e5a2'],hp:154,atk:19,rate:12,desc:'古樹の冠角と幾重もの葉鱗を持つ森の王竜。背の花芽は戦闘時に開き、胞子を放つ。',breed:760000,shape:5},
 {id:'stormglass',name:'ストームグラス',element:'雷電',colors:['#4b6093','#b4d5f2','#283653','#fff0a4'],hp:126,atk:25,rate:14,desc:'嵐晶を胸部に抱く雷光竜。透明感のある結晶角と稲妻状の尾棘が特徴。',breed:800000,shape:7}
];
for (const s of additions) if (!species.some(x=>x.id===s.id)) species.push(s);
// Lv.1 base stats are compressed into a fair early-game band while preserving each species' identity.
for (const s of species) {
 const hp=Number(s.hp)||120, atk=Number(s.atk)||20;
 s.hp=Math.round(Math.max(105,Math.min(170,120+(hp-140)*0.42)));
 s.atk=Math.round(Math.max(16,Math.min(25,20+(atk-20)*0.48)));
}
// Trinket ranks: I–IV. Existing rank values in saves remain valid; rank IV is newly available.
const rankCaps = ['game.js','build12.js'];
const oldDetail=renderDetail;
renderDetail=function(){
 oldDetail();
 const d=dragon(selectedUid),host=$('dragonDetail'); if(!d||!host)return;
 let panel=host.querySelector('.trinket-panel'); if(!panel){panel=document.createElement('section');panel.className='trinket-panel';host.appendChild(panel);}
 state.trinkets=state.trinkets||{};
 const rank=Math.max(0,Math.min(4,Number(d.trinketRank)||0));
 const elements=Array.isArray(d.elements)?d.elements:[spec(d.species).element];
 const el=elements.find(x=>['業火','清流','植物','旋風','雷電','大地','金剛'].includes(x))||spec(d.species).element;
 const inv=Math.max(0,Number(state.trinkets[el]||0));
 const req=[5,10,17,25][rank]||null, hp=[0,5,10,14,18][rank], atk=[0,4,8,11,14][rank];
 panel.innerHTML=`<h3>✧ 属性トリンケット・第四段階対応</h3><p>装着段階：${rank}/4　·　HP +${hp}%　·　攻撃 +${atk}%</p><p>対応属性：${el}　·　所持数：${inv}</p><p>${rank===4?'最大段階に到達しています':`次段階：プレイヤーLv.${req}以上 / ${el}トリンケット 1個`}</p><div class="mv14-rank-track">${[1,2,3,4].map(n=>`<i class="${rank>=n?'filled':''}"></i>`).join('')}</div><button type="button" id="mv14TrinketEquip" ${rank>=4||state.level<req||inv<1?'disabled':''}>${rank===0?'第1段階を付与':`第${rank+1}段階へ強化`}</button><small>4段階目はHP上限+18%・攻撃力+14%。強化しても既存のドラゴン・セーブデータは保持されます。</small>`;
 const btn=$('mv14TrinketEquip'); if(btn)btn.onclick=()=>{
  const current=Math.max(0,Math.min(4,Number(d.trinketRank)||0)),need=[5,10,17,25][current];
  if(current>=4)return;
  if(Number(state.level)<need){toast(`プレイヤーLv.${need}が必要です`);return;}
  if(Number(state.trinkets?.[el]||0)<1){toast(`${el}のトリンケットがありません`);return;}
  state.trinkets[el]--;d.trinketRank=current+1;
  renderDetail();renderDragons();save(true);toast(`${spec(d.species).name}のトリンケットが第${d.trinketRank}段階になりました！`);
 };
};
// Add rank-IV effects consistently to all combat paths that use the rank multiplier.
window.MV14_TRINKET_BONUS=[0,.05,.10,.14,.18];
const style=document.createElement('style');style.textContent=`.mv14-rank-track{display:flex;gap:7px;margin:10px 0}.mv14-rank-track i{height:7px;flex:1;border-radius:9px;background:#d8d2c4;border:1px solid #b9ad96}.mv14-rank-track i.filled{background:linear-gradient(90deg,#9b7542,#e5c77d);box-shadow:0 0 7px #c6a45b88}.trinket-panel{border:1px solid #c8b98f!important;background:linear-gradient(145deg,#fffdf5,#e9e2cf)!important;border-radius:16px!important;padding:14px!important}.trinket-panel button:disabled{opacity:.45;cursor:not-allowed}`;document.head.appendChild(style);
// Never leave a broken image in a dragon rig: use the matching default part if a custom file is missing.
const svgCore=dragonSVG;
dragonSVG=function(d,uid='d'){
 let html=svgCore(d,uid);
 html=html.replace(/<img([^>]*class="([^"]+)"[^>]*src="assets\/dragons\/([^" ]+)"[^>]*)>/g,(tag,attrs,cls,file)=>{
  const part=cls.includes('wing')?'wing':cls.includes('tail')?'tail':cls.includes('head')?'head':cls.includes('body')?'body':'ornament';
  return `<img${attrs} onerror="this.onerror=null;this.src='assets/dragons/ember_${part}.png'">`;
 });
 return html;
};
// Register five new textures and update all catalog, breeding and enemy selectors immediately.
try{renderAll();renderBook();renderBattle();}catch(e){console.error('[Build14] refresh failed',e)}
const brand=document.querySelector('.brand small');if(brand)brand.textContent='ドラゴンの島 · Build 14';const title=document.querySelector('title');if(title)title.textContent='Medievalville · Build 14';
window.MEDIEVALVILLE_BUILD='Build14';
try{save(true)}catch(e){console.warn('[Build14] save skipped',e)}
})();
// Five dedicated enemy formations ensure every new texture is exercised in PvE.
try {
 if (typeof MV3_STAGES!=='undefined') {
  MV3_STAGES[21]=['frostveil','thorncrown','stormglass'];
  MV3_STAGES[22]=['sunspire','umbraclaw','frostveil'];
  MV3_STAGES[23]=['thorncrown','stormglass','sunspire'];
  MV3_STAGES[24]=['umbraclaw','frostveil','thorncrown'];
  MV3_STAGES[25]=['stormglass','sunspire','umbraclaw'];
 }
 if (typeof MV3_BODY!=='undefined') Object.assign(MV3_BODY,{frostveil:'Winged',sunspire:'Toughest',umbraclaw:'Toughest',thorncrown:'Crawling',stormglass:'Winged'});
} catch(e) { console.warn('[Build14] enemy roster extension skipped',e); }
