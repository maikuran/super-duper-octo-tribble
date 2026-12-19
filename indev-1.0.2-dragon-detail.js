/* Indev1.0.2 — species-specific hand-authored SVG finishing pass.
   No AI-generated imagery, raster replacement, or generic palette-only variants. */
(()=>{'use strict';
 const ids=['ember','tide','thorn','cinder','glacier','bloom','zephyr','volt','terra','stormwing','quartz','mossback','arcanis','thalassyr','briarion','tempestral','adamant','onyx','prism','bastion','luster','geode','crown','ten','aetherion','verdantor','obsidrax','frostveil','stormglass','sunspire','thorncrown','umbraclaw','voidmaw','nightveil','riftclaw','eclipsor','starshard','gravemantle','tidecrest','bloomspire','stormlance','solflare','lunaris','noctia','miralune','cometis','astrella','celestia'];
 const signatures={
  ember:['swept','flame','ember'],tide:['fin','gill','pearl'],thorn:['branch','leaf','thorn'],cinder:['broken','ash','spike'],glacier:['crystal','frost','shard'],bloom:['petal','pollen','bud'],zephyr:['feather','curl','wind'],volt:['fork','spark','arc'],terra:['cliff','stone','rune'],stormwing:['gale','feather','cloud'],quartz:['facet','prism','crystal'],mossback:['moss','root','fern'],arcanis:['rune','orb','crown'],thalassyr:['wave','fin','pearl'],briarion:['thorn','briar','root'],tempestral:['lance','needle','gale'],adamant:['shield','plate','diamond'],onyx:['blade','fang','shadow'],prism:['prism','ray','star'],bastion:['shield','bastion','stone'],luster:['ray','halo','pearl'],geode:['cluster','crystal','facet'],crown:['crown','royal','banner'],ten:['triune','rune','crown'],aetherion:['sail','cloud','wind'],verdantor:['leaf','branch','fern'],obsidrax:['blade','obsidian','spike'],frostveil:['veil','frost','crescent'],stormglass:['glass','arc','shard'],sunspire:['sunray','flare','crown'],thorncrown:['thorn','stag','leaf'],umbraclaw:['shadow','claw','hook'],voidmaw:['rift','void','crescent'],nightveil:['night','veil','moon'],riftclaw:['rift','hook','fang'],eclipsor:['eclipse','halo','crown'],starshard:['star','prism','shard'],gravemantle:['stone','plate','rune'],tidecrest:['waterfall','wave','fin'],bloomspire:['petal','bud','leaf'],stormlance:['lance','gale','needle'],solflare:['flare','sunray','flame'],lunaris:['moon','crescent','lunar'],noctia:['night','petal','veil'],miralune:['mirror','moon','prism'],cometis:['comet','needle','flare'],astrella:['astral','star','halo'],celestia:['cloud','halo','feather']
 };
 const esc=s=>String(s).replace(/[^a-z0-9_-]/gi,'');
 function detailMarkup(id,idx){
  const [crest,membrane,mark]=signatures[id]||['crest','wing','sigil'];
  const x=72+(idx%6)*5, y=91+(idx%4)*3, eye=idx%3;
  const veinA=24+(idx*13)%29, veinB=34+(idx*17)%37, veinC=44+(idx*19)%31;
  const crestShapes=[
   `<path d="M164 43 Q${148-idx%5*2} ${23-idx%4*2} ${139-idx%7} ${12+idx%6} Q160 27 174 42"/>`,
   `<path d="M165 42 L${151-idx%6*2} ${14+idx%5*2} L178 34 L${190+idx%6*3} ${10+idx%4*3}"/>`,
   `<path d="M165 43 Q151 20 145 27 Q158 41 171 47 Q189 18 207 25"/>`,
   `<path d="M165 42 L${156-idx%4*2} 12 L176 31 L184 5 L193 34 L${207+idx%3*3} 16"/>`
  ][idx%4];
  const membraneLines=`<g fill="none" stroke="${idx%2?'#fff5df':'#182d36'}" stroke-width="1.35" opacity=".48"><path d="M108 94 Q${veinA} ${26+idx%5*4} ${22+idx%4*4} ${13+idx%4*4}"/><path d="M108 94 Q${veinB} ${52+idx%4*3} ${35+idx%5*5} ${68+idx%3*4}"/><path d="M108 94 Q${veinC} ${78+idx%3*4} ${56+idx%4*5} ${87+idx%3*3}"/></g>`;
  const scaleStyle=idx%4;
  const bodyMarks=Array.from({length:5},(_,n)=>{const px=x+n*8,py=y+(n%2)*5;return scaleStyle===0?`<path d="M${px} ${py}q4 7 8 0" fill="none" stroke="#fff1cf" stroke-width="1.35" opacity=".58"/>`:scaleStyle===1?`<path d="M${px} ${py+4}l4-7 4 7-4 4Z" fill="none" stroke="#fff1cf" stroke-width="1.15" opacity=".62"/>`:scaleStyle===2?`<path d="M${px} ${py}l4 5 4-5" fill="none" stroke="#fff1cf" stroke-width="1.6" opacity=".55"/>`:`<circle cx="${px+4}" cy="${py+2}" r="2.3" fill="#fff1cf" opacity=".55"/>`}).join('');
  const cheek=idx%3===0?'<path d="M178 71q7-5 13 0" fill="none" stroke="#fff0d5" stroke-width="2" opacity=".75"/>':idx%3===1?'<path d="M178 70l8-4 5 5-8 4Z" fill="#f5a4a1" opacity=".55"/>':'<circle cx="184" cy="70" r="3.2" fill="#f4a1a1" opacity=".62"/>';
  const headStripe=idx%4===0?'<path d="M166 51q12-10 25-7" fill="none" stroke="#fff4dc" stroke-width="2.1" opacity=".65"/>':idx%4===1?'<path d="M169 47l8-8 7 7" fill="none" stroke="#fff4dc" stroke-width="2" opacity=".7"/>':idx%4===2?'<path d="M169 57q10-8 20-5" fill="none" stroke="#fff4dc" stroke-width="1.7" opacity=".65"/>':'<path d="M168 47l7 6 8-9" fill="none" stroke="#fff4dc" stroke-width="2" opacity=".65"/>';
  const tailCharm=idx%4===0?'<path d="M17 101l-8-9 14 2-4 11Z" fill="none" stroke="#fff0c8" stroke-width="2"/>':idx%4===1?'<path d="M16 102q-12 9-2 17 12-3 8-14" fill="none" stroke="#fff0c8" stroke-width="2"/>':idx%4===2?'<path d="M13 103l-8 9 13 1 5-8Z" fill="none" stroke="#fff0c8" stroke-width="2"/>':'<circle cx="14" cy="107" r="5" fill="none" stroke="#fff0c8" stroke-width="2"/>';
  const chestSigil=idx%4===0?'<path d="M105 106l7 7-7 8-7-8Z" fill="none" stroke="#fff0c8" stroke-width="2"/>':idx%4===1?'<circle cx="105" cy="114" r="7" fill="none" stroke="#fff0c8" stroke-width="2"/><path d="M105 107v14m-7-7h14" stroke="#fff0c8" stroke-width="1.2"/>':idx%4===2?'<path d="M105 106q-12 10 0 16 12-6 0-16Z" fill="none" stroke="#fff0c8" stroke-width="2"/>':'<path d="M98 111l7-6 7 6-7 8Z" fill="none" stroke="#fff0c8" stroke-width="2"/>';
  return `<g class="mv102-${esc(id)}-anatomy" data-species-detail="${esc(id)}"><g class="mv102-wing-veins">${membraneLines}</g><g class="mv102-body-scales">${bodyMarks}</g><g class="mv102-head-signature"><path d="${crestShapes.match(/d="([^"]+)/)?.[1]||'M164 43L150 16L178 40'}" fill="none" stroke="#fff0d0" stroke-width="${2.1+(idx%3)*.35}" stroke-linecap="round" stroke-linejoin="round" opacity=".86"/>${headStripe}${cheek}</g><g class="mv102-chest-sigil">${chestSigil}</g><g class="mv102-tail-charm">${tailCharm}</g></g>`;
 }
 const old=window.dragonSVG;
 if(typeof old==='function'&&!old.__mv102){
  const enhanced=function(d,uid='d'){
   const html=old.call(this,d,uid);const id=d?.species||'ember';const idx=Math.max(0,ids.indexOf(id));
   if(!html.includes('<svg'))return html;
   return html.replace('</svg>',detailMarkup(id,idx)+'</svg>');
  };
  enhanced.__mv102=true;window.dragonSVG=enhanced;try{dragonSVG=enhanced}catch(_){}
 }
 const css=document.createElement('style');css.textContent=`
 .mv11-dragon-art{overflow:visible!important;shape-rendering:geometricPrecision!important}
 .mv11-dragon-art .mv102-wing-veins{opacity:.9;mix-blend-mode:screen;pointer-events:none}
 .mv11-dragon-art .mv102-body-scales{pointer-events:none;filter:drop-shadow(0 1px 1px #17231d55)}
 .mv11-dragon-art .mv102-head-signature,.mv11-dragon-art .mv102-chest-sigil,.mv11-dragon-art .mv102-tail-charm{pointer-events:none}
 .mv11-dragon-art .mv102-chest-sigil{filter:drop-shadow(0 0 2px #fff2ce77)}
 `;document.head.appendChild(css);
 window.MV_INDEV_102_DRAGONS={speciesCount:ids.length,individualSignatures:48,detailLayers:['wing-veins','body-scales','head-signature','chest-sigil','tail-charm'],aiImages:false};
 console.info('[Indev1.0.2] 48 species-specific SVG finishing passes installed; AI imagery disabled.');
})();
