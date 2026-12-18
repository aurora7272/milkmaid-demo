// 解密中介：页面要 app/ 下的文件时，在这里用密码钥匙解开再交给页面。钥匙只存在这台电脑的浏览器里
const ROOT=new URL('./',self.location).href,APP=ROOT+'app/';let key=null,list=null;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='forget'||e.data==='key'){key=null;list=null}});
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('milkmaid',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const loadKey=async()=>{const d=await db();return new Promise(ok=>{const r=d.transaction('k').objectStore('k').get('key');r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})};
const open=async n=>{const r=await fetch(ROOT+'d/'+n);if(!r.ok)throw Error(n);const b=new Uint8Array(await r.arrayBuffer());return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))};
async function serve(req){const u=new URL(req.url),p=decodeURIComponent(u.pathname.slice(new URL(APP).pathname.length))||'index.html';
 try{if(!key)key=await loadKey();if(!key)throw 0;if(!list)list=JSON.parse(new TextDecoder().decode(await open('m.bin')))}catch(e){key=null;list=null;return req.mode==='navigate'?Response.redirect(ROOT,302):new Response('',{status:403})}
 const f=list.files[p.endsWith('/')?p+'index.html':p];if(!f)return new Response('',{status:404});
 try{return new Response(await open(f[0]),{headers:{'Content-Type':f[1],'Cache-Control':'no-store'}})}catch(e){return new Response('',{status:500})}}
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(APP))e.respondWith(serve(e.request))});
