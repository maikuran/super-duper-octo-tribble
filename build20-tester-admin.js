/* Build20: temporary tester access. Client-side passphrases are convenience gates, not secure authentication. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const PASS='椎茸';
const DURATION=30*60*1000;
let expiresAt=Number(sessionStorage.getItem('mv20TesterExpires')||0);
const active=()=>Date.now()<expiresAt;
function end(){expiresAt=0;sessionStorage.removeItem('mv20TesterExpires');const box=$('mv20AdminTools');if(box)box.hidden=true;const status=$('mv20AdminStatus');if(status)status.textContent='テスター権限は無効です。';}
function grant(){expiresAt=Date.now()+DURATION;sessionStorage.setItem('mv20TesterExpires',String(expiresAt));$('mv20AdminTools').hidden=false;$('mv20AdminStatus').textContent='テスター権限が有効です（30分間）。';}
const host=$('panel-settings');if(!host)return;
const section=document.createElement('section');section.className='mv20-admin';section.innerHTML=`<h3>🧪 テスター用・一時管理者モード</h3><p>合言葉を入力すると30分間だけテスト機能を使用できます。ページを閉じると権限は終了します。</p><label>合言葉 <input id="mv20Pass" type="password" autocomplete="off" placeholder="合言葉を入力"></label><div class="mv20-admin-actions"><button id="mv20Login" type="button">テスター権限を有効化</button><button id="mv20Logout" type="button">今すぐ解除</button></div><p id="mv20AdminStatus" role="status">テスター権限は無効です。</p><div id="mv20AdminTools" hidden><h4>テスト操作</h4><div class="mv20-admin-grid"><label>ゴールド追加<input id="mv20Gold" type="number" value="10000" min="0"></label><button id="mv20AddGold" type="button">ゴールドを追加</button><label>ジェム追加<input id="mv20Gems" type="number" value="1000" min="0"></label><button id="mv20AddGems" type="button">ジェムを追加</button><label>プレイヤーレベル<input id="mv20Level" type="number" value="20" min="1" max="100"></label><button id="mv20SetLevel" type="button">レベルを設定</button><button id="mv20Heal" type="button">全ドラゴンを全回復</button><button id="mv20Unlock" type="button">全ドラゴン・属性を解放</button></div><small>操作内容は現在のセーブデータに保存されます。権限だけが30分後に解除されます。</small></div>`;
host.appendChild(section);
$('mv20Login').addEventListener('click',()=>{if($('mv20Pass').value!==PASS){$('mv20AdminStatus').textContent='合言葉が違います。';$('mv20Pass').value='';return;}grant();$('mv20Pass').value='';});
$('mv20Pass').addEventListener('keydown',e=>{if(e.key==='Enter')$('mv20Login').click()});
$('mv20Logout').addEventListener('click',end);
function requireAccess(){if(!active()){end();toast('テスター権限が期限切れです。');return false;}return true;}
$('mv20AddGold').addEventListener('click',()=>{if(!requireAccess())return;state.gold+=Math.max(0,Number($('mv20Gold').value)||0);renderAll();save(true);toast('テスト用ゴールドを追加しました。')});
$('mv20AddGems').addEventListener('click',()=>{if(!requireAccess())return;state.gems+=Math.max(0,Math.floor(Number($('mv20Gems').value)||0));renderAll();save(true);toast('テスト用ジェムを追加しました。')});
$('mv20SetLevel').addEventListener('click',()=>{if(!requireAccess())return;state.level=Math.max(1,Math.min(100,Math.floor(Number($('mv20Level').value)||1)));state.xp=Math.max(Number(state.xp)||0,(state.level-1)*200);renderAll();save(true);toast(`プレイヤーレベルを${state.level}に設定しました。`)});
$('mv20Heal').addEventListener('click',()=>{if(!requireAccess())return;state.dragons.forEach(d=>{d.hp=spec(d.species).hp;d.level=Math.max(1,d.level||1)});renderAll();save(true);toast('全ドラゴンを回復しました。')});
$('mv20Unlock').addEventListener('click',()=>{if(!requireAccess())return;state.discovered=[...new Set([...(state.discovered||[]),...species.map(s=>s.id)])];state.unlocked=[...new Set([...(state.unlocked||[]),'業火','清流','植物','旋風','雷電','大地','金剛','ボイド'])];renderAll();save(true);toast('全ドラゴンと全属性を解放しました。')});
if(active()){ $('mv20AdminTools').hidden=false;$('mv20AdminStatus').textContent='テスター権限が有効です（残り時間はこのページを開いている間のみ）。'; }
const style=document.createElement('style');style.textContent=`.mv20-admin{margin-top:24px;padding:20px;border:1px dashed #9b78df;border-radius:14px;background:#f8f4ff;color:#302344;max-width:720px}.mv20-admin h3{margin:0 0 8px}.mv20-admin p,.mv20-admin small{font-size:13px;color:#655778}.mv20-admin label{display:grid;gap:5px;font-size:13px;font-weight:700}.mv20-admin input{padding:9px;border:1px solid #c9b8e2;border-radius:8px;min-width:0}.mv20-admin-actions,.mv20-admin-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin:12px 0}.mv20-admin button{padding:10px;border:1px solid #a58bc7;border-radius:9px;background:#fff;color:#382653;font-weight:700;cursor:pointer}.mv20-admin button:hover{background:#eee5fa}.mv20-admin-grid label{align-content:end}.mv20-admin [hidden]{display:none!important}`;document.head.appendChild(style);
window.MEDIEVALVILLE_BUILD20='temporary-tester-mode';
})();
