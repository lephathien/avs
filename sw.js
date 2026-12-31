/* Chế độ offline: lưu bài học, slide và game vào máy */
importScripts('assets.js');
const CACHE='ic3nhi-v3';
const CORE=['./','index.html','games.js','more.js','word19.js','assets.js','img/avs-logo.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ic3nhi-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // trang thi IIG luôn cần mạng
 if(u.hostname.includes('iigvietnam'))return;
 const font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
 if(u.origin!==location.origin&&!font)return;
 const isCode=u.origin===location.origin&&(r.mode==='navigate'||/\.(html|js)$/.test(u.pathname)||u.pathname.endsWith('/'));
 if(isCode){ // có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu
  e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
