/* Build22: balanced one/two/three-element roster; starter species remain untouched. */
(()=>{
 'use strict';
 const defs={
  // id: [primary, ...secondary]; starters are intentionally excluded below.
  cinder:['業火','大地'], glacier:['清流'], bloom:['植物','清流','大地'],
  zephyr:['旋風'], volt:['雷電','業火'], terra:['大地'],
  stormwing:['旋風','雷電'], quartz:['雷電','金剛'], mossback:['大地','植物'],
  voidmaw:['ボイド'], nightveil:['ボイド','旋風'], riftclaw:['ボイド','雷電'],
  eclipsor:['ボイド','業火','金剛'], starshard:['ボイド','金剛'],
  gravemantle:['大地','金剛'], tidecrest:['清流','旋風'],
  bloomspire:['植物','ボイド'], stormlance:['旋風','清流','雷電'],
  solflare:['業火','金剛'], arcanis:['業火','金剛','ボイド'],
  thalassyr:['清流','ボイド','旋風'], briarion:['植物','業火'],
  tempestral:['旋風','雷電','清流'], adamant:['金剛'],
  onyx:['金剛','ボイド'], prism:['金剛','清流','雷電'],
  bastion:['大地','金剛'], luster:['金剛','植物'],
  geode:['大地','金剛'], crown:['金剛','業火'],
  ten:['業火','清流','旋風'], aetherion:['旋風','ボイド'],
  verdantor:['植物','清流','大地'], obsidrax:['業火','大地','ボイド'],
  lunaris:['ボイド','清流'], noctia:['ボイド','植物'],
  miralune:['ボイド','清流','旋風'], cometis:['ボイド','業火'],
  astrella:['ボイド','雷電'], celestia:['ボイド','金剛','清流']
 };
 const protectedStarters=new Set(['ember','tide','thorn','zephyr','volt','terra','adamant','voidmaw']);
 for(const [id,elements] of Object.entries(defs)){
  if(protectedStarters.has(id)) continue;
  const s=species.find(x=>x.id===id); if(!s) continue;
  s.element=elements[0]; s.elements=[...elements];
 }
 // Existing owned dragons receive the same roster attributes; do not alter starter species.
 (state.dragons||[]).forEach(d=>{
  if(protectedStarters.has(d.species)) return;
  const s=species.find(x=>x.id===d.species), els=defs[d.species];
  if(s&&els) d.elements=[...els];
 });
 // Repair duplicate database IDs safely; retain the first owned instance of each UID.
 const seen=new Set();
 state.dragons=(state.dragons||[]).filter(d=>{
  const uid=Number(d.uid);
  if(!Number.isFinite(uid)||uid<1||seen.has(uid)) return false;
  seen.add(uid); return true;
 });
 state.nextUid=Math.max(Number(state.nextUid)||1,...state.dragons.map(d=>Number(d.uid)+1));
 state.discovered=[...new Set([...(state.discovered||[]),...species.map(s=>s.id)])];
 if(!state.mv22RosterRepair){
  // A brand-new island must start with the three intended starter dragons only.
  // Do not delete bred dragons from an established save.
  if(Number(state.wins||0)===0 && Number(state.level||1)===1){
   const starterSeen=new Set();
   state.dragons=state.dragons.filter(d=>{
    if(d.species!=='ember') return true;
    if(starterSeen.has('ember')) return false;
    starterSeen.add('ember'); return true;
   });
  }
  state.mv22RosterRepair=true;
 }
 state.nextUid=Math.max(Number(state.nextUid)||1,...state.dragons.map(d=>Number(d.uid)+1));
 const oldRender=renderAll;
 renderAll=function(){const result=oldRender.apply(this,arguments);return result};
 try{renderAll();save(true)}catch(e){console.warn('[Build22] roster repair refresh skipped',e)}
 window.MEDIEVALVILLE_BUILD22='balanced-element-roster-starter-preserved';
 console.info('[Build22] roster attributes repaired; starter species preserved');
})();
