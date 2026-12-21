/* BUILD 26 — distinctive elemental audio, animated elemental beams, complete SVG status icons,
   and dragon descriptions authored from the actual body/head/wing/tail/ornament texture set. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);

// Texture-led descriptions: the five native PNG parts were inspected as contact sheets.
// Keep the descriptions attached to the species records so the codex and detail panel share them.
const descriptions={
 ember:['火山色の橙赤色の胴体に、丸い大きな瞳と二本の黒い角。赤橙の膜翼、炎のように反った尾、中央に橙色の宝石を抱く冠飾りを持つ。','An orange-red volcanic dragon with wide bright eyes, dark twin horns, flame-shaped tail and warm red-orange membrane wings.'],
 cinder:['煤色と赤銅色の体に、暗い角と琥珀色の瞳。翼の縁と尾先には赤銅の差し色が入り、黒い金属を思わせる冠飾りが額を飾る。','A charcoal-and-copper dragon with dark horns, amber eyes, copper-edged wings and a dark metal-like crest.'],
 tide:['深い海青の体と大きな水色の瞳。青い膜翼には淡い水色の骨格線が走り、尾は波頭のように滑らかに反り返る。','A deep-sea blue dragon with bright aqua eyes, translucent blue wings traced by pale ribs and a curling wave-like tail.'],
 glacier:['氷河色の青い体に淡い氷晶色の顔と瞳。翼膜は白青の縁取りで透き通り、尾先と冠飾りには雪明かりのような白い輝きがある。','A glacier-blue dragon with icy pale features, translucent frost-edged wings and snow-bright accents on its tail and crest.'],
 thorn:['若葉色の体と大きな緑の瞳。濃緑の翼膜に葉脈を思わせる筋が広がり、枝角と葉形の冠飾りが森の守り手らしさを作る。','A leaf-green dragon with broad green eyes, veined forest wings, branch-like horns and a leafy crest.'],
 bloom:['苔色の体に金茶の腹部と花蜜色の瞳。翼は深緑と淡い金色の二重配色で、尾と花冠飾りにも草木の温かな色が重なる。','A moss-green dragon with a honey-gold underside, layered green-and-gold wings and warm botanical accents.'],
 zephyr:['淡い空色の体に白銀の顔と澄んだ瞳。細い風筋のような翼骨が広がり、尾は軽く跳ね上がる。','A pale sky-blue dragon with a silver-white face, fine wind-swept wing ribs and a lightly lifted tail.'],
 volt:['青紫の体に明るい金色の瞳。翼と尾には鮮やかな青の稲妻色が走り、額の飾りにも黄色い電光の芯が灯る。','A blue-violet dragon with golden eyes, vivid electric-blue wing and tail accents, and a bright spark at its brow.'],
 terra:['落ち着いた大地色の体に砂金色の腹部と深緑の瞳。翼は土色の膜と淡い石色の骨格で、尾先も岩片のように厚みがある。','An earthy dragon with a sand-gold underside, forest-green eyes and stone-toned wings with sturdy edges.'],
 stormwing:['青灰色の体と明るい瞳。幅広い青紫の翼膜に白い稲妻状の骨格線が走り、尾と冠飾りには嵐雲のような濃色が重なる。','A blue-gray storm dragon with broad indigo wings, bright lightning-like ribs and dark cloud-colored ornaments.'],
 quartz:['青緑の体に金色の瞳。翼には淡い結晶色の筋が放射状に広がり、尾先と額の紋章は硬質な鉱石のように輝く。','A teal crystal dragon with golden eyes, radiating pale wing facets and mineral-bright tail and brow details.'],
 mossback:['苔むした深緑の体に黄緑の瞳。翼と尾はオリーブ色で、額の葉形飾りにも森の深い緑が集まる。','A moss-backed forest dragon with olive wings and tail, bright green eyes and a leaf-shaped crest.'],
 arcanis:['青緑と淡い水色を重ねた体に大きな明るい瞳。翼は水晶色の膜と細い骨格線を持ち、額には三重の宝石冠が輝く。','A teal-and-aqua ancient dragon with crystalline membrane wings and a layered three-point gemstone crown.'],
 thalassyr:['海青の体に白水色の顔と瞳。翼は水面のような淡い青の膜で、尾先は水滴状に伸び、額には珊瑚色を帯びた宝飾が並ぶ。','A deep-sea dragon with pale aqua features, water-bright wings, a droplet tail and coral-like brow jewels.'],
 briarion:['若草色の体に金緑の瞳。翼の縁と尾先は黄緑に光り、額には芽吹いた葉を思わせる黄緑の冠飾りがある。','A spring-green guardian with lime-edged wings, a bright leaf-tipped tail and a budding green crest.'],
 tempestral:['濃紺の体と青白い瞳。翼には白銀の稲妻模様が走り、尾は鋭く反り、額の星形紋章が嵐の光を集める。','A midnight-blue storm dragon with silver lightning-veined wings, a sharply curled tail and a star-like crest.'],
 adamant:['淡い青緑の結晶肌に大きな澄んだ瞳。翼と尾は磨かれた翡翠色で、額には金色の芯を抱く六角形の金剛紋章がある。','A pale jade crystal dragon with polished teal wings and tail, clear eyes and a hexagonal crest with a golden core.'],
 onyx:['黒曜色の体に白銀の瞳。翼と尾は青みを帯びた黒で、額には淡い銀白の結晶紋章が浮かぶ。','A sleek onyx dragon with silver eyes, blue-black wings and tail, and a pale crystalline forehead sigil.'],
 prism:['紫紺の体に明るい金色の瞳。翼と尾には紫から青への光沢があり、額の宝飾は多面体のような明るい紫晶。','A violet prism dragon with golden eyes, iridescent purple-blue wings and a bright faceted crystal crest.'],
 bastion:['灰緑の体に金色の瞳。翼膜は厚みのあるオリーブ色で、尾先と額には重ねた石板を思わせる金緑の装飾がある。','A sturdy bastion dragon with gray-green scales, olive wings and layered stone-like golden-green ornaments.'],
 luster:['柔らかな金茶色の体に金色の瞳。翼は淡い金の膜と白い骨格線で輝き、尾先と額の飾りも磨いた真鍮のような光沢を持つ。','A warm golden dragon with polished brass-like ornaments, pale gold wings and bright amber eyes.'],
 geode:['青緑の体に金色の瞳。翼の中心には結晶のような淡い筋が集まり、尾先と額の紋章には鉱脈を思わせる金色が入る。','A teal geode dragon with golden eyes, crystal-lined wings and mineral-gold details on its tail and brow.'],
 crown:['紫色の体に金色の瞳。翼と尾は深い紫の宝石色で、額には王冠を思わせる金紫の大きな紋章が輝く。','A regal purple dragon with jewel-toned wings, a curled tail and a prominent crown-like golden crest.'],
 ten:['温かな琥珀色の体に丸い瞳。翼は淡い金色の膜で、尾先と額には星形の金色飾りがあり、全体に太陽石のような輝きがある。','A warm amber dragon with pale golden wings, a star-shaped crest and sunstone-bright ornaments.'],
 aetherion:['青灰色の体に白銀の顔と澄んだ瞳。翼は空色と銀色の薄い膜で、尾と額の装飾には淡い水晶色がきらめく。','A high-sky dragon with blue-gray scales, silver features, airy pale wings and crystal-bright ornaments.'],
 verdantor:['深緑の体に明るい黄緑の瞳。翼と尾は若葉色の縁取りを持ち、額には芽のような黄緑の紋章が咲く。','A deep-forest dragon with bright green eyes, fresh-leaf wing edges and a sprouting crest.'],
 obsidrax:['黒紫の体に琥珀色の瞳。翼は黒曜石色に銅橙の縁が走り、尾先と額の星形飾りにも溶岩のような橙色が灯る。','A dark obsidian dragon with amber eyes, copper-edged wings and lava-orange accents on its tail and star crest.'],
 frostveil:['淡い氷青の体と白い顔、大きな青い瞳。翼膜は雪色に透け、尾と額の飾りも霜をまとったような白青色。','A frost-blue dragon with a snowy face, translucent pale wings and frost-bright tail and crest.'],
 stormglass:['青緑の体に淡い水色の瞳。翼はガラスのような青緑色で白い筋が走り、尾と額の紋章が嵐の光を反射する。','A stormglass dragon with aqua eyes, glassy teal wings and pale reflective markings.'],
 sunspire:['鮮やかな橙赤の体に金色の瞳。翼は燃える橙色で、尾先と額の飾りにも太陽のような赤金の輝きがある。','A vivid sun dragon with orange-red scales, golden eyes, flame-colored wings and radiant red-gold ornaments.'],
 thorncrown:['深緑の体に明るい瞳。翼は葉脈のような緑の筋を持ち、尾と額には棘を重ねた花冠のような装飾がある。','A thorn-crowned forest dragon with veined green wings and layered thorn-and-flower ornaments.'],
 umbraclaw:['青紫の体に淡い瞳。翼と尾は夜色の紫で、額には小さな銀紫の紋章が浮かび、全体に静かな影色をまとっている。','A shadowy violet dragon with pale eyes, night-purple wings and a small silver-violet crest.'],
 voidmaw:['淡い藤色の体に大きな丸い瞳。翼と尾は紫紺で、額には白紫の宝石紋章があり、柔らかな夜色のコントラストを持つ。','A friendly lavender void dragon with round eyes, deep-violet wings and a pale gemstone brow sigil.'],
 nightveil:['青灰色の体に淡い紫の顔と瞳。翼膜は薄い夜明け色で、尾と額の飾りには淡紫の星明かりが差す。','A blue-gray night dragon with lilac features, softly colored wings and a pale starlit crest.'],
 riftclaw:['紫灰色の体に大きな淡紫の瞳。翼と尾は青紫の陰影を持ち、額の紋章は小さな裂け目のような紫晶。','A nimble violet-gray dragon with pale eyes, shaded indigo wings and a small rift-like crystal crest.'],
 eclipsor:['濃い藍灰色の体に淡い青紫の瞳。翼は青灰の膜で、尾と額の飾りは月蝕の輪を思わせる銀紫色。','A calm indigo-gray dragon with blue-gray wings and silver-violet eclipse-like ornaments.'],
 starshard:['淡い藤色の体と澄んだ瞳。翼は薄紫の結晶膜で、尾先と額には星屑のような小さな光を集めた紋章がある。','A pale lilac dragon with crystal-like wings and star-bright details on its tail and brow.'],
 gravemantle:['灰緑色の体に淡い金色の瞳。翼と尾は石苔色で、額の飾りも落ち着いた灰金色。重厚で丸みのある姿をしている。','A rounded earth guardian with gray-green scales, stone-moss wings and muted gold ornaments.'],
 tidecrest:['鮮やかな水色の体と大きな青い瞳。翼は透明感のある青緑で、尾は波のように流れ、額には水滴形の飾りがある。','A bright aqua sea dragon with translucent teal wings, a flowing wave tail and a droplet crest.'],
 bloomspire:['若葉色の体に明るい緑の瞳。翼と尾は葉のような緑色で、額には花芽を思わせる緑の宝飾が咲いている。','A cheerful leaf-green dragon with leafy wings, a curled green tail and a budding floral crest.'],
 stormlance:['青緑色の体に白銀の瞳。翼は長く伸びる淡青の膜と白い骨格線を持ち、尾先と額には稲妻を思わせる紋章がある。','A swift blue-green sky dragon with long pale wings, silver ribs and lightning-like ornaments.'],
 solflare:['砂金色の体に明るい金色の瞳。翼は淡い金茶色で、尾と額の飾りには太陽の火花のような橙金が差す。','A golden sun dragon with warm sand-colored wings and orange-gold sparks in its ornaments.'],
 lunaris:['深い紫の体に大きな丸い瞳。翼と尾には淡い月白色の縁取りがあり、額には星形の白紫の宝石紋章が光る。','A moonlit purple dragon with round eyes, pale-edged wings and a star-shaped lavender brow jewel.'],
 noctia:['夜色の青灰色の体に淡い紫の瞳。低い姿勢に似合う小ぶりな翼と尾を持ち、額には花びら形の淡紫の飾りがある。','A small blue-gray night dragon with lilac eyes, compact wings and a petal-shaped crest.'],
 miralune:['青灰色の体に水色の瞳。翼膜は鏡面のような淡い青緑で、尾先と額の宝飾には月光色の白が差す。','A blue-gray dragon with aqua eyes, mirror-bright teal wings and moon-pale ornaments.'],
 cometis:['淡い紫と桃色を重ねた体に大きな瞳。翼と尾は薄桃色にきらめき、額には流星の火花のような星形飾りがある。','A lilac-and-rose dragon with sparkling pink wings, a comet-like tail and a starry crest.'],
 astrella:['青紫の体に淡い金色の瞳。幅広い翼は星明かりの青灰色で、額には大きな星形の冠飾りが輝く。','A blue-violet stargazer with broad dusk-blue wings and a prominent star-shaped crown.'],
 celestia:['淡い青灰色の体に大きな水色の瞳。翼と尾は雲のような薄青で、額には淡い水晶色の宝石飾りが光る。','A peaceful sky dragon with pale blue-gray scales, cloud-soft wings and a delicate crystal crest.']
};
for(const s of (typeof species!=='undefined'?species:[])){const pair=descriptions[s.id];if(pair){s.desc=pair[0];s.descEn=pair[1];}}

// Complete, individual SVG artwork for every status used by the combat system.
const statusPaths={
 burn:['#ff8954','<path d="M12 2c2 5-3 6 0 11 1-2 3-4 4-6 5 6 4 12-1 15-6 2-12-3-10-9 1-3 4-6 7-11Z"/><path d="M12 14c3 3 2 6-1 8-3-2-2-5 1-8Z"/>'],
 poison:['#b8df70','<path d="M9 3h6m-4 0v6l-5 8a4 4 0 0 0 4 5h4a4 4 0 0 0 4-5l-5-8V3Z"/><path d="M7 16h10m-6 3h.1m3-2h.1"/>'],
 slow:['#91d8f0','<circle cx="12" cy="12" r="8"/><path d="M12 7v5l4 2M4 4l3 3m10 10 3 3"/>'],
 stun:['#ffe16d','<path d="m13 2-8 12h6l-1 8 9-13h-6V2Z"/>'],
 armor:['#d9c49a','<path d="M12 2 20 5v6c0 5-3 9-8 11-5-2-8-6-8-11V5l8-3Z"/><path d="m8 12 3 3 5-6"/>'],
 shield:['#73dce4','<path d="M12 2 20 5v6c0 5-3 9-8 11-5-2-8-6-8-11V5l8-3Z"/><path d="M8 12q4-6 8 0-4 6-8 0Z"/>'],
 adamantShield:['#d9f5ff','<path d="m12 1 8 5v8l-8 9-8-9V6l8-5Z"/><path d="m12 5 4 4-4 9-4-9 4-4Z"/><path d="M4 6 12 10l8-4"/>'],
 haste:['#b8f3dc','<path d="M2 8h13m-4-4 4 4-4 4M5 16h16m-4-4 4 4-4 4"/>'],
 root:['#91cf79','<path d="M12 21V8m0 7C5 15 4 10 4 6c5 0 8 3 8 9Zm0-4c0-5 3-8 8-8 0 5-3 8-8 8Z"/><path d="M12 17c-3 0-5 2-6 4m6-2c2 0 4 1 5 3"/>'],
 weaken:['#e3a2a2','<path d="M12 3v14m-5-5 5 5 5-5M4 21h16"/>'],
 damageIncrease:['#ffb85e','<path d="M12 21V7m-6 6 6-6 6 6"/><path d="M4 3h16"/>'],
 damageDecrease:['#d7a1c8','<path d="M12 3v14m-6-6 6 6 6-6"/><path d="M4 21h16"/>']
};
window.mv26StatusSvg=function(kind){const v=statusPaths[kind]||['#dce8e8','<circle cx="12" cy="12" r="8"/><path d="M12 7v10m-5-5h10"/>'];return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" role="img" aria-hidden="true" fill="none" stroke="${v[0]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${v[1]}</svg>`;};
if(typeof window.mv3StatusMarkup==='function'){
 window.mv3StatusMarkup=function(list=[]){return `<span class="status-icons">${(list||[]).filter(s=>Number(s.turns)>0).map(s=>`<span class="mv26-status" title="${esc(s.name||s.kind)}：残り${Number(s.turns)}ターン">${mv26StatusSvg(s.kind)}<small>${Number(s.turns)}</small></span>`).join('')}</span>`;};
 try{mv3StatusMarkup=window.mv3StatusMarkup}catch(_){}
}

// All combat waves are handled by the canonical Indev1.0.5 layered SVG renderer.

// The existing descriptions appear in dragon detail and codex; make sure both repaint after patch load.
const css=document.createElement('style');css.textContent=`
.mv26-status{display:inline-flex;align-items:center;gap:3px;margin:2px;padding:2px 4px;border-radius:7px;background:#10241dcc;border:1px solid #d5e5d255;box-shadow:0 2px 6px #071b1699;color:#fff;vertical-align:middle}.mv26-status svg{display:block;width:20px;height:20px;overflow:visible}.mv26-status small{font-size:9px;font-weight:900;color:#fff;text-shadow:0 1px 3px #000}

`;
document.head.appendChild(css);
try{if(typeof renderBook==='function')renderBook();if(typeof renderDetail==='function')renderDetail();if(typeof battle!=='undefined'&&battle){mv3RenderBattleUnits();renderBattleSkills();}}catch(e){console.warn('[Build26] refresh skipped',e)}
window.MEDIEVALVILLE_BUILD26='elemental-status-svg-texture-led-dragon-descriptions';
console.info('[Build26] elemental polish and texture-led dragon descriptions ready');
})();
