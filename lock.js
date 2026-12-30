// The door. The word is never stored or sent: it is worked into a key on this device, and that key opens the files.
{const V='b8645236a9',ROOT=new URL('./',document.currentScript.src),$=i=>document.getElementById(i);
document.body.innerHTML=`<main><img src="${ROOT}icons/app-512.png" alt="" width="148" height="148"><h1>Temple Matrix</h1><form id="f"><div class="in"><input id="w" type="password" placeholder="Keyword" aria-label="Keyword" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="80"><button type="button" id="see" aria-pressed="false" aria-label="Show the keyword"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/><path class="no" d="M4 20 20 4"/></svg></button></div><button id="go">Enter</button><p id="say" role="status"></p></form></main>`;
const say=(t,bad)=>{$('say').textContent=t;$('f').classList.toggle('bad',!!bad)},wait=n=>new Promise(r=>setTimeout(r,n)),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const store=(m,f)=>new Promise((y,n)=>{const r=indexedDB.open('temple-matrix-lock',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onerror=()=>n(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('s',m),q=f(t.objectStore('s'));t.oncomplete=()=>{d.close();y(q&&q.result)};t.onerror=t.onabort=()=>{d.close();n(t.error)}}});
const able=window.isSecureContext&&window.crypto&&crypto.subtle&&'serviceWorker'in navigator&&window.indexedDB;
if(!able){say('This browser can’t open the app. Please use Safari or Chrome at its https address, not in a private window.',1);$('w').disabled=$('go').disabled=true}
else{const reg=navigator.serviceWorker.register(new URL('sw.js',ROOT),{updateViaCache:'none'});reg.catch(()=>{});
// the keeper of the files must be this version's own before the app can open
const version=()=>new Promise(r=>{const c=navigator.serviceWorker.controller;if(!c)return r('');const m=new MessageChannel();m.port1.onmessage=e=>r(e.data);c.postMessage('version',[m.port2]);setTimeout(()=>r(''),800)});
const ready=async()=>{await reg;for(let i=0;i<240;i++){if(await version()===V)return true;if(i===3)say('Getting the app ready. The first time takes a moment.');await wait(300)}return false};
const enter=async()=>{let n=0;try{n=+sessionStorage.getItem('tm-door')||0;sessionStorage.setItem('tm-door',n+1)}catch(e){}if(n>3){say('The app couldn’t open. Close it, then open it again.',1);try{sessionStorage.removeItem('tm-door')}catch(e){}return}
 if(await ready())location.reload();else say('The app couldn’t finish loading. Check your connection, then try again.',1)};
const plain=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z]/g,'').replace(/h$/,'');
async function unlock(word){const K=await(await fetch(new URL('keys.json',ROOT))).json(),raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(plain(word)),'PBKDF2',false,['deriveKey']);
 const own=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:bytes(K.salt),iterations:K.rounds},raw,{name:'AES-GCM',length:256},false,['decrypt']);
 for(const s of K.locks){const b=bytes(s);try{const k=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},own,b.subarray(12));return crypto.subtle.importKey('raw',k,'AES-GCM',false,['decrypt'])}catch(e){}}return null}
let wrong=0;$('f').onsubmit=async e=>{e.preventDefault();const w=$('w').value;if(!plain(w)||$('go').disabled)return;$('go').disabled=true;say('Opening…');
 try{await wait(30);const k=await unlock(w);if(!k){wrong++;if(wrong>4){say('That keyword doesn’t open it. Wait a few seconds.',1);await wait(Math.min(30,5*(wrong-4))*1e3)}say('That keyword doesn’t open it.',1);$('go').disabled=false;$('w').select();return}
  await store('readwrite',s=>{s.put({v:V,key:k},'key');return s.put(Date.now(),'last')});$('w').value='';try{sessionStorage.removeItem('tm-door')}catch(e){}await enter()}catch(x){say('Something went wrong. Check your connection, then try again.',1)}$('go').disabled=false};
$('see').onclick=()=>{const on=$('w').type==='password';$('w').type=on?'text':'password';$('see').setAttribute('aria-pressed',on);$('see').setAttribute('aria-label',on?'Hide the keyword':'Show the keyword');$('w').focus()};
$('w').oninput=()=>{if($('f').classList.contains('bad'))say('')};
// already unlocked, but the door was fetched past the keeper: go straight in
store('readonly',s=>s.get('key')).then(async k=>{if(k&&k.v===V&&Date.now()-await store('readonly',s=>s.get('last'))<=900000){say('Opening…');enter()}}).catch(()=>{})}}
