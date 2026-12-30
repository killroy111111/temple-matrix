// Keeps the locked app on the device, so it opens without a connection. The files stay scrambled there too, and are opened one at a time, only while the app is unlocked.
const NAME='temple-matrix-',V='b25a2f23d1',CACHE=NAME+V,FILES=["blessings/index.html", "bodies/index.html", "calendar/index.html", "fonts/alegreya-sans-latin-400-normal.woff2", "fonts/alegreya-sans-latin-700-normal.woff2", "fonts/marcellus-latin-400-normal.woff2", "icons/app-180.png", "icons/app-192.png", "icons/app-512-maskable.png", "icons/app-512.png", "icons/app.svg", "icons/door-gems.webp", "icons/door-ray.webp", "icons/door-side.webp", "icons/door-top.webp", "icons/door.webp", "index.html", "keys.json", "lock.css", "lock.js", "manifest.webmanifest", "pairs/index.html", "vault/000.bin", "vault/001.bin", "vault/002.bin", "vault/003.bin", "vault/004.bin", "vault/005.bin", "vault/006.bin", "vault/007.bin", "vault/008.bin", "vault/009.bin", "vault/010.bin", "vault/011.bin", "vault/012.bin", "vault/013.bin", "vault/014.bin", "vault/015.bin", "vault/016.bin", "vault/017.bin", "vault/018.bin", "vault/019.bin", "vault/020.bin", "vault/021.bin", "vault/022.bin", "vault/023.bin", "vault/024.bin", "vault/025.bin", "vault/026.bin", "vault/027.bin", "vault/028.bin", "vault/029.bin", "vault/030.bin", "vault/031.bin", "vault/032.bin", "vault/033.bin", "vault/034.bin", "vault/035.bin", "vault/036.bin", "vault/037.bin", "vault/038.bin", "vault/039.bin", "vault/040.bin", "vault/041.bin", "vault/042.bin", "vineyard/index.html"],LIMIT=900000;
const ROOT=new URL('./',location.href).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(NAME)&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='version'&&e.ports[0])e.ports[0].postMessage(V)});
const base=()=>new Promise((y,n)=>{const r=indexedDB.open('temple-matrix-lock',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const ask=(d,m,f)=>new Promise((y,n)=>{const t=d.transaction('s',m),r=f(t.objectStore('s'));t.oncomplete=()=>y(r&&r.result);t.onerror=t.onabort=()=>n(t.error)});
// the key this device holds while unlocked. It is dropped after the time away, or when the app has been updated.
async function key(){const d=await base();try{const k=await ask(d,'readonly',s=>s.get('key')),last=await ask(d,'readonly',s=>s.get('last')),now=Date.now();
  if(!k)return null;if(k.v!==V||!(now-last<=LIMIT)||now<last-6e4){await ask(d,'readwrite',s=>s.clear());return null}return k.key}finally{d.close()}}
const kept=f=>caches.open(CACHE).then(c=>c.match(new URL(f,location.href).href)).then(r=>r||fetch(f));
const open=async(f,k)=>{const b=new Uint8Array(await(await kept(f)).arrayBuffer());return crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12))};
let map=null;
async function reply(e,path){let k=null;try{k=await key()}catch(x){}
 if(k)try{map=map||JSON.parse(new TextDecoder().decode(await open('vault/000.bin',k)));const m=map[path];if(m)return new Response(await open(m[0],k),{headers:{'Content-Type':m[1],'Cache-Control':'no-store'}})}catch(x){map=null}
 return FILES.includes(path)?kept(path):path.includes('.')?new Response('',{status:404}):kept('index.html')}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(ROOT))return;
 let p=decodeURIComponent(u.pathname.slice(ROOT.length));if(!p||p.endsWith('/'))p+='index.html';e.respondWith(reply(e,p))});
