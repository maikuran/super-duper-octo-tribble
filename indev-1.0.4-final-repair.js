/* Indev1.0.4 final compatibility repair: arena, Bingo, full hiragana display and milestones. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const style=document.createElement('style');style.textContent=`
/* Arena: give each opponent a readable, spacious card instead of compressing the team. */
#mv31Arena .mv31-teams{display:grid!important;grid-template-columns:minmax(0,1fr) 64px minmax(0,1fr)!important;align-items:start!important;gap:16px!important}
#mv31Arena .mv31-team{min-width:0!important;width:100%!important;padding:14px!important}
#mv31Arena .mv31-team-list{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))!important;gap:14px!important;align-items:start!important}
#mv31Arena .mv31-unit{min-width:0!important;width:100%!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:7px!important;padding:12px!important;min-height:250px!important;border-radius:15px!important;background:#fffdf5!important;box-sizing:border-box!important}
#mv31Arena .mv31-unit-art{width:min(100%,190px)!important;height:150px!important;min-height:150px!important;display:grid!important;place-items:center!important;overflow:visible!important}
#mv31Arena .mv31-unit-art svg{width:100%!important;height:100%!important;max-width:190px!important;max-height:150px!important}
#mv31Arena .mv31-unit>b{font-size:16px!important;line-height:1.35!important;text-align:center!important;overflow-wrap:anywhere}
#mv31Arena .mv31-unit>small{font-size:13px!important;line-height:1.45!important;text-align:center!important;white-space:normal!important}
#mv31Arena .mv31-unit .mv31-hp{width:100%!important;height:15px!important;margin:5px 0!important}
#mv31Arena .mv31-vs{align-self:center!important;font-size:25px!important}
@media(max-width:760px){#mv31Arena .mv31-teams{grid-template-columns:1fr!important;gap:8px!important}#mv31Arena .mv31-vs{font-size:20px!important;padding:2px!important}#mv31Arena .mv31-team-list{grid-template-columns:repeat(auto-fit,minmax(145px,1fr))!important;gap:8px!important}#mv31Arena .mv31-unit{min-height:210px!important;padding:8px!important}#mv31Arena .mv31-unit-art{height:120px!important;min-height:120px!important}}
.mv104-milestone-panel{margin:14px 0;padding:16px;border:1px solid #d6c69d;border-radius:15px;background:#fffaf0}.mv104-milestone-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.mv104-milestone{padding:12px;background:white;border:1px solid #ded5bd;border-radius:12px}
`;document.head.append(style);
// Bingo Season 1 intentionally has no Arena quests. Arena wins never modify Bingo progress.
// Explicit milestone rewards: Earth at player level 10, Void at player level 25.
// Full-game hiragana mode: convert visible text across the whole document, including nav, panels and dynamic content.
let engine=null,busy=false,observer=null;const saved=new WeakMap();const converted=new Set();
async function initEngine(){if(engine)return engine;if(!window.Kuroshiro||!window.KuromojiAnalyzer)throw Error('Kuroshiro/Kuromoji not loaded');let k=new Kuroshiro();await k.init(new KuromojiAnalyzer());engine=k;return k}
function eligibleText(n){let p=n.parentElement;return p&&!p.closest('script,style,textarea,input,select,option,[contenteditable="true"],[data-no-hiragana]')&&/[一-龯々〆ヵヶ]/.test(n.nodeValue||'')}
async function convertAll(){if(!window.state?.rubyEnabled||busy)return;busy=true;try{let k=await initEngine();let walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())if(eligibleText(walker.currentNode))nodes.push(walker.currentNode);for(let n of nodes){if(!n.isConnected||converted.has(n))continue;let original=n.nodeValue;if(!original.trim())continue;try{let v=await k.convert(original,{to:'hiragana'});if(v&&v!==original){saved.set(n,original);converted.add(n);n.nodeValue=v}}catch(err){console.warn('hiragana text conversion failed',err)}}for(let el of document.querySelectorAll('input[placeholder],button[title],img[alt],[aria-label]')){for(let attr of ['placeholder','title','alt','aria-label']){let val=el.getAttribute(attr);if(val&&/[一-龯々〆ヵヶ]/.test(val)){let key=el.tagName+':'+attr+':'+val;if(!el.dataset['mv104_'+attr]){try{el.dataset['mv104_'+attr]=val;el.setAttribute(attr,await k.convert(val,{to:'hiragana'}))}catch(_){}}}}}}catch(err){console.error('[Indev1.0.4] full hiragana mode failed',err);toast('ひらがな変換に失敗しました。CDN接続を確認してください')}finally{busy=false}}
function restoreAll(){for(let n of converted){if(n.isConnected&&saved.has(n))n.nodeValue=saved.get(n)}converted.clear();document.querySelectorAll('[data-mv104_placeholder],[data-mv104_title],[data-mv104_alt],[data-mv104_aria-label]').forEach(el=>{for(let a of ['placeholder','title','alt','aria-label']){let key='mv104_'+a;if(el.dataset[key]){el.setAttribute(a,el.dataset[key]);delete el.dataset[key]}}})}
async function loadLib(){if(window.Kuroshiro&&window.KuromojiAnalyzer){await convertAll();return}let a=document.createElement('script');a.src='https://cdn.jsdelivr.net/npm/kuroshiro@1.2.0/dist/kuroshiro.min.js';a.onload=()=>{let b=document.createElement('script');b.src='https://cdn.jsdelivr.net/npm/kuroshiro-analyzer-kuromoji@1.1.0/dist/kuroshiro-analyzer-kuromoji.min.js';b.onload=convertAll;b.onerror=()=>toast('Kuromoji CDNに接続できません。Wi-Fi・通信を確認してください');document.head.append(b)};a.onerror=()=>toast('Kuroshiro CDNに接続できません。Wi-Fi・通信を確認してください');document.head.append(a)}
function watch(){observer?.disconnect();observer=new MutationObserver(()=>{if(state?.rubyEnabled&&!busy)convertAll()});observer.observe(document.body,{childList:true,subtree:true});}
document.addEventListener('change',e=>{if(e.target.id==='mv104RubyToggle'){if(state.rubyEnabled)loadLib();else restoreAll()}});
function boot(){watch();syncBingoArena();if(state?.rubyEnabled)loadLib()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
console.info('[Indev1.0.4] final repair loaded');
})();
