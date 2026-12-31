// The door. The word is never stored or sent: it is worked into a key on this device, and that key opens the files.
{const V='2401a915aa',ROOT=new URL('./',document.currentScript.src),$=i=>document.getElementById(i);
document.body.innerHTML=`<main><div id="gate"><img src="${ROOT}icons/door.webp" alt="Temple Matrix" width="350" height="350"></div><form id="f"><div class="in"><input id="w" type="password" placeholder="Keyword" aria-label="Keyword" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="80"><button type="button" id="see" aria-pressed="false" aria-label="Show the keyword"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/><path class="no" d="M4 20 20 4"/></svg></button></div><button id="go">Enter</button><p id="say" role="status"></p></form></main>`;
// The light on the door: every ray sways and brightens on its own, every stone glows in its own time, and now and then one twinkles
{const box=document.getElementById('gate'),R=(a,b)=>a+Math.random()*(b-a),later=(f,s)=>setTimeout(f,s*1e3),still=matchMedia('(prefers-reduced-motion:reduce)');
const put=(c,css)=>{const e=document.createElement('i');e.className=c;e.style.cssText=css;box.append(e);return e},front=box.querySelector('img');
const REST=.5,rays=[],gems=[],stars=[];
for(let k=0;k<12;k++)for(const s of[0,-1,1]){const at=30*k+s*8.62,e=put(s?'ray side':'ray',`transform:rotate(${at}deg);opacity:${REST}`);rays.push({e,at,now:0,far:s?2.6:1.9})}
box.append(front);
for(let i=0;i<12;i++){const a=(60+30*i)*Math.PI/180,x=50+21700/536*Math.sin(a),y=50-21700/536*Math.cos(a);gems.push({x,y,e:put('gem',`left:${x}%;top:${y}%;background-position:${i/11*100}% 0`)})}
put('top','');
for(let i=0;i<4;i++){const e=put('star','');e.innerHTML='<svg viewBox="-10 -10 20 20"><path d="M0-10Q.45-.45 10 0 .45.45 0 10-.45.45-10 0-.45-.45 0-10Z"/><circle r="1.300"/></svg>';stars.push(e)}
// nothing moves while the door is out of sight, or for anyone whose device asks for less motion
const calm=()=>still.matches||document.hidden||!box.offsetWidth,play=(e,k,s,f,next)=>{const a=e.animate(k,{duration:s*1e3,easing:'ease-in-out',fill:'forwards'});a.onfinish=()=>{f&&f();a.cancel();next()}};
const sway=r=>{if(calm())return later(()=>sway(r),1);const to=R(-r.far,r.far),t=n=>`rotate(${r.at+n}deg)`;play(r.e,{transform:[t(r.now),t(to)]},R(2.4,4.8),()=>{r.now=to;r.e.style.transform=t(to)},()=>sway(r))};
const shine=r=>later(()=>calm()?shine(r):play(r.e,{opacity:[REST,R(.85,1),REST]},R(1.8,3.8),0,()=>shine(r)),R(.2,5.5));
const glow=g=>later(()=>calm()?glow(g):play(g.e,{opacity:[0,R(.6,1),0]},R(2.2,4.2),0,()=>glow(g)),R(.3,6));
let last=-1;const twinkle=e=>later(()=>{if(calm())return twinkle(e);let i;do i=Math.floor(R(0,12));while(i===last);last=i;const g=gems[i],w=R(8,13),t=R(-15,15);
 e.style.cssText=`left:${g.x+R(1.2,2.4)*(Math.random()<.5?-1:1)}%;top:${g.y-R(.6,2)}%;width:${w}%`;const m=(s,r)=>`translate(-50%,-50%) rotate(${r}deg) scale(${s})`;play(e,{opacity:[0,1,1,0],offset:[0,.35,.6,1],transform:[m(.2,t),m(1,t+14),m(.9,t+24),m(.2,t+40)]},R(.8,1.5),0,()=>twinkle(e))},R(.3,2.6));
rays.forEach(r=>{sway(r);shine(r)});gems.forEach(glow);stars.forEach(twinkle)}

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
