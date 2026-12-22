const NAME='pika-boo-valley-preview-v13', PREFIX='pika-boo-valley-preview-';
const PATH=new URL(self.registration.scope), LIST=["pika-v10-art-pack-01.js", "pika-v10-style.css", "pika-v11-audio-pack-01.js", "pika-v11-checked-pages-01.js", "pika-v11-checked-pages-03.js", "pika-v11-story-blanket.mp3", "pika-v11-story-cloud-ticket.mp3", "pika-v12-checked-pages-04.js", "pika-v13-apple-touch-original-512.png", "pika-v13-offline-register.js", "pika-v4-webp-01.webp", "pika-v4-webp-02.webp", "pika-v4-webp-03.webp", "pika-v4-webp-04.webp", "pika-v4-webp-05.webp", "pika-v4-webp-06.webp", "pika-v4-webp-07.webp", "pika-v4-woff-01.woff", "pika-v4-woff-02.woff", "pika-v6-art-pack-01.js", "pika-v6-art-pack-02.js", "pika-v6-art-pack-03.js", "pika-v6-art-pack-04.js", "pika-v6-road-continuation-0.webp", "pika-v6-road-continuation-1.webp", "pika-v6-road-continuation-2.webp", "pika-v6-road-continuation-3.webp", "pika-v6-road-continuation-4.webp", "pika-v6-road-terrain-0.webp", "pika-v6-road-terrain-1.webp", "pika-v6-road-terrain-2.webp", "pika-v8-art-pack-01.js", "pika-v9-audio-pack-01.js", "pika-v9-audio-pack-02.js", "pika-v9-audio-pack-03.js", "pika-v9-audio-pack-04.js", "pika-v9-audio-pack-05.js", "pika-v9-audio-pack-06.js", "pika-v9-audio-pack-07.js", "pika-v9-audio-pack-08.js", "pika-v9-audio-pack-09.js", "pika-v9-audio-pack-10.js", "pika-v9-audio-pack-11.js", "pika-v9-checked-pages-02.js", "pika-v9-story-paper-boat.mp3", "pika-v9-story-rain-bell.mp3", "pika-v9-story-snail.mp3", "pika-v9-story-star.mp3"], allowed=new Set(LIST.map(x=>new URL(x,PATH).href));
const INDEX=new URL('index.html',PATH).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const c=await caches.open(NAME);
  const files=['index.html',...LIST];
  try{ await c.addAll(files.map(x=>new Request(new URL(x,PATH),{cache:'reload'}))); }
  catch(error){ await caches.delete(NAME); throw error; }
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==NAME)await caches.delete(key);
  await self.clients.claim();
})()));
async function bytesFor(request,cached){
  const spec=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')||'');
  if(!spec)return cached;
  const body=await cached.arrayBuffer(), length=body.byteLength;
  const lo=spec[1]?Number(spec[1]):Math.max(0,length-Number(spec[2]));
  const hi=spec[1]&&spec[2]?Math.min(length-1,Number(spec[2])):length-1;
  if(lo>hi||lo>=length)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${length}`}});
  const h=new Headers(cached.headers);h.delete('content-encoding');h.set('accept-ranges','bytes');h.set('content-length',String(hi-lo+1));h.set('content-range',`bytes ${lo}-${hi}/${length}`);
  return new Response(body.slice(lo,hi+1),{status:206,headers:h});
}
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==PATH.origin||!u.pathname.startsWith(PATH.pathname))return;
  if(req.mode==='navigate'&&(u.pathname===PATH.pathname||u.pathname===new URL(INDEX).pathname)){
    event.respondWith((async()=>{const c=await caches.open(NAME);try{const online=await fetch(req);if(online.ok)return online;}catch{}return await c.match(INDEX)||Response.error();})());return;
  }
  u.search='';if(!allowed.has(u.href))return;
  event.respondWith((async()=>{const c=await caches.open(NAME),saved=await c.match(u.href);return saved?bytesFor(req,saved):fetch(req);})());
});
