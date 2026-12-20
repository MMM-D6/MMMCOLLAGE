/* 立体拼贴的离线缓存：
   程序本身（index.html 等）先上网拿最新的，没网时用上次存下的；
   three.js、mp4-muxer、fflate 这些网上的库版本固定，存一次以后直接用。
   改了程序以后不用改这里：联网打开就会拿到新的 index.html。 */
const CACHE='collage-v2';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin===location.origin){   /* 自己的文件：先上网，失败用缓存 */
    e.respondWith(fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));}return r;})
      .catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
    return;
  }
  if(/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com/.test(url.host)){   /* 网上的库：有缓存直接用 */
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(req,c));return res;})));
  }
});
