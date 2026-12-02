/* Build32: register the real Ten species so the 100pt festival reward resolves to Ten, not fallback Ignis. */
(()=>{'use strict';
const ten={id:'ten',name:'テン',nameJa:'テン',nameEn:'Ten',element:'金剛',elements:['金剛','雷電','植物'],colors:['#d8c18a','#f5e6b5','#8d7046','#fff5d5'],hp:238,atk:39,rate:16,breed:900000,shape:'Toughest',shapeType:'Toughest',desc:'金剛・雷電・植物の三属性を宿す、Ten収穫祭の希少な守護竜。黄金色の冠と星形の装飾を持ち、三つの力を調和させる。',descEn:'A rare harvest guardian carrying Adamant, Lightning and Plant elements, crowned with radiant golden ornaments.'};
let registered=species.find(s=>s.id==='ten');if(registered)Object.assign(registered,ten);else species.push(ten);
const s=species.find(x=>x.id==='ten');
for(const [key,ja,en] of [['name','テン','Ten'],['desc',ten.desc,ten.descEn]]){const jaKey=key==='name'?'nameJa':'descJa',enKey=key==='name'?'nameEn':'descEn';s[jaKey]=ja;s[enKey]=en;try{Object.defineProperty(s,key,{configurable:true,enumerable:true,get(){return localStorage.getItem('mv18Language')==='en'?s[enKey]:s[jaKey]},set(v){s[jaKey]=v}})}catch(_){s[key]=ja;}}
state.dragons=Array.isArray(state.dragons)?state.dragons:[];let repaired=0;for(const d of state.dragons){if(d.species==='ten'){d.elements=['金剛','雷電','植物'];d.shape='Toughest';if(!Number.isFinite(Number(d.hp))||Number(d.hp)<=0)d.hp=ten.hp+(Math.max(1,Number(d.level)||1)-1)*12;repaired++;}}
state.discovered=Array.isArray(state.discovered)?state.discovered:[];if(repaired&&!state.discovered.includes('ten'))state.discovered.push('ten');
if(typeof MV3_BODY!=='undefined')MV3_BODY.ten='Toughest';
try{if(typeof renderAll==='function')renderAll();else{if(typeof renderDragons==='function')renderDragons();if(typeof renderBook==='function')renderBook();}}catch(e){console.warn('[Build32] UI refresh deferred',e)}
try{save(true)}catch(_){}
window.MEDIEVALVILLE_BUILD32='ten-species-registered-three-elements-harvest-reward-fixed';console.info(`[Build32] Ten species registered; repaired owned Ten dragons: ${repaired}`);
})();
