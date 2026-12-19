/* Build30: Eclipsor showcase anatomy + encrypted player accounts and GitHub save commits.
   Eclipsor's battle values, attributes, skill trees and stage scaling are intentionally untouched. */
(()=>{'use strict';
const $=id=>document.getElementById(id);

/* ---------------- ECLIPSOR: eclipse-crowned armored dragon ---------------- */
const eclipsor=species.find(s=>s.id==='eclipsor');
if(eclipsor){
  eclipsor.nameJa='エクリプサー';
  eclipsor.descJa='月を呑み込む日蝕を宿す重装竜。黒藍の丸い甲殻に銀紫の光脈が走り、二重の日蝕環と三日月の尾、周囲に浮かぶ小さな星晶を従える。';
  eclipsor.nameEn='Eclipsor';
  Object.defineProperty(eclipsor,'desc',{configurable:true,enumerable:true,get(){return localStorage.getItem('mv18Language')==='en'?this.descEn:this.descJa},set(v){this.descJa=v}});
  eclipsor.descEn='A gentle, heavily armored eclipse dragon with rounded midnight-blue plates, silver-violet veins, a double eclipse halo, a crescent tail and orbiting star crystals.';
  // Palette only: no HP, attack, element, skill, cooldown or battle-stat changes.
  eclipsor.colors=['#24263c','#7778b9','#111522','#d5d7ff'];
}
const eclipseArt=`
<svg class="mv30-eclipsor-art" viewBox="0 0 220 165" preserveAspectRatio="none" aria-hidden="true">
 <defs>
  <linearGradient id="mv30EclPlate" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a6a8d8"/><stop offset=".42" stop-color="#45466e"/><stop offset="1" stop-color="#17182b"/></linearGradient>
  <linearGradient id="mv30EclEdge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0eaff"/><stop offset="1" stop-color="#7778b9"/></linearGradient>
  <radialGradient id="mv30EclCore"><stop stop-color="#f5efff"/><stop offset=".24" stop-color="#aaa0e6"/><stop offset=".58" stop-color="#45416f"/><stop offset="1" stop-color="#111522"/></radialGradient>
  <filter id="mv30EclGlow"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 </defs>
 <!-- Double solar-eclipse halo behind the head -->
 <g class="mv30-halo" filter="url(#mv30EclGlow)">
  <ellipse cx="180" cy="31" rx="28" ry="16" transform="rotate(-24 180 31)" fill="none" stroke="#aaa3e8" stroke-width="4.2" opacity=".92"/>
  <ellipse cx="180" cy="31" rx="22" ry="11" transform="rotate(-24 180 31)" fill="none" stroke="#f0eaff" stroke-width="1.8" stroke-dasharray="19 5 7 5"/>
  <circle cx="181" cy="31" r="8.5" fill="#111522" stroke="#d5d7ff" stroke-width="2"/>
  <path d="M176 24 A9 9 0 1 0 188 37 A8 8 0 1 1 176 24Z" fill="#d7d2ff" opacity=".9"/>
  <circle cx="154" cy="15" r="2.2" fill="#fff"/><circle cx="208" cy="44" r="1.7" fill="#e5dfff"/>
 </g>
 <!-- Distinctive armored mantle: overlapping crescent-shaped plates -->
 <g class="mv30-mantle" stroke="#111522" stroke-width="2.1" stroke-linejoin="round">
  <path d="M75 84 Q82 63 99 68 L110 82 99 99 79 98Z" fill="url(#mv30EclPlate)"/>
  <path d="M91 78 Q101 58 117 66 L126 83 113 100 96 96Z" fill="#55577f"/>
  <path d="M108 77 Q122 58 137 70 L142 88 126 102 111 94Z" fill="url(#mv30EclPlate)"/>
  <path d="M125 82 Q141 67 153 80 L151 98 134 107 122 97Z" fill="#292b49"/>
  <path d="M84 85 Q93 72 103 77 M101 84 Q111 68 121 76 M120 87 Q132 72 142 83" fill="none" stroke="#d5d7ff" stroke-width="1.5" opacity=".9"/>
  <path d="M89 99 Q109 111 139 100 L133 119 Q111 130 94 115Z" fill="#353653"/>
 </g>
 <!-- Chest eclipse core and radial armor -->
 <g class="mv30-core" filter="url(#mv30EclGlow)">
  <path d="M104 95 L116 88 129 96 125 116 113 125 101 114Z" fill="#1b1c31" stroke="#d5d7ff" stroke-width="2.4"/>
  <circle cx="114" cy="105" r="8.4" fill="url(#mv30EclCore)" stroke="#e8e4ff" stroke-width="1.4"/>
  <circle cx="114" cy="105" r="3" fill="#fff"/>
  <path d="M114 91 L117 98 125 96 120 103 127 109 118 109 114 119 110 109 101 109 108 103 104 96 112 98Z" fill="none" stroke="#a8a0e7" stroke-width="1.1"/>
 </g>
 <!-- Silver-violet wing ribs and eclipse membranes -->
 <g class="mv30-wing-veins" fill="none" stroke-linecap="round">
  <path d="M100 94 Q79 65 42 24 M94 89 Q62 73 25 67 M87 94 Q62 91 35 105 M119 92 Q143 56 184 28 M126 91 Q159 73 202 70 M133 96 Q160 92 190 108" stroke="#b9b2f2" stroke-width="2.1" opacity=".94"/>
  <path d="M42 24 Q53 48 25 67 Q54 64 35 105 M184 28 Q169 51 202 70 Q173 69 190 108" stroke="#f1edff" stroke-width="1.3" opacity=".88"/>
  <path d="M49 36 L69 60 M38 78 L70 85 M178 39 L155 62 M190 82 L157 87" stroke="#7778b9" stroke-width="1.3"/>
 </g>
 <!-- Crown crescents and cheek armor retain the soft, rounded face -->
 <g class="mv30-head-crown" stroke="#111522" stroke-width="1.7" stroke-linejoin="round">
  <path d="M151 48 Q143 26 154 13 Q158 31 169 42 Q174 20 190 14 Q187 34 194 47" fill="url(#mv30EclPlate)"/>
  <path d="M151 48 Q160 32 174 31 Q166 46 151 48Z" fill="#c6c1f4" stroke="#eeeaff"/>
  <path d="M185 48 Q199 32 210 35 Q201 49 185 53Z" fill="#7778b9" stroke="#e8e4ff"/>
  <path d="M162 76 Q174 82 187 76" fill="none" stroke="#e3ddff" stroke-width="2.2"/>
 </g>
 <!-- Crescent tail blade, floating orbit shards and small stars -->
 <g class="mv30-crescent-tail" stroke="#17182b" stroke-width="2" stroke-linejoin="round">
  <path d="M31 111 Q12 92 6 105 Q17 108 10 123 Q27 122 39 116 Q26 126 18 138 Q43 131 48 113Z" fill="url(#mv30EclPlate)"/>
  <path d="M12 108 Q25 112 37 113" fill="none" stroke="#e6e0ff" stroke-width="1.8"/>
 </g>
 <g class="mv30-orbit-shards" filter="url(#mv30EclGlow)">
  <path d="M58 35 L64 24 69 38 63 45Z" fill="#b7b1ee" stroke="#f4efff" stroke-width="1.2"/>
  <path d="M153 119 L159 107 166 121 159 130Z" fill="#7b79b7" stroke="#e4dfff" stroke-width="1.2"/>
  <path d="M198 96 L203 86 209 98 202 105Z" fill="#c5bdf5" stroke="#fff" stroke-width="1.1"/>
  <path d="M74 128 L78 121 83 131 78 136Z" fill="#aaa4e4" stroke="#fff" stroke-width="1"/>
  <circle cx="47" cy="55" r="1.7" fill="#fff"/><circle cx="171" cy="139" r="1.5" fill="#fff"/><circle cx="213" cy="60" r="1.4" fill="#fff"/>
 </g>
</svg>`;
const baseDragonSVG=window.dragonSVG;
if(typeof baseDragonSVG==='function')window.dragonSVG=function(d,uid='d'){
  const html=baseDragonSVG.call(this,d,uid);
  if(d?.species!=='eclipsor')return html;
  return html.replace(/(<div class="dragon-rig[^>]*>)/,`$1${eclipseArt}`);
};
try{dragonSVG=window.dragonSVG}catch(_){}
const artStyle=document.createElement('style');artStyle.textContent=`
.mv30-eclipsor-art{position:absolute;inset:-5% -3% -4% -3%;width:106%;height:109%;z-index:12;overflow:visible;pointer-events:none;filter:drop-shadow(0 2px 3px #08091499)}
.dragon-rig.species-eclipsor{--anatomy-accent:#aaa3e8;filter:drop-shadow(0 4px 5px #0c0d1b88)}
.dragon-rig.species-eclipsor .part-body{filter:contrast(1.12) saturate(.8) drop-shadow(0 0 4px #8c88cf99)}
.dragon-rig.species-eclipsor .part-wing{filter:brightness(.78) saturate(.72) drop-shadow(0 0 4px #aaa3e8aa);clip-path:polygon(50% 0,72% 13%,100% 22%,86% 48%,96% 77%,68% 72%,50% 100%,31% 75%,4% 83%,17% 48%,0 22%,30% 14%)}
.dragon-rig.species-eclipsor .part-head{filter:contrast(1.08) saturate(.82) drop-shadow(0 0 3px #c5bdf5aa)}
.dragon-rig.species-eclipsor .part-tail{filter:brightness(.8) drop-shadow(0 0 3px #aaa3e8aa)}
.mv30-eclipsor-art .mv30-halo{transform-origin:180px 31px;animation:mv30EclipseOrbit 9s linear infinite}
.mv30-eclipsor-art .mv30-orbit-shards{transform-origin:116px 82px;animation:mv30ShardOrbit 7s ease-in-out infinite alternate}
.mv30-eclipsor-art .mv30-core{transform-origin:114px 105px;animation:mv30CorePulse 3.8s ease-in-out infinite}
.mv30-eclipsor-art .mv30-mantle{animation:mv30ArmorBreath 4.2s ease-in-out infinite}
.mv30-eclipsor-art .mv30-wing-veins{opacity:.92;animation:mv30WingGlow 4.5s ease-in-out infinite alternate}
@keyframes mv30EclipseOrbit{to{transform:rotate(360deg)}}@keyframes mv30ShardOrbit{to{transform:translate(2px,-4px) rotate(5deg)}}@keyframes mv30CorePulse{50%{filter:brightness(1.32)}}@keyframes mv30ArmorBreath{50%{transform:translateY(1.2px)}}@keyframes mv30WingGlow{to{opacity:1;filter:drop-shadow(0 0 3px #d8d2ff)}}
`;
document.head.appendChild(artStyle);

/* ---------------- Account identity + encrypted GitHub save ---------------- */
const DB_NAME='MedievalvilleAccounts',DB_VERSION=2,PROFILE_STORE='profiles',SAVE_STORE='accountSaves',SESSION_STORE='sessions';
const REPO_OWNER='maikuran',REPO_NAME='medievalbase',API='https://api.github.com';
const encoder=new TextEncoder(),decoder=new TextDecoder();
let accountSession=null,accountKey=null,githubToken='',githubUser='',cloudBusy=false;
const bytesToB64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(s)};
const b64ToBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const randomBytes=n=>crypto.getRandomValues(new Uint8Array(n));
const uuid=()=>crypto.randomUUID?crypto.randomUUID():`${Date.now().toString(36)}-${bytesToB64(randomBytes(16)).replace(/[+/=]/g,'').toLowerCase()}`;
function openAccountDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open(DB_NAME,DB_VERSION);q.onupgradeneeded=()=>{const db=q.result;if(!db.objectStoreNames.contains(PROFILE_STORE))db.createObjectStore(PROFILE_STORE,{keyPath:'id'});if(!db.objectStoreNames.contains(SAVE_STORE))db.createObjectStore(SAVE_STORE,{keyPath:'accountId'});if(!db.objectStoreNames.contains(SESSION_STORE))db.createObjectStore(SESSION_STORE,{keyPath:'id'});};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function dbGet(store,key){const db=await openAccountDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readonly'),q=tx.objectStore(store).get(key);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>reject(q.error);tx.oncomplete=()=>db.close();tx.onerror=()=>{db.close();reject(tx.error)};});}
async function dbPut(store,value){const db=await openAccountDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(value);tx.oncomplete=()=>{db.close();resolve(true)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)};});}
async function dbDelete(store,key){const db=await openAccountDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(key);tx.oncomplete=()=>{db.close();resolve(true)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)};});}
async function dbAll(store){const db=await openAccountDB();return new Promise((resolve,reject)=>{const tx=db.transaction(store,'readonly'),q=tx.objectStore(store).getAll();q.onsuccess=()=>resolve(q.result||[]);q.onerror=()=>reject(q.error);tx.oncomplete=()=>db.close();tx.onerror=()=>{db.close();reject(tx.error)};});}
async function deriveKey(pass,salt){const material=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:310000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encryptText(key,text,aad){const iv=randomBytes(12),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(aad),tagLength:128},key,encoder.encode(text)));return {iv:bytesToB64(iv),ciphertext:bytesToB64(cipher)};}
async function decryptText(key,box,aad){const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64ToBytes(box.iv),additionalData:encoder.encode(aad),tagLength:128},key,b64ToBytes(box.ciphertext));return decoder.decode(plain);}
async function rememberEncryptedGitHubToken(){if(!accountSession||!accountKey||!githubToken)return;const box=await encryptText(accountKey,githubToken,`medievalville-github-token|1|${accountSession.id}`);const prior=await dbGet(SESSION_STORE,'active');if(prior?.accountId===accountSession.id)await dbPut(SESSION_STORE,{...prior,githubTokenBox:box,tokenSavedAt:new Date().toISOString()});}
function accountSlug(name){return name.toLowerCase();}
function accountPath(name){return `accounts/${encodeURIComponent(accountSlug(name))}.json`;}
function savePath(id){return `players/${id}/save.json`;}
function showAccountStatus(message,kind='info'){$('mv30AccountStatus').textContent=message;$('mv30AccountStatus').dataset.kind=kind;}
function accountMetadata(p){return {format:'medievalville-account',version:1,id:p.id,name:p.name,salt:p.salt,verifier:p.verifier,createdAt:p.createdAt,repo:{owner:REPO_OWNER,name:REPO_NAME,branch:p.branch||'main'}};}
async function encryptSave(snapshot){const iv=randomBytes(12),aad=`medievalville-save|1|${accountSession.id}`,plain=encoder.encode(JSON.stringify(snapshot));const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(aad),tagLength:128},accountKey,plain));return {format:'medievalville-save',version:1,accountId:accountSession.id,accountName:accountSession.name,savedAt:new Date().toISOString(),encryption:{algorithm:'AES-256-GCM',kdf:'PBKDF2-SHA-256',iterations:310000,salt:accountSession.salt,iv:bytesToB64(iv)},ciphertext:bytesToB64(cipher)};}
async function decryptSave(envelope){if(envelope?.format!=='medievalville-save'||envelope.version!==1||envelope.accountId!==accountSession.id)throw new Error('セーブ形式またはアカウントIDが一致しません');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64ToBytes(envelope.encryption.iv),additionalData:encoder.encode(`medievalville-save|1|${accountSession.id}`),tagLength:128},accountKey,b64ToBytes(envelope.ciphertext));return JSON.parse(decoder.decode(plain));}
async function storeEncryptedSnapshot(snapshot){if(!accountSession||!accountKey)return null;const envelope=await encryptSave(snapshot);await dbPut(SAVE_STORE,{accountId:accountSession.id,envelope,updatedAt:envelope.savedAt});return envelope;}
function ghHeaders(){return {'Authorization':`Bearer ${githubToken}`,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};}
async function persistAccountSession(){if(!accountSession||!accountKey)return;const keep=$('mv30RememberLogin')?.checked!==false;if(keep){const prior=await dbGet(SESSION_STORE,'active');const githubTokenBox=githubToken?await encryptText(accountKey,githubToken,`medievalville-github-token|1|${accountSession.id}`):(prior?.githubTokenBox||null);await dbPut(SESSION_STORE,{id:'active',accountId:accountSession.id,key:accountKey,savedAt:new Date().toISOString(),...(githubTokenBox?{githubTokenBox}:{})});}else{await dbDelete(SESSION_STORE,'active');}}
async function clearPersistedSession(){try{await dbDelete(SESSION_STORE,'active')}catch(e){console.warn('[Build16] session cleanup failed',e)}}
async function ghRequest(url,options={}){const response=await fetch(url,{...options,headers:{...ghHeaders(),...(options.headers||{})}});let data=null;try{data=await response.json()}catch(_){}if(!response.ok){const msg=data?.message||`GitHub API ${response.status}`;throw new Error(`${msg} (HTTP ${response.status})`)}return data;}
function ghContentUrl(path,branch){return `${API}/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(branch||'main')}`;}
async function ghReadJson(path,branch){const url=ghContentUrl(path,branch);const response=await fetch(url,{headers:ghHeaders()});if(response.status===404)return null;let data=null;try{data=await response.json()}catch(_){}if(!response.ok)throw new Error(`${data?.message||'GitHub 読み込み失敗'} (HTTP ${response.status})`);if(!data?.content)throw new Error('GitHubファイルの内容が空です');const raw=decoder.decode(b64ToBytes(data.content.replace(/\s/g,'')));return {json:JSON.parse(raw),sha:data.sha};}
async function ghWriteJson(path,branch,json,message){let existing=await ghReadJson(path,branch);const content=bytesToB64(encoder.encode(JSON.stringify(json,null,2)));const body={message,content,branch:branch||'main'};if(existing?.sha)body.sha=existing.sha;const data=await ghRequest(`${API}/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path.split('/').map(encodeURIComponent).join('/')}`,{method:'PUT',body:JSON.stringify(body)});return data.commit?.sha||null;}
async function connectGitHub(){const token=$('mv30GitHubToken').value.trim();if(!token){showAccountStatus('Fine-grained Personal Access Tokenを入力してください。','error');return;}try{githubToken=token;const user=await ghRequest(`${API}/user`);const repo=await ghRequest(`${API}/repos/${REPO_OWNER}/${REPO_NAME}`);githubUser=user.login||'GitHub user';const branch=$('mv30GitHubBranch').value.trim();if(!branch||(branch==='main'&&repo.default_branch&&repo.default_branch!=='main'))$('mv30GitHubBranch').value=repo.default_branch||'main';$('mv30GitHubToken').value='';$('mv30GitHubUser').textContent=`接続中: ${githubUser} · ${repo.full_name} · ${$('mv30GitHubBranch').value}`;renderAccountState();const push=repo.permissions?.push;if(push===false){showAccountStatus(`GitHub認証は成功しましたが、このアカウントには ${repo.full_name} への書き込み権限がありません。対象リポジトリをPATのRepository accessに含め、Contents: Read and writeを付与してください。`,'error');return;}await rememberEncryptedGitHubToken();showAccountStatus(`GitHub認証成功。保存先 ${repo.full_name} / branch ${$('mv30GitHubBranch').value}。トークンはログイン鍵で暗号化してこの端末のIndexedDBに保存し、次回から自動復元します。GitHubへのコミットは「今すぐGitHubへ保存」で実行します。`,'success');}catch(e){githubToken='';githubUser='';$('mv30GitHubUser').textContent='未接続';renderAccountState();showAccountStatus(`GitHub接続失敗: ${e.message}。PATの期限・対象リポジトリ・Contents権限を確認してください。`,'error');}}
async function createAccount(){const name=$('mv30AccountName').value.trim(),pass=$('mv30AccountPass').value;if(!/^[A-Za-z0-9_-]{3,24}$/.test(name)){showAccountStatus('アカウント名は半角英数字・_・-の3〜24文字で指定してください。','error');return;}if(pass.length<8){showAccountStatus('パスフレーズは8文字以上にしてください。','error');return;}if(!crypto?.subtle||!window.isSecureContext){showAccountStatus('暗号化にはHTTPSまたはlocalhostが必要です。','error');return;}try{const all=await dbAll(PROFILE_STORE);if(all.some(p=>p.name.toLowerCase()===name.toLowerCase()))throw new Error('このアカウント名はこの端末に既にあります。ログインしてください。');if(githubToken&&await ghReadJson(accountPath(name),$('mv30GitHubBranch').value.trim()||'main'))throw new Error('このアカウント名はGitHubに既に登録されています。ログインしてください。');const id=uuid(),salt=randomBytes(16),key=await deriveKey(pass,salt),verifier=await encryptText(key,`medievalville-account:${id}`,`medievalville-account|1|${id}`);const profile={id,name,salt:bytesToB64(salt),verifier,createdAt:new Date().toISOString(),branch:$('mv30GitHubBranch').value.trim()||'main'};await dbPut(PROFILE_STORE,profile);accountSession=profile;accountKey=key;await persistAccountSession();await storeEncryptedSnapshot(state);$('mv30AccountPass').value='';renderAccountState();showAccountStatus(`アカウント「${name}」を作成し、IndexedDBに登録しました。ID: ${id}`,'success');if(githubToken){await publishAccountMetadata();await publishCurrentSave();}}catch(e){showAccountStatus(`アカウント作成失敗: ${e.message}`,'error');}}
async function publishAccountMetadata(){if(!accountSession||!githubToken)throw new Error('アカウントまたはGitHub接続がありません');accountSession.branch=$('mv30GitHubBranch').value.trim()||accountSession.branch||'main';const meta=accountMetadata(accountSession);await ghWriteJson(accountPath(accountSession.name),accountSession.branch,meta,`Medievalville account: ${accountSession.name}`);accountSession.remoteProfile=true;accountSession.remoteBranch=accountSession.branch;await dbPut(PROFILE_STORE,accountSession);}
async function publishCurrentSave(){if(!accountSession||!accountKey||!githubToken)throw new Error('ログインとGitHub接続が必要です');accountSession.branch=$('mv30GitHubBranch').value.trim()||accountSession.branch||'main';if(cloudBusy)throw new Error('GitHub保存が進行中です');cloudBusy=true;try{await publishAccountMetadataIfNeeded();const snapshot=JSON.parse(JSON.stringify(state));snapshot.lastTick=Date.now();const envelope=await storeEncryptedSnapshot(snapshot);const sha=await ghWriteJson(savePath(accountSession.id),accountSession.branch,envelope,`Medievalville save: ${accountSession.name} (${new Date().toISOString()})`);$('mv30CloudState').textContent=`GitHub保存済み · ${sha?sha.slice(0,7):'commit'}`;showAccountStatus(`暗号化セーブを ${REPO_OWNER}/${REPO_NAME} にコミットしました。`,'success');return true;}finally{cloudBusy=false;}}
async function publishAccountMetadataIfNeeded(){if(!accountSession.remoteProfile||accountSession.remoteBranch!==accountSession.branch)await publishAccountMetadata();}
async function loginAccount(){
 const name=$('mv30AccountName').value.trim(),pass=$('mv30AccountPass').value;
 if(!name||!pass){showAccountStatus('アカウント名とパスフレーズを入力してください。','error');return;}
 if(!crypto?.subtle||!window.isSecureContext){showAccountStatus('暗号化にはHTTPSまたはlocalhostが必要です。','error');return;}
 try{
  let all=await dbAll(PROFILE_STORE),profile=all.find(p=>p.name.toLowerCase()===name.toLowerCase());
  if(!profile&&githubToken){const remote=await ghReadJson(accountPath(name),$('mv30GitHubBranch').value.trim()||'main');if(remote?.json?.format==='medievalville-account'&&remote.json.version===1){profile={id:remote.json.id,name:remote.json.name,salt:remote.json.salt,verifier:remote.json.verifier,createdAt:remote.json.createdAt,branch:remote.json.repo?.branch||$('mv30GitHubBranch').value.trim()||'main',remoteProfile:true,remoteBranch:remote.json.repo?.branch||'main'};await dbPut(PROFILE_STORE,profile);}}
  if(!profile)throw new Error('この端末にアカウントがありません。別端末の場合は先にGitHubへ接続し、正しいリポジトリとブランチを指定してください。');
  const salt=b64ToBytes(profile.salt),key=await deriveKey(pass,salt),proof=await decryptText(key,profile.verifier,`medievalville-account|1|${profile.id}`);
  if(proof!==`medievalville-account:${profile.id}`)throw new Error('パスフレーズが違います');
  accountSession=profile;accountKey=key;$('mv30AccountPass').value='';await persistAccountSession();
  const local=await dbGet(SAVE_STORE,profile.id);let chosen=local?.envelope||null;let cloudWarning='';
  // A GitHub read failure must never turn a valid local password into a failed login.
  if(githubToken){try{const remote=await ghReadJson(savePath(profile.id),profile.branch||$('mv30GitHubBranch').value.trim()||'main');if(remote?.json?.format==='medievalville-save'&&(!chosen||Date.parse(remote.json.savedAt||0)>Date.parse(chosen.savedAt||0)))chosen=remote.json;}catch(e){cloudWarning=` GitHub同期は未完了: ${e.message}`;}}
  if(chosen){const restored=mv9Normalize(await decryptSave(chosen));state=restored;renderAll();renderBattle();renderSkills();await storeEncryptedSnapshot(state);}
  renderAccountState();
  showAccountStatus(`「${name}」でログインしました。${chosen?'暗号化セーブを読み込みました。':'ローカル保存データはありません。'}${cloudWarning}` ,cloudWarning?'error':'success');
 }catch(e){accountSession=null;accountKey=null;await clearPersistedSession();renderAccountState();showAccountStatus(`ログイン失敗: ${e.message}`,'error');}
}
function logout(){accountSession=null;accountKey=null;clearPersistedSession();githubToken='';githubUser='';$('mv30GitHubUser').textContent='未接続';$('mv30CloudState').textContent='未同期';renderAccountState();showAccountStatus('ログアウトしました。ローカルIndexedDBのアカウント・暗号化セーブは保持されています。');}
function renderAccountState(){const logged=!!accountSession;$('mv30AccountState').textContent=logged?`ログイン中: ${accountSession.name} · ${accountSession.id}`:'未ログイン';$('mv30CreateAccount').disabled=logged;$('mv30LoginAccount').disabled=logged;$('mv30Logout').disabled=!logged;$('mv30GitHubSave').disabled=!logged||!githubToken;if(accountSession?.branch&&!$('mv30GitHubBranch').value.trim())$('mv30GitHubBranch').value=accountSession.branch;}
async function accountSaveWrapper(silent=false){const result=await accountSaveCore.call(this,silent);if(result&&accountSession&&accountKey){try{const snapshot=JSON.parse(JSON.stringify(state));snapshot.lastTick=Date.now();await storeEncryptedSnapshot(snapshot);if(!silent){if(githubToken)await publishCurrentSave();else{showAccountStatus('IndexedDBに暗号化保存しました。GitHubへコミットするには接続トークンを設定してください。','info');$('mv30CloudState').textContent='ローカル保存済み · GitHub未接続';}}}catch(e){console.error('[Build30] account save failed',e);if(!silent)showAccountStatus(`アカウント保存失敗: ${e.message}`,'error');}}return result;}
const accountSaveCore=save;save=accountSaveWrapper;try{window.save=save}catch(_){}
function addAccountPanel(){const nav=document.querySelector('.tabs'),main=document.querySelector('main');if(!nav||!main||$('panel-account'))return;nav.insertAdjacentHTML('beforeend','<button class="tab" data-tab="account">🔐 アカウント・保存</button>');main.insertAdjacentHTML('beforeend',`<section id="panel-account" class="panel mv30-account-panel"><div class="section-head"><div><h2>プレイヤーアカウント / GitHubセーブ</h2><p>アカウント情報と暗号化セーブはIndexedDBに保存。手動保存時にGitHubへJSONをコミットします。</p></div></div>
<div class="mv30-account-grid"><article class="mv30-account-card"><h3>① ゲームアカウント</h3><label>アカウント名<input id="mv30AccountName" maxlength="24" autocomplete="username" placeholder="例: DragonPlayer"></label><label>パスフレーズ<input id="mv30AccountPass" type="password" autocomplete="current-password" placeholder="8文字以上・自分で管理"></label><div class="mv30-actions"><button id="mv30CreateAccount" type="button">アカウント作成</button><button id="mv30LoginAccount" type="button">ログイン</button><button id="mv30Logout" type="button" disabled>ログアウト</button></div><label class="mv30-remember"><input id="mv30RememberLogin" type="checkbox" checked> この端末でログイン状態を保持する</label><p class="mv30-muted">作成すると固有ID・暗号化確認情報がIndexedDBに登録されます。別端末ではGitHub接続後、同じ名前とパスフレーズでログインできます。</p><strong id="mv30AccountState">未ログイン</strong></article>
<article class="mv30-account-card"><h3>② GitHub接続</h3><p class="mv30-repo">保存先: <b>maikuran/medievalbase</b></p><label>Fine-grained Personal Access Token<input id="mv30GitHubToken" type="password" autocomplete="off" placeholder="github_pat_…"></label><label>ブランチ<input id="mv30GitHubBranch" value="" placeholder="接続時に既定ブランチを取得" maxlength="80"></label><div class="mv30-actions"><button id="mv30ConnectGitHub" type="button">GitHubに接続</button><button id="mv30GitHubSave" type="button" disabled>今すぐGitHubへ保存</button></div><strong id="mv30GitHubUser">未接続</strong><p class="mv30-muted">トークンには対象リポジトリの Contents: Read and write 権限が必要です。トークンはアカウントの暗号鍵で暗号化し、この端末のIndexedDBにのみ保存します。ログイン保持を無効にするとトークンも保持されません。</p><div id="mv30CloudState">未同期</div></article></div>
<div id="mv30AccountStatus" class="mv30-account-status" data-kind="info">アカウント未作成です。</div><article class="mv30-account-card mv30-format"><h3>保存JSONの形式</h3><pre>{
  "format": "medievalville-save",
  "version": 1,
  "accountId": "UUID",
  "savedAt": "ISO-8601",
  "encryption": {
    "algorithm": "AES-256-GCM",
    "kdf": "PBKDF2-SHA-256",
    "iterations": 310000,
    "salt": "base64",
    "iv": "base64"
  },
  "ciphertext": "base64"
}</pre><p class="mv30-muted">GitHubパス: <code>players/{accountId}/save.json</code> · アカウント索引: <code>accounts/{accountName}.json</code></p></article></section>`);
$('mv30CreateAccount').onclick=()=>createAccount().catch(e=>showAccountStatus(e.message,'error'));
$('mv30LoginAccount').onclick=()=>loginAccount().catch(e=>showAccountStatus(e.message,'error'));
$('mv30Logout').onclick=logout;
$('mv30ConnectGitHub').onclick=()=>connectGitHub();
$('mv30GitHubSave').onclick=()=>publishCurrentSave().catch(e=>showAccountStatus(`GitHub保存失敗: ${e.message}`,'error'));
}
addAccountPanel();renderAccountState();
const oldTabHandler=window.openTab;
if(typeof oldTabHandler==='function'){window.openTab=function(tab){oldTabHandler.call(this,tab);if(tab==='account')renderAccountState();};try{openTab=window.openTab}catch(_){}}
document.querySelectorAll('.tab').forEach(t=>{if(t.dataset.tab==='account')t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===t));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-account'));renderAccountState();};});
const css=document.createElement('style');css.textContent=`
.mv30-remember{display:flex!important;align-items:center;gap:8px}.mv30-remember input{width:auto;min-width:0}.mv30-account-panel{background:linear-gradient(145deg,#f7f6ff,#edf0f8);border:1px solid #d3d1e9;padding:clamp(12px,2vw,22px)}.mv30-account-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.mv30-account-card{min-width:0;padding:16px;border:1px solid #d5d3e7;border-radius:15px;background:linear-gradient(145deg,#fff,#f7f6ff);box-shadow:0 5px 18px #2520440d}.mv30-account-card h3{margin:0 0 12px;color:#343052}.mv30-account-card label{display:grid;gap:5px;margin:10px 0;color:#575475;font-size:12px;font-weight:800}.mv30-account-card input{min-width:0;border:1px solid #c9c6df;border-radius:9px;padding:10px;background:#fff;color:#24223a}.mv30-actions{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}.mv30-actions button{border:1px solid #8580b5;border-radius:9px;background:linear-gradient(135deg,#625b91,#393653);color:white;padding:9px 12px;font-weight:800;cursor:pointer}.mv30-actions button:disabled{opacity:.4;cursor:not-allowed}.mv30-muted{font-size:11px;line-height:1.65;color:#73718c}.mv30-repo{padding:10px;border-radius:9px;background:#efedfa;color:#383452}.mv30-account-status{margin:14px 0;padding:12px 14px;border:1px solid #d0cde2;border-radius:10px;background:#f8f7ff;color:#4a4765;font-size:12px;line-height:1.6}.mv30-account-status[data-kind=success]{border-color:#a8cfb5;background:#effaf1;color:#285b39}.mv30-account-status[data-kind=error]{border-color:#e3b1b1;background:#fff1f1;color:#8a3030}.mv30-format{margin-top:14px}.mv30-format pre{overflow:auto;padding:12px;border-radius:9px;background:#242238;color:#e4e0ff;font-size:11px;line-height:1.55}.mv30-format code{overflow-wrap:anywhere}@media(max-width:700px){.mv30-account-grid{grid-template-columns:1fr}}
`;
document.head.appendChild(css);

async function restoreRememberedAccount(){
 try{
  while(!window.mv9StorageReady)await new Promise(resolve=>setTimeout(resolve,40));
  const saved=await dbGet(SESSION_STORE,'active');if(!saved?.accountId||!saved.key)return;
  const profile=await dbGet(PROFILE_STORE,saved.accountId);if(!profile)return;
  accountSession=profile;accountKey=saved.key;if(saved.githubTokenBox){try{githubToken=await decryptText(accountKey,saved.githubTokenBox,`medievalville-github-token|1|${profile.id}`);const ghUser=await ghRequest(`${API}/user`);githubUser=ghUser.login||'GitHub user';}catch(tokenError){githubToken='';githubUser='';console.warn('[Build30] remembered GitHub token could not be restored',tokenError);}}
  const local=await dbGet(SAVE_STORE,profile.id);
  if(local?.envelope){try{state=mv9Normalize(await decryptSave(local.envelope));renderAll();renderBattle();renderSkills();}catch(e){console.warn('[Build16] remembered save restore failed',e);}}
  renderAccountState();if(githubToken){$('mv30GitHubUser').textContent=`接続中: ${githubUser} · 保存済みトークンを復元`;$('mv30GitHubSave').disabled=false;showAccountStatus(`「${profile.name}」のログイン状態とGitHub接続をこの端末から復元しました。トークン入力は不要です。`,'success');}else showAccountStatus(`「${profile.name}」のログイン状態をこの端末から復元しました。GitHubトークンが未保存または期限切れの場合のみ再接続してください。`,'success');
 }catch(e){console.warn('[Build16] remembered login restore unavailable',e);showAccountStatus('ログイン状態の復元に失敗しました。アカウント名とパスフレーズで再ログインしてください。','error');}
}
window.addEventListener('load',()=>restoreRememberedAccount(),{once:true});

/* Medievalbase-native public player roster directory. No third-party database. */
window.MV30Medievalbase={
 getSession(){return accountSession?{id:accountSession.id,name:accountSession.name,branch:accountSession.branch||$('mv30GitHubBranch')?.value.trim()||'main'}:null;},
 async publishArenaRoster(roster){
  if(!accountSession||!accountKey)throw new Error('先にMEDIEVALBASEアカウントへログインしてください');
  if(!githubToken)throw new Error('アカウント画面でGitHubに接続してください。PATはMEDIEVALBASEリポジトリのContents: Read and writeが必要です');
  if(!Array.isArray(roster)||roster.length!==3)throw new Error('ドラゴンを3体選択してください');
  const clean=roster.map(d=>({species:String(d.species),level:Math.max(0,Math.min(35,Math.floor(Number(d.level)||0)))}));
  const payload={format:'medievalville-arena-roster',version:1,accountId:accountSession.id,playerName:accountSession.name,roster:clean,power:clean.reduce((n,d)=>{const sp=species.find(x=>x.id===d.species);return n+(sp?Math.round(sp.hp*(1+(d.level-1)*.15))+(sp.atk+(d.level-1)*3)*5:0);},0),wins:Math.max(0,Number(state?.wins)||0),updatedAt:new Date().toISOString()};
  const branch=$('mv30GitHubBranch')?.value.trim()||accountSession.branch||'main';
  const sha=await ghWriteJson('players/'+accountSession.id+'/arena.json',branch,payload,'Medievalbase arena roster: '+accountSession.name);
  return {sha,playerName:payload.playerName,power:payload.power,updatedAt:payload.updatedAt};
 },
 async listArenaRosters(){
  const branch=accountSession?.branch||$('mv30GitHubBranch')?.value.trim()||'main';
  const url=API+'/repos/'+REPO_OWNER+'/'+REPO_NAME+'/contents/players?ref='+encodeURIComponent(branch);
  const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};if(githubToken)headers.Authorization='Bearer '+githubToken;
  const response=await fetch(url,{headers});if(response.status===404)return[];let data=null;try{data=await response.json()}catch(_){}if(!response.ok)throw new Error((data?.message||'MEDIEVALBASEプレイヤー一覧の読み込みに失敗')+' (HTTP '+response.status+')');
  if(!Array.isArray(data))return[];
  const playerDirs=data.filter(x=>x.type==='dir'&&/^[a-zA-Z0-9_-]{8,80}$/.test(x.name)).slice(0,150);
  const rows=await Promise.all(playerDirs.map(async folder=>{try{const file=await ghReadJson('players/'+folder.name+'/arena.json',branch);const j=file?.json;if(!j||j.format!=='medievalville-arena-roster'||j.version!==1||!Array.isArray(j.roster)||j.roster.length!==3)return null;return j;}catch(e){if(!String(e?.message||e).includes('404'))console.warn('[Medievalbase] skipped player arena roster',folder.name,e);return null;}}));
  return rows.filter(Boolean).filter(x=>x.accountId!==accountSession?.id).sort((a,b)=>(Number(b.power)||0)-(Number(a.power)||0));
 }
};
window.MEDIEVALVILLE_BUILD30='eclipsor-signature-visual-only-stats-preserved+indexeddb-account+aes-gcm-github-json-save+remembered-session+github-write-diagnostics';
console.info('[Build30] Eclipsor signature design and encrypted GitHub account saves installed; combat stats untouched.');
})();
